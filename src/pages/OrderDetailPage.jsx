import { ArrowLeft, MapPin, PackageCheck, ShieldCheck, Truck } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import ProductThumbnail from '../components/ProductThumbnail'
import { useDemo } from '../store/DemoContext'

export default function OrderDetailPage() {
  const { orderId } = useParams()
  const { orders } = useDemo()
  const order = orders.find((item) => item.id === orderId)

  if (!order) return <Navigate to="/orders" replace />

  return (
    <div className="page order-detail-page">
      <Link className="back-link" to="/orders"><ArrowLeft size={17} /> 返回订单列表</Link>
      <header className="order-status-hero">
        <PackageCheck aria-hidden="true" size={30} />
        <div>
          <span>{order.status}</span>
          <h1>订单详情</h1>
          <p>{order.id} · {order.createdAt}</p>
        </div>
      </header>

      <section className="order-detail-section logistics-panel" aria-labelledby="logistics-title">
        <div className="order-detail-heading">
          <div><Truck aria-hidden="true" size={19} /><h2 id="logistics-title">模拟物流</h2></div>
          <span>{order.logistics.status}</span>
        </div>
        <div className="tracking-meta">
          <span>{order.logistics.carrier}</span>
          <strong>{order.logistics.trackingNumber}</strong>
        </div>
        <ol className="logistics-timeline">
          {order.logistics.events.map((event, index) => (
            <li className={index === order.logistics.events.length - 1 ? 'is-current' : ''} key={event.id}>
              <span aria-hidden="true" />
              <div><strong>{event.label}</strong><small>{event.time}</small></div>
            </li>
          ))}
        </ol>
      </section>

      <section className="order-detail-section" aria-labelledby="order-items-title">
        <div className="order-detail-heading"><div><PackageCheck aria-hidden="true" size={19} /><h2 id="order-items-title">企业直营商品</h2></div></div>
        <div className="order-detail-items">
          {order.items.map((item) => (
            <div className="order-detail-item" key={item.id}>
              <ProductThumbnail className="order-detail-thumb" product={item} />
              <div><strong>{item.name}</strong><span>{item.unit} × {item.quantity}</span></div>
              <b>¥{(item.price * item.quantity).toFixed(2)}</b>
            </div>
          ))}
        </div>
      </section>

      <section className="order-detail-section order-address" aria-labelledby="order-address-title">
        <div className="order-detail-heading"><div><MapPin aria-hidden="true" size={19} /><h2 id="order-address-title">演示收货信息</h2></div></div>
        <strong>{order.address.recipient} {order.address.phone}</strong>
        <p>{order.address.detail}</p>
      </section>

      <section className="order-detail-section order-payment" aria-labelledby="payment-composition-title">
        <div className="order-detail-heading"><div><ShieldCheck aria-hidden="true" size={19} /><h2 id="payment-composition-title">支付构成</h2></div></div>
        <div><span>支付方式</span><strong>{order.methodLabel}</strong></div>
        <div><span>商品金额</span><strong>¥{order.total.toFixed(2)}</strong></div>
        <div><span>运费（演示）</span><strong>¥{order.shippingFee.toFixed(2)}</strong></div>
        <div><span>演示余额</span><strong>¥{order.payment.balance.toFixed(2)}</strong></div>
        <div><span>外部渠道演示</span><strong>¥{order.payment.external.toFixed(2)}</strong></div>
        <div className="order-payment-total"><span>订单合计</span><strong>¥{order.total.toFixed(2)}</strong></div>
      </section>

      <div className="order-detail-actions">
        <Link className="button button--primary" to="/products">继续选购</Link>
        <Link className="cart-shortcut" to="/orders">返回订单列表</Link>
      </div>
      <p className="legal-note">订单、地址、支付与物流均为本地演示数据，不执行真实发货、扣款或退款。</p>
    </div>
  )
}
