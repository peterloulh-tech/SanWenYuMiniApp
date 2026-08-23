import { GIFT_CARD_RETURN_POLICY } from '../domain/giftCard'

export const products = [
  {
    id: 'salmon-portion',
    name: '冰鲜三文鱼中段',
    category: '三文鱼冻品',
    price: 268,
    unit: '500g / 盒',
    description: '企业冷链直发，切片厚实，适合家庭料理。',
    tone: 'coral',
    isDemo: true,
  },
  {
    id: 'smoked-salmon',
    name: '轻烟熏三文鱼',
    category: '烟熏成品',
    price: 158,
    unit: '200g / 盒',
    description: '低温慢熏，开袋即食，适合早餐与沙拉。',
    tone: 'amber',
    isDemo: true,
  },
  {
    id: 'salmon-gift-box',
    name: '海岸臻选礼盒',
    category: '礼盒商品',
    price: 688,
    unit: '6 盒 / 套',
    description: '冻品与烟熏组合，适合节庆赠礼。',
    tone: 'green',
    isDemo: true,
  },
]

export const categories = ['全部', '三文鱼冻品', '烟熏成品', '礼盒商品']

export const demoAccount = {
  name: '演示账户 A',
  balance: 520,
  isDemo: true,
}

export const giftCardOptions = [
  { id: 'card-200', label: '心意卡', amount: 200, isDemo: true },
  { id: 'card-500', label: '分享卡', amount: 500, isDemo: true },
  { id: 'card-1000', label: '臻享卡', amount: 1000, isDemo: true },
  { id: 'card-2000', label: '丰礼卡', amount: 2000, isDemo: true },
  { id: 'card-3000', label: '盛礼卡', amount: 3000, isDemo: true },
  { id: 'card-5000', label: '尊享卡', amount: 5000, isDemo: true },
]

export const demoGiftCards = [
  { id: 'GC-DEMO-1000', amount: 1000, status: 'unredeemed', anonymous: true, transferCount: 0, associatedAccount: null, isDemo: true },
  { id: 'GC-DEMO-0500', amount: 500, status: 'redeemed', anonymous: true, transferCount: 1, associatedAccount: '演示账户 A', isDemo: true },
  { id: 'GC-DEMO-0200', amount: 200, status: 'transfer_pending', anonymous: true, transferCount: 2, associatedAccount: '等待演示领取', isDemo: true },
  {
    id: 'GC-DEMO-0300',
    amount: 300,
    status: 'return_pending',
    anonymous: true,
    transferCount: 0,
    associatedAccount: null,
    estimatedRefund: 270,
    deductionAmount: 30,
    refundRate: GIFT_CARD_RETURN_POLICY.refundRate,
    deductionRate: GIFT_CARD_RETURN_POLICY.deductionRate,
    returnPolicyVersion: GIFT_CARD_RETURN_POLICY.version,
    reviewRequired: true,
    isDemo: true,
  },
  {
    id: 'GC-DEMO-RETURNED',
    amount: 200,
    status: 'returned',
    anonymous: true,
    transferCount: 1,
    associatedAccount: null,
    invalidReason: '已完成退卡终态演示',
    returnedAt: '2026-08-10（演示）',
    isDemo: true,
  },
]

export function createDemoLogistics(orderId, status = '运输中（演示）') {
  const eventDetails = status === '待发货（演示）'
    ? [{ label: '订单已创建，等待模拟发货', time: '刚刚（演示）' }]
    : status === '已送达（演示）'
      ? [
          { label: '商品已出库（演示）', time: '2026-08-12 09:30（演示）' },
          { label: '冷链运输中（演示）', time: '2026-08-12 14:20（演示）' },
          { label: '已模拟送达', time: '2026-08-13 10:05（演示）' },
        ]
      : [
          { label: '商品已出库（演示）', time: '2026-08-18 09:30（演示）' },
          { label: '冷链运输中（演示）', time: '2026-08-18 14:20（演示）' },
        ]

  return {
    isDemo: true,
    carrier: '模拟冷链配送',
    trackingNumber: `DEMO-COLD-${orderId}`,
    status,
    events: eventDetails.map((event, index) => ({
      id: `${orderId}-L${index + 1}`,
      ...event,
      isDemo: true,
    })),
  }
}

export const demoOrders = [
  {
    id: 'DEMO-20260818',
    total: 158,
    status: '运输中（演示）',
    methodLabel: '全额微信（演示）',
    createdAt: '2026-08-18（演示）',
    logistics: createDemoLogistics('DEMO-20260818'),
    isDemo: true,
  },
  {
    id: 'DEMO-20260812',
    total: 268,
    status: '已完成（演示）',
    methodLabel: '余额支付（演示）',
    createdAt: '2026-08-12（演示）',
    logistics: createDemoLogistics('DEMO-20260812', '已送达（演示）'),
    isDemo: true,
  },
]

export const demoTransactions = [
  { id: 'TX-01', title: '礼品卡兑入', amount: 500, type: 'income', date: '2026-08-20（演示）', isDemo: true },
  { id: 'TX-02', title: '商城订单消费', amount: 268, type: 'expense', date: '2026-08-12（演示）', isDemo: true },
]
