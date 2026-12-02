const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
  'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen',
]
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']

function belowHundred(n: number): string {
  if (n < 20) return ONES[n]
  const t = TENS[Math.floor(n / 10)]
  const o = n % 10
  return o ? `${t}-${ONES[o]}` : t
}

function belowThousand(n: number): string {
  const h = Math.floor(n / 100)
  const r = n % 100
  const parts: string[] = []
  if (h) parts.push(`${ONES[h]} Hundred`)
  if (r) parts.push(belowHundred(r))
  return parts.join(' ')
}

/** Integer to words using the Indian system (Crore, Lakh, Thousand, Hundred). */
export function integerToIndianWords(n: number): string {
  n = Math.floor(Math.abs(n))
  if (n === 0) return 'Zero'
  const parts: string[] = []
  const crore = Math.floor(n / 1_00_00_000)
  n %= 1_00_00_000
  const lakh = Math.floor(n / 1_00_000)
  n %= 1_00_000
  const thousand = Math.floor(n / 1000)
  n %= 1000
  // Amounts of 100 crore and above recurse: "One Hundred Twenty Crore"
  if (crore) parts.push(`${integerToIndianWords(crore)} Crore`)
  if (lakh) parts.push(`${belowHundred(lakh)} Lakh`)
  if (thousand) parts.push(`${belowHundred(thousand)} Thousand`)
  if (n) parts.push(belowThousand(n))
  return parts.join(' ')
}

/**
 * 5396.40 -> "Indian Rupee Five Thousand Three Hundred Ninety-Six and Forty Paise Only"
 */
export function amountToIndianWords(amount: number): string {
  const v = Number.isFinite(amount) ? Math.abs(amount) : 0
  const totalPaise = Math.round(Number((v * 100).toPrecision(12)))
  const rupees = Math.floor(totalPaise / 100)
  const paise = totalPaise % 100
  let words = `Indian Rupee ${integerToIndianWords(rupees)}`
  if (paise) words += ` and ${belowHundred(paise)} Paise`
  return `${amount < 0 ? 'Minus ' : ''}${words} Only`
}
