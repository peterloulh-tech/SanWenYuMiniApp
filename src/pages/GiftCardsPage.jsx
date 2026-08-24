import { ArrowRight, BadgeAlert, Check, CircleDollarSign, Gift, Send } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import GiftCardArtwork from '../components/GiftCardArtwork'
import { giftCardOptions } from '../data/mockData'
import { MAX_SAFE_GIFT_CARD_AMOUNT } from '../domain/giftCard'
import { useDemo } from '../store/DemoContext'

const statusText = {
  unredeemed: '未兑入',
  redeemed: '已兑入余额',
  transfer_pending: '转赠中',
  return_pending: '退卡审核中',
  returned: '已退卡/失效',
}

const cardFilters = [
  { id: 'unredeemed', label: '未兑入', statuses: ['unredeemed'] },
  { id: 'redeemed', label: '已兑入', statuses: ['redeemed'] },
  { id: 'transfer', label: '转赠', statuses: ['transfer_pending'] },
  { id: 'return', label: '退卡', statuses: ['return_pending', 'returned'] },
]

export default function GiftCardsPage() {
  const { giftCards, notice, purchaseGiftCard } = useDemo()
  const [customAmount, setCustomAmount] = useState('')
  const [customError, setCustomError] = useState('')
  const [activeFilter, setActiveFilter] = useState('unredeemed')
  const [purchaseSuccess, setPurchaseSuccess] = useState(null)
  const ownedSectionRef = useRef(null)
  const closeSuccessRef = useRef(null)

  const activeFilterConfig = cardFilters.find((filter) => filter.id === activeFilter)
  const filteredCards = useMemo(() => giftCards.filter(
    (card) => activeFilterConfig.statuses.includes(card.status),
  ), [activeFilterConfig.statuses, giftCards])

  useEffect(() => {
    if (!purchaseSuccess) return undefined
    closeSuccessRef.current?.focus()
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setPurchaseSuccess(null)
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [purchaseSuccess])

  const completePurchase = (amount, label) => {
    const purchased = purchaseGiftCard(amount, label)
    setActiveFilter('unredeemed')
    setPurchaseSuccess(purchased)
    return purchased
  }

  const purchaseCustomGiftCard = () => {
    const amount = Number(customAmount)
    if (!Number.isInteger(amount) || amount <= 0) {
      setCustomError('请输入大于 0 的整数金额')
      return
    }
    if (!Number.isSafeInteger(amount) || amount > MAX_SAFE_GIFT_CARD_AMOUNT) {
      setCustomError('金额超出演示安全范围')
      return
    }
    completePurchase(amount, '自定义礼品卡')
    setCustomAmount('')
    setCustomError('')
  }

  return (
    <div className="page gift-cards-page">
      <header className="gift-hero">
        <div>
          <span className="demo-pill">礼品卡与金额为演示数据</span>
          <h1>把一顿好味道，留给对方选择。</h1>
          <p>不记名礼品卡 · 固定档位或自定义整数金额 · 只能现金单独购买</p>
        </div>
        <Gift size={52} strokeWidth={1.2} aria-hidden="true" />
      </header>

      {notice && <div className="notice-bar" role="status">{notice}</div>}

      <section className="gift-section">
        <div className="section-heading">
          <div>
            <h2>选择礼品卡</h2>
            <p>购买不进入商品购物车，不可用余额</p>
          </div>
        </div>
        <div className="plan-grid">
          {giftCardOptions.map((option) => (
            <article className="gift-plan" key={option.id}>
              <div>
                <small>{option.label}</small>
                <strong>¥{option.amount}</strong>
                <p>单张不记名礼品卡</p>
              </div>
              <button type="button" onClick={() => completePurchase(option.amount, option.label)}>演示现金购买</button>
            </article>
          ))}
          <article className="gift-plan gift-plan--custom">
            <div>
              <small>自定义礼品卡</small>
              <strong>自定义整数</strong>
              <p>请输入大于 0 的整数金额</p>
            </div>
            <label htmlFor="custom-gift-card-amount">自定义金额（元）</label>
            <input
              id="custom-gift-card-amount"
              inputMode="numeric"
              max={MAX_SAFE_GIFT_CARD_AMOUNT}
              min="1"
              step="1"
              type="number"
              value={customAmount}
              onChange={(event) => setCustomAmount(event.target.value)}
            />
            {customError && <p className="field-error" role="alert">{customError}</p>}
            <button type="button" onClick={purchaseCustomGiftCard}>演示现金购买自定义卡</button>
          </article>
        </div>
      </section>

      <section className="gift-section gift-section--owned" ref={ownedSectionRef}>
        <div className="section-heading">
          <div>
            <h2>我的礼品卡</h2>
            <p>状态与关联账户均为演示数据</p>
          </div>
        </div>
        <div className="owned-card-filters" aria-label="礼品卡状态筛选">
          {cardFilters.map((filter) => {
            const count = giftCards.filter((card) => filter.statuses.includes(card.status)).length
            return (
              <button
                aria-label={`${filter.label} ${count} 张`}
                aria-pressed={activeFilter === filter.id}
                className={activeFilter === filter.id ? 'is-active' : ''}
                key={filter.id}
                type="button"
                onClick={() => setActiveFilter(filter.id)}
              >
                <span>{filter.label}</span><b>{count}</b>
              </button>
            )
          })}
        </div>
        <div className="owned-cards">
          {filteredCards.map((card) => (
            <Link
              aria-label={`${statusText[card.status]}礼品卡，金额 ¥${card.amount}，卡号 ${card.id}，查看详情`}
              className={`owned-card owned-card--${card.status}`}
              to={`/gift-cards/${card.id}`}
              key={card.id}
            >
              <GiftCardArtwork className="owned-card-artwork" />
              <div className="owned-card-value">
                <strong>¥{card.amount}</strong>
              </div>
              <small className="owned-card-id">{card.id}</small>
              <ArrowRight className="owned-card-arrow" size={18} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>

      <section className="gift-rules">
        <h2>使用前，请先看清</h2>
        <div><CircleDollarSign size={20} /><p><strong>一次性全额兑入</strong><span>兑入后只成为商城余额，不能恢复为礼品卡。</span></p></div>
        <div><Send size={20} /><p><strong>转赠与兑入互斥</strong><span>转赠中不能兑入，领取后再由持卡人决定。</span></p></div>
        <div><BadgeAlert size={20} /><p><strong>仅未兑入可退卡</strong><span>当前演示统一按卡面值 90% 预计退款；人工只审核资格。</span></p></div>
      </section>

      {purchaseSuccess && (
        <div className="success-dialog-backdrop" role="presentation">
          <section
            aria-labelledby="gift-purchase-success-title"
            aria-modal="true"
            className="success-dialog"
            role="dialog"
          >
            <span className="success-dialog-icon" aria-hidden="true"><Check /></span>
            <h2 id="gift-purchase-success-title">购买成功</h2>
            <p className="success-dialog-amount">礼品卡金额 <strong>¥{purchaseSuccess.amount}</strong></p>
            <p>鲜味已备好，开始您的海鲜大餐吧。</p>
            <div>
              <button ref={closeSuccessRef} type="button" onClick={() => setPurchaseSuccess(null)}>继续选购</button>
              <button
                className="button button--primary"
                type="button"
                onClick={() => {
                  setPurchaseSuccess(null)
                  ownedSectionRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
                }}
              >查看我的礼品卡</button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
