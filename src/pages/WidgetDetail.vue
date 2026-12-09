<script setup lang="ts">
import { watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { CAPABILITY_LABELS, WIDGET_CATEGORY_LABELS } from '@/types'
import { useCopySource } from '@/composables/useCopySource'
import { formatDate } from '@/utils/format'
import { useStore } from '@/composables/useStore'
import StoreHeader from '@/components/StoreHeader.vue'
import StoreFooter from '@/components/StoreFooter.vue'
import StoreEmpty from '@/components/StoreEmpty.vue'
import CodeBlock from '@/components/CodeBlock.vue'
import IntegrityCard from '@/components/IntegrityCard.vue'
import PermissionsCard from '@/components/PermissionsCard.vue'
import ContractCard from '@/components/ContractCard.vue'
import { useI18n } from '@/i18n'

const route = useRoute()
const { locale, t, localePath, itemText } = useI18n()
const { loaded, error, findWidget } = useStore()
const { copiedId, copy } = useCopySource()

const widget = findWidget(route.params.id as string)

watchEffect(() => {
  if (widget.value) document.title = `${itemText(widget.value).name} | MisStore`
})
</script>

<template>
  <StoreHeader />

  <main class="detail-body">
    <StoreEmpty v-if="error" />
    <div v-else-if="!loaded" class="store-loading">Loading...</div>
    <div v-else-if="!widget" class="store-empty">
      <p class="empty-text">Widget not found</p>
      <router-link :to="localePath('/')" class="detail-back">Back to Store</router-link>
    </div>
    <template v-else>
      <div class="detail-breadcrumb">
        <router-link :to="localePath('/')" class="detail-back">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="15 18 9 12 15 6"/></svg>
          Store
        </router-link>
        <span class="breadcrumb-sep">/</span>
        <router-link :to="{ path: localePath('/'), query: { tab: 'widgets' } }" class="detail-back">Widgets</router-link>
        <span class="breadcrumb-sep">/</span>
        <span>{{ itemText(widget).name }}</span>
      </div>

      <div class="detail-layout">
        <div class="detail-main">
          <div class="detail-hero">
            <div class="detail-icon" style="color: var(--accent-text)">
              <span
                v-if="widget.iconUrl"
                class="detail-icon-img"
                :style="{ '--icon-url': `url(${widget.iconUrl})` }"
                role="img"
                :aria-label="itemText(widget).name"
              ></span>
              <svg v-else width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>
            </div>
            <div class="detail-hero-info">
              <h1 class="detail-title">{{ itemText(widget).name }}</h1>
              <div class="detail-subtitle">
                <span>
                  <a v-if="widget.authorUrl" :href="widget.authorUrl" target="_blank" rel="noopener" class="detail-link">{{ widget.author }}</a>
                  <template v-else>{{ widget.author }}</template>
                </span>
                <span><span class="chip chip-sm">{{ WIDGET_CATEGORY_LABELS[widget.category] || widget.category }}</span></span>
                <span>v{{ widget.version }}</span>
                <span v-if="widget.license">{{ widget.license }}</span>
                <span>{{ formatDate(widget.updatedAt, locale) }}</span>
              </div>
              <p class="detail-description">{{ itemText(widget).description }}</p>
              <div class="detail-actions">
                <button
                  class="vsx-btn"
                  :class="{ copied: copiedId === widget.id }"
                  @click="copy(widget.sourceUrl, widget.id)"
                >
                  <svg v-if="copiedId !== widget.id" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
                  <svg v-else width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>
                  {{ copiedId === widget.id ? 'Copied!' : 'Copy Source' }}
                </button>
              </div>
            </div>
          </div>

          <section class="detail-section">
            <CodeBlock
              :source="widget.sourceUrl"
              lang="js"
              :filename="`${widget.id}.is`"
            />
          </section>
        </div>

        <div class="detail-side">
          <aside class="detail-sidebar">
            <dl class="detail-info-list">
              <div class="detail-info-item">
                <dt>Author</dt>
                <dd>
                  <a v-if="widget.authorUrl" :href="widget.authorUrl" target="_blank" rel="noopener" class="detail-link">{{ widget.author }}</a>
                  <span v-else>{{ widget.author }}</span>
                </dd>
              </div>
              <div v-if="widget.license" class="detail-info-item">
                <dt>License</dt>
                <dd>{{ widget.license }}</dd>
              </div>
              <div v-if="widget.repository" class="detail-info-item">
                <dt>Repository</dt>
                <dd><a :href="widget.repository" target="_blank" rel="noopener" class="detail-link">Source Code</a></dd>
              </div>
              <div class="detail-info-item">
                <dt>Auto Run</dt>
                <dd>{{ widget.autoRun ? 'Yes' : 'No' }}</dd>
              </div>
              <div v-if="widget.tags.length" class="detail-info-item">
                <dt>Tags</dt>
                <dd class="detail-tags">
                  <router-link
                    v-for="tag in widget.tags"
                    :key="tag"
                    :to="{ path: localePath('/'), query: { tab: 'widgets', q: tag } }"
                    class="detail-tag"
                  >{{ tag }}</router-link>
                </dd>
              </div>
            </dl>

            <div class="detail-more-info">
              <h3 class="detail-more-info-title">More Info</h3>
              <div class="detail-more-info-row">
                <span>Released</span>
                <span>{{ formatDate(widget.createdAt, locale) }}</span>
              </div>
              <div class="detail-more-info-row">
                <span>Last Updated</span>
                <span>{{ formatDate(widget.updatedAt, locale) }}</span>
              </div>
              <div class="detail-more-info-row">
                <span>Version</span>
                <span>v{{ widget.version }}</span>
              </div>
              <div class="detail-more-info-row">
                <span>Identifier</span>
                <span>{{ widget.id }}</span>
              </div>
            </div>
          </aside>

          <PermissionsCard
            title="Requires"
            :items="widget.capabilities.map((c) => CAPABILITY_LABELS[c] || c)"
            :empty-text="t.detail.standalone"
          />

          <ContractCard :contract="widget.contract" kind="widget" />

          <IntegrityCard :sha512="widget.sha512" />
        </div>
      </div>
    </template>
  </main>
  <StoreFooter />
</template>
