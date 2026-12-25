import type { Product } from '~/types'

type FavoriteProduct = Pick<Product, 'id' | 'slug' | 'name' | 'imageUrl' | 'priceLabel'>

export function useFavorites() {
  const auth = useAuthStore()
  const favorites = useFavoritesStore()
  const ui = useUiStore()

  async function toggleFavorite(product: FavoriteProduct) {
    if (!auth.isAuthenticated) {
      ui.toast('Favoriler için giriş yapın.')
      ui.loginModalOpen = true
      return
    }
    try {
      await favorites.toggle(product)
      ui.toast(favorites.has(product.id) ? 'Favorilere eklendi.' : 'Favorilerden çıkarıldı.', 'success')
    } catch {
      ui.toast('Favoriler güncellenemedi.', 'error')
    }
  }

  return { isFavorite: favorites.has, toggleFavorite }
}
