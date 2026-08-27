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

    expect(state.sessionSchemaVersion).toBe(5)
    expect(state.dataNature).toBe('local_demo')
    expect(state.cart).toEqual([])
    expect(state.balance).toBe(520)
    expect(state.giftCards.every((card) => card.isDemo)).toBe(true)
    expect(state.giftCards).toContainEqual(expect.objectContaining({
      id: 'GC-DEMO-RETURNED',
      status: 'returned',
      isDemo: true,
    }))
    expect(state.giftCardTransfers.map((transfer) => transfer.result)).toEqual([
      'pending',
      'claimed',
      'revoked',
    ])
    expect(state.giftCardTransfers[0]).toMatchObject({
      cardId: 'GC-DEMO-0200',
      recipientAccount: '演示账户 A',
      result: 'pending',
      resultAt: null,
      isDemo: true,
    })
    expect(state.orders.every((order) => order.isDemo)).toBe(true)
    expect(state.orders[0].logistics).toMatchObject({
      isDemo: true,
      carrier: '模拟冷链配送',
    })
    expect(state.orders[0].logistics.events.length).toBeGreaterThan(0)
    expect(state.orders[0]).toMatchObject({
      payment: { balance: 0, external: 158 },
      shippingFee: 0,
      address: { isDemo: true },
      items: [expect.objectContaining({ productId: 'smoked-salmon', isDemo: true })],
    })
  })

  it('保存并恢复同一浏览器会话中的可变演示状态', () => {
    const state = createInitialDemoState()
    const product = products[0]
    const spec = product.specs[0]
    state.cart = [createValidCartItem(product, spec)]
    state.balance = 252
    state.giftCardTransfers[0].initiatedAt = '刚刚（演示）'

    saveDemoSession(state)

    const restored = loadDemoSession()
    expect(restored).toMatchObject({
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
    expect(restored.giftCardTransfers.find((transfer) => transfer.result === 'pending')).toMatchObject({
      cardId: 'GC-DEMO-0200',
      initiatedAt: '刚刚（演示）',
    })
  })

  it('会话中的负数或超过分精度余额不得恢复', () => {
    const negativeBalance = createInitialDemoState()
    negativeBalance.balance = -1
    sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(negativeBalance))
    expect(loadDemoSession().balance).toBe(520)

    const preciseBalance = createInitialDemoState()
    preciseBalance.balance = 520.001
    sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(preciseBalance))
    expect(loadDemoSession().balance).toBe(520)
  })

  it('兑入礼品卡的余额明细元数据必须保持演示金额一致', () => {
    const invalidState = createInitialDemoState()
    invalidState.balance = 1520
    invalidState.giftCards[0] = {
      ...invalidState.giftCards[0],
      status: 'redeemed',
      balanceDelta: 1,
      redeemedAt: '刚刚（演示）',
    }
    invalidState.transactions = [{
      id: 'TX-REDEEMED',
      title: '礼品卡全额兑入',
      amount: 1,
      type: 'income',
      date: '刚刚（演示）',
      isDemo: true,
    }, ...invalidState.transactions]
    sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(invalidState))

    expect(loadDemoSession().balance).toBe(520)
  })

  it('版本 5 会话中伪造的旧式购物车行也安全回退', () => {
    const invalidState = createInitialDemoState()
    invalidState.cart = [{ id: 'salmon-portion', quantity: 2, isDemo: true }]
    sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(invalidState))

    expect(loadDemoSession().cart).toEqual([])
  })

  it('版本 5 会话中的价格或库存必须与当前商品规格一致', () => {
    const tamperedState = createInitialDemoState()
    tamperedState.cart = [{
      ...createValidCartItem(),
      price: 0.01,
      stock: 999,
    }]
    sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(tamperedState))

    expect(loadDemoSession().cart).toEqual([])
  })

  it('版本 5 会话不得恢复重复的同规格购物车行', () => {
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

  it('会话结构升级后不恢复版本 4 的旧状态', () => {
    const staleState = createInitialDemoState()
    staleState.sessionSchemaVersion = 4
    delete staleState.giftCardTransfers
    sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(staleState))

    const restored = loadDemoSession()
    expect(restored).toMatchObject({ sessionSchemaVersion: 5, balance: 520 })
    expect(restored.giftCardTransfers.map((transfer) => transfer.result)).toEqual([
      'pending',
      'claimed',
      'revoked',
    ])
  })

  it('支付拆分与订单合计不一致的演示订单不得恢复', () => {
    const inconsistentState = createInitialDemoState()
    inconsistentState.balance = 111
    inconsistentState.orders[0].payment.external = 0.01
    sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(inconsistentState))

    const restored = loadDemoSession()
    expect(restored.balance).toBe(520)
    expect(restored.orders[0].payment).toEqual({ balance: 0, external: 158 })
  })

  it('演示订单不得恢复负数支付构成', () => {
    const invalidState = createInitialDemoState()
    invalidState.balance = 111
    invalidState.orders[0].payment = { balance: -1, external: 159 }
    sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(invalidState))

    const restored = loadDemoSession()
    expect(restored.balance).toBe(520)
    expect(restored.orders[0].payment).toEqual({ balance: 0, external: 158 })
  })

  it('支付方式、文案与金额拆分矛盾的演示订单不得恢复', () => {
    const invalidState = createInitialDemoState()
    invalidState.balance = 111
    invalidState.orders[0] = {
      ...invalidState.orders[0],
      method: 'balance',
      methodLabel: '全额微信（演示）',
    }
    sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(invalidState))

    const restored = loadDemoSession()
    expect(restored.balance).toBe(520)
    expect(restored.orders[0]).toMatchObject({
      method: 'wechat',
      methodLabel: '全额微信（演示）',
    })
  })

  it('缺少地址或物流展示字段的演示订单不得恢复', () => {
    const invalidState = createInitialDemoState()
    invalidState.balance = 111
    delete invalidState.orders[0].address.recipient
    delete invalidState.orders[0].logistics.events[0].label
    sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(invalidState))

    const restored = loadDemoSession()
    expect(restored.balance).toBe(520)
    expect(restored.orders[0].address.recipient).toBe('林先生')
    expect(restored.orders[0].logistics.events[0].label).toBe('商品已出库（演示）')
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

  it('篡改为余额购卡渠道的礼品卡不得从会话恢复', () => {
    const invalidState = createInitialDemoState()
    invalidState.balance = 111
    invalidState.giftCards[0].paymentChannel = 'balance'
    sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(invalidState))

    const restored = loadDemoSession()
    expect(restored.balance).toBe(520)
    expect(restored.giftCards[0].paymentChannel).toBeUndefined()
  })

  it('不恢复缺少待领取记录的转赠中礼品卡', () => {
    const invalidState = createInitialDemoState()
    invalidState.balance = 111
    invalidState.giftCardTransfers = invalidState.giftCardTransfers.filter((transfer) => transfer.result !== 'pending')
    sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(invalidState))

    const restored = loadDemoSession()
    expect(restored.balance).toBe(520)
    expect(restored.giftCardTransfers.some((transfer) => transfer.result === 'pending')).toBe(true)
  })

  it('不恢复与卡片金额不一致的转赠记录', () => {
    const invalidState = createInitialDemoState()
    invalidState.balance = 111
    invalidState.giftCardTransfers[0].cardAmount = 0.01
    sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(invalidState))

    const restored = loadDemoSession()
    expect(restored.balance).toBe(520)
    expect(restored.giftCardTransfers[0].cardAmount).toBe(200)
  })

  it('不恢复被替换为其他账户的演示转赠双方', () => {
    const invalidState = createInitialDemoState()
    invalidState.balance = 111
    invalidState.giftCardTransfers[1].senderAccount = '伪造发起方'
    invalidState.giftCardTransfers[1].recipientAccount = '伪造收礼方'
    sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(invalidState))

    const restored = loadDemoSession()
    expect(restored.balance).toBe(520)
    expect(restored.giftCardTransfers[0]).toMatchObject({
      senderAccount: '当前演示账户',
      recipientAccount: '演示账户 A',
    })
  })

  it('不恢复重复卡号或虚增转赠次数的会话', () => {
    const duplicatedCardState = createInitialDemoState()
    duplicatedCardState.balance = 111
    duplicatedCardState.giftCards.find((card) => card.id === 'GC-DEMO-0300').id = 'GC-DEMO-1000'
    sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(duplicatedCardState))
    expect(loadDemoSession().balance).toBe(520)

    const inflatedCountState = createInitialDemoState()
    inflatedCountState.balance = 111
    inflatedCountState.giftCards[0].transferCount = 99
    sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(inflatedCountState))
    expect(loadDemoSession().balance).toBe(520)
  })

  it('不恢复与最新结束记录矛盾的卡片归属或结果', () => {
    const forgedAccountState = createInitialDemoState()
    forgedAccountState.balance = 111
    forgedAccountState.giftCards.find((card) => card.id === 'GC-DEMO-0500').associatedAccount = '伪造账户'
    sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(forgedAccountState))
    expect(loadDemoSession().balance).toBe(520)

    const forgedResultState = createInitialDemoState()
    forgedResultState.balance = 111
    forgedResultState.giftCardTransfers.find((transfer) => transfer.cardId === 'GC-DEMO-0500').result = 'revoked'
    sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(forgedResultState))
    expect(loadDemoSession().balance).toBe(520)
  })

  it('已领取或已撤回记录必须包含演示结果时间', () => {
    const invalidState = createInitialDemoState()
    invalidState.balance = 111
    const claimedTransfer = invalidState.giftCardTransfers.find((transfer) => transfer.result === 'claimed')
    claimedTransfer.resultAt = null
    sessionStorage.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(invalidState))

    const restored = loadDemoSession()
    expect(restored.balance).toBe(520)
    expect(restored.giftCardTransfers.find((transfer) => transfer.result === 'claimed').resultAt)
      .toContain('演示')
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
