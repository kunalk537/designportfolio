import fs from 'node:fs'
import assert from 'node:assert/strict'
import { metadata, projects, allProjects, origin } from './seo-data.mjs'
const sitemap=fs.readFileSync('dist/sitemap.xml','utf8')
const robots=fs.readFileSync('dist/robots.txt','utf8')
assert.match(robots,/User-agent: OAI-SearchBot\nAllow: \//)
assert.match(robots,/User-agent: \*\nAllow: \//)
assert.match(robots,/Sitemap: https:\/\/kunalsk.com\/sitemap.xml/)
for(const [path,page] of Object.entries(metadata)){
 const html=fs.readFileSync('dist'+path+'index.html','utf8')
 assert.ok(html.includes(`<link rel="canonical" href="${page.canonical}"`),`Canonical: ${path}`)
 assert.ok(sitemap.includes(`<loc>${page.canonical}</loc>`),`Sitemap: ${path}`)
 assert.equal((html.match(/<h1(?:\s|>)/g)||[]).length,1,`One primary heading: ${path}`)
 assert.ok(html.includes('type="module"')&&html.includes('/assets/'),`Hydration assets: ${path}`)
 assert.doesNotMatch(html,/name="keywords"|noindex/)
 const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
 const person=schema['@graph'].find(n=>n['@type']==='Person')
 assert.equal(person.url,origin+'/')
 assert.equal(person.jobTitle,'Electrical engineering student')
 if(path!=='/'){
  const project=allProjects.find(p=>path===`/projects/${p.id}/`)
  assert.ok(project)
  assert.ok(html.includes(project.title),`Project content without JS: ${path}`)
  assert.ok(!schema['@graph'].some(n=>n['@type']==='ProfilePage'),`No inherited homepage schema: ${path}`)
  assert.equal(schema['@graph'].find(n=>n['@type']==='WebPage').url,page.canonical)
  assert.equal(schema['@graph'].find(n=>n['@type']==='BreadcrumbList').itemListElement[1].item,page.canonical)
  if(project.status==='coming-soon') assert.ok(html.includes('coming soon'),`Coming soon content: ${path}`)
  else assert.ok(schema['@graph'].find(n=>n['@type']==='CreativeWork').image.length>0)
 }
 for(const src of [...html.matchAll(/(?:src|poster)="(\/[^"?#]+)(?:[?#][^"]*)?"/g)].map(m=>m[1])) assert.ok(fs.existsSync('dist'+decodeURIComponent(src)),`Missing asset: ${src}`)
 assert.ok(fs.existsSync('dist'+new URL(page.image).pathname),`Social image: ${path}`)
}
const text=fs.readFileSync('dist/llms.txt','utf8')
for(const p of projects)assert.ok(text.includes(`${origin}/projects/${p.id}/`))
assert.match(fs.readFileSync('dist/llms-full.txt','utf8'),/https:\/\/kunalsk.com\/rift3.mp4/)
assert.equal(new Set(Object.values(metadata).map(m=>m.title)).size,Object.keys(metadata).length)
assert.equal((sitemap.match(/<url>/g)||[]).length,Object.keys(metadata).length)
console.log('Search checks passed: unique titles, canonical URLs, social images, per-page schema, breadcrumbs, complete sitemap, crawler access, prerendered content, local assets, and AI source links.')
