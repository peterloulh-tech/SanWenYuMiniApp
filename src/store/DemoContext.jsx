import { createContext, useContext, useMemo, useRef, useState } from 'react'
import { createGiftCard, redeemCard, requestCardReturn, transferCard } from '../domain/giftCard'
import { splitPayment } from '../domain/payment'

const initialGiftCards = [
  { id: 'GC-DEMO-1000', amount: 1000, status: 'unredeemed', anonymous: true, transferCount: 0, associatedAccount: null },
  { id: 'GC-DEMO-0500', amount: 500, status: 'redeemed', anonymous: true, transferCount: 1, associatedAccount: '演示账户 A' },
  { id: 'GC-DEMO-0200', amount: 200, status: 'transfer_pending', anonymous: true, transferCount: 2, associatedAccount: '等待演示领取' },
  { id: 'GC-DEMO-0300', amount: 300, status: 'return_pending', anonymous: true, transferCount: 0, associatedAccount: null, estimatedRefund: 270 },
]

const DemoContext = createContext(null)

export function DemoProvider({ children }) {
  const [cart, setCart] = useState([])
  const [giftCards, setGiftCards] = useState(initialGiftCards)
  const [balance, setBalance] = useState(520)
  const [notice, setNotice] = useState('')
  const [orders, setOrders] = useState([
    { id: 'DEMO-20260818', total: 158, status: '运输中（演示）', methodLabel: '全额微信（演示）', createdAt: '2026-08-18（演示）' },
    { id: 'DEMO-20260812', total: 268, status: '已完成（演示）', methodLabel: '余额支付（演示）', createdAt: '2026-08-12（演示）' },
  ])
  const [transactions, setTransactions] = useState([
    { id: 'TX-01', title: '礼品卡兑入', amount: 500, type: 'income', date: '2026-08-20（演示）' },
    { id: 'TX-02', title: '商城订单消费', amount: 268, type: 'expense', date: '2026-08-12（演示）' },
  ])
  const finalizedOrderIds = useRef(new Set())

  const addToCart = (product, quantity = 1) => {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id)
      if (existing) {
        return current.map((item) => (item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item))
      }
      return [...current, { ...product, quantity }]
    })
  }

  const updateQuantity = (productId, quantity) => {
    setCart((current) => current
      .map((item) => (item.id === productId ? { ...item, quantity: Math.max(0, quantity) } : item))
      .filter((item) => item.quantity > 0))
  }

  const clearCart = () => setCart([])

  const purchaseGiftCardPlan = (plan) => {
    const purchased = plan.cards.map((amount, index) => ({
      ...createGiftCard({ amount, paymentMethod: 'cash' }),
      id: `GC-NEW-${giftCards.length + index + 1}`,
    }))
    setGiftCards((current) => [...purchased, ...current])
    setNotice(`${plan.label}已完成演示现金购买，共 ${purchased.length} 张卡`)
  }

  const redeemGiftCard = (cardId) => {
    const card = giftCards.find((item) => item.id === cardId)
    const redeemed = redeemCard(card)
    setGiftCards((current) => current.map((item) => (item.id === cardId ? redeemed : item)))
    setBalance((current) => current + redeemed.balanceDelta)
    setTransactions((current) => [{
      id: `TX-${current.length + 1}`,
      title: '礼品卡全额兑入',
      amount: redeemed.balanceDelta,
      type: 'income',
      date: '刚刚（演示）',
    }, ...current])
    setNotice(`已一次性全额兑入 ¥${redeemed.balanceDelta} 演示余额，不可逆`)
  }

  const transferGiftCard = (cardId) => {
    setGiftCards((current) => current.map((item) => (item.id === cardId ? transferCard(item) : item)))
    setNotice('已生成演示转赠状态；转赠中不可同时兑入')
  }

  const claimGiftCard = (cardId) => {
    setGiftCards((current) => current.map((item) => (item.id === cardId && item.status === 'transfer_pending' ? {
      ...item,
      status: 'unredeemed',
      associatedAccount: '演示账户 A',
    } : item)))
    setNotice('演示账户 A 已领取礼品卡，当前仍为未兑入状态')
  }

  const returnGiftCard = (cardId) => {
    setGiftCards((current) => current.map((item) => (item.id === cardId ? requestCardReturn(item) : item)))
    setNotice('退卡申请已提交人工审核（演示），最终退款低于面值')
  }

  const completeDemoOrder = ({ method, useBalance }) => {
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
    const payment = splitPayment(total, balance, method, useBalance)
    const methodName = method === 'balance' ? '余额' : method === 'wechat' ? '微信' : '支付宝'
    const methodLabel = payment.balance > 0 && payment.external > 0
      ? `余额 + ${methodName}补差（演示）`
      : payment.balance > 0
        ? '余额支付（演示）'
        : `全额${methodName}（演示）`
    const order = {
      id: `DEMO-${String(2026082201 + orders.length)}`,
      total,
      status: '待发货（演示）',
      method,
      methodLabel,
      payment,
      createdAt: '刚刚（演示）',
      items: cart.map((item) => ({ ...item })),
    }
    return order
  }

  const finalizeDemoOrder = (order) => {
    if (finalizedOrderIds.current.has(order.id)) return
    finalizedOrderIds.current.add(order.id)
    if (order.payment.balance > 0) {
      setBalance((current) => current - order.payment.balance)
      setTransactions((current) => [{
        id: `TX-${current.length + 1}`,
        title: `订单 ${order.id}`,
        amount: order.payment.balance,
        type: 'expense',
        date: '刚刚（演示）',
      }, ...current])
    }
    setOrders((current) => [order, ...current])
    setCart([])
  }

  const value = useMemo(() => ({
    cart,
    cartCount: cart.reduce((sum, item) => sum + item.quantity, 0),
    cartTotal: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    giftCards,
    balance,
    notice,
    orders,
    transactions,
    addToCart,
    updateQuantity,
    clearCart,
    purchaseGiftCardPlan,
    redeemGiftCard,
    transferGiftCard,
    claimGiftCard,
    returnGiftCard,
    completeDemoOrder,
    finalizeDemoOrder,
  }), [balance, cart, giftCards, notice, orders, transactions])

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>
}

export function useDemo() {
  const context = useContext(DemoContext)
  if (!context) throw new Error('useDemo 必须在 DemoProvider 中使用')
  return context
}
