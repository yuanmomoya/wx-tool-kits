export type RepaymentMode = 'equal-interest' | 'equal-principal'

export interface MortgageMonth { month: number; payment: number; principal: number; interest: number; balance: number }

export function calculateMortgage(principal: number, annualRate: number, months: number, mode: RepaymentMode) {
  if (
    !Number.isFinite(principal) ||
    !Number.isFinite(annualRate) ||
    principal < 0 ||
    annualRate < 0 ||
    !Number.isInteger(months) ||
    months <= 0
  ) {
    throw new RangeError('贷款参数无效')
  }
  const monthlyRate = annualRate / 12 / 100
  const schedule: MortgageMonth[] = []
  let balance = principal
  const firstPrincipal =
    monthlyRate === 0
      ? principal / months
      : (principal * monthlyRate) / Math.expm1(months * Math.log1p(monthlyRate))
  const monthlyPrincipal = principal / months
  for (let month = 1; month <= months; month += 1) {
    const interest = balance * monthlyRate
    const rawPrincipal =
      mode === 'equal-interest'
        ? firstPrincipal * (1 + monthlyRate) ** (month - 1)
        : monthlyPrincipal
    const currentPrincipal = month === months ? balance : Math.min(balance, rawPrincipal)
    const payment = currentPrincipal + interest
    balance = month === months ? 0 : Math.max(0, balance - currentPrincipal)
    schedule.push({ month, payment, principal: currentPrincipal, interest, balance })
  }
  const totalPayment = schedule.reduce((sum, item) => sum + item.payment, 0)
  return { firstPayment: schedule[0]?.payment || 0, totalPayment, totalInterest: totalPayment - principal, schedule }
}

export function calculateCombinedMortgage(parts: Array<{ principal: number; annualRate: number }>, months: number, mode: RepaymentMode) {
  const results = parts.map((part) => calculateMortgage(part.principal, part.annualRate, months, mode))
  return {
    schedule: Array.from({ length: months }, (_, index) => {
      const row = { month: index + 1, payment: 0, principal: 0, interest: 0, balance: 0 }
      for (const result of results) {
        const part = result.schedule[index]
        row.payment += part.payment
        row.principal += part.principal
        row.interest += part.interest
        row.balance += part.balance
      }
      return row
    }),
    firstPayment: results.reduce((sum, result) => sum + result.firstPayment, 0),
    totalInterest: results.reduce((sum, result) => sum + result.totalInterest, 0),
    totalPayment: results.reduce((sum, result) => sum + result.totalPayment, 0),
  }
}

export type LoanType = 'commercial' | 'fund' | 'combined'

export function splitLoan(type: LoanType, total: number, fundPart: number) {
  if (!Number.isFinite(total) || total <= 0) throw new RangeError('请填写大于 0 的贷款总额')
  const fund = type === 'fund' ? total : type === 'commercial' ? 0 : fundPart
  if (type === 'combined' && (!Number.isFinite(fund) || fund <= 0 || fund >= total)) {
    throw new RangeError('公积金贷款金额应大于 0，且小于贷款总额')
  }
  return { commercial: total - fund, fund }
}
