import { describe, expect, it } from 'vitest'
import { createGiftCard, redeemCard, requestCardReturn, transferCard } from './giftCard'

describe('礼品卡核心规则', () => {
  it('限制单张最高 1000 元且只能用现金单独购买', () => {
    expect(() => createGiftCard({ amount: 1001, paymentMethod: 'cash' })).toThrow('单张礼品卡最高 1000 元')
    expect(() => createGiftCard({ amount: 500, paymentMethod: 'balance' })).toThrow('礼品卡只能现金单独购买')
    expect(createGiftCard({ amount: 688, paymentMethod: 'cash' })).toMatchObject({ amount: 688, status: 'unredeemed', anonymous: true })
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

  it('仅未兑入卡可申请人工退卡且预计退款低于面值', () => {
    const request = requestCardReturn(createGiftCard({ amount: 500, paymentMethod: 'cash' }))
    expect(request.status).toBe('return_pending')
    expect(request.estimatedRefund).toBeLessThan(500)
    expect(() => requestCardReturn({ amount: 500, status: 'redeemed' })).toThrow('仅未兑入礼品卡可申请退卡')
  })
})
