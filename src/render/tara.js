// The Hill of Tara: twilight over the plain of Meath, the moonbeam bridges and their standing stones, the carved plates,
// the earthen banks, the druid wraiths, the Spear of Lugh and the Sword of Nuada, and the Lia Fáil

import { TILE, VIEW_H, VIEW_W } from '../config.js'
import { backdrops, hashString, seeded } from './util.js'

const BEAM_RGB = { 1: '200,220,255', 2: '200,255,220' }

/** Tara at twilight: the last amber light low in the west, a moon rising, the plain of Meath, distant ring-forts and hawthorns. */
export function drawTaraBackdrop(ctx, zone) {
  const key = zone.id + '|tara'
  let cv = backdrops.get(key)
  if (!cv) {
    cv = document.createElement('canvas')
    cv.width = VIEW_W
    cv.height = VIEW_H
    const g = cv.getContext('2d')
    const rand = seeded(hashString(key))
    const horizon = 250
    const sky = g.createLinearGradient(0, 0, 0, horizon)
    sky.addColorStop(0, '#0a0e22')
    sky.addColorStop(0.5, '#2a2648')
    sky.addColorStop(0.8, '#6a4a58')
    sky.addColorStop(1, '#c08a5a')
    g.fillStyle = sky
    g.fillRect(0, 0, VIEW_W, horizon)
    for (let i = 0; i < 60; i++) {
      const y = rand() * 120
      g.fillStyle = `rgba(230,230,255,${(0.2 + rand() * 0.6) * (1 - y / 130)})`
      g.fillRect((rand() * VIEW_W) | 0, y | 0, 1, 1)
    }
    // the moon rising in the east, large and pale
    const mx = 400,
      my = 70
    const glow = g.createRadialGradient(mx, my, 10, mx, my, 90)
    glow.addColorStop(0, 'rgba(230,236,255,0.35)')
    glow.addColorStop(1, 'rgba(230,236,255,0)')
    g.fillStyle = glow
    g.fillRect(mx - 90, my - 90, 180, 180)
    g.fillStyle = '#e6eaf4'
    g.beginPath()
    g.arc(mx, my, 18, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = 'rgba(170,176,196,0.45)'
    g.fillRect(mx - 8, my - 6, 6, 4)
    g.fillRect(mx + 4, my + 4, 5, 3)
    g.fillRect(mx - 2, my + 8, 3, 2)
    // long thin clouds in the afterglow
    for (let i = 0; i < 7; i++) {
      g.fillStyle = `rgba(${rand() < 0.5 ? '200,140,120' : '120,100,140'},0.25)`
      g.fillRect((rand() * VIEW_W - 60) | 0, 150 + ((rand() * 80) | 0), 60 + ((rand() * 100) | 0), 2)
    }
    // the plain of Meath, darkening, with far hills
    g.fillStyle = '#2a2a3a'
    g.beginPath()
    g.moveTo(0, horizon)
    for (let x = 0; x <= VIEW_W; x += 8) g.lineTo(x, horizon - 10 - 6 * Math.sin(x / 80 + 2) - 3 * Math.sin(x / 21))
    g.lineTo(VIEW_W, VIEW_H)
    g.lineTo(0, VIEW_H)
    g.fill()
    const plain = g.createLinearGradient(0, horizon, 0, VIEW_H)
    plain.addColorStop(0, '#1e2a22')
    plain.addColorStop(1, '#0e1610')
    g.fillStyle = plain
    g.fillRect(0, horizon, VIEW_W, VIEW_H - horizon)
    // ring-forts on the plain: faint concentric banks
    for (const [x, y, r] of [
      [70, 268, 16],
      [210, 274, 11],
      [450, 270, 14],
    ]) {
      g.strokeStyle = 'rgba(120,150,110,0.25)'
      for (let k = 0; k < 2; k++) {
        g.beginPath()
        g.ellipse(x, y, r - k * 5, (r - k * 5) * 0.3, 0, 0, Math.PI * 2)
        g.stroke()
      }
    }
    // lone hawthorns, bent by the wind
    for (const hx of [30, 300, 488]) {
      g.fillStyle = '#0e1210'
      g.fillRect(hx, horizon - 16, 2, 16)
      for (let k = 0; k < 18; k++) g.fillRect(hx - 8 + ((rand() * 16) | 0) + 3, horizon - 22 + ((rand() * 9) | 0), 3, 2)
    }
    backdrops.set(key, cv)
  }
  ctx.drawImage(cv, 0, 0)
}

/** One moonbeam tile: 'lit' (solid), 'warn' (about to fade), or 'dark' (a faint trace of where it will lie). */
export function drawMoonbeamTile(ctx, c, r, group, state, frame) {
  const x = c * TILE,
    y = r * TILE
  const rgb = BEAM_RGB[group] || BEAM_RGB[1]
  if (state === 'dark' || (state === 'warn' && Math.floor(frame / 5) % 2 === 0)) {
    ctx.fillStyle = `rgba(${rgb},${state === 'warn' ? 0.45 : 0.12})`
    for (let k = 0; k < 4; k++) ctx.fillRect(x + 1 + k * 4, y + 1, 2, 1)
    return
  }
  const g = ctx.createLinearGradient(0, y - 4, 0, y + 8)
  g.addColorStop(0, `rgba(${rgb},0)`)
  g.addColorStop(0.4, `rgba(${rgb},0.85)`)
  g.addColorStop(1, `rgba(${rgb},0)`)
  ctx.fillStyle = g
  ctx.fillRect(x, y - 4, TILE, 12)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(x, y, TILE, 1)
  ctx.fillRect(x + (((frame >> 2) + c * 7) % 15), y + 2, 1, 1)
}

/** A standing stone at the end of a moonbeam: grey and lichened, glowing with the moon when its plate is trodden. */
export function drawBeamStone(ctx, x, base, group, glow, frame) {
  const rgb = BEAM_RGB[group] || BEAM_RGB[1]
  if (glow > 0) {
    const g = ctx.createRadialGradient(x, base - 12, 0, x, base - 12, 22)
    g.addColorStop(0, `rgba(${rgb},${0.45 * glow})`)
    g.addColorStop(1, `rgba(${rgb},0)`)
    ctx.fillStyle = g
    ctx.fillRect(x - 22, base - 34, 44, 44)
  }
  ctx.fillStyle = '#5a5e60'
  ctx.beginPath()
  ctx.moveTo(x - 4, base)
  ctx.lineTo(x - 3, base - 20)
  ctx.lineTo(x + 1, base - 23)
  ctx.lineTo(x + 4, base - 19)
  ctx.lineTo(x + 4, base)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#7a7e80'
  ctx.fillRect(x - 3, base - 19, 1, 18)
  ctx.fillStyle = '#5a6a40'
  ctx.fillRect(x + 1, base - 9, 2, 3) // lichen
  ctx.fillRect(x - 2, base - 15, 1, 2)
  if (glow > 0) {
    // the groove in the stone fills with moonlight
    ctx.fillStyle = `rgba(${rgb},${glow})`
    ctx.fillRect(x, base - 18, 1, 14)
  }
}

/** A carved pressure plate: a raised slab with a triple spiral, lit in its moonbeam's colour while that beam holds. */
export function drawPlate(ctx, c, r, group, active, frame) {
  const x = c * TILE + 1,
    base = (r + 1) * TILE
  const rgb = BEAM_RGB[group] || BEAM_RGB[1]
  const h = active ? 3 : 4
  if (active) {
    const g = ctx.createRadialGradient(x + 7, base - 2, 0, x + 7, base - 2, 14)
    g.addColorStop(0, `rgba(${rgb},0.45)`)
    g.addColorStop(1, `rgba(${rgb},0)`)
    ctx.fillStyle = g
    ctx.fillRect(x - 8, base - 16, 30, 18)
  }
  ctx.fillStyle = '#8a9092'
  ctx.fillRect(x, base - h, TILE - 2, h)
  ctx.fillStyle = '#aab0b2'
  ctx.fillRect(x, base - h, TILE - 2, 1)
  ctx.fillStyle = '#3a3e40'
  ctx.fillRect(x, base - 1, TILE - 2, 1)
  // the triskele carved in its face
  ctx.fillStyle = active ? `rgba(${rgb},1)` : '#4a5052'
  ctx.fillRect(x + 3, base - h + 1, 2, 1)
  ctx.fillRect(x + 6, base - h + 2, 2, 1)
  ctx.fillRect(x + 9, base - h + 1, 2, 1)
  // strokes above it, one or two, to match it with its beam
  ctx.fillStyle = `rgba(${rgb},${active ? 1 : 0.65})`
  for (let k = 0; k < group; k++) ctx.fillRect(x + 6 + k * 3 - (group - 1), base - h - 4, 1, 3)
}

/** A run of earthen bank: whole, cracked after it has been crossed once, or fallen in to the stakes beneath. */
export function drawBankRun(ctx, run, frame) {
  for (let c = run.c0; c <= run.c1; c++) {
    const x = c * TILE,
      y = run.r * TILE
    if (run.collapsed) {
      // the stake pit it fell into
      ctx.fillStyle = '#1a120c'
      ctx.fillRect(x, y + TILE - 4, TILE, 4)
      for (let k = 1; k < TILE; k += 4) {
        const h = 9 + ((k * 7 + c * 3) % 4)
        ctx.fillStyle = '#6a5434'
        ctx.fillRect(x + k, y + TILE - h, 2, h)
        ctx.fillStyle = '#c8b890'
        ctx.fillRect(x + k, y + TILE - h - 2, 1, 2)
      }
      continue
    }
    ctx.fillStyle = '#3a2a1c'
    ctx.fillRect(x, y, TILE, TILE)
    ctx.fillStyle = '#4a3624'
    ctx.fillRect(x + ((c * 5) % 11), y + 8, 3, 2)
    ctx.fillStyle = run.count > 0 ? '#4a4a2a' : '#3e5230'
    ctx.fillRect(x, y, TILE, 4)
    ctx.fillStyle = '#22301a'
    ctx.fillRect(x, y + 4, TILE, 1)
    for (let k = 0; k < TILE; k += 2) {
      if ((k + c) % 3 === 0) continue
      ctx.fillStyle = (k + c) % 2 ? '#5a6e44' : '#6a7a52'
      ctx.fillRect(x + k, y - 1 - ((k * 3 + c) % 2), 1, 2)
    }
    if (run.count > 0) {
      // crossed once: cracks open in the turf, and earth trickles from them
      ctx.fillStyle = '#140c06'
      ctx.fillRect(x + 3, y + 1, 1, 6)
      ctx.fillRect(x + 4, y + 6, 3, 1)
      ctx.fillRect(x + 10, y + 2, 1, 5)
      ctx.fillRect(x + 11, y + 6, 1, 4)
      if ((frame + c * 11) % 50 < 10) {
        ctx.fillStyle = '#4a3624'
        ctx.fillRect(x + 7, y + TILE + ((frame + c * 11) % 50), 1, 1)
      }
    }
  }
}

/** A druid wraith: a hooded grey shape trailing mist, a holly staff, two cold points for eyes. */
export function drawWraith(ctx, x, y, frame) {
  ctx.save()
  const a = 0.75 + 0.15 * Math.sin(frame / 9)
  ctx.globalAlpha *= a
  const sway = Math.sin(frame / 14) * 2
  // the trailing mist of its robe
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = `rgba(180,200,190,${0.18 - i * 0.025})`
    ctx.fillRect(Math.round(x - 6 + Math.sin(frame / 7 + i) * 2), Math.round(y + i * 3), 12 - i, 3)
  }
  ctx.fillStyle = '#b8c8c0'
  ctx.beginPath()
  ctx.moveTo(x - 7, y)
  ctx.lineTo(x - 4 + sway * 0.3, y - 18)
  ctx.lineTo(x + sway * 0.3, y - 22)
  ctx.lineTo(x + 4 + sway * 0.3, y - 18)
  ctx.lineTo(x + 7, y)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#1a2420'
  ctx.fillRect(Math.round(x - 3 + sway * 0.3), Math.round(y - 18), 6, 5) // the hood's shadow
  ctx.fillStyle = '#c8ffe8'
  ctx.fillRect(Math.round(x - 2 + sway * 0.3), Math.round(y - 16), 1, 1)
  ctx.fillRect(Math.round(x + 1 + sway * 0.3), Math.round(y - 16), 1, 1)
  // the staff, with a sprig of holly
  ctx.fillStyle = '#6a5a3a'
  ctx.fillRect(Math.round(x + 7), Math.round(y - 24), 1, 24)
  ctx.fillStyle = '#2a6a3a'
  ctx.fillRect(Math.round(x + 6), Math.round(y - 25), 3, 2)
  ctx.fillStyle = '#c82a2a'
  ctx.fillRect(Math.round(x + 8), Math.round(y - 24), 1, 1)
  ctx.restore()
}

/** The Spear of Lugh, from Gorias: so eager for battle it burned, its head glowing like a coal. */
export function drawSpear(ctx, x, y, frame, angle = -0.9) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.rotate(angle)
  const glow = 0.6 + 0.3 * Math.sin(frame / 6)
  const g = ctx.createRadialGradient(0, -14, 0, 0, -14, 10)
  g.addColorStop(0, `rgba(255,160,60,${glow})`)
  g.addColorStop(1, 'rgba(255,100,30,0)')
  ctx.fillStyle = g
  ctx.fillRect(-10, -24, 20, 20)
  ctx.fillStyle = '#6a4a2a'
  ctx.fillRect(-1, -8, 2, 18) // shaft
  ctx.fillStyle = '#c8a050'
  ctx.fillRect(-2, -9, 4, 1) // binding
  ctx.fillStyle = '#ff8a3a'
  ctx.fillRect(-1, -17, 3, 8) // the glowing head
  ctx.fillRect(0, -19, 1, 2)
  ctx.fillStyle = '#ffd890'
  ctx.fillRect(0, -16, 1, 6)
  ctx.restore()
}

/** The Sword of Nuada, from Findias, the Sword of Light: no one escaped it once it was drawn. */
export function drawSword(ctx, x, y, frame, angle = 0.9) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.rotate(angle)
  const glow = 0.5 + 0.3 * Math.sin(frame / 8 + 1)
  const g = ctx.createRadialGradient(0, -6, 0, 0, -6, 14)
  g.addColorStop(0, `rgba(220,240,255,${glow})`)
  g.addColorStop(1, 'rgba(220,240,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(-14, -20, 28, 28)
  ctx.fillStyle = '#e8f0ff'
  ctx.fillRect(-1, -16, 3, 14) // blade
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, -16, 1, 13)
  ctx.fillStyle = '#c8a050'
  ctx.fillRect(-3, -2, 7, 2) // cross-guard
  ctx.fillStyle = '#4a3020'
  ctx.fillRect(-1, 0, 3, 4) // grip
  ctx.fillStyle = '#c8a050'
  ctx.fillRect(-1, 4, 3, 2) // pommel
  ctx.restore()
}

/** Ogham strokes for a name, read upwards along a stem line: B-group right, H-group left, M-group across, vowels as notches. */
const OGHAM = {
  B: ['r', 1],
  L: ['r', 2],
  F: ['r', 3],
  S: ['r', 4],
  N: ['r', 5],
  H: ['l', 1],
  D: ['l', 2],
  T: ['l', 3],
  C: ['l', 4],
  Q: ['l', 5],
  M: ['x', 1],
  G: ['x', 2],
  R: ['x', 5],
  A: ['v', 1],
  O: ['v', 2],
  U: ['v', 3],
  E: ['v', 4],
  I: ['v', 5],
}
export function drawOgham(ctx, x, yBottom, word, k, rgb = '200,255,220') {
  let y = yBottom
  const letters = word.split('')
  const shown = Math.floor(k * (letters.length + 0.99))
  ctx.fillStyle = `rgba(${rgb},${Math.min(1, k * 2)})`
  ctx.fillRect(x, yBottom - letters.length * 9 - 2, 1, letters.length * 9 + 2) // the stem line (the stone's edge)
  letters.forEach((ch, i) => {
    if (i >= shown) return
    const [kind, n] = OGHAM[ch] || ['v', 1]
    for (let s = 0; s < n; s++) {
      const sy = y - 2 - s * 2
      if (kind === 'r') ctx.fillRect(x + 1, sy, 3, 1)
      else if (kind === 'l') ctx.fillRect(x - 3, sy, 3, 1)
      else if (kind === 'x') {
        ctx.fillRect(x - 3, sy + 1, 2, 1)
        ctx.fillRect(x + 1, sy - 1, 2, 1)
      } else ctx.fillRect(x - 1, sy, 3, 1)
    }
    y -= 9
  })
}

/** The Lia Fáil, the Stone of Destiny: a tall rounded pillar on the summit. `roar` shakes it and fills it with light. */
export function drawLiaFail(ctx, x, base, frame, roar = 0, ogham = 0) {
  const shake = roar > 0 ? Math.round(Math.sin(frame * 1.7) * 2 * roar) : 0
  const cx = x + shake
  if (roar > 0) {
    const g = ctx.createRadialGradient(cx, base - 22, 0, cx, base - 22, 50)
    g.addColorStop(0, `rgba(230,255,240,${0.5 * roar})`)
    g.addColorStop(1, 'rgba(230,255,240,0)')
    ctx.fillStyle = g
    ctx.fillRect(cx - 50, base - 72, 100, 100)
  }
  ctx.fillStyle = '#6e7270'
  ctx.beginPath()
  ctx.moveTo(cx - 6, base)
  ctx.lineTo(cx - 6, base - 34)
  ctx.quadraticCurveTo(cx - 5, base - 42, cx, base - 43)
  ctx.quadraticCurveTo(cx + 5, base - 42, cx + 6, base - 34)
  ctx.lineTo(cx + 6, base)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#8a8e8c'
  ctx.fillRect(cx - 5, base - 36, 2, 34) // its moonlit side
  ctx.fillStyle = '#4e5250'
  ctx.fillRect(cx + 4, base - 34, 2, 32)
  ctx.fillStyle = '#5a6a40'
  ctx.fillRect(cx - 2, base - 12, 3, 2)
  ctx.fillRect(cx + 1, base - 26, 2, 2)
  // the low kerb of stones it stands in
  ctx.fillStyle = '#4a4e4c'
  ctx.fillRect(cx - 10, base - 3, 20, 3)
  if (ogham > 0) drawOgham(ctx, cx + 6, base - 4, 'FAL', ogham)
}

/** The roar of the stone: rings of sound rolling out over the land. */
export function drawRoarRings(ctx, x, y, t, frame) {
  for (let k = 0; k < 4; k++) {
    const u = (t / 90 + k / 4) % 1
    ctx.strokeStyle = `rgba(220,255,235,${0.5 * (1 - u)})`
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.ellipse(x, y, 12 + u * 260, (12 + u * 260) * 0.45, 0, 0, Math.PI * 2)
    ctx.stroke()
  }
}

/** A hollow hill on the plain glowing gold from within: the way to the Dagda's hall, where the Cauldron waits. */
export function drawSidheGlow(ctx, x, y, k, frame) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, 40)
  g.addColorStop(0, `rgba(255,210,120,${0.6 * k})`)
  g.addColorStop(1, 'rgba(255,200,100,0)')
  ctx.fillStyle = g
  ctx.fillRect(x - 40, y - 40, 80, 60)
  ctx.fillStyle = `rgba(20,30,22,${k})`
  ctx.beginPath()
  ctx.moveTo(x - 26, y + 4)
  ctx.quadraticCurveTo(x, y - 18, x + 26, y + 4)
  ctx.fill()
  ctx.fillStyle = `rgba(255,220,140,${k * (0.8 + 0.2 * Math.sin(frame / 10))})`
  ctx.fillRect(x - 2, y - 4, 4, 8) // its open door
}
