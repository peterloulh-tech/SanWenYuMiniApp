import { fromCents, requireCentAmount } from './money'

export function getAvailablePaymentOptions(total, availableBalance) {
  const totalCents = requireCentAmount(total, '演示订单金额')
  const availableBalanceCents = Math.max(requireCentAmount(availableBalance, '演示余额'), 0)
  if (availableBalanceCents >= totalCents) {
    return [
      { id: 'balance', method: 'balance', useBalance: true },
      { id: 'wechat', method: 'wechat', useBalance: false },
      { id: 'alipay', method: 'alipay', useBalance: false },
    ]
  }
  if (availableBalanceCents > 0) {
    return [
      { id: 'balance-wechat', method: 'wechat', useBalance: true },
      { id: 'balance-alipay', method: 'alipay', useBalance: true },
      { id: 'wechat', method: 'wechat', useBalance: false },
      { id: 'alipay', method: 'alipay', useBalance: false },
    ]
  }
  return [
    { id: 'wechat', method: 'wechat', useBalance: false },
    { id: 'alipay', method: 'alipay', useBalance: false },
  ]
}

export function splitPayment(total, availableBalance, method, useBalance = true) {
  if (!Number.isFinite(total) || total <= 0) throw new Error('演示订单金额必须大于 0')
  if (!Number.isFinite(availableBalance)) throw new Error('演示余额必须是有效金额')
  if (!['balance', 'wechat', 'alipay'].includes(method)) throw new Error('不支持的演示支付方式')
  const totalCents = requireCentAmount(total, '演示订单金额')
  if (totalCents < 1) throw new Error('演示订单金额不得低于 0.01 元')
  const availableBalanceCents = Math.max(requireCentAmount(availableBalance, '演示余额'), 0)
  if (method === 'balance') {
    if (availableBalanceCents < totalCents) throw new Error('演示余额不足')
    return { balance: fromCents(totalCents), external: 0 }
  }
  const balanceCents = useBalance ? Math.min(availableBalanceCents, totalCents) : 0
  return {
    balance: fromCents(balanceCents),
    external: fromCents(totalCents - balanceCents),
  }
}
