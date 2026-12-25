<script setup lang="ts">
import type { Brand } from '~/types'

const route = useRoute()
const slug = computed(() => String(route.params.slug || ''))
const { api } = useApi()
const { data } = await useAsyncData(() => `brand-${slug.value}`, () =>
  api<Brand>(`/catalog/brands/${slug.value}`),
)
const name = computed(() => data.value?.name || slug.value)

usePageSeo({
  title: () => `${name.value} markası`,
  description: () => `${name.value} markasına ait ürünler.`,
})
</script>

<template>
  <ProductListView mode="brand" :slug="slug" :name="name" />
</template>
