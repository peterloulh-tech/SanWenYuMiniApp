import { Check, CircleAlert, PackageCheck } from 'lucide-react'
import { useEffect } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useDemo } from '../store/DemoContext'

export default function PaymentResultPage() {
  const { state } = useLocation()
  const { finalizeDemoOrder, orders } = useDemo()
  const order = state?.order || orders[0]

  useEffect(() => {
    if (state?.order) finalizeDemoOrder(state.order)
  }, [])

  if (!order) return <Navigate to="/" replace />

  return (
    <div className="page payment-result-page">
      <section className="result-hero">
        <div><Check size={35} strokeWidth={2.2} /></div>
        <span className="demo-pill">演示支付结果</span>
        <h1>演示支付完成</h1>
        <p>订单已进入待发货演示状态，不产生真实扣款。</p>
      </section>
      <section className="result-receipt" aria-labelledby="result-payment-title">
        <h2 id="result-payment-title">支付构成</h2>
        <div><span>演示订单号</span><strong>{order.id}</strong></div>
        <div><span>支付方式</span><strong>{order.methodLabel}</strong></div>
        {order.payment && <>
          <div><span>演示余额</span><strong>¥{order.payment.balance.toFixed(2)}</strong></div>
          <div><span>外部渠道演示</span><strong>¥{order.payment.external.toFixed(2)}</strong></div>
        </>}
        <div className="receipt-total"><span>演示合计</span><strong>¥{order.total.toFixed(2)}</strong></div>
      </section>
      <div className="result-warning"><CircleAlert size={18} /> 本页面未调用微信、支付宝或任何真实资金账户。</div>
      <div className="result-actions">
        <Link className="button button--primary" to={`/orders/${order.id}`}><PackageCheck size={17} /> 查看订单详情</Link>
        <Link className="cart-shortcut" to="/">返回首页</Link>
      </div>
    </div>
  )
}
