import { describe, expect, it } from 'vitest'
import {
  createInitialDemoState,
  loadDemoSession,
  saveDemoSession,
} from './sessionState'

describe('本地演示会话状态', () => {
  it('初始状态包含商城、礼品卡、订单和模拟物流数据', () => {
    const state = createInitialDemoState()

    expect(state.dataNature).toBe('local_demo')
    expect(state.cart).toEqual([])
    expect(state.balance).toBe(520)
    expect(state.giftCards.every((card) => card.isDemo)).toBe(true)
    expect(state.orders.every((order) => order.isDemo)).toBe(true)
    expect(state.orders[0].logistics).toMatchObject({
      isDemo: true,
      carrier: '模拟冷链配送',
    })
    expect(state.orders[0].logistics.events.length).toBeGreaterThan(0)
  })

  it('保存并恢复同一浏览器会话中的可变演示状态', () => {
    const state = createInitialDemoState()
    state.cart = [{ id: 'salmon-portion', quantity: 2, isDemo: true }]
    state.balance = 252

    saveDemoSession(state)

    expect(loadDemoSession()).toMatchObject({
      dataNature: 'local_demo',
      cart: [{ id: 'salmon-portion', quantity: 2, isDemo: true }],
      balance: 252,
    })
  })

  it('会话缓存损坏时回退到全新的本地 Mock 状态', () => {
    sessionStorage.setItem('enterprise-miniapp-gift-card:demo-session', '{broken')

    expect(loadDemoSession()).toMatchObject({
      dataNature: 'local_demo',
      cart: [],
      balance: 520,
    })
  })
})
