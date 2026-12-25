import type { ProductDetail } from '~/types'

export const demoLogin = { email: 'demo@decathlon.local', password: 'demo1234' }

export function makeProduct(id: number, priceKurus: number): ProductDetail {
  return {
    id,
    slug: `urun-${id}`,
    name: `Ürün ${id}`,
    brand: 'TEST',
    priceKurus,
    priceLabel: `₺${priceKurus / 100}`,
    imageUrl: `/images/catalog/${id}.jpg`,
    variants: [
      { id: id * 10 + 1, color: 'Mavi', size: 'S', stock: 5 },
      { id: id * 10 + 2, color: 'Mavi', size: 'M', stock: 5 },
    ],
  } as ProductDetail
}
