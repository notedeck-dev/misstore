<script setup lang="ts">
import StoreHeader from '@/components/StoreHeader.vue'
import StoreFooter from '@/components/StoreFooter.vue'
import { useI18n } from '@/i18n'

const { localePath } = useI18n()
</script>

<template>
  <StoreHeader />

  <main class="detail-body">
    <div class="store-empty">
      <p class="empty-text">Page not found</p>
      <router-link :to="localePath('/')" class="detail-back">Back to Store</router-link>
    </div>
  </main>
  <StoreFooter />
</template>
