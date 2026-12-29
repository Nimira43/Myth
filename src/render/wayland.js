// The Smithy of Wayland: the island at night, the sea and its cliffs, the waterwheel, the tower, the winches, cages and
// anvils, the king's guards and their lanterns, the tongs, Egil and his birds, Weland and his wings, King Nithhad

import { VIEW_H, VIEW_W } from '../config.js'

const rect = (ctx, x, y, w, h, col) => {
  ctx.fillStyle = col
  ctx.fillRect(Math.round(x), Math.round(y), w, h)
}

/** Night over Nithhad's island: stars, a low moon, the black sea, the cliffs, the forge's glow and the tower. */
export function drawWaylandBackdrop(ctx, frame = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H)
  g.addColorStop(0, '#05070e')
  g.addColorStop(0.6, '#0e1420')
  g.addColorStop(1, '#141a22')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, VIEW_W, VIEW_H)
  // stars
  for (let i = 0; i < 70; i++) {
    const x = (i * 97) % VIEW_W,
      y = (i * 53) % 150
    const tw = 0.4 + 0.4 * Math.sin(frame / 40 + i)
    ctx.fillStyle = `rgba(220,226,240,${tw})`
    ctx.fillRect(x, y, 1, 1)
  }
  // a low moon over the sea
  ctx.fillStyle = 'rgba(230,226,200,0.85)'
  ctx.beginPath()
  ctx.arc(120, 52, 11, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(230,226,200,0.08)'
  ctx.beginPath()
  ctx.arc(120, 52, 26, 0, Math.PI * 2)
  ctx.fill()
  // the far shore, low and black
  ctx.fillStyle = '#0a0e14'
  ctx.beginPath()
  ctx.moveTo(0, 250)
  for (let x = 0; x <= VIEW_W; x += 32) ctx.lineTo(x, 238 + Math.sin(x / 50) * 6)
  ctx.lineTo(VIEW_W, 260)
  ctx.lineTo(0, 260)
  ctx.fill()
  // the timber frame of the smithy: posts and braces behind the floors
  ctx.fillStyle = 'rgba(40,28,20,0.75)'
  for (const x of [88, 184, 280, 376]) ctx.fillRect(x, 8, 6, 280)
  ctx.strokeStyle = 'rgba(40,28,20,0.6)'
  ctx.lineWidth = 3
  for (const x of [88, 184, 280]) {
    ctx.beginPath()
    ctx.moveTo(x + 6, 110)
    ctx.lineTo(x + 96, 168)
    ctx.stroke()
  }
  // chains hanging in the dark
  ctx.fillStyle = 'rgba(90,90,96,0.55)'
  for (const x of [140, 236, 330]) for (let y = 4; y < 90; y += 5) ctx.fillRect(x + ((y / 5) % 2), y, 2, 3)
  // the forge's red glow from the east
  const gl = ctx.createRadialGradient(480, 230, 10, 480, 230, 200)
  gl.addColorStop(0, 'rgba(230,90,30,0.35)')
  gl.addColorStop(1, 'rgba(230,90,30,0)')
  ctx.fillStyle = gl
  ctx.fillRect(0, 0, VIEW_W, VIEW_H)
  // a waterwheel turning in the race below the floors
  const wx = 300,
    wy = 282,
    R = 26
  ctx.strokeStyle = '#2a1c12'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(wx, wy, R, 0, Math.PI * 2)
  ctx.stroke()
  for (let i = 0; i < 8; i++) {
    const a = frame / 60 + (i * Math.PI) / 4
    ctx.beginPath()
    ctx.moveTo(wx, wy)
    ctx.lineTo(wx + Math.cos(a) * R, wy + Math.sin(a) * R)
    ctx.stroke()
    ctx.fillStyle = '#3a2818'
    ctx.fillRect(Math.round(wx + Math.cos(a) * R) - 3, Math.round(wy + Math.sin(a) * R) - 3, 6, 6)
  }
}

/** A winch: a drum of chain on a frame, with a handle that turns when it is wound. */
export function drawWinch(ctx, x, feet, turn, f) {
  rect(ctx, x - 8, feet - 4, 16, 4, '#3a2818')
  rect(ctx, x - 7, feet - 16, 2, 12, '#4a3424')
  rect(ctx, x + 5, feet - 16, 2, 12, '#4a3424')
  rect(ctx, x - 6, feet - 14, 12, 7, '#55575c') // the drum of chain
  ctx.fillStyle = '#7a7c82'
  for (let i = 0; i < 4; i++) ctx.fillRect(x - 5 + i * 3, feet - 13, 2, 5)
  const a = turn > 0 ? f / 3 : 0.6
  const hx = x + Math.cos(a) * 6,
    hy = feet - 10 + Math.sin(a) * 6
  ctx.strokeStyle = '#6a4c34'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x, feet - 10)
  ctx.lineTo(hx, hy)
  ctx.stroke()
  rect(ctx, hx - 1, hy - 1, 3, 3, '#8a6a4a')
}

/** A cage or an anvil platform on its chain. (x, y) is the top-left of the surface she stands on. */
export function drawHoist(ctx, kind, x, y, w, f) {
  // the chain, up out of sight
  ctx.fillStyle = '#6a6c72'
  const cx = x + w / 2
  for (let cy = y - (kind === 'cage' ? 36 : 2); cy > -4; cy -= 5)
    ctx.fillRect(Math.round(cx - 1 + ((cy / 5) % 2)), Math.round(cy - 3), 2, 4)
  if (kind === 'cage') {
    rect(ctx, x, y, w, 4, '#4a4c52') // the floor
    rect(ctx, x, y + 4, w, 2, '#26282c')
    rect(ctx, x, y - 34, w, 3, '#4a4c52') // the top
    ctx.fillStyle = '#5a5c62'
    for (let bx = x; bx <= x + w - 2; bx += 6) ctx.fillRect(bx, y - 32, 2, 32) // the bars
    rect(ctx, cx - 4, y - 38, 8, 4, '#3a3c42')
  } else {
    // a great anvil slung on chains
    rect(ctx, x + 2, y, w - 4, 6, '#3a3c40')
    rect(ctx, x + 2, y, w - 4, 1, '#6a6c72')
    rect(ctx, x - 2, y + 1, 6, 3, '#3a3c40') // the horn
    rect(ctx, x + 12, y + 6, w - 24, 6, '#2e3034') // the waist
    rect(ctx, x + 8, y + 12, w - 16, 3, '#3a3c40') // the foot
    ctx.strokeStyle = '#6a6c72'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(x + 6, y)
    ctx.lineTo(cx, y - 14)
    ctx.lineTo(x + w - 6, y)
    ctx.stroke()
  }
}

/** One of King Nithhad's guards: helmet, spear, and a lantern held out before him, lighting the way ahead. */
export function drawKingsGuard(ctx, x, feet, dir, f, waiting, reach) {
  // the lantern's light, a warm cone ahead of him
  const lx = x + dir * 8,
    ly = feet - 18
  const g = ctx.createLinearGradient(lx, 0, lx + dir * reach, 0)
  g.addColorStop(0, 'rgba(255,200,110,0.32)')
  g.addColorStop(1, 'rgba(255,200,110,0)')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.moveTo(lx, ly - 3)
  ctx.lineTo(lx + dir * reach, feet - 32)
  ctx.lineTo(lx + dir * reach, feet)
  ctx.lineTo(lx, ly + 3)
  ctx.closePath()
  ctx.fill()
  ctx.save()
  ctx.translate(Math.round(x), Math.round(feet))
  ctx.scale(dir, 1)
  const step = waiting ? 0 : Math.round(Math.sin(f / 6) * 2)
  rect(ctx, -4 + step, -10, 3, 10, '#2a2420')
  rect(ctx, 1 - step, -10, 3, 10, '#2a2420')
  rect(ctx, -5, -24, 10, 15, '#5a3a2a') // tunic
  rect(ctx, -5, -14, 10, 2, '#3a2418') // belt
  rect(ctx, -3, -30, 6, 6, '#c8a888')
  rect(ctx, -4, -33, 8, 4, '#6a6e74') // helmet
  rect(ctx, -1, -35, 2, 2, '#6a6e74')
  rect(ctx, -8, -40, 1, 40, '#6a4c34') // spear
  rect(ctx, -9, -44, 3, 4, '#a0a6ac')
  // the lantern
  rect(ctx, 6, -22, 2, 4, '#2a2420')
  rect(ctx, 5, -19, 5, 6, '#e8b860')
  rect(ctx, 5, -19, 5, 1, '#3a3028')
  ctx.restore()
}

/** The red-hot tongs, swinging from a beam. */
export function drawTongs(ctx, px, py, a, len, f) {
  const sx = Math.sin(a),
    cy = Math.cos(a)
  // the chain to the beam
  ctx.fillStyle = '#5a5c62'
  const chain = len * 0.45
  for (let d = 0; d < chain; d += 4) ctx.fillRect(Math.round(px + sx * d) - 1, Math.round(py + cy * d) - 1, 2, 3)
  rect(ctx, px - 3, py - 2, 6, 3, '#3a2818')
  // the iron arms, cooling dark to glowing red at the jaws
  ctx.lineCap = 'round'
  for (let i = 0; i < 2; i++) {
    const off = i ? 2 : -2
    const nx = cy * off,
      ny = -sx * off
    const x0 = px + sx * chain,
      y0 = py + cy * chain
    const x1 = px + sx * len + nx,
      y1 = py + cy * len + ny
    const g = ctx.createLinearGradient(x0, y0, x1, y1)
    g.addColorStop(0, '#3a3a3e')
    g.addColorStop(0.5, '#8a3018')
    g.addColorStop(1, `rgb(255,${150 + 40 * Math.sin(f / 7)},60)`)
    ctx.strokeStyle = g
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(x0, y0)
    ctx.lineTo(x1, y1)
    ctx.stroke()
  }
  const tx = px + sx * len,
    ty = py + cy * len
  const gl = ctx.createRadialGradient(tx, ty, 1, tx, ty, 12)
  gl.addColorStop(0, 'rgba(255,140,60,0.55)')
  gl.addColorStop(1, 'rgba(255,140,60,0)')
  ctx.fillStyle = gl
  ctx.fillRect(tx - 12, ty - 12, 24, 24)
}

/** Egil the archer on the cliff, drawing his bow (`draw` 0..1). */
export function drawEgil(ctx, x, feet, f, draw = 0) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(feet))
  rect(ctx, -4, -10, 3, 10, '#3a3a2a')
  rect(ctx, 1, -10, 3, 10, '#3a3a2a')
  rect(ctx, -5, -24, 10, 15, '#3a5a3a') // green cloak
  rect(ctx, -3, -30, 6, 6, '#d0b090')
  rect(ctx, -4, -32, 8, 3, '#8a6a3a') // fair hair
  // the bow, raised toward the sky over the sea
  ctx.strokeStyle = '#8a6a3a'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(8, -30, 10, -2.2, 0.6)
  ctx.stroke()
  const pull = draw * 5
  ctx.strokeStyle = '#d8d0b8'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(8 + Math.cos(-2.2) * 10, -30 + Math.sin(-2.2) * 10)
  ctx.lineTo(4 - pull, -26 + pull * 0.4)
  ctx.lineTo(8 + Math.cos(0.6) * 10, -30 + Math.sin(0.6) * 10)
  ctx.stroke()
  rect(ctx, 2, -26, 6, 2, '#3a5a3a') // his arm
  ctx.restore()
}

/** A bird, struck, tumbling, as the feather it loses drifts on down. */
export function drawEgilBird(ctx, x, y, f, k) {
  ctx.save()
  ctx.translate(Math.round(x + k * 1.5), Math.round(y))
  ctx.rotate(k / 12)
  ctx.fillStyle = '#d8dce0'
  ctx.fillRect(-5, -1, 10, 3)
  const flap = Math.sin(f / 3) * 3
  ctx.fillRect(-8, -2 - flap, 5, 2)
  ctx.fillRect(3, -2 + flap, 5, 2)
  ctx.fillStyle = '#e0a040'
  ctx.fillRect(5, 0, 2, 1)
  ctx.restore()
}

/** One of the feathers: white, long, turning slowly as it falls. */
export function drawEgilFeather(ctx, x, y, f, falling) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.rotate(falling ? Math.sin(f / 15) * 0.6 : -0.3)
  const k = 0.5 + 0.5 * Math.sin(f / 12 + x)
  ctx.fillStyle = `rgba(240,240,230,${0.15 + 0.15 * k})`
  ctx.fillRect(-7, -7, 14, 14)
  ctx.fillStyle = '#f0f0e8'
  ctx.fillRect(-1, -6, 3, 10)
  ctx.fillRect(-2, -4, 5, 6)
  ctx.fillStyle = '#b8b8b0'
  ctx.fillRect(0, -6, 1, 12) // the quill
  ctx.restore()
}

/**
 * Weland the smith, lamed. pose: 'forge' (at his anvil, hammering), 'wings' (the wings growing on him as he works,
 * `wing` 0..1), 'fly' (aloft on them)
 */
export function drawWeland(ctx, x, feet, f, pose = 'forge', wing = 0) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(feet))
  const flying = pose === 'fly'
  const span = flying ? 1 : wing
  if (span > 0) {
    // the wings of feathers
    const flap = flying ? Math.sin(f / 5) * 8 : 0
    ctx.fillStyle = '#e8e8e0'
    for (const s of [-1, 1]) {
      ctx.beginPath()
      ctx.moveTo(0, -22)
      ctx.lineTo(s * 28 * span, -32 - flap * s * 0 - flap)
      ctx.lineTo(s * 30 * span, -22 - flap)
      ctx.lineTo(s * 8, -14)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = '#b8b8b0'
      for (let i = 1; i < 4; i++) ctx.fillRect(s * i * 7 * span - (s < 0 ? 1 : 0), -26 - flap * (i / 4), 1, 8)
      ctx.fillStyle = '#e8e8e0'
    }
  }
  if (flying) {
    rect(ctx, -4, -10, 3, 8, '#3a2a20') // legs trailing
    rect(ctx, 1, -9, 3, 7, '#3a2a20')
  } else {
    // seated on a block, his hamstrung legs stretched before him
    rect(ctx, -8, -8, 10, 8, '#3a3230')
    rect(ctx, 0, -8, 12, 3, '#3a2a20')
  }
  const lift = flying ? 0 : 6
  rect(ctx, -5, -24 + lift, 10, 15, '#5a3a28') // leather apron
  rect(ctx, -5, -24 + lift, 10, 3, '#7a5a40')
  rect(ctx, -3, -30 + lift, 6, 6, '#c8a080')
  rect(ctx, -4, -28 + lift, 8, 5, '#6a4a2a') // dark beard
  rect(ctx, -4, -32 + lift, 8, 3, '#3a2a1a')
  if (pose === 'forge' || pose === 'wings') {
    // the hammer, rising and falling over the anvil
    const k = Math.abs(Math.sin(f / 9))
    rect(ctx, 6, -26 + lift + k * 6, 2, 10, '#6a4c34')
    rect(ctx, 4, -28 + lift + k * 6, 6, 4, '#5a5c62')
    rect(ctx, 10, -6, 12, 4, '#3a3c40') // the anvil
    rect(ctx, 13, -2, 6, 2, '#2e3034')
    if (k > 0.95) {
      ctx.fillStyle = '#ffd080'
      ctx.fillRect(14, -9, 1, 1)
      ctx.fillRect(18, -11, 1, 1)
    }
  }
  ctx.restore()
}

/** King Nithhad, crowned, come out to look up at the sky. `k` 0..1 fades him in. */
export function drawNithhad(ctx, x, feet, f, k = 1) {
  ctx.save()
  ctx.globalAlpha = k
  ctx.translate(Math.round(x), Math.round(feet))
  rect(ctx, -4, -10, 3, 10, '#2a1a2a')
  rect(ctx, 1, -10, 3, 10, '#2a1a2a')
  rect(ctx, -6, -25, 12, 16, '#5a1a2a') // a red mantle
  rect(ctx, -6, -25, 12, 2, '#c8a040')
  rect(ctx, -3, -31, 6, 6, '#c8a888')
  rect(ctx, -3, -27, 6, 3, '#8a8a88') // grey beard
  rect(ctx, -4, -34, 8, 3, '#d8b040') // crown
  rect(ctx, -4, -36, 1, 2, '#d8b040')
  rect(ctx, 0, -36, 1, 2, '#d8b040')
  rect(ctx, 3, -36, 1, 2, '#d8b040')
  ctx.restore()
}

/**
 * A trip-hammer: a great iron head on a helve, lifted by the cams on the waterwheel's shaft and dropped. `top` is the
 * beam it hangs from, `y` the top of its head now.
 */
export function drawTripHammer(ctx, x, top, y, w, h, f) {
  // the beam and the turning shaft of cams along it
  rect(ctx, x - 6, top - 6, w + 12, 6, '#3a2818')
  rect(ctx, x - 6, top - 6, w + 12, 1, '#5a4430')
  const cam = Math.round(Math.sin(f / 10) * 2)
  rect(ctx, x + w / 2 - 3, top - 9 + cam, 6, 3, '#55575c')
  // the helve, from the beam down to the head
  rect(ctx, x + w / 2 - 2, top, 4, Math.max(0, y - top), '#4a3424')
  rect(ctx, x + w / 2 - 2, top, 1, Math.max(0, y - top), '#6a4c34')
  // the iron head
  rect(ctx, x, y, w, h, '#3a3c40')
  rect(ctx, x, y, w, 2, '#6a6c72')
  rect(ctx, x + 2, y + h - 2, w - 4, 2, '#26282c')
  rect(ctx, x + 4, y + 4, 3, 3, '#55575c')
  rect(ctx, x + w - 7, y + 4, 3, 3, '#55575c')
}

/** The sea surging into the cave between x0 and x1, its surface at `top`. */
export function drawSeaSurge(ctx, x0, x1, top, bottom, f) {
  if (top >= bottom) return
  const g = ctx.createLinearGradient(0, top, 0, bottom)
  g.addColorStop(0, 'rgba(60,90,110,0.85)')
  g.addColorStop(1, 'rgba(20,34,46,0.95)')
  ctx.fillStyle = g
  ctx.fillRect(x0, Math.round(top), x1 - x0, Math.round(bottom - top))
  // the foam along its edge
  ctx.fillStyle = 'rgba(210,225,230,0.8)'
  for (let x = x0; x < x1; x += 3) {
    const dy = Math.sin(x / 5 + f / 6) * 1.5
    ctx.fillRect(x, Math.round(top + dy), 2, 1)
  }
  ctx.fillStyle = 'rgba(210,225,230,0.35)'
  for (let i = 0; i < 6; i++) ctx.fillRect(x0 + ((i * 13 + f) % (x1 - x0)), Math.round(top + 4 + ((i * 7) % 10)), 2, 1)
}
