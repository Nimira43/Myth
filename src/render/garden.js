// The Garden of the Hesperides: the dusk garden, starlight bridges, brambles, apples, the tree, Ladon and the Hesperides

import { TILE, VIEW_H, VIEW_W } from '../config.js'
import { backdrops, hashString, seeded } from './util.js'

/** The Garden of the Hesperides: twilight at the western edge of the world, the Ocean below, Atlas on the horizon. */
export function drawGardenBackdrop(ctx, zone) {
  const key = zone.id + '|garden'
  let cv = backdrops.get(key)
  if (!cv) {
    cv = document.createElement('canvas')
    cv.width = VIEW_W
    cv.height = VIEW_H
    const g = cv.getContext('2d')
    const rand = seeded(hashString(key))
    // evening: deep blue overhead, fading through violet to a last band of gold at the horizon
    const grad = g.createLinearGradient(0, 0, 0, VIEW_H)
    grad.addColorStop(0, '#0a0c22')
    grad.addColorStop(0.45, '#2a1e44')
    grad.addColorStop(0.7, '#6a3a4a')
    grad.addColorStop(0.82, '#c87a48')
    grad.addColorStop(0.9, '#3a2a30')
    g.fillStyle = grad
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    for (let k = 0; k < 160; k++) {
      const y = rand() * 170
      g.fillStyle = `rgba(230,230,255,${0.2 + rand() * 0.6 * (1 - y / 200)})`
      g.fillRect(Math.floor(rand() * VIEW_W), Math.floor(y), 1, 1)
    }
    // Hesperus, the evening star, brightest of all
    g.fillStyle = '#fff8e0'
    g.fillRect(96, 70, 2, 2)
    g.fillStyle = 'rgba(255,248,224,0.25)'
    g.fillRect(94, 68, 6, 6)
    // the Ocean, the river at the edge of the world, far below the cliff
    g.fillStyle = '#1a1a2c'
    g.fillRect(0, 252, VIEW_W, 68)
    g.fillStyle = 'rgba(230,150,90,0.35)'
    for (let k = 0; k < 40; k++)
      g.fillRect(Math.floor(rand() * VIEW_W), 254 + Math.floor(rand() * 20), 6 + Math.floor(rand() * 10), 1)
    // Atlas on the horizon, kneeling, the vault of the sky on his shoulders
    g.fillStyle = '#120e1c'
    const ax = 430,
      ay = 252
    g.beginPath()
    g.moveTo(ax - 40, ay)
    g.lineTo(ax - 30, ay - 30)
    g.lineTo(ax - 14, ay - 34)
    g.lineTo(ax - 18, ay - 70)
    g.lineTo(ax - 34, ay - 96)
    g.lineTo(ax - 22, ay - 104)
    g.lineTo(ax - 8, ay - 92)
    g.lineTo(ax - 4, ay - 108)
    g.lineTo(ax + 10, ay - 108)
    g.lineTo(ax + 14, ay - 92)
    g.lineTo(ax + 28, ay - 104)
    g.lineTo(ax + 40, ay - 96)
    g.lineTo(ax + 22, ay - 70)
    g.lineTo(ax + 20, ay - 40)
    g.lineTo(ax + 36, ay - 20)
    g.lineTo(ax + 30, ay)
    g.closePath()
    g.fill()
    g.strokeStyle = 'rgba(120,110,170,0.35)'
    g.lineWidth = 2
    g.beginPath()
    g.arc(ax + 3, ay - 40, 120, Math.PI * 1.15, Math.PI * 1.85)
    g.stroke() // the sky's vault resting on him
    // dark cypresses along the garden wall
    g.fillStyle = '#0e1410'
    for (let k = 0; k < 9; k++) {
      const x = 8 + k * 58 + rand() * 20,
        h = 50 + rand() * 40
      g.beginPath()
      g.moveTo(x, 272)
      g.quadraticCurveTo(x - 7, 272 - h * 0.5, x, 272 - h)
      g.quadraticCurveTo(x + 7, 272 - h * 0.5, x, 272)
      g.fill()
    }
    backdrops.set(key, cv)
  }
  ctx.drawImage(cv, 0, 0)
}

export const STARLIGHT = { lit: 600, warn: 120 }

export const LADON = { cycle: 300, warn: 40, breathe: 90 }

export const BRAMBLE = { grow: 90, wither: 30, max: 5 }

export const ATLAS = { every: 900, shake: 90 }

/** A starlight bridge: a faint line of stars when unlit, planks of light while its dial's moon is turned. */
export function drawStarlightRun(ctx, c0, c1, r, group, litT, frame) {
  const x0 = c0 * TILE,
    x1 = (c1 + 1) * TILE,
    y = r * TILE
  const col = group ? [232, 208, 128] : [200, 216, 240]
  const warn = litT > 0 && litT < STARLIGHT.warn && Math.floor(frame / 6) % 2 === 0
  if (litT > 0 && !warn) {
    const g = ctx.createLinearGradient(0, y - 2, 0, y + 7)
    g.addColorStop(0, `rgba(${col},0.0)`)
    g.addColorStop(0.4, `rgba(${col},0.75)`)
    g.addColorStop(1, `rgba(${col},0.1)`)
    ctx.fillStyle = g
    ctx.fillRect(x0, y - 2, x1 - x0, 9)
    ctx.fillStyle = `rgba(${col},0.95)`
    ctx.fillRect(x0, y, x1 - x0, 1)
    for (let x = x0 + 2; x < x1; x += 5) {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(x + (((frame >> 3) + x) % 3), y + 2, 1, 1)
    }
  } else {
    for (let x = x0 + 2; x < x1; x += 6) {
      const tw = 0.25 + 0.25 * Math.sin(frame / 20 + x)
      ctx.fillStyle = `rgba(${col},${warn ? 0.6 : tw})`
      ctx.fillRect(x, y + 2, 1, 1)
    }
  }
}

/** A lunar sundial: a stone drum with a moon disc that turns when Sally presses UP beside it. */
export function drawDial(ctx, c, r, group, litT, frame) {
  const x = c * TILE + 8,
    base = (r + 1) * TILE
  const col = group ? '#e8d080' : '#c8d8f0'
  ctx.fillStyle = '#4a4650'
  ctx.fillRect(x - 6, base - 9, 12, 9)
  ctx.fillStyle = '#6a6672'
  ctx.fillRect(x - 6, base - 9, 12, 1)
  ctx.fillRect(x - 7, base - 11, 14, 2)
  const turn = litT > 0 ? (STARLIGHT.lit - litT) / 20 : 0
  ctx.save()
  ctx.translate(x, base - 16)
  ctx.rotate(turn)
  ctx.fillStyle = litT > 0 ? col : '#5a5662'
  ctx.beginPath()
  ctx.arc(0, 0, 5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#2a2632'
  ctx.beginPath()
  ctx.arc(2, -1, 4, 0, Math.PI * 2)
  ctx.fill() // the crescent
  ctx.restore()
  if (litT > 0) {
    const g = ctx.createRadialGradient(x, base - 16, 1, x, base - 16, 14)
    g.addColorStop(0, group ? 'rgba(232,208,128,0.35)' : 'rgba(200,216,240,0.35)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - 14, base - 30, 28, 28)
  }
}

/** Thorny brambles creeping along a platform: `len` px of them from x0 in direction dir. */
export function drawBramble(ctx, x0, dir, y, len, frame) {
  if (len <= 0) return
  const xa = dir > 0 ? x0 : x0 - len
  for (let x = 0; x < len; x += 3) {
    const xx = Math.round(xa + x),
      h = 6 + ((x * 7) % 5) + Math.sin(frame / 30 + x) * 0.8
    ctx.strokeStyle = '#2a3a1c'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(xx, y)
    ctx.quadraticCurveTo(xx + 2, y - h * 0.6, xx + 1, y - h)
    ctx.stroke()
    ctx.fillStyle = '#c8b890'
    ctx.fillRect(xx + 2, y - Math.round(h * 0.5), 1, 1)
    ctx.fillRect(xx - 1, y - Math.round(h * 0.8), 1, 1) // thorns
  }
  ctx.fillStyle = '#4a5a2a'
  const tip = dir > 0 ? xa + len : xa
  ctx.fillRect(Math.round(tip) - 1, y - 4, 2, 2)
}

/** A golden apple on its bough. */
export function drawApple(ctx, c, r, frame) {
  const x = c * TILE + 8,
    y = (r + 1) * TILE - 6 + Math.sin(frame / 25 + c) * 0.8
  const g = ctx.createRadialGradient(x, y, 1, x, y, 12)
  g.addColorStop(0, `rgba(255,220,100,${0.35 + 0.1 * Math.sin(frame / 12)})`)
  g.addColorStop(1, 'rgba(255,220,100,0)')
  ctx.fillStyle = g
  ctx.fillRect(x - 12, y - 12, 24, 24)
  drawAppleAt(ctx, x, y)
}

export function drawAppleAt(ctx, x, y) {
  const cx = Math.round(x),
    cy = Math.round(y)
  ctx.fillStyle = '#8a5a10'
  ctx.beginPath()
  ctx.arc(cx, cy, 4, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#e8b830'
  ctx.beginPath()
  ctx.arc(cx, cy, 3.4, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#fff0a0'
  ctx.fillRect(cx - 2, cy - 2, 1, 2)
  ctx.fillStyle = '#4a3010'
  ctx.fillRect(cx, cy - 6, 1, 3)
  ctx.fillStyle = '#3a6a2a'
  ctx.fillRect(cx + 1, cy - 6, 3, 2)
}

/** The stone pedestal at the garden gate, with the apples laid on it so far. */
export function drawPedestal(ctx, c, r, frame, apples = 0) {
  const x = c * TILE + 8,
    base = (r + 1) * TILE
  ctx.fillStyle = '#5a5662'
  ctx.fillRect(x - 7, base - 4, 14, 4)
  ctx.fillRect(x - 4, base - 20, 8, 16)
  ctx.fillRect(x - 8, base - 24, 16, 4)
  ctx.fillStyle = '#7a7684'
  ctx.fillRect(x - 8, base - 24, 16, 1)
  ctx.fillRect(x - 4, base - 20, 1, 16)
  for (let k = 0; k < apples; k++) drawAppleAt(ctx, x - 4 + k * 4, base - 28 - (k === 1 ? 2 : 0))
}

/** The great apple tree's crown of dark leaves, and its roots arching down into the ground. */
export function drawTreeCrown(ctx, x0, w, yTop, yBase, groundY, frame) {
  // roots: twisted, flaring from the trunk's foot to the ground on either side, leaving an arch beneath
  ctx.fillStyle = '#22160e'
  for (const side of [-1, 1]) {
    const ex = side < 0 ? x0 : x0 + w
    ctx.beginPath()
    ctx.moveTo(ex - side * 10, yBase)
    ctx.quadraticCurveTo(ex + side * 4, yBase + 10, ex + side * 22, groundY)
    ctx.lineTo(ex + side * 8, groundY)
    ctx.quadraticCurveTo(ex - side * 2, yBase + 16, ex - side * 18, yBase)
    ctx.closePath()
    ctx.fill()
  }
  ctx.fillStyle = '#3a2818'
  ctx.fillRect(x0 + 6, yBase, w - 12, 3)
  // the crown: clusters of dark leaves around the trunk's head and along the boughs
  const rand = seeded(x0 * 31 + yTop)
  const clusters = []
  for (let k = 0; k < 46; k++) {
    const u = rand()
    const y = yTop - 18 + u * (yBase - yTop) * 0.62
    const spread = 40 + (1 - Math.abs(u - 0.35)) * 70
    clusters.push([x0 + w / 2 + (rand() - 0.5) * spread * 2, y, 8 + rand() * 9])
  }
  for (const [cx, cy, r] of clusters) {
    ctx.fillStyle = 'rgba(14,30,18,0.9)'
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fill()
  }
  for (const [cx, cy, r] of clusters) {
    ctx.fillStyle = 'rgba(30,56,34,0.8)'
    ctx.beginPath()
    ctx.arc(cx - r * 0.25, cy - r * 0.3, r * 0.55, 0, Math.PI * 2)
    ctx.fill()
  }
  // a few golden glints among the leaves
  for (let k = 0; k < 10; k++) {
    const [cx, cy] = clusters[(k * 7) % clusters.length]
    const on = 0.4 + 0.6 * Math.max(0, Math.sin(frame / 30 + k * 2))
    ctx.fillStyle = `rgba(255,220,110,${0.5 * on})`
    ctx.fillRect(Math.round(cx), Math.round(cy), 1, 1)
  }
}

/** Ladon, the sleepless serpent, coiled around the trunk from its roots to its crown; many heads. */
export function drawLadon(ctx, x0, w, yTop, yBase, frame, lanes = []) {
  // the coils: a fat scaled body spiralling up the trunk
  const turns = Math.max(3, Math.round((yBase - yTop) / 40))
  ctx.lineCap = 'round'
  for (let pass = 0; pass < 2; pass++) {
    ctx.strokeStyle = pass ? '#3e5a34' : '#0e1a0e'
    ctx.lineWidth = pass ? 6 : 8
    ctx.beginPath()
    for (let i = 0; i <= turns * 24; i++) {
      const u = i / (turns * 24),
        a = u * turns * Math.PI * 2 + frame / 90
      const y = yBase - u * (yBase - yTop) + Math.sin(a) * 3
      const x = x0 + w / 2 + Math.cos(a) * (w / 2 + 3)
      if (Math.sin(a) < -0.2) {
        ctx.moveTo(x, y)
        continue
      } // behind the trunk
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
  ctx.lineCap = 'butt'
  ctx.fillStyle = '#c8b040'
  for (let i = 0; i < turns * 12; i++) {
    const u = i / (turns * 12),
      a = u * turns * Math.PI * 2 + frame / 90
    if (Math.sin(a) < 0.3) continue
    ctx.fillRect(
      Math.round(x0 + w / 2 + Math.cos(a) * (w / 2 + 3)),
      Math.round(yBase - u * (yBase - yTop) + Math.sin(a) * 3) - 1,
      1,
      1,
    )
  }
  // small heads peering out all over the coils (Apollodorus gives him a hundred)
  for (let k = 0; k < 9; k++) {
    const hx = x0 + ((k * 37) % w),
      hy = yTop + 20 + ((k * 53) % Math.max(10, yBase - yTop - 30))
    const look = Math.sin(frame / 40 + k) > 0 ? 1 : -1
    ctx.fillStyle = '#2a4226'
    ctx.fillRect(hx - 2, hy - 2, 5, 3)
    ctx.fillRect(hx + look * 3 - 1, hy - 1, 3, 2)
    ctx.fillStyle = '#e8c840'
    ctx.fillRect(hx + (look > 0 ? 1 : -1), hy - 2, 1, 1)
  }
  for (const ln of lanes) drawLadonHead(ctx, ln.x, ln.y, ln.dir, ln.state, frame)
}

/** One of Ladon's great heads at a bough, rearing as it draws breath. */
export function drawLadonHead(ctx, x, y, dir, state, frame) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.scale(dir, 1)
  const rear = state === 'warn' ? -2 : 0,
    gape = state === 'breathe' ? 3 : state === 'warn' ? 1 : 0
  ctx.fillStyle = '#0e1a0e'
  ctx.fillRect(-4, -6 + rear, 14, 9 + gape)
  ctx.fillStyle = '#3e5a34'
  ctx.fillRect(-3, -5 + rear, 12, 4) // upper jaw
  ctx.fillStyle = '#34502c'
  ctx.fillRect(-3, 0 + rear + gape, 11, 2) // lower jaw
  ctx.fillStyle = '#5a1a14'
  ctx.fillRect(2, -1 + rear, 7, 1 + gape)
  ctx.fillStyle = '#e8e4d8'
  for (let k = 2; k < 9; k += 2) {
    ctx.fillRect(k, -1 + rear, 1, 1)
    ctx.fillRect(k, rear + gape, 1, 1)
  }
  ctx.fillStyle = state === 'warn' ? '#ffe060' : '#c8a030'
  ctx.fillRect(1, -5 + rear, 2, 1)
  ctx.fillStyle = '#2a4226'
  ctx.fillRect(-5, -7 + rear, 3, 2)
  ctx.fillRect(-2, -8 + rear, 2, 2) // crest
  if (state === 'warn') {
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = `rgba(200,220,120,${0.3 - k * 0.08})`
      ctx.fillRect(10 + k * 3 + (frame % 4), -3 - k, 2, 2)
    }
  }
  ctx.restore()
}

/** Ladon's breath: a hissing stream of burning venom along a bough. */
export function drawBreath(ctx, x, y, dir, len, frame) {
  const n = Math.ceil(len / 4)
  for (let i = 0; i < n; i++) {
    const u = i / n,
      xx = x + dir * i * 4,
      wob = Math.sin(frame / 3 + i) * 2
    const r = 3 + u * 4
    const g = ctx.createRadialGradient(xx, y + wob, 0, xx, y + wob, r + 3)
    g.addColorStop(0, 'rgba(255,240,150,0.9)')
    g.addColorStop(0.5, `rgba(${200 - u * 80},${220 - u * 60},60,0.7)`)
    g.addColorStop(1, 'rgba(80,120,20,0)')
    ctx.fillStyle = g
    ctx.fillRect(xx - r - 3, y + wob - r - 3, (r + 3) * 2, (r + 3) * 2)
  }
}

/** One of the Hesperides, the nymphs of evening, in a long dress the colour of the sunset. */
export function drawHesperis(ctx, x, base, frame, alpha = 1, hue = 0) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.translate(Math.round(x), base)
  const dress = ['#c86a4a', '#a85a8a', '#d8a050'][hue % 3]
  const glow = ctx.createRadialGradient(0, -16, 1, 0, -16, 20)
  glow.addColorStop(0, 'rgba(255,200,140,0.2)')
  glow.addColorStop(1, 'rgba(255,200,140,0)')
  ctx.fillStyle = glow
  ctx.fillRect(-20, -36, 40, 40)
  const sway = Math.sin(frame / 20 + hue) * 1
  ctx.fillStyle = dress
  ctx.beginPath()
  ctx.moveTo(-5 + sway, 0)
  ctx.lineTo(-3, -18)
  ctx.lineTo(3, -18)
  ctx.lineTo(5 + sway, 0)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#d8b090'
  ctx.fillRect(-2, -24, 4, 5)
  ctx.fillStyle = hue === 1 ? '#1a100c' : '#6a3a1a'
  ctx.fillRect(-3, -25, 6, 2)
  ctx.fillRect(2, -24, 2, 7)
  ctx.fillStyle = '#e8c840'
  ctx.fillRect(-1, -26, 2, 1)
  ctx.restore()
}
