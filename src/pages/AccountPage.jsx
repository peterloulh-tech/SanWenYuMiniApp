import { ArrowDownLeft, ArrowUpRight, CreditCard, Package, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { demoAccount } from '../data/mockData'
import { useDemo } from '../store/DemoContext'

export default function AccountPage() {
  const { balance, giftCards, orders, transactions } = useDemo()
  const returnCards = giftCards.filter((card) => card.status === 'return_pending')

  return (
    <div className="page account-page">
      <header className="account-hero">
        <span className="demo-pill">演示账户与余额</span>
        <p>晚上好，{demoAccount.name}</p>
        <h1>¥{balance}</h1>
        <small>商城可用演示余额 · 不代表真实资金</small>
      </header>

      <section className="account-shortcuts">
        <Link to="/gift-cards"><CreditCard size={19} /><span>礼品卡</span></Link>
        <Link to="/orders"><Package size={19} /><span>订单状态</span></Link>
        <a href="#returns"><RotateCcw size={19} /><span>退卡进度</span></a>
      </section>

      <section className="account-section">
        <div className="account-section-title"><h2>余额明细</h2><span>全部为演示数据</span></div>
        <div className="transaction-list">
          {transactions.map((transaction) => (
            <div key={transaction.id}>
              <span className={transaction.type === 'income' ? 'transaction-icon is-income' : 'transaction-icon'}>
                {transaction.type === 'income' ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
              </span>
              <p><strong>{transaction.title}</strong><small>{transaction.date}</small></p>
              <b>{transaction.type === 'income' ? '+' : '-'}¥{transaction.amount}</b>
            </div>
          ))}
        </div>
      </section>

      <section className="account-section" id="orders">
        <div className="account-section-title"><h2>我的订单</h2><Link to="/orders">查看全部订单</Link></div>
        <div className="order-list">
          {orders.map((order) => (
            <Link to={`/orders/${order.id}`} aria-label={`查看订单 ${order.id}，${order.status}`} key={order.id}>
              <div><span>{order.id}</span><b>{order.status}</b></div>
              <p>{order.methodLabel}</p>
              <strong>¥{order.total.toFixed(2)} <small>{order.createdAt}</small></strong>
            </Link>
          ))}
        </div>
      </section>

      <section className="account-section" id="returns">
        <div className="account-section-title"><h2>退卡进度</h2><span>人工审核演示</span></div>
        {returnCards.length ? returnCards.map((card) => (
          <div className="return-row" key={card.id}>
            <div><strong>{card.id}</strong><span>面值 ¥{card.amount} · 按面值 90% 预计退款 ¥{card.estimatedRefund}</span></div>
            <b>审核中（演示）</b>
          </div>
        )) : <p className="account-empty">暂无演示退卡申请</p>}
      </section>

      <p className="legal-note">本页不构成真实资产、订单、支付、退款或物流记录。</p>
    </div>
  )
}
