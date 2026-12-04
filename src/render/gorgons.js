// The Isle of the Gorgons: the gifts, the statues, Medusa and her gaze, and Perseus's ship

import { TILE } from '../config.js'
import { drawSprite } from '../sprites.js'

/** Perseus's three gifts, drawn centred at (x, y). */
export function drawGift(ctx, type, x, y, frame = 0) {
  const cx = Math.round(x),
    cy = Math.round(y)
  if (type === 'shield') {
    ctx.fillStyle = '#6a4a1c'
    ctx.beginPath()
    ctx.arc(cx, cy, 6, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#c8963c'
    ctx.beginPath()
    ctx.arc(cx, cy, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#f0d890'
    ctx.beginPath()
    ctx.arc(cx - 1, cy - 1, 2, 0, Math.PI * 2)
    ctx.fill()
    if (Math.floor(frame / 14) % 6 === 0) {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(cx - 3, cy - 3, 1, 1)
    }
  } else if (type === 'helm') {
    ctx.fillStyle = '#1a1820'
    ctx.fillRect(cx - 4, cy - 4, 8, 6)
    ctx.fillRect(cx - 5, cy - 2, 2, 6)
    ctx.fillRect(cx + 3, cy - 2, 2, 6)
    ctx.fillStyle = '#3a3646'
    ctx.fillRect(cx - 3, cy - 4, 6, 1)
    ctx.fillStyle = '#4a2a6a'
    ctx.fillRect(cx - 1, cy - 7, 2, 3) // a dark crest
    ctx.fillStyle = `rgba(120,90,180,${0.3 + 0.2 * Math.sin(frame / 10)})`
    ctx.fillRect(cx - 5, cy - 5, 10, 11)
  } else if (type === 'sandals') {
    ctx.fillStyle = '#6a4a2a'
    ctx.fillRect(cx - 5, cy + 2, 7, 2)
    ctx.fillRect(cx - 4, cy - 1, 2, 3)
    ctx.fillRect(cx - 2, cy, 3, 1)
    const flap = Math.floor(frame / 6) % 2
    ctx.fillStyle = '#f0f0f0'
    ctx.fillRect(cx - 6, cy - 2 - flap, 3, 2)
    ctx.fillRect(cx - 7, cy - 4 - flap, 2, 2)
    ctx.fillStyle = '#c8c8d0'
    ctx.fillRect(cx - 5, cy - 1, 2, 1)
  }
}

export function drawStatue(ctx, sprites, c, r, variant = 0) {
  drawSprite(ctx, sprites.statues, 'poses', variant % 4, c * TILE + TILE / 2, (r + 1) * TILE, false)
}

/** Medusa, and when she gazes, the cone of her sight. */
export function drawMedusa(ctx, sprites, x, y, dir, state, frame) {
  const fr = Math.floor(frame / (state === 'gaze' ? 8 : 14)) % sprites.medusa.meta.animations[state].frames
  drawSprite(ctx, sprites.medusa, state, fr, x, y, dir < 0)
}

export function drawGaze(ctx, ex, ey, dir, range, strength, frame) {
  ctx.save()
  const grad = ctx.createRadialGradient(ex, ey, 2, ex, ey, range)
  grad.addColorStop(0, `rgba(210,255,120,${0.28 * strength})`)
  grad.addColorStop(1, 'rgba(210,255,120,0)')
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.moveTo(ex, ey)
  const a0 = dir > 0 ? -Math.PI / 4 : Math.PI - Math.PI / 4
  ctx.arc(ex, ey, range, a0, a0 + Math.PI / 2)
  ctx.closePath()
  ctx.fill()
  // the stare itself: two bright points
  ctx.fillStyle = `rgba(240,255,170,${0.6 + 0.4 * Math.sin(frame / 3)})`
  ctx.fillRect(ex - 1, ey - 1, 2, 2)
  ctx.restore()
}

/** A Greek ship's prow, with the painted eye, coming in from the left. */
export function drawShip(ctx, x, waterY) {
  const hull = '#2a1e14',
    hi = '#4a3624'
  ctx.fillStyle = hull
  ctx.beginPath()
  ctx.moveTo(x - 90, waterY - 10)
  ctx.lineTo(x, waterY - 10)
  ctx.lineTo(x + 14, waterY - 24)
  ctx.lineTo(x + 16, waterY - 20)
  ctx.lineTo(x + 6, waterY + 4)
  ctx.lineTo(x - 90, waterY + 4)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = hi
  ctx.fillRect(x - 90, waterY - 10, 92, 2)
  ctx.fillStyle = '#e8e0cc'
  ctx.fillRect(x - 6, waterY - 6, 5, 3) // the eye on the bow
  ctx.fillStyle = '#1a1014'
  ctx.fillRect(x - 4, waterY - 6, 2, 3)
  ctx.fillStyle = '#5a2a20'
  ctx.fillRect(x - 60, waterY - 70, 2, 60) // mast
  ctx.fillStyle = 'rgba(190,170,140,0.85)'
  ctx.beginPath()
  ctx.moveTo(x - 82, waterY - 66)
  ctx.lineTo(x - 36, waterY - 66)
  ctx.lineTo(x - 40, waterY - 22)
  ctx.lineTo(x - 78, waterY - 22)
  ctx.closePath()
  ctx.fill()
}
