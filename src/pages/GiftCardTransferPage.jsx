import { ArrowLeft, ArrowRight, CircleAlert, Send } from 'lucide-react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import GiftCardDisplay from '../components/GiftCardDisplay'
import { demoTransferAccounts } from '../data/mockData'
import { useDemo } from '../store/DemoContext'

export default function GiftCardTransferPage() {
  const { cardId } = useParams()
  const navigate = useNavigate()
  const { giftCards, transferGiftCard } = useDemo()
  const card = giftCards.find((item) => item.id === cardId)

  if (!card) return <Navigate to="/gift-cards" replace />
  if (card.status === 'transfer_pending') return <Navigate to={`/gift-cards/${card.id}/share`} replace />
  if (card.status !== 'unredeemed') return <Navigate to={`/gift-cards/${card.id}`} replace />

  const submitTransfer = () => {
    transferGiftCard(card.id)
    navigate(`/gift-cards/${card.id}/share`)
  }

  return (
    <div className="page gift-transfer-page">
      <Link className="back-link" to={`/gift-cards/${card.id}`}><ArrowLeft size={17} /> 返回礼品卡详情</Link>
      <header className="transfer-page-heading">
        <span className="demo-pill">平台内转赠演示</span>
        <h1>确认转赠礼品卡</h1>
        <p>本次只演示发起、分享结果与领取状态，不生成真实链接或身份凭证。</p>
      </header>
      <GiftCardDisplay card={card} />

      <section className="transfer-panel">
        <div className="transfer-account-flow" aria-label="演示转赠双方">
          <div><span>发起方</span><strong>{demoTransferAccounts.sender}</strong></div>
          <ArrowRight aria-hidden="true" size={20} />
          <div><span>收礼方</span><strong>{demoTransferAccounts.recipient}</strong></div>
        </div>
        <ul className="transfer-boundaries">
          <li>发起后礼品卡进入待领取状态。</li>
          <li>待领取期间不能兑入、退卡或再次转赠。</li>
          <li>收礼人领取后，礼品卡仍为未兑入状态。</li>
        </ul>
        <div className="transfer-safety-note"><CircleAlert size={18} />不填写姓名、手机号、卡密或真实账号。</div>
        <button className="button button--primary button--wide" type="button" onClick={submitTransfer}>
          <Send size={18} /> 确认发起转赠
        </button>
      </section>
    </div>
  )
}
