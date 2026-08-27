import GiftCardArtwork from './GiftCardArtwork'

export default function GiftCardDisplay({ card }) {
  const amountClass = String(card.amount).length > 7 ? ' is-long-amount' : ''

  return (
    <section className={`gift-card-large gift-card-large--${card.status}`}>
      <GiftCardArtwork className="gift-card-large-artwork" />
      <strong className={`gift-card-large-value${amountClass}`}>¥{card.amount}</strong>
      <small className="gift-card-large-id">{card.id}</small>
    </section>
  )
}
