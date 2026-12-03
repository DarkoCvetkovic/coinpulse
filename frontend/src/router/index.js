import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import LoginPage from '../pages/LoginPage.vue'
import DashboardPage from '../pages/DashboardPage.vue'
import MarketsPage from '../pages/MarketsPage.vue'
import TradePage from '../pages/TradePage.vue'
import ComparePage from '../pages/ComparePage.vue'
import ApiExplorerPage from '../pages/ApiExplorerPage.vue'
import FilesPage from '../pages/FilesPage.vue'
import DynamicPage from '../pages/DynamicPage.vue'
import CoinFormPage from '../pages/CoinFormPage.vue'
import NotFoundPage from '../pages/NotFoundPage.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.meta.publicView && to.path !== from.path) return { top: 0 }
  },
  routes: [
    {
      path: '/',
      name: 'public-market',
      component: () => import('../pages/PublicMarket.vue'),
      meta: { hideChrome: true, publicView: true },
    },
    ...[
      '/asset/:symbol',
      '/briefing',
      '/guide',
      '/movers',
      '/converter',
      '/news',
      ...informationPages.map((p) => p.path),
    ].map((path) => ({
      path,
      component: () => import('../pages/PublicMarket.vue'),
      meta: { hideChrome: true, publicView: true },
    })),
    {
      path: '/login',
      name: 'login',
      component: LoginPage,
      meta: { hideChrome: true, guestOnly: true },
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: DashboardPage,
      meta: { requiresAuth: true },
    },
    {
      path: '/markets',
      name: 'markets',
      component: MarketsPage,
      meta: { requiresAuth: true },
    },
    {
      path: '/trade',
      name: 'trade',
      component: TradePage,
      meta: { requiresAuth: true },
    },
    {
      path: '/compare',
      name: 'compare',
      component: ComparePage,
      meta: { requiresAuth: true },
    },
    {
      path: '/api-explorer',
      name: 'api-explorer',
      component: ApiExplorerPage,
      meta: { requiresAuth: true },
    },
    {
      path: '/files',
      name: 'files',
      component: FilesPage,
      meta: { requiresAuth: true },
    },
    {
      path: '/dynamic',
      name: 'dynamic',
      component: DynamicPage,
      meta: { requiresAuth: true },
    },
    {
      path: '/coins/new',
      name: 'coin-new',
      component: CoinFormPage,
      meta: { requiresAuth: true, requiresAdmin: true },
    },
    {
      path: '/coins/:id/edit',
      name: 'coin-edit',
      component: CoinFormPage,
      meta: { requiresAuth: true, requiresAdmin: true },
    },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundPage },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.meta.requiresAdmin && !auth.isAdmin) {
    return { name: 'dashboard' }
  }
  if (to.meta.guestOnly && auth.isAuthenticated) {
    return { name: 'dashboard' }
  }
})

export default router
import { marketPages, informationPages, assetPage } from '../marketPages'
import assets from '../assets/asset-directory.json'

router.afterEach((route) => {
  const path = route.path.replace(/\/$/, '') || '/'
  const coin = assets.find((c) => path === '/asset/' + c.symbol)
  const page =
    [...marketPages, ...informationPages].find((p) => path === p.path) || (coin && assetPage(coin))
  document.title = page ? page.title + ' | Crypto Price Trail' : 'Crypto Price Trail'
  for (const [selector, tag, attributes] of [
    ['meta[name="description"]', 'meta', { name: 'description', content: page?.description }],
    [
      'link[rel="canonical"]',
      'link',
      {
        rel: 'canonical',
        href:
          page && import.meta.env.VITE_PUBLIC_SITE_URL + path.slice(1) + (path === '/' ? '' : '/'),
      },
    ],
  ]) {
    let element = document.head.querySelector(selector)
    if (!page) {
      element?.remove()
      continue
    }
    if (!element) {
      element = document.createElement(tag)
      document.head.append(element)
    }
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value)
  }
})
