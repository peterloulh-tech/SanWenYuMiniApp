import { describe, expect, it } from 'vitest'
import { products } from '../data/mockData'
import {
  DEMO_SESSION_STORAGE_KEY,
  createInitialDemoState,
  loadDemoSession,
  saveDemoSession,
} from './sessionState'

function createValidCartItem(product = products[0], spec = product.specs[0]) {
  return {
    ...product,
    id: `${product.id}:${spec.id}`,
    productId: product.id,
    selectedSpecId: spec.id,
    specLabel: spec.label,
    unit: spec.label,
    price: spec.price,
    stock: spec.stock,
    quantity: 2,
  }
}

describe('本地演示会话状态', () => {
  it('初始状态包含商城、礼品卡、订单和模拟物流数据', () => {
    const state = createInitialDemoState()

    expect(state.sessionSchemaVersion).toBe(3)
    expect(state.dataNature).toBe('local_demo')
    expect(state.cart).toEqual([])
    expect(state.balance).toBe(520)
    expect(state.giftCards.every((card) => card.isDemo)).toBe(true)
    expect(state.giftCards).toContainEqual(expect.objectContaining({
      id: 'GC-DEMO-RETURNED',
      status: 'returned',
      isDemo: true,
    }))
    expect(state.orders.every((order) => order.isDemo)).toBe(true)
    expect(state.orders[0].logistics).toMatchObject({
      isDemo: true,
      carrier: '模拟冷链配送',
    })
    expect(state.orders[0].logistics.events.length).toBeGreaterThan(0)
  })

  it('保存并恢复同一浏览器会话中的可变演示状态', () => {
    const state = createInitialDemoState()
    const product = products[0]
    const spec = product.specs[0]
    state.cart = [createValidCartItem(product, spec)]
    state.balance = 252

    saveDemoSession(state)

    expect(loadDemoSession()).toMatchObject({
      dataNature: 'local_demo',
      cart: [{
        id: 'salmon-portion:500g-standard',
        productId: 'salmon-portion',
        selectedSpecId: '500g-standard',
        stock: 18,
        quantity: 2,
        isDemo: true,
      }],
      balance: 252,
    })
  })

  it('版本 3 会话中伪造的旧式购物车行也安全回退', () => {
    const invalidState = createInitialDemoState()
    invalidState.cart = [{ id: 'salmon-portion', quantity: 2, isDemo: true }]
    sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(invalidState))

    expect(loadDemoSession().cart).toEqual([])
  })

  it('版本 3 会话中的价格或库存必须与当前商品规格一致', () => {
    const tamperedState = createInitialDemoState()
    tamperedState.cart = [{
      ...createValidCartItem(),
      price: 0.01,
      stock: 999,
    }]
    sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(tamperedState))

    expect(loadDemoSession().cart).toEqual([])
  })

  it('版本 3 会话不得恢复重复的同规格购物车行', () => {
    const duplicatedState = createInitialDemoState()
    const item = createValidCartItem()
    duplicatedState.cart = [item, { ...item }]
    sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(duplicatedState))

    expect(loadDemoSession().cart).toEqual([])
  })

  it('会话缓存损坏时回退到全新的本地 Mock 状态', () => {
    sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, '{broken')

    expect(loadDemoSession()).toMatchObject({
      dataNature: 'local_demo',
      cart: [],
      balance: 520,
    })
  })

  it('旧版本或退卡口径过期的会话不得恢复', () => {
    const staleState = createInitialDemoState()
    delete staleState.sessionSchemaVersion
    staleState.balance = 111
    staleState.giftCards = staleState.giftCards.map((card) => (card.status === 'return_pending' ? {
      ...card,
      estimatedRefund: 291,
      returnPolicyVersion: 'obsolete-policy',
    } : card))
    sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(staleState))

    const restored = loadDemoSession()
    const pendingReturn = restored.giftCards.find((card) => card.status === 'return_pending')
    expect(restored.balance).toBe(520)
    expect(pendingReturn).toMatchObject({
      estimatedRefund: 270,
      returnPolicyVersion: 'demo-2026-08-90pct',
    })
  })

  it('规格化购物车不恢复版本 2 的旧商品行', () => {
    const staleState = createInitialDemoState()
    staleState.sessionSchemaVersion = 2
    staleState.cart = [{ id: 'salmon-portion', quantity: 2, isDemo: true }]
    sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(staleState))

    expect(loadDemoSession().cart).toEqual([])
  })

  it('当前策略元数据下的错误退款派生金额不得恢复', () => {
    const inconsistentState = createInitialDemoState()
    inconsistentState.balance = 111
    inconsistentState.giftCards = inconsistentState.giftCards.map((card) => (card.status === 'return_pending' ? {
      ...card,
      estimatedRefund: 291,
      deductionAmount: 9,
    } : card))
    sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(inconsistentState))

    const restored = loadDemoSession()
    const pendingReturn = restored.giftCards.find((card) => card.status === 'return_pending')
    expect(restored.balance).toBe(520)
    expect(pendingReturn).toMatchObject({
      amount: 300,
      estimatedRefund: 270,
      deductionAmount: 30,
    })
  })

  it('浏览器拒绝写入时保留内存演示而不抛错', () => {
    const unavailableStorage = {
      setItem() {
        throw new Error('storage unavailable')
      },
    }

    expect(saveDemoSession(createInitialDemoState(), unavailableStorage)).toBe(false)
  })
})
