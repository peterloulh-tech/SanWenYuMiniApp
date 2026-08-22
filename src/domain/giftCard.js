export function createGiftCard({ amount, paymentMethod }) {
  if (!Number.isFinite(amount) || amount <= 0) throw new Error('礼品卡面值必须大于 0 元')
  if (amount > 1000) throw new Error('单张礼品卡最高 1000 元')
  if (paymentMethod !== 'cash') throw new Error('礼品卡只能现金单独购买')
  return {
    amount,
    status: 'unredeemed',
    anonymous: true,
    transferCount: 0,
    associatedAccount: null,
  }
}

export function redeemCard(card) {
  if (card.status !== 'unredeemed') throw new Error('仅未兑入礼品卡可兑入')
  return {
    ...card,
    status: 'redeemed',
    balanceDelta: card.amount,
    reversible: false,
  }
}

export function transferCard(card) {
  if (card.status !== 'unredeemed') throw new Error('仅未兑入礼品卡可转赠')
  return {
    ...card,
    status: 'transfer_pending',
    transferCount: (card.transferCount || 0) + 1,
  }
}

export function requestCardReturn(card) {
  if (card.status !== 'unredeemed') throw new Error('仅未兑入礼品卡可申请退卡')
  return {
    ...card,
    status: 'return_pending',
    estimatedRefund: Math.floor(card.amount * 0.9),
    reviewRequired: true,
  }
}
