import { describe, expect, it } from 'vitest'
import { splitLoan, calculateCombinedMortgage, calculateMortgage } from './mortgage.logic'

describe('房贷计算器', () => {
  it('等额本息的月供固定且本金合计等于贷款', () => { const result = calculateMortgage(1_000_000, 3.5, 360, 'equal-interest'); expect(result.schedule[0].payment).toBeCloseTo(result.schedule[100].payment, 6); expect(result.schedule.reduce((s, m) => s + m.principal, 0)).toBeCloseTo(1_000_000, 2); expect(result.totalInterest).toBeGreaterThan(0) })
  it('等额本金月供递减', () => { const result = calculateMortgage(600_000, 3, 120, 'equal-principal'); const last = result.schedule[result.schedule.length - 1]; expect(result.firstPayment).toBeGreaterThan(last.payment); expect(last.balance).toBe(0) })
  it('处理零利率及组合贷', () => { expect(calculateMortgage(120_000, 0, 12, 'equal-interest').firstPayment).toBeCloseTo(10_000); const combined = calculateCombinedMortgage([{ principal: 400_000, annualRate: 3 }, { principal: 200_000, annualRate: 2.6 }], 240, 'equal-interest'); expect(combined.totalPayment).toBeGreaterThan(600_000); expect(() => calculateMortgage(1, -1, 12, 'equal-interest')).toThrow() })
  it('高利率长年限下等额本息末期余额归零，并拒绝 NaN/Infinity', () => {
    const highRate = calculateMortgage(1_000_000, 90, 480, 'equal-interest')
    expect(highRate.schedule[479].balance).toBe(0)
    expect(highRate.schedule.reduce((sum, row) => sum + row.principal, 0)).toBeCloseTo(1_000_000, 2)
    expect(() => calculateMortgage(NaN, 3.5, 360, 'equal-interest')).toThrow()
    expect(() => calculateMortgage(1_000_000, Infinity, 360, 'equal-interest')).toThrow()
  })
})

it('组合贷从一个总额分配，不能重复计入原公积金金额', () => {
  expect(splitLoan('fund', 100, 0)).toEqual({ commercial: 0, fund: 100 })
  expect(splitLoan('combined', 100, 40)).toEqual({ commercial: 60, fund: 40 })
  expect(splitLoan('commercial', 100, 40)).toEqual({ commercial: 100, fund: 0 })
  for (const amount of [0, -1, 100, 101, NaN]) {
    expect(() => splitLoan('combined', 100, amount)).toThrow()
  }
})

it('两种还款方式均按期合并商贷与公积金，保留全部 30 年明细', () => {
  const parts = [{ principal: 600000, annualRate: 3.2 }, { principal: 400000, annualRate: 2.6 }]
  const fixed = calculateCombinedMortgage(parts, 360, 'equal-interest')
  const decreasing = calculateCombinedMortgage(parts, 360, 'equal-principal')
  expect(fixed.schedule).toHaveLength(360)
  expect(fixed.schedule[12].month).toBe(13)
  expect(fixed.firstPayment).toBeCloseTo(4196.16, 2)
  expect(decreasing.firstPayment).toBeCloseTo(5244.44, 2)
  expect(fixed.totalInterest - decreasing.totalInterest).toBeCloseTo(65384.28, 2)
  expect(decreasing.schedule.reduce((sum, row) => sum + row.principal, 0)).toBeCloseTo(1000000, 2)
})
