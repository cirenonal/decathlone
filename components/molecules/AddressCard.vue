<script setup lang="ts">
import type { Address } from '~/types'

defineProps<{ address: Address }>()
defineEmits<{ remove: []; 'make-default': [] }>()
</script>

<template>
  <article class="card">
    <div>
      <strong>{{ address.title }}</strong> — {{ address.fullName }}
      <span v-if="address.isDefault" class="card__badge">Varsayılan</span>
      <p>{{ address.line1 }}, {{ address.district }}/{{ address.city }}</p>
    </div>
    <div class="card__actions">
      <BaseButton v-if="!address.isDefault" variant="ghost" @click="$emit('make-default')">Varsayılan yap</BaseButton>
      <BaseButton variant="ghost" @click="$emit('remove')">Sil</BaseButton>
    </div>
  </article>
</template>

<style scoped>
.card {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  background: #fff;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 12px;
}
.card__badge {
  margin-left: 8px;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--color-canvas-soft);
  font-size: 12px;
  font-weight: 600;
}
.card__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
}
.card p {
  margin: 4px 0 0;
  color: var(--color-muted);
}
</style>
