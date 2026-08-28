import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  CreditCard,
  Package,
  RotateCcw,
  Send,
} from 'lucide-react'
import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { demoAccount } from '../data/mockData'
import { getAccountRecordGroups } from '../domain/account'
import { useDemo } from '../store/DemoContext'

const recordIcons = {
  orders: Package,
  'gift-cards': CreditCard,
  'gift-card-transfers': Send,
  returns: RotateCcw,
}

function formatAmount(amount) {
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(2)
}

function longAmountClass(amount) {
  return String(amount).length > 9 ? ' is-long-amount' : ''
}

export default function AccountPage() {
  const { balance, giftCards, giftCardTransfers, orders, transactions } = useDemo()
  const { hash } = useLocation()
  const returnCards = giftCards.filter((card) => ['return_pending', 'returned'].includes(card.status))
  const recordGroups = getAccountRecordGroups({
    balance,
    transactions,
    orders,
    giftCards,
    giftCardTransfers,
  })

  useEffect(() => {
    if (hash === '#returns') {
      const behavior = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
      document.getElementById('returns')?.scrollIntoView?.({ behavior, block: 'start' })
    }
  }, [hash])

  return (
    <div className="page account-page">
      <header className="account-hero">
        <span className="demo-pill">演示账户与余额</span>
        <h1>我的账户</h1>
        <p>晚上好，{demoAccount.name}</p>
        <strong className={`account-balance${longAmountClass(balance)}`}>¥{formatAmount(balance)}</strong>
        <small><span>商城可用演示余额</span><em>不代表真实资金</em></small>
      </header>

      <section className="account-shortcuts" aria-labelledby="account-records-title">
        <div className="account-shortcuts-heading">
          <h2 id="account-records-title">业务记录中心</h2>
          <span>当前浏览器会话</span>
        </div>
        <div className="account-record-center">
          {recordGroups.map((group) => {
            const Icon = recordIcons[group.id]
            const content = (
              <>
                <span className="account-record-icon"><Icon size={19} aria-hidden="true" /></span>
                <span className="account-record-copy">
                  <strong>{group.label}</strong>
                  <small>{group.description}</small>
                </span>
                <b>{group.count}</b>
                <ArrowRight size={16} aria-hidden="true" />
              </>
            )
            const ariaLabel = `${group.label} ${group.count} 项，${group.description}`

            return <Link aria-label={ariaLabel} to={group.href} key={group.id}>{content}</Link>
          })}
        </div>
      </section>

      <section className="account-section">
        <div className="account-section-title"><h2>余额明细</h2><span>全部为演示数据</span></div>
        {transactions.length ? (
          <div className="transaction-list">
            {transactions.map((transaction) => (
              <div key={transaction.id}>
                <span className={transaction.type === 'income' ? 'transaction-icon is-income' : 'transaction-icon'}>
                  {transaction.type === 'income' ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
                </span>
                <p><strong>{transaction.title}</strong><small>{transaction.date}</small></p>
                <b className={longAmountClass(transaction.amount)}>{transaction.type === 'income' ? '+' : '-'}¥{formatAmount(transaction.amount)}</b>
              </div>
            ))}
          </div>
        ) : <p className="account-empty">暂无演示余额明细</p>}
      </section>

      <section className="account-section" id="orders">
        <div className="account-section-title"><h2>我的订单</h2><Link to="/orders">查看全部订单</Link></div>
        {orders.length ? (
          <div className="order-list">
            {orders.slice(0, 2).map((order) => (
              <Link to={`/orders/${order.id}`} aria-label={`查看订单 ${order.id}，${order.status}`} key={order.id}>
                <div><span>{order.id}</span><b>{order.status}</b></div>
                <p>{order.methodLabel}</p>
                <strong>¥{order.total.toFixed(2)} <small>{order.createdAt}</small></strong>
              </Link>
            ))}
          </div>
        ) : <p className="account-empty">暂无演示订单</p>}
      </section>

      <section className="account-section" id="returns">
        <div className="account-section-title"><h2>退卡进度</h2><span>人工审核演示</span></div>
        {returnCards.length ? returnCards.map((card) => (
          <Link className="return-row" to={`/gift-cards/${card.id}`} key={card.id}>
            <div>
              <strong>{card.id}</strong>
              {card.status === 'return_pending' ? (
                <span>面值 ¥{formatAmount(card.amount)} · 按面值 90% 预计退款 ¥{formatAmount(card.estimatedRefund)}</span>
              ) : (
                <span>面值 ¥{formatAmount(card.amount)} · {card.returnedAt || '已进入退卡终态（演示）'}</span>
              )}
            </div>
            <b>{card.status === 'return_pending' ? '审核中（演示）' : '已退卡/失效'}</b>
          </Link>
        )) : <p className="account-empty">暂无演示退卡记录</p>}
      </section>

      <p className="legal-note">本页不构成真实资产、交易、退款、物流或账户记录。</p>
    </div>
  )
}
