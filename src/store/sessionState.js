import {
  demoAccount,
  demoGiftCards,
  demoOrders,
  demoTransactions,
} from '../data/mockData'

export const DEMO_SESSION_STORAGE_KEY = 'enterprise-miniapp-gift-card:demo-session'

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

export function createInitialDemoState() {
  return clone({
    dataNature: 'local_demo',
    cart: [],
    giftCards: demoGiftCards,
    balance: demoAccount.balance,
    orders: demoOrders,
    transactions: demoTransactions,
  })
}

function isDemoSession(value) {
  return value?.dataNature === 'local_demo'
    && Array.isArray(value.cart)
    && Array.isArray(value.giftCards)
    && Number.isFinite(value.balance)
    && Array.isArray(value.orders)
    && Array.isArray(value.transactions)
}

export function loadDemoSession() {
  try {
    const stored = sessionStorage.getItem(DEMO_SESSION_STORAGE_KEY)
    if (!stored) return createInitialDemoState()
    const parsed = JSON.parse(stored)
    return isDemoSession(parsed) ? parsed : createInitialDemoState()
  } catch {
    return createInitialDemoState()
  }
}

export function saveDemoSession(state) {
  sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(state))
}
