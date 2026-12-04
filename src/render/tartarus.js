// The Crag of Tartarus: Tantalus and his fruit, Sisyphus's boulder and Ixion's wheel

import { TILE } from '../config.js'
import { drawSprite } from '../sprites.js'

/** One of the fruits that hang over Tantalus: a pear, with a leaf. */
export function drawFruit(ctx, x, y, frame) {
  const cx = Math.round(x),
    cy = Math.round(y + Math.sin(frame / 15 + x) * 1)
  ctx.fillStyle = '#4a6a2a'
  ctx.fillRect(cx, cy - 7, 1, 2)
  ctx.fillRect(cx + 1, cy - 7, 3, 1) // stalk and leaf
  ctx.fillStyle = '#7a8a2a'
  ctx.fillRect(cx - 1, cy - 5, 3, 3)
  ctx.fillRect(cx - 3, cy - 2, 7, 5)
  ctx.fillRect(cx - 2, cy + 3, 5, 1)
  ctx.fillStyle = '#c8b84a'
  ctx.fillRect(cx - 2, cy - 1, 2, 2)
  ctx.fillStyle = '#4e5a1c'
  ctx.fillRect(cx + 2, cy, 2, 3)
}

/** Sisyphus's boulder, rolling. */
export function drawBoulder(ctx, x, y, angle) {
  const r = 7
  ctx.fillStyle = '#4a4440'
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#6a625a'
  ctx.beginPath()
  ctx.arc(x - 2, y - 2, r - 3, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#2a2622'
  ctx.lineWidth = 1
  for (let k = 0; k < 3; k++) {
    // cracks turn with the roll
    const a = angle + k * 2.1
    ctx.beginPath()
    ctx.moveTo(x + Math.cos(a) * 2, y + Math.sin(a) * 2)
    ctx.lineTo(x + Math.cos(a) * (r - 1), y + Math.sin(a) * (r - 1))
    ctx.stroke()
  }
}

export const WHEEL_R = 26

/** Ixion bound to his burning wheel. Returns the positions of its three fires. */
export function drawWheel(ctx, cx, cy, angle, frame) {
  const fires = []
  ctx.strokeStyle = '#6a4a24'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(cx, cy, WHEEL_R, 0, Math.PI * 2)
  ctx.stroke()
  ctx.strokeStyle = '#a8783a'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.arc(cx, cy, WHEEL_R - 1, 0, Math.PI * 2)
  ctx.stroke()
  for (let k = 0; k < 6; k++) {
    // spokes
    const a = angle + (k * Math.PI) / 3
    ctx.strokeStyle = '#5a3e1e'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx + Math.cos(a) * WHEEL_R, cy + Math.sin(a) * WHEEL_R)
    ctx.stroke()
  }
  // Ixion, spread-eagled on the hub
  ctx.strokeStyle = '#9c9084'
  ctx.lineWidth = 2
  for (const off of [0.7, 2.4, 3.9, 5.5]) {
    const a = angle + off
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx + Math.cos(a) * 9, cy + Math.sin(a) * 9)
    ctx.stroke()
  }
  ctx.fillStyle = '#9c9084'
  ctx.fillRect(cx - 2, cy - 2, 4, 4)
  ctx.fillStyle = '#3a3430'
  ctx.fillRect(cx + Math.cos(angle) * 4 - 1, cy + Math.sin(angle) * 4 - 1, 3, 3)
  // three fires on the rim
  for (let k = 0; k < 3; k++) {
    const a = angle + (k * Math.PI * 2) / 3
    const fx = cx + Math.cos(a) * WHEEL_R,
      fy = cy + Math.sin(a) * WHEEL_R
    fires.push({ x: fx, y: fy })
    const fl = 0.7 + 0.3 * Math.sin(frame / 3 + k)
    const glow = ctx.createRadialGradient(fx, fy, 1, fx, fy, 12)
    glow.addColorStop(0, `rgba(255,170,60,${0.6 * fl})`)
    glow.addColorStop(1, 'rgba(255,90,20,0)')
    ctx.fillStyle = glow
    ctx.fillRect(fx - 12, fy - 12, 24, 24)
    ctx.fillStyle = '#e8501a'
    ctx.fillRect(fx - 3, fy - 5, 6, 7)
    ctx.fillStyle = '#ffc040'
    ctx.fillRect(fx - 2, fy - 3, 4, 4)
    ctx.fillStyle = '#fff4c0'
    ctx.fillRect(fx - 1, fy - 1, 2, 2)
  }
  return fires
}

/** Tantalus in his pool, with the water lapping at his knees. */
export function drawTantalus(ctx, sprites, c, r, frame) {
  const x = c * TILE + TILE / 2,
    y = (r + 1) * TILE
  const anim = Math.floor(frame / 200) % 3 === 2 ? 'stoop' : 'reach'
  const fr = Math.floor(frame / 40) % sprites.tantalus.meta.animations[anim].frames
  drawSprite(ctx, sprites.tantalus, anim, fr, x, y, false)
  ctx.fillStyle = 'rgba(28,56,80,0.75)'
  ctx.fillRect(x - 8, y - 8, 16, 8)
  ctx.fillStyle = 'rgba(120,150,180,0.6)'
  ctx.fillRect(x - 8, y - 8, 16, 1)
}
