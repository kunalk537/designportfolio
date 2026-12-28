import fs from 'node:fs'
import { profile } from '../src/content/profile.ts'
import { siteUrl } from '../src/content/site.ts'
export const origin = siteUrl
export const allProjects = fs.readdirSync('src/content/projects').filter(name => name.endsWith('.json')).map(name => JSON.parse(fs.readFileSync(`src/content/projects/${name}`, 'utf8'))).sort((a,b) => a.order-b.order)
export const projects = allProjects.filter(p => p.status !== 'coming-soon')
export const escapeHtml = value => String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const absolute = path => new URL(path,origin).href
const optimized = path => path.replace(/^\//,'/optimized/').replace(/\.(png|jpe?g)$/i,'.webp')
const personId = `${origin}/#kunal-kaushik`
export const person = { '@type':'Person', '@id':personId, name:profile.name, givenName:'Kunal', familyName:'Kaushik', url:`${origin}/`, image:absolute(optimized(profile.portrait)), description:'Electrical engineering student at the University of Illinois Urbana-Champaign, with a computer science minor, building embedded electronics, custom PCBs, and robotic systems.', jobTitle:'Electrical engineering student', affiliation:{'@type':'CollegeOrUniversity',name:profile.education.school,url:'https://illinois.edu/'}, email:`mailto:${profile.links.email}`, sameAs:[profile.links.github,profile.links.linkedin], knowsAbout:['Electrical engineering','Embedded systems','PCB design','CAN bus','Motor control','Robotics','Computer vision'] }
const website = {'@type':'WebSite','@id':`${origin}/#website`,url:`${origin}/`,name:profile.name,inLanguage:'en',publisher:{'@id':personId}}
const work = p => ({'@type':'CreativeWork','@id':`${origin}/projects/${p.id}/#project`,url:`${origin}/projects/${p.id}/`,name:p.title,description:[p.summary,p.outcome].filter(Boolean).join(' '),creator:{'@id':personId},inLanguage:'en',about:p.tags.map(name=>({'@type':'Thing',name})),image:p.media.map(m=>typeof m==='string'?{src:m}:m).map(m=>m.poster||(!/\.(mp4|webm)$/i.test(m.src)?m.src:null)).filter(Boolean).map(src=>absolute(optimized(src))),isPartOf:{'@id':`${origin}/#profile`}})
export const metadata = {}
metadata['/']={title:'kunal kaushik',description:'kunal kaushik, UIUC electrical engineering student: custom PCB design, embedded systems, motor control, robotics, and computer vision.',canonical:`${origin}/`,image:absolute('/social-preview.jpg'),imageAlt:'kunal kaushik — electrical engineering, embedded systems, and robotics at UIUC',schema:{'@context':'https://schema.org','@graph':[person,website,{'@type':'ProfilePage','@id':`${origin}/#profile`,url:`${origin}/`,name:'kunal kaushik — Engineering Portfolio',description:person.description,inLanguage:'en',isPartOf:{'@id':website['@id']},mainEntity:{'@id':personId},hasPart:projects.map(p=>({'@id':work(p)['@id'],name:p.title}))},...projects.map(work)]}}
for(const p of allProjects){const canonical=`${origin}/projects/${p.id}/`;const project=work(p);metadata[`/projects/${p.id}/`]={title:`${p.title} | kunal kaushik — Electrical Engineering`,description:p.summary,canonical,image:project.image[0]||absolute('/social-preview.jpg'),imageAlt:p.title,schema:{'@context':'https://schema.org','@graph':[person,website,{'@type':'WebPage','@id':canonical+'#webpage',url:canonical,name:p.title,description:p.summary,inLanguage:'en',isPartOf:{'@id':website['@id']},mainEntity:{'@id':project['@id']},breadcrumb:{'@id':canonical+'#breadcrumbs'}},project,{'@type':'BreadcrumbList','@id':canonical+'#breadcrumbs',itemListElement:[{'@type':'ListItem',position:1,name:'kunal kaushik',item:`${origin}/`},{'@type':'ListItem',position:2,name:p.title,item:canonical}]}]}}}
export function renderHead(page){return `<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>kunal kaushik</title>
<meta name="description" content="${escapeHtml(page.description)}" />
<meta name="author" content="kunal kaushik" />
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
<meta name="google-site-verification" content="mji-gkf_MkXGOoMiOGOepJiVLAm1FLaXGOqpLIne6fM" />
<meta name="theme-color" content="#242326" />
<link rel="canonical" href="${page.canonical}" />
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="icon" type="image/png" sizes="192x192" href="/favicon.png" />
<link rel="shortcut icon" href="/favicon.ico" />
<link rel="alternate" type="text/plain" href="${origin}/llms-full.txt" title="Engineering portfolio in plain text" />
<link rel="alternate" type="text/html" href="${origin}/ai/" title="Text-only portfolio for AI assistants and readers" />
<meta property="og:site_name" content="kunal kaushik" />
<meta property="og:title" content="${escapeHtml(page.title)}" />
<meta property="og:description" content="${escapeHtml(page.description)}" />
<meta property="og:type" content="website" />
<meta property="og:url" content="${page.canonical}" />
<meta property="og:locale" content="en_US" />
<meta property="og:image" content="${page.image}" />
<meta property="og:image:alt" content="${escapeHtml(page.imageAlt)}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${escapeHtml(page.title)}" />
<meta name="twitter:description" content="${escapeHtml(page.description)}" />
<meta name="twitter:image" content="${page.image}" />
<meta name="twitter:image:alt" content="${escapeHtml(page.imageAlt)}" />
<script type="application/ld+json">${JSON.stringify(page.schema).replaceAll('<','\\u003c')}</script>`}
