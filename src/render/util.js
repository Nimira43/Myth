// Small helpers shared by the drawing code: seeded randomness and the backdrop cache

// Each backdrop is painted once per zone and setting, then reused.
export const backdrops = new Map()

export function seeded(seed) {
  let s = seed >>> 0 || 1
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296
}

export function hashString(str) {
  let h = 2166136261
  for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return h >>> 0
}

/** A gnarled, leafless tree silhouette, drawn with recursive branches. */
export function deadTree(g, x, baseY, height, rand) {
  const branch = (bx, by, len, ang, w) => {
    if (len < 3 || w < 0.6) return
    const ex = bx + Math.sin(ang) * len
    const ey = by - Math.cos(ang) * len
    g.lineWidth = w
    g.beginPath()
    g.moveTo(bx, by)
    g.lineTo(ex, ey)
    g.stroke()
    const n = rand() < 0.35 ? 3 : 2
    for (let i = 0; i < n; i++) {
      branch(ex, ey, len * (0.55 + rand() * 0.25), ang + (rand() - 0.5) * 1.6, w * 0.65)
    }
  }
  branch(x, baseY, height * 0.45, (rand() - 0.5) * 0.25, Math.max(2, height / 14))
}
