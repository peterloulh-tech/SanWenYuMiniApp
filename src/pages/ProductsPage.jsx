import { ArrowRight, SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { categories, products } from '../data/mockData'

export default function ProductsPage() {
  const [activeCategory, setActiveCategory] = useState('全部')
  const visibleProducts = activeCategory === '全部' ? products : products.filter((product) => product.category === activeCategory)

  return (
    <div className="page products-page">
      <header className="page-intro">
        <span className="demo-pill">商品与库存为演示数据</span>
        <h1>今天想吃哪一种？</h1>
        <p>从家庭小份到节庆礼盒，均由企业冷链直发演示。</p>
      </header>

      <div className="category-tabs" role="group" aria-label="商品分类">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            className={activeCategory === category ? 'is-active' : ''}
            aria-pressed={activeCategory === category}
            onClick={() => setActiveCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="filter-summary"><SlidersHorizontal size={15} /> 共 {visibleProducts.length} 件演示商品</div>
      <div className="product-list">
        {visibleProducts.map((product) => (
          <Link className="product-row" to={`/products/${product.id}`} key={product.id}>
            <div className={`product-art product-art--${product.tone}`} aria-hidden="true" />
            <div>
              <small>{product.category}</small>
              <h2>{product.name}</h2>
              <p>{product.description}</p>
              <strong>¥{product.price} <em>起 · 演示价</em></strong>
              <span className="product-row-meta">{product.specs.length} 种规格 · 库存为演示数据</span>
            </div>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        ))}
      </div>
    </div>
  )
}
