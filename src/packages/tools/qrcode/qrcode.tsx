import { useState } from 'react'
import { Canvas, Image, ScrollView, Text, Textarea, View } from '@tarojs/components'
import Taro, { useShareAppMessage, useShareTimeline } from '@tarojs/taro'
import QRCode from 'qrcode'

import NavigationBar from '@/components/NavigationBar'
import MediaResultActions from '@/packages/tools/components/MediaResultActions'
import ToolIntroCard, { themeClass } from '@/components/ToolIntroCard'
import { CanvasNode, exportCanvasToTempFile, getCanvasNode, loadCanvasImage } from '@/utils/canvas'
import { chooseImages } from '@/utils/image-picker'
import { isSaveCancel, saveImageToAlbum } from '@/utils/image-save'
import { ensureTextEncoder, validateQrContent } from './qrcode.logic'

import './qrcode.scss'

const QR_SIZE = 480
const PREVIEW_SIZE = 240
const LOGO_SIZE = 72
const QUIET_ZONE_MODULES = 4

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const right = x + width
  const bottom = y + height
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(right - radius, y)
  ctx.quadraticCurveTo(right, y, right, y + radius)
  ctx.lineTo(right, bottom - radius)
  ctx.quadraticCurveTo(right, bottom, right - radius, bottom)
  ctx.lineTo(x + radius, bottom)
  ctx.quadraticCurveTo(x, bottom, x, bottom - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
}

async function drawQrMatrix(
  canvas: CanvasNode,
  ctx: CanvasRenderingContext2D,
  text: string,
  size: number,
  logoPath?: string,
) {
  ensureTextEncoder()
  const qr = QRCode.create(text, { errorCorrectionLevel: 'H' })
  const modules = qr.modules
  const count = modules.size
  const totalModules = count + QUIET_ZONE_MODULES * 2
  const cell = size / totalModules
  const offset = QUIET_ZONE_MODULES * cell

  canvas.width = size
  canvas.height = size
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, size, size)
  ctx.fillStyle = '#142a25'

  for (let row = 0; row < count; row += 1) {
    const y0 = Math.floor(offset + row * cell)
    const y1 = Math.floor(offset + (row + 1) * cell)
    for (let col = 0; col < count; col += 1) {
      if (modules.get(row, col)) {
        const x0 = Math.floor(offset + col * cell)
        const x1 = Math.floor(offset + (col + 1) * cell)
        ctx.fillRect(x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0))
      }
    }
  }

  if (logoPath) {
    const logo = await loadCanvasImage(canvas, logoPath)
    const logoX = (size - LOGO_SIZE) / 2
    const logoY = (size - LOGO_SIZE) / 2
    const pad = 6
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(logoX - pad, logoY - pad, LOGO_SIZE + pad * 2, LOGO_SIZE + pad * 2)
    if (logo.width > 0 && logo.height > 0) {
      const side = Math.min(logo.width, logo.height)
      const sx = (logo.width - side) / 2
      const sy = (logo.height - side) / 2
      ctx.drawImage(logo as any, sx, sy, side, side, logoX, logoY, LOGO_SIZE, LOGO_SIZE)
    } else {
      ctx.drawImage(logo as any, logoX, logoY, LOGO_SIZE, LOGO_SIZE)
    }
  }
}

export default function QrcodePage() {
  const [inputValue, setInputValue] = useState('')
  const [qrValue, setQrValue] = useState('')
  const [logoPath, setLogoPath] = useState('')
  const [previewPath, setPreviewPath] = useState('')
  const [hasGenerated, setHasGenerated] = useState(false)
  const [picking, setPicking] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [saving, setSaving] = useState(false)

  const canGenerate = inputValue.trim().length > 0

  const onChooseLogo = async () => {
    if (picking || generating || saving) return
    setPicking(true)
    try {
      const files = await chooseImages({ sizeType: ['compressed'] })
      const file = files[0]
      if (!file?.tempFilePath) return
      setLogoPath(file.tempFilePath)
      if (hasGenerated) {
        setHasGenerated(false)
        setPreviewPath('')
      }
    } finally {
      setPicking(false)
    }
  }

  const onGenerate = async () => {
    const text = inputValue.trim()
    if (!text) {
      Taro.showToast({ title: '请先填写内容', icon: 'none' })
      return
    }
    if (picking || generating || saving) return

    setGenerating(true)
    try {
      validateQrContent(text, 500)
      const { canvas, ctx } = await getCanvasNode('#qrCanvas')
      await drawQrMatrix(canvas, ctx, text, QR_SIZE, logoPath || undefined)
      const path = await exportCanvasToTempFile(canvas, {
        width: QR_SIZE,
        height: QR_SIZE,
        fileType: 'png',
      })
      setQrValue(text)
      setPreviewPath(path)
      setHasGenerated(true)
    } catch (error) {
      console.error('[qrcode] generate failed', error)
      const tooLong =
        error instanceof RangeError || (error instanceof Error && /too big|too long/i.test(error.message))
      Taro.showToast({ title: tooLong ? '内容太长，请缩短后重新生成' : '生成失败，请重试', icon: 'none' })
    } finally {
      setGenerating(false)
    }
  }

  const composePoster = async (qrPath: string) => {
    const { canvas, ctx } = await getCanvasNode('#posterCanvas')
    const width = 900
    const height = 900
    const qrImage = await loadCanvasImage(canvas, qrPath)

    canvas.width = width
    canvas.height = height
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, width, height)

    drawRoundRect(ctx, 90, 90, 720, 720, 42)
    ctx.strokeStyle = '#dfe3e8'
    ctx.lineWidth = 4
    ctx.stroke()
    ctx.drawImage(qrImage as any, 150, 150, 600, 600)

    return exportCanvasToTempFile(canvas, {
      width,
      height,
      fileType: 'png',
    })
  }

  const onSave = async () => {
    if (!hasGenerated || !previewPath) {
      Taro.showToast({ title: '请先生成二维码', icon: 'none' })
      return
    }
    if (picking || generating || saving) return
    setSaving(true)

    try {
      const posterPath = await composePoster(previewPath)
      await saveImageToAlbum({
        filePath: posterPath,
        permissionText: '打开权限后就能保存二维码图片。',
      })
      Taro.showToast({ title: '已保存到相册', icon: 'success' })
    } catch (error: any) {
      if (error?.handled || isSaveCancel(error)) return
      Taro.showToast({ title: error?.userMessage || '保存失败', icon: 'none' })
    } finally {
      setSaving(false)
    }
  }

  useShareAppMessage(() => ({
    title: '文字或链接快速生成二维码，还能加 logo',
    path: '/packages/tools/qrcode/qrcode',
  }))

  useShareTimeline(() => ({
    title: '二维码生成工具：文字、链接一键转二维码',
  }))

  return (
    <View className={`shell ${themeClass('qrcode')}`}>
      <NavigationBar title='二维码生成' background='var(--s-1-weak, #f5f7fa)' />
      <ScrollView
        scrollIntoView={hasGenerated && previewPath ? 'tool-result' : ''}
        className='page-scroll'
        scrollY
        enhanced
        showScrollbar={false}
      >
        <View className='page'>
          <ToolIntroCard tool='qrcode' />

          <View className='card'>
            <View className='card__head'>
              <Text className='card__title'>内容</Text>
              <Text className='card__subtitle'>{inputValue.length} 字</Text>
            </View>
            <Textarea
              disabled={generating || saving}
              className='field-textarea'
              value={inputValue}
              maxlength={500}
              placeholder='粘贴文字或链接，马上变成二维码'
              showConfirmBar={false}
              onInput={(e) => {
                setInputValue(e.detail.value || '')
                setHasGenerated(false)
                setPreviewPath('')
              }}
            />
          </View>

          <View className='card'>
            <View className='card__head'>
              <Text className='card__title'>中间 logo</Text>
              <Text className='card__subtitle'>可选</Text>
            </View>
            {logoPath ? (
              <View className='preview-row'>
                <Image className='preview-thumb' src={logoPath} mode='aspectFill' />
                <View className='preview-meta'>
                  <Text className='preview-title'>已添加 logo</Text>
                  <Text className='preview-desc'>生成时会嵌入二维码中心</Text>
                </View>
                <View
                  className='change-btn'
                  onClick={() => {
                    if (generating || saving) return
                    setLogoPath('')
                    setHasGenerated(false)
                    setPreviewPath('')
                  }}
                >
                  移除
                </View>
              </View>
            ) : (
              <View className='uploader' onClick={onChooseLogo}>
                <View className='upload-icon'>＋</View>
                <View>
                  <Text className='upload-title'>上传图片</Text>
                  <Text className='upload-desc'>可从相册选择或拍摄方形图标</Text>
                  <Text className='upload-desc'>选图后会临时上传至微信云端做安全检测</Text>
                </View>
              </View>
            )}
          </View>

          <View className='standalone-action'>
            <View
              hoverClass='tool-pressed'
              className={`primary-btn ${!canGenerate || saving || generating ? 'is-disabled' : ''}`}
              onClick={onGenerate}
            >
              {generating ? '生成中…' : '生成二维码'}
            </View>
          </View>

          {hasGenerated && previewPath ? (
            <View id='tool-result' className='card'>
              <View className='card__head'>
                <Text className='card__title'>生成结果</Text>
                <Text className='card__subtitle'>已生成</Text>
              </View>

              <View className='preview-frame'>
                <Image
                  className='qr-preview'
                  src={previewPath}
                  mode='aspectFit'
                  style={{ width: `${PREVIEW_SIZE}px`, height: `${PREVIEW_SIZE}px` }}
                />
              </View>

              {qrValue ? <Text className='hint'>内容：{qrValue}</Text> : null}

              <MediaResultActions
                available={hasGenerated && Boolean(previewPath)}
                busy={saving || generating || picking}
                title='二维码图片已生成'
                desc='建议扫码测试后再保存'
                onSave={onSave}
              />
            </View>
          ) : null}

          <Canvas type='2d' id='qrCanvas' canvasId='qrCanvas' className='hidden-canvas' />
          <Canvas type='2d' id='posterCanvas' canvasId='posterCanvas' className='hidden-canvas' />
        </View>
      </ScrollView>
    </View>
  )
}
