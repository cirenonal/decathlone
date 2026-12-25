import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, vi } from 'vitest'
import { useCartStore } from '~/stores/cart'
import { useFavoritesStore } from '~/stores/favorites'

// Testler Firebase yerine yerel demo depoyla çalışır; ağ bağlantısı gerekmez.
beforeEach(() => {
  const data = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
    removeItem: (key: string) => data.delete(key),
    clear: () => data.clear(),
  })
  vi.stubGlobal('useNuxtApp', () => ({
    $firebaseEnabled: false,
    $firebaseAuth: null,
    $firestore: null,
  }))
  vi.stubGlobal('useCartStore', useCartStore)
  vi.stubGlobal('useFavoritesStore', useFavoritesStore)
  setActivePinia(createPinia())
})
