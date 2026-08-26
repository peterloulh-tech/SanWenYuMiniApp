import { ArrowLeft, MapPin, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import ProductThumbnail from '../components/ProductThumbnail'
import { demoAddress } from '../data/mockData'
import { getAvailablePaymentOptions, splitPayment } from '../domain/payment'
import { useDemo } from '../store/DemoContext'

const paymentOptionCopy = {
  balance: { label: '全额余额支付', note: '仅使用商城演示余额' },
  'balance-wechat': { label: '余额 + 微信补差', note: '先用余额，差额走微信演示' },
  'balance-alipay': { label: '余额 + 支付宝补差', note: '先用余额，差额走支付宝演示' },
  wechat: { label: '全额微信支付', note: '不使用商城余额' },
  alipay: { label: '全额支付宝支付', note: '不使用商城余额' },
}

export default function CheckoutPage() {
  const { balance, cart, cartTotal, completeDemoOrder } = useDemo()
  const availableOptions = getAvailablePaymentOptions(cartTotal, balance)
  const options = availableOptions.map((option) => ({ ...option, ...paymentOptionCopy[option.id] }))
  const [paymentChoice, setPaymentChoice] = useState(options[0]?.id)
  const formattedTotal = cartTotal.toFixed(2)
  const navigate = useNavigate()
  if (cart.length === 0) return <Navigate to="/cart" replace />

  const selected = options.find((option) => option.id === paymentChoice)
  const payment = splitPayment(cartTotal, balance, selected.method, selected.useBalance)

  const submitOrder = () => {
    const order = completeDemoOrder(selected)
    navigate('/payment-result', { state: { order } })
  }

  return (
    <div className="page checkout-page">
      <Link className="back-link" to="/cart"><ArrowLeft size={17} /> 返回购物车</Link>
      <header className="page-intro page-intro--compact">
        <span className="demo-pill">订单与物流为演示数据</span>
        <h1>确认订单</h1>
      </header>
      <section className="address-panel">
        <MapPin size={21} />
        <div>
          <strong>{demoAddress.recipient} {demoAddress.phone}</strong>
          <p>{demoAddress.detail}</p>
        </div>
      </section>
      <section className="checkout-products">
        <h2>企业直营商品</h2>
        {cart.map((item) => (
          <div className="checkout-product-line" key={item.id}>
            <ProductThumbnail className="checkout-product-thumb" product={item} />
            <div className="checkout-product-copy">
              <strong>{item.name}</strong>
              <span>{item.unit} × {item.quantity}</span>
            </div>
            <strong className="checkout-product-price">¥{(item.price * item.quantity).toFixed(2)}</strong>
          </div>
        ))}
      </section>
      <section className="order-breakdown" aria-labelledby="order-breakdown-title">
        <h2 id="order-breakdown-title">金额汇总</h2>
        <div><span>商品金额</span><strong>¥{formattedTotal}</strong></div>
        <div><span>运费（演示）</span><strong>¥0.00</strong></div>
        <div className="order-total"><span>演示订单合计</span><strong data-testid="order-total">¥{formattedTotal}</strong></div>
      </section>
      <section className="payment-panel">
        <div className="payment-heading">
          <h2>选择演示支付方式</h2>
          <span>不产生真实扣款</span>
        </div>
        <div className="payment-context">
          <span>可用演示余额 <strong>¥{balance.toFixed(2)}</strong></span>
          <span>礼品卡不能直接支付商品</span>
        </div>
        <div className="payment-options">
          {options.map((option) => (
            <label className={paymentChoice === option.id ? 'payment-option is-selected' : 'payment-option'} key={option.id}>
              <input type="radio" name="payment" value={option.id} checked={paymentChoice === option.id} onChange={() => setPaymentChoice(option.id)} />
              <span><strong>{option.label}</strong><small>{option.note}</small></span>
            </label>
          ))}
        </div>
        <section className="payment-split" aria-labelledby="payment-split-title">
          <h3 id="payment-split-title">本次金额拆分</h3>
          <div><span>演示余额</span><strong>¥{payment.balance.toFixed(2)}</strong></div>
          <div><span>外部渠道演示</span><strong>¥{payment.external.toFixed(2)}</strong></div>
          <div className="payment-split-total"><span>合计</span><strong>¥{formattedTotal}</strong></div>
        </section>
      </section>
      <div className="safety-note"><ShieldCheck size={17} /> 不连接真实支付、账户或物流系统</div>
      <button className="button button--primary button--wide checkout-submit" type="button" onClick={submitOrder}>提交演示支付 · ¥{formattedTotal}</button>
    </div>
  )
}
