<script setup lang="ts">
const route = useRoute()
const slug = computed(() => String(route.params.slug || ''))
const catalog = useCatalogStore()
const name = computed(() => catalog.sportName(slug.value) || slug.value)
const { api } = useApi()
await useAsyncData(() => `plp-sport-${slug.value}`, () =>
  api(`/catalog/products?sport=${slug.value}&page=1&pageSize=24`),
)

usePageSeo({
  title: () => `${name.value} spor ürünleri`,
  description: () => `${name.value} sporuna ait ürün listesi.`,
})
</script>

<template>
  <ProductListView mode="sport" :slug="slug" :name="name" />
</template>
