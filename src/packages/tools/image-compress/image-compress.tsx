import { useEffect, useRef, useState } from 'react'
import { Canvas, Image, Input, Slider, Text, View } from '@tarojs/components'
import Taro, { useShareAppMessage, useShareTimeline } from '@tarojs/taro'
import { Action, ToolkitPage } from '@/components/Toolkit'
import { Field, Options, Summary } from '../components/ToolForm'
import {
  CompressCancelledError,
  localCompress,
  resolveOutputFormat,
  targetBytesOf,
} from '@/services/localCompress'
import {
  CompressParams,
  CompressResult,
  DEFAULT_PARAMS,
  LocalImage,
  OUTPUT_FORMATS,
  SCALE_PRESETS,
  SUPPORTED_INPUT,
  TARGET_PRESETS,
} from '@/types/compress'
import { compressionError } from './image-compress.logic'
import { formatBytes, formatDuration, guessFormat } from '@/utils/format'
import { chooseImages } from '@/utils/image-picker'
import { isSaveCancel, saveImageToAlbum } from '@/utils/image-save'

import './image-compress.scss'

async function toLocalImage(
  path: string,
  size: number,
  width?: number,
  height?: number,
): Promise<LocalImage | null> {
  if (size > 50 * 1024 * 1024) {
    Taro.showToast({ title: '图片超过 50MB，请选择更小的文件', icon: 'none' })
    return null
  }

  let w = width
  let h = height
  let typeHint = ''
  try {
    const info = await Taro.getImageInfo({ src: path })
    w = info.width
    h = info.height
    typeHint = info.type || ''
  } catch {
    // ignore
  }

  const name = path.split('/').pop() || `image_${Date.now()}.jpg`
  const fromName = (guessFormat(name) || '').toLowerCase().replace(/^jpeg$/, 'jpg')
  const fromType = typeHint.toLowerCase().replace(/^jpeg$/, 'jpg')
  const format = SUPPORTED_INPUT.has(fromName) ? fromName : SUPPORTED_INPUT.has(fromType) ? fromType : ''
  if (!format) {
    Taro.showToast({ title: '仅支持 JPG、PNG', icon: 'none' })
    return null
  }

  return {
    path,
    size,
    name,
    width: w,
    height: h,
    format: format === 'png' ? 'PNG' : 'JPG',
  }
}

const modes = [
  ['target_size', '按大小'],
  ['quality', '按画质'],
] as const
const formats = OUTPUT_FORMATS.map((item) => [item.value, item.label] as const)
const sizes = [
  ['keep', '保持尺寸'],
  ['scale', '按比例缩小'],
  ['custom', '自定义像素'],
] as const
const presets = TARGET_PRESETS.map((kb) => [String(kb), kb === 1024 ? '1 MB' : kb + ' KB'] as const)

export default function ImageCompressPage() {
  const [image, setImage] = useState<LocalImage | null>(null)
  const [params, setParams] = useState<CompressParams>({ ...DEFAULT_PARAMS, quality: 75 })
  const [target, setTarget] = useState(String(DEFAULT_PARAMS.target_size_value))
  const [advanced, setAdvanced] = useState(false)
  const [picking, setPicking] = useState(false)
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState<CompressResult | null>(null)
  const [error, setError] = useState('')
  const [progress, setProgress] = useState('')
  const job = useRef<{ cancelled: boolean } | null>(null)
  const busy = !!progress
  const bySize = params.mode === 'target_size'
  const submitParams = { ...params, target_size_value: Number(target) }
  const invalid = image ? compressionError(image.size, submitParams) : ''
  const png = image && resolveOutputFormat(image, params) === 'png'
  const resultPath = result?.localPath
  const preview = resultPath || image?.path
  const overTarget = result && bySize && !result.reached_target
  const step = result ? 2 : image ? 1 : 0

  useEffect(
    () => () => {
      if (job.current) job.current.cancelled = true
    },
    [],
  )

  function patch(partial: Partial<CompressParams>) {
    setParams((prev) => ({ ...prev, ...partial }))
    setError('')
  }
  async function onPick() {
    if (busy || picking || saving) return
    setPicking(true)
    try {
      const [file] = await chooseImages()
      if (!file?.tempFilePath) return
      const next = await toLocalImage(file.tempFilePath, file.size, file.width, file.height)
      if (!next) return
      setImage(next)
      setResult(null)
      setError('')
      if (next.size <= 5 * 1024) patch({ mode: 'quality' })
      else if (bySize && targetBytesOf(submitParams) >= next.size) {
        setTarget(String(Math.max(5, Math.floor(next.size / 2048))))
        patch({ target_size_unit: 'KB' })
      }
    } catch {
      Taro.showToast({ title: '选图失败，请重试', icon: 'none' })
    } finally {
      setPicking(false)
    }
  }
  async function onCompress() {
    if (!image || invalid || job.current || picking) return
    const signal = { cancelled: false }
    job.current = signal
    setError('')
    setProgress('准备中')
    try {
      const next = await localCompress(image, submitParams, {
        signal,
        onProgress: (n, label) => {
          if (!signal.cancelled) setProgress(label + ' · ' + n + '%')
        },
      })
      if (!signal.cancelled) setResult(next)
    } catch (e) {
      if (!signal.cancelled && !(e instanceof CompressCancelledError)) {
        setError(e instanceof Error ? e.message : '压缩失败，请稍后重试')
      }
    } finally {
      job.current = null
      setProgress('')
    }
  }

  const onSave = async () => {
    if (!resultPath || saving) return
    setSaving(true)
    try {
      await saveImageToAlbum({
        filePath: resultPath,
        permissionText: '打开权限后就能保存压缩后的图片。',
      })
      Taro.showToast({ title: '已保存到相册', icon: 'success' })
    } catch (error: any) {
      if (error?.handled || isSaveCancel(error)) return
      Taro.showToast({ title: error?.userMessage || '保存失败', icon: 'none' })
    } finally {
      setSaving(false)
    }
  }

  const onPreview = (path: string) => {
    if (!path) return
    Taro.previewImage({ current: path, urls: [path] })
  }

  useShareAppMessage(() => ({
    title: '图片太大不好发？试试本地图片压缩工具',
    path: '/packages/tools/image-compress/image-compress',
  }))

  useShareTimeline(() => ({
    title: '图片压缩工具：本地处理，发图更省事',
  }))

  const footer = busy ? (
    <Action
      minor
      onClick={() => {
        if (job.current) job.current.cancelled = true
      }}
    >
      取消压缩
    </Action>
  ) : result ? (
    <>
      <Action minor disabled={picking || saving} onClick={() => setResult(null)}>
        调整参数
      </Action>
      <Action disabled={picking || saving} onClick={onSave}>
        {saving ? '保存中…' : '保存图片'}
      </Action>
    </>
  ) : image ? (
    <Action disabled={!!invalid || picking} onClick={onCompress}>
      {error ? '重新压缩' : '开始压缩'}　→
    </Action>
  ) : null

  return (
    <>
      <ToolkitPage
        tool='image-compress'
        showIntro={!image}
        title='图片压缩'
        footer={footer}
        error={busy ? '' : invalid || error}
        scrollKey={busy ? 'busy' : String(step)}
      >
        <View className='compress-steps'>
          {['选图片', '调参数', '看结果'].map((label, i) => (
            <View key={label} className={`compress-step ${step === i ? 'compress-active' : ''}`}>
              <View className='compress-number'>{i + 1}</View>
              <Text>{label}</Text>
            </View>
          ))}
        </View>
        {!image ? (
          <>
            <View className='compress-upload' hoverClass='kit-press' onClick={onPick}>
              <Image className='compress-icon' src='/assets/icons/directory/photo.png' />
              <Text className='kit-title'>{picking ? '正在选图…' : '选择一张图片'}</Text>
              <Text className='kit-note'>从相册选择或拍照 · JPG / PNG · 最大 50 MB</Text>
            </View>
            <Text className='kit-note form-space'>
              选图后会临时上传至微信云环境进行内容安全检测。压缩在本机完成。
            </Text>
          </>
        ) : (
          <>
            {result && (
              <Summary
                label={
                  overTarget
                    ? '未达到目标大小'
                    : result.output.size_bytes >= image.size
                      ? '体积未减小'
                      : '压缩后大小'
                }
                amount={formatBytes(result.output.size_bytes)}
                items={[
                  ['原图大小', formatBytes(image.size)],
                  ['节省空间', result.ratio_reduced + '%'],
                ]}
              >
                <Text className='form-detail'>
                  {bySize ? '目标 ' + target + ' ' + params.target_size_unit : '按画质导出'} ·{' '}
                  {result.output.format} · {result.output.width} × {result.output.height} px
                </Text>
              </Summary>
            )}
            <View className='kit-card'>
              {preview && (
                <View className='compress-preview' onClick={() => onPreview(preview)}>
                  <Image className='compress-image' src={preview} mode='aspectFit' />
                  <Text className='compress-zoom'>点击放大</Text>
                </View>
              )}
              <View className='form-row'>
                <Text className='compress-name'>{result ? '压缩后预览' : image.name}</Text>
                {!busy && !saving && (
                  <View className='kit-link' onClick={onPick}>
                    {picking ? '选图中…' : '重新选图'}
                  </View>
                )}
              </View>
              {result ? (
                <View className='kit-link' onClick={() => onPreview(image.path)}>
                  查看原图　→
                </View>
              ) : (
                <Text className='kit-note'>
                  {formatBytes(image.size)}{' '}
                  {image.width && image.height ? ' · ' + image.width + ' × ' + image.height + ' px' : ''} ·{' '}
                  {image.format}
                </Text>
              )}
            </View>
            {busy ? (
              <Text className='compress-progress'>{progress}</Text>
            ) : result ? (
              <>
                {result.warnings.map((warning) => (
                  <Text key={warning} className='kit-error'>
                    {warning}
                  </Text>
                ))}
                {(result.message || overTarget) && (
                  <Text className='kit-error'>
                    {result.message || '文件略大于目标，可调低目标大小或缩小尺寸后重试。'}
                  </Text>
                )}
                <Text className='kit-note'>
                  耗时 {formatDuration(result.elapsed_ms)} · 保存后可在手机相册中查看。
                </Text>
              </>
            ) : (
              <>
                <Text className='form-section'>压缩方式</Text>
                <View className='kit-card'>
                  <Options options={modes} value={params.mode} onChange={(mode) => patch({ mode })} />
                  {bySize ? (
                    <>
                      <View className='form-row'>
                        <Text>目标大小</Text>
                        <Input
                          className='form-input'
                          type='digit'
                          maxlength={10}
                          value={target}
                          placeholder='请输入'
                          onInput={(event) => {
                            setTarget(event.detail.value)
                            setError('')
                          }}
                        />
                        <View className='compress-unit'>
                          <Options
                            options={
                              [
                                ['KB', 'KB'],
                                ['MB', 'MB'],
                              ] as const
                            }
                            value={params.target_size_unit}
                            onChange={(unit) => patch({ target_size_unit: unit })}
                          />
                        </View>
                      </View>
                      <Options
                        chips
                        options={presets}
                        value={String(targetBytesOf(submitParams) / 1024)}
                        onChange={(kb) => {
                          setTarget(kb === '1024' ? '1' : kb)
                          patch({ target_size_unit: kb === '1024' ? 'MB' : 'KB' })
                        }}
                      />
                      <Text className='kit-note form-space'>
                        目标至少 5 KB 且需小于原图。压缩时可能缩小尺寸，请核对最终大小。
                      </Text>
                    </>
                  ) : png ? (
                    <Text className='kit-note form-space'>
                      PNG 不支持调整画质，请缩小尺寸或切换为 JPG。
                    </Text>
                  ) : (
                    <>
                      <View className='form-row'>
                        <Text>画质</Text>
                        <Text>{params.quality}%</Text>
                      </View>
                      <Slider
                        value={params.quality}
                        min={20}
                        max={95}
                        step={1}
                        activeColor='#1761dd'
                        blockSize={22}
                        onChange={(event) => patch({ quality: Number(event.detail.value) })}
                      />
                    </>
                  )}
                </View>
                <View className='kit-card'>
                  <View className='form-row' onClick={() => setAdvanced(!advanced)}>
                    <Text className='compress-name'>格式与尺寸</Text>
                    <Text className='kit-note'>
                      {params.output_format === 'keep' ? '原格式' : params.output_format.toUpperCase()} ·{' '}
                      {params.size_mode === 'custom'
                        ? '自定义'
                        : params.size_mode === 'scale'
                          ? params.scale_percent + '%'
                          : '100%'}
                    </Text>
                    <Text className='kit-link'>{advanced ? '收起' : '展开'}</Text>
                  </View>
                  {advanced && (
                    <>
                      <Options
                        options={formats}
                        value={params.output_format}
                        onChange={(output_format) => patch({ output_format })}
                      />
                      <View className='form-space'>
                        <Options
                          options={sizes}
                          value={params.size_mode}
                          onChange={(size_mode) => patch({ size_mode })}
                        />
                      </View>
                      {params.size_mode === 'scale' && (
                        <Options
                          chips
                          value={String(params.scale_percent)}
                          options={SCALE_PRESETS.map((n) => [String(n), n + '%'] as const)}
                          onChange={(v) => patch({ scale_percent: Number(v) })}
                        />
                      )}
                      {params.size_mode === 'custom' && (
                        <>
                          <Field
                            integer
                            label='宽度'
                            unit='px'
                            value={Number.isFinite(params.custom_width) ? String(params.custom_width) : ''}
                            placeholder='可留空'
                            onChange={(v) => {
                              const cleaned = v.replace(/\D/g, '')
                              patch({ custom_width: cleaned ? Number(cleaned) : null })
                            }}
                          />
                          <Field
                            integer
                            label='高度'
                            unit='px'
                            value={Number.isFinite(params.custom_height) ? String(params.custom_height) : ''}
                            placeholder='可留空'
                            onChange={(v) => {
                              const cleaned = v.replace(/\D/g, '')
                              patch({ custom_height: cleaned ? Number(cleaned) : null })
                            }}
                          />
                          <View
                            className='kit-link form-space'
                            onClick={() => patch({ lock_aspect: !params.lock_aspect })}
                          >
                            {params.lock_aspect ? '☑' : '☐'} 保持原图比例
                          </View>
                          <Text className='kit-note'>只填写一边时自动等比缩放，最长边限制为 4096 px。</Text>
                        </>
                      )}
                    </>
                  )}
                </View>
              </>
            )}
          </>
        )}
      </ToolkitPage>
      <Canvas type='2d' id='compressCanvas' canvasId='compressCanvas' className='compress-canvas' />
    </>
  )
}
