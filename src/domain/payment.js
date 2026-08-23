function toCents(amount) {
  return Math.round(amount * 100)
}

function fromCents(amount) {
  return amount / 100
}

export function splitPayment(total, availableBalance, method, useBalance = true) {
  if (!Number.isFinite(total) || total <= 0) throw new Error('演示订单金额必须大于 0')
  if (!Number.isFinite(availableBalance)) throw new Error('演示余额必须是有效金额')
  if (!['balance', 'wechat', 'alipay'].includes(method)) throw new Error('不支持的演示支付方式')
  const totalCents = toCents(total)
  const availableBalanceCents = Math.max(toCents(availableBalance), 0)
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
