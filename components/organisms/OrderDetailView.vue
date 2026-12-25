<script setup lang="ts">
import type { Order, Store } from '~/types'

const props = defineProps<{ orderNumber: string }>()
const account = useAccountStore()
const { api } = useApi()
const order = ref<Order | null>(null)
const store = ref<Store | null>(null)
const loading = ref(true)
const loadError = ref('')

watch(
  () => props.orderNumber,
  async (value) => {
    loading.value = true
    loadError.value = ''
    store.value = null
    try {
      order.value = value ? await account.getOrder(value) : null
      const storeId = order.value?.storeId
      if (storeId) store.value = (await api<Store[]>('/stores')).find((s) => s.id === storeId) || null
    } catch (e) {
      order.value = null
      loadError.value = e instanceof Error ? e.message : 'Sipariş yüklenemedi.'
    } finally {
      loading.value = false
    }
  },
  { immediate: true },
)
</script>

<template>
  <div class="page">
    <NuxtLink to="/hesabim/siparisler">← Siparişlerim</NuxtLink>
    <h1>Sipariş detayı</h1>
    <PageState :loading="loading" :error="loadError" :empty="!order" empty-title="Sipariş bulunamadı.">
      <div v-if="order" class="card">
        <dl>
          <dt>Sipariş no</dt>
          <dd>{{ order.orderNumber }}</dd>
          <dt>Tarih</dt>
          <dd>{{ formatDateTime(order.createdAt) }}</dd>
          <dt>Durum</dt>
          <dd>{{ orderStatusLabel(order.status) }}</dd>
          <dt>Teslimat</dt>
          <dd v-if="order.shippingAddress">
            {{ order.shippingAddress.fullName }}, {{ order.shippingAddress.phone }}<br />
            {{ order.shippingAddress.line1 }}, {{ order.shippingAddress.district }}/{{ order.shippingAddress.city }}
          </dd>
          <dd v-else>Mağazadan teslim{{ store ? `: ${store.name}, ${store.city}` : '' }}</dd>
        </dl>
        <h2>Ürünler</h2>
        <ul>
          <li v-for="item in order.items" :key="item.variantId">
            <span>
              {{ item.productName }} ({{ formatVariantOption(item.color) }}, {{ formatVariantOption(item.size) }})
              <small>{{ item.quantity }} × {{ formatTry(item.unitPriceKurus) }}</small>
            </span>
            <strong>{{ formatTry(item.unitPriceKurus * item.quantity) }}</strong>
          </li>
        </ul>
        <p class="total">Toplam: <strong>{{ order.totalLabel }}</strong></p>
      </div>
    </PageState>
  </div>
</template>

<style scoped>
.card {
  background: #fff;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-4);
}
dl {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 8px 16px;
  margin: 0;
}
dt {
  color: var(--color-muted);
}
dd {
  margin: 0;
  overflow-wrap: anywhere;
}
ul {
  list-style: none;
  margin: 0;
  padding: 0;
}
li {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding-block: 12px;
  border-top: 1px solid var(--color-border);
}
small {
  display: block;
  color: var(--color-muted);
}
.total {
  margin: 0;
  padding-top: 12px;
  border-top: 1px solid var(--color-border);
  text-align: right;
}
</style>
