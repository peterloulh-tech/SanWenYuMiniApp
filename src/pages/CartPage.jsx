import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import ProductThumbnail from '../components/ProductThumbnail'
import { useDemo } from '../store/DemoContext'

export default function CartPage() {
  const { cart, cartTotal, updateQuantity } = useDemo()
  const formattedTotal = cartTotal.toFixed(2)

  return (
    <div className="page cart-page">
      <header className="page-intro page-intro--compact">
        <span className="demo-pill">金额均为演示数据</span>
        <h1>购物车</h1>
        <p>商品订单与配送信息仅用于前端链路展示。</p>
      </header>

      {cart.length === 0 ? (
        <section className="empty-state">
          <ShoppingBag size={34} />
          <h2>购物车还是空的</h2>
          <p>挑一份新鲜三文鱼，再回来结算。</p>
          <Link className="button button--primary" to="/products">去选购</Link>
        </section>
      ) : (
        <>
          <div className="cart-lines">
            {cart.map((item) => (
              <article className="cart-line" key={item.id}>
                <ProductThumbnail className="cart-thumb" product={item} />
                <div className="cart-line-copy">
                  <h2>{item.name}</h2>
                  <p>{item.unit} · 演示商品</p>
                  <strong>¥{item.price}</strong>
                </div>
                <button className="cart-remove" type="button" aria-label={`删除${item.name}，规格 ${item.unit}`} onClick={() => updateQuantity(item.id, 0)}>
                  <Trash2 size={13} /> 删除
                </button>
                <div className="quantity-control">
                  <button type="button" aria-label={`减少${item.name}数量`} disabled={item.quantity === 1} onClick={() => updateQuantity(item.id, item.quantity - 1)}>
                    <Minus size={14} />
                  </button>
                  <b>{item.quantity}</b>
                  <button type="button" aria-label={`增加${item.name}数量`} disabled={Number.isInteger(item.stock) && item.quantity >= item.stock} onClick={() => updateQuantity(item.id, item.quantity + 1)}><Plus size={14} /></button>
                </div>
              </article>
            ))}
          </div>
          <section className="cart-summary" aria-labelledby="cart-summary-title">
            <h2 id="cart-summary-title">订单汇总</h2>
            <div><span>商品金额</span><strong>¥{formattedTotal}</strong></div>
            <div><span>运费（演示）</span><strong>¥0.00</strong></div>
            <div className="cart-summary-total"><span>合计</span><strong data-testid="order-total">¥{formattedTotal}</strong></div>
            <p>最终价格、优惠与库存均以演示状态为准。</p>
            <Link className="button button--primary button--wide" to="/checkout">确认订单 · ¥{formattedTotal}</Link>
          </section>
        </>
      )}
    </div>
  )
}
