import { ArrowLeft, MapPin, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import ProductThumbnail from '../components/ProductThumbnail'
import { splitPayment } from '../domain/payment'
import { useDemo } from '../store/DemoContext'

export default function CheckoutPage() {
  const { balance, cart, cartTotal, completeDemoOrder } = useDemo()
  const [paymentChoice, setPaymentChoice] = useState(balance >= cartTotal ? 'balance' : 'balance-wechat')
  const navigate = useNavigate()
  if (cart.length === 0) return <Navigate to="/cart" replace />

  const options = [
    { id: 'balance', label: '仅余额支付', note: `可用演示余额 ¥${balance}`, method: 'balance', useBalance: true, disabled: balance < cartTotal },
    { id: 'balance-wechat', label: '余额 + 微信补差', note: '先用余额，差额走微信演示', method: 'wechat', useBalance: true },
    { id: 'balance-alipay', label: '余额 + 支付宝补差', note: '先用余额，差额走支付宝演示', method: 'alipay', useBalance: true },
    { id: 'wechat', label: '全额微信支付', note: '不使用商城余额', method: 'wechat', useBalance: false },
    { id: 'alipay', label: '全额支付宝支付', note: '不使用商城余额', method: 'alipay', useBalance: false },
  ]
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
          <strong>林先生 138 **** 2026</strong>
          <p>上海市浦东新区海岸路 88 号（演示地址）</p>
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
            <strong className="checkout-product-price">¥{item.price * item.quantity}</strong>
          </div>
        ))}
      </section>
      <section className="order-breakdown">
        <div><span>商品金额</span><strong>¥{cartTotal}</strong></div>
        <div><span>配送说明</span><strong>免运费（演示）</strong></div>
        <div className="order-total"><span>演示订单合计</span><strong data-testid="order-total">¥{cartTotal}</strong></div>
      </section>
      <section className="payment-panel">
        <div className="payment-heading">
          <h2>选择演示支付方式</h2>
          <span>不产生真实扣款</span>
        </div>
        <div className="payment-options">
          {options.map((option) => (
            <label className={paymentChoice === option.id ? 'payment-option is-selected' : 'payment-option'} key={option.id}>
              <input type="radio" name="payment" value={option.id} checked={paymentChoice === option.id} disabled={option.disabled} onChange={() => setPaymentChoice(option.id)} />
              <span><strong>{option.label}</strong><small>{option.disabled ? '演示余额不足' : option.note}</small></span>
            </label>
          ))}
        </div>
        <div className="payment-split">
          <span>演示余额支付 <strong>¥{payment.balance}</strong></span>
          <span>外部渠道演示 <strong>¥{payment.external}</strong></span>
        </div>
      </section>
      <div className="safety-note"><ShieldCheck size={17} /> 不连接真实支付、账户或物流系统</div>
      <button className="button button--primary button--wide checkout-submit" type="button" onClick={submitOrder}>提交演示支付 · ¥{cartTotal}</button>
    </div>
  )
}
