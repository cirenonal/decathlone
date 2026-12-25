import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAccountStore } from '~/stores/account'
import { useAuthStore } from '~/stores/auth'
import { demoLogin } from './helpers'

const firestore = vi.hoisted(() => ({
  collection: vi.fn((_db: unknown, name: string) => name),
  where: vi.fn((...args: unknown[]) => args),
  query: vi.fn((...args: unknown[]) => args),
  getDocs: vi.fn(async () => ({ docs: [{ data: () => ({ id: 'rev-1' }) }] })),
}))
vi.mock('firebase/firestore', async (load) => ({ ...(await load<object>()), ...firestore }))

const review = { productId: 1, rating: 5, title: 'İyi', body: 'Gayet güzel ürün' }

describe('yorumlar (demo depo)', () => {
  it('ürüne ve kullanıcıya göre süzer', async () => {
    await useAuthStore().login(demoLogin)
    const account = useAccountStore()
    await account.addReview({ ...review, productSlug: 'havlu' })
    await account.addReview({ ...review, productSlug: 'top' })
    await account.fetchReviews({ productSlug: 'havlu' })
    expect(account.reviews.map((r) => r.productSlug)).toEqual(['havlu'])
    await account.fetchReviews({ userId: 'demo-user' })
    expect(account.reviews).toHaveLength(2)
    await account.fetchReviews({ userId: 'baska' })
    expect(account.reviews).toEqual([])
  })
})

describe('yorumlar (Firestore sorgusu)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubGlobal('useNuxtApp', () => ({ $firebaseEnabled: true, $firebaseAuth: {}, $firestore: {} }))
  })

  it.each([
    [{ productSlug: 'havlu' }, ['productSlug', '==', 'havlu']],
    [{ userId: 'u1' }, ['userId', '==', 'u1']],
  ])('bütün koleksiyonu değil yalnızca eşleşenleri ister: %o', async (filter, clause) => {
    const account = useAccountStore()
    await account.fetchReviews(filter)
    expect(firestore.getDocs).toHaveBeenCalledWith(['reviews', clause])
    expect(account.reviews).toEqual([{ id: 'rev-1' }])
  })
})
