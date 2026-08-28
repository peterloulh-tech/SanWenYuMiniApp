import { describe, expect, it } from 'vitest'
import { getAccountRecordGroups, summarizeAccountState } from './account'

describe('账户摘要选择器', () => {
  it('按礼品卡、转赠、订单和退卡状态计算账户计数', () => {
    const summary = summarizeAccountState({
      balance: 520,
      transactions: [{ id: 'tx', isDemo: true }],
      orders: [{ id: 'order', isDemo: true }],
      giftCards: [
        { id: 'a', status: 'unredeemed' },
        { id: 'b', status: 'transfer_pending' },
        { id: 'c', status: 'redeemed' },
        { id: 'd', status: 'return_pending' },
        { id: 'e', status: 'returned' },
      ],
      giftCardTransfers: [{ id: 'transfer', result: 'pending' }],
    })

    expect(summary).toEqual({
      balance: 520,
      transactionCount: 1,
      orderCount: 1,
      giftCardAssetCount: 4,
      usableGiftCardCount: 1,
      redeemedGiftCardCount: 1,
      pendingTransferCount: 1,
      transferRecordCount: 1,
      returnPendingCount: 1,
      returnedCount: 1,
    })
  })

  it('为账户业务记录中心提供稳定入口和空值安全计数', () => {
    const groups = getAccountRecordGroups({
      balance: 0,
      transactions: [],
      orders: [],
      giftCards: [],
      giftCardTransfers: [],
    })

    expect(groups.map(({ id, href, count }) => ({ id, href, count }))).toEqual([
      { id: 'orders', href: '/orders', count: 0 },
      { id: 'gift-cards', href: '/gift-cards', count: 0 },
      { id: 'gift-card-transfers', href: '/gift-card-transfers', count: 0 },
      { id: 'returns', href: '/account#returns', count: 0 },
    ])
  })
})
