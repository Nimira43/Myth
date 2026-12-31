// The Linden Leaf: the misted mountain cave, the great linden at its mouth, the pool of the dragon's blood, the vents,
// the dripstones, the linden's leaves, Balmung, the Nibelung hoard, Alberich in his cloak, Siegfried and Hagen

import { VIEW_H, VIEW_W } from '../config.js'

const rect = (ctx, x, y, w, h, col) => {
  ctx.fillStyle = col
  ctx.fillRect(Math.round(x), Math.round(y), w, h)
}

/** The cave: grey-blue dark, mist lying in bands, and through the mouth in the west, mountains under a pale sky. */
export function drawLindenBackdrop(ctx, frame = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H)
  g.addColorStop(0, '#141a20')
  g.addColorStop(1, '#0a0e12')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, VIEW_W, VIEW_H)
  // the mouth of the cave: a pale dawn sky, far mountains
  const sky = ctx.createLinearGradient(0, 0, 0, 170)
  sky.addColorStop(0, '#5a6a78')
  sky.addColorStop(1, '#a8b4b0')
  ctx.fillStyle = sky
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(110, 0)
  ctx.quadraticCurveTo(130, 70, 100, 170)
  ctx.lineTo(0, 170)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#6a7a80'
  ctx.beginPath()
  ctx.moveTo(0, 150)
  for (let x = 0; x <= 110; x += 10) ctx.lineTo(x, 120 + Math.sin(x / 13) * 14 + Math.cos(x / 7) * 5)
  ctx.lineTo(110, 170)
  ctx.lineTo(0, 170)
  ctx.fill()
  // the back wall of the cave: rough shapes in the dark
  ctx.fillStyle = 'rgba(70,82,92,0.18)'
  for (let i = 0; i < 26; i++) {
    const x = 120 + ((i * 83) % 390),
      y = 20 + ((i * 47) % 270)
    ctx.beginPath()
    ctx.ellipse(x, y, 18 + (i % 4) * 6, 9 + (i % 3) * 4, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  // mist, lying in slow bands
  for (let i = 0; i < 4; i++) {
    const y = 90 + i * 60 + Math.sin(frame / 200 + i) * 6
    const m = ctx.createLinearGradient(0, y - 18, 0, y + 18)
    m.addColorStop(0, 'rgba(170,186,190,0)')
    m.addColorStop(0.5, 'rgba(170,186,190,0.08)')
    m.addColorStop(1, 'rgba(170,186,190,0)')
    ctx.fillStyle = m
    ctx.fillRect(0, y - 18, VIEW_W, 36)
  }
}

/** The great linden at the cave mouth: a dark trunk and a broad crown of heart-shaped leaves. */
export function drawLindenTree(ctx, x, feet, f, gust = 0) {
  // roots and trunk
  ctx.fillStyle = '#3a2c20'
  ctx.beginPath()
  ctx.moveTo(x - 14, feet)
  ctx.quadraticCurveTo(x - 6, feet - 20, x - 6, feet - 90)
  ctx.lineTo(x + 6, feet - 90)
  ctx.quadraticCurveTo(x + 6, feet - 20, x + 16, feet)
  ctx.closePath()
  ctx.fill()
  rect(ctx, x - 2, feet - 80, 2, 60, '#4a3a2a')
  // boughs
  ctx.strokeStyle = '#3a2c20'
  ctx.lineWidth = 4
  for (const [dx, dy] of [
    [-34, -120],
    [36, -118],
    [-10, -140],
  ]) {
    ctx.beginPath()
    ctx.moveTo(x, feet - 84)
    ctx.quadraticCurveTo(x + dx * 0.4, feet - 110, x + dx, feet + dy)
    ctx.stroke()
  }
  // the crown, stirring
  const sway = Math.sin(f / 50) * 2 + Math.sin(f / 4) * 5 * gust + 8 * gust
  const blobs = [
    [-40, -128, 26],
    [-12, -150, 30],
    [22, -140, 28],
    [44, -120, 22],
    [-30, -104, 22],
    [16, -108, 24],
    [0, -126, 26],
  ]
  for (const [dx, dy, r] of blobs) {
    ctx.fillStyle = '#2e4a26'
    ctx.beginPath()
    ctx.arc(x + dx + sway, feet + dy, r, 0, Math.PI * 2)
    ctx.fill()
  }
  for (const [dx, dy, r] of blobs) {
    ctx.fillStyle = '#4a6a34'
    ctx.beginPath()
    ctx.arc(x + dx + sway - 4, feet + dy - 5, r * 0.6, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = '#7a9a4a'
  for (let i = 0; i < 30; i++) {
    const a = i * 2.4,
      rr = 10 + ((i * 7) % 40)
    ctx.fillRect(Math.round(x + Math.cos(a) * rr * 1.3 + sway), Math.round(feet - 128 + Math.sin(a) * rr * 0.6), 2, 2)
  }
}

/** The steaming pool of the dragon's blood (or, in the ending, the clear spring beneath the linden). */
export function drawBloodPool(ctx, x0, x1, feet, f, clear = false) {
  const w = x1 - x0
  ctx.fillStyle = clear ? '#3a6a7a' : '#5a0a0c'
  ctx.fillRect(x0, feet - 4, w, 6)
  ctx.fillStyle = clear ? '#7ab0c0' : '#a01a1a'
  for (let x = x0 + 1; x < x1 - 1; x += 3) ctx.fillRect(x, feet - 4 + (Math.sin(x / 4 + f / 10) > 0.6 ? 0 : 1), 2, 1)
  if (clear) return
  // steam
  for (let i = 0; i < 7; i++) {
    const t = ((f + i * 23) % 120) / 120
    const sx = x0 + 6 + ((i * 13) % (w - 10)) + Math.sin(t * 6 + i) * 4
    ctx.fillStyle = `rgba(210,190,190,${0.3 * (1 - t)})`
    const s = 2 + t * 6
    ctx.fillRect(Math.round(sx - s / 2), Math.round(feet - 6 - t * 40), s, s)
  }
}

/** A dripstone hanging from the roof (k scales it as it grows back). */
export function drawDripstone(ctx, x, y, f, k = 1) {
  const h = Math.round(16 * k)
  if (h < 2) return
  ctx.fillStyle = '#4a545c'
  ctx.beginPath()
  ctx.moveTo(x - 5, y)
  ctx.lineTo(x + 5, y)
  ctx.lineTo(x + 1, y + h)
  ctx.lineTo(x - 1, y + h)
  ctx.closePath()
  ctx.fill()
  rect(ctx, x - 3, y, 2, Math.max(1, h - 6), '#6a747c')
  if ((f + x) % 90 < 10) rect(ctx, x, y + h + ((f + x) % 90), 1, 2, '#8aa0b0') // a drip
}

/** Balmung, lying on the rock. */
export function drawBalmung(ctx, x, feet, f) {
  const k = 0.5 + 0.5 * Math.sin(f / 13)
  ctx.fillStyle = `rgba(200,220,255,${0.12 + 0.12 * k})`
  ctx.fillRect(x - 12, feet - 14, 24, 14)
  rect(ctx, x - 10, feet - 4, 18, 2, '#c8d0dc') // the blade
  rect(ctx, x - 10, feet - 4, 18, 1, '#eef2f8')
  rect(ctx, x + 8, feet - 6, 2, 6, '#c8a040') // the cross
  rect(ctx, x + 10, feet - 4, 4, 2, '#5a3a20') // the grip
  rect(ctx, x + 14, feet - 5, 2, 3, '#c8a040')
}

/** The Nibelung hoard: an open chest spilling gold. */
export function drawNibHoard(ctx, x, feet, f) {
  const k = 0.5 + 0.5 * Math.sin(f / 11)
  ctx.fillStyle = `rgba(240,200,90,${0.12 + 0.12 * k})`
  ctx.fillRect(x - 12, feet - 18, 24, 18)
  rect(ctx, x - 9, feet - 9, 18, 9, '#5a3a20')
  rect(ctx, x - 9, feet - 9, 18, 2, '#c8a040')
  rect(ctx, x - 9, feet - 14, 18, 5, '#6a4a28') // the lid, thrown back
  rect(ctx, x - 7, feet - 11, 14, 3, '#e8c060')
  rect(ctx, x + 9, feet - 3, 4, 3, '#e8c060') // spilled gold
  rect(ctx, x - 12, feet - 2, 3, 2, '#e8c060')
  rect(ctx, x - 2, feet - 12, 2, 1, '#c03040') // a gem
}

/**
 * Alberich: unseen in his cloak, only a shimmer in the air and the golden scourge in his hand. `lash` is how far the
 * scourge has gone in its stroke (0..1), or -1 when he isn't striking. Beaten, he is seen, kneeling, bareheaded.
 */
export function drawAlberich(ctx, x, feet, dir, f, beaten, lash, reach) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(feet))
  if (beaten) {
    // a grey-bearded dwarf, kneeling
    rect(ctx, -5, -6, 10, 6, '#4a3a2a')
    rect(ctx, -5, -16, 10, 10, '#6a4a3a')
    rect(ctx, -3, -21, 6, 5, '#c8a888')
    rect(ctx, -4, -18, 8, 5, '#b8b8b0')
    ctx.restore()
    return
  }
  ctx.scale(dir, 1)
  // the shimmer where he is
  for (let i = 0; i < 6; i++) {
    const y = -20 + ((f * 0.7 + i * 4) % 20)
    ctx.fillStyle = `rgba(200,220,230,${0.08 + 0.06 * Math.sin(f / 5 + i)})`
    ctx.fillRect(-5 + Math.sin(f / 7 + i) * 2, y, 10, 2)
  }
  // the golden scourge, with its knobs
  const k = lash >= 0 ? Math.sin(lash * Math.PI) : 0
  const tipx = 8 + reach * k,
    tipy = -14 + (lash >= 0 ? -6 * Math.cos(lash * Math.PI) : 6)
  ctx.strokeStyle = '#d8b040'
  ctx.lineWidth = 1
  for (let s = 0; s < 3; s++) {
    ctx.beginPath()
    ctx.moveTo(4, -14)
    ctx.quadraticCurveTo((4 + tipx) / 2, -18 + s * 3, tipx, tipy + s * 3)
    ctx.stroke()
    rect(ctx, tipx - 1, tipy + s * 3 - 1, 3, 3, '#f0d060')
  }
  rect(ctx, 2, -16, 3, 4, '#a08030') // the handle
  ctx.restore()
}

/** The poison breathing out of a vent in the floor (k 0..1). */
export function drawVapour(ctx, x, feet, k, h, f) {
  // the vent itself
  rect(ctx, x - 6, feet - 2, 12, 2, '#1a1e18')
  rect(ctx, x - 4, feet - 3, 8, 1, '#3a4a2a')
  if (k <= 0.02) {
    if (f % 30 < 15) rect(ctx, x - 1, feet - 5 - (f % 15) / 3, 2, 2, 'rgba(160,190,80,0.4)')
    return
  }
  const top = feet - h * k
  const g = ctx.createLinearGradient(0, top, 0, feet)
  g.addColorStop(0, 'rgba(150,190,60,0)')
  g.addColorStop(0.4, `rgba(150,190,60,${0.45 * k})`)
  g.addColorStop(1, `rgba(190,220,90,${0.7 * k})`)
  ctx.fillStyle = g
  for (let i = 0; i < 5; i++) {
    const w = 8 + i * 2,
      yy = top + (i * (h * k)) / 6
    ctx.fillRect(Math.round(x - w / 2 + Math.sin(f / 6 + i) * 2), Math.round(yy), w, Math.round(feet - yy))
  }
}

/** One linden leaf: heart-shaped, turning as it drifts. `mark` draws it lying on Siegfried's back. */
export function drawLindenLeaf(ctx, x, y, f, alpha = 1, mark = false) {
  ctx.save()
  ctx.globalAlpha = Math.max(0, alpha)
  ctx.translate(Math.round(x), Math.round(y))
  ctx.rotate(mark ? 0.3 : Math.sin(f / 12) * 0.9)
  ctx.fillStyle = '#8ab048'
  ctx.beginPath()
  ctx.moveTo(0, 4)
  ctx.quadraticCurveTo(-5, 0, -3, -3)
  ctx.quadraticCurveTo(-1, -4, 0, -2)
  ctx.quadraticCurveTo(1, -4, 3, -3)
  ctx.quadraticCurveTo(5, 0, 0, 4)
  ctx.fill()
  ctx.fillStyle = '#5a7a2a'
  ctx.fillRect(0, -2, 1, 6)
  if (mark) {
    ctx.fillStyle = `rgba(255,255,200,${0.3 + 0.3 * Math.sin(f / 6)})`
    ctx.fillRect(-6, -6, 12, 12)
  }
  ctx.restore()
}

/** Sally's skin of horn: a faint grey sheen. Bare, a leaf-shaped mark on her back, blinking. */
export function drawHornSheen(ctx, x, y, dir, f, bare, k) {
  if (!bare) {
    if (f % 40 < 3) {
      ctx.fillStyle = 'rgba(220,220,200,0.6)'
      ctx.fillRect(Math.round(x - 4 + ((f / 40) % 3) * 3), Math.round(y - 24 + ((f / 40) % 4) * 5), 1, 1)
    }
    ctx.strokeStyle = 'rgba(200,200,180,0.22)'
    ctx.strokeRect(Math.round(x) - 6.5, Math.round(y) - 30.5, 13, 30)
    return
  }
  if (f % 20 < 12 || k < 0.2) drawLindenLeaf(ctx, x - dir * 4, y - 20, f, 0.9, false)
}

/** Siegfried: fair-haired, mailed. pose: 'bathe' (waist-deep in the blood), 'kneel' (drinking at the spring), 'fallen' */
export function drawSiegfried(ctx, x, feet, dir, f, pose) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(feet))
  ctx.scale(dir, 1)
  if (pose === 'fallen') {
    rect(ctx, -16, -5, 26, 5, '#7a7e84')
    rect(ctx, 10, -6, 6, 6, '#d8b898')
    rect(ctx, 12, -7, 6, 3, '#e8c870')
    rect(ctx, -6, -9, 2, 6, '#c8c0b0') // the spear shaft standing from his back
    rect(ctx, -6, -24, 1, 16, '#6a4c34')
    ctx.restore()
    return
  }
  if (pose === 'bathe') {
    rect(ctx, -5, -18, 10, 12, '#d8b898') // bare to the waist
    rect(ctx, -3, -24, 6, 6, '#d8b898')
    rect(ctx, -4, -26, 8, 3, '#e8c870') // fair hair
    rect(ctx, -6, -8, 12, 4, '#8a1a1a') // the blood about him
    ctx.restore()
    return
  }
  // kneeling to drink, his back to the hunt
  rect(ctx, -6, -6, 12, 6, '#3a3a40')
  rect(ctx, -4, -18, 10, 12, '#7a7e84')
  rect(ctx, -3, -17, 2, 2, '#c03030') // the little cross sewn on his coat
  rect(ctx, -4, -16, 4, 1, '#c03030')
  rect(ctx, 4, -16, 6, 6, '#d8b898')
  rect(ctx, 5, -18, 6, 3, '#e8c870')
  ctx.restore()
}

/** Hagen of Troneck: dark, grey-streaked, with his spear. pose: 'stand', 'thrust' */
export function drawHagen(ctx, x, feet, dir, f, pose) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(feet))
  ctx.scale(dir, 1)
  rect(ctx, -4, -10, 3, 10, '#2a2420')
  rect(ctx, 1, -10, 3, 10, '#2a2420')
  rect(ctx, -5, -24, 10, 15, '#3a3a44')
  rect(ctx, -6, -24, 2, 18, '#4a2a2a') // a dark cloak
  rect(ctx, -3, -30, 6, 6, '#c8a888')
  rect(ctx, -3, -27, 6, 3, '#4a4440') // a dark beard
  rect(ctx, -4, -33, 8, 4, '#5a5c62')
  if (pose === 'thrust') {
    rect(ctx, 4, -18, 26, 1, '#6a4c34')
    rect(ctx, 30, -19, 4, 3, '#c0c6cc')
  } else {
    rect(ctx, 6, -42, 1, 42, '#6a4c34')
    rect(ctx, 5, -46, 3, 4, '#c0c6cc')
  }
  ctx.restore()
}
