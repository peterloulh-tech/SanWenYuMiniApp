import { ArrowLeft, Check, Minus, Plus, Snowflake, Truck } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { products } from '../data/mockData'
import { useDemo } from '../store/DemoContext'

export default function ProductDetailPage() {
  const { productId } = useParams()
  const product = products.find((item) => item.id === productId)
  const [selectedSpecId, setSelectedSpecId] = useState(product?.specs[0]?.id ?? '')
  const [quantity, setQuantity] = useState(1)
  const [addedMessage, setAddedMessage] = useState('')
  const { addToCart, cart } = useDemo()

  if (!product) return <Navigate to="/products" replace />

  const selectedSpec = product.specs.find((spec) => spec.id === selectedSpecId) ?? product.specs[0]
  const cartItemId = `${product.id}:${selectedSpec.id}`
  const cartQuantity = cart.find((item) => item.id === cartItemId)?.quantity ?? 0
  const remainingStock = Math.max(0, selectedSpec.stock - cartQuantity)
  const selectedQuantity = Math.min(quantity, remainingStock)
  const itemSubtotal = selectedSpec.price * selectedQuantity
  const canAdd = selectedQuantity > 0

  const handleAdd = () => {
    if (!canAdd) return
    const cartProduct = {
      ...product,
      id: cartItemId,
      productId: product.id,
      price: selectedSpec.price,
      unit: selectedSpec.label,
      stock: selectedSpec.stock,
      selectedSpecId: selectedSpec.id,
      specLabel: selectedSpec.label,
    }
    addToCart(cartProduct, selectedQuantity)
    setAddedMessage(`已加入购物车：${product.name} · ${selectedSpec.label} × ${selectedQuantity}，演示小计 ¥${itemSubtotal}`)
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
          <strong>¥{selectedSpec.price}</strong>
        </div>
        <p>{product.description}</p>
        <div className="detail-facts">
          <span><Snowflake size={17} /> {product.storageLabel}</span>
          <span><Truck size={17} /> {product.deliveryLabel}</span>
        </div>
        <fieldset className="spec-picker">
          <legend>选择商品规格</legend>
          <div>
            {product.specs.map((spec) => (
              <button
                key={spec.id}
                type="button"
                className={selectedSpec.id === spec.id ? 'is-active' : ''}
                aria-label={`${spec.label}，演示价 ¥${spec.price}，演示库存 ${spec.stock} 份`}
                aria-pressed={selectedSpec.id === spec.id}
                onClick={() => {
                  setSelectedSpecId(spec.id)
                  setQuantity(1)
                  setAddedMessage('')
                }}
              >
                <strong>{spec.label}</strong>
                <span>¥{spec.price}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <div className="inventory-row">
          <span>演示库存</span>
          <strong>{selectedSpec.stock > 0 ? `现货 ${selectedSpec.stock} 份（演示库存）` : '暂无现货（演示库存）'}</strong>
        </div>
        <div className="quantity-row">
          <span>购买数量</span>
          <div>
            <button type="button" aria-label="减少数量" disabled={selectedQuantity <= 1} onClick={() => setQuantity(Math.max(1, selectedQuantity - 1))}><Minus size={16} /></button>
            <b>{selectedQuantity}</b>
            <button type="button" aria-label="增加数量" disabled={selectedQuantity >= remainingStock} onClick={() => setQuantity(Math.min(remainingStock, selectedQuantity + 1))}><Plus size={16} /></button>
          </div>
        </div>
        {addedMessage && <p className="cart-feedback" role="status"><Check size={16} aria-hidden="true" /> {addedMessage}</p>}
      </section>
      <div className="sticky-actions">
        <Link className="cart-shortcut" to="/cart">查看购物车</Link>
        <button
          className="button button--primary"
          type="button"
          aria-label={canAdd ? `加入购物车，${selectedSpec.label} × ${selectedQuantity}，演示小计 ¥${itemSubtotal}` : `加入购物车，${selectedSpec.label}，无可用演示库存`}
          disabled={!canAdd}
          onClick={handleAdd}
        >
          {canAdd ? `加入购物车 · ¥${itemSubtotal}` : '暂时售罄（演示）'}
        </button>
      </div>
    </div>
  )
}
