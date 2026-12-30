import { useState } from 'react'
import { Canvas, Image, Input, ScrollView, Text, View } from '@tarojs/components'
import Taro, { useShareAppMessage, useShareTimeline } from '@tarojs/taro'

import NavigationBar from '@/components/NavigationBar'
import MediaResultActions from '@/packages/tools/components/MediaResultActions'
import ToolIntroCard, { themeClass } from '@/components/ToolIntroCard'
import {
  exportCanvasToTempFile,
  formatFileSize,
  getCanvasNode,
  getFileSize,
  loadCanvasImage,
} from '@/utils/canvas'
import { chooseImages } from '@/utils/image-picker'
import { isSaveCancel, saveImageToAlbum } from '@/utils/image-save'
import { createResizePlan, isValidResizeTarget } from './image-resize.logic'

import './image-resize.scss'

const DEFAULT_CUSTOM = { width: '800', height: '800' }

const sizeTemplates = [
  { id: 'one-inch', title: '一寸照', desc: '295 × 413', width: 295, height: 413 },
  { id: 'two-inch', title: '二寸照', desc: '413 × 579', width: 413, height: 579 },
  { id: 'registration', title: '报名照', desc: '480 × 640', width: 480, height: 640 },
  { id: 'avatar300', title: '头像', desc: '300 × 300', width: 300, height: 300 },
  { id: 'square1080', title: '方图', desc: '1080 × 1080', width: 1080, height: 1080 },
  { id: 'custom', title: '自定义', desc: '手动输入', width: 800, height: 800 },
]

const fitModes = [
  { id: 'cover', title: '居中裁切', desc: '填满尺寸' },
  { id: 'contain', title: '留白适配', desc: '不裁内容' },
  { id: 'stretch', title: '拉伸填充', desc: '强制变形' },
] as const

const exportFormats = [
  { id: 'jpg', title: 'JPG 高清', desc: '体积更稳' },
  { id: 'png', title: 'PNG 无损', desc: '可能更大' },
] as const

type ImageInfo = { width: number; height: number; size: number }

export default function ImageResizePage() {
  const [activeTemplateId, setActiveTemplateId] = useState('one-inch')
  const [fitMode, setFitMode] = useState<(typeof fitModes)[number]['id']>('cover')
  const [exportFormat, setExportFormat] = useState<(typeof exportFormats)[number]['id']>('jpg')
  const [customWidth, setCustomWidth] = useState(DEFAULT_CUSTOM.width)
  const [customHeight, setCustomHeight] = useState(DEFAULT_CUSTOM.height)
  const [originalPath, setOriginalPath] = useState('')
  const [outputPath, setOutputPath] = useState('')
  const [originalSize, setOriginalSize] = useState('--')
  const [outputSize, setOutputSize] = useState('--')
  const [originalDimensions, setOriginalDimensions] = useState('--')
  const [outputDimensions, setOutputDimensions] = useState('--')
  const [qualityText, setQualityText] = useState('--')
  const [imageInfo, setImageInfo] = useState<ImageInfo | null>(null)
  const [picking, setPicking] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [saving, setSaving] = useState(false)
  const busy = picking || processing || saving

  const template = sizeTemplates.find((item) => item.id === activeTemplateId) || sizeTemplates[0]
  const width = activeTemplateId === 'custom' ? Number(customWidth) : template.width
  const height = activeTemplateId === 'custom' ? Number(customHeight) : template.height
  const validSize = isValidResizeTarget(width, height)
  const targetText = validSize ? `${width} × ${height} px` : '宽高需为 50 至 4096 的整数'

  const loadImage = async (filePath: string, knownSize?: number) => {
    try {
      const info = await Taro.getImageInfo({ src: filePath })
      const size = await getFileSize(filePath, knownSize)
      setOriginalPath(filePath)
      setOutputPath('')
      setOriginalSize(formatFileSize(size))
      setOutputSize('--')
      setOriginalDimensions(`${info.width} × ${info.height}`)
      setOutputDimensions('--')
      setQualityText('--')
      setImageInfo({ width: info.width, height: info.height, size })
    } catch {
      Taro.showToast({ title: '读取图片失败', icon: 'none' })
    }
  }

  const onChooseImage = async () => {
    if (busy) return
    setPicking(true)
    try {
      const files = await chooseImages()
      const file = files[0]
      if (!file?.tempFilePath) return
      await loadImage(file.tempFilePath, file.size)
    } finally {
      setPicking(false)
    }
  }

  const applyTemplate = (id: string) => {
    if (busy) return
    setActiveTemplateId(id)
    setOutputPath('')
    setOutputSize('--')
    setOutputDimensions('--')
    setQualityText('--')
  }

  const setCustomSize = (patch: { customWidth?: string; customHeight?: string }) => {
    if (busy) return
    const nextWidth = patch.customWidth ?? customWidth
    const nextHeight = patch.customHeight ?? customHeight
    setCustomWidth(nextWidth)
    setCustomHeight(nextHeight)
    setActiveTemplateId('custom')
    setOutputPath('')
    setOutputSize('--')
    setOutputDimensions('--')
    setQualityText('--')
  }

  const drawImageToTarget = (
    ctx: CanvasRenderingContext2D,
    image: any,
    target: { width: number; height: number },
    source: ImageInfo,
  ) => {
    ctx.clearRect(0, 0, target.width, target.height)
    if (exportFormat === 'jpg') {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, target.width, target.height)
    }

    const srcWidth = image.width || source.width
    const srcHeight = image.height || source.height
    const plan = createResizePlan(srcWidth, srcHeight, target.width, target.height, fitMode)
    ctx.drawImage(image, plan.sx, plan.sy, plan.sw, plan.sh, plan.dx, plan.dy, plan.dw, plan.dh)
  }

  const onProcess = async () => {
    if (!originalPath || !imageInfo) {
      Taro.showToast({ title: '请先选择图片', icon: 'none' })
      return
    }

    if (!validSize) {
      Taro.showToast({ title: '请填写 50 至 4096 的整数像素值', icon: 'none' })
      return
    }
    if (busy) return
    setProcessing(true)

    try {
      const { canvas, ctx } = await getCanvasNode('#resizeCanvas')
      const image = await loadCanvasImage(canvas, originalPath)
      const target = { width, height }
      canvas.width = width
      canvas.height = height
      drawImageToTarget(ctx, image, target, imageInfo)

      const fileType = exportFormat === 'png' ? 'png' : 'jpg'
      const path = await exportCanvasToTempFile(canvas, {
        width,
        height,
        fileType,
        quality: 1,
      })
      const size = await getFileSize(path)
      setOutputPath(path)
      setOutputSize(formatFileSize(size))
      setOutputDimensions(`${width} × ${height}`)
      setQualityText(fileType === 'png' ? 'PNG 无损' : 'JPG 高清')
    } catch {
      Taro.showToast({ title: '处理失败', icon: 'none' })
    } finally {
      setProcessing(false)
    }
  }

  const onSave = async () => {
    if (!outputPath) {
      Taro.showToast({ title: '请先生成图片', icon: 'none' })
      return
    }
    if (busy) return
    setSaving(true)
    try {
      await saveImageToAlbum({
        filePath: outputPath,
        permissionText: '打开权限后就能保存调整后的图片。',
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
    title: '报名照、头像、材料图，快速调整成指定尺寸',
    path: '/packages/tools/image-resize/image-resize',
  }))

  useShareTimeline(() => ({
    title: '图片改尺寸工具：裁成指定像素和格式',
  }))

  return (
    <View className={`shell ${themeClass('image-resize')}`}>
      <NavigationBar title='图片改尺寸' background='var(--s-1-weak, #f5f7fa)' />
      <ScrollView
        scrollIntoView={outputPath ? 'tool-result' : ''}
        className='page-scroll'
        scrollY
        enhanced
        showScrollbar={false}
      >
        <View className='page'>
          <ToolIntroCard tool='image-resize' />

          <View className='card'>
            <View className='card__head'>
              <Text className='card__title'>选择图片</Text>
              <Text className='card__subtitle'>本地处理</Text>
            </View>
            {originalPath ? (
              <View className={`preview-row ${processing ? 'is-disabled' : ''}`}>
                <Image className='preview-thumb' src={originalPath} mode='aspectFill' />
                <View className='preview-meta'>
                  <Text className='preview-title'>原图已就绪</Text>
                  <Text className='preview-desc'>
                    {originalSize} / {originalDimensions}
                  </Text>
                </View>
                <View className='change-btn' onClick={onChooseImage}>
                  更换
                </View>
              </View>
            ) : (
              <View className='uploader' onClick={onChooseImage}>
                <View className='upload-icon'>＋</View>
                <View>
                  <Text className='upload-title'>选择一张图片</Text>
                  <Text className='upload-desc'>支持从相册选择或直接拍照</Text>
                  <Text className='upload-desc'>选图后会临时上传至微信云端做安全检测</Text>
                </View>
              </View>
            )}
          </View>

          <View className='card'>
            <View className='card__head'>
              <Text className='card__title'>输出尺寸</Text>
              <Text className='card__subtitle'>{targetText}</Text>
            </View>

            <View className='chip-row'>
              {sizeTemplates.map((item) => (
                <View
                  key={item.id}
                  className={`option ${activeTemplateId === item.id ? 'is-active' : ''} ${
                    processing ? 'is-disabled' : ''
                  }`}
                  onClick={() => applyTemplate(item.id)}
                >
                  <Text className='option__title'>{item.title}</Text>
                  <Text className='option__desc'>{item.desc}</Text>
                </View>
              ))}
            </View>

            {activeTemplateId === 'custom' ? (
              <View className='custom-size-row'>
                <View className='custom-field'>
                  <Text className='setting-label'>宽度</Text>
                  <Input
                    disabled={busy}
                    className='field-input'
                    type='number'
                    value={customWidth}
                    onInput={(e) => setCustomSize({ customWidth: e.detail.value })}
                  />
                </View>
                <View className='custom-field'>
                  <Text className='setting-label'>高度</Text>
                  <Input
                    disabled={busy}
                    className='field-input'
                    type='number'
                    value={customHeight}
                    onInput={(e) => setCustomSize({ customHeight: e.detail.value })}
                  />
                </View>
              </View>
            ) : null}

            <View className='block'>
              <Text className='setting-label'>适配方式</Text>
              <View className='chip-row'>
                {fitModes.map((item) => (
                  <View
                    key={item.id}
                    className={`option ${fitMode === item.id ? 'is-active' : ''} ${
                      processing ? 'is-disabled' : ''
                    }`}
                    onClick={() => {
                      if (processing || saving) return
                      setFitMode(item.id)
                      setOutputPath('')
                    }}
                  >
                    <Text className='option__title'>{item.title}</Text>
                    <Text className='option__desc'>{item.desc}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View className='block'>
              <Text className='setting-label'>导出格式</Text>
              <View className='chip-row'>
                {exportFormats.map((item) => (
                  <View
                    key={item.id}
                    className={`option ${exportFormat === item.id ? 'is-active' : ''} ${
                      processing ? 'is-disabled' : ''
                    }`}
                    onClick={() => {
                      if (processing || saving) return
                      setExportFormat(item.id)
                      setOutputPath('')
                    }}
                  >
                    <Text className='option__title'>{item.title}</Text>
                    <Text className='option__desc'>{item.desc}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View
              hoverClass='tool-pressed'
              className={`primary-btn ${!originalPath || !validSize || saving || processing ? 'is-disabled' : ''}`}
              onClick={onProcess}
            >
              {processing ? '处理中…' : '生成图片'}
            </View>
          </View>

          {outputPath ? (
            <View id='tool-result' className='card'>
              <View className='card__head'>
                <Text className='card__title'>处理结果</Text>
                <Text className='card__subtitle'>{qualityText}</Text>
              </View>
              <View className='compare-grid'>
                <View className='compare-item'>
                  <Text className='compare-label'>原图</Text>
                  <Text className='compare-value'>{originalSize}</Text>
                  <Text className='compare-sub'>{originalDimensions}</Text>
                </View>
                <View className='compare-item'>
                  <Text className='compare-label'>输出</Text>
                  <Text className='compare-value'>{outputSize}</Text>
                  <Text className='compare-sub'>{outputDimensions}</Text>
                </View>
              </View>
              <Image
                className='result-preview'
                src={outputPath}
                mode='aspectFit'
                onClick={() => Taro.previewImage({ current: outputPath, urls: [outputPath] })}
              />
              <MediaResultActions
                available={Boolean(outputPath)}
                busy={busy}
                title='尺寸图片已生成'
                desc='尺寸图片在本地生成'
                onSave={onSave}
              />
            </View>
          ) : null}

          <Canvas type='2d' id='resizeCanvas' canvasId='resizeCanvas' className='hidden-canvas' />
        </View>
      </ScrollView>
    </View>
  )
}
