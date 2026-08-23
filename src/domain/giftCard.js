const RETURN_REFUND_RATE = 0.97
const RETURN_DEDUCTION_RATE = 0.03
const RETURN_POLICY_VERSION = 'demo-2026-08-3pct'

function toCents(amount) {
  return Math.round(amount * 100)
}

function fromCents(amount) {
  return amount / 100
}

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
    isDemo: true,
  }
}

export function createGiftCardsFromPlan({ total, cards, paymentMethod }) {
  if (!Array.isArray(cards) || cards.length === 0) throw new Error('礼品卡套餐至少包含一张卡')
  if (total === 1688 && (cards.length !== 2 || !cards.includes(1000) || !cards.includes(688))) {
    throw new Error('1688 元组合必须拆分为 1000 元卡和 688 元卡')
  }
  const cardTotal = cards.reduce((sum, amount) => sum + toCents(amount), 0)
  if (cardTotal !== toCents(total)) throw new Error('礼品卡套餐总额与单卡面值不一致')
  return cards.map((amount) => createGiftCard({ amount, paymentMethod }))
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
  const amountCents = toCents(card.amount)
  const estimatedRefundCents = Math.round(amountCents * RETURN_REFUND_RATE)
  return {
    ...card,
    status: 'return_pending',
    estimatedRefund: fromCents(estimatedRefundCents),
    deductionAmount: fromCents(amountCents - estimatedRefundCents),
    refundRate: RETURN_REFUND_RATE,
    deductionRate: RETURN_DEDUCTION_RATE,
    returnPolicyVersion: RETURN_POLICY_VERSION,
    reviewRequired: true,
  }
}
