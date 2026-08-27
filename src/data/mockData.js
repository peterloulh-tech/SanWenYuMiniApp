import { GIFT_CARD_RETURN_POLICY } from '../domain/giftCard'

export const products = [
  {
    id: 'salmon-portion',
    name: '冰鲜三文鱼中段',
    category: '冻品',
    price: 268,
    unit: '500g / 盒',
    description: '企业冷链直发，切片厚实，适合家庭料理。',
    tone: 'coral',
    storageLabel: '-18°C 冷冻保存（演示）',
    deliveryLabel: '预计次日达（演示）',
    specs: [
      { id: '500g-standard', label: '500g 标准装', price: 268, stock: 18 },
      { id: '800g-share', label: '800g 分享装', price: 398, stock: 7 },
      { id: '1kg-hosting', label: '1kg 宴客装', price: 468, stock: 0 },
    ],
    isDemo: true,
  },
  {
    id: 'smoked-salmon',
    name: '轻烟熏三文鱼',
    category: '烟熏即食',
    price: 88,
    unit: '100g / 盒',
    description: '低温慢熏，开袋即食，适合早餐与沙拉。',
    tone: 'amber',
    storageLabel: '0–4°C 冷藏保存（演示）',
    deliveryLabel: '预计 24 小时冷藏送达（演示）',
    specs: [
      { id: '100g-taster', label: '100g 尝鲜装', price: 88, stock: 24 },
      { id: '200g-standard', label: '200g 标准装', price: 158, stock: 15 },
    ],
    isDemo: true,
  },
  {
    id: 'salmon-bites',
    name: '香草三文鱼小食',
    category: '深加工',
    price: 128,
    unit: '12 枚 / 盒',
    description: '演示调味配方与标准化加工，复热后即可食用。',
    tone: 'green',
    storageLabel: '-18°C 冷冻保存（演示）',
    deliveryLabel: '预计 48 小时内送达（演示）',
    specs: [
      { id: '12-piece', label: '12 枚装', price: 128, stock: 20 },
      { id: '24-piece', label: '24 枚装', price: 238, stock: 9 },
    ],
    isDemo: true,
  },
  {
    id: 'family-salmon',
    name: '家庭分享三文鱼',
    category: '家庭装',
    price: 428,
    unit: '1.2kg / 组',
    description: '分装便于家庭分餐，适合多种三文鱼料理。',
    tone: 'coral',
    storageLabel: '-18°C 冷冻保存（演示）',
    deliveryLabel: '企业冷链直发（演示）',
    specs: [
      { id: '1-2kg-family', label: '1.2kg 家庭装', price: 428, stock: 11 },
      { id: '1-8kg-family', label: '1.8kg 大家庭装', price: 598, stock: 5 },
    ],
    isDemo: true,
  },
  {
    id: 'salmon-gift-box',
    name: '海岸臻选礼盒',
    category: '节庆礼盒',
    price: 688,
    unit: '6 盒 / 套',
    description: '冻品与烟熏组合，适合节庆赠礼。',
    tone: 'green',
    storageLabel: '按盒内标识冷藏或冷冻（演示）',
    deliveryLabel: '预约日期送达（演示）',
    specs: [
      { id: 'six-box', label: '6 盒臻选装', price: 688, stock: 8 },
      { id: 'eight-box', label: '8 盒盛礼装', price: 888, stock: 4 },
    ],
    isDemo: true,
  },
]

export const categories = ['全部', '冻品', '烟熏即食', '深加工', '家庭装', '节庆礼盒']

export const demoTransferAccounts = {
  sender: '当前演示账户',
  recipient: '演示账户 A',
}

export const demoAccount = {
  name: demoTransferAccounts.sender,
  balance: 520,
  isDemo: true,
}

export const demoAddress = {
  recipient: '林先生',
  phone: '138 **** 2026',
  detail: '上海市浦东新区海岸路 88 号（演示地址）',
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
  { id: 'GC-DEMO-0500', amount: 500, status: 'redeemed', anonymous: true, transferCount: 1, associatedAccount: demoTransferAccounts.recipient, isDemo: true },
  { id: 'GC-DEMO-0200', amount: 200, status: 'transfer_pending', anonymous: true, transferCount: 1, associatedAccount: `等待${demoTransferAccounts.recipient} 领取`, isDemo: true },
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

export const demoGiftCardTransfers = [
  {
    id: 'GCT-DEMO-PENDING',
    cardId: 'GC-DEMO-0200',
    cardAmount: 200,
    senderAccount: demoTransferAccounts.sender,
    recipientAccount: demoTransferAccounts.recipient,
    result: 'pending',
    initiatedAt: '2026-08-26 18:00（演示）',
    resultAt: null,
    originalAssociatedAccount: null,
    isDemo: true,
  },
  {
    id: 'GCT-DEMO-CLAIMED',
    cardId: 'GC-DEMO-0500',
    cardAmount: 500,
    senderAccount: demoTransferAccounts.sender,
    recipientAccount: demoTransferAccounts.recipient,
    result: 'claimed',
    initiatedAt: '2026-08-20 10:00（演示）',
    resultAt: '2026-08-20 10:08（演示）',
    originalAssociatedAccount: null,
    isDemo: true,
  },
  {
    id: 'GCT-DEMO-REVOKED',
    cardId: 'GC-DEMO-RETURNED',
    cardAmount: 200,
    senderAccount: demoTransferAccounts.sender,
    recipientAccount: demoTransferAccounts.recipient,
    result: 'revoked',
    initiatedAt: '2026-08-09 15:30（演示）',
    resultAt: '2026-08-09 15:35（演示）',
    originalAssociatedAccount: null,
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

function createDemoOrderItem(productId, specId, quantity = 1) {
  const product = products.find((item) => item.id === productId)
  const spec = product.specs.find((item) => item.id === specId)

  return {
    ...product,
    id: `${product.id}:${spec.id}`,
    productId: product.id,
    selectedSpecId: spec.id,
    specLabel: spec.label,
    unit: spec.label,
    price: spec.price,
    stock: spec.stock,
    quantity,
  }
}

export const demoOrders = [
  {
    id: 'DEMO-20260818',
    total: 158,
    shippingFee: 0,
    status: '运输中（演示）',
    method: 'wechat',
    methodLabel: '全额微信（演示）',
    payment: { balance: 0, external: 158 },
    createdAt: '2026-08-18（演示）',
    items: [createDemoOrderItem('smoked-salmon', '200g-standard')],
    address: demoAddress,
    logistics: createDemoLogistics('DEMO-20260818'),
    isDemo: true,
  },
  {
    id: 'DEMO-20260812',
    total: 268,
    shippingFee: 0,
    status: '已完成（演示）',
    method: 'balance',
    methodLabel: '余额支付（演示）',
    payment: { balance: 268, external: 0 },
    createdAt: '2026-08-12（演示）',
    items: [createDemoOrderItem('salmon-portion', '500g-standard')],
    address: demoAddress,
    logistics: createDemoLogistics('DEMO-20260812', '已送达（演示）'),
    isDemo: true,
  },
]

export const demoTransactions = [
  { id: 'TX-01', title: '礼品卡兑入', amount: 500, type: 'income', date: '2026-08-20（演示）', isDemo: true },
  { id: 'TX-02', title: '商城订单消费', amount: 268, type: 'expense', date: '2026-08-12（演示）', isDemo: true },
]
