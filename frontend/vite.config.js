import { defineConfig } from 'vite'
import { marketHtml } from './marketHtml.js'
import vue from '@vitejs/plugin-vue'

// Production builds are served from https://darkocvetkovic.github.io/coinpulse/
export default defineConfig(({ mode }) => ({
  plugins: [vue(), marketHtml()],
  base: mode === 'production' ? '/coinpulse/' : '/',
}))
