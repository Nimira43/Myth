// The Meadow of Anthemoessa and the Strait: the sea, the ship, ropes and oars, the Sirens and Scylla

import { TILE, VIEW_H } from '../config.js'

/** Charybdis: the sea's surface (px) through her cycle — she drains it, then throws it back up. */
export const SEA = { low: 296, mid: 264, high: 216, cycle: 420 }

const SEA_KEYS = [
  [0, 'mid'],
  [60, 'mid'],
  [100, 'low'],
  [220, 'low'],
  [250, 'high'],
  [330, 'high'],
  [390, 'mid'],
  [420, 'mid'],
]

export const SEA_DRAIN = 60,
  SEA_SURGE = 220

export function seaLevel(t) {
  t = ((t % SEA.cycle) + SEA.cycle) % SEA.cycle
  for (let i = 1; i < SEA_KEYS.length; i++) {
    const [t1, k1] = SEA_KEYS[i],
      [t0, k0] = SEA_KEYS[i - 1]
    if (t <= t1) {
      const u = (t - t0) / (t1 - t0),
        e = u * u * (3 - 2 * u)
      return SEA[k0] + (SEA[k1] - SEA[k0]) * e
    }
  }
  return SEA.mid
}

/** 'drain' while she sucks the sea down, 'surge' while she throws it up, else null. */
export function seaPhase(t) {
  t = ((t % SEA.cycle) + SEA.cycle) % SEA.cycle
  if (t >= 60 && t < 220) return 'drain'
  if (t >= 220 && t < 330) return 'surge'
  return null
}

export const SONG_RANGE = 18 * TILE

/** Scylla's heads: swaying at the cave mouth, rearing back with jaws open, a lunge, a bite held, a slow withdrawal. */
export const SCYLLA = { cycle: 220, rest: 90, windup: 22, strike: 12, hold: 30 }

export function scyllaAnchor(cave) {
  return { x: cave.c * TILE + 24, y: (cave.r - 1) * TILE + 10 }
}

/** How far out a head is (0..1), whether its jaws can take Sally, and how wide they gape (0..1). */
export function headReach(t) {
  const S = SCYLLA
  t = ((t % S.cycle) + S.cycle) % S.cycle
  const a = S.rest,
    b = a + S.windup,
    c = b + S.strike,
    d = c + S.hold
  if (t < a) return { k: 0.12 + 0.03 * Math.sin(t / 11), bite: false, gape: 0.1, phase: 'rest' }
  if (t < b) {
    const u = (t - a) / S.windup
    return { k: 0.12 - 0.1 * u, bite: false, gape: u, phase: 'windup' }
  }
  if (t < c) {
    const u = (t - b) / S.strike,
      k = 0.02 + 0.98 * u * u
    return { k, bite: k > 0.75, gape: 1, phase: 'strike' }
  }
  if (t < d) return { k: 1, bite: true, gape: 0.6 + 0.4 * Math.sin((t - c) / 2), phase: 'hold' }
  const u = (t - d) / (S.cycle - d)
  return { k: 1 - 0.88 * u, bite: false, gape: 0.3 * (1 - u), phase: 'withdraw' }
}

export function headPos(anchor, target, k) {
  return { x: anchor.x + (target.x - anchor.x) * k, y: anchor.y + (target.y - anchor.y) * k }
}

/** The open sea, from its surface down, wherever no tile stands in the bottom row. */
export function drawSea(ctx, seaY, frame, cols, whirl = null, phase = null) {
  const y0 = Math.round(seaY)
  for (const [a, b] of cols) {
    const x0 = a * TILE,
      x1 = (b + 1) * TILE
    const grad = ctx.createLinearGradient(0, y0 - 4, 0, VIEW_H)
    grad.addColorStop(0, 'rgba(40,70,78,0.92)')
    grad.addColorStop(1, 'rgba(8,16,22,0.97)')
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.moveTo(x0, VIEW_H)
    for (let x = x0; x <= x1; x += 4)
      ctx.lineTo(x, y0 + Math.sin((x + frame * 1.6) / 11) * 2 + Math.sin((x - frame) / 5) * 0.8)
    ctx.lineTo(x1, VIEW_H)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = 'rgba(210,225,220,0.55)'
    for (let x = x0; x < x1; x += 3) {
      const wy = y0 + Math.sin((x + frame * 1.6) / 11) * 2 + Math.sin((x - frame) / 5) * 0.8
      if ((x * 7 + Math.floor(frame / 6)) % 5 < 2) ctx.fillRect(x, Math.round(wy) - 1, 2, 1)
    }
    if (phase === 'surge') {
      ctx.fillStyle = 'rgba(230,240,235,0.6)'
      for (let k = 0; k < (x1 - x0) / 8; k++) {
        const x = x0 + ((k * 37 + frame * 3) % (x1 - x0))
        ctx.fillRect(x, y0 - 2 - ((k * 13 + frame) % 6), 2, 2)
      }
    }
  }
  if (whirl) {
    // the whirlpool itself, spinning hard while she drinks the sea down
    const spin = frame * (phase === 'drain' ? 0.12 : 0.04)
    const strength = phase === 'drain' ? 1 : 0.45
    ctx.save()
    ctx.translate(whirl.x, y0 + 3)
    ctx.scale(1, 0.3)
    for (let k = 0; k < 5; k++) {
      ctx.strokeStyle = `rgba(200,220,215,${(0.12 + 0.08 * k) * strength})`
      ctx.lineWidth = 2
      ctx.beginPath()
      const r = 6 + k * 7
      ctx.arc(0, 0, r, spin + k, spin + k + Math.PI * 1.2)
      ctx.stroke()
    }
    ctx.fillStyle = `rgba(0,0,0,${0.5 * strength})`
    ctx.beginPath()
    ctx.arc(0, 0, 6 * strength + 2, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
}

/** Odysseus's black ship: hull, painted eye, mast with the sail furled, and the rope at its foot. */
export function drawShipDeck(ctx, x, deckY, w, frame, ropes = 0, total = 0) {
  const y = Math.round(deckY)
  const mastX = x + Math.round(w / 2)
  // mast, yard and furled sail
  ctx.fillStyle = '#3a2418'
  ctx.fillRect(mastX - 1, y - 78, 3, 78)
  ctx.fillStyle = '#2e1c12'
  ctx.fillRect(mastX - 30, y - 72, 60, 3)
  ctx.fillStyle = '#a89878'
  for (let k = -28; k < 28; k += 4) ctx.fillRect(mastX + k, y - 69 + (k % 8 === 0 ? 1 : 0), 4, 4)
  ctx.strokeStyle = 'rgba(120,100,80,0.8)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(mastX, y - 78)
  ctx.lineTo(x + 6, y - 2)
  ctx.moveTo(mastX, y - 78)
  ctx.lineTo(x + w - 10, y - 2)
  ctx.stroke()
  // hull: black, with a stern that curls up and a prow with the painted eye
  ctx.fillStyle = '#16100e'
  ctx.beginPath()
  ctx.moveTo(x - 6, y - 14)
  ctx.quadraticCurveTo(x - 2, y, x + 8, y + 2)
  ctx.lineTo(x + w - 10, y + 2)
  ctx.lineTo(x + w + 6, y - 16)
  ctx.lineTo(x + w + 9, y - 13)
  ctx.lineTo(x + w - 2, y + 26)
  ctx.lineTo(x + 6, y + 26)
  ctx.quadraticCurveTo(x - 6, y + 14, x - 6, y - 14)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#3a2a20'
  ctx.fillRect(x, y, w, 2)
  ctx.fillStyle = '#5a3a28'
  ctx.fillRect(x, y, w, 1)
  ctx.fillStyle = '#7a1a14'
  ctx.fillRect(x + 4, y + 9, w - 12, 2) // a red band
  ctx.fillStyle = '#0a0808'
  for (let k = x + 10; k < x + w - 14; k += 10) ctx.fillRect(k, y + 5, 3, 2) // oar ports
  ctx.fillStyle = '#e8e0cc'
  ctx.fillRect(x + w - 12, y + 4, 6, 3)
  ctx.fillStyle = '#1a1014'
  ctx.fillRect(x + w - 10, y + 4, 2, 3)
  // the rope delivered so far, coiled at the foot of the mast
  for (let k = 0; k < ropes; k++) drawRopeCoil(ctx, mastX + (k % 2 ? 7 : -6), y - 3 - Math.floor(k / 2) * 4)
  if (total && ropes < total && Math.floor(frame / 30) % 2) {
    ctx.fillStyle = 'rgba(240,220,160,0.5)'
    ctx.fillRect(mastX - 4, y - 40, 9, 1)
  }
}

export function drawRopeCoil(ctx, x, y) {
  const cx = Math.round(x),
    cy = Math.round(y)
  ctx.fillStyle = '#5a3c1c'
  ctx.fillRect(cx - 5, cy - 2, 10, 5)
  ctx.fillStyle = '#a07a44'
  ctx.fillRect(cx - 4, cy - 3, 8, 1)
  ctx.fillRect(cx - 5, cy - 1, 10, 1)
  ctx.fillRect(cx - 4, cy + 1, 8, 1)
  ctx.fillStyle = '#c89a5a'
  ctx.fillRect(cx - 2, cy - 3, 3, 1)
}

export function drawRope(ctx, c, r, frame) {
  const bob = Math.sin(frame / 20 + c) > 0.6 ? 1 : 0
  drawRopeCoil(ctx, c * TILE + 8, (r + 1) * TILE - 5 - bob)
  ctx.fillStyle = '#a07a44'
  ctx.fillRect(c * TILE + 12, (r + 1) * TILE - 4 - bob, 1, 4)
}

/** An oar lying where the grey water left it. */
export function drawOar(ctx, c, r, frame) {
  const x = c * TILE,
    y = (r + 1) * TILE - 3
  const glint = Math.floor(frame / 40 + c) % 6 === 0
  ctx.fillStyle = '#3a2614'
  ctx.fillRect(x - 6, y - 1, 22, 3)
  ctx.fillStyle = '#8a6438'
  ctx.fillRect(x - 6, y - 1, 22, 1)
  ctx.fillStyle = '#5a3c1c'
  ctx.fillRect(x + 14, y - 3, 8, 6)
  ctx.fillStyle = glint ? '#c8a070' : '#7a5630'
  ctx.fillRect(x + 15, y - 2, 6, 1)
}

/** Oars laid along the benches. */
export function drawOarOnDeck(ctx, x, y, len) {
  ctx.fillStyle = '#5a3c1c'
  ctx.fillRect(Math.round(x), Math.round(y), len, 2)
  ctx.fillStyle = '#8a6438'
  ctx.fillRect(Math.round(x), Math.round(y), len, 1)
}

/** Oars over Sally's shoulder. */
export function drawOarCarried(ctx, x, y, dir, n) {
  for (let k = 0; k < Math.min(n, 4); k++) {
    const yy = Math.round(y - k * 2)
    ctx.fillStyle = '#5a3c1c'
    ctx.fillRect(Math.round(x - 12), yy, 24, 2)
    ctx.fillStyle = '#8a6438'
    ctx.fillRect(Math.round(x - 12), yy, 24, 1)
    ctx.fillStyle = '#4a3018'
    ctx.fillRect(Math.round(dir < 0 ? x + 8 : x - 14), yy - 2, 6, 5)
  }
}

export function drawWax(ctx, c, r, frame) {
  const x = c * TILE + 8,
    y = (r + 1) * TILE - 4
  const glow = 0.25 + 0.15 * Math.sin(frame / 12 + c)
  ctx.fillStyle = `rgba(255,220,120,${glow})`
  ctx.fillRect(x - 6, y - 7, 12, 9)
  ctx.fillStyle = '#8a6418'
  ctx.fillRect(x - 5, y - 4, 10, 5)
  ctx.fillStyle = '#e8c050'
  ctx.fillRect(x - 4, y - 5, 8, 4)
  ctx.fillStyle = '#c89a30'
  ctx.fillRect(x - 3, y - 4, 1, 1)
  ctx.fillRect(x, y - 3, 1, 1)
  ctx.fillRect(x + 2, y - 4, 1, 1)
}

/** A Siren on her rock among the bones: a bird's body and wings, a woman's head, singing. */
export function drawSiren(ctx, c, r, frame, dir = 1, singing = true) {
  const x = c * TILE + TILE,
    y = (r + 1) * TILE
  ctx.save()
  ctx.translate(x, 0)
  if (dir < 0) ctx.scale(-1, 1)
  // bones at her feet
  ctx.fillStyle = '#c8c0a8'
  ctx.fillRect(-14, y - 2, 7, 2)
  ctx.fillRect(6, y - 2, 8, 2)
  ctx.fillRect(-4, y - 3, 3, 3)
  ctx.fillStyle = '#e0d8c0'
  ctx.fillRect(9, y - 5, 4, 3)
  ctx.fillStyle = '#2a2420'
  ctx.fillRect(10, y - 4, 1, 1)
  // the rock she sits on
  ctx.fillStyle = '#3a3634'
  ctx.fillRect(-8, y - 6, 16, 6)
  ctx.fillStyle = '#4e4a46'
  ctx.fillRect(-8, y - 6, 16, 1)
  // talons, tail and body
  ctx.fillStyle = '#c8a050'
  ctx.fillRect(-3, y - 7, 2, 2)
  ctx.fillRect(2, y - 7, 2, 2)
  ctx.fillStyle = '#3a2a22'
  ctx.beginPath()
  ctx.moveTo(-10, y - 8)
  ctx.lineTo(-4, y - 12)
  ctx.lineTo(-6, y - 7)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#5a4030'
  ctx.beginPath()
  ctx.ellipse(0, y - 13, 6, 6, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#7a5a40'
  ctx.fillRect(1, y - 16, 3, 5)
  // wings, lifting slowly as she sings
  const lift = singing ? Math.sin(frame / 18) * 3 : 0
  ctx.fillStyle = '#4a3428'
  ctx.beginPath()
  ctx.moveTo(-3, y - 17)
  ctx.lineTo(-14, y - 24 - lift)
  ctx.lineTo(-12, y - 14)
  ctx.lineTo(-4, y - 9)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#6a4c38'
  for (let k = 0; k < 3; k++) ctx.fillRect(-12 + k * 3, y - 20 - lift + k * 2, 2, 5)
  // a woman's head, with long dark hair
  ctx.fillStyle = '#1e1614'
  ctx.fillRect(-1, y - 27, 7, 9)
  ctx.fillRect(-2, y - 22, 3, 7)
  ctx.fillStyle = '#d8b8a0'
  ctx.fillRect(1, y - 26, 5, 6)
  ctx.fillRect(2, y - 20, 3, 2)
  ctx.fillStyle = '#1e1614'
  ctx.fillRect(0, y - 27, 7, 2)
  ctx.fillStyle = '#2a1a18'
  ctx.fillRect(4, y - 24, 1, 1)
  const open = singing && Math.floor(frame / 14) % 3 !== 0
  ctx.fillStyle = '#5a1a1a'
  ctx.fillRect(4, y - 22, 2, open ? 2 : 1)
  ctx.restore()
  if (singing) {
    // the song, drifting out over the water
    for (let k = 0; k < 3; k++) {
      const t = (frame + k * 40 + c * 17) % 120
      ctx.fillStyle = `rgba(230,200,255,${0.5 * (1 - t / 120)})`
      ctx.fillRect(
        Math.round(x + dir * (6 + t * 0.5)),
        Math.round(y - 24 - t * 0.15 + Math.sin((t + k * 9) / 8) * 3),
        2,
        1,
      )
    }
  }
}

/** Scylla's cave, high in the cliff: her bulk half-seen inside, and her twelve feet dangling, as Homer says. */
export function drawScyllaCave(ctx, c, r, frame) {
  const x = c * TILE,
    top = (r - 2) * TILE
  ctx.fillStyle = '#050405'
  ctx.beginPath()
  ctx.moveTo(x + 2, top + 48)
  ctx.quadraticCurveTo(x, top + 4, x + 24, top + 2)
  ctx.quadraticCurveTo(x + 48, top + 4, x + 46, top + 48)
  ctx.closePath()
  ctx.fill()
  // the body, a grey-green bulk breathing in the dark
  const breathe = Math.sin(frame / 40) * 1.5
  ctx.fillStyle = '#18201c'
  ctx.beginPath()
  ctx.ellipse(x + 26, top + 26, 15 + breathe, 12 + breathe, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#232e28'
  ctx.beginPath()
  ctx.ellipse(x + 23, top + 22, 9, 6, -0.3, 0, Math.PI * 2)
  ctx.fill()
  for (let k = 0; k < 5; k++) {
    ctx.fillStyle = '#2c3a33'
    ctx.fillRect(x + 16 + k * 4, top + 17 + (k % 2) * 3, 2, 2)
  }
  // twelve feet, thin and dangling below the mouth of the cave
  ctx.strokeStyle = '#2a3430'
  ctx.lineWidth = 1
  for (let k = 0; k < 12; k++) {
    const fx = x + 6 + k * 3.2,
      sway = Math.sin(frame / 17 + k * 1.3) * 2
    const len = 9 + ((k * 7) % 5)
    ctx.beginPath()
    ctx.moveTo(fx, top + 44)
    ctx.quadraticCurveTo(fx + sway, top + 44 + len / 2, fx + sway * 1.5, top + 44 + len)
    ctx.stroke()
    ctx.fillStyle = '#3a4640'
    ctx.fillRect(Math.round(fx + sway * 1.5) - 1, top + 44 + len, 2, 1)
  }
  ctx.strokeStyle = '#2a2826'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x + 2, top + 48)
  ctx.quadraticCurveTo(x, top + 4, x + 24, top + 2)
  ctx.quadraticCurveTo(x + 48, top + 4, x + 46, top + 48)
  ctx.stroke()
}

/** Where along the neck a point lies: a sagging, swaying curve from the cave to the head. */
function neckPoint(a, ctrl, p, u) {
  const v = 1 - u
  return { x: v * v * a.x + 2 * v * u * ctrl.x + u * u * p.x, y: v * v * a.y + 2 * v * u * ctrl.y + u * u * p.y }
}

/** One of Scylla's six heads on its thick, scaled neck, with three rows of teeth. */
export function drawScyllaHead(ctx, anchor, pos, gape = 0, frame = 0, idx = 0) {
  const len = Math.hypot(pos.x - anchor.x, pos.y - anchor.y)
  const sway = Math.sin(frame / 23 + idx * 1.7) * Math.min(14, 4 + len * 0.08)
  const ctrl = {
    x: (anchor.x + pos.x) / 2 + sway,
    y: Math.max(anchor.y, pos.y) + 10 + len * 0.15 + Math.cos(frame / 29 + idx) * 4,
  }
  const n = Math.max(6, Math.ceil(len / 3))
  const pts = []
  for (let i = 0; i <= n; i++) pts.push(neckPoint(anchor, ctrl, pos, i / n))
  const rad = (i) => 5.5 - 2 * (i / n)
  // outline, then the scaled body of the neck, then a pale belly stripe
  ctx.fillStyle = '#0c120f'
  for (let i = 0; i < pts.length; i++) {
    ctx.beginPath()
    ctx.arc(pts[i].x, pts[i].y, rad(i) + 1, 0, Math.PI * 2)
    ctx.fill()
  }
  for (let i = 0; i < pts.length; i++) {
    ctx.fillStyle = i % 3 === 0 ? '#3a4c43' : '#455a4f'
    ctx.beginPath()
    ctx.arc(pts[i].x, pts[i].y, rad(i), 0, Math.PI * 2)
    ctx.fill()
  }
  for (let i = 1; i < pts.length; i += 2) {
    ctx.fillStyle = '#7a8a6e'
    ctx.fillRect(Math.round(pts[i].x) - 1, Math.round(pts[i].y + rad(i) * 0.5), 2, 1)
    ctx.fillStyle = '#5e7466'
    ctx.fillRect(Math.round(pts[i].x) - 1, Math.round(pts[i].y - rad(i) * 0.6), 2, 1)
  }
  // the head, turned along the last stretch of neck
  const prev = pts[Math.max(0, pts.length - 3)]
  const ang = Math.atan2(pos.y - prev.y, pos.x - prev.x)
  const flip = Math.cos(ang) < 0
  ctx.save()
  ctx.translate(pos.x, pos.y)
  ctx.rotate(ang)
  if (flip) ctx.scale(1, -1) // keep the eye on top whichever way she strikes
  const g = 1 + gape * 6 // how wide the jaws are open
  // lower jaw
  ctx.fillStyle = '#0c120f'
  ctx.beginPath()
  ctx.moveTo(-7, 2)
  ctx.lineTo(13, 1 + g)
  ctx.lineTo(13, 4 + g)
  ctx.lineTo(2, 7)
  ctx.lineTo(-7, 6)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#4a5e52'
  ctx.beginPath()
  ctx.moveTo(-6, 3)
  ctx.lineTo(12, 2 + g)
  ctx.lineTo(12, 3 + g)
  ctx.lineTo(2, 6)
  ctx.lineTo(-6, 5)
  ctx.closePath()
  ctx.fill()
  // the red maw
  ctx.fillStyle = '#5a0e10'
  ctx.beginPath()
  ctx.moveTo(-5, 0)
  ctx.lineTo(12, -1 - g * 0.6)
  ctx.lineTo(12, 1 + g)
  ctx.lineTo(-5, 2)
  ctx.closePath()
  ctx.fill()
  // upper jaw and skull, with a ridge of spines
  ctx.fillStyle = '#0c120f'
  ctx.beginPath()
  ctx.moveTo(-9, -1)
  ctx.lineTo(-6, -8)
  ctx.lineTo(4, -8)
  ctx.lineTo(15, -2 - g * 0.6)
  ctx.lineTo(14, 0 - g * 0.6)
  ctx.lineTo(-6, 2)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#4e6457'
  ctx.beginPath()
  ctx.moveTo(-8, -1)
  ctx.lineTo(-5, -7)
  ctx.lineTo(4, -7)
  ctx.lineTo(14, -2 - g * 0.6)
  ctx.lineTo(13, -1 - g * 0.6)
  ctx.lineTo(-6, 1)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#6e8676'
  ctx.fillRect(-4, -7, 8, 1)
  ctx.fillStyle = '#26342c'
  for (const [sx, h] of [
    [-6, 4],
    [-3, 5],
    [0, 4],
    [3, 3],
  ]) {
    ctx.beginPath()
    ctx.moveTo(sx, -7)
    ctx.lineTo(sx + 1, -7 - h)
    ctx.lineTo(sx + 3, -7)
    ctx.closePath()
    ctx.fill()
  }
  // three rows of teeth, top and bottom
  ctx.fillStyle = '#ece6d6'
  for (let row = 0; row < 3; row++) {
    const inset = row * 3
    for (let tx = -2 + inset; tx < 12; tx += 2) {
      const tUp = -1 - g * 0.6 * ((tx + 5) / 17) + row * 0.6
      const tLo = 1 + g * ((tx + 5) / 17) - row * 0.6
      ctx.fillRect(Math.round(tx), Math.round(tUp), 1, 2)
      ctx.fillRect(Math.round(tx), Math.round(tLo) - 1, 1, 2)
    }
  }
  // the eye, a burning slit
  const glow = 0.7 + 0.3 * Math.sin(frame / 5 + idx)
  ctx.fillStyle = `rgba(255,210,60,${glow})`
  ctx.fillRect(-2, -5, 4, 2)
  ctx.fillStyle = '#1a0a04'
  ctx.fillRect(0, -5, 1, 2)
  ctx.restore()
}
