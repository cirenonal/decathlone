import { describe, expect, it } from 'vitest'
import { formatCardExpiry, formatCardNumber, isValidCardCvc, isValidCardExpiry, isValidCardNumber } from '~/utils/card'

describe('kart numarası', () => {
  it.each(['4242424242424242', '4242 4242 4242 4242', '4242-4242-4242-4242', '378282246310005'])(
    'geçerli numarayı kabul eder: %s',
    (value) => expect(isValidCardNumber(value)).toBe(true),
  )

  it.each(['', 'abc', '4242', '4242424242424241', '1234567890123456', '0000000000000000'])(
    'geçersiz numarayı reddeder: "%s"',
    (value) => expect(isValidCardNumber(value)).toBe(false),
  )
})

describe('kart numarası biçimi', () => {
  it.each([
    ['', ''],
    ['4242', '4242'],
    ['42424', '4242 4'],
    ['4242424242424242', '4242 4242 4242 4242'],
    ['4242-4242 abc', '4242 4242'],
    ['1'.repeat(25), '1111 1111 1111 1111 111'],
  ])('"%s" → "%s"', (value, expected) => expect(formatCardNumber(value)).toBe(expected))
})

describe('son kullanma tarihi biçimi', () => {
  it.each([
    ['1', '1'],
    ['12', '12'],
    ['12/', '12'],
    ['123', '12/3'],
    ['1230', '12/30'],
    ['12/30', '12/30'],
    ['1/', '01'],
    ['1/30', '01/30'],
    ['12a305', '12/30'],
  ])('"%s" → "%s"', (value, expected) => expect(formatCardExpiry(value)).toBe(expected))
})

describe('son kullanma tarihi', () => {
  const now = new Date(2026, 11, 25)

  it('içinde bulunulan ayı ve ileri tarihi kabul eder', () => {
    expect(isValidCardExpiry('12/26', now)).toBe(true)
    expect(isValidCardExpiry('01/30', now)).toBe(true)
  })

  it('ay bittiğinde kartı geçersiz sayar', () => {
    expect(isValidCardExpiry('12/26', new Date(2026, 11, 31, 23, 59))).toBe(true)
    expect(isValidCardExpiry('12/26', new Date(2027, 0, 1))).toBe(false)
  })

  it.each(['', '11/26', '13/30', '00/30', '1230', '12/2030'])('reddeder: "%s"', (value) =>
    expect(isValidCardExpiry(value, now)).toBe(false),
  )
})

describe('CVC', () => {
  it.each(['123', '1234'])('kabul eder: %s', (value) => expect(isValidCardCvc(value)).toBe(true))
  it.each(['', '12', '12345', '1a3'])('reddeder: "%s"', (value) =>
    expect(isValidCardCvc(value)).toBe(false),
  )
})
