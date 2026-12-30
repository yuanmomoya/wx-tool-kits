import { useState } from 'react'
import { View, Text } from '@tarojs/components'
import { useShareAppMessage, useShareTimeline } from '@tarojs/taro'
import { ToolkitPage, Action } from '@/components/Toolkit'
import { Field, Options, Summary, formatMoney } from '../components/ToolForm'
import { calculateSalary } from './salary.logic'
import './salary.scss'

const defaults = {
  salary: '',
  special: '',
  fund: '7',
  pension: '8',
  medical: '2',
  job: '0.5',
  injury: '0',
  birth: '0',
}
const rates = [
  ['pension', '养老保险'],
  ['medical', '医疗保险'],
  ['job', '失业保险'],
  ['injury', '工伤保险'],
  ['birth', '生育保险'],
] as const
const title = '税后工资到手多少？五险一金和个税一起算'

export default function SalaryPage() {
  const [data, setData] = useState(defaults)
  const [expanded, setExpanded] = useState(false)
  const [result, setResult] = useState<ReturnType<typeof calculateSalary> | null>(null)
  const [error, setError] = useState('')
  useShareAppMessage(() => ({ title, path: '/packages/tools/salary/salary' }))
  useShareTimeline(() => ({ title }))

  const gross = Number(data.salary)
  const rate = rates.reduce((sum, [key]) => sum + Number(data[key]), 0)
  const social = (gross * rate) / 100
  const fund = (gross * Number(data.fund)) / 100

  function update(key: keyof typeof data, value: string) {
    setData((prev) => ({ ...prev, [key]: value }))
    setResult(null)
    setError('')
  }

  function calculate() {
    if (!Number.isFinite(gross) || gross <= 0) return setError('请填写大于 0 的税前月薪')
    if (
      !data.fund ||
      !(Number(data.fund) >= 0) ||
      rates.some(([key]) => !data[key] || !(Number(data[key]) >= 0)) ||
      rate + Number(data.fund) > 100
    ) {
      setExpanded(true)
      return setError('请检查各项缴费比例，无需缴纳请填 0，合计不能超过 100%')
    }
    const special = Number(data.special || 0)
    if (!Number.isFinite(special) || special < 0) return setError('专项附加扣除应为非负数')
    setResult(calculateSalary(gross, social, fund, special))
  }

  return (
    <ToolkitPage
      tool='salary'
      showIntro={!result}
      title='工资计算器'
      error={error}
      showTop={!!result}
      footer={<Action onClick={calculate}>{result ? '重新计算' : '计算到手工资'}　→</Action>}
    >
      {result && (
        <Summary
          label='预计每月到手'
          amount={formatMoney(result.net)}
          unit='元'
          items={[
            ['个人所得税（元）', formatMoney(result.tax)],
            ['五险一金（元）', formatMoney(social + fund)],
          ]}
        >
          <Text className='form-detail'>
            五险 {formatMoney(social)} 元 · 公积金 {formatMoney(fund)} 元
          </Text>
          <Text className='form-detail'>
            应纳税所得额 {formatMoney(result.taxableIncome)} 元 · 到手{' '}
            {Math.round((result.net / gross) * 100)}%
          </Text>
        </Summary>
      )}
      <Text className='form-section'>薪资信息</Text>
      <View className='kit-card'>
        <Field label='税前月薪' unit='元' value={data.salary} onChange={(v) => update('salary', v)} />
        <Field
          label='专项附加扣除'
          unit='元'
          value={data.special}
          placeholder='选填'
          onChange={(v) => update('special', v)}
        />
      </View>
      <Text className='form-section'>个人缴费比例</Text>
      <View className='kit-card'>
        <Field label='住房公积金' unit='%' value={data.fund} onChange={(v) => update('fund', v)} />
        <Options
          chips
          options={['5', '7', '12'].map((n) => [n, n + '%'] as const)}
          value={data.fund}
          onChange={(v) => update('fund', v)}
        />
        <View className='form-row' onClick={() => setExpanded(!expanded)}>
          <Text className='salary-title'>
            五险明细　{Number.isFinite(rate) ? Number(rate.toFixed(3)) + '%' : '待检查'}
          </Text>
          <Text className='kit-link'>{expanded ? '收起' : '展开'}</Text>
        </View>
        {expanded && (
          <>
            {rates.map(([key, name]) => (
              <View key={key}>
                <Field label={name} unit='%' value={data[key]} onChange={(v) => update(key, v)} />
                {Number.isFinite(gross) && gross > 0 && data[key] && Number.isFinite(Number(data[key])) && Number(data[key]) >= 0 && (
                  <Text className='salary-preview'>
                    个人扣除 {formatMoney((gross * Number(data[key])) / 100)} 元
                  </Text>
                )}
              </View>
            ))}
            <Text className='kit-note'>工伤和生育保险默认由单位缴纳，可按实际情况修改个人比例。</Text>
          </>
        )}
        <Text className='kit-note form-space'>按月度速算方式估算，请根据实际缴费情况修改比例。</Text>
      </View>
    </ToolkitPage>
  )
}
