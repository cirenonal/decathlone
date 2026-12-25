import { describe, expect, it } from 'vitest'
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'
import { useFavoritesStore } from '~/stores/favorites'
import { readDemoDb } from '~/utils/demoDb'
import { demoLogin, makeProduct } from './helpers'

const towel = makeProduct(1, 39500)
const ball = makeProduct(2, 10000)

describe('sepet', () => {
  it('ürün ekler, adet ve ara toplamı hesaplar', async () => {
    const cart = useCartStore()
    await cart.addProduct(towel, 11, 2)
    await cart.addProduct(ball, 21)
    expect(cart.itemCount).toBe(3)
    expect(cart.subtotalKurus).toBe(89000)
    expect(cart.subtotalLabel).toContain('890,00')
  })

  it('aynı varyantı tek satırda toplar, farklı bedeni ayrı satır yapar', async () => {
    const cart = useCartStore()
    await cart.addProduct(towel, 11)
    await cart.addProduct(towel, 11)
    await cart.addProduct(towel, 12)
    expect(cart.items.map((i) => [i.variantId, i.quantity])).toEqual([
      [11, 2],
      [12, 1],
    ])
  })

  it('olmayan varyantı eklemez', async () => {
    const cart = useCartStore()
    await expect(cart.addProduct(towel, 999)).rejects.toThrow('Varyant seçin.')
    expect(cart.items).toHaveLength(0)
  })

  it('adedi değiştirir, sıfır adette satırı siler', async () => {
    const cart = useCartStore()
    await cart.addProduct(towel, 11)
    await cart.updateQty('1-11', 3)
    expect(cart.subtotalKurus).toBe(118500)
    await cart.updateQty('1-11', 0)
    expect(cart.items).toHaveLength(0)
  })

  it('satırı siler ve sonucu kaydeder', async () => {
    const cart = useCartStore()
    await cart.addProduct(towel, 11)
    await cart.addProduct(ball, 21)
    await cart.removeItem('1-11')
    await cart.fetchCart()
    expect(cart.items.map((i) => i.productId)).toEqual([2])
  })
})

describe('stok sınırı', () => {
  it('stok kadar eklemeye izin verir, fazlasını reddeder', async () => {
    const cart = useCartStore()
    await cart.addProduct(towel, 11, 5)
    await expect(cart.addProduct(towel, 11)).rejects.toThrow('Stokta 5 adet var, sepetinizde 5 adet bulunuyor.')
    expect(cart.itemCount).toBe(5)
  })

  it('tek seferde stoktan fazla eklemeyi reddeder', async () => {
    const cart = useCartStore()
    await expect(cart.addProduct(towel, 11, 6)).rejects.toThrow('Stokta 5 adet var.')
    expect(cart.items).toHaveLength(0)
  })

  it('stoku her varyant için ayrı sayar', async () => {
    const cart = useCartStore()
    await cart.addProduct(towel, 11, 5)
    await cart.addProduct(towel, 12, 5)
    expect(cart.itemCount).toBe(10)
  })

  it('adet güncellemesini stokla sınırlar', async () => {
    const cart = useCartStore()
    await cart.addProduct(towel, 11)
    await cart.updateQty('1-11', 99)
    expect(cart.itemCount).toBe(5)
  })

  it('misafir sepeti birleşirken stoku aşmaz', async () => {
    const auth = useAuthStore()
    const cart = useCartStore()
    await auth.login(demoLogin)
    await cart.addProduct(towel, 11, 4)
    await auth.logout()
    await cart.addProduct(towel, 11, 4)
    await auth.login(demoLogin)
    expect(cart.itemCount).toBe(5)
  })
})

describe('oturum ve sepet', () => {
  it('girişte misafir sepetini hesaba taşır', async () => {
    const cart = useCartStore()
    await cart.addProduct(towel, 11, 2)
    await useAuthStore().login(demoLogin)
    await cart.fetchCart()
    expect(cart.itemCount).toBe(2)
    expect(readDemoDb().carts['demo-user']).toHaveLength(1)
    expect(readDemoDb().carts.guest).toEqual([])
  })

  it('girişte misafir sepetini hesaptaki sepetle birleştirir', async () => {
    const auth = useAuthStore()
    const cart = useCartStore()
    await auth.login(demoLogin)
    await cart.addProduct(towel, 11)
    await auth.logout()
    await cart.addProduct(towel, 11)
    await cart.addProduct(ball, 21)
    await auth.login(demoLogin)
    expect(cart.items.map((i) => [i.productId, i.quantity])).toEqual([
      [1, 2],
      [2, 1],
    ])
  })

  it('çıkışta sepeti ve favorileri ekrandan kaldırır, hesapta saklar', async () => {
    const auth = useAuthStore()
    const cart = useCartStore()
    const favorites = useFavoritesStore()
    await auth.login(demoLogin)
    await cart.addProduct(towel, 11)
    await favorites.toggle(towel)
    await auth.logout()
    expect(cart.items).toHaveLength(0)
    expect(favorites.items).toHaveLength(0)
    await auth.login(demoLogin)
    await favorites.fetchFavorites()
    expect(cart.items).toHaveLength(1)
    expect(favorites.has(towel.id)).toBe(true)
  })
})
