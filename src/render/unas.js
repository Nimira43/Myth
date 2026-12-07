// The Pyramid of Unas: the inscribed burial chamber under its painted stars, the sand-clock stairs, the Seven Sacred Oils,
// the sarcophagus, the cobras of the serpent spells, and the ba of Unas rising to the imperishable stars

import { TILE, VIEW_H, VIEW_W } from '../config.js'
import { backdrops, hashString, seeded } from './util.js'

/** A five-pointed star as the Egyptians painted them on tomb ceilings. */
function star(g, x, y, r, col) {
  g.fillStyle = col
  g.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5,
      rr = i % 2 ? r * 0.42 : r
    g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr)
  }
  g.closePath()
  g.fill()
}

/** Unas's burial chamber: walls carved floor to ceiling with columns of spells, a ceiling of stars, the palace façade at the west end. */
export function drawPyramidBackdrop(ctx, zone) {
  const key = zone.id + '|pyramid'
  let cv = backdrops.get(key)
  if (!cv) {
    cv = document.createElement('canvas')
    cv.width = VIEW_W
    cv.height = VIEW_H
    const g = cv.getContext('2d')
    const rand = seeded(hashString(key))
    // limestone, lit by lamps: warm in the middle, falling off to the edges
    const wall = g.createRadialGradient(VIEW_W / 2, VIEW_H * 0.6, 40, VIEW_W / 2, VIEW_H * 0.6, 360)
    wall.addColorStop(0, '#a49a82')
    wall.addColorStop(1, '#4a4234')
    g.fillStyle = wall
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    // columns of the Pyramid Texts, blue-green on the stone
    for (let x = 4; x < VIEW_W; x += 8) {
      g.fillStyle = 'rgba(30,24,16,0.12)'
      g.fillRect(x - 2, 40, 1, VIEW_H - 40)
      for (let y = 44; y < VIEW_H - 6; y += 5) {
        if (rand() < 0.22) continue
        g.fillStyle = `rgba(${rand() < 0.85 ? '40,120,110' : '30,70,90'},${0.25 + rand() * 0.2})`
        g.fillRect(x, y, 2 + ((rand() * 3) | 0), 2 + ((rand() * 2) | 0))
      }
    }
    // the gabled ceiling: dark blue, sown with yellow stars
    g.fillStyle = '#14203a'
    g.beginPath()
    g.moveTo(0, 0)
    g.lineTo(VIEW_W, 0)
    g.lineTo(VIEW_W, 26)
    g.lineTo(VIEW_W / 2, 40)
    g.lineTo(0, 26)
    g.closePath()
    g.fill()
    for (let i = 0; i < 46; i++) {
      const x = 8 + rand() * (VIEW_W - 16),
        yMax = 26 + 14 * (1 - Math.abs(x - VIEW_W / 2) / (VIEW_W / 2))
      star(g, x, 4 + rand() * (yMax - 10), 2.4, '#d8b440')
    }
    // the west end: alabaster panels painted with the palace façade, niches in red, black and gold, faded
    g.fillStyle = 'rgba(220,210,180,0.18)'
    g.fillRect(0, 150, 76, 150)
    for (let x = 4; x < 72; x += 9) {
      g.fillStyle = 'rgba(140,40,30,0.22)'
      g.fillRect(x, 160, 5, 130)
      g.fillStyle = 'rgba(20,20,20,0.2)'
      g.fillRect(x + 2, 168, 1, 116)
      g.fillStyle = 'rgba(210,170,60,0.25)'
      g.fillRect(x, 160, 5, 2)
      g.fillRect(x, 220, 5, 1)
    }
    backdrops.set(key, cv)
  }
  ctx.drawImage(cv, 0, 0)
}

/**
 * A sand-clock stair: a run of limestone step-troughs (always there, faint) that sand fills from the bottom up, and drains from the top.
 * `st` = { c, r, dir, steps }; `fill` from 0 to steps; `pouring`/`draining` choose the streams.
 */
export function drawSandStair(ctx, st, fill, frame, { pouring = false, draining = false } = {}) {
  for (let k = 0; k < st.steps; k++) {
    const x = (st.c + k * 2 * st.dir) * TILE - (st.dir < 0 ? TILE : 0),
      y = (st.r - 2 * k) * TILE
    const w = 2 * TILE
    // the empty trough: a stone lip and two end posts
    ctx.fillStyle = 'rgba(200,190,168,0.35)'
    ctx.fillRect(x, y + 4, w, 1)
    ctx.fillRect(x, y - 2, 1, 7)
    ctx.fillRect(x + w - 1, y - 2, 1, 7)
    // the sand in it
    const k1 = Math.max(0, Math.min(1, fill - k))
    if (k1 > 0) {
      const sh = Math.round(6 * k1)
      ctx.fillStyle = k1 >= 1 ? '#d8b878' : '#c8a868'
      ctx.fillRect(x + 1, y + 5 - sh, w - 2, sh)
      if (k1 >= 1) {
        ctx.fillStyle = '#f0d8a0'
        ctx.fillRect(x + 1, y, w - 2, 1)
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = '#b8985a'
          ctx.fillRect(x + 3 + ((i * 7 + k * 3) % (w - 6)), y + 2, 1, 1)
        }
        ctx.fillStyle = '#8a7a5a'
        ctx.fillRect(x, y + 5, w, 2) // its stone underside
      }
    }
  }
  // the stream of sand pouring from the ceiling slot onto the step being filled
  const top = Math.min(st.steps - 1, Math.floor(fill))
  const sx = (st.c + top * 2 * st.dir) * TILE + (st.dir < 0 ? 0 : TILE)
  if (pouring) {
    const sy = (st.r - 2 * top) * TILE
    ctx.fillStyle = 'rgba(216,184,120,0.75)'
    ctx.fillRect(sx - 1, 16, 3, sy - 14)
    for (let y = 18; y < sy; y += 3) {
      ctx.fillStyle = 'rgba(240,216,160,0.8)'
      ctx.fillRect(sx - 1 + ((y + frame) % 3), y + ((frame * 2) % 3), 1, 1)
    }
    ctx.fillStyle = '#3a3428'
    ctx.fillRect(sx - 3, 14, 7, 3) // the slot in the ceiling
  }
  if (draining && fill > 0) {
    // sand running out of the vent below the bottom step
    const bx = st.c * TILE + (st.dir < 0 ? -TILE : 0) + TILE,
      by = st.r * TILE + 7
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = 'rgba(216,184,120,0.7)'
      ctx.fillRect(bx + ((frame + i * 5) % 5) - 2, by + ((frame * 2 + i * 9) % 20), 1, 2)
    }
  }
}

/** A jar of one of the Seven Sacred Oils: a little alabaster jar, sealed, its name-label in red. */
export function drawOilJar(ctx, c, r, frame) {
  const x = c * TILE + 8,
    y = (r + 1) * TILE + Math.sin(frame / 15 + c) * 0.8
  const gl = ctx.createRadialGradient(x, y - 6, 0, x, y - 6, 12)
  gl.addColorStop(0, 'rgba(255,230,170,0.3)')
  gl.addColorStop(1, 'rgba(255,230,170,0)')
  ctx.fillStyle = gl
  ctx.fillRect(x - 12, y - 18, 24, 24)
  drawOilJarAt(ctx, x, y)
}

export function drawOilJarAt(ctx, x, y) {
  x = Math.round(x)
  y = Math.round(y)
  ctx.fillStyle = '#ece4d0'
  ctx.fillRect(x - 3, y - 9, 6, 8) // body
  ctx.fillRect(x - 2, y - 1, 4, 1)
  ctx.fillStyle = '#d8ccb0'
  ctx.fillRect(x + 1, y - 9, 2, 8)
  ctx.fillStyle = '#c8bca0'
  ctx.fillRect(x - 2, y - 11, 4, 2) // neck
  ctx.fillStyle = '#6a4424'
  ctx.fillRect(x - 2, y - 12, 4, 1) // seal
  ctx.fillStyle = '#a83a2a'
  ctx.fillRect(x - 2, y - 6, 4, 2) // label
}

/** Unas's sarcophagus of dark greywacke, its lid set beside it; the oils laid around its foot (`laid` of `total`). */
export function drawSarcophagus(ctx, x, base, laid, total, frame, glow = 0) {
  const w = 44
  if (glow > 0) {
    const g = ctx.createRadialGradient(x + w / 2, base - 10, 0, x + w / 2, base - 10, 40)
    g.addColorStop(0, `rgba(255,220,140,${0.5 * glow})`)
    g.addColorStop(1, 'rgba(255,220,140,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - 20, base - 50, w + 40, 60)
  }
  ctx.fillStyle = '#26282a'
  ctx.fillRect(x, base - 18, w, 18)
  ctx.fillStyle = '#3a3e40'
  ctx.fillRect(x, base - 18, w, 2)
  ctx.fillStyle = '#16181a'
  ctx.fillRect(x + 2, base - 16, w - 4, 2)
  ctx.fillStyle = '#323638'
  for (let i = 0; i < 5; i++) ctx.fillRect(x + 4 + i * 8, base - 12, 4, 10) // panelled sides
  // the lid, leaning at the foot
  ctx.fillStyle = '#2e3234'
  ctx.fillRect(x + w + 2, base - 20, 4, 20)
  ctx.fillStyle = '#44484a'
  ctx.fillRect(x + w + 2, base - 20, 1, 20)
  // the oils laid before it
  for (let i = 0; i < Math.min(laid, total); i++) drawOilJarAt(ctx, x + 4 + i * 6, base - 18)
}

/** A cobra from the serpent spells: rising out of its hole (`k` 0 to 1), hood spread, striking forward (`lunge`). */
export function drawCobra(ctx, x, y, k, dir, frame, lunge = 0) {
  // the hole
  ctx.fillStyle = '#1a1610'
  ctx.fillRect(Math.round(x) - 5, y - 1, 10, 2)
  if (k <= 0) return
  ctx.save()
  ctx.translate(Math.round(x), y)
  ctx.scale(dir, 1)
  const h = Math.round(22 * k),
    lx = Math.round(lunge * 18)
  // the rising body, swaying
  const sway = Math.sin(frame / 10) * 1.5 * k
  ctx.fillStyle = '#5a5a2a'
  for (let i = 0; i < h; i++) {
    const u = i / Math.max(1, h)
    ctx.fillRect(Math.round(sway * u + lx * u * u) - 2, -i - 1, 4, 1)
  }
  if (k > 0.6) {
    // the spread hood and head
    const hx = Math.round(sway + lx),
      hy = -h
    ctx.fillStyle = '#6a6a32'
    ctx.fillRect(hx - 4, hy, 8, 7)
    ctx.fillStyle = '#c8b860'
    ctx.fillRect(hx - 2, hy + 2, 4, 4) // the hood's pale front
    ctx.fillStyle = '#5a5a2a'
    ctx.fillRect(hx - 1, hy - 3, 5, 3) // head
    ctx.fillStyle = '#e04a2a'
    ctx.fillRect(hx + 2, hy - 2, 1, 1)
    if (Math.floor(frame / 8) % 3 === 0) {
      ctx.fillStyle = '#c83a2a'
      ctx.fillRect(hx + 4, hy - 1, 3, 1) // tongue
    }
  }
  ctx.restore()
}

/** The ba of Unas: a falcon's body with the king's human head in the striped nemes, rising. */
export function drawBa(ctx, x, y, frame, alpha = 1) {
  ctx.save()
  ctx.globalAlpha *= alpha
  const f = Math.sin(frame / 6) * 3
  ctx.fillStyle = '#7a5a34'
  ctx.beginPath()
  ctx.moveTo(x - 2, y)
  ctx.lineTo(x - 14, y - 4 - f)
  ctx.lineTo(x - 10, y + 2)
  ctx.lineTo(x + 2, y + 4)
  ctx.lineTo(x + 10, y + 2)
  ctx.lineTo(x + 14, y - 4 - f)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#5a3a1e'
  ctx.fillRect(x - 3, y - 2, 6, 8) // body
  ctx.fillRect(x - 3, y + 6, 6, 2)
  ctx.fillStyle = '#8a5a3a'
  ctx.fillRect(x - 2, y - 7, 4, 5) // the king's face
  ctx.fillStyle = '#e0c040'
  ctx.fillRect(x - 3, y - 8, 6, 2) // nemes, gold and blue stripes
  ctx.fillRect(x - 4, y - 6, 1, 4)
  ctx.fillRect(x + 3, y - 6, 1, 4)
  ctx.fillStyle = '#2a4a8a'
  ctx.fillRect(x - 4, y - 5, 1, 1)
  ctx.fillRect(x + 3, y - 5, 1, 1)
  ctx.restore()
}

/** The staircase to the sky, a stair of golden light from the sarcophagus up through the ceiling (`k` how much is laid). */
export function drawSkyStair(ctx, x0, y0, x1, y1, k, frame, alpha = 1) {
  const n = 10
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1)
    if (u > k) break
    const x = Math.round(x0 + (x1 - x0) * u),
      y = Math.round(y0 + (y1 - y0) * u)
    const a = alpha * (0.75 + 0.25 * Math.sin(frame / 10 - i))
    const g = ctx.createRadialGradient(x, y, 0, x, y, 22)
    g.addColorStop(0, `rgba(255,220,140,${0.45 * a})`)
    g.addColorStop(1, 'rgba(255,220,140,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - 22, y - 22, 44, 44)
    ctx.fillStyle = `rgba(255,214,130,${a})`
    ctx.fillRect(x - 12, y, 24, 4)
    ctx.fillStyle = `rgba(255,248,220,${a})`
    ctx.fillRect(x - 12, y, 24, 1)
  }
}

/** The night sky above the pyramid: the imperishable stars, wheeling around the pole and never setting. */
export function drawImperishableSky(ctx, k, frame, newStar = 0) {
  ctx.fillStyle = `rgba(4,6,16,${k})`
  ctx.fillRect(0, 0, VIEW_W, VIEW_H)
  const px = VIEW_W / 2,
    py = 70
  for (let i = 0; i < 120; i++) {
    const r = 8 + ((i * 37) % 230),
      a = i * 2.39996 + frame * 0.0012 * (i % 2 ? 1 : 1)
    const x = px + Math.cos(a) * r,
      y = py + Math.sin(a) * r * 0.9
    if (y > VIEW_H) continue
    ctx.fillStyle = `rgba(240,236,220,${k * (0.3 + ((i * 13) % 10) / 14)})`
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1)
  }
  // the pole and its ring of stars that never set
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + frame * 0.0012
    star(ctx, px + Math.cos(a) * 34, py + Math.sin(a) * 30, 2.5, `rgba(230,200,110,${k})`)
  }
  if (newStar > 0) {
    // the king, become one of them
    const a = 0.9 + frame * 0.0012
    const sx = px + Math.cos(a) * 34,
      sy = py + Math.sin(a) * 30
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, 16)
    g.addColorStop(0, `rgba(255,240,190,${0.8 * newStar})`)
    g.addColorStop(1, 'rgba(255,240,190,0)')
    ctx.fillStyle = g
    ctx.fillRect(sx - 16, sy - 16, 32, 32)
    star(ctx, sx, sy, 3.5, `rgba(255,240,200,${newStar})`)
  }
}
