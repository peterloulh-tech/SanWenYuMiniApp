import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import homeReference from '../../projectFiles/ui-reference/01-selected-home-gift-card.png'
import GiftCardArtwork from '../components/GiftCardArtwork'
import { products } from '../data/mockData'

export default function HomePage() {
  return (
    <div className="page home-page">
      <section className="home-showcase" aria-label="首页主视觉">
        <img
          className="home-showcase-image"
          src={homeReference}
          alt=""
          aria-hidden="true"
          decoding="async"
          fetchPriority="high"
          draggable="false"
        />
        <h1 className="sr-only">今晚，吃一份真正新鲜的三文鱼。</h1>
        <Link className="home-showcase-cta" to="/products">
          <span className="sr-only">开始选购</span>
        </Link>
        <ul className="sr-only" aria-label="服务说明">
          <li>企业直营</li>
          <li>全程冷链</li>
          <li>模拟物流</li>
        </ul>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <h2>本周鲜选</h2>
            <p>价格与库存均为演示数据</p>
          </div>
          <Link to="/products">查看全部 <ArrowRight size={15} /></Link>
        </div>
        <div className="product-rail">
          {products.map((product) => (
            <Link className="product-tile" to={`/products/${product.id}`} key={product.id}>
              <div className={`product-art product-art--${product.tone}`} aria-hidden="true" />
              <h3>{product.name}</h3>
              <span className="demo-price-label">演示价</span>
              <strong>¥{product.price}<small> / {product.unit}</small></strong>
            </Link>
          ))}
        </div>
      </section>

      <Link className="gift-entry" aria-label="进入不记名礼品卡中心" to="/gift-cards">
        <div className="gift-entry-copy">
          <h2>不记名礼品卡</h2>
          <p>200、500、1000、2000、3000、5000 元</p>
          <strong>支持自定义正整数金额</strong>
        </div>
        <GiftCardArtwork className="gift-entry-artwork" />
        <ArrowRight className="gift-entry-arrow" aria-hidden="true" />
      </Link>

      <p className="legal-note">本应用仅为可点击前端静态演示，不产生真实交易、支付、余额或物流。</p>
    </div>
  )
}
