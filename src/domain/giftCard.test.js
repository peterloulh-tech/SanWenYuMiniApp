import { describe, expect, it } from 'vitest'
import {
  claimGiftCardTransfer,
  createGiftCard,
  createGiftCardTransfer,
  redeemCard,
  requestCardReturn,
  revokeGiftCardTransfer,
  transferCard,
} from './giftCard'

describe('礼品卡核心规则', () => {
  it('支持固定档位及自定义正整数金额，且只能用现金单独购买', () => {
    expect([200, 500, 1000, 2000, 3000, 5000].map((amount) => (
      createGiftCard({ amount, paymentMethod: 'cash' }).amount
    ))).toEqual([200, 500, 1000, 2000, 3000, 5000])
    expect(createGiftCard({ amount: 1234, paymentMethod: 'cash', paymentChannel: 'wechat' })).toMatchObject({
      amount: 1234,
      status: 'unredeemed',
      anonymous: true,
      paymentChannel: 'wechat',
    })
    expect(() => createGiftCard({ amount: 0.01, paymentMethod: 'cash' })).toThrow('礼品卡面值必须是正整数')
    expect(() => createGiftCard({ amount: 200.5, paymentMethod: 'cash' })).toThrow('礼品卡面值必须是正整数')
    expect(() => createGiftCard({ amount: 0, paymentMethod: 'cash' })).toThrow('礼品卡面值必须是正整数')
    expect(() => createGiftCard({ amount: 10000000000000000, paymentMethod: 'cash' })).toThrow('礼品卡面值超出演示安全金额范围')
    expect(() => createGiftCard({ amount: 500, paymentMethod: 'balance', paymentChannel: 'wechat' })).toThrow('礼品卡只能现金单独购买')
    expect(() => createGiftCard({ amount: 500, paymentMethod: 'cash', paymentChannel: 'balance' })).toThrow('请选择微信或支付宝演示支付')
  })

  it('未兑入卡只能一次性全额兑入且兑入后不可逆', () => {
    const card = createGiftCard({ amount: 1000, paymentMethod: 'cash' })
    expect(redeemCard(card)).toMatchObject({ status: 'redeemed', balanceDelta: 1000 })
    expect(() => redeemCard({ ...card, status: 'redeemed' })).toThrow('仅未兑入礼品卡可兑入')
    expect(() => redeemCard({ ...card, amount: 0.001 })).toThrow('礼品卡面值最多精确到分')
  })

  it('转赠与兑入互斥，已兑入卡不可转赠', () => {
    const card = createGiftCard({ amount: 500, paymentMethod: 'cash' })
    expect(transferCard(card)).toMatchObject({ status: 'transfer_pending', transferCount: 1 })
    expect(() => redeemCard({ ...card, status: 'transfer_pending' })).toThrow('仅未兑入礼品卡可兑入')
    expect(() => transferCard({ ...card, status: 'redeemed' })).toThrow('仅未兑入礼品卡可转赠')
  })

  it('发起转赠后生成待领取记录并冻结礼品卡', () => {
    const card = {
      ...createGiftCard({ amount: 500, paymentMethod: 'cash' }),
      id: 'GC-TRANSFER-0500',
      associatedAccount: '当前演示账户',
    }

    expect(createGiftCardTransfer(card, {
      id: 'GCT-1',
      senderAccount: '当前演示账户',
      recipientAccount: '演示账户 A',
      initiatedAt: '刚刚（演示）',
    })).toEqual({
      card: {
        ...card,
        status: 'transfer_pending',
        transferCount: 1,
        associatedAccount: '等待演示账户 A 领取',
      },
      transfer: {
        id: 'GCT-1',
        cardId: 'GC-TRANSFER-0500',
        cardAmount: 500,
        senderAccount: '当前演示账户',
        recipientAccount: '演示账户 A',
        result: 'pending',
        initiatedAt: '刚刚（演示）',
        resultAt: null,
        originalAssociatedAccount: '当前演示账户',
        isDemo: true,
      },
    })
  })

  it('待领取转赠只能被领取一次', () => {
    const pendingCard = {
      id: 'GC-TRANSFER-0200',
      amount: 200,
      status: 'transfer_pending',
      anonymous: true,
      transferCount: 2,
      associatedAccount: '等待演示账户 A 领取',
      isDemo: true,
    }
    const pendingTransfer = {
      id: 'GCT-2',
      cardId: pendingCard.id,
      cardAmount: 200,
      senderAccount: '当前演示账户',
      recipientAccount: '演示账户 A',
      result: 'pending',
      initiatedAt: '2026-08-27 12:00（演示）',
      resultAt: null,
      originalAssociatedAccount: null,
      isDemo: true,
    }

    const claimed = claimGiftCardTransfer(pendingCard, pendingTransfer, '2026-08-27 12:05（演示）')
    expect(claimed).toEqual({
      card: { ...pendingCard, status: 'unredeemed', associatedAccount: '演示账户 A' },
      transfer: { ...pendingTransfer, result: 'claimed', resultAt: '2026-08-27 12:05（演示）' },
    })
    expect(() => claimGiftCardTransfer(claimed.card, claimed.transfer, '稍后（演示）'))
      .toThrow('仅待领取转赠可确认领取')
  })

  it('撤回待领取转赠时还原发起前关联账户', () => {
    const pendingCard = {
      id: 'GC-TRANSFER-1000',
      amount: 1000,
      status: 'transfer_pending',
      associatedAccount: '等待演示账户 A 领取',
      isDemo: true,
    }
    const pendingTransfer = {
      id: 'GCT-3',
      cardId: pendingCard.id,
      cardAmount: 1000,
      senderAccount: '当前演示账户',
      recipientAccount: '演示账户 A',
      result: 'pending',
      initiatedAt: '刚刚（演示）',
      resultAt: null,
      originalAssociatedAccount: '当前演示账户',
      isDemo: true,
    }

    const revoked = revokeGiftCardTransfer(pendingCard, pendingTransfer, '刚刚（演示）')
    expect(revoked).toEqual({
      card: { ...pendingCard, status: 'unredeemed', associatedAccount: '当前演示账户' },
      transfer: { ...pendingTransfer, result: 'revoked', resultAt: '刚刚（演示）' },
    })
    expect(() => revokeGiftCardTransfer(revoked.card, revoked.transfer, '稍后（演示）'))
      .toThrow('仅待领取转赠可撤回')
    expect(() => revokeGiftCardTransfer(
      { ...pendingCard, id: '其他卡' },
      pendingTransfer,
      '刚刚（演示）',
    )).toThrow('转赠记录与礼品卡不匹配')
  })

  it('仅未兑入卡可按卡面值 90% 申请人工退卡', () => {
    const request = requestCardReturn(createGiftCard({ amount: 500, paymentMethod: 'cash' }))
    expect(request).toMatchObject({
      status: 'return_pending',
      estimatedRefund: 450,
      deductionAmount: 50,
      refundRate: 0.9,
      deductionRate: 0.1,
      returnPolicyVersion: 'demo-2026-08-90pct',
      reviewRequired: true,
    })
    expect(() => requestCardReturn({ amount: 500, status: 'redeemed' })).toThrow('仅未兑入礼品卡可申请退卡')
    expect(() => requestCardReturn({ amount: 500, status: 'transfer_pending' })).toThrow('仅未兑入礼品卡可申请退卡')
    expect(() => redeemCard({ amount: 500, status: 'return_pending' })).toThrow('仅未兑入礼品卡可兑入')
    expect(() => transferCard({ amount: 500, status: 'return_pending' })).toThrow('仅未兑入礼品卡可转赠')
  })
})
