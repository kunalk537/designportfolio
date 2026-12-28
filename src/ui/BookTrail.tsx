import { useEffect, useRef, useState } from 'react'
import { clearTrail } from './clearTrail'
import { flourish, type Point } from './flourish'

/** Faint background arrow wandering from the "currently reading" line up to the Goodreads icon. */
export function BookTrail() {
  const ref = useRef<SVGSVGElement>(null)
  const [paths, setPaths] = useState<{ line: string; head: string }>()
  useEffect(() => {
    const page = ref.current?.parentElement
    const fact = page?.querySelector('.book-fact')
    const icon = page?.querySelector('.goodreads-link')
    if (!page || !fact || !icon) return
    const draw = () => {
      const origin = page.getBoundingClientRect()
      const lines = fact.getClientRects()
      const text = lines[lines.length - 1]
      const goal = icon.getBoundingClientRect()
      const start: Point = [text.right - origin.left + 10, (text.top + text.bottom) / 2 - origin.top + 1]
      const end: Point = [(goal.left + goal.right) / 2 - origin.left, goal.bottom - origin.top + 4]
      const samples = flourish(start, end)
      clearTrail(page, samples)
      const at = ([x, y]: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`
      const tip = samples[samples.length - 1]
      const back = samples[samples.length - 12]
      const angle = Math.atan2(tip[1] - back[1], tip[0] - back[0])
      const barb = (turn: number) => at([tip[0] - 13 * Math.cos(angle + turn), tip[1] - 13 * Math.sin(angle + turn)])
      setPaths({ line: 'M' + samples.map(at).join('L'), head: `M${barb(.48)}L${at(tip)}L${barb(-.48)}` })
    }
    const observer = new ResizeObserver(draw)
    observer.observe(page)
    observer.observe(fact)
    return () => observer.disconnect()
  }, [])
  return <svg ref={ref} className="book-trail" aria-hidden="true">{paths && <><path className="book-trail-line" d={paths.line} pathLength={1} /><path className="book-trail-head" d={paths.head} /></>}</svg>
}
