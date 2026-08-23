export function requireCentAmount(amount, label) {
  if (!Number.isFinite(amount)) throw new Error(`${label}必须是有效金额`)
  const cents = Math.round(amount * 100)
  if (Math.abs(amount * 100 - cents) > 1e-7) throw new Error(`${label}最多精确到分`)
  if (!Number.isSafeInteger(cents)) throw new Error(`${label}超出演示安全金额范围`)
  return cents
}

export function fromCents(amount) {
  return amount / 100
}
