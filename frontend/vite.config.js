import { defineConfig, loadEnv } from 'vite'
import { marketHtml } from './marketHtml.js'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_')
  const site = new URL(env.VITE_PUBLIC_SITE_URL || 'https://darkocvetkovic.github.io/crypto-price-trail/')
  if (!site.pathname.endsWith('/')) site.pathname += '/'
  return {
    plugins: [vue(), marketHtml(site.origin)],
    base: mode === 'production' ? site.pathname : '/',
    define: { 'import.meta.env.VITE_PUBLIC_SITE_URL': JSON.stringify(site.href) },
  }
})
