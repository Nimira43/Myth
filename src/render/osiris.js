// The Tomb of Osiris: Abydos by moonlight above, the tomb below; obelisks, portcullises, the reliquaries,
// the bier with Isis and Nephthys, the Set-animal, Set's sandstorm, and Osiris risen as lord of the dead

import { TILE, VIEW_H, VIEW_W } from '../config.js'
import { backdrops, hashString, seeded } from './util.js'

/** Abydos: the desert under a full moon above the line of the tomb roof, and the painted tomb within. */
export function drawAbydosBackdrop(ctx, zone) {
  const key = zone.id + '|abydos'
  let cv = backdrops.get(key)
  if (!cv) {
    cv = document.createElement('canvas')
    cv.width = VIEW_W
    cv.height = VIEW_H
    const g = cv.getContext('2d')
    const rand = seeded(hashString(key))
    const horizon = 132
    // the night sky, a full moon (Set hunts by its light), stars
    const sky = g.createLinearGradient(0, 0, 0, horizon)
    sky.addColorStop(0, '#05060f')
    sky.addColorStop(1, '#1c1a2c')
    g.fillStyle = sky
    g.fillRect(0, 0, VIEW_W, horizon)
    for (let i = 0; i < 90; i++) {
      g.fillStyle = `rgba(230,230,255,${0.2 + rand() * 0.6})`
      g.fillRect((rand() * VIEW_W) | 0, (rand() * (horizon - 30)) | 0, 1, 1)
    }
    const mx = 420,
      my = 34
    const glow = g.createRadialGradient(mx, my, 6, mx, my, 70)
    glow.addColorStop(0, 'rgba(240,230,200,0.35)')
    glow.addColorStop(1, 'rgba(240,230,200,0)')
    g.fillStyle = glow
    g.fillRect(mx - 70, my - 70, 140, 140)
    g.fillStyle = '#ece4c8'
    g.beginPath()
    g.arc(mx, my, 13, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = 'rgba(180,170,140,0.5)'
    g.fillRect(mx - 5, my - 4, 4, 3)
    g.fillRect(mx + 3, my + 3, 3, 2)
    // the desert: far dunes, the tomb mounds of the old kings, palms
    g.fillStyle = '#2a2230'
    g.beginPath()
    g.moveTo(0, horizon)
    for (let x = 0; x <= VIEW_W; x += 8) g.lineTo(x, horizon - 14 - 8 * Math.sin(x / 70) - 5 * Math.sin(x / 23 + 1))
    g.lineTo(VIEW_W, horizon)
    g.fill()
    g.fillStyle = '#3a2e34'
    for (const [x, w, h] of [
      [60, 40, 10],
      [200, 30, 8],
      [330, 50, 12],
    ]) {
      g.beginPath()
      g.moveTo(x - w / 2, horizon - 4)
      g.quadraticCurveTo(x, horizon - 4 - h * 2, x + w / 2, horizon - 4)
      g.fill()
    }
    for (const px of [120, 150, 470]) {
      g.fillStyle = '#141018'
      g.fillRect(px, horizon - 30, 2, 26)
      for (let k = -3; k <= 3; k++) {
        g.fillRect(px + k * 3, horizon - 32 + Math.abs(k), 3, 1)
        g.fillRect(px + k * 4, horizon - 30 + Math.abs(k) * 2, 2, 1)
      }
    }
    // the tomb within: plaster washed ochre, a frieze of djed pillars (his backbone) and tyet knots (hers)
    const wall = g.createLinearGradient(0, horizon, 0, VIEW_H)
    wall.addColorStop(0, '#2a1e14')
    wall.addColorStop(1, '#3a2a1a')
    g.fillStyle = wall
    g.fillRect(0, horizon, VIEW_W, VIEW_H - horizon)
    for (let i = 0; i < 300; i++) {
      g.fillStyle = `rgba(${rand() < 0.5 ? '0,0,0' : '120,90,50'},${0.05 + rand() * 0.06})`
      g.fillRect((rand() * VIEW_W) | 0, horizon + ((rand() * (VIEW_H - horizon)) | 0), 2 + ((rand() * 4) | 0), 1)
    }
    const fy = 170
    g.fillStyle = 'rgba(200,160,90,0.1)'
    g.fillRect(0, fy, VIEW_W, 28)
    g.fillStyle = 'rgba(200,160,90,0.18)'
    g.fillRect(0, fy, VIEW_W, 1)
    g.fillRect(0, fy + 28, VIEW_W, 1)
    for (let x = 6, k = 0; x < VIEW_W; x += 14, k++) {
      if (k % 2 === 0) {
        // djed: a pillar with four bars across its top
        g.fillStyle = 'rgba(60,110,140,0.25)'
        g.fillRect(x + 2, fy + 6, 3, 20)
        for (let b = 0; b < 4; b++) g.fillRect(x, fy + 4 + b * 3, 7, 1)
      } else {
        // tyet: the knot of Isis, a loop over a hanging sash
        g.fillStyle = 'rgba(170,60,40,0.25)'
        g.fillRect(x + 1, fy + 5, 5, 1)
        g.fillRect(x + 1, fy + 5, 1, 5)
        g.fillRect(x + 5, fy + 5, 1, 5)
        g.fillRect(x, fy + 11, 7, 1)
        g.fillRect(x + 3, fy + 11, 1, 13)
        g.fillRect(x + 2, fy + 18, 3, 1)
      }
    }
    backdrops.set(key, cv)
  }
  ctx.drawImage(cv, 0, 0)
}

/** A granite portcullis, a run of F or N tiles: lowered, or drawn up into its slot by `k` (0 down, 1 up). */
export function drawPortcullisRun(ctx, run, k, frame) {
  const x = run.c * TILE,
    y0 = run.r0 * TILE,
    h = (run.r1 - run.r0 + 1) * TILE
  // the grooves the slab runs in, always there
  ctx.fillStyle = '#1a1416'
  ctx.fillRect(x, y0, 2, h)
  ctx.fillRect(x + TILE - 2, y0, 2, h)
  if (k >= 1) return
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y0, TILE, h)
  ctx.clip()
  const sy = y0 - k * h
  ctx.fillStyle = '#4a4448'
  ctx.fillRect(x + 1, sy, TILE - 2, h)
  ctx.fillStyle = '#5e585c'
  ctx.fillRect(x + 2, sy, 1, h)
  ctx.fillStyle = '#2e2a2e'
  ctx.fillRect(x + TILE - 3, sy, 1, h)
  for (let yy = 0; yy < h; yy += 7) {
    ctx.fillStyle = (yy / 7) % 2 ? '#6e6268' : '#2a2428'
    ctx.fillRect(x + 4 + ((yy * 3) % 8), sy + yy + 3, 1, 1)
  }
  ctx.fillStyle = run.code === 'F' ? '#8a3a2a' : '#2a4a7a'
  ctx.fillRect(x + 4, sy + 5, TILE - 8, 2)
  ctx.fillRect(x + 4, sy + h - 7, TILE - 8, 2)
  ctx.restore()
}

/** An obelisk of red granite on the surface, its pyramidion gilded. Touch it and the moon flares on the gold. */
export function drawObelisk(ctx, x, base, frame, flare = 0) {
  const h = 62
  ctx.fillStyle = '#6a3a34'
  ctx.beginPath()
  ctx.moveTo(x - 6, base)
  ctx.lineTo(x - 4, base - h + 8)
  ctx.lineTo(x + 4, base - h + 8)
  ctx.lineTo(x + 6, base)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#8a5048'
  ctx.fillRect(x - 5, base - h + 8, 2, h - 8) // moonlit edge
  ctx.fillStyle = '#4a2622'
  ctx.fillRect(x + 3, base - h + 8, 2, h - 8)
  // a column of glyphs
  for (let y = base - h + 14; y < base - 6; y += 6) {
    ctx.fillStyle = 'rgba(30,14,10,0.7)'
    ctx.fillRect(x - 1, y, 3, 3)
  }
  // the pyramidion
  const gold = 0.6 + 0.4 * flare
  ctx.fillStyle = `rgba(230,190,90,${gold})`
  ctx.beginPath()
  ctx.moveTo(x - 4, base - h + 8)
  ctx.lineTo(x, base - h)
  ctx.lineTo(x + 4, base - h + 8)
  ctx.closePath()
  ctx.fill()
  if (flare > 0) {
    const fg = ctx.createRadialGradient(x, base - h + 4, 0, x, base - h + 4, 10 + flare * 18)
    fg.addColorStop(0, `rgba(255,240,190,${0.7 * flare})`)
    fg.addColorStop(1, 'rgba(255,240,190,0)')
    ctx.fillStyle = fg
    ctx.fillRect(x - 30, base - h - 26, 60, 60)
  }
  ctx.fillStyle = '#3a2620'
  ctx.fillRect(x - 8, base - 3, 16, 3) // the plinth
}

/** A reliquary: a little gilded shrine, doors open, a linen-wrapped piece of the god glowing within. */
export function drawReliquary(ctx, c, r, taken, frame) {
  const x = c * TILE + 2,
    y = (r + 1) * TILE - 15
  if (!taken) {
    const g = ctx.createRadialGradient(x + 6, y + 8, 0, x + 6, y + 8, 14)
    g.addColorStop(0, `rgba(255,220,140,${0.25 + 0.1 * Math.sin(frame / 15 + c)})`)
    g.addColorStop(1, 'rgba(255,220,140,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - 8, y - 6, 28, 28)
  }
  ctx.fillStyle = taken ? '#5a4a2a' : '#b08a3a'
  ctx.fillRect(x, y + 3, 12, 12)
  ctx.fillStyle = taken ? '#6a5a34' : '#e0b850'
  ctx.fillRect(x - 1, y, 14, 3) // cornice
  ctx.fillStyle = '#2a5a8a'
  ctx.fillRect(x - 1, y + 2, 14, 1)
  ctx.fillStyle = '#140e08'
  ctx.fillRect(x + 2, y + 5, 8, 10) // the open doorway
  if (!taken) {
    ctx.fillStyle = '#e8e0cc'
    ctx.fillRect(x + 3, y + 7, 6, 7) // the linen bundle
    ctx.fillStyle = '#c8bca4'
    ctx.fillRect(x + 3, y + 9, 6, 1)
    ctx.fillRect(x + 3, y + 12, 6, 1)
  }
  ctx.fillStyle = taken ? '#5a4a2a' : '#c89a40'
  ctx.fillRect(x + 1, y + 5, 1, 10) // the doors, folded back
  ctx.fillRect(x + 10, y + 5, 1, 10)
}

/** Kneeling mourner with kite's wings spread: Isis (throne on her head) or Nephthys (house and basket). */
function drawMourner(ctx, x, base, dir, sign, frame, lift = 0, alpha = 1) {
  ctx.save()
  ctx.globalAlpha *= alpha
  // wings spread over the bier
  const flap = Math.sin(frame / 30) * 1 + lift * 3
  ctx.fillStyle = '#2a5a6a'
  ctx.beginPath()
  ctx.moveTo(x, base - 14)
  ctx.lineTo(x + dir * 20, base - 20 - flap)
  ctx.lineTo(x + dir * 22, base - 14 - flap)
  ctx.lineTo(x + dir * 4, base - 9)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#c84a2a'
  for (let k = 0; k < 4; k++) ctx.fillRect(x + dir * (6 + k * 4), base - 15 - flap * (k / 4) - k, dir * 2, 1)
  // kneeling body
  ctx.fillStyle = '#e8e0cc'
  ctx.fillRect(x - 3, base - 12, 6, 12)
  ctx.fillRect(x - dir * 3 - 2, base - 4, 6, 4)
  ctx.fillStyle = '#8a5a3a'
  ctx.fillRect(x - 2, base - 17, 4, 5)
  ctx.fillStyle = '#141018'
  ctx.fillRect(x - 3, base - 18, 6, 3)
  ctx.fillRect(x - dir * 3 - (dir > 0 ? 0 : 0), base - 15, 2, 4)
  // the sign on her head
  ctx.fillStyle = '#c8962e'
  if (sign === 'isis') {
    ctx.fillRect(x - 2, base - 22, 4, 1)
    ctx.fillRect(x - 2, base - 22, 1, 4)
    ctx.fillRect(x - 2, base - 19, 4, 1)
  } else {
    ctx.fillRect(x - 3, base - 20, 6, 1) // house
    ctx.fillRect(x - 3, base - 23, 1, 3)
    ctx.fillRect(x + 2, base - 23, 1, 3)
    ctx.fillRect(x - 2, base - 25, 4, 2) // basket
  }
  // a hand raised to her face in mourning
  ctx.fillStyle = '#8a5a3a'
  ctx.fillRect(x + dir * 2, base - 15 - lift * 2, 3, 2)
  ctx.restore()
}

/**
 * The bier: a lion-headed funerary couch with the wrapped body of Osiris, as whole as the pieces laid on it (`k`, 0 to 1),
 * Isis kneeling at his head and Nephthys at his feet.
 */
export function drawBier(ctx, x, base, k, frame, { lift = 0, green = 0, empty = 0 } = {}) {
  const w = 64
  // the couch: lion's head and tail, lion's legs
  ctx.fillStyle = '#b08a3a'
  ctx.fillRect(x + 10, base - 14, w - 20, 3)
  ctx.fillStyle = '#e0b850'
  ctx.fillRect(x + 10, base - 14, w - 20, 1)
  ctx.fillStyle = '#8a6a2a'
  for (const lx of [x + 12, x + w - 15]) {
    ctx.fillRect(lx, base - 11, 3, 11)
    ctx.fillRect(lx - 1, base - 2, 5, 2)
  }
  ctx.fillStyle = '#b08a3a'
  ctx.fillRect(x + 6, base - 20, 6, 6) // lion head at the head end
  ctx.fillStyle = '#e0b850'
  ctx.fillRect(x + 5, base - 21, 4, 3)
  ctx.fillStyle = '#140e08'
  ctx.fillRect(x + 6, base - 18, 1, 1)
  ctx.fillStyle = '#b08a3a'
  ctx.fillRect(x + w - 12, base - 18, 2, 6) // tail
  ctx.fillRect(x + w - 12, base - 19, 4, 1)
  // the wrapped body: drawn as whole as the pieces gathered
  if (empty < 1) {
    ctx.save()
    ctx.globalAlpha *= 1 - empty
    const bx = x + 14,
      bw = w - 28,
      by = base - 19
    ctx.strokeStyle = 'rgba(232,224,204,0.35)'
    ctx.lineWidth = 1
    ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, 5)
    const filled = Math.round(bw * k)
    ctx.fillStyle =
      green > 0
        ? `rgb(${Math.round(232 - 150 * green)},${Math.round(224 - 70 * green)},${Math.round(204 - 140 * green)})`
        : '#e8e0cc'
    ctx.fillRect(bx, by, filled, 5)
    ctx.fillStyle = '#c8bca4'
    for (let s = bx + 3; s < bx + filled; s += 4) ctx.fillRect(s, by, 1, 5) // linen bands
    if (k >= 1) {
      // his face at the head, crowned when he wakes
      ctx.fillStyle = green > 0 ? '#3a8a4a' : '#d8c8a8'
      ctx.fillRect(bx - 1, by - 2, 4, 6)
    }
    ctx.restore()
  }
  drawMourner(ctx, x + 2, base, 1, 'isis', frame, lift)
  drawMourner(ctx, x + w - 2, base, -1, 'nephthys', frame + 40, lift)
}

/** The Set-animal: a lean dark hound with a long down-curved snout, tall flat-topped ears and a stiff forked tail. */
export function drawSetBeast(ctx, x, y, dir, frame) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.scale(dir, 1)
  const step = Math.floor(frame / 6) % 2
  const dark = '#2e2224',
    mid = '#4a3434',
    hi = '#6a4a46'
  // legs: long and thin
  ctx.fillStyle = dark
  ctx.fillRect(-7, -7, 2, 7 - step)
  ctx.fillRect(-4, -7, 2, 6 + step)
  ctx.fillRect(3, -7, 2, 7 - step)
  ctx.fillRect(6, -7, 2, 6 + step)
  // a lean body, deep at the chest
  ctx.fillStyle = mid
  ctx.fillRect(-8, -12, 16, 5)
  ctx.fillRect(3, -13, 6, 7)
  ctx.fillStyle = hi
  ctx.fillRect(-8, -12, 16, 1)
  // neck up to the head
  ctx.fillStyle = mid
  ctx.fillRect(6, -17, 3, 5)
  ctx.fillRect(7, -19, 5, 3) // skull
  // the long snout, curving down at the tip
  ctx.fillRect(11, -18, 4, 2)
  ctx.fillRect(14, -17, 2, 2)
  ctx.fillRect(15, -16, 1, 2)
  // the ears: two tall straight stalks, squared off flat at the top
  ctx.fillStyle = dark
  ctx.fillRect(8, -26, 1, 7)
  ctx.fillRect(10, -26, 1, 7)
  ctx.fillRect(7, -28, 3, 2)
  ctx.fillRect(10, -28, 3, 2)
  // the tail: stiff, straight up, forked like an arrow's notch
  ctx.fillRect(-9, -21, 2, 10)
  ctx.fillRect(-11, -24, 2, 3)
  ctx.fillRect(-7, -24, 2, 3)
  // the eye
  ctx.fillStyle = '#ff5a2a'
  ctx.fillRect(10, -18, 1, 1)
  ctx.restore()
}

/** Set's sandstorm: sand streaming across the open sky, thickening as it comes (`k`) and blowing in direction `dir`. */
export function drawGust(ctx, dir, k, frame, skyBottom) {
  ctx.fillStyle = `rgba(150,110,70,${0.18 * k})`
  ctx.fillRect(0, 0, VIEW_W, skyBottom)
  for (let i = 0; i < 140 * k; i++) {
    const y = (i * 37) % skyBottom
    const speed = 5 + (i % 5)
    let x = (i * 91 + frame * speed) % (VIEW_W + 40)
    if (dir < 0) x = VIEW_W - x
    ctx.fillStyle = `rgba(${200 + (i % 3) * 15},${160 + (i % 4) * 10},100,${0.35 + 0.3 * k})`
    ctx.fillRect(Math.round(x), y, 6 + (i % 7), 1)
  }
}

/** Osiris risen: green-skinned lord of the dead, wrapped in white, the atef crown, crook and flail crossed on his breast. */
export function drawOsirisRisen(ctx, x, base, k, frame) {
  ctx.save()
  ctx.globalAlpha *= k
  const glow = ctx.createRadialGradient(x, base - 22, 0, x, base - 22, 40)
  glow.addColorStop(0, 'rgba(120,220,140,0.35)')
  glow.addColorStop(1, 'rgba(120,220,140,0)')
  ctx.fillStyle = glow
  ctx.fillRect(x - 40, base - 62, 80, 80)
  ctx.fillStyle = '#e8e0cc'
  ctx.fillRect(x - 4, base - 26, 8, 26) // wrapped body
  ctx.fillStyle = '#c8bca4'
  for (let y = base - 22; y < base; y += 4) ctx.fillRect(x - 4, y, 8, 1)
  ctx.fillStyle = '#3a8a4a'
  ctx.fillRect(x - 3, base - 32, 6, 6) // green face
  ctx.fillStyle = '#141018'
  ctx.fillRect(x - 1, base - 26, 2, 3) // the god's beard
  // atef: the white crown flanked by two ostrich feathers
  ctx.fillStyle = '#f0ece0'
  ctx.fillRect(x - 3, base - 42, 6, 10)
  ctx.fillRect(x - 2, base - 45, 4, 3)
  ctx.fillStyle = '#e8c860'
  ctx.fillRect(x - 1, base - 47, 2, 2)
  ctx.fillStyle = '#d8d0c0'
  ctx.fillRect(x - 6, base - 44, 2, 12)
  ctx.fillRect(x + 4, base - 44, 2, 12)
  // crook and flail
  ctx.fillStyle = '#2a5a8a'
  ctx.fillRect(x - 5, base - 22, 10, 2)
  ctx.fillStyle = '#e8c860'
  ctx.fillRect(x - 6, base - 25, 1, 6) // crook
  ctx.fillRect(x - 7, base - 26, 2, 1)
  ctx.fillRect(x + 5, base - 25, 1, 6) // flail
  ctx.fillRect(x + 6, base - 26, 1, 4)
  ctx.fillRect(x + 7, base - 25, 1, 4)
  ctx.restore()
}

/** Isis as a kite, hovering with her wings spread. */
export function drawKite(ctx, x, y, frame, alpha = 1) {
  ctx.save()
  ctx.globalAlpha *= alpha
  const f = Math.sin(frame / 8) * 3
  ctx.fillStyle = '#6a3a24'
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x - 16, y - 3 - f)
  ctx.lineTo(x - 12, y + 2)
  ctx.lineTo(x, y + 3)
  ctx.lineTo(x + 12, y + 2)
  ctx.lineTo(x + 16, y - 3 - f)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#8a5434'
  ctx.fillRect(x - 2, y - 3, 4, 7)
  ctx.fillStyle = '#e8c860'
  ctx.fillRect(x, y - 3, 1, 1)
  ctx.fillStyle = '#4a2a18'
  ctx.fillRect(x - 3, y + 4, 6, 2) // forked tail
  ctx.restore()
}
