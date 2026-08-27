import { ArrowLeft, ArrowRight, Gift } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useDemo } from '../store/DemoContext'

const resultText = {
  pending: '待领取',
  claimed: '已领取',
  revoked: '已撤回',
}

export default function GiftCardTransfersPage() {
  const { giftCardTransfers } = useDemo()

  return (
    <div className="page gift-transfer-page">
      <Link className="back-link" to="/gift-cards"><ArrowLeft size={17} /> 返回礼品卡</Link>
      <header className="transfer-page-heading transfer-page-heading--compact">
        <span className="demo-pill">本地演示记录</span>
        <h1>转赠记录</h1>
        <p>展示发起、领取或撤回结果，不构成真实账户或交易记录。</p>
      </header>

      {giftCardTransfers.length ? (
        <section className="transfer-records" aria-label="礼品卡转赠记录列表">
          {giftCardTransfers.map((transfer) => (
            <article className="transfer-record" key={transfer.id}>
              <div className="transfer-record-heading">
                <span className={`transfer-result transfer-result--${transfer.result}`}>{resultText[transfer.result]}</span>
                <strong>¥{transfer.cardAmount}</strong>
              </div>
              <h2>{transfer.cardId}</h2>
              <div className="transfer-record-account">
                <span>{transfer.senderAccount}</span><ArrowRight size={15} aria-hidden="true" /><strong>{transfer.recipientAccount}</strong>
              </div>
              <p>发起：{transfer.initiatedAt}</p>
              {transfer.resultAt && <p>结果：{transfer.resultAt}</p>}
              <Link to={transfer.result === 'pending' ? `/gift-cards/${transfer.cardId}/share` : `/gift-cards/${transfer.cardId}`}>
                {transfer.result === 'pending' ? '查看分享结果' : '查看礼品卡'} <ArrowRight size={15} />
              </Link>
            </article>
          ))}
        </section>
      ) : (
        <section className="owned-cards-empty">
          <Gift size={24} aria-hidden="true" />
          <strong>暂无转赠记录</strong>
          <p>从未兑入礼品卡详情可发起平台内转赠演示。</p>
        </section>
      )}
    </div>
  )
}
