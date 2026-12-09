import { createRouter, createWebHistory } from 'vue-router'
import StorePage from '@/pages/StorePage.vue'
import { firstParam } from '@/composables/storeQuery'
import { LOCALE_PREFIX_PATTERN, localeOf } from '@/i18n'

const prefix = `/:locale(${LOCALE_PREFIX_PATTERN})?`

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: `${prefix}/`, name: 'store', component: StorePage },
    {
      path: `${prefix}/plugins/:id`,
      component: () => import('@/pages/PluginDetail.vue'),
    },
    {
      path: `${prefix}/themes/:id`,
      component: () => import('@/pages/ThemeDetail.vue'),
    },
    {
      path: `${prefix}/widgets/:id`,
      component: () => import('@/pages/WidgetDetail.vue'),
    },
    {
      path: `${prefix}/skills/:id`,
      component: () => import('@/pages/SkillDetail.vue'),
    },
    {
      path: `${prefix}/queries/:id`,
      component: () => import('@/pages/QueryDetail.vue'),
    },
    { path: '/:pathMatch(.*)*', component: () => import('@/pages/NotFound.vue') },
  ],
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    // 同じ一覧の中での絞り込み (検索の打鍵など) では動かさない
    if (to.path === from.path && firstParam(to.query.tab) === firstParam(from.query.tab)) return
    return { top: 0 }
  },
})

router.afterEach((to) => {
  document.documentElement.lang = localeOf(to.params.locale)
})

export default router
