import { ArrowLeft, Check, CircleAlert, RotateCcw, UserRound } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import GiftCardDisplay from '../components/GiftCardDisplay'
import { demoTransferAccounts } from '../data/mockData'
import { useDemo } from '../store/DemoContext'

const resultContent = {
  claimed: {
    title: '礼品卡已领取',
    description: `${demoTransferAccounts.recipient} 已领取，转赠不能再撤回。`,
  },
  revoked: {
    title: '转赠已撤回',
    description: '礼品卡已恢复为未兑入，本次演示领取入口已失效。',
  },
}

export default function GiftCardSharePage() {
  const { cardId } = useParams()
  const { giftCards, giftCardTransfers, revokeGiftCard } = useDemo()
  const [confirmRevoke, setConfirmRevoke] = useState(false)
  const card = giftCards.find((item) => item.id === cardId)
  const transfer = giftCardTransfers.find((item) => item.cardId === cardId && item.result === 'pending')
    || giftCardTransfers.find((item) => item.cardId === cardId)

  if (!card || !transfer) return <Navigate to="/gift-cards" replace />

  const revokeTransfer = () => {
    revokeGiftCard(card.id)
    setConfirmRevoke(false)
  }

  const isPending = transfer.result === 'pending'
  const resolved = resultContent[transfer.result]

  return (
    <div className="page gift-transfer-page">
      <Link className="back-link" to={`/gift-cards/${card.id}`}><ArrowLeft size={17} /> 返回礼品卡详情</Link>
      <header className="transfer-page-heading">
        <span className="demo-pill">平台内分享演示</span>
        <h1>{isPending ? '平台内分享结果' : resolved.title}</h1>
        <p>{isPending ? '转赠已发起，当前由发起方查看待领取状态。' : resolved.description}</p>
      </header>
      <GiftCardDisplay card={card} />

      {isPending ? (
        <section className="transfer-panel">
          <div className="transfer-status-line">
            <span><UserRound size={18} />收礼人</span>
            <strong>等待{demoTransferAccounts.recipient} 领取</strong>
          </div>
          <div className="transfer-status-line">
            <span>发起时间</span>
            <strong>{transfer.initiatedAt}</strong>
          </div>
          <div className="transfer-safety-note"><CircleAlert size={18} />待领取期间不能兑入、退卡或再次转赠。</div>
          <p className="transfer-demo-copy">本页不生成、复制或发送真实链接，下一步只切换到演示收礼人视角。</p>
          <div className="transfer-actions">
            <Link className="button button--primary" to={`/gift-cards/${card.id}/claim`}><UserRound size={18} /> 模拟收礼人打开</Link>
            <button type="button" onClick={() => setConfirmRevoke(true)}><RotateCcw size={18} /> 撤回转赠</button>
          </div>
        </section>
      ) : (
        <section className="transfer-result-panel">
          <Check size={28} aria-hidden="true" />
          <p>{resolved.description}</p>
          <Link className="button button--primary button--wide" to={`/gift-cards/${card.id}`}>查看礼品卡详情</Link>
        </section>
      )}

      {confirmRevoke && (
        <section className="confirm-panel" aria-label="确认撤回转赠">
          <h2>确认撤回转赠？</h2>
          <p>撤回后礼品卡恢复为未兑入，演示收礼人将不能再领取。</p>
          <div>
            <button type="button" onClick={() => setConfirmRevoke(false)}>暂不撤回</button>
            <button className="button button--primary" type="button" onClick={revokeTransfer}>确认撤回</button>
          </div>
        </section>
      )}
    </div>
  )
}
