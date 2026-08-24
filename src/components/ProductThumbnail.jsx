export default function ProductThumbnail({ product, className = '' }) {
  const classes = ['product-art', 'product-thumbnail', `product-art--${product.tone}`, className]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      className={classes}
      role="img"
      aria-label={`${product.name}商品展示图（演示）`}
    />
  )
}
