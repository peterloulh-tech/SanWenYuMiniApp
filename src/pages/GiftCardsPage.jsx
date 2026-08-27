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

const paymentChannels = [
  { id: 'wechat', label: '微信' },
  { id: 'alipay', label: '支付宝' },
]

const emptyStateText = {
  unredeemed: '暂无未兑入礼品卡',
  redeemed: '暂无已兑入礼品卡',
  transfer: '暂无转赠中的礼品卡',
  return: '暂无退卡记录',
}

function validateCustomAmount(value) {
  const amount = Number(value)
  if (!Number.isInteger(amount) || amount <= 0) return '请输入大于 0 的整数金额'
  if (!Number.isSafeInteger(amount) || amount > MAX_SAFE_GIFT_CARD_AMOUNT) return '金额超出演示安全范围'
  return ''
}

function longAmountClass(amount) {
  return String(amount).length > 7 ? ' is-long-amount' : ''
}

export default function GiftCardsPage() {
  const { giftCards, notice, purchaseGiftCard } = useDemo()
  const [selectionMode, setSelectionMode] = useState('fixed')
  const [selectedAmount, setSelectedAmount] = useState(500)
  const [customAmount, setCustomAmount] = useState('')
  const [customError, setCustomError] = useState('')
  const [paymentChannel, setPaymentChannel] = useState('wechat')
  const [activeFilter, setActiveFilter] = useState('unredeemed')
  const [purchaseSuccess, setPurchaseSuccess] = useState(null)
  const pageContentRef = useRef(null)
  const purchaseSectionRef = useRef(null)
  const ownedSectionRef = useRef(null)
  const purchaseDialogRef = useRef(null)
  const purchaseTriggerRef = useRef(null)
  const focusDestinationRef = useRef('trigger')
  const closeSuccessRef = useRef(null)

  const activeFilterConfig = cardFilters.find((filter) => filter.id === activeFilter)
  const filteredCards = useMemo(() => giftCards.filter(
    (card) => activeFilterConfig.statuses.includes(card.status),
  ), [activeFilterConfig.statuses, giftCards])
  const customNumber = Number(customAmount)
  const hasValidCustomAmount = customAmount !== ''
    && Number.isInteger(customNumber)
    && customNumber > 0
    && Number.isSafeInteger(customNumber)
    && customNumber <= MAX_SAFE_GIFT_CARD_AMOUNT
  const purchaseAmount = selectionMode === 'custom'
    ? (hasValidCustomAmount ? customNumber : null)
    : selectedAmount
  const channelLabel = paymentChannels.find((channel) => channel.id === paymentChannel).label

  useEffect(() => {
    if (!purchaseSuccess) return undefined
    const pageContent = pageContentRef.current
    if (pageContent) {
      pageContent.inert = true
      pageContent.setAttribute('aria-hidden', 'true')
    }
    closeSuccessRef.current?.focus()
    const keepFocusInDialog = (event) => {
      if (event.key === 'Escape') {
        focusDestinationRef.current = 'trigger'
        setPurchaseSuccess(null)
        return
      }
      if (event.key !== 'Tab') return

      const dialogButtons = [...(purchaseDialogRef.current?.querySelectorAll('button') || [])]
      const firstButton = dialogButtons[0]
      const lastButton = dialogButtons.at(-1)
      if (event.shiftKey && document.activeElement === firstButton) {
        event.preventDefault()
        lastButton?.focus()
      } else if (!event.shiftKey && document.activeElement === lastButton) {
        event.preventDefault()
        firstButton?.focus()
      }
    }
    document.addEventListener('keydown', keepFocusInDialog)
    return () => {
      document.removeEventListener('keydown', keepFocusInDialog)
      if (pageContent) {
        pageContent.inert = false
        pageContent.removeAttribute('aria-hidden')
      }
      if (focusDestinationRef.current === 'wallet') {
        ownedSectionRef.current?.focus({ preventScroll: true })
        ownedSectionRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
      } else {
        purchaseTriggerRef.current?.focus()
      }
      focusDestinationRef.current = 'trigger'
    }
  }, [purchaseSuccess])

  const closePurchaseDialog = (focusDestination = 'trigger') => {
    focusDestinationRef.current = focusDestination
    setPurchaseSuccess(null)
  }

  const completePurchase = (amount, label) => {
    const purchased = purchaseGiftCard(amount, label, paymentChannel)
    setActiveFilter('unredeemed')
    setPurchaseSuccess(purchased)
    return purchased
  }

  const purchaseSelectedGiftCard = () => {
    purchaseTriggerRef.current = document.activeElement
    if (selectionMode === 'custom') {
      const validationError = validateCustomAmount(customAmount)
      if (validationError) {
        setCustomError(validationError)
        return
      }
      completePurchase(customNumber, '自定义礼品卡')
      setCustomAmount('')
      setCustomError('')
      return
    }

    const selectedOption = giftCardOptions.find((option) => option.amount === selectedAmount)
    completePurchase(selectedAmount, selectedOption.label)
  }

  return (
    <div className="page gift-cards-page">
      <div className="gift-page-body" ref={pageContentRef}>
      <header className="gift-hero">
        <div>
          <span className="demo-pill">礼品卡与金额为演示数据</span>
          <h1>把一顿好味道，留给对方选择。</h1>
          <p>不记名礼品卡 · 固定档位或自定义整数金额 · 只能现金单独购买</p>
        </div>
        <Gift size={52} strokeWidth={1.2} aria-hidden="true" />
      </header>

      {notice && <div className="notice-bar" role="status">{notice}</div>}

      <section className="gift-section" ref={purchaseSectionRef}>
        <div className="section-heading">
          <div>
            <h2>选择礼品卡</h2>
            <p>购买不进入商品购物车，不可用余额</p>
          </div>
        </div>
        <div className="gift-purchase-panel">
          <div className="gift-amount-grid" aria-label="固定礼品卡面值">
            {giftCardOptions.map((option) => (
              <button
                aria-label={`选择 ¥${option.amount}`}
                aria-pressed={selectionMode === 'fixed' && selectedAmount === option.amount}
                className={selectionMode === 'fixed' && selectedAmount === option.amount ? 'is-active' : ''}
                key={option.id}
                type="button"
                onClick={() => {
                  setSelectionMode('fixed')
                  setSelectedAmount(option.amount)
                  setCustomAmount('')
                  setCustomError('')
                }}
              >
                <small>{option.label}</small>
                <strong>¥{option.amount}</strong>
              </button>
            ))}
          </div>

          <div className={`gift-custom-amount${selectionMode === 'custom' ? ' is-active' : ''}`}>
            <label htmlFor="custom-gift-card-amount">自定义金额（元）</label>
            <p>支持大于 0 的安全正整数金额</p>
            <input
              aria-invalid={customError ? 'true' : 'false'}
              aria-describedby={customError ? 'custom-gift-card-error' : undefined}
              id="custom-gift-card-amount"
              inputMode="numeric"
              max={MAX_SAFE_GIFT_CARD_AMOUNT}
              min="1"
              step="1"
              type="number"
              value={customAmount}
              onChange={(event) => {
                setSelectionMode('custom')
                setCustomAmount(event.target.value)
                setCustomError('')
              }}
            />
            {customError && <p className="field-error" id="custom-gift-card-error" role="alert">{customError}</p>}
          </div>

          <div className="gift-purchase-summary">
            <p className="gift-selected-amount">
              {purchaseAmount ? `已选：¥${purchaseAmount} · 单张礼品卡` : '请输入有效的正整数金额'}
            </p>
            <fieldset className="gift-payment-channels">
              <legend>演示支付渠道</legend>
              <div>
                {paymentChannels.map((channel) => (
                  <label className={paymentChannel === channel.id ? 'is-active' : ''} key={channel.id}>
                    <input
                      checked={paymentChannel === channel.id}
                      name="gift-card-payment-channel"
                      type="radio"
                      value={channel.id}
                      onChange={() => setPaymentChannel(channel.id)}
                    />
                    <span>{channel.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <ul className="gift-purchase-boundaries">
              <li>购买不进入商品购物车</li>
              <li>不可使用余额、其他礼品卡、积分或优惠券</li>
            </ul>
            <button className="button button--primary gift-purchase-button" type="button" onClick={purchaseSelectedGiftCard}>
              {`演示${channelLabel}购买${purchaseAmount ? ` ¥${purchaseAmount}` : ''}`}
            </button>
          </div>
        </div>
      </section>

      <section className="gift-section gift-section--owned" ref={ownedSectionRef} tabIndex="-1">
        <div className="section-heading">
          <div>
            <h2>我的礼品卡</h2>
            <p>状态与关联账户均为演示数据</p>
          </div>
          <Link to="/gift-card-transfers">查看转赠记录 <ArrowRight size={15} /></Link>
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
          {filteredCards.length ? filteredCards.map((card) => (
            <Link
              aria-label={`${statusText[card.status]}礼品卡，金额 ¥${card.amount}，卡号 ${card.id}，查看详情`}
              className={`owned-card owned-card--${card.status}`}
              to={`/gift-cards/${card.id}`}
              key={card.id}
            >
              <GiftCardArtwork className="owned-card-artwork" />
              <div className="owned-card-value">
                <strong className={longAmountClass(card.amount).trim()}>¥{card.amount}</strong>
              </div>
              <small className="owned-card-id">{card.id}</small>
              <ArrowRight className="owned-card-arrow" size={18} aria-hidden="true" />
            </Link>
          )) : (
            <div className="owned-cards-empty">
              <Gift size={24} aria-hidden="true" />
              <strong>{emptyStateText[activeFilter]}</strong>
              <p>当前筛选没有对应的本地演示卡片。</p>
              <button
                type="button"
                onClick={() => purchaseSectionRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })}
              >返回选择礼品卡</button>
            </div>
          )}
        </div>
      </section>

      <section className="gift-rules">
        <h2>使用前，请先看清</h2>
        <div><CircleDollarSign size={20} /><p><strong>一次性全额兑入</strong><span>兑入后只成为商城余额，不能恢复为礼品卡。</span></p></div>
        <div><Send size={20} /><p><strong>转赠与兑入互斥</strong><span>转赠中不能兑入，领取后再由持卡人决定。</span></p></div>
        <div><BadgeAlert size={20} /><p><strong>仅未兑入可退卡</strong><span>当前演示统一按卡面值 90% 预计退款；人工只审核资格。</span></p></div>
      </section>
      </div>

      {purchaseSuccess && (
        <div className="success-dialog-backdrop" role="presentation">
          <section
            aria-labelledby="gift-purchase-success-title"
            aria-modal="true"
            className="success-dialog"
            ref={purchaseDialogRef}
            role="dialog"
          >
            <span className="success-dialog-icon" aria-hidden="true"><Check /></span>
            <h2 id="gift-purchase-success-title">购买成功（演示）</h2>
            <p className="success-dialog-amount">礼品卡金额 <strong className={longAmountClass(purchaseSuccess.amount).trim()}>¥{purchaseSuccess.amount}</strong></p>
            <p>已通过{paymentChannels.find((channel) => channel.id === purchaseSuccess.paymentChannel)?.label}演示支付生成 1 张礼品卡</p>
            <p className="success-dialog-card-id">卡号：{purchaseSuccess.id}</p>
            <p>鲜味已备好，把选择留给收礼的人。</p>
            <div>
              <button ref={closeSuccessRef} type="button" onClick={() => closePurchaseDialog()}>继续选购</button>
              <button
                className="button button--primary"
                type="button"
                onClick={() => closePurchaseDialog('wallet')}
              >查看我的礼品卡</button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
