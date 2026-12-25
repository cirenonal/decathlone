<script setup lang="ts">
const route = useRoute()
const slug = computed(() => String(route.params.slug || ''))
const catalog = useCatalogStore()
const name = computed(() => catalog.categoryName(slug.value) || slug.value)
const { api } = useApi()
await useAsyncData(() => `plp-category-${slug.value}`, () =>
  api(`/catalog/products?category=${slug.value}&page=1&pageSize=24`),
)

usePageSeo({
  title: () => `${name.value} kategorisi`,
  description: () => `${name.value} kategorisindeki ürünler.`,
})
</script>

<template>
  <ProductListView mode="category" :slug="slug" :name="name" />
</template>
