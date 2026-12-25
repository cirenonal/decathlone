import { afterEach, describe, expect, it, vi } from 'vitest'
import { useAccountStore } from '~/stores/account'
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'
import { orderStatusLabel } from '~/utils/orderStatus'
import { demoLogin, makeProduct } from './helpers'

const towel = makeProduct(1, 39500)
const payload = {
  deliveryType: 'home' as const,
  paymentMethod: 'card',
  storeId: null,
  address: {
    fullName: 'Demo Kullanıcı',
    phone: '05321234567',
    city: 'İstanbul',
    district: 'Kadıköy',
    line1: 'Test Mah. 1',
  },
}

afterEach(() => vi.useRealTimers())

describe('sipariş', () => {
  it('en yeni siparişi en üstte listeler', async () => {
    vi.useFakeTimers()
    await useAuthStore().login(demoLogin)
    const cart = useCartStore()
    const account = useAccountStore()
    vi.setSystemTime(new Date('2026-01-01T10:00:00Z'))
    await cart.addProduct(towel, 11)
    const older = await account.placeOrder(payload)
    vi.setSystemTime(new Date('2026-02-01T10:00:00Z'))
    await cart.addProduct(towel, 11)
    const newer = await account.placeOrder(payload)
    await account.fetchOrders()
    expect(account.orders.map((o) => o.orderNumber)).toEqual([newer.orderNumber, older.orderNumber])
  })

  it('sepetten sipariş oluşturur ve sepeti boşaltır', async () => {
    await useAuthStore().login(demoLogin)
    const cart = useCartStore()
    await cart.addProduct(towel, 11, 2)
    const order = await useAccountStore().placeOrder(payload)
    expect(order).toMatchObject({
      userId: 'demo-user',
      status: 'confirmed',
      totalKurus: 79000,
      shippingAddress: payload.address,
      items: [{ productId: 1, variantId: 11, quantity: 2, unitPriceKurus: 39500 }],
    })
    await cart.fetchCart()
    expect(cart.items).toHaveLength(0)
  })

  it('boş sepetle sipariş vermez', async () => {
    await useAuthStore().login(demoLogin)
    await expect(useAccountStore().placeOrder(payload)).rejects.toThrow('Sepet boş.')
  })

  it('kullanıcıya yalnızca kendi siparişlerini listeler', async () => {
    const auth = useAuthStore()
    const account = useAccountStore()
    await auth.login(demoLogin)
    await useCartStore().addProduct(towel, 11)
    const order = await account.placeOrder(payload)
    await account.fetchOrders()
    expect(account.orders.map((o) => o.orderNumber)).toEqual([order.orderNumber])
    expect(await account.getOrder(order.orderNumber)).toMatchObject({ userId: 'demo-user' })

    await auth.logout()
    await auth.register({
      email: 'yeni@ornek.test',
      password: 'test1234',
      firstName: 'Yeni',
      lastName: 'Üye',
      phone: '05550000000',
    })
    await account.fetchOrders()
    expect(account.orders).toEqual([])
    expect(await account.getOrder(order.orderNumber)).toBeNull()
  })

  it('sipariş durumunu Türkçe gösterir', () => {
    expect(orderStatusLabel('confirmed')).toBe('Onaylandı')
    expect(orderStatusLabel('bilinmeyen')).toBe('bilinmeyen')
  })
})
