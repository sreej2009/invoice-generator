/** Split "INV-028" into prefix "INV-" and numeric "028". */
function split(num: string): { prefix: string; digits: string } {
  const m = /^(.*?)(\d+)(\D*)$/.exec(num.trim())
  if (!m) return { prefix: num.trim(), digits: '' }
  return { prefix: m[1], digits: m[2] }
}

/** "INV-028" -> "INV-029", "INV-099" -> "INV-100", keeps zero padding. */
export function incrementInvoiceNumber(num: string): string {
  const { prefix, digits } = split(num)
  if (!digits) return `${prefix || 'INV'}-001`
  const next = String(Number(digits) + 1).padStart(digits.length, '0')
  return prefix + next
}

/**
 * Next number after the highest one already used with the same prefix as `current`
 * (looks at the current invoice and every saved invoice).
 */
export function nextInvoiceNumber(current: string, used: string[]): string {
  const { prefix, digits } = split(current)
  let best = current
  let bestN = digits ? Number(digits) : -1
  for (const u of used) {
    const s = split(u)
    if (s.prefix === prefix && s.digits && Number(s.digits) > bestN) {
      bestN = Number(s.digits)
      best = u
    }
  }
  return incrementInvoiceNumber(best)
}
