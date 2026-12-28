import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { flushSync } from 'react-dom'
import { profile } from './content/profile'
import searchMetadata from './content/search-metadata.json'
import { projects, type MediaInput, type Project } from './content/projects'
import { BookTrail } from './ui/BookTrail'
import './notebook.css'

function HeadingReveal({ children }: { children: string; variant?: 'name' | 'title' }) {
  return <span className="heading-reveal">{children.split(/(\s+)/).map((part, index) => /\s+/.test(part) ? part : <span className="arrival-word" key={index} style={{ '--arrival': ((index * 47 + 29) % 170) + 'ms' } as CSSProperties}>{part}</span>)}</span>
}

const displayImage = (src: string) => /\.(png|jpe?g)$/i.test(src) ? src.replace(/^\//, '/optimized/').replace(/\.(png|jpe?g)$/i, '.webp') : src

const imageDrawings = [
    { src: '/wireframe-mechanical-source.png', width: 1024, height: 945, viewBox: '20 0 440 400' },
    { src: '/wireframe-mechanical-source.png', width: 1024, height: 945, viewBox: '700 5 315 440' },
    { src: '/wireframe-mechanical-source.png', width: 1024, height: 945, viewBox: '425 675 280 265' },
    { src: '/wireframe-pcb-source.png', width: 1024, height: 687, viewBox: '0 20 340 630' },
    { src: '/wireframe-pcb-source.png', width: 1024, height: 687, viewBox: '690 20 330 660' },
]

const equations = ['F = ma', 'V = IR', 'τ = Iα', '∇ · B = 0', 'E = ½mv²', 'P = IV', 'Q = CV', 'v = fλ', 'p = mv', 'ω = 2πf', 'E = mc²', 'PV = nRT', 'f = 1/T', 'a² + b² = c²', 'ΔV = IR', 'W = Fd']

function Equation({ index, className = '' }: { index: number; className?: string }) {
  return <span className={`equation ${className}`} aria-hidden="true" style={{ '--equation-phase': `${-(index * 1.37 + 3)}s`, '--equation-x': `${3 + (index * 37) % 86}%`, '--equation-y': `${4 + (index * 29) % 91}%` } as CSSProperties}>
    {equations[index % equations.length].split(' ').map((token, part) => <span className="equation-token" key={part} style={{ '--token': part } as CSSProperties}>{token}</span>)}
  </span>
}

function BackgroundDrawings() {
  return <div className="engineering-background" aria-hidden="true">
    <svg className="wireframe-defs" width="0" height="0" focusable="false"><defs><filter id="wireframe-ink" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.46  0 0 0 0 0.325  0 0 0 0 0.65  4 -8 4 0 0" /></filter></defs></svg>
    {imageDrawings.map((drawing, index) => <svg className={`drawing-image drawing-image-${index + 1}`} key={drawing.viewBox} viewBox={drawing.viewBox} overflow="hidden" focusable="false"><image href={drawing.src} x="0" y="0" width={drawing.width} height={drawing.height} filter="url(#wireframe-ink)" /></svg>)}
    {Array.from({ length: equations.length }, (_, index) => <Equation key={index} index={index} className="equation-scattered" />)}
  </div>
}

function normalize(item: MediaInput) {
  const media = typeof item === 'string' ? { src: item } : item
  return { ...media, src: displayImage(media.src), poster: 'poster' in media && media.poster ? displayImage(media.poster) : undefined, video: media.type === 'video' || /\.(mp4|webm)$/i.test(media.src) }
}

function VideoPreview({ src, poster, label }: { src: string; poster?: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const userPaused = useRef(false)
  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !userPaused.current) video.play().catch(() => {})
      else video.pause()
    }, { threshold: 0.55 })
    observer.observe(video)
    return () => { observer.disconnect(); video.pause() }
  }, [src])
  return <video ref={ref} src={src} poster={poster} muted loop playsInline controls controlsList="nofullscreen" preload="metadata" aria-label={label} onPointerDown={() => { userPaused.current = true }} />
}

function Gallery({ project }: { project: Project }) {
  const [index, setIndex] = useState(0)
  const [pending, setPending] = useState(false)
  const request = useRef(0)
  const desiredIndex = useRef(0)
  const media = normalize(project.media[index])
  const select = (value: number) => {
    desiredIndex.current = value
    const selection = ++request.current
    if (value === index) { setPending(false); return }
    const next = normalize(project.media[value])
    const src = next.video ? next.poster : next.src
    const commit = () => {
      if (selection !== request.current) return
      setIndex(value)
      setPending(false)
    }
    if (!src) { commit(); return }
    setPending(true)
    const image = new Image()
    image.decoding = 'async'
    image.onload = () => { image.decode().catch(() => {}).then(commit) }
    image.onerror = commit
    image.src = src
  }
  const move = (direction: number) => select((desiredIndex.current + direction + project.media.length) % project.media.length)
  useEffect(() => () => { request.current++ }, [])
  useEffect(() => {
    const next = normalize(project.media[(index + 1) % project.media.length])
    const src = next.video ? next.poster : next.src
    if (src) { const image = new Image(); image.decoding = 'async'; image.src = src }
  }, [index, project])
  const visual = () => media.video
    ? <VideoPreview key={media.src} src={media.src} poster={media.poster} label={media.alt ?? `${project.title} demonstration`} />
    : <img key={media.src} src={media.src} alt={media.alt ?? `${project.title}: ${media.caption ?? `view ${index + 1}`}`} loading="eager" decoding="async" />
  const controls = <div className="gallery-controls"><span>{media.caption ?? project.title}</span><div><button type="button" onClick={() => move(-1)} aria-label={`Previous image for ${project.title}`}>←</button><span aria-live="polite">{index + 1} / {project.media.length}</span><button type="button" onClick={() => move(1)} aria-label={`Next image for ${project.title}`}>→</button></div></div>
  return <div className={`gallery${pending ? ' is-pending' : ''}`} aria-busy={pending} onKeyDown={event => {
    if ((event.target as Element).closest('video')) return
    if (event.key === 'ArrowRight') { event.preventDefault(); move(1) }
    if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1) }
  }}>
    <div className={`media-frame ${media.video ? 'is-video' : ''}`}>
      <div className="gallery-visual"><div className="gallery-slide media-transition" key={media.src}>{visual()}</div></div>
    </div>
    {controls}
    <div className="thumbnails" aria-label={`${project.title} views`}>{project.media.map((item, mediaIndex) => {
      const thumb = normalize(item)
      return <button type="button" key={thumb.src} aria-label={`Show ${project.title} ${thumb.video ? 'video' : 'image'} ${mediaIndex + 1}`} aria-pressed={index === mediaIndex} onClick={() => select(mediaIndex)}>
        {thumb.video ? <><img src={thumb.poster} alt="" loading="lazy" /><span className="play-icon" aria-hidden="true">▶</span></> : <img src={thumb.src} alt="" loading="lazy" />}
      </button>
    })}</div>
  </div>
}

function MaterialText({ children }: { children: string }) {
  return <>{children.split(/(\s+)/).map((part, index) => /\s+/.test(part) ? part : <span className="arrival-word" key={index} style={{ '--arrival': ((index * 61 + children.length * 7) % 210) + 'ms' } as CSSProperties}>{part}</span>)}</>
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const upcoming = project.status === 'coming-soon'
  const cover = project.media.length ? normalize(project.media[0]) : null
  return <article className={`project-entry project-${project.id}${upcoming ? ' is-upcoming' : ''}`} id={`title-${project.id}`} aria-labelledby={`heading-${project.id}`}>
    <a className="project-entry-link" href={`/projects/${project.id}/`}>
      {upcoming ? <figure className="project-figure"><div className="entry-media coming-soon-preview"><span>coming soon</span></div></figure> : cover && <figure className="project-figure"><div className="entry-media"><img className="cover-image" src={cover.video ? cover.poster : cover.src} alt={cover.alt ?? project.title} loading={index < 2 ? 'eager' : 'lazy'} decoding="async" /></div>{project.id === 'semiconductor' && <span className="publication-sticker">accepted</span>}</figure>}
      <div className="entry-copy">
        <h3 id={`heading-${project.id}`}>{project.title}</h3>
      </div>
    </a>
    <Equation index={index + 3} className="equation-project" />
  </article>
}

function SocialLinks() {
  return <div className="social-links" aria-label="Contact and profiles">
    <a className="icon-link goodreads-link" href={profile.links.goodreads} target="_blank" rel="noreferrer" aria-label="kunal kaushik on Goodreads"><svg viewBox="-1.5 -1.5 27 27" fill="currentColor" aria-hidden="true"><path d="M17.346.026c.422-.083.859.037 1.179.325.346.284.55.705.557 1.153-.023.457-.247.88-.612 1.156l-2.182 1.748a.601.601 0 0 0-.255.43.52.52 0 0 0 .11.424 5.886 5.886 0 0 1 .832 6.58c-1.394 2.79-4.503 3.99-7.501 2.927a.792.792 0 0 0-.499-.01c-.224.07-.303.18-.453.383l-.014.02-.941 1.254s-.792.985.457.935c3.027-.119 3.817-.119 5.439-.01 2.641.18 3.806 1.903 3.806 3.275 0 1.623-1.036 3.383-3.809 3.383a117.46 117.46 0 0 0-5.517-.03c-.31.005-.597.013-.835.02-.228.006-.41.011-.52.011-.712 0-1.648-.186-1.66-1.068-.008-.729.624-1.12 1.11-1.172.43-.045.815.007 1.24.064.252.034.518.07.815.088.185.011.366.025.552.038.53.038 1.102.08 1.926.087.427.005.759.01 1.025.015.695.012.941.016 1.28-.015 1.248-.112 1.832-.61 1.832-1.376 0-.805-.584-1.264-1.698-1.414-1.564-.213-2.33-.163-3.72-.074a87.66 87.66 0 0 1-1.669.095c-.608.029-2.449.026-2.682-1.492-.053-.416-.073-1.116.807-2.325l.75-1.003c.36-.49.582-.898.053-1.559 0 0-.39-.468-.52-.638-1.215-1.587-1.512-4.08-.448-6.114 1.577-3.011 5.4-4.26 8.37-2.581.253.143.438.203.655.163.201-.032.27-.167.363-.344.02-.04.042-.082.067-.126.004-.01.241-.465.535-1.028l.734-1.41a1.493 1.493 0 0 1 1.041-.785ZM9.193 13.243c1.854.903 3.912.208 5.254-2.47 1.352-2.699.827-5.11-1.041-6.023C10.918 3.537 8.81 5.831 8.017 7.41c-1.355 2.698-.717 4.886 1.147 5.818Z" /></svg><span className="icon-tooltip" aria-hidden="true">Goodreads</span></a>
    <a className="icon-link" href={profile.links.emailHref} aria-label="Email kunal kaushik"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1" /><path d="m3 6 9 7 9-7" /></svg><span className="icon-tooltip" aria-hidden="true">Email</span></a>
    <a className="icon-link" href={profile.links.github} target="_blank" rel="noreferrer" aria-label="kunal kaushik on GitHub"><svg viewBox="0 0 19 19" aria-hidden="true"><use href="/icons.svg#github-icon" /></svg><span className="icon-tooltip" aria-hidden="true">GitHub</span></a>
    <a className="icon-link" href={profile.links.linkedin} target="_blank" rel="noreferrer" aria-label="kunal kaushik on LinkedIn"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.5 8A1.75 1.75 0 1 0 5.5 4.5 1.75 1.75 0 0 0 5.5 8ZM4 10h3v10H4zm5.5 0h2.9v1.4c.6-1 1.6-1.7 3.2-1.7 3.1 0 3.9 2 3.9 4.6V20h-3v-5c0-1.4-.1-2.6-1.7-2.6s-2.3 1-2.3 2.6v5h-3z" /></svg><span className="icon-tooltip" aria-hidden="true">LinkedIn</span></a>
    <a className="icon-link" href={profile.links.twitter} target="_blank" rel="noreferrer" aria-label="kunal kaushik on X"><svg viewBox="0 0 19 19" aria-hidden="true"><use href="/icons.svg#x-icon" /></svg><span className="icon-tooltip" aria-hidden="true">X</span></a>
  </div>
}

function ProjectPage({ project }: { project: Project }) {
  const next = projects.find(item => item.order > project.order && item.status !== 'coming-soon')
  return <main className="page project-page">
    <BackgroundDrawings />
    <nav className="project-nav" aria-label="Project navigation"><a href={`/#title-${project.id}`}>← Back to projects</a></nav>
    <header className="project-page-header"><p className="eyebrow">{project.category} · {project.stage}</p><h1><HeadingReveal>{project.title}</HeadingReveal></h1><p className="project-page-summary"><MaterialText>{project.summary}</MaterialText></p></header>
    <div className="project-expanded">
      {project.media.length > 0 ? <Gallery project={project} /> : <aside className="evidence-note"><span className="eyebrow">Project record</span><p>{project.id === 'bldc' ? 'Schematic-stage design. Input range is a design target; fabricated hardware and measured controller performance are not yet claimed.' : 'Contact me to discuss the design decisions and testing.'}</p></aside>}
      <div className="project-copy"><p className="eyebrow">{project.context ?? 'Independent engineering project'}</p><p className="contribution"><MaterialText>{project.outcome ?? ''}</MaterialText></p>
      {project.highlights && <ul className="highlights">{project.highlights.map(item => <li key={item}><MaterialText>{item}</MaterialText></li>)}</ul>}<p className="tools">{project.tags.join(' · ')}</p>
      {project.links?.map(link => <a key={link.href} href={link.href} target="_blank" rel="noreferrer">{link.label} ↗</a>)}</div>
    </div>
    <nav className="project-nav bottom-nav" aria-label="More projects"><a href={`/#title-${project.id}`}>← All projects</a>{next && <a href={`/projects/${next.id}/`}>Next: <span className="project-title">{next.title}</span> →</a>}</nav>
  </main>
}

function ComingSoonPage({ project }: { project: Project }) {
  return <main className="page project-page coming-soon-page">
    <BackgroundDrawings />
    <nav className="project-nav" aria-label="Project navigation"><a href={`/#title-${project.id}`}>← Back to projects</a></nav>
    <div className="coming-soon-content"><h1>{project.title}</h1><p>coming soon</p><div className="coming-soon-mark" aria-hidden="true"><span /><span /><span /></div></div>
  </main>
}

export default function App({ pathname = typeof window === 'undefined' ? '/' : window.location.pathname }: { pathname?: string } = {}) {
  const [route, setRoute] = useState(pathname)
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const doc = document as Document & { startViewTransition?: (update: () => void) => { finished: Promise<void>; skipTransition: () => void } }
    let active: { skipTransition: () => void } | undefined
    const show = (url: URL, push: boolean) => {
      active?.skipTransition()
      const update = () => {
        if (push) history.pushState(null, '', url.pathname + url.search + url.hash)
        flushSync(() => setRoute(url.pathname))
        const target = url.hash ? document.getElementById(decodeURIComponent(url.hash.slice(1))) : null
        if (target) target.scrollIntoView({ behavior: 'instant', block: 'start' })
        else window.scrollTo({ top: 0, behavior: 'instant' })
      }
      if (doc.startViewTransition && !motion.matches) {
        const transition = doc.startViewTransition(update)
        active = transition
        transition.finished.catch(() => {}).finally(() => { if (active === transition) active = undefined })
      } else update()
    }
    const click = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !(event.target instanceof Element)) return
      const link = event.target.closest<HTMLAnchorElement>('a[href]')
      if (!link || link.target || link.hasAttribute('download')) return
      const url = new URL(link.href)
      if (url.origin !== location.origin || url.pathname === location.pathname || !(url.pathname === '/' || /^\/projects\/[^/]+\/$/.test(url.pathname))) return
      event.preventDefault(); show(url, true)
    }
    const back = () => show(new URL(location.href), false)
    document.addEventListener('click', click); window.addEventListener('popstate', back)
    return () => { active?.skipTransition(); document.removeEventListener('click', click); window.removeEventListener('popstate', back) }
  }, [])
  const published = projects.filter(project => project.status !== 'coming-soon')
  const projectId = route.match(/^\/projects\/([^/]+)\/?$/)?.[1]
  const selected = projects.find(project => project.id === projectId)
  useEffect(() => {
    const pages = searchMetadata as Record<string, { title: string; description: string; canonical: string; image: string; imageAlt: string; schema: unknown }>
    const page = pages[route.endsWith('/') ? route : route + '/']
    if (!page) { document.title = 'Page not found | kunal kaushik'; return }
    document.title = 'kunal kaushik'
    const updateMeta = (attribute: 'name' | 'property', key: string, content: string) => {
      let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)
      if (!element) { element = document.createElement('meta'); element.setAttribute(attribute,key); document.head.appendChild(element) }
      element.content = content
    }
    updateMeta('name','description',page.description)
    for (const [key,value] of Object.entries({ 'og:title':page.title, 'og:description':page.description, 'og:url':page.canonical, 'og:image':page.image, 'og:image:alt':page.imageAlt })) updateMeta('property',key,value)
    for (const [key,value] of Object.entries({ 'twitter:title':page.title, 'twitter:description':page.description, 'twitter:image':page.image, 'twitter:image:alt':page.imageAlt })) updateMeta('name',key,value)
    const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (canonical) canonical.href = page.canonical
    const schema = document.head.querySelector<HTMLScriptElement>('script[type="application/ld+json"]')
    if (schema) schema.textContent = JSON.stringify(page.schema)
  }, [selected, route])
  if (selected) return selected.status === 'coming-soon' ? <ComingSoonPage key={selected.id} project={selected} /> : <ProjectPage key={selected.id} project={selected} />
  if (route !== '/') return <main className="page project-page"><a href="/">← Back to projects</a><h1>Project not found</h1></main>
  return <>
    <a className="skip-link" href="#work">Skip to projects</a>
    <main className="page"><BackgroundDrawings /><BookTrail />
      <nav className="site-nav" aria-label="Main navigation">
        <a className="wordmark" href="/" aria-label="kunal kaushik home">k<span>k</span></a>
        <SocialLinks />
      </nav>
      <header className="intro">
        <div className="intro-copy">
          <h1 className="name-writing">{profile.name}</h1>
          <ul className="intro-facts">
            <li><strong>electrical engineering</strong> student at the <a href="https://ece.illinois.edu/" target="_blank" rel="noreferrer"><strong>university of illinois urbana-champaign</strong></a></li>
            <li>building <strong>venus traversal robots</strong> at the <a href="https://publish.illinois.edu/novelmobilerobotslab/" target="_blank" rel="noreferrer"><strong>novel mobile robotics laboratory</strong></a></li>
            <li>worked on robots from a <strong>self-balancing humanoid</strong> to an <strong>ftc competition bot</strong></li>
            <li>designing <strong>custom pcbs</strong> for robots, wearables, and electric race cars</li>
            <li><strong>computer vision</strong> research on semiconductor wafers, accepted in <a href="https://www.springer.com/journal/170" target="_blank" rel="noreferrer"><strong>ijamt</strong></a></li>
            <li><span className="book-fact">currently reading <a href={profile.book.href} target="_blank" rel="noreferrer"><strong>{profile.book.title.toLowerCase()}</strong></a> by {profile.book.author.toLowerCase()}</span></li>
          </ul>
        </div>
        <figure className="portrait"><img src={displayImage(profile.portrait)} alt={profile.name} fetchPriority="high" decoding="async" /></figure>
      </header>
      <section id="work" aria-label="Projects">
        <div className="project-list">{[...published, ...projects.filter(project => project.status === 'coming-soon')].map((project,index) => <ProjectCard key={project.id} project={project} index={index} />)}</div>
      </section>
      <footer><div className="footer-bottom"><a className="text-version-link" href="/ai/">llm text portfolio</a><span>© {new Date().getFullYear()} {profile.name}</span></div></footer>
    </main>
  </>
}
