import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { createDemoLogistics, demoAddress, demoTransferAccounts } from '../data/mockData'
import {
  claimGiftCardTransfer,
  createGiftCard,
  createGiftCardTransfer,
  redeemCard,
  requestCardReturn,
  revokeGiftCardTransfer,
} from '../domain/giftCard'
import { splitPayment } from '../domain/payment'
import { loadDemoSession, saveDemoSession } from './sessionState'

const DemoContext = createContext(null)

export function DemoProvider({ children }) {
  const [initialState] = useState(loadDemoSession)
  const [cart, setCart] = useState(initialState.cart)
  const [giftCards, setGiftCards] = useState(initialState.giftCards)
  const [giftCardTransfers, setGiftCardTransfers] = useState(initialState.giftCardTransfers)
  const [balance, setBalance] = useState(initialState.balance)
  const [notice, setNotice] = useState('')
  const [orders, setOrders] = useState(initialState.orders)
  const [transactions, setTransactions] = useState(initialState.transactions)
  const finalizedOrderIds = useRef(new Set(initialState.orders.map((order) => order.id)))

  useEffect(() => {
    saveDemoSession({
      dataNature: 'local_demo',
      cart,
      giftCards,
      giftCardTransfers,
      balance,
      orders,
      transactions,
    })
  }, [balance, cart, giftCards, giftCardTransfers, orders, transactions])

  const addToCart = (product, quantity = 1) => {
    setCart((current) => {
      const requestedQuantity = Math.max(0, Math.floor(quantity))
      const stockLimit = Number.isInteger(product.stock) ? product.stock : Number.POSITIVE_INFINITY
      const existing = current.find((item) => item.id === product.id)
      if (existing) {
        const nextQuantity = Math.min(stockLimit, existing.quantity + requestedQuantity)
        if (nextQuantity === existing.quantity) return current
        return current.map((item) => (item.id === product.id ? { ...item, quantity: nextQuantity } : item))
      }
      const nextQuantity = Math.min(stockLimit, requestedQuantity)
      if (nextQuantity <= 0) return current
      return [...current, { ...product, quantity: nextQuantity }]
    })
  }

  const updateQuantity = (productId, quantity) => {
    setCart((current) => current
      .map((item) => {
        if (item.id !== productId) return item
        const stockLimit = Number.isInteger(item.stock) ? item.stock : Number.POSITIVE_INFINITY
        return { ...item, quantity: Math.min(stockLimit, Math.max(0, Math.floor(quantity))) }
      })
      .filter((item) => item.quantity > 0))
  }

  const clearCart = () => setCart([])

  const purchaseGiftCard = (amount, label = '自定义礼品卡', paymentChannel = 'wechat') => {
    const purchased = {
      ...createGiftCard({
        amount,
        paymentMethod: 'cash',
        paymentChannel,
      }),
      id: `GC-NEW-${giftCards.length + 1}`,
    }
    setGiftCards((current) => [purchased, ...current])
    return { ...purchased, label }
  }

  const redeemGiftCard = (cardId) => {
    const card = giftCards.find((item) => item.id === cardId)
    const redeemed = redeemCard(card)
    const redeemedAt = '刚刚（演示）'
    setGiftCards((current) => current.map((item) => (item.id === cardId
      ? { ...redeemed, redeemedAt }
      : item)))
    setBalance((current) => current + redeemed.balanceDelta)
    setTransactions((current) => [{
      id: `TX-${current.length + 1}`,
      title: '礼品卡全额兑入',
      amount: redeemed.balanceDelta,
      type: 'income',
      date: redeemedAt,
      isDemo: true,
    }, ...current])
    setNotice(`已一次性全额兑入 ¥${redeemed.balanceDelta} 演示余额，不可逆`)
  }

  const transferGiftCard = (cardId) => {
    const card = giftCards.find((item) => item.id === cardId)
    const next = createGiftCardTransfer(card, {
      id: `GCT-NEW-${giftCardTransfers.length + 1}`,
      senderAccount: demoTransferAccounts.sender,
      recipientAccount: demoTransferAccounts.recipient,
      initiatedAt: '刚刚（演示）',
    })
    setGiftCards((current) => current.map((item) => (item.id === cardId ? next.card : item)))
    setGiftCardTransfers((current) => [next.transfer, ...current])
    setNotice('已发起平台内转赠演示，待领取期间不可兑入或退卡')
    return next.transfer
  }

  const claimGiftCard = (cardId) => {
    const card = giftCards.find((item) => item.id === cardId)
    const transfer = giftCardTransfers.find((item) => item.cardId === cardId && item.result === 'pending')
    const next = claimGiftCardTransfer(card, transfer, '刚刚（演示）')
    setGiftCards((current) => current.map((item) => (item.id === cardId ? next.card : item)))
    setGiftCardTransfers((current) => current.map((item) => (item.id === transfer.id ? next.transfer : item)))
    setNotice(`${demoTransferAccounts.recipient} 已领取礼品卡，当前仍为未兑入状态`)
    return next.transfer
  }

  const revokeGiftCard = (cardId) => {
    const card = giftCards.find((item) => item.id === cardId)
    const transfer = giftCardTransfers.find((item) => item.cardId === cardId && item.result === 'pending')
    const next = revokeGiftCardTransfer(card, transfer, '刚刚（演示）')
    setGiftCards((current) => current.map((item) => (item.id === cardId ? next.card : item)))
    setGiftCardTransfers((current) => current.map((item) => (item.id === transfer.id ? next.transfer : item)))
    setNotice('已撤回转赠演示，礼品卡恢复为未兑入')
    return next.transfer
  }

  const returnGiftCard = (cardId) => {
    const card = giftCards.find((item) => item.id === cardId)
    const returnRequest = requestCardReturn(card)
    setGiftCards((current) => current.map((item) => (item.id === cardId ? returnRequest : item)))
    setNotice(`退卡资格审核已提交（演示），按卡面值 90% 预计退款 ¥${returnRequest.estimatedRefund}`)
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
      shippingFee: 0,
      status: '待发货（演示）',
      method,
      methodLabel,
      payment,
      createdAt: '刚刚（演示）',
      items: cart.map((item) => ({ ...item })),
      address: { ...demoAddress },
      logistics: createDemoLogistics(`DEMO-${String(2026082201 + orders.length)}`, '待发货（演示）'),
      isDemo: true,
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
        isDemo: true,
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
    giftCardTransfers,
    balance,
    notice,
    orders,
    transactions,
    addToCart,
    updateQuantity,
    clearCart,
    purchaseGiftCard,
    redeemGiftCard,
    transferGiftCard,
    claimGiftCard,
    revokeGiftCard,
    returnGiftCard,
    completeDemoOrder,
    finalizeDemoOrder,
  }), [balance, cart, giftCards, giftCardTransfers, notice, orders, transactions])

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>
}

export function useDemo() {
  const context = useContext(DemoContext)
  if (!context) throw new Error('useDemo 必须在 DemoProvider 中使用')
  return context
}
