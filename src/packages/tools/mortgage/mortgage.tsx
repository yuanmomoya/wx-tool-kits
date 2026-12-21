import { useState } from 'react'
import { Text, View } from '@tarojs/components'
import { useShareAppMessage, useShareTimeline } from '@tarojs/taro'
import { ToolkitPage, Action } from '@/components/Toolkit'
import { Field, Options, Summary, formatMoney } from '../components/ToolForm'
import { calculateCombinedMortgage, splitLoan, type LoanType, type RepaymentMode } from './mortgage.logic'
import './mortgage.scss'

const loanTypes = [
  ['commercial', '商业贷'],
  ['fund', '公积金'],
  ['combined', '组合贷'],
] as const
const modes = [
  ['equal-interest', '等额本息'],
  ['equal-principal', '等额本金'],
] as const
const sources = [
  ['direct', '贷款金额'],
  ['price', '房价与首付'],
] as const
const defaults = {
  total: '',
  fund: '',
  price: '',
  down: '30',
  years: '',
  commercialRate: '3.2',
  fundRate: '2.6',
}
const title = '房贷月供怎么算？等额本息和等额本金对比一下'
type Plan = ReturnType<typeof calculateCombinedMortgage>

export default function MortgagePage() {
  const [type, setType] = useState<LoanType>('commercial')
  const [source, setSource] = useState<'direct' | 'price'>('direct')
  const [mode, setMode] = useState<RepaymentMode>('equal-interest')
  const [data, setData] = useState(defaults)
  const [plans, setPlans] = useState<Record<RepaymentMode, Plan> | null>(null)
  const [error, setError] = useState('')
  const [year, setYear] = useState(0)
  const [details, setDetails] = useState(false)
  useShareAppMessage(() => ({ title, path: '/packages/tools/mortgage/mortgage' }))
  useShareTimeline(() => ({ title }))

  const mixed = type === 'combined'
  const fixed = mode === 'equal-interest'
  const other = fixed ? 'equal-principal' : 'equal-interest'
  const current = plans?.[mode]
  const alt = plans?.[other]
  const years = Number(data.years)
  const down = Number(data.down)
  const price = Number(data.price)
  const priceValid = price > 0 && !!data.down && down >= 0 && down < 100
  // 金额输入以万元为单位，分配时统一换算为分。
  const total = Math.round(
    (source === 'direct' ? Number(data.total) : priceValid ? (price * (100 - down)) / 100 : 0) * 1e6,
  )
  const fund = Math.round(Number(data.fund) * 1e6)
  const wan = (cents: number) => Number((cents / 1e6).toFixed(6))
  const difference = current && alt ? alt.totalInterest - current.totalInterest : 0

  function update(key: keyof typeof data, value: string) {
    setData((prev) => ({ ...prev, [key]: value }))
    setError('')
  }
  function field(key: keyof typeof data, label: string, unit: string) {
    return (
      <Field
        label={label}
        value={data[key]}
        onChange={(v) => update(key, v)}
        unit={unit}
        integer={key === 'years'}
      />
    )
  }

  function calculate() {
    if (source === 'price' && !priceValid) return setError('请填写房屋总价及低于 100% 的首付比例')
    if (!Number.isSafeInteger(total)) return setError('请检查贷款总额')
    let split
    try {
      split = splitLoan(type, total, fund)
    } catch (e) {
      return setError((e as Error).message)
    }
    if (!Number.isInteger(years) || years < 1 || years > 40) return setError('贷款年限需为 1 至 40 的整数')
    const parts = [
      { principal: split.commercial / 100, rate: data.commercialRate },
      { principal: split.fund / 100, rate: data.fundRate },
    ].filter((part) => part.principal > 0)
    if (parts.some(({ rate }) => !rate || !(Number(rate) >= 0 && Number(rate) <= 100)))
      return setError('请填写 0 至 100 之间的年利率')
    const loans = parts.map(({ principal, rate }) => ({ principal, annualRate: Number(rate) }))
    setPlans({
      'equal-interest': calculateCombinedMortgage(loans, years * 12, 'equal-interest'),
      'equal-principal': calculateCombinedMortgage(loans, years * 12, 'equal-principal'),
    })
    setError('')
    setYear(0)
    setDetails(false)
  }

  return (
    <ToolkitPage
      tool='mortgage'
      showIntro={!plans}
      title='房贷计算器'
      error={error}
      scrollKey={plans ? 'summary' : 'inputs'}
      footer={
        plans ? (
          <Action onClick={() => setPlans(null)}>修改贷款方案　→</Action>
        ) : (
          <Action onClick={calculate}>计算月供　→</Action>
        )
      }
    >
      {current && alt ? (
        <>
          <Summary
            label={fixed ? '每月还款' : '首月月供'}
            amount={formatMoney(current.firstPayment)}
            unit='元'
            items={[
              ['利息总额（万元）', formatMoney(current.totalInterest / 10000)],
              ['还款总额（万元）', formatMoney(current.totalPayment / 10000)],
            ]}
          >
            <Text className='form-detail'>
              {loanTypes.find((item) => item[0] === type)?.[1]} · 贷款 {wan(total)} 万元 · {years * 12} 期 ·{' '}
              {fixed ? '等额本息' : '等额本金'}
            </Text>
            {mixed && (
              <Text className='form-detail'>
                商贷 {wan(total - fund)} 万元（{data.commercialRate}%） · 公积金 {wan(fund)} 万元（
                {data.fundRate}%）
              </Text>
            )}
            {!fixed && (
              <Text className='form-detail'>
                每月约递减 {formatMoney(current.firstPayment - current.schedule[1].payment)} 元
              </Text>
            )}
          </Summary>
          <Text className='form-section'>还款方式对比</Text>
          <View className='kit-card'>
            <View className='form-row'>
              <Text className='loan-bold'>{fixed ? '等额本金' : '等额本息'}</Text>
              <Text>首月 {formatMoney(alt.firstPayment)} 元</Text>
            </View>
            <Text className='kit-note'>
              同一方案下，{fixed ? '等额本金' : '等额本息'}的总利息
              {Math.abs(difference) < 0.005
                ? '相同'
                : (difference < 0 ? '少 ' : '多 ') + formatMoney(Math.abs(difference)) + ' 元'}
              。
            </Text>
            <View className='kit-link form-space' onClick={() => setMode(other)}>
              切换为{fixed ? '等额本金' : '等额本息'}　→
            </View>
          </View>
          <View className='kit-card'>
            <View className='form-row' onClick={() => setDetails(!details)}>
              <Text className='loan-bold'>还款明细</Text>
              <Text>{details ? '收起　×' : '按年查看　⌄'}</Text>
            </View>
            {details && (
              <>
                <View className='form-row'>
                  <View
                    className={`kit-link ${year === 0 ? 'kit-disabled' : ''}`}
                    onClick={() => setYear(Math.max(0, year - 1))}
                  >
                    上一年
                  </View>
                  <Text>第 {year + 1} 年</Text>
                  <View
                    className={`kit-link ${year === years - 1 ? 'kit-disabled' : ''}`}
                    onClick={() => setYear(Math.min(years - 1, year + 1))}
                  >
                    下一年
                  </View>
                </View>
                <View className='loan-row loan-bold'>
                  <Text className='loan-period'>期数</Text>
                  {['月供', '本金', '利息'].map((label) => (
                    <Text className='loan-money' key={label}>
                      {label}
                    </Text>
                  ))}
                </View>
                {current.schedule.slice(year * 12, year * 12 + 12).map((row) => (
                  <View key={row.month} className='loan-row'>
                    <Text className='loan-period'>{row.month}</Text>
                    <Text className='loan-money'>{formatMoney(row.payment)}</Text>
                    <Text className='loan-money'>{formatMoney(row.principal)}</Text>
                    <Text className='loan-money'>{formatMoney(row.interest)}</Text>
                  </View>
                ))}
              </>
            )}
          </View>
          <Text className='kit-note'>明细单位为元。结果为试算值，实际还款计划以贷款合同为准。</Text>
        </>
      ) : (
        <>
          <Options
            options={loanTypes}
            value={type}
            onChange={(v) => {
              setType(v)
              setError('')
            }}
          />
          <Text className='form-section'>贷款金额</Text>
          <View className='kit-card'>
            <Options
              options={sources}
              value={source}
              onChange={(v) => {
                setSource(v)
                setError('')
              }}
            />
            {source === 'price' ? (
              <>
                {field('price', '房屋总价', '万元')}
                {field('down', '首付比例', '%')}
                <Options
                  chips
                  options={['20', '30', '40', '50'].map((n) => [n, n + '%'] as const)}
                  value={data.down}
                  onChange={(v) => update('down', v)}
                />
                {priceValid && (
                  <Text className='kit-note'>首付 {Number(((price * down) / 100).toFixed(6))} 万元</Text>
                )}
                <View className='form-row'>
                  <Text>贷款总额</Text>
                  <Text className='loan-highlight'>{total > 0 ? wan(total) + ' 万元' : '待填写'}</Text>
                </View>
              </>
            ) : (
              field('total', '贷款总额', '万元')
            )}
            {mixed && (
              <>
                {field('fund', '其中公积金', '万元')}
                <View className='form-row'>
                  <Text>剩余商贷</Text>
                  <Text className='loan-highlight'>
                    {fund > 0 && total > fund ? wan(total - fund) + ' 万元' : '待分配'}
                  </Text>
                </View>
              </>
            )}
            {field('years', '贷款年限', '年')}
            <Options
              chips
              options={['10', '20', '30'].map((n) => [n, n + ' 年'] as const)}
              value={data.years}
              onChange={(v) => update('years', v)}
            />
          </View>
          <Text className='form-section'>利率与还款方式</Text>
          <View className='kit-card'>
            {type !== 'fund' && field('commercialRate', '商贷年利率', '%')}
            {type !== 'commercial' && field('fundRate', '公积金年利率', '%')}
            <Text className='kit-note form-space'>预填利率仅供试算，请按实际情况修改。</Text>
            <View className='form-space'>
              <Options options={modes} value={mode} onChange={(v) => setMode(v)} />
            </View>
            <Text className='kit-note form-space'>
              {fixed ? '每月还款金额相同。' : '每月偿还相同本金，月供逐月减少。'}
            </Text>
          </View>
        </>
      )}
    </ToolkitPage>
  )
}
