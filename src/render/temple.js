// The Hall of Two Truths: the hall, the great scale, scarabs, Ammit, the scribes, Anubis, Thoth and the doors of Aaru

import { TILE, VIEW_H, VIEW_W } from '../config.js'
import { backdrops, hashString, seeded } from './util.js'

/** The Hall of Two Truths: painted sandstone, a ceiling of stars, the forty-two judges, the gilded doors to the Field of Reeds. */
export function drawTempleBackdrop(ctx, zone) {
  const key = zone.id + '|temple'
  let cv = backdrops.get(key)
  if (!cv) {
    cv = document.createElement('canvas')
    cv.width = VIEW_W
    cv.height = VIEW_H
    const g = cv.getContext('2d')
    const rand = seeded(hashString(key))
    const grad = g.createLinearGradient(0, 0, 0, VIEW_H)
    grad.addColorStop(0, '#1a1210')
    grad.addColorStop(0.5, '#3a2818')
    grad.addColorStop(1, '#4a3420')
    g.fillStyle = grad
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    // the ceiling: Nut's body of stars, deep blue with yellow five-pointed stars
    g.fillStyle = '#14204a'
    g.fillRect(0, 0, VIEW_W, 20)
    g.fillStyle = '#d4a84a'
    for (let x = 6; x < VIEW_W; x += 14)
      for (let y = 4; y < 18; y += 7) {
        g.fillRect(x + ((y / 7) % 2) * 7, y, 2, 2)
        g.fillRect(x + ((y / 7) % 2) * 7 - 1, y + 1, 4, 1)
      }
    g.fillStyle = '#a83a2a'
    g.fillRect(0, 20, VIEW_W, 2)
    g.fillStyle = '#d4a84a'
    g.fillRect(0, 22, VIEW_W, 1)
    // the frieze of the forty-two assessors, seated, each with the feather of Ma'at
    for (let k = 0; k < 42; k++) {
      const x = 6 + k * 12
      g.fillStyle = '#2a1e14'
      g.fillRect(x, 32, 5, 7)
      g.fillRect(x - 1, 38, 8, 2)
      g.fillStyle = k % 3 === 0 ? '#3a6a8a' : k % 3 === 1 ? '#7a3a2a' : '#4a7a5a'
      g.fillRect(x + 1, 27, 3, 5)
      g.fillStyle = '#e8e0d0'
      g.fillRect(x + 2, 24, 1, 3)
    }
    g.fillStyle = '#d4a84a'
    g.fillRect(0, 42, VIEW_W, 1)
    // registers of painted hieroglyphs down the wall, faded
    for (let y = 50; y < 250; y += 9) {
      for (let x = 4; x < VIEW_W; x += 7) {
        if (rand() < 0.55) continue
        g.fillStyle = `rgba(${rand() < 0.5 ? '40,30,20' : rand() < 0.5 ? '42,90,138' : '168,58,42'},${0.12 + rand() * 0.12})`
        g.fillRect(x, y, 3 + ((rand() * 3) | 0), 4 + ((rand() * 2) | 0))
      }
    }
    // the gilded doors to the Field of Reeds, shut, at the back of the hall
    g.fillStyle = '#2a1c10'
    g.fillRect(226, 196, 60, 92)
    g.fillStyle = '#8a6a28'
    g.fillRect(230, 200, 25, 88)
    g.fillRect(257, 200, 25, 88)
    g.fillStyle = '#d4a84a'
    for (const dx of [230, 257]) {
      g.fillRect(dx + 2, 204, 21, 2)
      g.fillRect(dx + 2, 240, 21, 2)
      g.fillRect(dx + 2, 276, 21, 2)
    }
    g.fillStyle = '#5a4018'
    g.fillRect(255, 200, 2, 88)
    g.fillStyle = '#d4a84a'
    g.fillRect(222, 190, 68, 6)
    g.fillStyle = '#2a5a8a'
    g.fillRect(222, 186, 68, 4)
    // oil lamps along the walls
    for (const lx of [40, 140, 372, 472]) {
      const lg = g.createRadialGradient(lx, 150, 2, lx, 150, 50)
      lg.addColorStop(0, 'rgba(255,190,100,0.25)')
      lg.addColorStop(1, 'rgba(255,190,100,0)')
      g.fillStyle = lg
      g.fillRect(lx - 50, 100, 100, 100)
      g.fillStyle = '#3a2a18'
      g.fillRect(lx - 3, 152, 6, 3)
    }
    backdrops.set(key, cv)
  }
  ctx.drawImage(cv, 0, 0)
}

/** The great balance: a pivot on its post, a beam, two pans on chains, and a stone cradle beside each pan. */
export const SCALE = { half: 112, chain: 64, panW: 48, cradleW: 28, gap: 4, range: 96, K: 0.0012, D: 0.012 }

export function scaleGeometry(c, r) {
  const px = c * TILE + TILE,
    py = (r + 1) * TILE
  return { px, py, rest: py + SCALE.chain }
}

/** Where everything hangs for a given tilt (+1: the left pan is right down). */
export function scaleParts(G, tilt) {
  const ly = G.rest + tilt * SCALE.range,
    ry = G.rest - tilt * SCALE.range
  const lx = G.px - SCALE.half - SCALE.panW / 2,
    rx = G.px + SCALE.half - SCALE.panW / 2
  return {
    left: { x: lx, y: ly },
    right: { x: rx, y: ry },
    cradleL: { x: lx - SCALE.gap - SCALE.cradleW, y: ly },
    cradleR: { x: rx + SCALE.panW + SCALE.gap, y: ry },
  }
}

export function drawScale(ctx, G, tilt, frame, placed = 0, floorY = 288) {
  const P = scaleParts(G, tilt)
  // the post and its base
  ctx.fillStyle = '#5a4018'
  ctx.fillRect(G.px - 4, G.py, 8, floorY - G.py)
  ctx.fillStyle = '#d4a84a'
  ctx.fillRect(G.px - 4, G.py, 2, floorY - G.py)
  ctx.fillStyle = '#8a6a28'
  ctx.fillRect(G.px - 14, floorY - 8, 28, 8)
  ctx.fillStyle = '#d4a84a'
  ctx.fillRect(G.px - 14, floorY - 8, 28, 2)
  // the plummet, hanging straight when the beam is level
  ctx.strokeStyle = 'rgba(212,168,74,0.8)'
  ctx.lineWidth = 1
  const bob = Math.sin(tilt * 1.2) * 10
  ctx.beginPath()
  ctx.moveTo(G.px, G.py + 4)
  ctx.lineTo(G.px + bob, G.py + 40)
  ctx.stroke()
  ctx.fillStyle = '#d4a84a'
  ctx.fillRect(Math.round(G.px + bob) - 2, G.py + 40, 4, 4)
  // the beam, from end to end through the pivot
  const lEnd = { x: G.px - SCALE.half, y: G.py + tilt * SCALE.range },
    rEnd = { x: G.px + SCALE.half, y: G.py - tilt * SCALE.range }
  ctx.strokeStyle = '#3a2810'
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.moveTo(lEnd.x, lEnd.y)
  ctx.lineTo(rEnd.x, rEnd.y)
  ctx.stroke()
  ctx.strokeStyle = '#d4a84a'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(lEnd.x, lEnd.y - 1)
  ctx.lineTo(rEnd.x, rEnd.y - 1)
  ctx.stroke()
  ctx.fillStyle = '#d4a84a'
  ctx.beginPath()
  ctx.arc(G.px, G.py, 6, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#2a5a8a'
  ctx.beginPath()
  ctx.arc(G.px, G.py, 3, 0, Math.PI * 2)
  ctx.fill()
  // chains to the pans and the cradles
  ctx.strokeStyle = 'rgba(212,168,74,0.9)'
  ctx.lineWidth = 1
  const chain = (ex, ey, x0, x1, y) => {
    ctx.beginPath()
    ctx.moveTo(ex, ey)
    ctx.lineTo(x0 + 2, y)
    ctx.moveTo(ex, ey)
    ctx.lineTo(x1 - 2, y)
    ctx.stroke()
  }
  chain(lEnd.x, lEnd.y, P.left.x, P.left.x + SCALE.panW, P.left.y)
  chain(rEnd.x, rEnd.y, P.right.x, P.right.x + SCALE.panW, P.right.y)
  chain(lEnd.x, lEnd.y, P.cradleL.x, P.cradleL.x + SCALE.cradleW, P.cradleL.y)
  chain(rEnd.x, rEnd.y, P.cradleR.x, P.cradleR.x + SCALE.cradleW, P.cradleR.y)
  // the pans: shallow gold dishes
  for (const pan of [P.left, P.right]) {
    ctx.fillStyle = '#6a4a18'
    ctx.beginPath()
    ctx.moveTo(pan.x, pan.y)
    ctx.lineTo(pan.x + SCALE.panW, pan.y)
    ctx.lineTo(pan.x + SCALE.panW - 6, pan.y + 6)
    ctx.lineTo(pan.x + 6, pan.y + 6)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = '#e8c050'
    ctx.fillRect(pan.x, pan.y, SCALE.panW, 2)
  }
  // the cradles: carved stone weights
  for (const cr of [P.cradleL, P.cradleR]) {
    ctx.fillStyle = '#6a5a48'
    ctx.fillRect(cr.x, cr.y, SCALE.cradleW, 10)
    ctx.fillStyle = '#8a7a64'
    ctx.fillRect(cr.x, cr.y, SCALE.cradleW, 2)
    ctx.fillStyle = '#2a5a8a'
    ctx.fillRect(cr.x + 4, cr.y + 4, SCALE.cradleW - 8, 2)
  }
  // on the left pan, the feather of Ma'at; on the right, the heart in its jar, and the scarabs laid by it
  const lf = P.left,
    rt = P.right
  ctx.fillStyle = '#e8e0d0'
  ctx.fillRect(lf.x + 22, lf.y - 16, 3, 16)
  ctx.fillStyle = '#c8c0b0'
  for (let k = 0; k < 6; k++) ctx.fillRect(lf.x + 20 + (k % 2) * 5, lf.y - 15 + k * 2, 2, 1)
  ctx.fillStyle = '#d4a84a'
  ctx.fillRect(lf.x + 21, lf.y - 2, 5, 2)
  ctx.fillStyle = '#8a3a2a'
  ctx.fillRect(rt.x + 20, rt.y - 9, 8, 9)
  ctx.fillStyle = '#a84a3a'
  ctx.fillRect(rt.x + 21, rt.y - 11, 6, 2)
  ctx.fillStyle = '#d4a84a'
  ctx.fillRect(rt.x + 22, rt.y - 6, 4, 1)
  for (let k = 0; k < placed; k++) drawScarabAt(ctx, rt.x + 8 + k * 14 - (k === 2 ? 0 : 0) + (k > 0 ? 18 : 0), rt.y - 3)
}

/** A heart scarab of gold and lapis. */
export function drawScarab(ctx, c, r, frame) {
  const x = c * TILE + 8,
    y = (r + 1) * TILE - 5
  const g = ctx.createRadialGradient(x, y, 1, x, y, 11)
  g.addColorStop(0, `rgba(255,210,100,${0.3 + 0.12 * Math.sin(frame / 13 + c)})`)
  g.addColorStop(1, 'rgba(255,210,100,0)')
  ctx.fillStyle = g
  ctx.fillRect(x - 11, y - 11, 22, 22)
  drawScarabAt(ctx, x, y)
}

export function drawScarabAt(ctx, x, y) {
  const cx = Math.round(x),
    cy = Math.round(y)
  ctx.fillStyle = '#6a4a10'
  ctx.fillRect(cx - 4, cy - 3, 8, 6)
  ctx.fillStyle = '#e8b830'
  ctx.fillRect(cx - 3, cy - 3, 6, 5)
  ctx.fillRect(cx - 2, cy - 5, 4, 2)
  ctx.fillStyle = '#2a4a8a'
  ctx.fillRect(cx - 1, cy - 2, 2, 4)
  ctx.fillStyle = '#fff0a0'
  ctx.fillRect(cx - 3, cy - 3, 1, 1)
  ctx.fillStyle = '#6a4a10'
  ctx.fillRect(cx - 5, cy - 1, 1, 2)
  ctx.fillRect(cx + 4, cy - 1, 1, 2)
}

/** Ammit, the Devourer: crocodile's head, lion's forequarters, hippopotamus's hindquarters. */
export function drawAmmit(ctx, x, y, dir, lunge, frame) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.scale(dir, 1)
  const step = lunge > 0 ? 0 : Math.sin(frame / 6) * 2
  const rise = lunge * 26
  ctx.rotate(-lunge * 0.7)
  // hippopotamus hindquarters
  ctx.fillStyle = '#5a4a5a'
  ctx.beginPath()
  ctx.ellipse(-12, -9, 10, 8, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#4a3a4a'
  ctx.fillRect(-18, -4, 5, 4 + step)
  ctx.fillRect(-9, -4, 5, 4 - step)
  // lion forequarters and mane
  ctx.fillStyle = '#b8863a'
  ctx.beginPath()
  ctx.ellipse(2, -10, 9, 7, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#8a5a20'
  ctx.beginPath()
  ctx.ellipse(7, -13, 7, 8, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#b8863a'
  ctx.fillRect(0, -5, 4, 5 - step)
  ctx.fillRect(6, -5, 4, 5 + step)
  // crocodile head, jaws opening as she lunges
  const gape = lunge > 0 ? 4 + 3 * lunge : 1
  ctx.fillStyle = '#3a5a3a'
  ctx.fillRect(10, -17, 16, 4)
  ctx.fillRect(10, -13 + gape, 15, 3)
  ctx.fillStyle = '#5a1a14'
  ctx.fillRect(12, -13, 13, gape)
  ctx.fillStyle = '#e8e4d8'
  for (let k = 12; k < 25; k += 2) {
    ctx.fillRect(k, -13, 1, 1)
    ctx.fillRect(k, -14 + gape, 1, 1)
  }
  ctx.fillStyle = '#e0c040'
  ctx.fillRect(13, -18, 2, 2)
  ctx.restore()
}

/** One of Thoth's ibis-headed scribes on a ledge, reed pen raised. */
export function drawScribe(ctx, x, base, dir, state, frame) {
  ctx.save()
  ctx.translate(Math.round(x), base)
  ctx.scale(dir, 1)
  ctx.fillStyle = '#e8e0d0'
  ctx.fillRect(-4, -14, 8, 14) // kilt and robe
  ctx.fillStyle = '#c8a070'
  ctx.fillRect(-3, -22, 6, 8) // body
  ctx.fillStyle = '#d4a84a'
  ctx.fillRect(-4, -20, 8, 2) // collar
  ctx.fillStyle = '#1a1414'
  ctx.fillRect(-2, -28, 6, 6) // ibis head, black
  ctx.fillStyle = '#1a1414'
  ctx.beginPath()
  ctx.moveTo(3, -26)
  ctx.quadraticCurveTo(10, -24, 11, -18)
  ctx.lineTo(10, -18)
  ctx.quadraticCurveTo(9, -23, 3, -24)
  ctx.fill() // curved beak
  ctx.fillStyle = '#2a5a8a'
  ctx.fillRect(-4, -29, 4, 9) // wig lappet
  ctx.fillStyle = '#e8e0d0'
  ctx.fillRect(1, -27, 1, 1)
  // the scribe's palette and the raised reed pen
  ctx.fillStyle = '#c8b090'
  ctx.fillRect(2, -17, 6, 3)
  const raise = state === 'warn' ? -4 : state === 'fire' ? -2 : 0
  ctx.fillStyle = '#4a3a20'
  ctx.fillRect(6, -19 + raise, 1, 6)
  if (state !== 'idle') {
    const gl = ctx.createRadialGradient(7, -19 + raise, 0, 7, -19 + raise, 7)
    gl.addColorStop(0, state === 'fire' ? 'rgba(160,200,255,0.9)' : 'rgba(160,200,255,0.5)')
    gl.addColorStop(1, 'rgba(160,200,255,0)')
    ctx.fillStyle = gl
    ctx.fillRect(0, -26 + raise, 14, 14)
  }
  ctx.restore()
}

/** A beam of ink-light from a scribe's pen: dark ink at its heart, blue fire at its edges. */
export function drawInkBeam(ctx, x0, x1, y, frame) {
  const a = Math.min(x0, x1),
    b = Math.max(x0, x1)
  ctx.fillStyle = 'rgba(120,170,255,0.25)'
  ctx.fillRect(a, y - 4, b - a, 8)
  ctx.fillStyle = 'rgba(170,210,255,0.85)'
  ctx.fillRect(a, y - 2, b - a, 4)
  ctx.fillStyle = '#0a0a1a'
  ctx.fillRect(a, y - 1, b - a, 2)
  ctx.fillStyle = 'rgba(220,240,255,0.9)'
  for (let x = a + ((frame * 5) % 12); x < b; x += 12) ctx.fillRect(x, y - 3 + ((x / 12) % 2) * 5, 3, 1) // drifting glyph-sparks
}

/** Anubis, jackal-headed, kneeling at the post of the scale to steady the plummet. */
export function drawAnubis(ctx, x, base, frame) {
  ctx.save()
  ctx.translate(Math.round(x), base)
  ctx.fillStyle = '#e8e0d0'
  ctx.fillRect(-6, -9, 12, 9) // kilt, kneeling
  ctx.fillStyle = '#1a1416'
  ctx.fillRect(-4, -19, 8, 10) // body (black: the colour of rebirth)
  ctx.fillStyle = '#d4a84a'
  ctx.fillRect(-5, -17, 10, 2) // collar
  ctx.fillStyle = '#1a1416'
  ctx.fillRect(-2, -26, 7, 7)
  ctx.fillRect(4, -23, 6, 3) // jackal head and muzzle
  ctx.fillRect(-1, -31, 2, 5)
  ctx.fillRect(3, -31, 2, 5) // tall ears
  ctx.fillStyle = '#d4a84a'
  ctx.fillRect(1, -24, 1, 1)
  ctx.fillStyle = '#1a1416'
  ctx.fillRect(4, -16, 7, 2) // arm reaching to the plummet
  ctx.restore()
}

/** Thoth, ibis-headed scribe of the gods, writing the verdict on his palette. */
export function drawThoth(ctx, x, base, frame, alpha = 1, writing = true) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.translate(Math.round(x), base)
  const glow = ctx.createRadialGradient(0, -18, 1, 0, -18, 24)
  glow.addColorStop(0, 'rgba(200,220,255,0.22)')
  glow.addColorStop(1, 'rgba(200,220,255,0)')
  ctx.fillStyle = glow
  ctx.fillRect(-24, -42, 48, 48)
  ctx.fillStyle = '#e8e0d0'
  ctx.fillRect(-5, -14, 10, 14)
  ctx.fillStyle = '#2a5a8a'
  ctx.fillRect(-5, -24, 10, 10)
  ctx.fillStyle = '#d4a84a'
  ctx.fillRect(-6, -22, 12, 2)
  ctx.fillStyle = '#1a1414'
  ctx.fillRect(-3, -31, 7, 7)
  ctx.beginPath()
  ctx.moveTo(3, -29)
  ctx.quadraticCurveTo(12, -27, 13, -19)
  ctx.lineTo(12, -19)
  ctx.quadraticCurveTo(10, -25, 3, -27)
  ctx.fill()
  ctx.fillStyle = '#e8c050'
  ctx.beginPath()
  ctx.arc(0, -36, 4, 0, Math.PI * 2)
  ctx.fill() // the moon disc
  ctx.fillStyle = '#c8b090'
  ctx.fillRect(-12, -18, 9, 4) // palette
  const w = writing ? Math.sin(frame / 4) * 1.5 : 0
  ctx.fillStyle = '#4a3a20'
  ctx.fillRect(-8 + w, -24, 1, 7)
  ctx.restore()
}

/** A cartouche: a name in hieroglyphs inside its oval rope, glowing as it is written. */
export function drawCartouche(ctx, x, y, k, frame, name = 'ani') {
  const w = 60,
    h = 20
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.fillStyle = `rgba(255,220,130,${0.25 * k})`
  ctx.fillRect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12)
  ctx.strokeStyle = `rgba(232,192,80,${k})`
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(-w / 2 + h / 2, -h / 2)
  ctx.lineTo(w / 2 - h / 2, -h / 2)
  ctx.arc(w / 2 - h / 2, 0, h / 2, -Math.PI / 2, Math.PI / 2)
  ctx.lineTo(-w / 2 + h / 2, h / 2)
  ctx.arc(-w / 2 + h / 2, 0, h / 2, Math.PI / 2, Math.PI * 1.5)
  ctx.stroke()
  ctx.fillRect(w / 2 + 1, -h / 2, 2, h)
  if (name === 'osiris') {
    // OSIRIS: the throne, then the eye
    const glyphs = Math.floor(k * 2.99)
    ctx.fillStyle = `rgba(168,58,42,${Math.min(1, k * 1.5)})`
    if (glyphs > 0) {
      ctx.fillRect(-14, -5, 2, 9) // throne: its back
      ctx.fillRect(-14, 2, 9, 2) // and seat
      ctx.fillRect(-7, -1, 2, 3)
    }
    if (glyphs > 1) {
      ctx.fillStyle = `rgba(30,30,40,${k})`
      ctx.fillRect(1, -2, 12, 1) // the eye
      ctx.fillRect(2, 2, 10, 1)
      ctx.fillRect(1, -1, 1, 3)
      ctx.fillRect(12, -1, 1, 3)
      ctx.fillRect(6, -1, 3, 3)
      ctx.fillRect(13, -4, 3, 1) // brow
      ctx.fillRect(0, -4, 13, 1)
    }
    ctx.restore()
    return
  }
  if (name === 'unas') {
    // UNAS: the hare (wn), water (n), the reed (i), the folded cloth (s)
    const glyphs = Math.floor(k * 4.99)
    ctx.fillStyle = `rgba(168,58,42,${Math.min(1, k * 1.5)})`
    if (glyphs > 0) {
      ctx.fillRect(-20, -1, 6, 3) // hare: body
      ctx.fillRect(-15, -4, 2, 3) // head
      ctx.fillRect(-15, -7, 1, 3) // long ears
      ctx.fillRect(-14, -7, 1, 3)
      ctx.fillRect(-20, 2, 1, 2)
      ctx.fillRect(-15, 2, 1, 2)
    }
    if (glyphs > 1) {
      ctx.fillStyle = `rgba(42,90,138,${k})`
      for (let i = 0; i < 4; i++) ctx.fillRect(-10 + i * 2, i % 2 ? 0 : -1, 2, 1) // water
    }
    if (glyphs > 2) {
      ctx.fillStyle = `rgba(168,58,42,${k})`
      ctx.fillRect(1, -5, 1, 9) // reed
      ctx.fillRect(2, -5, 2, 2)
    }
    if (glyphs > 3) {
      ctx.fillRect(7, -3, 3, 7) // folded cloth
      ctx.fillRect(10, -3, 2, 2)
    }
    ctx.restore()
    return
  }
  if (name === 'ra') {
    // R-A: the mouth, the forearm, then the sun disk as its sign
    const glyphs = Math.floor(k * 3.99)
    ctx.fillStyle = `rgba(168,58,42,${Math.min(1, k * 1.5)})`
    if (glyphs > 0) {
      ctx.fillRect(-18, -2, 10, 3) // mouth
      ctx.fillRect(-17, -3, 8, 1)
      ctx.fillRect(-17, 1, 8, 1)
    }
    if (glyphs > 1) {
      ctx.fillRect(-5, -1, 10, 2) // forearm
      ctx.fillRect(4, -3, 2, 2) // hand
      ctx.fillRect(-6, -2, 2, 3)
    }
    if (glyphs > 2) {
      ctx.fillStyle = `rgba(200,120,30,${k})`
      ctx.beginPath()
      ctx.arc(14, 0, 5, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = `rgba(42,90,138,${k})`
      ctx.fillRect(13, -1, 2, 2)
    }
    ctx.restore()
    return
  }
  // A-N-I: reed leaf, water, reed leaf; then the seated scribe
  const glyphs = Math.floor(k * 4.99)
  ctx.fillStyle = `rgba(42,90,138,${Math.min(1, k * 1.5)})`
  if (glyphs > 0) {
    ctx.fillRect(-18, -6, 2, 10)
    ctx.fillRect(-17, -7, 2, 2)
  }
  if (glyphs > 1) {
    for (let i = 0; i < 3; i++) ctx.fillRect(-10, -4 + i * 3, 9, 1)
  }
  if (glyphs > 2) {
    ctx.fillRect(4, -6, 2, 10)
    ctx.fillRect(5, -7, 2, 2)
  }
  if (glyphs > 3) {
    ctx.fillStyle = `rgba(168,58,42,${k})`
    ctx.fillRect(12, -2, 6, 6)
    ctx.fillRect(13, -6, 3, 4)
  }
  ctx.restore()
}

/** The doors to the Field of Reeds swinging open on golden light and green reeds. */
export function drawAaruDoors(ctx, k, frame) {
  const x = 226,
    y = 196,
    w = 60,
    h = 92
  ctx.save()
  ctx.fillStyle = '#e8d080'
  ctx.fillRect(x + 4, y + 4, w - 8, h - 4)
  const sky = ctx.createLinearGradient(0, y, 0, y + h)
  sky.addColorStop(0, '#fff4c8')
  sky.addColorStop(1, '#e8c060')
  ctx.fillStyle = sky
  ctx.fillRect(x + 4, y + 4, w - 8, h - 4)
  ctx.fillStyle = '#4a8a3a'
  for (let rx = x + 6; rx < x + w - 6; rx += 3) {
    const rh = 14 + ((rx * 7) % 9)
    ctx.fillRect(rx, y + h - rh, 1, rh)
    ctx.fillStyle = rx % 2 ? '#6aa84a' : '#4a8a3a'
  }
  ctx.fillStyle = '#2a5a8a'
  ctx.fillRect(x + 4, y + h - 6, w - 8, 3)
  // the two leaves of the door, folding back
  const open = k * 25
  ctx.fillStyle = '#8a6a28'
  ctx.fillRect(x + 4, y + 4, Math.max(1, 25 - open), h - 4)
  ctx.fillRect(x + w - 4 - Math.max(1, 25 - open), y + 4, Math.max(1, 25 - open), h - 4)
  const light = ctx.createRadialGradient(x + w / 2, y + h / 2, 4, x + w / 2, y + h / 2, 140)
  light.addColorStop(0, `rgba(255,230,150,${0.4 * k})`)
  light.addColorStop(1, 'rgba(255,230,150,0)')
  ctx.fillStyle = light
  ctx.fillRect(0, 0, VIEW_W, VIEW_H)
  ctx.restore()
}
