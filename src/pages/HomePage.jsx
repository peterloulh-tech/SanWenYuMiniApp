import { ArrowRight, Building2, Snowflake, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { products } from '../data/mockData'

export default function HomePage() {
  return (
    <div className="page home-page">
      <section className="hero">
        <div className="hero-photo" aria-hidden="true" />
        <div className="hero-copy">
          <h1><span>今晚，</span><span>吃一份真正</span><span>新鲜的三文鱼。</span></h1>
          <Link className="button button--primary" to="/products">开始选购</Link>
        </div>
      </section>

      <div className="trust-strip" aria-label="服务说明">
        <span><Building2 aria-hidden="true" /> 企业直营</span>
        <span><Snowflake aria-hidden="true" /> 全程冷链</span>
        <span><Truck aria-hidden="true" /> 模拟物流</span>
      </div>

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
        <span className="gift-card-visual" aria-hidden="true" />
        <ArrowRight className="gift-entry-arrow" aria-hidden="true" />
      </Link>

      <p className="legal-note">本应用仅为可点击前端静态演示，不产生真实交易、支付、余额或物流。</p>
    </div>
  )
}
