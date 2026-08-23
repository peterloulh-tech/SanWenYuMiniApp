import { fromCents, requireCentAmount } from './money'

export const GIFT_CARD_RETURN_POLICY = Object.freeze({
  version: 'demo-2026-08-3pct',
  refundRate: 0.97,
  deductionRate: 0.03,
})

export function createGiftCard({ amount, paymentMethod }) {
  if (!Number.isFinite(amount) || amount <= 0) throw new Error('礼品卡面值必须大于 0 元')
  const amountCents = requireCentAmount(amount, '礼品卡面值')
  if (amountCents > 100000) throw new Error('单张礼品卡最高 1000 元')
  if (paymentMethod !== 'cash') throw new Error('礼品卡只能现金单独购买')
  return {
    amount: fromCents(amountCents),
    status: 'unredeemed',
    anonymous: true,
    transferCount: 0,
    associatedAccount: null,
    isDemo: true,
  }
}

export function createGiftCardsFromPlan({ total, cards, paymentMethod }) {
  if (!Array.isArray(cards) || cards.length === 0) throw new Error('礼品卡套餐至少包含一张卡')
  const totalCents = requireCentAmount(total, '礼品卡套餐总额')
  if (totalCents <= 0) throw new Error('礼品卡套餐总额必须大于 0 元')
  const createdCards = cards.map((amount) => createGiftCard({ amount, paymentMethod }))
  const cardAmountsCents = createdCards.map((card) => requireCentAmount(card.amount, '礼品卡面值'))
  const sortedCardAmountsCents = [...cardAmountsCents].sort((left, right) => left - right)
  if (totalCents === 168800
    && (sortedCardAmountsCents.length !== 2
      || sortedCardAmountsCents[0] !== 68800
      || sortedCardAmountsCents[1] !== 100000)) {
    throw new Error('1688 元组合必须拆分为 1000 元卡和 688 元卡')
  }
  const cardTotalCents = cardAmountsCents.reduce((sum, amount) => sum + amount, 0)
  if (cardTotalCents !== totalCents) throw new Error('礼品卡套餐总额与单卡面值不一致')
  return createdCards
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
  const amountCents = requireCentAmount(card.amount, '礼品卡面值')
  const estimatedRefundCents = Math.round(amountCents * GIFT_CARD_RETURN_POLICY.refundRate)
  return {
    ...card,
    status: 'return_pending',
    estimatedRefund: fromCents(estimatedRefundCents),
    deductionAmount: fromCents(amountCents - estimatedRefundCents),
    refundRate: GIFT_CARD_RETURN_POLICY.refundRate,
    deductionRate: GIFT_CARD_RETURN_POLICY.deductionRate,
    returnPolicyVersion: GIFT_CARD_RETURN_POLICY.version,
    reviewRequired: true,
  }
}
