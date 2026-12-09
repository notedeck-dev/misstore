<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from '@/composables/useStore'
import { useColorMode } from '@/composables/useColorMode'
import { LOCALES, type Locale, useI18n, withLocale } from '@/i18n'

const { activeTab, query } = useStore()
const { mode: colorMode, cycle: cycleColorMode } = useColorMode()
const router = useRouter()
const route = useRoute()
const { locale, t, localePath } = useI18n()
const mobileOpen = ref(false)
const langOpen = ref(false)

function switchTab(tab: 'home' | 'plugins' | 'themes' | 'widgets' | 'skills' | 'queries') {
  activeTab.value = tab
  mobileOpen.value = false
  if (route.path !== localePath('/')) {
    router.push(localePath('/'))
  }
}

// 一覧の外 (詳細ページなど) では打鍵で絞り込めないので、Enter でストアの検索結果へ送る
function submitSearch() {
  if (route.name === 'store' || !query.value.trim()) return
  activeTab.value = 'home'
  router.push({ path: localePath('/'), query: { q: query.value } })
}

const colorModeLabel = computed(() => t.value.nav.colorModes[colorMode.value])

// 各言語の同じページ。UI 辞書は全ページ共通なので、どのページにも対応先がある。
// ナビのボタンはアイコンだけなので (misskey-hub と同じ)、今の言語はメニュー側で示す
const langLinks = computed(() => {
  const prefix = withLocale(locale.value, '/').slice(0, -1)
  const base = route.fullPath.slice(prefix.length) || '/'
  return (Object.keys(LOCALES) as Locale[]).map((key) => ({
    key,
    text: LOCALES[key].label,
    href: withLocale(key, base),
    current: key === locale.value,
  }))
})

// 言語メニューを閉じる経路は 3 つ。Safari はボタンもリンクもクリックでフォーカスを受けないので、
// 外側クリックと Esc はフォーカスに頼らず document で拾う
const langRoot = ref<HTMLElement | null>(null)
const langButton = ref<HTMLElement | null>(null)

// Tab で外へ抜けたとき。relatedTarget が null の focusout (Safari でメニュー内のリンクを
// クリックしたとき等) で閉じると、click が届く前にリンクが消えるので見ない
function onLangFocusOut(e: FocusEvent) {
  const next = e.relatedTarget as Node | null
  if (next && !langRoot.value?.contains(next)) langOpen.value = false
}

function onDocPointerDown(e: PointerEvent) {
  if (langOpen.value && !langRoot.value?.contains(e.target as Node)) langOpen.value = false
}

// Esc ではトグルへフォーカスを戻す (メニューごとリンクが消えて body に落ちるのを防ぐ)
function onDocKeydown(e: KeyboardEvent) {
  if (e.key !== 'Escape' || !langOpen.value) return
  langOpen.value = false
  langButton.value?.focus()
}

onMounted(() => {
  document.addEventListener('pointerdown', onDocPointerDown)
  document.addEventListener('keydown', onDocKeydown)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocPointerDown)
  document.removeEventListener('keydown', onDocKeydown)
})

function closeMenus() {
  langOpen.value = false
  mobileOpen.value = false
}
</script>

<template>
  <div class="nav-root" :class="{ 'nav-open': mobileOpen }">
    <div class="nav-main">
      <div class="nav-bg"></div>
      <nav class="nav-container">
        <button class="nav-menu-button" :aria-label="t.nav.menu" @click="mobileOpen = !mobileOpen">
          <svg class="nav-icon-menu" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          <svg class="nav-icon-close" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
        <a :href="localePath('/')" class="nav-brand" @click.prevent="switchTab('home')">
          <img
            :src="'/logo.svg'"
            alt=""
          />
          <b class="text-gradient">MisStore</b>
        </a>
        <div class="nav-items">
          <a
            :href="`${localePath('/')}?tab=themes`"
            :class="{ active: activeTab === 'themes' }"
            @click.prevent="switchTab('themes')"
          >
            Themes
          </a>
          <a
            :href="`${localePath('/')}?tab=plugins`"
            :class="{ active: activeTab === 'plugins' }"
            @click.prevent="switchTab('plugins')"
          >
            Plugins
          </a>
          <a
            :href="`${localePath('/')}?tab=widgets`"
            :class="{ active: activeTab === 'widgets' }"
            @click.prevent="switchTab('widgets')"
          >
            Widgets
          </a>
          <a
            :href="`${localePath('/')}?tab=queries`"
            :class="{ active: activeTab === 'queries' }"
            @click.prevent="switchTab('queries')"
          >
            Queries
          </a>
          <a
            :href="`${localePath('/')}?tab=skills`"
            :class="{ active: activeTab === 'skills' }"
            @click.prevent="switchTab('skills')"
          >
            Skills
          </a>
          <a href="https://notedeck.io" target="_blank" rel="noopener">NoteDeck</a>
        </div>
        <div class="nav-right">
          <div class="nav-search">
            <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input
              v-model="query"
              type="text"
              :placeholder="t.nav.search"
              :aria-label="t.nav.search"
              @keydown.enter="submitSearch"
              class="search-input"
            />
          </div>
          <div ref="langRoot" class="nav-lang" @focusout="onLangFocusOut">
            <button
              ref="langButton"
              type="button"
              class="nav-right-button"
              :aria-label="t.nav.language"
              :title="t.nav.language"
              :aria-expanded="langOpen"
              @click="langOpen = !langOpen"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>
            </button>
            <div v-if="langOpen" class="nav-lang-menu">
              <router-link
                v-for="lang in langLinks"
                :key="lang.key"
                :to="lang.href"
                :lang="lang.key"
                :class="{ current: lang.current }"
                :aria-current="lang.current ? 'true' : undefined"
                @click="closeMenus"
              >
                {{ lang.text }}
              </router-link>
            </div>
          </div>
          <button
            class="nav-right-button"
            :aria-label="t.nav.colorMode(colorModeLabel)"
            :title="colorModeLabel"
            @click="cycleColorMode"
          >
            <svg class="icon-sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
            <svg class="icon-moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
            <svg class="icon-system" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
          </button>
          <a
            href="https://github.com/notedeck-dev/misstore"
            class="nav-right-button"
            aria-label="GitHub"
            target="_blank"
            rel="noopener"
          >
            <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>
          </a>
        </div>
        <div class="nav-sp-spacer"></div>
      </nav>
    </div>
    <div class="nav-mobile-drawer">
      <button
        class="nav-mobile-item"
        :class="{ active: activeTab === 'home' }"
        @click="switchTab('home')"
      >
        Home
      </button>
      <button
        class="nav-mobile-item"
        :class="{ active: activeTab === 'themes' }"
        @click="switchTab('themes')"
      >
        Themes
      </button>
      <button
        class="nav-mobile-item"
        :class="{ active: activeTab === 'plugins' }"
        @click="switchTab('plugins')"
      >
        Plugins
      </button>
      <button
        class="nav-mobile-item"
        :class="{ active: activeTab === 'widgets' }"
        @click="switchTab('widgets')"
      >
        Widgets
      </button>
      <button
        class="nav-mobile-item"
        :class="{ active: activeTab === 'queries' }"
        @click="switchTab('queries')"
      >
        Queries
      </button>
      <button
        class="nav-mobile-item"
        :class="{ active: activeTab === 'skills' }"
        @click="switchTab('skills')"
      >
        Skills
      </button>
      <a
        href="https://notedeck.io"
        class="nav-mobile-item"
        target="_blank"
        rel="noopener"
        @click="mobileOpen = false"
      >
        NoteDeck
      </a>
      <div class="nav-mobile-search">
        <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input
          v-model="query"
          type="text"
          :placeholder="t.nav.search"
          class="search-input"
        />
      </div>
      <button class="nav-mobile-item" @click="cycleColorMode">
        <svg class="icon-sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
        <svg class="icon-moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
        <svg class="icon-system" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
        {{ colorModeLabel }}
      </button>
      <router-link
        v-for="lang in langLinks.filter((l) => !l.current)"
        :key="lang.key"
        :to="lang.href"
        :lang="lang.key"
        class="nav-mobile-item"
        @click="closeMenus"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>
        {{ lang.text }}
      </router-link>
      <a
        href="https://github.com/notedeck-dev/misstore"
        class="nav-mobile-item"
        target="_blank"
        rel="noopener"
        @click="mobileOpen = false"
      >
        GitHub
      </a>
    </div>
  </div>
</template>
