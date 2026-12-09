import { computed, ref, watch } from 'vue'
import type {
  ItemContract,
  ItemLocales,
  PluginEntry,
  QueryEntry,
  SkillEntry,
  StoreTab,
  ThemeEntry,
  WidgetEntry,
} from '@/types'

const plugins = ref<PluginEntry[]>([])
const themes = ref<ThemeEntry[]>([])
const widgets = ref<WidgetEntry[]>([])
const skills = ref<SkillEntry[]>([])
const queries = ref<QueryEntry[]>([])
const loaded = ref(false)
const error = ref(false)
const activeTab = ref<StoreTab>('home')
const query = ref('')
const category = ref('')
const sort = ref<'name' | 'newest'>('name')

// 互換性の絞り込み (contract 由来)。onlyMisskeyWeb はプラグインのみ、
// onlyStandardProfile はプラグイン・ウィジェット・スキル (readonly / safe で動くもの)
const onlyMisskeyWeb = ref(false)
const onlyStandardProfile = ref(false)

function runsOnStandardProfile(item: { contract?: ItemContract }) {
  const p = item.contract?.profile
  return p === 'readonly' || p === 'safe'
}

// Misskey server hostname for install-extensions links
const misskeyHost = ref(localStorage.getItem('misstore:misskeyHost') ?? '')

watch(misskeyHost, (v) => {
  localStorage.setItem('misstore:misskeyHost', v)
})

// Rebase the registry's absolute iconUrl (built with the production origin)
// onto the current page origin so dev and prod both resolve to the same host
// the registry itself was served from. External consumers (Notedeck etc.)
// keep using the absolute URL as-is.
function rebaseIconUrl<T extends { iconUrl?: string }>(item: T): T {
  if (!item.iconUrl) return item
  try {
    const u = new URL(item.iconUrl)
    return { ...item, iconUrl: window.location.origin + u.pathname }
  } catch {
    return item
  }
}

// 検索の同一視: 全角 / 半角 (NFKC)、大文字 / 小文字、カタカナ / ひらがな (Hub のサーバー検索と同じ考え方)
function norm(s: string): string {
  return s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
}

async function load() {
  try {
    const [pRes, tRes, wRes, sRes, cRes] = await Promise.all([
      fetch('/registry/plugins.json'),
      fetch('/registry/themes.json'),
      fetch('/registry/widgets.json'),
      fetch('/registry/skills.json'),
      fetch('/registry/queries.json'),
    ])
    const pData = await pRes.json()
    const tData = await tRes.json()
    const wData = await wRes.json()
    const sData = sRes.ok ? await sRes.json() : { skills: [] }
    const cData = cRes.ok ? await cRes.json() : { queries: [] }
    plugins.value = (pData.plugins ?? []).map(rebaseIconUrl)
    themes.value = tData.themes ?? []
    widgets.value = (wData.widgets ?? []).map(rebaseIconUrl)
    skills.value = (sData.skills ?? []).map(rebaseIconUrl)
    queries.value = (cData.queries ?? []).map(rebaseIconUrl)
    loaded.value = true
  } catch {
    error.value = true
  }
}

// name / description は原文と全言語の訳をまとめて引く (表示言語に関係なく見つかるように)
function textMatches(item: { name: string; description: string; locales?: ItemLocales }, q: string) {
  const texts = [item.name, item.description]
  for (const tr of Object.values(item.locales ?? {})) {
    if (tr) texts.push(tr.name ?? '', tr.description)
  }
  return texts.some((text) => norm(text).includes(q))
}

const filteredPlugins = computed(() => {
  let items = [...plugins.value]
  const q = norm(query.value).trim()
  if (q) {
    items = items.filter(
      (p) =>
        textMatches(p, q) ||
        norm(p.author).includes(q) ||
        p.tags.some((t) => norm(t).includes(q)),
    )
  }
  if (category.value) {
    items = items.filter((p) => p.category === category.value)
  }
  if (onlyMisskeyWeb.value) {
    items = items.filter((p) => p.contract?.runsOn.includes('misskey-web'))
  }
  if (onlyStandardProfile.value) {
    items = items.filter(runsOnStandardProfile)
  }
  return sortItems(items)
})

const filteredThemes = computed(() => {
  let items = [...themes.value]
  const q = norm(query.value).trim()
  if (q) {
    items = items.filter(
      (t) =>
        textMatches(t, q) ||
        norm(t.author).includes(q) ||
        t.tags.some((tag) => norm(tag).includes(q)),
    )
  }
  if (category.value) {
    items = items.filter((t) => t.base === category.value)
  }
  return sortItems(items)
})

function sortItems<T extends { name: string; createdAt: string }>(
  items: T[],
): T[] {
  if (sort.value === 'newest') {
    return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }
  return items.sort((a, b) => a.name.localeCompare(b.name))
}

const filteredWidgets = computed(() => {
  let items = [...widgets.value]
  const q = norm(query.value).trim()
  if (q) {
    items = items.filter(
      (w) =>
        textMatches(w, q) ||
        norm(w.author).includes(q) ||
        w.tags.some((tag) => norm(tag).includes(q)),
    )
  }
  if (category.value) {
    items = items.filter((w) => w.category === category.value)
  }
  if (onlyStandardProfile.value) {
    items = items.filter(runsOnStandardProfile)
  }
  return sortItems(items)
})

const filteredSkills = computed(() => {
  let items = [...skills.value]
  const q = norm(query.value).trim()
  if (q) {
    items = items.filter(
      (s) =>
        textMatches(s, q) ||
        norm(s.author).includes(q) ||
        s.tags.some((tag) => norm(tag).includes(q)),
    )
  }
  if (category.value) {
    items = items.filter((s) => s.category === category.value)
  }
  if (onlyStandardProfile.value) {
    items = items.filter(runsOnStandardProfile)
  }
  return sortItems(items)
})

const filteredQueries = computed(() => {
  let items = [...queries.value]
  const q = norm(query.value).trim()
  if (q) {
    items = items.filter(
      (s) =>
        textMatches(s, q) ||
        norm(s.author).includes(q) ||
        s.tags.some((tag) => norm(tag).includes(q)),
    )
  }
  if (category.value) {
    items = items.filter((s) => s.category === category.value)
  }
  return sortItems(items)
})

const pluginCategories = computed(() => [
  ...new Set(plugins.value.map((p) => p.category)),
])
const widgetCategories = computed(() => [
  ...new Set(widgets.value.map((w) => w.category)),
])
const skillCategories = computed(() => [
  ...new Set(skills.value.map((s) => s.category)),
])
const queryCategories = computed(() => [
  ...new Set(queries.value.map((s) => s.category)),
])
const resultCount = computed(() => {
  if (activeTab.value === 'plugins') return filteredPlugins.value.length
  if (activeTab.value === 'themes') return filteredThemes.value.length
  if (activeTab.value === 'skills') return filteredSkills.value.length
  if (activeTab.value === 'queries') return filteredQueries.value.length
  return filteredWidgets.value.length
})

function buildInstallUrl(apiUrl: string, sha512: string): string | null {
  const host = misskeyHost.value.trim()
  if (!host) return null
  const cleanHost = host.replace(/^https?:\/\//, '').replace(/\/$/, '')
  return `https://${cleanHost}/install-extensions?url=${encodeURIComponent(apiUrl)}&hash=${sha512}`
}

// Reset category when switching tabs.
// sync: URL から tab と category を同時に流し込む際、後から入れた category が消えないように
watch(
  activeTab,
  () => {
    category.value = ''
    query.value = ''
    onlyMisskeyWeb.value = false
    onlyStandardProfile.value = false
  },
  { flush: 'sync' },
)

function findPlugin(id: string) {
  return computed(() => plugins.value.find((p) => p.id === id) ?? null)
}

function findTheme(id: string) {
  return computed(() => themes.value.find((t) => t.id === id) ?? null)
}

function findWidget(id: string) {
  return computed(() => widgets.value.find((w) => w.id === id) ?? null)
}

function findSkill(id: string) {
  return computed(() => skills.value.find((s) => s.id === id) ?? null)
}

function findQuery(id: string) {
  return computed(() => queries.value.find((s) => s.id === id) ?? null)
}

function retry() {
  error.value = false
  load()
}

export function useStore() {
  if (!loaded.value && !error.value) load()
  return {
    plugins,
    themes,
    widgets,
    skills,
    queries,
    loaded,
    error,
    retry,
    activeTab,
    query,
    category,
    sort,
    onlyMisskeyWeb,
    onlyStandardProfile,
    misskeyHost,
    filteredPlugins,
    filteredThemes,
    filteredWidgets,
    filteredSkills,
    filteredQueries,
    pluginCategories,
    widgetCategories,
    skillCategories,
    queryCategories,
    resultCount,
    buildInstallUrl,
    findPlugin,
    findTheme,
    findWidget,
    findSkill,
    findQuery,
  }
}
