<script setup lang="ts">
import type { ProductDetail } from '~/types'

const ui = useUiStore()
const product = ref<ProductDetail | null>(null)
const loading = ref(false)
const loadError = ref('')
const cart = useCartStore()
const variantId = ref('')
const cartError = ref('')
const variantOptions = computed(() =>
  (product.value?.variants || []).map((v) => ({
    value: String(v.id),
    label: `${formatVariantOption(v.color)}, ${formatVariantOption(v.size)}`,
  })),
)

async function addToCart() {
  if (!product.value) return
  cartError.value = ''
  try {
    await cart.addProduct(product.value, Number(variantId.value))
    ui.quickViewSlug = null
    ui.openMiniCart()
    ui.toast('Ürün sepetinize eklendi!', 'success')
  } catch (e) {
    cartError.value = e instanceof Error ? e.message : 'Sepete eklenemedi.'
  }
}

useEscapeKey(
  () => Boolean(ui.quickViewSlug),
  () => {
    ui.quickViewSlug = null
  },
)

watch(
  () => ui.quickViewSlug,
  async (slug) => {
    product.value = null
    loadError.value = ''
    cartError.value = ''
    if (!slug) return
    loading.value = true
    try {
      const { api } = useApi()
      product.value = await api<ProductDetail>(`/catalog/products/${slug}`)
      variantId.value = String(product.value.variants[0]?.id || '')
    } catch (e) {
      loadError.value = e instanceof Error ? e.message : 'Ürün yüklenemedi.'
    } finally {
      loading.value = false
    }
  },
)
</script>

<template>
  <div v-if="ui.quickViewSlug" class="modal" @click.self="ui.quickViewSlug = null">
    <div class="modal__card">
      <button type="button" @click="ui.quickViewSlug = null">Kapat</button>
      <PageState :loading="loading" :error="loadError" :empty="!product" empty-title="Ürün bulunamadı">
        <template v-if="product">
          <img :src="product.imageUrl" :alt="product.name" />
          <h2>{{ product.name }}</h2>
          <PriceTag :price-label="product.priceLabel" :compare-at-label="product.compareAtLabel || undefined" />
          <FormField v-if="variantOptions.length > 1" label="Renk ve beden">
            <BaseSelect v-model="variantId" :options="variantOptions" />
          </FormField>
          <BaseButton block @click="addToCart">Sepete ekle</BaseButton>
          <FormError :message="cartError" />
          <NuxtLink :to="`/p/${product.slug}`" @click="ui.quickViewSlug = null">Ürüne git</NuxtLink>
        </template>
      </PageState>
    </div>
  </div>
</template>

<style scoped>
.modal {
  position: fixed;
  inset: 0;
  background: rgba(16, 16, 16, 0.45);
  z-index: 1200;
  display: grid;
  place-items: center;
}
.modal__card {
  width: min(92vw, 520px);
  background: #fff;
  max-height: 92vh;
  overflow-y: auto;
  padding: 20px;
}
.modal__card img {
  width: 100%;
  max-height: 40vh;
  object-fit: contain;
}
</style>
