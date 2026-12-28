export type Point = [number, number]

const radians = (degrees: number) => degrees * Math.PI / 180

/**
 * A flowing pen stroke between two points. It is steered by heading rather than by position:
 * the heading changes gradually along the whole length, so the line sways without ever pinching.
 */
export function flourish(start: Point, end: Point): Point[] {
  const target: Point = [end[0] - start[0], end[1] - start[1]]
  const distance = Math.hypot(...target)
  const chord = Math.atan2(-target[1], target[0]) * 180 / Math.PI
  const size = Math.min(distance, 640)

  // Each stretch is [length, heading at its end]; a and b are solved so the stroke lands on the target.
  const stroke = (a: number, b: number) => {
    const stretches: [number, number][] = [
      [a * .5, chord - 44],
      [a * .5 + b * .3, chord + 46],
      [b * .7, chord + 40],
      [a * .5, chord - 40],
      [a * .5, chord - 34],
      [b, 88],
    ]
    const total = stretches.reduce((sum, [length]) => sum + length, 0)
    const count = 720
    let headings: number[] = []
    let from = chord - 40
    let index = 0
    let passed = 0
    for (let n = 0; n <= count; n++) {
      const travelled = total * n / count
      while (index < stretches.length - 1 && travelled > passed + stretches[index][0]) { from = stretches[index][1]; passed += stretches[index][0]; index++ }
      const [length, to] = stretches[index]
      headings.push(from + (to - from) * Math.min((travelled - passed) / length, 1))
    }
    const reach = Math.round(size * .11 / total * count)
    for (let pass = 0; pass < 3; pass++) {
      headings = headings.map((_, n) => {
        const span = Math.min(reach, n, count - n)
        let sum = 0
        for (let k = n - span; k <= n + span; k++) sum += headings[k]
        return sum / (2 * span + 1)
      })
    }
    const points: Point[] = [[0, 0]]
    for (let n = 1; n <= count; n++) {
      const angle = radians((headings[n - 1] + headings[n]) / 2)
      const [x, y] = points[n - 1]
      points.push([x + Math.cos(angle) * total / count, y - Math.sin(angle) * total / count])
    }
    return points
  }

  const miss = (a: number, b: number): Point => { const tip = stroke(a, b).at(-1)!; return [tip[0] - target[0], tip[1] - target[1]] }
  let [a, b] = [distance * .35, distance * .35]
  for (let step = 0; step < 8; step++) {
    const now = miss(a, b)
    const [da, db] = [miss(a + 1, b), miss(a, b + 1)]
    const [p, q, r, s] = [da[0] - now[0], db[0] - now[0], da[1] - now[1], db[1] - now[1]]
    const determinant = p * s - q * r
    if (Math.abs(determinant) < 1e-6) break
    a = Math.max(a - (s * now[0] - q * now[1]) / determinant, distance * .04)
    b = Math.max(b - (p * now[1] - r * now[0]) / determinant, distance * .04)
  }
  const points = stroke(a, b)
  const [tip, last] = [points[points.length - 1], points.length - 1]
  // Spread any leftover error evenly along the stroke.
  return points.map(([x, y], n) => [start[0] + x + (target[0] - tip[0]) * n / last, start[1] + y + (target[1] - tip[1]) * n / last])
}
