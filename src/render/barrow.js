// The Dragon's Barrow (Beowulf, lines 2200–3182): the barrow on the headland, the dragon on its hoard, the gold of
// the men of old, the old king at the mouth with his iron shield, and Wiglaf beside him

import { VIEW_H, VIEW_W } from '../config.js'

const rect = (ctx, x, y, w, h, col) => {
  ctx.fillStyle = col
  ctx.fillRect(Math.round(x), Math.round(y), w, h)
}

/** Inside the barrow: dark earth and old stone, a glimmer of gold to the east, grey daylight in the mouth. */
export function drawBarrowBackdrop(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H)
  g.addColorStop(0, '#0c0a08')
  g.addColorStop(1, '#17120c')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, VIEW_W, VIEW_H)
  // the back wall: big dim blocks, the work of giants
  ctx.fillStyle = 'rgba(60,52,40,0.18)'
  for (let y = 16; y < 288; y += 22)
    for (let x = ((y / 22) % 2) * 18; x < VIEW_W; x += 36) ctx.fillRect(x + 1, y + 1, 34, 20)
  // the hoard's glow, warm in the east
  const gl = ctx.createRadialGradient(470, 200, 10, 470, 200, 240)
  gl.addColorStop(0, 'rgba(150,110,40,0.28)')
  gl.addColorStop(1, 'rgba(150,110,40,0)')
  ctx.fillStyle = gl
  ctx.fillRect(0, 0, VIEW_W, VIEW_H)
  // grey daylight in the mouth: the headland and the sea beyond
  const d = ctx.createLinearGradient(0, 240, 0, 288)
  d.addColorStop(0, '#8a929a')
  d.addColorStop(1, '#5a646c')
  ctx.fillStyle = d
  ctx.fillRect(0, 240, 34, 48)
  rect(ctx, 0, 262, 34, 3, '#46525c')
  rect(ctx, 0, 276, 34, 12, '#4a4232')
}

/** The crack in the roof over the high ledge: a little grey sky. */
export function drawBarrowRoofCrack(ctx, x0, x1) {
  ctx.fillStyle = 'rgba(120,128,136,0.35)'
  ctx.fillRect(x0, 0, x1 - x0, 10)
}

// ------------------------------------------------------------------ the dragon

const SCALE = '#3a4a2a',
  SCALE_LT = '#5a6a38',
  SCALE_DK = '#1e2814',
  BELLY = '#8a7a3a'

/** The dragon's head, facing left, jaws at (x, y). `open` 0..1, `glow` 0..1 (fire in its throat). */
export function drawWyrmHead(ctx, x, y, open, glow, f, dead = false) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.scale(1.35, 1.35)
  const jaw = Math.round(open * 6)
  // the skull
  rect(ctx, 6, -14, 22, 10, dead ? '#2a3020' : SCALE)
  rect(ctx, 2, -12, 6, 6, dead ? '#2a3020' : SCALE)
  rect(ctx, 6, -14, 22, 2, dead ? '#3a4028' : SCALE_LT)
  // horns swept back
  rect(ctx, 22, -18, 8, 2, '#c8bc98')
  rect(ctx, 28, -20, 4, 2, '#c8bc98')
  // the eye
  rect(ctx, 16, -12, 3, 2, dead ? '#3a3020' : `rgb(${220 + 35 * glow},${150 + 60 * glow},40)`)
  // the lower jaw
  rect(ctx, 4, -4 + jaw, 20, 4, dead ? '#2a3020' : SCALE_DK)
  rect(ctx, 6, -4 + jaw, 16, 1, BELLY)
  // teeth
  ctx.fillStyle = '#e8e0c8'
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(4 + i * 4, -6, 1, 2)
    if (jaw > 1) ctx.fillRect(6 + i * 4, -4 + jaw - 1, 1, 2)
  }
  // fire in its throat
  if (glow > 0 && !dead) {
    ctx.fillStyle = `rgba(255,${120 + 100 * glow},40,${0.4 + 0.5 * glow})`
    ctx.fillRect(2, -6, 8, Math.max(2, jaw + 2))
    const gr = ctx.createRadialGradient(2, -4, 1, 2, -4, 14 + 10 * glow)
    gr.addColorStop(0, `rgba(255,160,60,${0.5 * glow})`)
    gr.addColorStop(1, 'rgba(255,120,40,0)')
    ctx.fillStyle = gr
    ctx.fillRect(-24, -30, 50, 52)
  }
  // a nostril smoking
  if (!dead) {
    const t = (f % 40) / 40
    ctx.fillStyle = `rgba(110,100,90,${0.35 * (1 - t)})`
    ctx.fillRect(2 - t * 6, -14 - t * 10, 3, 3)
  }
  ctx.restore()
}

/** A thick scaled stroke along a path of points: the dragon's neck, coils and tail. */
function wyrmStroke(ctx, pts, w, dead) {
  const path = () => {
    ctx.beginPath()
    ctx.moveTo(pts[0][0], pts[0][1])
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2,
        my = (pts[i][1] + pts[i + 1][1]) / 2
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my)
    }
    const l = pts[pts.length - 1]
    ctx.lineTo(l[0], l[1])
  }
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  path()
  ctx.strokeStyle = '#10140a'
  ctx.lineWidth = w + 3
  ctx.stroke()
  path()
  ctx.strokeStyle = dead ? '#262c1c' : SCALE
  ctx.lineWidth = w
  ctx.stroke()
  // a ridge of lighter scales along the back
  ctx.save()
  ctx.translate(0, -w * 0.22)
  path()
  ctx.strokeStyle = dead ? '#30361e' : SCALE_LT
  ctx.lineWidth = Math.max(2, w * 0.25)
  ctx.setLineDash([3, 4])
  ctx.stroke()
  ctx.restore()
  // the pale belly underneath
  ctx.save()
  ctx.translate(0, w * 0.32)
  path()
  ctx.strokeStyle = dead ? '#4a442a' : BELLY
  ctx.lineWidth = Math.max(2, w * 0.2)
  ctx.setLineDash([5, 2])
  ctx.stroke()
  ctx.restore()
  ctx.setLineDash([])
}

/**
 * The dragon coiled on its hoard to the east (bx is the left edge of its coils), its neck reaching to the head at
 * (hx, hy). `glow` is the fire in its throat, `open` its jaws.
 */
export function drawWyrm(ctx, bx, hx, hy, open, glow, f, dead = false, cut = 0) {
  const b = dead ? 0 : Math.sin(f / 30) * 1.5
  // a great folded wing, dark, over its back
  ctx.fillStyle = '#1c2414'
  ctx.beginPath()
  ctx.moveTo(bx + 20, 150 + b)
  ctx.lineTo(bx + 46, 34)
  ctx.lineTo(bx + 84, 26)
  ctx.lineTo(bx + 76, 70)
  ctx.lineTo(bx + 88, 110)
  ctx.lineTo(bx + 60, 150 + b)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#3a4a26'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(bx + 46, 34)
  ctx.lineTo(bx + 84, 26)
  ctx.stroke()
  ctx.lineWidth = 1
  for (const [x, y] of [
    [bx + 30, 150],
    [bx + 52, 148],
    [bx + 76, 70],
  ]) {
    ctx.beginPath()
    ctx.moveTo(bx + 46, 34)
    ctx.lineTo(x, y + b)
    ctx.stroke()
  }
  // the tail, trailing over the hoard
  wyrmStroke(
    ctx,
    [
      [bx + 40, 182 + b],
      [bx + 70, 196],
      [bx + 86, 176],
      [bx + 80, 150],
      [bx + 90, 130],
    ],
    12,
    dead,
  )
  // the coils heaped on the gold
  wyrmStroke(
    ctx,
    [
      [bx + 70, 160 + b],
      [bx + 46, 186 + b],
      [bx + 14, 172 + b],
      [bx + 12, 136 + b],
      [bx + 40, 118 + b],
      [bx + 64, 136 + b],
    ],
    24,
    dead,
  )
  // the neck, out to the head (cut through the middle at the end)
  const midY = (130 + hy) / 2
  const p0 = [bx + 30, 132 + b],
    p1 = hx < bx - 80 ? [bx - 6, hy - 13] : [bx + 8, midY - 10], // out along the floor, or curled up to a tier
    p2 = [hx + 44, hy - 12],
    p3 = [hx + 26, hy - 10]
  if (cut > 0) {
    const mx = (p1[0] + p2[0]) / 2,
      my = (p1[1] + p2[1]) / 2
    wyrmStroke(ctx, [p0, p1, [mx + 10, my]], 16, dead)
    wyrmStroke(ctx, [[mx - 10, my], p2, p3], 16, dead)
    if (cut < 1) {
      ctx.fillStyle = `rgba(120,30,20,${0.8 * (1 - cut)})`
      ctx.fillRect(Math.round(mx) - 12, Math.round(my) - 10, 24, 22)
    }
  } else wyrmStroke(ctx, [p0, p1, p2, p3], 16, dead)
  drawWyrmHead(ctx, hx, hy, open, glow, f, dead)
}

/** Smoke curling from its jaws as the fire comes up in it (k 0..1). */
export function drawWyrmSmoke(ctx, x, y, k, f) {
  for (let i = 0; i < 5; i++) {
    const t = ((f + i * 11) % 44) / 44
    ctx.fillStyle = `rgba(90,82,74,${0.45 * k * (1 - t)})`
    const s = 3 + t * 6
    ctx.fillRect(Math.round(x - t * 26 - s / 2), Math.round(y - 6 - t * 18 + Math.sin(i + f / 9) * 3), s, s)
  }
}

/** The fire pouring across a tier, from its jaws at x1 back to x0, over the floor at `feet`, `band` px high. */
export function drawWyrmFire(ctx, x0, x1, feet, band, f) {
  if (x1 <= x0) return
  const top = feet - band
  const gr = ctx.createLinearGradient(0, top, 0, feet)
  gr.addColorStop(0, 'rgba(255,120,30,0.15)')
  gr.addColorStop(0.35, 'rgba(255,150,40,0.75)')
  gr.addColorStop(1, 'rgba(255,220,120,0.9)')
  ctx.fillStyle = gr
  ctx.fillRect(Math.round(x0), top, Math.round(x1 - x0), band)
  // tongues of flame along it
  for (let x = Math.floor(x0); x < x1; x += 5) {
    const h = 6 + ((x * 7 + f * 3) % 11)
    ctx.fillStyle = (x + f) % 3 ? 'rgba(255,230,140,0.85)' : 'rgba(255,110,30,0.8)'
    ctx.fillRect(x, top + band * 0.3 + ((x + f) % 7) - 2, 3, h)
  }
  // the flame's front, licking
  ctx.fillStyle = 'rgba(255,200,90,0.9)'
  ctx.fillRect(Math.round(x0) - 3, top + 6 + (f % 5), 4, band - 10)
  ctx.fillStyle = 'rgba(255,240,200,0.6)'
  ctx.fillRect(Math.round(x0), feet - 8, Math.round(x1 - x0), 4)
}

// ------------------------------------------------------------------ the gold of the hoard

/** A cup of the men of old, unburnished. */
export function drawHoardCup(ctx, x, feet, f, variant = 0, carried = false) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(feet))
  if (!carried) {
    const k = 0.5 + 0.5 * Math.sin(f / 14 + variant)
    ctx.fillStyle = `rgba(230,190,90,${0.12 + 0.1 * k})`
    ctx.fillRect(-8, -16, 16, 16)
  }
  const gold = variant ? '#b89a48' : '#c8a850',
    dark = '#7a6228'
  rect(ctx, -4, -1, 8, 1, dark) // foot
  rect(ctx, -1, -4, 2, 3, gold) // stem
  rect(ctx, -5, -11, 10, 7, gold) // bowl
  rect(ctx, -5, -11, 10, 1, '#e8d080')
  rect(ctx, -4, -6, 8, 2, dark)
  if (variant) {
    rect(ctx, 5, -10, 2, 1, gold) // a handle
    rect(ctx, 6, -10, 1, 4, gold)
  }
  rect(ctx, -3, -9, 1, 1, '#a0382c') // a garnet left in it
  ctx.restore()
}

/** A gold dish from the hoard. */
export function drawHoardDish(ctx, x, feet, f, carried = false) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(feet))
  if (!carried) {
    const k = 0.5 + 0.5 * Math.sin(f / 13)
    ctx.fillStyle = `rgba(230,190,90,${0.12 + 0.1 * k})`
    ctx.fillRect(-9, -10, 18, 10)
  }
  rect(ctx, -7, -4, 14, 2, '#c8a850')
  rect(ctx, -6, -2, 12, 1, '#7a6228')
  rect(ctx, -7, -5, 14, 1, '#e8d080')
  rect(ctx, -2, -4, 4, 1, '#8a7030')
  ctx.restore()
}

/** The standard all of gold, high over the hoard: woven gold on a staff, shedding light. */
export function drawGoldStandard(ctx, x, feet, f, carried = false) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(feet))
  const k = 0.5 + 0.5 * Math.sin(f / 10)
  const r = carried ? 26 : 40
  const gr = ctx.createRadialGradient(2, -18, 2, 2, -18, r)
  gr.addColorStop(0, `rgba(255,230,140,${0.35 + 0.15 * k})`)
  gr.addColorStop(1, 'rgba(255,230,140,0)')
  ctx.fillStyle = gr
  ctx.fillRect(-r, -18 - r, r * 2, r * 2)
  const s = carried ? 0.7 : 1
  ctx.scale(s, s)
  rect(ctx, -1, -30, 2, 30, '#6a5020') // the staff
  rect(ctx, -2, -32, 4, 2, '#e8c860')
  // the woven gold, hanging
  const wave = Math.round(Math.sin(f / 12) * 1)
  rect(ctx, 1, -29, 10, 12 + wave, '#d8b048')
  ctx.fillStyle = '#f0d878'
  for (let i = 0; i < 4; i++) ctx.fillRect(2, -28 + i * 3, 8, 1)
  ctx.fillStyle = '#a8802c'
  for (let i = 0; i < 3; i++) ctx.fillRect(3 + i * 3, -17 + wave, 2, 2)
  ctx.restore()
}

/** What Sally has laid by the barrow's mouth so far: a little heap of the hoard's gold. */
export function drawKingsGold(ctx, x, feet, kinds, f) {
  kinds.forEach((k, i) => {
    const dx = [0, 9, -6, 4][i] ?? i * 4
    if (k === 'cup') drawHoardCup(ctx, x + dx, feet, f, i % 2, true)
    else if (k === 'dish') drawHoardDish(ctx, x + dx, feet - (i > 1 ? 1 : 0), f, true)
    else drawGoldStandard(ctx, x + dx + 6, feet, f, true)
  })
  if (!kinds.length) {
    // where the gold is to go: a faint mark on the floor by the wall
    ctx.fillStyle = `rgba(230,190,90,${0.15 + 0.1 * Math.sin(f / 15)})`
    ctx.fillRect(Math.round(x) - 8, Math.round(feet) - 2, 16, 2)
  }
}

// ------------------------------------------------------------------ the old king and Wiglaf

/**
 * Beowulf, old now, grey-bearded, with the iron shield he had made against the fire.
 * pose: 'shield' (facing the dragon, sword raised), 'broken' (Nægling shattered), 'seax' (the knife),
 * 'sit' (by the wall, dying), 'dead'
 */
export function drawOldKing(ctx, x, feet, dir, f, pose = 'shield') {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(feet))
  ctx.scale(dir, 1)
  if (pose === 'dead') {
    // lying by the wall, the gold before him
    rect(ctx, -14, -5, 26, 5, '#6a6e74') // mail
    rect(ctx, 10, -6, 6, 6, '#c8b8a0') // face
    rect(ctx, 10, -2, 6, 3, '#c8c8c0') // grey beard
    rect(ctx, 14, -7, 4, 5, '#6a6e74') // helm
    rect(ctx, -22, -4, 8, 4, '#3a3026') // legs
    ctx.restore()
    return
  }
  const sit = pose === 'sit'
  if (sit) {
    rect(ctx, -2, -6, 10, 4, '#3a3026') // legs out before him
    rect(ctx, 6, -4, 3, 4, '#2a2018')
  } else {
    rect(ctx, -4, -10, 3, 10, '#3a3026')
    rect(ctx, 1, -10, 3, 10, '#3a3026')
  }
  const lift = sit ? 8 : 0
  rect(ctx, -5, -24 + lift, 10, 15, '#6a6e74') // mail
  ctx.fillStyle = '#8a8e94'
  for (let i = 0; i < 4; i++) ctx.fillRect(-5, -23 + lift + i * 4, 10, 1)
  rect(ctx, -3, -30 + lift, 6, 6, '#c8b8a0') // face
  rect(ctx, -4, -27 + lift, 7, 5, '#d0d0c8') // the grey beard
  rect(ctx, -4, -33 + lift, 8, 4, '#7a7e84') // helm
  rect(ctx, -2, -36 + lift, 5, 3, '#c8a040') // the boar crest
  if (sit) {
    ctx.restore()
    return
  }
  // the iron shield, all of iron, before him
  rect(ctx, 3, -27, 5, 18, '#4a4c50')
  rect(ctx, 3, -27, 5, 1, '#7a7c80')
  rect(ctx, 4, -20, 3, 3, '#8a8c90')
  if (pose === 'shield') {
    rect(ctx, -6, -40, 2, 18, '#9aa0a8') // Nægling, raised
    rect(ctx, -8, -23, 6, 2, '#c8a040')
  } else if (pose === 'broken') {
    rect(ctx, -6, -28, 2, 6, '#9aa0a8') // a stump of blade
    rect(ctx, -8, -23, 6, 2, '#c8a040')
  } else if (pose === 'seax') {
    rect(ctx, 8, -18, 8, 2, '#b0b6bc') // the knife at his belt, drawn
    rect(ctx, 6, -18, 3, 2, '#5a4020')
  }
  ctx.restore()
}

/** Wiglaf, Weohstan's son, young, with a shield of yellow linden wood. pose: 'stand', 'strike', 'kneel' */
export function drawWiglaf(ctx, x, feet, dir, f, pose = 'stand', burnt = 0) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(feet))
  ctx.scale(dir, 1)
  const kneel = pose === 'kneel' ? 6 : 0
  if (kneel) rect(ctx, -4, -6, 9, 4, '#4a3a2a')
  else {
    rect(ctx, -4, -10, 3, 10, '#4a3a2a')
    rect(ctx, 1, -10, 3, 10, '#4a3a2a')
  }
  rect(ctx, -5, -24 + kneel, 10, 15, '#7a7e84')
  rect(ctx, -5, -24 + kneel, 10, 2, '#5a4a30')
  rect(ctx, -3, -30 + kneel, 6, 6, '#d8b898')
  rect(ctx, -3, -26 + kneel, 6, 2, '#a0703a') // a young beard
  rect(ctx, -4, -33 + kneel, 8, 4, '#8a8e94')
  if (pose === 'strike') {
    rect(ctx, 6, -16, 14, 2, '#c0c6cc') // his father's sword, thrust low
    rect(ctx, 4, -17, 3, 4, '#c8a040')
  } else if (pose === 'stand') {
    rect(ctx, 6, -36, 2, 16, '#c0c6cc')
  }
  // the linden shield, burned away to the boss in the fire
  if (burnt < 1) {
    const w = Math.round(8 * (1 - burnt))
    rect(ctx, -9, -24 + kneel, 4, 14, burnt > 0.3 ? '#6a4a20' : '#c8a860')
    if (w > 4) rect(ctx, -10, -22 + kneel, 2, 10, '#a88848')
  } else rect(ctx, -8, -19 + kneel, 3, 3, '#6a6c70')
  ctx.restore()
}
