export function splitPayment(total, availableBalance, method, useBalance = true) {
  if (!Number.isFinite(total) || total <= 0) throw new Error('演示订单金额必须大于 0')
  if (!['balance', 'wechat', 'alipay'].includes(method)) throw new Error('不支持的演示支付方式')
  if (method === 'balance') {
    if (availableBalance < total) throw new Error('演示余额不足')
    return { balance: total, external: 0 }
  }
  const balance = useBalance ? Math.min(Math.max(availableBalance, 0), total) : 0
  return { balance, external: total - balance }
}
