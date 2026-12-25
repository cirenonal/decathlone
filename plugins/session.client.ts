export default defineNuxtPlugin(async (nuxtApp) => {
  const auth = useAuthStore()
  const cart = useCartStore()
  const favorites = useFavoritesStore()

  async function restoreSession() {
    try {
      if (!auth.loaded) await auth.bootstrap()
      if (auth.user) await cart.adoptGuestCart()
      else await cart.fetchCart()
      await favorites.fetchFavorites()
    } catch {
      cart.apply([])
      favorites.items = []
    }
  }

  // SSR sayfalarında oturum hydration bittikten sonra yüklenir; önce yüklenirse sunucu HTML'i ile uyuşmaz.
  if (nuxtApp.payload.serverRendered) {
    onNuxtReady(restoreSession)
  } else {
    await restoreSession()
  }
})
