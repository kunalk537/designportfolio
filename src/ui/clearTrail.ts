import type { Point } from './flourish'

type Box = { left: number; top: number; right: number; bottom: number }

const GAP = 16
const STEP = 12
const REACH = 640

const overlaps = (a: Box, b: Box) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
const shifted = (box: Box, x: number, y: number): Box => ({ left: box.left + x, top: box.top + y, right: box.right + x, bottom: box.bottom + y })

/** Nudges background sketches and equations to the nearest spot the arrow doesn't pass through. */
export function clearTrail(page: Element, trail: Point[]) {
  const origin = page.getBoundingClientRect()
  const measure = (element: Element): Box => {
    const box = element.getBoundingClientRect()
    return { left: box.left - origin.left, top: box.top - origin.top, right: box.right - origin.left, bottom: box.bottom - origin.top }
  }
  const items = [...page.querySelectorAll<HTMLElement | SVGElement>('.engineering-background>.drawing-image,.engineering-background>.equation')]
  items.forEach(item => { item.style.translate = '' })
  const boxes = items.map(measure)
  const solid = [...page.querySelectorAll('.portrait,.social-links')].map(measure)
  const crosses = (box: Box) => trail.some(([x, y]) => x > box.left - GAP && x < box.right + GAP && y > box.top - GAP && y < box.bottom + GAP)

  items.forEach((item, index) => {
    const box = boxes[index]
    if (!crosses(box)) return
    const others = [...solid, ...boxes.filter((_, other) => other !== index)]
    const fits = (spot: Box) => spot.left >= 4 && spot.right <= origin.width - 4 && spot.top >= 4 && !crosses(spot) && !others.some(other => overlaps(spot, other))
    for (let radius = STEP; radius <= REACH; radius += STEP) {
      const turns = Math.max(8, Math.round(radius / 6))
      for (let turn = 0; turn < turns; turn++) {
        const angle = 2 * Math.PI * turn / turns
        const [x, y] = [Math.round(Math.cos(angle) * radius), Math.round(Math.sin(angle) * radius)]
        const spot = shifted(box, x, y)
        if (!fits(spot)) continue
        item.style.translate = `${x}px ${y}px`
        boxes[index] = spot
        return
      }
    }
    // Nowhere clear nearby: leave it out rather than let it sit under the arrow.
    item.style.translate = '-200vw 0'
  })
}
