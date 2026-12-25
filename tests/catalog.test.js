import { describe, expect, it } from 'vitest'
import { filterProducts, paginate, sortProducts } from '~/server-api/lib/query.js'
import { brands, categories, products } from '~/server-api/lib/store.js'

describe('ürün filtreleme', () => {
  it('filtre yoksa bütün katalogu döndürür', () => {
    expect(filterProducts({})).toHaveLength(products.length)
  })

  it('aramada büyük küçük harf ve Türkçe karakter farkını yok sayar', () => {
    const expected = filterProducts({ q: 'içlik' }).map((p) => p.id)
    expect(expected.length).toBeGreaterThan(0)
    expect(filterProducts({ q: 'İÇLİK' }).map((p) => p.id)).toEqual(expected)
  })

  it('birden çok markayı birlikte süzer', () => {
    const [first, second] = brands.filter((b) => products.some((p) => p.brandId === b.id))
    const count = (id) => products.filter((p) => p.brandId === id).length
    const result = filterProducts({ brand: `${first.slug},${second.slug}` })
    expect(result).toHaveLength(count(first.id) + count(second.id))
  })

  it('fiyat aralığının sınırlarını dahil eder', () => {
    const price = products[0].priceKurus
    const result = filterProducts({ minPrice: String(price), maxPrice: String(price) })
    expect(result).toContain(products[0])
    expect(result.every((p) => p.priceKurus === price)).toBe(true)
  })

  it('üst kategori seçilince alt kategorilerin ürünlerini de getirir', () => {
    const child = categories.find((c) => c.parentId && products.some((p) => p.categoryId === c.id))
    const parent = categories.find((c) => c.id === child.parentId)
    expect(filterProducts({ category: parent.slug }).some((p) => p.categoryId === child.id)).toBe(true)
  })

  it('bilinmeyen kategoride ürün döndürmez', () => {
    expect(filterProducts({ category: 'boyle-bir-kategori-yok' })).toEqual([])
  })

  it('fırsat filtresi yalnızca indirimlileri getirir', () => {
    const result = filterProducts({ deal: '1' })
    expect(result).toHaveLength(products.filter((p) => p.isDeal).length)
  })
})

describe('ürün sıralama', () => {
  const sample = products.slice(0, 200)

  it.each([
    ['price_asc', (a, b) => a.priceKurus <= b.priceKurus],
    ['price_desc', (a, b) => a.priceKurus >= b.priceKurus],
    ['rating', (a, b) => a.rating >= b.rating],
    [undefined, (a, b) => a.reviewCount >= b.reviewCount],
  ])(
    'sıralar: %s',
    (sort, inOrder) => {
      const sorted = sortProducts(sample, sort)
      expect(sorted).toHaveLength(sample.length)
      expect(sorted.slice(1).every((p, i) => inOrder(sorted[i], p))).toBe(true)
    },
  )

  it('verilen listeyi değiştirmez', () => {
    const before = sample.map((p) => p.id)
    sortProducts(sample, 'price_asc')
    expect(sample.map((p) => p.id)).toEqual(before)
  })
})

describe('sayfalama', () => {
  const list = products.slice(0, 50)

  it('sayfaları tekrarsız böler', () => {
    const pages = [1, 2, 3].map((page) => paginate(list, page, 24))
    expect(pages.map((p) => p.items.length)).toEqual([24, 24, 2])
    expect(pages[0]).toMatchObject({ page: 1, pageSize: 24, total: 50, totalPages: 3 })
    expect(new Set(pages.flatMap((p) => p.items.map((i) => i.id))).size).toBe(50)
  })

  it('geçersiz değerlerde varsayılana döner, sayfa boyutunu 48 ile sınırlar', () => {
    expect(paginate(list, 'abc', undefined)).toMatchObject({ page: 1, pageSize: 24 })
    expect(paginate(list, -3, 1000)).toMatchObject({ page: 1, pageSize: 48 })
  })

  it('boş listede tek boş sayfa döndürür', () => {
    expect(paginate([], 1, 24)).toMatchObject({ items: [], total: 0, totalPages: 1 })
  })
})
