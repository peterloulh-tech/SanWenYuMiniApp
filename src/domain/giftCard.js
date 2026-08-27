import { fromCents, requireCentAmount } from './money'

export const GIFT_CARD_RETURN_POLICY = Object.freeze({
  version: 'demo-2026-08-90pct',
  refundRate: 0.9,
  deductionRate: 0.1,
})

export const MAX_SAFE_GIFT_CARD_AMOUNT = Math.floor(Number.MAX_SAFE_INTEGER / 100)

export function createGiftCard({ amount, paymentMethod, paymentChannel = 'wechat' }) {
  if (!Number.isInteger(amount) || amount <= 0) throw new Error('礼品卡面值必须是正整数')
  if (!Number.isSafeInteger(amount) || amount > MAX_SAFE_GIFT_CARD_AMOUNT) {
    throw new Error('礼品卡面值超出演示安全金额范围')
  }
  const amountCents = requireCentAmount(amount, '礼品卡面值')
  if (paymentMethod !== 'cash') throw new Error('礼品卡只能现金单独购买')
  if (!['wechat', 'alipay'].includes(paymentChannel)) throw new Error('请选择微信或支付宝演示支付')
  return {
    amount: fromCents(amountCents),
    status: 'unredeemed',
    anonymous: true,
    transferCount: 0,
    associatedAccount: null,
    paymentChannel,
    isDemo: true,
  }
}

export function redeemCard(card) {
  if (!card || card.status !== 'unredeemed') throw new Error('仅未兑入礼品卡可兑入')
  const amountCents = requireCentAmount(card.amount, '礼品卡面值')
  if (amountCents < 1) throw new Error('礼品卡面值必须不低于 0.01 元')
  return {
    ...card,
    status: 'redeemed',
    balanceDelta: fromCents(amountCents),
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

function requireMatchingPendingTransfer(card, transfer, actionMessage) {
  if (card.id !== transfer.cardId) throw new Error('转赠记录与礼品卡不匹配')
  if (card.status !== 'transfer_pending' || transfer.result !== 'pending') {
    throw new Error(actionMessage)
  }
}

export function createGiftCardTransfer(card, {
  id,
  senderAccount,
  recipientAccount,
  initiatedAt,
}) {
  const pendingCard = transferCard(card)
  return {
    card: {
      ...pendingCard,
      associatedAccount: `等待${recipientAccount} 领取`,
    },
    transfer: {
      id,
      cardId: card.id,
      cardAmount: card.amount,
      senderAccount,
      recipientAccount,
      result: 'pending',
      initiatedAt,
      resultAt: null,
      originalAssociatedAccount: card.associatedAccount,
      isDemo: true,
    },
  }
}

export function claimGiftCardTransfer(card, transfer, resultAt) {
  requireMatchingPendingTransfer(card, transfer, '仅待领取转赠可确认领取')
  return {
    card: {
      ...card,
      status: 'unredeemed',
      associatedAccount: transfer.recipientAccount,
    },
    transfer: {
      ...transfer,
      result: 'claimed',
      resultAt,
    },
  }
}

export function revokeGiftCardTransfer(card, transfer, resultAt) {
  requireMatchingPendingTransfer(card, transfer, '仅待领取转赠可撤回')
  return {
    card: {
      ...card,
      status: 'unredeemed',
      associatedAccount: transfer.originalAssociatedAccount,
    },
    transfer: {
      ...transfer,
      result: 'revoked',
      resultAt,
    },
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
