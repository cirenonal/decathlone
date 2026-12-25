/** Rakam dışındakileri atar ve numarayı dörderli gruplara ayırır. */
export function formatCardNumber(value: string): string {
  return value
    .replace(/\D/g, '')
    .slice(0, 19)
    .replace(/(\d{4})(?=\d)/g, '$1 ')
}

/** Son kullanma tarihini yazılırken AA/YY biçimine getirir. */
export function formatCardExpiry(value: string): string {
  const digits = value
    .replace(/^\s*(\d)\s*\//, '0$1/')
    .replace(/\D/g, '')
    .slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

/** Kart numarasını Luhn algoritmasıyla doğrular. */
export function isValidCardNumber(value: string): boolean {
  const digits = value.replace(/[\s-]/g, '')
  if (!/^\d{13,19}$/.test(digits) || /^0+$/.test(digits)) return false
  let sum = 0
  for (let i = 0; i < digits.length; i += 1) {
    let digit = Number(digits[digits.length - 1 - i])
    if (i % 2 === 1) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
  }
  return sum % 10 === 0
}

/** AA/YY biçimindeki kartın geçerlilik ayının sonuna kadar kullanılabildiğini kontrol eder. */
export function isValidCardExpiry(value: string, now = new Date()): boolean {
  const match = /^(0[1-9]|1[0-2])\s*\/\s*(\d{2})$/.exec(value.trim())
  if (!match) return false
  const firstDayAfterExpiry = new Date(2000 + Number(match[2]), Number(match[1]), 1)
  return now < firstDayAfterExpiry
}

export function isValidCardCvc(value: string): boolean {
  return /^\d{3,4}$/.test(value.trim())
}
