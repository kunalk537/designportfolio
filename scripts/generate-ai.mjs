import fs from 'node:fs'
import { profile } from '../src/content/profile.ts'
import { allProjects, projects, origin, escapeHtml, person } from './seo-data.mjs'
const absolute = path => new URL(path,origin).href
const identity = `# kunal kaushik\n\nOfficial portfolio: ${origin}/\n\nElectrical engineering student at the University of Illinois Urbana-Champaign (UIUC), with a minor in computer science. Builds custom PCBs, embedded electronics, and robotic systems. Seeking jobs in electrical hardware, embedded systems, and robotics.\n\nEducation: ${profile.education.degree}, ${profile.education.school} (${profile.education.period})\nEmail: ${profile.links.email}\nLinkedIn: ${profile.links.linkedin}\nGitHub: ${profile.links.github}\n`
const pending = allProjects.filter(p=>p.status==='coming-soon')
const links = projects.map(p=>`- [${p.title}](${origin}/projects/${p.id}/): ${p.summary}`).join('\n')
const note = 'Project outcomes are reported by the portfolio owner. Design targets, prototypes, simulations, and demonstrated results are distinguished in each project.'
const summary = `${identity}\n## Published project pages\n\n${links}\n\n## Documentation coming soon\n\n${pending.map(p=>'- '+p.title+' — documentation coming soon.').join('\n')}\n\n## Complete source\n\n- [Detailed project descriptions](${origin}/llms-full.txt)\n- [Readable portfolio overview](${origin}/ai/)\n- [Sitemap](${origin}/sitemap.xml)\n\n${note}\n`
const full = `${identity}\n## Published engineering projects\n\n${projects.map(p=>`### ${p.title}\n\nCanonical source: ${origin}/projects/${p.id}/\nCategory: ${p.category}\nStage: ${p.stage}\n${p.context?'Role and organization: '+p.context+'\n':''}\n${p.summary}\n\nMy contribution: ${p.outcome}\n\n${(p.highlights||[]).map(h=>'- '+h).join('\n')}\n\nTechnologies: ${p.tags.join(', ')}\n\nEvidence and media:\n${p.media.map(m=>{const item=typeof m==='string'?{src:m}:m;return '- '+absolute(item.src)+(item.caption?' — '+item.caption:'')}).join('\n')}`).join('\n\n')}\n\n## Documentation coming soon\n\n${pending.map(p=>'- '+p.title).join('\n')}\n\n${note}\n`
fs.mkdirSync('public/ai',{recursive:true})
fs.writeFileSync('public/llms.txt',summary)
fs.writeFileSync('public/llms-full.txt',full)
const e = escapeHtml
const description = 'Text-only portfolio of Kunal Kaushik, electrical engineering student at UIUC: robotics, custom PCBs, embedded systems, and computer vision projects.'
const pageUrl = `${origin}/ai/`
const schema = {'@context':'https://schema.org','@graph':[person,{'@type':'ProfilePage','@id':pageUrl+'#webpage',url:pageUrl,name:'Kunal Kaushik — text-only portfolio',description,inLanguage:'en',mainEntity:{'@id':person['@id']}}]}
const skills = [...new Set(projects.flatMap(p=>p.tags))]
const link = (href,label=href.replace(/^https:\/\/(www\.)?|\/$/g,'')) => `<a href="${e(href)}">${e(label)}</a>`
const facts = [
  ['Education',e(`${profile.education.degree}, ${profile.education.school} (${profile.education.period})`)],
  ['Skills',e(skills.join(', '))],
  ['Email',link('mailto:'+profile.links.email,profile.links.email)],
  ['LinkedIn',link(profile.links.linkedin)],
  ['GitHub',link(profile.links.github)],
  ['Website',link(origin+'/')],
]
const project = p => `<article id="${p.id}">
<h3>${e(p.title)}</h3>
<p class="meta">${e([p.context,p.stage].filter(Boolean).join(' · '))}</p>
<p>${e(p.summary)}</p>
<ul>
${[p.outcome,...(p.highlights||[])].filter(Boolean).map(h=>`<li>${e(h)}</li>`).join('\n')}
</ul>
<p class="meta">Skills: ${e(p.tags.join(', '))}<br>Photos and video: ${link(`${origin}/projects/${p.id}/`)}</p>
</article>`
fs.writeFileSync('public/ai/index.html',`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Kunal Kaushik — text-only portfolio</title>
<meta name="description" content="${e(description)}">
<meta name="robots" content="index, follow, max-snippet:-1">
<link rel="canonical" href="${pageUrl}">
<link rel="alternate" type="text/plain" href="${origin}/llms-full.txt" title="Plain-text file">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>
<style>
body{margin:0 auto;padding:48px 24px 80px;max-width:680px;background:#fff;color:#222;font:16px/1.65 Arial,Helvetica,sans-serif}
nav{display:flex;justify-content:space-between;margin-bottom:48px;font-size:14px}
h1{margin:0 0 8px;font-size:30px;line-height:1.2}
h2{margin:48px 0 0;padding-bottom:8px;border-bottom:1px solid #ddd;font-size:19px}
h3{margin:32px 0 2px;font-size:17px}
p{margin:8px 0}ul{margin:8px 0;padding-left:20px}li{margin:4px 0}
dl{display:grid;grid-template-columns:90px 1fr;gap:6px 16px;margin:24px 0 0}dt{color:#666}dd{margin:0;overflow-wrap:anywhere}
a{color:#603575;text-underline-offset:3px}.meta{color:#666;font-size:14px}
@media(max-width:480px){body{padding-top:28px}nav{margin-bottom:32px}dl{grid-template-columns:1fr;gap:0}dd{margin-bottom:10px}}
</style>
</head><body>
<nav><a href="/">← Back to portfolio</a><a href="/llms-full.txt">Plain .txt file</a></nav>
<main>
<h1>Kunal Kaushik</h1>
<p>Electrical engineering student at the University of Illinois Urbana-Champaign (UIUC), with a minor in computer science. Builds robots, custom PCBs, embedded electronics, and computer vision tools.</p>
<dl>
${facts.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('\n')}
</dl>
<h2>Projects</h2>
${projects.map(project).join('\n')}
<h2>In progress</h2>
<ul>
${pending.map(p=>`<li>${e(p.title)}</li>`).join('\n')}
</ul>
<h2>About this page</h2>
<p class="meta">Text-only version of kunalsk.com for AI assistants, search tools, and quick reading. ${e(note)}</p>
</main>
</body></html>
`)
