import { useState } from 'react'
import { Text, View } from '@tarojs/components'
import { useShareAppMessage, useShareTimeline } from '@tarojs/taro'
import { ToolkitPage, Action } from '@/components/Toolkit'
import { Field, Summary } from '../components/ToolForm'
import { calculateBmi } from './bmi.logic'
import './bmi.scss'

// 各色段按仪表范围 12–40 内的实际区间宽度绘制，名称在对应区间居中。
const levels = {
  underweight: { label: '偏瘦', span: 6.5, color: '#8ec8ff' },
  normal: { label: '正常', span: 5.5, color: '#7dcfb6' },
  overweight: { label: '超重', span: 4, color: '#f0c36a' },
  obese: { label: '肥胖', span: 12, color: '#f08a8a' },
}
const title = '输入身高体重，快速算一下自己的 BMI'

export default function BmiPage() {
  const [data, setData] = useState({ height: '', weight: '' })
  const [result, setResult] = useState<ReturnType<typeof calculateBmi> | null>(null)
  const [error, setError] = useState('')
  useShareAppMessage(() => ({ title, path: '/packages/tools/bmi/bmi' }))
  useShareTimeline(() => ({ title }))

  function edit(next: typeof data) {
    setData(next)
    setResult(null)
    setError('')
  }
  function calculate() {
    const height = Number(data.height),
      weight = Number(data.weight)
    if (!(height >= 80 && height <= 250)) return setError('请填写 80 至 250 厘米的身高')
    if (!(weight >= 20 && weight <= 300)) return setError('请填写 20 至 300 千克的体重')
    setResult(calculateBmi(height, weight))
  }

  return (
    <ToolkitPage
      tool='bmi'
      showIntro={!result}
      title='BMI 计算'
      error={error}
      footer={<Action onClick={calculate}>{result ? '重新计算' : '计算 BMI'}　→</Action>}
    >
      <Text className='form-section'>身高和体重</Text>
      <View className='kit-card'>
        <Field
          label='身高'
          unit='cm'
          value={data.height}
          onChange={(height) => edit({ ...data, height })}
        />
        <Field
          label='体重'
          unit='kg'
          value={data.weight}
          onChange={(weight) => edit({ ...data, weight })}
        />
      </View>
      {result && (
        <>
          <Summary
            label='本次 BMI'
            amount={result.bmi.toFixed(1)}
            unit={levels[result.level].label}
            items={[
              ['身高', data.height + ' cm'],
              ['体重', data.weight + ' kg'],
            ]}
          >
            <Text className='form-detail'>
              对应身高的参考体重范围　{result.healthyWeight.map((v) => v.toFixed(1)).join(' – ')} kg
            </Text>
          </Summary>
          <View className='kit-card'>
            <View className='bmi-track'>
              {Object.values(levels).map(({ label, span, color }, index, bands) => (
                <View className='bmi-level' key={label} style={{ flex: span }}>
                  <View
                    className={index === bands.length - 1 ? 'bmi-band bmi-band-end' : 'bmi-band'}
                    style={{ backgroundColor: color }}
                  />
                  <Text>{label}</Text>
                </View>
              ))}
              <View className='bmi-marker' style={{ left: result.markerPercent + '%' }} />
            </View>
            <View className='kit-link form-space' onClick={() => edit({ height: '', weight: '' })}>
              重新填写
            </View>
          </View>
        </>
      )}
      <Text className='kit-note'>结果仅供成人参考。本次输入只用于计算，关闭页面后清除。</Text>
    </ToolkitPage>
  )
}
