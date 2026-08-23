import { ArrowRight, BadgeCheck, Gift, Snowflake } from 'lucide-react'
import { Link } from 'react-router-dom'
import { products } from '../data/mockData'

export default function HomePage() {
  return (
    <div className="page home-page">
      <section className="hero">
        <div className="hero-copy">
          <p>从冷海到餐桌，企业直营</p>
          <h1>今晚，吃一份真正新鲜的三文鱼。</h1>
          <div className="hero-actions">
            <Link className="button button--primary" to="/products">
              开始选购 <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link className="text-link" to="/gift-cards">送一份礼品卡</Link>
          </div>
        </div>
        <div className="hero-visual" aria-label="三文鱼产品抽象展示">
          <span className="salmon-cut salmon-cut--one" />
          <span className="salmon-cut salmon-cut--two" />
          <span className="cold-stamp"><Snowflake size={15} /> 冷链演示</span>
        </div>
      </section>

      <div className="trust-strip" aria-label="服务说明">
        <span><BadgeCheck size={16} /> 企业直营</span>
        <span><Snowflake size={16} /> 冷链到家</span>
        <span>物流为演示数据</span>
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
              <div className={`product-art product-art--${product.tone}`}>
                <span>{product.category}</span>
              </div>
              <h3>{product.name}</h3>
              <p>{product.unit}</p>
              <strong>¥{product.price} <small>演示价</small></strong>
            </Link>
          ))}
        </div>
      </section>

      <section className="gift-entry">
        <div className="gift-symbol"><Gift size={26} /></div>
        <div>
          <h2>一张卡，也是一份选择</h2>
          <p>不记名 · 固定档位或自定义整数金额 · 仅现金单独购买</p>
        </div>
        <Link aria-label="进入礼品卡中心" to="/gift-cards"><ArrowRight size={20} /></Link>
      </section>

      <p className="legal-note">本应用仅为可点击前端静态演示，不产生真实交易、支付、余额或物流。</p>
    </div>
  )
}
