const ACTIVE_GIFT_CARD_STATUSES = new Set(['unredeemed', 'transfer_pending', 'redeemed', 'return_pending'])

export function summarizeAccountState({
  balance = 0,
  transactions = [],
  orders = [],
  giftCards = [],
  giftCardTransfers = [],
} = {}) {
  return {
    balance,
    transactionCount: transactions.length,
    orderCount: orders.length,
    giftCardAssetCount: giftCards.filter((card) => ACTIVE_GIFT_CARD_STATUSES.has(card.status)).length,
    usableGiftCardCount: giftCards.filter((card) => card.status === 'unredeemed').length,
    redeemedGiftCardCount: giftCards.filter((card) => card.status === 'redeemed').length,
    pendingTransferCount: giftCardTransfers.filter((transfer) => transfer.result === 'pending').length,
    transferRecordCount: giftCardTransfers.length,
    returnPendingCount: giftCards.filter((card) => card.status === 'return_pending').length,
    returnedCount: giftCards.filter((card) => card.status === 'returned').length,
  }
}

export function getAccountRecordGroups(state) {
  const summary = summarizeAccountState(state)
  return [
    {
      id: 'orders',
      label: '订单状态',
      count: summary.orderCount,
      href: '/orders',
      description: '查看商品订单与模拟物流',
    },
    {
      id: 'gift-cards',
      label: '礼品卡资产',
      count: summary.giftCardAssetCount,
      href: '/gift-cards',
      description: '查看未兑入、转赠、兑入与退卡状态',
    },
    {
      id: 'gift-card-transfers',
      label: '转赠记录',
      count: summary.transferRecordCount,
      href: '/gift-card-transfers',
      description: '查看待领取、已领取和已撤回',
    },
    {
      id: 'returns',
      label: '退卡进度',
      count: summary.returnPendingCount + summary.returnedCount,
      href: '/account#returns',
      description: '查看退卡审核与终态演示',
    },
  ]
}
