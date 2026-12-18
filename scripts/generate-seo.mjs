import fs from 'node:fs'
import { metadata, renderHead, origin, escapeHtml } from './seo-data.mjs'
fs.writeFileSync('src/content/search-metadata.json',JSON.stringify(metadata,null,2)+'\n')
fs.writeFileSync('index.html',`<!doctype html>\n<html lang="en"><head>\n${renderHead(metadata['/'])}\n</head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>\n`)
fs.writeFileSync('public/robots.txt',`User-agent: *\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`)
fs.writeFileSync('public/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.values(metadata).map(page=>`<url><loc>${escapeHtml(page.canonical)}</loc></url>`).join('\n')}\n</urlset>\n`)
