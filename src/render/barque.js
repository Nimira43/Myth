// The Night Barque of Ra: the Mysterious Cavern of the seventh hour, the barque and its brazier, the akh-light,
// Apophis on his sandbank, the knives, Isis, Serqet, and the dawn

import { TILE, VIEW_H, VIEW_W } from '../config.js'
import { backdrops, hashString, seeded } from './util.js'

/** The seventh hour: a blue-black cavern, the Amduat's painted registers faint on its walls, stalactites, a far river shimmer. */
export function drawDuatBackdrop(ctx, zone) {
  const key = zone.id + '|duat'
  let cv = backdrops.get(key)
  if (!cv) {
    cv = document.createElement('canvas')
    cv.width = VIEW_W
    cv.height = VIEW_H
    const g = cv.getContext('2d')
    const rand = seeded(hashString(key))
    const grad = g.createLinearGradient(0, 0, 0, VIEW_H)
    grad.addColorStop(0, '#04050a')
    grad.addColorStop(0.55, '#090c18')
    grad.addColorStop(1, '#0e1424')
    g.fillStyle = grad
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    // the registers of the Amduat, painted along the cavern wall: gods of the hour, the hour goddesses with stars on their heads
    for (const band of [
      { y: 30, h: 34 },
      { y: 140, h: 34 },
    ]) {
      g.fillStyle = 'rgba(170,130,70,0.05)'
      g.fillRect(0, band.y, VIEW_W, band.h)
      g.fillStyle = 'rgba(200,160,80,0.12)'
      g.fillRect(0, band.y, VIEW_W, 1)
      g.fillRect(0, band.y + band.h, VIEW_W, 1)
      for (let x = 8, k = 0; x < VIEW_W - 6; x += 18 + ((rand() * 6) | 0), k++) {
        const base = band.y + band.h - 2
        const goddess = k % 4 === 0
        const col = goddess ? '200,170,90' : rand() < 0.5 ? '70,110,150' : '150,70,50'
        g.fillStyle = `rgba(${col},0.16)`
        g.fillRect(x, base - 16, 4, 14) // body
        g.fillRect(x + 1, base - 20, 3, 4) // head
        g.fillRect(x - 1, base - 2, 6, 2) // feet
        if (goddess) {
          // a five-pointed star above her head
          g.fillStyle = 'rgba(230,190,90,0.3)'
          g.fillRect(x + 2, base - 26, 1, 5)
          g.fillRect(x, base - 24, 5, 1)
          g.fillRect(x + 1, base - 23, 1, 1)
          g.fillRect(x + 3, base - 23, 1, 1)
        } else if (rand() < 0.6) {
          g.fillStyle = `rgba(${col},0.14)`
          g.fillRect(x + 5, base - 22, 1, 20) // a was-sceptre
          g.fillRect(x + 5, base - 23, 3, 1)
        }
      }
    }
    // faint columns of hieroglyphs between the registers
    for (let x = 6; x < VIEW_W; x += 9) {
      for (let y = 72; y < 134; y += 7) {
        if (rand() < 0.6) continue
        g.fillStyle = `rgba(${rand() < 0.5 ? '170,130,70' : '70,110,150'},${0.04 + rand() * 0.05})`
        g.fillRect(x, y, 3 + ((rand() * 2) | 0), 4)
      }
    }
    // stalactites
    for (let x = 0; x < VIEW_W; x += 6 + ((rand() * 14) | 0)) {
      const len = 6 + rand() * 26,
        w = 3 + rand() * 6
      g.fillStyle = rand() < 0.5 ? '#020306' : '#06070e'
      for (let y = 0; y < len; y++) {
        const ww = Math.max(1, w * (1 - y / len))
        g.fillRect(Math.round(x - ww / 2), y, Math.round(ww), 1)
      }
    }
    // the river far off, glinting
    for (let i = 0; i < 70; i++) {
      g.fillStyle = `rgba(90,130,190,${0.04 + rand() * 0.06})`
      g.fillRect((rand() * VIEW_W) | 0, 250 + ((rand() * 60) | 0), 3 + ((rand() * 10) | 0), 1)
    }
    backdrops.set(key, cv)
  }
  ctx.drawImage(cv, 0, 0)
}

/** One akh-light tile in play: 'lit' (solid), 'warn' (at the edge of the light, flickering) or 'dark' (a ghost of dots). */
export function drawAkhTile(ctx, c, r, state, frame) {
  const x = c * TILE,
    y = r * TILE
  if (state === 'dark' || (state === 'warn' && Math.floor(frame / 5) % 2 === 0)) {
    for (let k = 0; k < 4; k++) {
      const a = 0.18 + 0.14 * Math.sin(frame / 18 + c * 1.7 + k)
      ctx.fillStyle = `rgba(240,210,130,${state === 'warn' ? 0.55 : a})`
      ctx.fillRect(x + 2 + k * 4, y + 1 + (k % 2), 1, 1)
    }
    return
  }
  const g = ctx.createLinearGradient(0, y - 3, 0, y + 8)
  g.addColorStop(0, 'rgba(255,230,150,0)')
  g.addColorStop(0.35, 'rgba(255,225,140,0.8)')
  g.addColorStop(1, 'rgba(255,200,100,0)')
  ctx.fillStyle = g
  ctx.fillRect(x, y - 3, TILE, 11)
  ctx.fillStyle = '#fff4c8'
  ctx.fillRect(x, y, TILE, 1)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(x + (((frame >> 3) + c * 5) % 14), y + 2, 1, 1)
}

/** The edge of the brazier's light, so Sally can see where the akh-light will hold. */
export function drawLightEdge(ctx, x, y, R, frame, inhaling) {
  ctx.save()
  ctx.strokeStyle = inhaling ? 'rgba(255,120,80,0.35)' : 'rgba(255,210,120,0.22)'
  ctx.setLineDash([3, 5])
  ctx.lineDashOffset = -frame / 3
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.arc(x, y, R, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()
}

/** The night barque, the Mesektet: a papyrus-bundle hull with curling umbels, Ra's shrine wrapped in Mehen's coils, Isis at the prow. */
export function drawBarque(ctx, x, deckY, w, frame, { isis = 1, isisCast = 0, oarDip = 0 } = {}) {
  const x1 = x + w
  // hull: a long shallow curve, rising at both ends into papyrus umbels
  ctx.fillStyle = '#3a2614'
  ctx.beginPath()
  ctx.moveTo(x - 6, deckY - 6)
  ctx.quadraticCurveTo(x + 10, deckY + 22, x + w / 2, deckY + 24)
  ctx.quadraticCurveTo(x1 - 10, deckY + 22, x1 + 8, deckY - 8)
  ctx.lineTo(x1 + 2, deckY)
  ctx.lineTo(x, deckY)
  ctx.closePath()
  ctx.fill()
  // papyrus lashings
  ctx.fillStyle = '#5a3c1e'
  for (let bx = x + 8; bx < x1 - 6; bx += 10) ctx.fillRect(bx, deckY + 2, 2, 14 - Math.abs(bx - (x + w / 2)) / 14)
  // gilded gunwale
  ctx.fillStyle = '#c8962e'
  ctx.fillRect(x, deckY, w, 2)
  ctx.fillStyle = '#7a5a1e'
  ctx.fillRect(x, deckY + 2, w, 1)
  // stern post (left) curling over, and the prow (right) rising to an open umbel
  const post = (px0, dir, h) => {
    ctx.strokeStyle = '#4a3018'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(px0, deckY)
    ctx.quadraticCurveTo(px0 + dir * 12, deckY - h * 0.5, px0 + dir * 10, deckY - h)
    ctx.stroke()
    ctx.strokeStyle = '#c8962e'
    ctx.lineWidth = 1
    ctx.stroke()
    // the umbel: a fan of green-gold
    const ux = px0 + dir * 10,
      uy = deckY - h
    for (let k = -3; k <= 3; k++) {
      ctx.strokeStyle = k % 2 ? '#7a8a32' : '#9aa83e'
      ctx.beginPath()
      ctx.moveTo(ux, uy)
      ctx.lineTo(ux + dir * 4 + k * 2, uy - 8 + Math.abs(k))
      ctx.stroke()
    }
  }
  post(x - 4, -1, 26)
  post(x1 + 4, 1, 32)
  // the steering oar at the stern, dipping into the dark water
  ctx.strokeStyle = '#6a4a24'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x + 18, deckY - 18)
  ctx.lineTo(x + 2 - oarDip, deckY + 34)
  ctx.stroke()
  ctx.fillStyle = '#6a4a24'
  ctx.fillRect(x - 2 - oarDip, deckY + 26, 5, 10)
  ctx.fillStyle = '#4a3018'
  ctx.fillRect(x + 16, deckY - 22, 3, 22) // its post
  // Ra's shrine, wrapped in Mehen's coils
  const sx = x + Math.round(w * 0.62)
  drawShrine(ctx, sx, deckY, frame)
  // Isis at the prow, arms raised against the serpent
  if (isis > 0) drawIsis(ctx, x1 - 9, deckY, frame, isis, isisCast)
}

/** Ra's shrine: the ram-headed flesh of Ra beneath a canopy, the Mehen-serpent coiled around it. */
function drawShrine(ctx, cx, deckY, frame) {
  const w = 24,
    h = 30,
    x = cx - w / 2,
    y = deckY - h
  ctx.fillStyle = '#1a120a'
  ctx.fillRect(x, y, w, h)
  ctx.fillStyle = '#c8962e'
  ctx.fillRect(x - 1, y - 3, w + 2, 3) // cornice
  ctx.fillRect(x, y, 2, h)
  ctx.fillRect(x + w - 2, y, 2, h)
  ctx.fillStyle = '#2a5a8a'
  ctx.fillRect(x - 1, y - 5, w + 2, 2)
  // Ra: ram-headed, the sun disk between his horns, the was-sceptre
  const rx = cx,
    base = deckY
  ctx.fillStyle = '#e0d4b0'
  ctx.fillRect(rx - 3, base - 16, 6, 16) // robe
  ctx.fillStyle = '#7a4a2a'
  ctx.fillRect(rx - 2, base - 21, 4, 5) // ram head
  ctx.fillRect(rx - 4, base - 20, 2, 2)
  ctx.fillStyle = '#c8b080'
  ctx.fillRect(rx + 2, base - 21, 2, 1) // curling horn
  ctx.fillRect(rx + 3, base - 20, 1, 2)
  const pulse = 0.75 + 0.25 * Math.sin(frame / 20)
  ctx.fillStyle = `rgba(255,170,60,${pulse})`
  ctx.beginPath()
  ctx.arc(rx, base - 25, 3, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#c8962e'
  ctx.fillRect(rx + 5, base - 20, 1, 20)
  ctx.fillRect(rx + 5, base - 21, 3, 1)
  // Mehen, the coiled one: a serpent wound over and around the shrine
  ctx.strokeStyle = '#3a6a3a'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(x - 4, deckY)
  ctx.quadraticCurveTo(x - 8, y - 6, cx, y - 9)
  ctx.quadraticCurveTo(x + w + 8, y - 6, x + w + 4, deckY - 6)
  ctx.quadraticCurveTo(x + w + 1, deckY - 18, x + w - 4, deckY - 14)
  ctx.stroke()
  ctx.strokeStyle = '#c8b050'
  ctx.lineWidth = 1
  ctx.setLineDash([2, 3])
  ctx.stroke()
  ctx.setLineDash([])
  // Mehen's head, rearing at the front of the shrine
  ctx.fillStyle = '#3a6a3a'
  ctx.fillRect(x + w - 6, deckY - 17, 4, 3)
  ctx.fillStyle = '#e8c040'
  ctx.fillRect(x + w - 6, deckY - 17, 1, 1)
}

/** Isis: white sheath dress, the throne sign on her head, arms raised to speak her words of power. */
export function drawIsis(ctx, x, base, frame, alpha = 1, cast = 0) {
  ctx.save()
  ctx.globalAlpha *= alpha
  ctx.fillStyle = '#e8e0cc'
  ctx.fillRect(x - 3, base - 18, 6, 18) // dress
  ctx.fillStyle = '#a83a2a'
  ctx.fillRect(x - 3, base - 12, 6, 1) // sash
  ctx.fillStyle = '#8a5a3a'
  ctx.fillRect(x - 2, base - 23, 4, 5) // face
  ctx.fillStyle = '#141018'
  ctx.fillRect(x - 3, base - 24, 6, 3) // wig
  ctx.fillRect(x - 3, base - 21, 2, 4)
  ctx.fillStyle = '#c8962e'
  ctx.fillRect(x - 2, base - 28, 4, 1) // the throne sign
  ctx.fillRect(x - 2, base - 28, 1, 4)
  ctx.fillRect(x - 2, base - 25, 4, 1)
  // arms raised forward (towards the serpent, to the right)
  const lift = 2 + Math.round(Math.sin(frame / 16) * 1) + Math.round(cast * 4)
  ctx.fillStyle = '#8a5a3a'
  ctx.fillRect(x + 2, base - 18 - lift, 6, 2)
  ctx.fillRect(x + 1, base - 15 - lift, 6, 2)
  if (cast > 0) {
    // her words of power: rings of light going out from her hands
    for (let k = 0; k < 4; k++) {
      const u = (frame / 50 + k / 4) % 1
      ctx.strokeStyle = `rgba(255,230,160,${0.85 * (1 - u) * cast})`
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(x + 9, base - 17 - lift, 4 + u * 70, -0.5, 0.5)
      ctx.stroke()
    }
    const hg = ctx.createRadialGradient(x + 8, base - 18 - lift, 0, x + 8, base - 18 - lift, 12)
    hg.addColorStop(0, `rgba(255,240,190,${0.7 * cast})`)
    hg.addColorStop(1, 'rgba(255,240,190,0)')
    ctx.fillStyle = hg
    ctx.fillRect(x - 4, base - 30 - lift, 24, 24)
  }
  ctx.restore()
}

/** The Solar Brazier: a bronze bowl on its stand, burning with Ra's fire. The flame is as big as the light. */
export function drawBrazier(ctx, x, base, fuel, frame, kindle = 0) {
  ctx.fillStyle = '#5a3a1a'
  ctx.fillRect(x - 6, base - 2, 12, 2)
  ctx.fillStyle = '#8a6224'
  ctx.fillRect(x - 5, base - 14, 2, 12)
  ctx.fillRect(x + 3, base - 14, 2, 12)
  ctx.fillRect(x - 1, base - 12, 2, 10)
  // the bowl
  ctx.fillStyle = '#b07a2a'
  ctx.fillRect(x - 8, base - 18, 16, 4)
  ctx.fillStyle = '#e0b050'
  ctx.fillRect(x - 8, base - 18, 16, 1)
  ctx.fillStyle = '#6a4418'
  ctx.fillRect(x - 6, base - 14, 12, 1)
  // the fire
  const fh = 4 + 16 * fuel + kindle * 8
  const glow = ctx.createRadialGradient(x, base - 20, 1, x, base - 20, 14 + 16 * fuel)
  glow.addColorStop(0, `rgba(255,200,90,${0.35 + 0.4 * fuel})`)
  glow.addColorStop(1, 'rgba(255,140,40,0)')
  ctx.fillStyle = glow
  ctx.fillRect(x - 32, base - 52, 64, 52)
  for (let k = 0; k < 7; k++) {
    const fx = x - 6 + k * 2,
      hh = fh * (0.5 + 0.5 * Math.abs(Math.sin(frame / 7 + k * 1.3)))
    ctx.fillStyle = k % 2 ? '#ffb040' : '#ff7a20'
    ctx.fillRect(fx, Math.round(base - 18 - hh), 2, Math.round(hh))
    ctx.fillStyle = '#fff0a0'
    ctx.fillRect(fx, Math.round(base - 18 - hh * 0.5), 1, Math.round(hh * 0.5))
  }
}

/** Where Apophis lies, from the cell of his tail on the sandbank row: three coils, the foot of his neck, his head at rest. */
export function apophisGeometry(c, r) {
  const base = (r + 1) * TILE
  return {
    x0: c * TILE,
    base,
    humps: [0, 1, 2].map((i) => ({ x: (c + 1 + 4 * i) * TILE, w: 3 * TILE })),
    neckX: (c + 13) * TILE,
    restX: (c + 13) * TILE + 2,
    restY: base - 104,
  }
}

/** Apophis's body: lying along the sandbank, rising in a hump over each coil, his neck rearing up to the head. */
export function apophisBodyY(A, humps, x) {
  let y = A.base
  for (const hp of humps) {
    const a = hp.x - 14,
      b = hp.x + hp.w + 14
    if (x <= a || x >= b) continue
    const rise = A.base - hp.y
    let k
    if (x < hp.x) k = (x - a) / 14
    else if (x > hp.x + hp.w) k = (b - x) / 14
    else k = 1
    k = k * k * (3 - 2 * k)
    y = Math.min(y, A.base - rise * k)
  }
  return y
}

/** Apophis: the great serpent of chaos on his sandbank. `head` = { x, y, open, eye }; humps carry their planted knives. */
export function drawApophis(ctx, A, humps, head, frame, { bound = 0 } = {}) {
  const T = 14
  // the line of his back: half-sunk in the sand, rising over each coil
  const top = (x) => Math.min(A.base - 5, apophisBodyY(A, humps, x) - 1)
  const pts = []
  for (let x = A.x0; x <= A.neckX; x += 2) pts.push({ x, y: top(x) + T / 2, w: T * Math.min(1, 0.3 + (x - A.x0) / 50) })
  // the neck: an S-curve up from the last coil to the head
  const hx = head.x + 6,
    hy = head.y + 6
  const n0 = { x: A.neckX, y: A.base - 5 + T / 2 }
  const c1 = { x: A.neckX + 30, y: A.base - 40 },
    c2 = { x: hx + 34, y: hy + 44 }
  for (let i = 1; i <= 48; i++) {
    const u = i / 48,
      v = 1 - u
    pts.push({
      x: v * v * v * n0.x + 3 * v * v * u * c1.x + 3 * v * u * u * c2.x + u * u * u * (hx + 4),
      y: v * v * v * n0.y + 3 * v * v * u * c1.y + 3 * v * u * u * c2.y + u * u * u * hy,
      w: T - u * 3,
    })
  }
  // body in layers: dark outline, umber body, a lighter back, the pale belly, then the scale pattern
  const pass = (col, dw, dy = 0) => {
    ctx.fillStyle = col
    for (const p of pts) {
      ctx.beginPath()
      ctx.arc(p.x, p.y + dy, Math.max(1, (p.w + dw) / 2), 0, Math.PI * 2)
      ctx.fill()
    }
  }
  pass('#1e0e06', 2)
  pass('#5e3018', 0)
  pass('#7a4422', -6, -2)
  pass('#94603a', -11, -4)
  let along = 0
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i],
      q = pts[i - 1]
    const dx = p.x - q.x,
      dy = p.y - q.y,
      len = Math.hypot(dx, dy) || 1
    along += len
    const nx = -dy / len,
      ny = dx / len // the normal, pointing to his belly side
    // pale belly scales along the underside
    if (i % 2 === 0) {
      ctx.fillStyle = '#c8985a'
      ctx.fillRect(Math.round(p.x + nx * (p.w / 2 - 2)), Math.round(p.y + ny * (p.w / 2 - 2)), 2, 1)
    }
    // dark diamond markings down his back, every so often
    if (Math.floor(along / 9) !== Math.floor((along - len) / 9)) {
      ctx.fillStyle = '#2a140a'
      const bx = Math.round(p.x - nx * 1),
        by = Math.round(p.y - ny * 1)
      ctx.fillRect(bx - 1, by - 2, 3, 1)
      ctx.fillRect(bx - 2, by - 1, 5, 2)
      ctx.fillRect(bx - 1, by + 1, 3, 1)
      ctx.fillStyle = '#b07840'
      ctx.fillRect(bx, by - 1, 1, 1)
    }
  }
  // knives driven into his coils
  for (const hp of humps) {
    for (let k = 0; k < hp.knives; k++) drawKnifeAt(ctx, hp.x + (k ? hp.w - 12 : 12), hp.y + 5, k ? 0.35 : -0.35, true)
  }
  // Serqet's binding round his throat, in the ending
  if (bound > 0) {
    ctx.strokeStyle = `rgba(230,200,130,${bound})`
    ctx.lineWidth = 2
    for (const k of [0.82, 0.9]) {
      const p = pts[Math.floor(pts.length * k)]
      ctx.beginPath()
      ctx.ellipse(p.x, p.y, 9, 4, 0.6, 0, Math.PI * 2)
      ctx.stroke()
    }
  }
  drawApophisHead(ctx, hx, hy, head.open, head.eye, frame)
}

/** His head, facing left towards the barque: a heavy wedge, a burning eye, the jaws opening to drink the light or to strike. */
function drawApophisHead(ctx, x, y, open, eye, frame) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.scale(1.3, 1.3)
  const jaw = open * 0.55
  const shape = (pts, fill, line) => {
    ctx.beginPath()
    ctx.moveTo(pts[0][0], pts[0][1])
    for (const [px, py] of pts.slice(1)) ctx.lineTo(px, py)
    ctx.closePath()
    ctx.fillStyle = fill
    ctx.fill()
    ctx.strokeStyle = line
    ctx.lineWidth = 1
    ctx.stroke()
  }
  // the inside of the mouth, glowing when he drinks the light
  if (open > 0.15) {
    ctx.save()
    ctx.rotate(-jaw * 0.5)
    const mg = ctx.createRadialGradient(-12, 1, 0, -12, 1, 14)
    mg.addColorStop(0, `rgba(255,170,90,${0.55 * open})`)
    mg.addColorStop(1, 'rgba(120,20,20,0.6)')
    ctx.fillStyle = mg
    ctx.beginPath()
    ctx.moveTo(-24, 1)
    ctx.lineTo(4, 1)
    ctx.lineTo(4, 1 + 12 * jaw)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }
  // lower jaw, hinged at the back of the head
  ctx.save()
  ctx.translate(4, 2)
  ctx.rotate(-jaw)
  shape(
    [
      [-28, 0],
      [-16, 0],
      [0, -1],
      [3, 3],
      [-4, 6],
      [-20, 4],
    ],
    '#5e3018',
    '#1e0e06',
  )
  ctx.fillStyle = '#c8985a'
  ctx.fillRect(-22, 3, 18, 1)
  if (open > 0.15) {
    ctx.fillStyle = '#efe6d2'
    ctx.fillRect(-26, -2, 1, 2)
    ctx.fillRect(-19, -2, 1, 2)
  }
  ctx.restore()
  // the skull: broad behind the eyes, a long tapering snout
  ctx.save()
  ctx.translate(4, 2)
  ctx.rotate(jaw * 0.25)
  ctx.translate(-4, -2)
  shape(
    [
      [-26, 1],
      [-25, -3],
      [-16, -7],
      [-6, -10],
      [2, -10],
      [8, -6],
      [9, 1],
      [4, 3],
      [-26, 3],
    ],
    '#6e3c1e',
    '#1e0e06',
  )
  ctx.fillStyle = '#94603a'
  ctx.fillRect(-20, -6, 14, 1)
  ctx.fillRect(-8, -9, 9, 1)
  ctx.fillStyle = '#2a140a'
  ctx.fillRect(-2, -7, 3, 2) // markings on the crown
  ctx.fillRect(3, -5, 2, 3)
  ctx.fillRect(-24, -1, 1, 1) // nostril
  if (open > 0.15) {
    ctx.fillStyle = '#efe6d2'
    ctx.fillRect(-25, 3, 1, 3) // fangs
    ctx.fillRect(-18, 3, 1, 2)
  }
  // the eye under a heavy brow
  const eg = ctx.createRadialGradient(-9, -5, 0, -9, -5, 6 + eye * 8)
  eg.addColorStop(0, `rgba(255,${130 - eye * 90},40,${0.3 + 0.4 * eye})`)
  eg.addColorStop(1, 'rgba(255,60,20,0)')
  ctx.fillStyle = eg
  ctx.fillRect(-24, -20, 30, 30)
  ctx.fillStyle = '#1e0e06'
  ctx.fillRect(-13, -8, 8, 1) // brow
  ctx.fillStyle = eye > 0.5 ? '#ffe070' : '#e8a030'
  ctx.fillRect(-12, -6, 5, 3)
  ctx.fillStyle = '#100808'
  ctx.fillRect(-10, -6, 1, 3) // the slit pupil
  ctx.restore()
  // a forked tongue now and then
  if (open < 0.1 && Math.floor(frame / 50) % 4 === 0 && frame % 50 < 14) {
    ctx.fillStyle = '#c83a2a'
    ctx.fillRect(-34, 2, 8, 1)
    ctx.fillRect(-36, 1, 2, 1)
    ctx.fillRect(-36, 3, 2, 1)
  }
  ctx.restore()
}

/** The point Apophis is about to strike at: his gaze drawn as a red thread, and a pulsing mark on the sand. */
export function drawStrikeMark(ctx, x, y, k, frame, eyeX = null, eyeY = null) {
  if (eyeX !== null) {
    ctx.save()
    ctx.strokeStyle = `rgba(255,70,40,${0.35 * k})`
    ctx.setLineDash([2, 4])
    ctx.lineDashOffset = -frame
    ctx.beginPath()
    ctx.moveTo(eyeX, eyeY)
    ctx.lineTo(x, y - 14)
    ctx.stroke()
    ctx.restore()
  }
  const pulse = 0.6 + 0.4 * Math.sin(frame / 3)
  ctx.fillStyle = `rgba(0,0,0,${0.4 * k})`
  ctx.beginPath()
  ctx.ellipse(x, y, 13, 3, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = `rgba(255,80,50,${0.8 * k * pulse})`
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.ellipse(x, y, 10 + 6 * (1 - k), 3, 0, 0, Math.PI * 2)
  ctx.stroke()
}

/** Light being drawn out of the dark into the serpent's mouth. */
export function drawLightStream(ctx, fromX, fromY, R, mouthX, mouthY, k, frame) {
  for (let i = 0; i < 46; i++) {
    const ang = (i * 2.399 + frame * 0.01) % (Math.PI * 2)
    const u = ((frame / 70 + i / 46) % 1) * 1
    const sx = fromX + Math.cos(ang) * R,
      sy = fromY + Math.sin(ang) * R
    const x = sx + (mouthX - sx) * u * u,
      y = sy + (mouthY - sy) * u * u
    ctx.fillStyle = `rgba(255,${200 - u * 80},120,${0.6 * k * Math.sin(u * Math.PI)})`
    ctx.fillRect(Math.round(x), Math.round(y), 2, 1)
  }
}

/** A flint knife lying in the dark, glinting. */
export function drawKnife(ctx, c, r, frame) {
  const x = c * TILE + 8,
    y = (r + 1) * TILE - 4 + Math.sin(frame / 14 + c) * 1
  const gl = ctx.createRadialGradient(x, y - 2, 0, x, y - 2, 10)
  gl.addColorStop(0, 'rgba(255,240,200,0.3)')
  gl.addColorStop(1, 'rgba(255,240,200,0)')
  ctx.fillStyle = gl
  ctx.fillRect(x - 10, y - 12, 20, 20)
  drawKnifeAt(ctx, x, y, -0.5)
  if ((frame + c * 13) % 90 < 8) {
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(x - 3, y - 7, 1, 3)
    ctx.fillRect(x - 4, y - 6, 3, 1)
  }
}

/** The knife itself: a curved flint blade on a wooden haft. `planted` draws it blade-down in the serpent. */
export function drawKnifeAt(ctx, x, y, angle = 0, planted = false) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.rotate(angle)
  if (planted) {
    // only the haft and the top of the blade show above his scales
    ctx.fillStyle = '#c8c0a8'
    ctx.fillRect(-1, -4, 3, 4)
    ctx.fillStyle = '#6a4424'
    ctx.fillRect(-1, -10, 3, 6)
    ctx.fillStyle = '#c8962e'
    ctx.fillRect(-2, -5, 5, 1)
  } else {
    ctx.fillStyle = '#6a4424'
    ctx.fillRect(-1, 0, 3, 5) // haft
    ctx.fillStyle = '#c8962e'
    ctx.fillRect(-2, 0, 5, 1)
    ctx.fillStyle = '#d8d0b8'
    ctx.fillRect(-1, -8, 3, 8) // blade
    ctx.fillRect(0, -10, 2, 2)
    ctx.fillStyle = '#f8f4e8'
    ctx.fillRect(0, -9, 1, 8)
  }
  ctx.restore()
}

/** Serqet, the scorpion goddess, who binds the serpent's throat. */
export function drawSerqet(ctx, x, base, frame, alpha = 1, pull = 0) {
  ctx.save()
  ctx.globalAlpha *= alpha
  ctx.fillStyle = '#d8cca8'
  ctx.fillRect(x - 3, base - 18, 6, 18)
  ctx.fillStyle = '#2a5a8a'
  ctx.fillRect(x - 3, base - 18, 6, 2)
  ctx.fillStyle = '#8a5a3a'
  ctx.fillRect(x - 2, base - 23, 4, 5)
  ctx.fillStyle = '#141018'
  ctx.fillRect(x - 3, base - 24, 6, 3)
  ctx.fillRect(x + 1, base - 21, 2, 4)
  // the scorpion on her head, tail curled up
  ctx.fillStyle = '#c8962e'
  ctx.fillRect(x - 3, base - 27, 6, 2)
  ctx.fillRect(x - 4, base - 28, 1, 2)
  ctx.fillRect(x + 3, base - 28, 1, 2)
  ctx.fillRect(x + 1, base - 31, 1, 4)
  ctx.fillRect(x - 1, base - 32, 3, 1)
  // arms drawn back on the rope
  ctx.fillStyle = '#8a5a3a'
  ctx.fillRect(x - 7 - pull * 2, base - 16, 6, 2)
  ctx.restore()
}

/** The twelfth hour: dawn in the east, and Khepri, the scarab, rolling the newborn sun up over the horizon. */
export function drawDawn(ctx, k, frame) {
  const hy = 230
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H)
  g.addColorStop(0, `rgba(40,30,70,${k})`)
  g.addColorStop(0.55, `rgba(200,110,70,${k})`)
  g.addColorStop(0.72, `rgba(255,200,120,${k})`)
  g.addColorStop(1, `rgba(60,40,30,${k})`)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, VIEW_W, VIEW_H)
  // the eastern hills, and the river turning gold
  ctx.fillStyle = `rgba(30,20,20,${k})`
  ctx.beginPath()
  ctx.moveTo(0, hy)
  for (let x = 0; x <= VIEW_W; x += 16) ctx.lineTo(x, hy - 6 - 6 * Math.sin(x / 50) - 4 * Math.sin(x / 23))
  ctx.lineTo(VIEW_W, VIEW_H)
  ctx.lineTo(0, VIEW_H)
  ctx.fill()
  for (let i = 0; i < 30; i++) {
    ctx.fillStyle = `rgba(255,210,120,${0.25 * k})`
    ctx.fillRect((i * 37 + frame) % VIEW_W, hy + 20 + ((i * 13) % 50), 8, 1)
  }
  // the sun, rising, pushed by the scarab
  const rise = Math.min(1, k * 1.4)
  const sx = VIEW_W / 2,
    sy = hy + 10 - rise * 70
  const sg = ctx.createRadialGradient(sx, sy, 4, sx, sy, 60)
  sg.addColorStop(0, `rgba(255,220,140,${0.8 * k})`)
  sg.addColorStop(1, 'rgba(255,160,80,0)')
  ctx.fillStyle = sg
  ctx.fillRect(sx - 60, sy - 60, 120, 120)
  ctx.fillStyle = `rgba(255,190,80,${k})`
  ctx.beginPath()
  ctx.arc(sx, sy, 14, 0, Math.PI * 2)
  ctx.fill()
  // Khepri beneath it, legs raised to the disk
  const bx = sx,
    by = sy + 22
  ctx.fillStyle = `rgba(20,30,40,${k})`
  ctx.beginPath()
  ctx.ellipse(bx, by, 9, 7, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillRect(bx - 3, by - 10, 6, 4)
  ctx.fillStyle = `rgba(80,120,160,${k})`
  ctx.fillRect(bx - 1, by - 6, 2, 12)
  ctx.fillStyle = `rgba(20,30,40,${k})`
  for (const d of [-1, 1]) {
    ctx.fillRect(bx + d * 4, by - 14, 1, 5)
    ctx.fillRect(bx + d * 9, by - 2, 4, 1)
    ctx.fillRect(bx + d * 9, by + 4, 4, 1)
  }
}
