import { ArrowLeft, CircleAlert, RotateCcw, Send, WalletCards } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import GiftCardArtwork from '../components/GiftCardArtwork'
import { useDemo } from '../store/DemoContext'

const statusText = {
  unredeemed: '未兑入',
  redeemed: '已兑入余额',
  transfer_pending: '转赠中',
  return_pending: '退卡审核中',
  returned: '已退卡/失效',
}

export default function GiftCardDetailPage() {
  const { cardId } = useParams()
  const { giftCards, notice, redeemGiftCard, transferGiftCard, claimGiftCard, returnGiftCard } = useDemo()
  const [confirmAction, setConfirmAction] = useState(null)
  const card = giftCards.find((item) => item.id === cardId)

  if (!card) return <Navigate to="/gift-cards" replace />

  const runAction = () => {
    if (confirmAction === 'redeem') redeemGiftCard(card.id)
    if (confirmAction === 'transfer') transferGiftCard(card.id)
    if (confirmAction === 'return') returnGiftCard(card.id)
    setConfirmAction(null)
  }

  return (
    <div className="page gift-detail-page">
      <Link className="back-link" to="/gift-cards"><ArrowLeft size={17} /> 返回礼品卡</Link>
      {notice && <div className="notice-bar" role="status">{notice}</div>}
      <section className={`gift-card-large gift-card-large--${card.status}`}>
        <GiftCardArtwork className="gift-card-large-artwork" />
        <span className="gift-card-large-status">{statusText[card.status]}</span>
        <div className="gift-card-large-value">
          <strong>¥{card.amount}</strong>
          <p>{card.id}</p>
        </div>
      </section>

      <section className="card-ledger">
        <h1>礼品卡详情</h1>
        <div><span>当前状态</span><strong>{statusText[card.status]}</strong></div>
        <div><span>关联账户</span><strong>{card.associatedAccount || '未关联（不记名）'}</strong></div>
      </section>

      {card.status === 'unredeemed' && (
        <section className="card-actions">
          <button type="button" onClick={() => setConfirmAction('redeem')}><WalletCards size={20} /><span><strong>一次性全额兑入</strong><small>兑入 ¥{card.amount} 演示余额，不可逆</small></span></button>
          <button type="button" onClick={() => setConfirmAction('transfer')}><Send size={20} /><span><strong>转赠此卡</strong><small>转赠后暂时不能兑入</small></span></button>
          <button type="button" onClick={() => setConfirmAction('return')}><RotateCcw size={20} /><span><strong>申请退卡</strong><small>统一按卡面值 90% 预计退款，人工只审核资格</small></span></button>
        </section>
      )}

      {card.status === 'transfer_pending' && (
        <section className="claim-panel">
          <Send size={26} />
          <h2>等待领取（演示）</h2>
          <p>本卡处于转赠中，与兑入互斥。点击下方按钮模拟由演示账户 A 领取。</p>
          <button className="button button--primary button--wide" type="button" onClick={() => claimGiftCard(card.id)}>模拟领取礼品卡</button>
        </section>
      )}

      {card.status === 'redeemed' && <div className="locked-note"><CircleAlert size={18} /> 已全额兑入商城余额，礼品卡已失效且不可恢复、转赠或退卡。</div>}
      {card.status === 'return_pending' && <div className="locked-note"><CircleAlert size={18} /> 退卡资格审核中（演示），当前统一按卡面值 90% 预计退款 ¥{card.estimatedRefund}。</div>}
      {card.status === 'returned' && <div className="locked-note"><CircleAlert size={18} /> 已退卡/失效，仅为终态演示；不代表真实退款，且不可兑入、转赠或再次退卡。</div>}

      {confirmAction && (
        <section className="confirm-panel" aria-label="确认操作">
          <h2>{confirmAction === 'redeem' ? '确认全额兑入？' : confirmAction === 'transfer' ? '确认转赠？' : '确认申请退卡？'}</h2>
          <p>{confirmAction === 'redeem' ? '此操作不可逆；兑入后只能成为商城余额，不能恢复为礼品卡。' : confirmAction === 'transfer' ? '进入转赠中状态后不能同时兑入；领取后由新持卡人决定。' : '当前演示统一按卡面值 90% 预计退款；人工只审核退卡资格，不能改变单笔参数。'}</p>
          <div>
            <button type="button" onClick={() => setConfirmAction(null)}>暂不操作</button>
            <button className="button button--primary" type="button" onClick={runAction}>确认演示操作</button>
          </div>
        </section>
      )}
    </div>
  )
}
