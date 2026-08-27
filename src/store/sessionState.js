import {
  demoAccount,
  demoGiftCards,
  demoGiftCardTransfers,
  demoOrders,
  demoTransferAccounts,
  demoTransactions,
  products,
} from '../data/mockData'
import { GIFT_CARD_RETURN_POLICY } from '../domain/giftCard'
import { requireCentAmount } from '../domain/money'

export const DEMO_SESSION_STORAGE_KEY = 'enterprise-miniapp-gift-card:demo-session'
export const DEMO_SESSION_SCHEMA_VERSION = 5

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

export function createInitialDemoState() {
  return clone({
    sessionSchemaVersion: DEMO_SESSION_SCHEMA_VERSION,
    dataNature: 'local_demo',
    cart: [],
    giftCards: demoGiftCards,
    giftCardTransfers: demoGiftCardTransfers,
    balance: demoAccount.balance,
    orders: demoOrders,
    transactions: demoTransactions,
  })
}

function hasValidGiftCardPolicy(card) {
  if (card.isDemo !== true) return false
  if (!isNonEmptyString(card.id)) return false
  if (!['unredeemed', 'transfer_pending', 'redeemed', 'return_pending', 'returned'].includes(card.status)) return false
  if (!Number.isInteger(card.transferCount) || card.transferCount < 0) return false
  const amountCents = requireCentAmount(card.amount, '礼品卡面值')
  if (amountCents < 1) return false
  if (card.paymentChannel !== undefined && !['wechat', 'alipay'].includes(card.paymentChannel)) return false
  if (card.status === 'redeemed') {
    if (card.balanceDelta !== undefined
      && requireCentAmount(card.balanceDelta, '礼品卡兑入余额') !== amountCents) return false
    if (card.redeemedAt !== undefined
      && (!isNonEmptyString(card.redeemedAt) || !card.redeemedAt.includes('演示'))) return false
    if (card.reversible !== undefined && card.reversible !== false) return false
    return true
  }
  if (card.status !== 'return_pending') return true
  const estimatedRefundCents = requireCentAmount(card.estimatedRefund, '预计退款')
  const deductionAmountCents = requireCentAmount(card.deductionAmount, '退卡折损')
  const expectedRefundCents = Math.round(amountCents * GIFT_CARD_RETURN_POLICY.refundRate)

  return card.returnPolicyVersion === GIFT_CARD_RETURN_POLICY.version
    && card.refundRate === GIFT_CARD_RETURN_POLICY.refundRate
    && card.deductionRate === GIFT_CARD_RETURN_POLICY.deductionRate
    && estimatedRefundCents === expectedRefundCents
    && deductionAmountCents === amountCents - expectedRefundCents
    && card.reviewRequired === true
}

function isValidCartItem(item) {
  const product = products.find((candidate) => candidate.id === item?.productId)
  const spec = product?.specs.find((candidate) => candidate.id === item?.selectedSpecId)

  return Boolean(product && spec)
    && item.isDemo === true
    && typeof item.id === 'string'
    && typeof item.productId === 'string'
    && item.productId.length > 0
    && typeof item.selectedSpecId === 'string'
    && item.selectedSpecId.length > 0
    && item.id === `${item.productId}:${item.selectedSpecId}`
    && item.name === product.name
    && item.tone === product.tone
    && item.specLabel === spec.label
    && item.unit === spec.label
    && item.price === spec.price
    && item.stock === spec.stock
    && Number.isInteger(item.quantity)
    && item.quantity > 0
    && item.quantity <= spec.stock
}

function hasValidCart(cart) {
  const ids = new Set()
  return cart.every((item) => {
    if (ids.has(item?.id) || !isValidCartItem(item)) return false
    ids.add(item.id)
    return true
  })
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0
}

function hasUniqueGiftCardIds(giftCards) {
  const ids = new Set()
  return giftCards.every((card) => {
    if (ids.has(card.id)) return false
    ids.add(card.id)
    return true
  })
}

function hasValidGiftCardTransfers(giftCards, transfers) {
  if (!Array.isArray(transfers)) return false
  const transferIds = new Set()
  const pendingCardIds = new Set()
  const recordCounts = new Map()
  const latestTransfers = new Map()

  for (const transfer of transfers) {
    const card = giftCards.find((candidate) => candidate.id === transfer?.cardId)
    if (!card
      || transfer.isDemo !== true
      || !isNonEmptyString(transfer.id)
      || transferIds.has(transfer.id)
      || transfer.cardAmount !== card.amount
      || transfer.senderAccount !== demoTransferAccounts.sender
      || transfer.recipientAccount !== demoTransferAccounts.recipient
      || !isNonEmptyString(transfer.initiatedAt)
      || !transfer.initiatedAt.includes('演示')
      || !['pending', 'claimed', 'revoked'].includes(transfer.result)
      || ![null, demoTransferAccounts.sender, demoTransferAccounts.recipient]
        .includes(transfer.originalAssociatedAccount)) {
      return false
    }

    requireCentAmount(transfer.cardAmount, '转赠礼品卡面值')
    transferIds.add(transfer.id)
    recordCounts.set(card.id, (recordCounts.get(card.id) || 0) + 1)
    if (!latestTransfers.has(card.id)) latestTransfers.set(card.id, transfer)

    if (transfer.result === 'pending') {
      if (transfer.resultAt !== null
        || pendingCardIds.has(card.id)
        || card.status !== 'transfer_pending'
        || card.associatedAccount !== `等待${transfer.recipientAccount} 领取`) return false
      pendingCardIds.add(card.id)
    } else if (!isNonEmptyString(transfer.resultAt) || !transfer.resultAt.includes('演示')) {
      return false
    }
  }

  return giftCards.every((card) => {
    const latestTransfer = latestTransfers.get(card.id)
    if ((card.status === 'transfer_pending') !== pendingCardIds.has(card.id)
      || card.transferCount !== (recordCounts.get(card.id) || 0)) return false
    if (!latestTransfer || latestTransfer.result === 'pending') return true

    const expectedAccount = latestTransfer.result === 'claimed'
      ? latestTransfer.recipientAccount
      : latestTransfer.originalAssociatedAccount
    return card.associatedAccount === expectedAccount
  })
}

function hasValidPaymentSemantics(order, totalCents, balanceCents, externalCents) {
  if (balanceCents < 0 || externalCents < 0 || balanceCents + externalCents !== totalCents) return false

  if (order.method === 'balance') {
    return balanceCents === totalCents
      && externalCents === 0
      && order.methodLabel === '余额支付（演示）'
  }

  const methodName = order.method === 'wechat' ? '微信' : order.method === 'alipay' ? '支付宝' : null
  if (!methodName || externalCents <= 0) return false

  const expectedLabel = balanceCents > 0
    ? `余额 + ${methodName}补差（演示）`
    : `全额${methodName}（演示）`
  return order.methodLabel === expectedLabel
}

function hasValidOrderLogistics(order) {
  const expectedStatus = {
    '待发货（演示）': '待发货（演示）',
    '运输中（演示）': '运输中（演示）',
    '已完成（演示）': '已送达（演示）',
  }[order.status]
  const logistics = order.logistics

  return Boolean(expectedStatus)
    && logistics?.isDemo === true
    && logistics.carrier === '模拟冷链配送'
    && logistics.trackingNumber === `DEMO-COLD-${order.id}`
    && logistics.status === expectedStatus
    && Array.isArray(logistics.events)
    && logistics.events.length > 0
    && logistics.events.every((event) => event.isDemo === true
      && isNonEmptyString(event.id)
      && isNonEmptyString(event.label)
      && isNonEmptyString(event.time))
}

function hasValidDemoOrder(order) {
  try {
    if (order?.isDemo !== true || typeof order.id !== 'string' || !order.id.startsWith('DEMO-')) return false
    if (!isNonEmptyString(order.createdAt) || !order.createdAt.includes('演示')) return false
    if (!Array.isArray(order.items) || order.items.length === 0 || !hasValidCart(order.items)) return false
    if (order.address?.isDemo !== true
      || !isNonEmptyString(order.address.recipient)
      || !isNonEmptyString(order.address.phone)
      || !isNonEmptyString(order.address.detail)) return false
    if (order.shippingFee !== 0) return false

    const totalCents = requireCentAmount(order.total, '演示订单金额')
    const balanceCents = requireCentAmount(order.payment?.balance, '订单余额支付金额', { allowZero: true })
    const externalCents = requireCentAmount(order.payment?.external, '订单外部支付金额', { allowZero: true })
    const itemTotalCents = order.items.reduce((sum, item) => sum + requireCentAmount(item.price, '订单商品金额') * item.quantity, 0)

    return itemTotalCents === totalCents
      && hasValidPaymentSemantics(order, totalCents, balanceCents, externalCents)
      && hasValidOrderLogistics(order)
  } catch {
    return false
  }
}

function hasValidTransactions(transactions) {
  const ids = new Set()
  return transactions.every((transaction) => {
    if (transaction?.isDemo !== true
      || !isNonEmptyString(transaction.id)
      || ids.has(transaction.id)
      || !isNonEmptyString(transaction.title)
      || !isNonEmptyString(transaction.date)
      || !['income', 'expense'].includes(transaction.type)) return false
    const amountCents = requireCentAmount(transaction.amount, '余额明细金额')
    if (amountCents < 1) return false
    ids.add(transaction.id)
    return true
  })
}

function isDemoSession(value) {
  let balanceCents
  try {
    balanceCents = requireCentAmount(value?.balance, '演示余额')
  } catch {
    return false
  }
  const hasCurrentReturnPolicy = value?.giftCards?.every(hasValidGiftCardPolicy)
    && value.giftCards.some((card) => card.status === 'returned')
    && hasUniqueGiftCardIds(value.giftCards)
  const hasGiftCardTransfers = Array.isArray(value?.giftCards)
    && hasValidGiftCardTransfers(value.giftCards, value.giftCardTransfers)
  const hasDemoOrders = value?.orders?.every(hasValidDemoOrder)

  return value?.sessionSchemaVersion === DEMO_SESSION_SCHEMA_VERSION
    && value.dataNature === 'local_demo'
    && Array.isArray(value.cart)
    && hasValidCart(value.cart)
    && Array.isArray(value.giftCards)
    && hasCurrentReturnPolicy
    && hasGiftCardTransfers
    && balanceCents >= 0
    && Array.isArray(value.orders)
    && hasDemoOrders
    && Array.isArray(value.transactions)
    && hasValidTransactions(value.transactions)
}

export function loadDemoSession(storage = sessionStorage) {
  try {
    const stored = storage.getItem(DEMO_SESSION_STORAGE_KEY)
    if (!stored) return createInitialDemoState()
    const parsed = JSON.parse(stored)
    return isDemoSession(parsed) ? parsed : createInitialDemoState()
  } catch {
    return createInitialDemoState()
  }
}

export function saveDemoSession(state, storage = sessionStorage) {
  try {
    storage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify({
      ...state,
      sessionSchemaVersion: DEMO_SESSION_SCHEMA_VERSION,
      dataNature: 'local_demo',
    }))
    return true
  } catch {
    return false
  }
}
