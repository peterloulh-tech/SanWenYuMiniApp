import { ArrowLeft, ChevronRight, PackageOpen } from 'lucide-react'
import { Link } from 'react-router-dom'
import ProductThumbnail from '../components/ProductThumbnail'
import { useDemo } from '../store/DemoContext'

export default function OrdersPage() {
  const { orders } = useDemo()

  return (
    <div className="page orders-page">
      <Link className="back-link" to="/account"><ArrowLeft size={17} /> 返回我的</Link>
      <header className="page-intro page-intro--compact">
        <span className="demo-pill">订单与物流均为演示数据</span>
        <h1>我的订单</h1>
        <p>查看当前浏览器会话中的商品、支付构成和模拟冷链状态。</p>
      </header>

      <section className="orders-catalog" aria-label="演示订单列表">
        {orders.length ? orders.map((order) => {
          const firstItem = order.items[0]
          const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)

          return (
            <Link
              className="order-card"
              to={`/orders/${order.id}`}
              aria-label={`查看订单 ${order.id}，${order.status}`}
              key={order.id}
            >
              <div className="order-card-head">
                <span>{order.id}</span>
                <strong>{order.status}</strong>
              </div>
              <div className="order-card-product">
                <ProductThumbnail className="order-card-thumb" product={firstItem} />
                <div>
                  <h2>{firstItem.name}</h2>
                  <p>{firstItem.unit} × {firstItem.quantity}{order.items.length > 1 ? ` · 共 ${itemCount} 件` : ''}</p>
                </div>
                <ChevronRight aria-hidden="true" size={19} />
              </div>
              <div className="order-card-foot">
                <span>{order.methodLabel} · {order.createdAt}</span>
                <b>¥{order.total.toFixed(2)}</b>
              </div>
            </Link>
          )
        }) : (
          <div className="empty-state">
            <PackageOpen size={35} />
            <h2>暂无演示订单</h2>
            <p>完成一次演示商品结算后，订单会显示在这里。</p>
            <Link className="button button--primary" to="/products">继续选购</Link>
          </div>
        )}
      </section>
      <p className="legal-note">本页不构成真实订单、付款、发货或物流记录。</p>
    </div>
  )
}
