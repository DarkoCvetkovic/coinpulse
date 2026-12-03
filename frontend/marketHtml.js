import fs from 'node:fs'
import { marketPages, informationPages, assetPage } from './src/marketPages.js'

const coins = JSON.parse(fs.readFileSync(new URL('./src/assets/asset-directory.json', import.meta.url)))
const pages = [...marketPages, ...informationPages, ...coins.map(assetPage)]
const escape = (value) =>
  value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
export function marketHtml(origin) {
  let base
  return {
    name: 'market-pages',
    apply: 'build',
    enforce: 'post',
    configResolved(config) {
      base = config.base
    },
    generateBundle(_, bundle) {
      const index = bundle['index.html']
      const template = index.source
      const href = (page) => base + page.path.slice(1) + (page.path === '/' ? '' : '/')
      const links = (items) =>
        items.map((p) => '<a href="' + href(p) + '">' + escape(p.title) + '</a>').join(' · ')
      this.emitFile({ type: 'asset', fileName: '404.html', source: template })
      for (const page of pages) {
        const directory =
          page.path === '/' ? '<h2>Tracked coins</h2>' + links(coins.map(assetPage)) : ''
        const html = template
          .replace(
            '<title>Crypto Price Trail</title>',
            '<title>' +
              escape(page.title) +
              ' | Crypto Price Trail</title><meta name="description" content="' +
              escape(page.description) +
              '"><link rel="canonical" href="' +
              origin +
              href(page) +
              '">'
          )
          .replace(
            '<div id="app"></div>',
            '<div id="app"><main><h1>' +
              escape(page.heading) +
              '</h1><p>' +
              escape(page.description) +
              '</p>' +
              directory +
              '<nav>' +
              links([...marketPages, ...informationPages]) +
              '</nav></main></div>'
          )
        if (page.path === '/') index.source = html
        else
          this.emitFile({
            type: 'asset',
            fileName: page.path.slice(1) + '/index.html',
            source: html,
          })
      }
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source:
          '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
          pages.map((p) => '<url><loc>' + origin + href(p) + '</loc></url>').join('') +
          '</urlset>',
      })
    },
  }
}
