// The Forge of Etna: the volcano, the metals, lifts, gears, gongs, geysers and the forge itself

import { TILE, VIEW_H, VIEW_W } from '../config.js'
import { drawSprite } from '../sprites.js'
import { backdrops, hashString, seeded } from './util.js'

/** Inside Mount Etna: black rock, the red glow of magma below, great idle gears and hanging chains. */
export function drawForgeBackdrop(ctx, zone) {
  const key = zone.id + '|forge'
  let cv = backdrops.get(key)
  if (!cv) {
    cv = document.createElement('canvas')
    cv.width = VIEW_W
    cv.height = VIEW_H
    const g = cv.getContext('2d')
    const rand = seeded(hashString(key))
    const grad = g.createLinearGradient(0, 0, 0, VIEW_H)
    grad.addColorStop(0, '#0a0606')
    grad.addColorStop(0.55, '#1e0c08')
    grad.addColorStop(1, '#4a1608')
    g.fillStyle = grad
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    // distant gears, still, cut out against the glow
    g.fillStyle = '#140a08'
    for (const [x, y, r] of [
      [60, 120, 46],
      [250, 70, 34],
      [440, 150, 58],
      [150, 230, 30],
    ]) {
      g.beginPath()
      for (let k = 0; k < 24; k++) {
        const a = (k / 24) * Math.PI * 2
        const rr = k % 2 ? r : r + 6
        g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr)
      }
      g.closePath()
      g.fill()
      g.fillStyle = '#1e0e0a'
      g.beginPath()
      g.arc(x, y, r * 0.35, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = '#140a08'
    }
    // chains hanging from the dark
    g.fillStyle = '#100806'
    for (let k = 0; k < 7; k++) {
      const x = 20 + rand() * (VIEW_W - 40),
        len = 40 + rand() * 120
      for (let y = 0; y < len; y += 4) g.fillRect(x + (y % 8 ? 0 : 1), y, 2, 3)
    }
    // rock walls at the edges
    for (const side of [0, 1]) {
      g.fillStyle = '#0c0606'
      g.beginPath()
      const edge = side ? VIEW_W : 0
      g.moveTo(edge, 0)
      for (let y = 0; y <= VIEW_H; y += 12) {
        const d = 14 + rand() * 22
        g.lineTo(side ? VIEW_W - d : d, y)
      }
      g.lineTo(edge, VIEW_H)
      g.closePath()
      g.fill()
    }
    // heat haze glow from below
    const glow = g.createLinearGradient(0, VIEW_H - 120, 0, VIEW_H)
    glow.addColorStop(0, 'rgba(255,90,20,0)')
    glow.addColorStop(1, 'rgba(255,90,20,0.35)')
    g.fillStyle = glow
    g.fillRect(0, VIEW_H - 120, VIEW_W, 120)
    backdrops.set(key, cv)
  }
  ctx.drawImage(cv, 0, 0)
}

export const METALS = [
  { name: 'bronze', body: '#c87a3a', hi: '#f0a868', dk: '#7a4418' },
  { name: 'tin', body: '#a8aeb8', hi: '#dce0e8', dk: '#6a707a' },
  { name: 'gold', body: '#e8b830', hi: '#fff0a0', dk: '#9a7414' },
  { name: 'silver', body: '#d8dce4', hi: '#ffffff', dk: '#8a8e98' },
]

/** One ingot bar, centred at (x, y). */
export function drawIngotBar(ctx, metal, x, y) {
  const m = METALS[metal % 4]
  const cx = Math.round(x),
    cy = Math.round(y)
  ctx.fillStyle = m.dk
  ctx.fillRect(cx - 5, cy - 1, 10, 4)
  ctx.fillStyle = m.body
  ctx.fillRect(cx - 4, cy - 2, 8, 4)
  ctx.fillStyle = m.hi
  ctx.fillRect(cx - 3, cy - 2, 6, 1)
}

/** An ingot cooling in its stone trough, steam rising. */
export function drawIngot(ctx, c, r, metal, frame) {
  const x = c * TILE + 8,
    y = (r + 1) * TILE
  for (let i = 0; i < 3; i++) {
    const t = (frame / 2 + i * 20 + c * 7) % 60
    ctx.fillStyle = `rgba(200,200,210,${0.25 * (1 - t / 60)})`
    ctx.fillRect(x - 3 + i * 3 + Math.sin((frame + i * 9) / 10), y - 9 - t / 4, 2, 2)
  }
  drawIngotBar(ctx, metal, x, y - 7)
  ctx.fillStyle = '#3a3634'
  ctx.fillRect(x - 7, y - 5, 14, 5)
  ctx.fillStyle = '#56524e'
  ctx.fillRect(x - 7, y - 5, 14, 1)
  ctx.fillStyle = '#1e2a3a'
  ctx.fillRect(x - 6, y - 4, 12, 2) // quenching water
}

/** A chain lift: an iron platform hanging from two chains to a pulley above. */
export function drawLift(ctx, x, y, w, topY) {
  const anchor = topY - 20
  ctx.fillStyle = '#3a363c'
  for (const cx of [x + 3, x + w - 4]) {
    for (let yy = anchor; yy < y; yy += 4) ctx.fillRect(cx, yy, 2, 3)
  }
  ctx.fillStyle = '#2a2830'
  ctx.beginPath()
  ctx.arc(x + w / 2, anchor, 6, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#5a5662'
  ctx.fillRect(x + w / 2 - 1, anchor - 1, 2, 2)
  ctx.fillStyle = '#4a464e'
  ctx.fillRect(x, y, w, 5)
  ctx.fillStyle = '#6e6a74'
  ctx.fillRect(x, y, w, 1)
  ctx.fillStyle = '#24222a'
  ctx.fillRect(x, y + 4, w, 1)
}

/** A great iron cog turning, with four platforms riding its rim. */
export function drawGear(ctx, cx, cy, R, angle, gondolas) {
  const teeth = Math.round(R / 4)
  ctx.fillStyle = '#2a2420'
  ctx.beginPath()
  for (let k = 0; k < teeth * 2; k++) {
    const a = angle + (k / (teeth * 2)) * Math.PI * 2
    const rr = k % 2 ? R - 10 : R - 4
    ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr)
  }
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#4a3e34'
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.fillStyle = '#120e0c'
  ctx.beginPath()
  ctx.arc(cx, cy, R - 16, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#3a302a'
  ctx.lineWidth = 3
  for (let k = 0; k < 4; k++) {
    const a = angle + (k * Math.PI) / 2 + Math.PI / 4
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx + Math.cos(a) * (R - 12), cy + Math.sin(a) * (R - 12))
    ctx.stroke()
  }
  ctx.fillStyle = '#5a4a3a'
  ctx.beginPath()
  ctx.arc(cx, cy, 5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#8a7a60'
  ctx.fillRect(cx - 1, cy - 1, 2, 2)
  for (const g of gondolas) {
    // an arm from the rim pin, and the platform hanging level beneath it
    ctx.strokeStyle = '#4a3e34'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(g.pinX, g.pinY)
    ctx.lineTo(g.x + g.w / 2, g.y)
    ctx.stroke()
    ctx.fillStyle = '#5a4a3a'
    ctx.fillRect(g.x, g.y, g.w, 4)
    ctx.fillStyle = '#8a7258'
    ctx.fillRect(g.x, g.y, g.w, 1)
    ctx.fillStyle = '#c89a50'
    ctx.fillRect(g.pinX - 1, g.pinY - 1, 3, 3)
  }
}

/** A bronze gong on a frame; `swing` (0..1) shakes it after a strike. */
export function drawGong(ctx, c, r, frame, swing = 0) {
  const x = c * TILE + 8,
    top = (r - 1) * TILE
  ctx.fillStyle = '#3a2a1a'
  ctx.fillRect(x - 8, top - 2, 2, 32)
  ctx.fillRect(x + 6, top - 2, 2, 32)
  ctx.fillRect(x - 8, top - 2, 16, 2)
  const dx = Math.sin(frame / 2) * 2 * swing
  ctx.fillStyle = '#5a3a12'
  ctx.beginPath()
  ctx.arc(x + dx, top + 11, 6, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#c8902e'
  ctx.beginPath()
  ctx.arc(x + dx, top + 11, 5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#f0c868'
  ctx.beginPath()
  ctx.arc(x + dx - 1, top + 10, 2, 0, Math.PI * 2)
  ctx.fill()
  if (swing > 0) {
    ctx.strokeStyle = `rgba(255,210,120,${swing * 0.6})`
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(x, top + 11, 8 + (1 - swing) * 10, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.fillStyle = '#3a2a1a'
  ctx.fillRect(x - 1, top, 2, 4)
}

export const GEYSER = { cycle: 260, idle: 150, bubble: 40, height: 4 * TILE }

/** A floor grate; it bubbles, then a column of lava bursts out of it. Returns the column's top (or null). */
export function drawGeyser(ctx, c, r, phaseT) {
  const x = c * TILE,
    floor = (r + 1) * TILE
  let top = null
  const t = phaseT
  if (t >= GEYSER.idle + GEYSER.bubble) {
    const e = t - GEYSER.idle - GEYSER.bubble,
      len = GEYSER.cycle - GEYSER.idle - GEYSER.bubble
    const h = GEYSER.height * Math.min(1, e / 8, (len - e) / 10)
    top = floor - h
    const grad = ctx.createLinearGradient(0, top, 0, floor)
    grad.addColorStop(0, '#ffd060')
    grad.addColorStop(0.3, '#f07a18')
    grad.addColorStop(1, '#b8340c')
    ctx.fillStyle = grad
    ctx.fillRect(x + 3, top, 10, h)
    ctx.fillStyle = 'rgba(255,200,90,0.8)'
    for (let k = 0; k < 4; k++) ctx.fillRect(x + 2 + ((e * 3 + k * 5) % 12), top - 2 - ((e + k * 3) % 5), 2, 2)
    const glow = ctx.createRadialGradient(x + 8, top + h / 2, 2, x + 8, top + h / 2, 30)
    glow.addColorStop(0, 'rgba(255,120,30,0.35)')
    glow.addColorStop(1, 'rgba(255,120,30,0)')
    ctx.fillStyle = glow
    ctx.fillRect(x - 22, top - 10, 60, h + 20)
  } else if (t >= GEYSER.idle) {
    const b = (t - GEYSER.idle) / GEYSER.bubble
    ctx.fillStyle = `rgba(255,140,40,${0.3 + b * 0.5})`
    ctx.fillRect(x + 3, floor - 3, 10, 2)
    ctx.fillStyle = '#ffb040'
    if (Math.floor(t / 4) % 2) ctx.fillRect(x + 4 + ((t * 7) % 8), floor - 4 - (t % 6), 2, 2)
  }
  // the grate itself
  ctx.fillStyle = '#1a1416'
  ctx.fillRect(x + 2, floor - 2, 12, 2)
  ctx.fillStyle = '#4a3e3a'
  for (let k = 3; k < 14; k += 3) ctx.fillRect(x + k, floor - 2, 1, 2)
  return top
}

/** Hephaestus at his anvil; the metals brought so far stacked beside it; the shield when it is done. */
export function drawForge(ctx, sprites, c, r, frame, delivered = [], forged = false) {
  const x = c * TILE,
    floor = (r + 1) * TILE
  // the hearth glow
  const glow = ctx.createRadialGradient(x + 34, floor - 10, 2, x + 34, floor - 10, 34)
  glow.addColorStop(0, `rgba(255,120,30,${0.35 + 0.1 * Math.sin(frame / 7)})`)
  glow.addColorStop(1, 'rgba(255,120,30,0)')
  ctx.fillStyle = glow
  ctx.fillRect(x - 10, floor - 50, 70, 54)
  // the anvil
  ctx.fillStyle = '#2a282e'
  ctx.fillRect(x + 26, floor - 12, 18, 4)
  ctx.fillRect(x + 31, floor - 8, 8, 8)
  ctx.fillRect(x + 22, floor - 12, 4, 2)
  ctx.fillStyle = '#5a5662'
  ctx.fillRect(x + 26, floor - 12, 18, 1)
  const fr = Math.floor(frame / 10) % 3
  drawSprite(ctx, sprites.hephaestus, 'hammer', fr, x + 14, floor, false)
  if (fr === 2) {
    ctx.fillStyle = '#ffd060'
    for (let k = 0; k < 5; k++) ctx.fillRect(x + 28 + ((frame + k * 7) % 10), floor - 14 - ((k * 5 + frame) % 7), 1, 1)
  }
  delivered.forEach((m, i) => drawIngotBar(ctx, m, x + 6 + (i % 2) * 6, floor - 2 - Math.floor(i / 2) * 4))
  if (forged) {
    // the Shield of Achilles, propped against the anvil: rings of earth, sea and sky
    const sx = x + 36,
      sy = floor - 22
    const halo = ctx.createRadialGradient(sx, sy, 2, sx, sy, 20)
    halo.addColorStop(0, `rgba(255,230,140,${0.45 + 0.15 * Math.sin(frame / 8)})`)
    halo.addColorStop(1, 'rgba(255,230,140,0)')
    ctx.fillStyle = halo
    ctx.fillRect(sx - 20, sy - 20, 40, 40)
    for (const [rad, col] of [
      [9, '#8a6418'],
      [8, '#e8b830'],
      [6, '#c87a3a'],
      [4, '#d8dce4'],
      [2, '#3a6aa8'],
    ]) {
      ctx.fillStyle = col
      ctx.beginPath()
      ctx.arc(sx, sy, rad, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}
