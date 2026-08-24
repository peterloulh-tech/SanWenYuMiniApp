import {
  demoAccount,
  demoGiftCards,
  demoOrders,
  demoTransactions,
  products,
} from '../data/mockData'
import { GIFT_CARD_RETURN_POLICY } from '../domain/giftCard'
import { requireCentAmount } from '../domain/money'

export const DEMO_SESSION_STORAGE_KEY = 'enterprise-miniapp-gift-card:demo-session'
export const DEMO_SESSION_SCHEMA_VERSION = 3

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

export function createInitialDemoState() {
  return clone({
    sessionSchemaVersion: DEMO_SESSION_SCHEMA_VERSION,
    dataNature: 'local_demo',
    cart: [],
    giftCards: demoGiftCards,
    balance: demoAccount.balance,
    orders: demoOrders,
    transactions: demoTransactions,
  })
}

function hasValidGiftCardPolicy(card) {
  if (card.isDemo !== true) return false
  if (card.status !== 'return_pending') return true
  const amountCents = requireCentAmount(card.amount, '礼品卡面值')
  const estimatedRefundCents = requireCentAmount(card.estimatedRefund, '预计退款')
  const deductionAmountCents = requireCentAmount(card.deductionAmount, '退卡折损')
  const expectedRefundCents = Math.round(amountCents * GIFT_CARD_RETURN_POLICY.refundRate)

  return card.returnPolicyVersion === GIFT_CARD_RETURN_POLICY.version
    && card.refundRate === GIFT_CARD_RETURN_POLICY.refundRate
    && card.deductionRate === GIFT_CARD_RETURN_POLICY.deductionRate
    && estimatedRefundCents === expectedRefundCents
    && deductionAmountCents === amountCents - expectedRefundCents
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

function isDemoSession(value) {
  const hasCurrentReturnPolicy = value?.giftCards?.every(hasValidGiftCardPolicy)
    && value.giftCards.some((card) => card.status === 'returned')
  const hasDemoOrders = value?.orders?.every((order) => order.isDemo === true
    && order.logistics?.isDemo === true
    && Array.isArray(order.logistics.events)
    && order.logistics.events.every((event) => event.isDemo === true))

  return value?.sessionSchemaVersion === DEMO_SESSION_SCHEMA_VERSION
    && value.dataNature === 'local_demo'
    && Array.isArray(value.cart)
    && hasValidCart(value.cart)
    && Array.isArray(value.giftCards)
    && hasCurrentReturnPolicy
    && Number.isFinite(value.balance)
    && Array.isArray(value.orders)
    && hasDemoOrders
    && Array.isArray(value.transactions)
    && value.transactions.every((transaction) => transaction.isDemo === true)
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
