const messages: Record<string, string> = {
  'auth/invalid-credential': 'E-posta veya şifre hatalı.',
  'auth/wrong-password': 'E-posta veya şifre hatalı.',
  'auth/user-not-found': 'E-posta veya şifre hatalı.',
  'auth/invalid-email': 'Geçerli bir e-posta girin.',
  'auth/user-disabled': 'Bu hesap kapatılmış.',
  'auth/email-already-in-use': 'Bu e-posta zaten kayıtlı.',
  'auth/weak-password': 'Şifre çok zayıf. En az 6 karakter kullanın.',
  'auth/operation-not-allowed': 'E-posta ile giriş şu anda kapalı.',
  'auth/too-many-requests': 'Çok fazla deneme yapıldı. Biraz sonra tekrar deneyin.',
  'auth/network-request-failed': 'Bağlantı kurulamadı. İnternetinizi kontrol edin.',
}

/** Firebase hata kodunu Türkçe mesaja çevirir; bilinmeyen Firebase hatalarında `fallback` döner. */
export function authErrorMessage(error: unknown, fallback: string): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : ''
  if (code) return messages[code] || fallback
  return error instanceof Error && error.message ? error.message : fallback
}
