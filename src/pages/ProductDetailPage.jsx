import { ArrowLeft, Check, Minus, Plus, Snowflake, Truck } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { products } from '../data/mockData'
import { useDemo } from '../store/DemoContext'

export default function ProductDetailPage() {
  const { productId } = useParams()
  const product = products.find((item) => item.id === productId)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const { addToCart } = useDemo()

  if (!product) return <Navigate to="/products" replace />

  const handleAdd = () => {
    addToCart(product, quantity)
    setAdded(true)
  }

  return (
    <div className="page detail-page">
      <Link className="back-link" to="/products"><ArrowLeft size={17} /> 返回分类</Link>
      <div className={`detail-art product-art--${product.tone}`}>
        <span>冷链产品展示</span>
      </div>
      <section className="detail-copy">
        <div className="detail-title">
          <div>
            <small>{product.category}</small>
            <h1>{product.name}</h1>
          </div>
          <strong>¥{product.price}</strong>
        </div>
        <p>{product.description}</p>
        <div className="detail-facts">
          <span><Snowflake size={17} /> 冷链配送（演示）</span>
          <span><Truck size={17} /> 预计次日达（演示）</span>
        </div>
        <div className="quantity-row">
          <span>购买数量</span>
          <div>
            <button type="button" aria-label="减少数量" onClick={() => setQuantity((value) => Math.max(1, value - 1))}><Minus size={16} /></button>
            <b>{quantity}</b>
            <button type="button" aria-label="增加数量" onClick={() => setQuantity((value) => value + 1)}><Plus size={16} /></button>
          </div>
        </div>
      </section>
      <div className="sticky-actions">
        <Link className="cart-shortcut" to="/cart">查看购物车</Link>
        <button className="button button--primary" type="button" onClick={handleAdd}>
          {added ? <><Check size={17} /> 已加入</> : '加入购物车'}
        </button>
      </div>
    </div>
  )
}
