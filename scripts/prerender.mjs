import fs from 'node:fs/promises'
import { createServer } from 'vite'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { metadata, renderHead } from './seo-data.mjs'
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
try {
  const { default: App } = await server.ssrLoadModule('/src/App.tsx')
  const template = await fs.readFile('dist/index.html','utf8')
  if (!template.includes('<div id="root"></div>')) throw new Error('Missing prerender target')
  for(const [pathname,page] of Object.entries(metadata)){
    // Keep Vite's generated assets; replace all editorial head data together.
    const assetTags = [...template.matchAll(/<(?:script|link)\b[^>]*(?:src|href)="\/assets\/[^>]+>(?:<\/script>)?/g)].map(m=>m[0]).join('\n')
    const html = `<!doctype html><html lang="en"><head>${renderHead(page)}\n${assetTags}</head><body><div id="root">${renderToString(createElement(App,{pathname}))}</div></body></html>`
    await fs.mkdir('dist'+pathname,{recursive:true})
    await fs.writeFile('dist'+pathname+'index.html',html)
  }
  console.log(`Prerendered ${Object.keys(metadata).length} complete pages with unique metadata and structured data.`)
} finally { await server.close() }
