import { describe, expect, it } from 'vitest'
import {
  createGiftCard,
  createGiftCardsFromPlan,
  redeemCard,
  requestCardReturn,
  transferCard,
} from './giftCard'

describe('礼品卡核心规则', () => {
  it('限制单张最高 1000 元且只能用现金单独购买', () => {
    expect(() => createGiftCard({ amount: 1001, paymentMethod: 'cash' })).toThrow('单张礼品卡最高 1000 元')
    expect(() => createGiftCard({ amount: 688.001, paymentMethod: 'cash' })).toThrow('礼品卡面值最多精确到分')
    expect(() => createGiftCard({ amount: 500, paymentMethod: 'balance' })).toThrow('礼品卡只能现金单独购买')
    expect(createGiftCard({ amount: 688, paymentMethod: 'cash' })).toMatchObject({ amount: 688, status: 'unredeemed', anonymous: true })
  })

  it('1688 元套餐必须生成 1000 元和 688 元两张独立卡', () => {
    const cards = createGiftCardsFromPlan({
      total: 1688,
      cards: [1000, 688],
      paymentMethod: 'cash',
    })

    expect(cards).toHaveLength(2)
    expect(cards.map((card) => card.amount)).toEqual([1000, 688])
    expect(createGiftCardsFromPlan({
      total: 1688,
      cards: [999.9999999999999, 688],
      paymentMethod: 'cash',
    }).map((card) => card.amount)).toEqual([1000, 688])
    expect(() => createGiftCardsFromPlan({
      total: 1688,
      cards: [844, 844],
      paymentMethod: 'cash',
    })).toThrow('1688 元组合必须拆分为 1000 元卡和 688 元卡')
    expect(() => createGiftCardsFromPlan({
      total: 1688.001,
      cards: [844, 844],
      paymentMethod: 'cash',
    })).toThrow('礼品卡套餐总额最多精确到分')
  })

  it('未兑入卡只能一次性全额兑入且兑入后不可逆', () => {
    const card = createGiftCard({ amount: 1000, paymentMethod: 'cash' })
    expect(redeemCard(card)).toMatchObject({ status: 'redeemed', balanceDelta: 1000 })
    expect(() => redeemCard({ ...card, status: 'redeemed' })).toThrow('仅未兑入礼品卡可兑入')
  })

  it('转赠与兑入互斥，已兑入卡不可转赠', () => {
    const card = createGiftCard({ amount: 500, paymentMethod: 'cash' })
    expect(transferCard(card)).toMatchObject({ status: 'transfer_pending', transferCount: 1 })
    expect(() => redeemCard({ ...card, status: 'transfer_pending' })).toThrow('仅未兑入礼品卡可兑入')
    expect(() => transferCard({ ...card, status: 'redeemed' })).toThrow('仅未兑入礼品卡可转赠')
  })

  it('仅未兑入卡可按统一 3% 折损申请人工退卡', () => {
    const request = requestCardReturn(createGiftCard({ amount: 688, paymentMethod: 'cash' }))
    expect(request).toMatchObject({
      status: 'return_pending',
      estimatedRefund: 667.36,
      deductionAmount: 20.64,
      refundRate: 0.97,
      deductionRate: 0.03,
      reviewRequired: true,
    })
    expect(() => requestCardReturn({ amount: 500, status: 'redeemed' })).toThrow('仅未兑入礼品卡可申请退卡')
    expect(() => requestCardReturn({ amount: 500, status: 'transfer_pending' })).toThrow('仅未兑入礼品卡可申请退卡')
    expect(() => redeemCard({ amount: 500, status: 'return_pending' })).toThrow('仅未兑入礼品卡可兑入')
    expect(() => transferCard({ amount: 500, status: 'return_pending' })).toThrow('仅未兑入礼品卡可转赠')
  })
})
