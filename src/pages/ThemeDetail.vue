<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { useCopySource } from '@/composables/useCopySource'
import { formatDate } from '@/utils/format'
import { useStore } from '@/composables/useStore'
import StoreHeader from '@/components/StoreHeader.vue'
import StoreFooter from '@/components/StoreFooter.vue'
import StoreEmpty from '@/components/StoreEmpty.vue'
import ThemePreview from '@/components/ThemePreview.vue'
import CodeBlock from '@/components/CodeBlock.vue'
import IntegrityCard from '@/components/IntegrityCard.vue'
import { useI18n } from '@/i18n'

const route = useRoute()
const { locale, t, localePath, itemText } = useI18n()
const { loaded, error, findTheme, buildInstallUrl, misskeyHost } = useStore()
const { copiedId, copy } = useCopySource()

const theme = findTheme(route.params.id as string)

watchEffect(() => {
  if (theme.value) document.title = `${itemText(theme.value).name} | MisStore`
})

const misskeyTheme = computed(() => {
  if (!theme.value) return null
  return {
    id: theme.value.id,
    name: theme.value.name,
    base: theme.value.base,
    props: theme.value.themeProps,
  }
})

function openMisskeyInstall() {
  if (!theme.value) return
  const url = buildInstallUrl(theme.value.apiUrl, theme.value.sha512)
  if (url) window.open(url, '_blank')
}
</script>

<template>
  <StoreHeader />

  <main class="detail-body">
    <StoreEmpty v-if="error" />
    <div v-else-if="!loaded" class="store-loading">Loading...</div>
    <div v-else-if="!theme" class="store-empty">
      <p class="empty-text">Theme not found</p>
      <router-link :to="localePath('/')" class="detail-back">Back to Store</router-link>
    </div>
    <template v-else>
      <div class="detail-breadcrumb">
        <router-link :to="localePath('/')" class="detail-back">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="15 18 9 12 15 6"/></svg>
          Store
        </router-link>
        <span class="breadcrumb-sep">/</span>
        <router-link :to="{ path: localePath('/'), query: { tab: 'themes' } }" class="detail-back">Themes</router-link>
        <span class="breadcrumb-sep">/</span>
        <span>{{ itemText(theme).name }}</span>
      </div>

      <div class="detail-layout">
        <div class="detail-main">
          <div class="detail-hero">
            <div class="detail-theme-preview-lg">
              <ThemePreview v-if="misskeyTheme" :theme="misskeyTheme" />
            </div>
            <div class="detail-hero-info">
              <h1 class="detail-title">{{ itemText(theme).name }}</h1>
              <div class="detail-subtitle">
                <span>{{ theme.author }}</span>
                <span><span class="chip chip-sm">{{ theme.base }}</span></span>
                <span>v{{ theme.version }}</span>
                <span v-if="theme.license">{{ theme.license }}</span>
                <span>{{ formatDate(theme.updatedAt, locale) }}</span>
              </div>
              <p class="detail-description">{{ itemText(theme).description }}</p>
              <div class="detail-actions">
                <button
                  class="vsx-btn"
                  :class="{ copied: copiedId === theme.id }"
                  @click="copy(theme.sourceUrl, theme.id)"
                >
                  <svg v-if="copiedId !== theme.id" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
                  <svg v-else width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>
                  {{ copiedId === theme.id ? 'Copied!' : 'Copy Source' }}
                </button>
              </div>
              <!-- VS Marketplace の "Installation" ブロック: 入力 + Install を一段で -->
              <div class="detail-install">
                <h2 class="detail-install-title">Installation</h2>
                <p class="detail-install-hint">{{ t.install.hint }}</p>
                <div class="detail-actions">
                  <div class="detail-install-group">
                    <input
                      v-model="misskeyHost"
                      type="text"
                      class="detail-host-input"
                      placeholder="example.com"
                      :aria-label="t.catalog.server"
                    />
                    <button
                      class="btn btn-accent btn-sm"
                      :disabled="!buildInstallUrl(theme.apiUrl, theme.sha512)"
                      :title="buildInstallUrl(theme.apiUrl, theme.sha512) ? t.install.ready : t.install.needHost"
                      @click="openMisskeyInstall"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                      Install
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <section class="detail-section">
            <CodeBlock
              :source="theme.sourceUrl"
              lang="json"
              :filename="`${theme.id}.json5`"
            />
          </section>
        </div>

        <div class="detail-side">
          <aside class="detail-sidebar">
            <dl class="detail-info-list">
              <div class="detail-info-item">
                <dt>Author</dt>
                <dd>{{ theme.author }}</dd>
              </div>
              <div v-if="theme.tags.length" class="detail-info-item">
                <dt>Tags</dt>
                <dd class="detail-tags">
                  <router-link
                    v-for="tag in theme.tags"
                    :key="tag"
                    :to="{ path: localePath('/'), query: { tab: 'themes', q: tag } }"
                    class="detail-tag"
                  >{{ tag }}</router-link>
                </dd>
              </div>
            </dl>

            <div class="detail-more-info">
              <h3 class="detail-more-info-title">More Info</h3>
              <div class="detail-more-info-row">
                <span>Released</span>
                <span>{{ formatDate(theme.createdAt, locale) }}</span>
              </div>
              <div class="detail-more-info-row">
                <span>Last Updated</span>
                <span>{{ formatDate(theme.updatedAt, locale) }}</span>
              </div>
              <div class="detail-more-info-row">
                <span>Version</span>
                <span>v{{ theme.version }}</span>
              </div>
              <div class="detail-more-info-row">
                <span>Identifier</span>
                <span>{{ theme.id }}</span>
              </div>
            </div>
          </aside>

          <IntegrityCard :sha512="theme.sha512" />
        </div>
      </div>
    </template>
  </main>
  <StoreFooter />
</template>
