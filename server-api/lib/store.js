import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const dataDir = join(dirname(fileURLToPath(import.meta.url)), '../data')

function readJson(name) {
  return JSON.parse(readFileSync(join(dataDir, name), 'utf8'))
}

// Kaynak veride bazı adların başında/sonunda boşluk veya satır sonu var; SSR ile istemci metni uyuşsun diye temizlenir.
function trimNames(rows) {
  return (rows || []).map((row) => (typeof row.name === 'string' ? { ...row, name: row.name.trim() } : row))
}

export const products = trimNames(readJson('products.json'))
export const categories = readJson('categories.json')
export const brands = readJson('brands.json')
export const sports = trimNames(readJson('sports.json'))
export const stores = readJson('stores.json')
export const cmsPages = readJson('cms.json')
export const dealsFacets = Object.fromEntries(
  Object.entries(readJson('deals-facets.json')).map(([key, value]) => [
    key,
    Array.isArray(value) ? trimNames(value) : value,
  ]),
)
export const home = readJson('home.json')
export const campaigns = readJson('campaigns.json')
export const banners = readJson('banners.json')

export const brandById = new Map(brands.map((b) => [b.id, b]))
export const categoryById = new Map(categories.map((c) => [c.id, c]))
export const sportById = new Map(sports.map((s) => [s.id, s]))
export const productBySlug = new Map(products.map((p) => [p.slug, p]))
export const variantById = new Map()

for (const product of products) {
  for (const variant of product.variants) {
    variantById.set(variant.id, { ...variant, productId: product.id, product })
  }
}
