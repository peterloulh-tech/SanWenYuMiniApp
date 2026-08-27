import { ArrowLeft, Check, CircleAlert, UserRound } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import GiftCardDisplay from '../components/GiftCardDisplay'
import { demoTransferAccounts } from '../data/mockData'
import { useDemo } from '../store/DemoContext'

export default function GiftCardClaimPage() {
  const { cardId } = useParams()
  const { claimGiftCard, giftCards, giftCardTransfers } = useDemo()
  const card = giftCards.find((item) => item.id === cardId)
  const transfer = giftCardTransfers.find((item) => item.cardId === cardId && item.result === 'pending')
    || giftCardTransfers.find((item) => item.cardId === cardId)

  if (!card || !transfer) return <Navigate to="/gift-cards" replace />
  if (transfer.result === 'revoked') return <Navigate to={`/gift-cards/${card.id}/share`} replace />

  const isClaimed = transfer.result === 'claimed'

  return (
    <div className="page gift-transfer-page gift-claim-page">
      <Link className="back-link" to={`/gift-cards/${card.id}/share`}><ArrowLeft size={17} /> 返回分享结果</Link>
      <header className="transfer-page-heading">
        <span className="demo-pill">演示收礼人视角</span>
        <h1>{isClaimed ? '领取成功' : '领取礼品卡（演示）'}</h1>
        <p>{isClaimed ? `礼品卡 ${card.id} 已关联${demoTransferAccounts.recipient}。` : '请确认卡片和演示账户。本页不验证真实身份。'}</p>
      </header>
      <GiftCardDisplay card={card} />

      {isClaimed ? (
        <section className="transfer-result-panel">
          <Check size={28} aria-hidden="true" />
          <p>{card.id} 仍为未兑入状态，可由演示收礼人继续持有。</p>
          <div className="transfer-result-actions">
            <Link className="button button--primary" to={`/gift-cards/${card.id}`}>查看礼品卡</Link>
            <Link to="/gift-card-transfers">查看转赠记录</Link>
          </div>
        </section>
      ) : (
        <section className="transfer-panel">
          <div className="transfer-status-line">
            <span><UserRound size={18} />当前视角</span>
            <strong>{demoTransferAccounts.recipient}</strong>
          </div>
          <div className="transfer-status-line">
            <span>来自</span>
            <strong>{demoTransferAccounts.sender}</strong>
          </div>
          <div className="transfer-safety-note"><CircleAlert size={18} />领取只能执行一次，不会兑入余额或产生真实资产记录。</div>
          <button className="button button--primary button--wide" type="button" onClick={() => claimGiftCard(card.id)}>确认领取</button>
        </section>
      )}
    </div>
  )
}
