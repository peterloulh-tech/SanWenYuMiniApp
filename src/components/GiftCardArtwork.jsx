import giftCardFace from '../../projectFiles/ui-reference/02-approved-gift-card-face.png'

export default function GiftCardArtwork({ className = '' }) {
  return (
    <div className={`gift-card-artwork ${className}`.trim()}>
      <img
        alt="鲑礼直达银色礼品卡卡面"
        decoding="async"
        draggable="false"
        src={giftCardFace}
      />
    </div>
  )
}
