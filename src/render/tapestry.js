// The Tapestry Hall of Arachne: the hall, woven bands, spiders, shuttles, spools, the loom, Arachne and Athena

import { TILE, VIEW_H, VIEW_W } from '../config.js'
import { backdrops, hashString, seeded } from './util.js'

/** The high windows of the Tapestry Hall, where the storm shows. */
export const LOOM_WINDOWS = [
  [72, 26],
  [200, 26],
  [312, 26],
  [440, 26],
]

/** The Tapestry Hall: dark stone, tall arched windows, great looms and the ghosts of tapestries unravelling. */
export function drawLoomBackdrop(ctx, zone) {
  const key = zone.id + '|loom'
  let cv = backdrops.get(key)
  if (!cv) {
    cv = document.createElement('canvas')
    cv.width = VIEW_W
    cv.height = VIEW_H
    const g = cv.getContext('2d')
    const rand = seeded(hashString(key))
    const grad = g.createLinearGradient(0, 0, 0, VIEW_H)
    grad.addColorStop(0, '#0c0a10')
    grad.addColorStop(1, '#17121a')
    g.fillStyle = grad
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    // ashlar walls, barely seen
    g.fillStyle = 'rgba(255,255,255,0.025)'
    for (let y = 0; y < VIEW_H; y += 12)
      for (let x = (y / 12) % 2 ? 0 : 14; x < VIEW_W; x += 28) g.fillRect(x, y, 26, 1)
    // tall arched windows, storm-dark
    for (const [wx, wy] of LOOM_WINDOWS) {
      g.fillStyle = '#05060a'
      g.beginPath()
      g.moveTo(wx - 12, wy + 70)
      g.lineTo(wx - 12, wy + 12)
      g.arc(wx, wy + 12, 12, Math.PI, 0)
      g.lineTo(wx + 12, wy + 70)
      g.closePath()
      g.fill()
      g.fillStyle = '#141a26'
      g.beginPath()
      g.moveTo(wx - 9, wy + 68)
      g.lineTo(wx - 9, wy + 12)
      g.arc(wx, wy + 12, 9, Math.PI, 0)
      g.lineTo(wx + 9, wy + 68)
      g.closePath()
      g.fill()
      g.fillStyle = '#05060a'
      g.fillRect(wx - 1, wy + 3, 2, 66)
      g.fillRect(wx - 9, wy + 36, 18, 2)
    }
    // the frames of great looms standing in the dark, their warp threads hanging
    for (const [lx, lw] of [
      [24, 70],
      [150, 90],
      [290, 80],
      [410, 80],
    ]) {
      g.fillStyle = '#1c1418'
      g.fillRect(lx, 110, 4, 210)
      g.fillRect(lx + lw, 110, 4, 210)
      g.fillRect(lx - 4, 106, lw + 12, 5)
      g.fillRect(lx - 2, 250, lw + 8, 4)
      g.fillStyle = 'rgba(180,170,190,0.07)'
      for (let x = lx + 6; x < lx + lw; x += 3) g.fillRect(x, 111, 1, 139)
      // loom weights hanging at the foot of the warp
      g.fillStyle = '#211a1e'
      for (let x = lx + 8; x < lx + lw - 2; x += 9) g.fillRect(x, 254 + ((x * 7) % 5), 4, 5)
    }
    // faded tapestries, half unravelled into grey
    for (const [tx, tw] of [
      [110, 30],
      [250, 26],
      [372, 28],
    ]) {
      const th = 80 + rand() * 30
      for (let x = 0; x < tw; x++) {
        const fray = th - rand() * 24 * (x % 3 === 0 ? 1 : 0.3)
        const tg = g.createLinearGradient(0, 40, 0, 40 + fray)
        tg.addColorStop(0, 'rgba(90,40,80,0.35)')
        tg.addColorStop(1, 'rgba(70,70,74,0.15)')
        g.fillStyle = tg
        g.fillRect(tx + x, 40, 1, fray)
      }
      g.fillStyle = '#2a2018'
      g.fillRect(tx - 3, 37, tw + 6, 3)
    }
    backdrops.set(key, cv)
  }
  ctx.drawImage(cv, 0, 0)
}

/** Lightning showing through the hall's windows. */
export function drawLoomWindowFlash(ctx, flash) {
  if (flash < 0.03) return
  ctx.fillStyle = `rgba(210,220,255,${Math.min(0.9, flash * 1.4)})`
  for (const [wx, wy] of LOOM_WINDOWS) {
    ctx.beginPath()
    ctx.moveTo(wx - 9, wy + 68)
    ctx.lineTo(wx - 9, wy + 12)
    ctx.arc(wx, wy + 12, 9, Math.PI, 0)
    ctx.lineTo(wx + 9, wy + 68)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = `rgba(5,6,10,1)`
    ctx.fillRect(wx - 1, wy + 3, 2, 66)
    ctx.fillRect(wx - 9, wy + 36, 18, 2)
    ctx.fillStyle = `rgba(210,220,255,${Math.min(0.9, flash * 1.4)})`
  }
  // the light falls in long shafts across the hall
  ctx.fillStyle = `rgba(200,210,255,${flash * 0.08})`
  for (const [wx, wy] of LOOM_WINDOWS) {
    ctx.beginPath()
    ctx.moveTo(wx - 9, wy + 68)
    ctx.lineTo(wx + 9, wy + 68)
    ctx.lineTo(wx + 60, VIEW_H)
    ctx.lineTo(wx + 20, VIEW_H)
    ctx.closePath()
    ctx.fill()
  }
}

export const BAND = { snapAfter: 3, reweave: 420 }

export const SPIDER = { cycle: 240, rest: 100, drop: 14, hang: 50, top: 6 }

/** How far down its thread a spider is (0..1), and whether it is dropping. */
export function spiderReach(t) {
  const S = SPIDER
  t = ((t % S.cycle) + S.cycle) % S.cycle
  if (t < S.rest) return { k: 0, phase: 'rest' }
  if (t < S.rest + S.drop) {
    const u = (t - S.rest) / S.drop
    return { k: u * u, phase: 'drop' }
  }
  if (t < S.rest + S.drop + S.hang) return { k: 1, phase: 'hang', bob: Math.sin((t - S.rest - S.drop) / 4) * 2 }
  const u = (t - S.rest - S.drop - S.hang) / (S.cycle - S.rest - S.drop - S.hang)
  return { k: 1 - u, phase: 'climb' }
}

/** A woven band that has been bounced on `hits` times sags and frays; a snapped one hangs in tatters, re-weaving. */
export function drawBandRun(ctx, c0, c1, r, hits, snapT = 0, frame = 0) {
  const x0 = c0 * TILE,
    x1 = (c1 + 1) * TILE,
    y = r * TILE
  const posts = () => {
    ctx.fillStyle = '#4a3a2a'
    ctx.fillRect(x0, y - 2, 2, 9)
    ctx.fillRect(x1 - 2, y - 2, 2, 9)
    ctx.fillStyle = '#6a5640'
    ctx.fillRect(x0, y - 2, 1, 9)
    ctx.fillRect(x1 - 2, y - 2, 1, 9)
  }
  if (snapT > 0) {
    // torn ends hanging from the posts, and the new weave creeping back across
    posts()
    const grow = 1 - snapT / BAND.reweave
    ctx.strokeStyle = '#6e3a72'
    ctx.lineWidth = 2
    for (const [sx, dir] of [
      [x0 + 2, 1],
      [x1 - 2, -1],
    ]) {
      ctx.beginPath()
      ctx.moveTo(sx, y + 2)
      ctx.quadraticCurveTo(sx + dir * 4, y + 8, sx + dir * 2 + Math.sin(frame / 15) * 1.5, y + 16)
      ctx.stroke()
    }
    const half = ((x1 - x0) / 2) * grow
    ctx.fillStyle = `rgba(200,190,220,${0.25 + 0.5 * grow})`
    ctx.fillRect(x0 + 2, y + 1, half, 1)
    ctx.fillRect(x1 - 2 - half, y + 1, half, 1)
    if (grow > 0.5) {
      ctx.fillStyle = `rgba(168,106,172,${grow - 0.5})`
      ctx.fillRect(x0 + 2, y + 2, half, 2)
      ctx.fillRect(x1 - 2 - half, y + 2, half, 2)
    }
    return
  }
  const sag = [0, 2, 4][Math.min(2, hits)]
  const w = x1 - x0
  for (let x = 0; x < w; x += 2) {
    const u = x / w,
      dy = Math.round(Math.sin(u * Math.PI) * sag)
    ctx.fillStyle = '#3a1e3e'
    ctx.fillRect(x0 + x, y + dy, 2, 5)
    ctx.fillStyle = '#6e3a72'
    ctx.fillRect(x0 + x, y + dy, 1, 5)
    ctx.fillStyle = '#a86aac'
    ctx.fillRect(x0 + x + 1, y + dy + (x % 4 === 0 ? 1 : 2), 1, 2)
    ctx.fillStyle = hits >= 2 ? '#9a7a9c' : '#c890cc'
    ctx.fillRect(x0 + x, y + dy, 2, 1)
    ctx.fillStyle = '#1e0e22'
    ctx.fillRect(x0 + x, y + dy + 4, 2, 1)
    if (hits >= 2 && (x * 7 + c0) % 9 === 0) {
      ctx.fillStyle = '#d8c8d8'
      ctx.fillRect(x0 + x, y + dy + 5, 1, 2 + (x % 3))
    } // fraying
  }
  posts()
}

/** A spider on its single line, dropping from the rafters. */
export function drawSpider(ctx, x, topY, y, frame, phase = 'rest') {
  ctx.strokeStyle = 'rgba(220,215,230,0.55)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(x + 0.5, topY)
  ctx.lineTo(x + 0.5, y - 4)
  ctx.stroke()
  const wiggle = phase === 'climb' ? Math.sin(frame / 2) : phase === 'drop' ? 0 : Math.sin(frame / 8) * 0.5
  // eight legs, four a side
  ctx.strokeStyle = '#120c10'
  ctx.lineWidth = 1.5
  for (let k = 0; k < 4; k++) {
    const ly = y - 2 + k * 1.6,
      spread = 5 + (k === 1 || k === 2 ? 2 : 0)
    for (const side of [-1, 1]) {
      const kneeY = ly - 3 + (k > 1 ? 2 : 0) + wiggle * side * (k % 2 ? 1 : -1)
      ctx.beginPath()
      ctx.moveTo(x, ly)
      ctx.lineTo(x + side * spread, kneeY)
      ctx.lineTo(x + side * (spread + 3), ly + 3 + (k > 1 ? 2 : 0))
      ctx.stroke()
    }
  }
  ctx.fillStyle = '#1a1016'
  ctx.beginPath()
  ctx.ellipse(x, y + 3, 4.5, 5, 0, 0, Math.PI * 2)
  ctx.fill() // abdomen
  ctx.fillStyle = '#2a1a22'
  ctx.beginPath()
  ctx.ellipse(x, y - 2, 3, 2.6, 0, 0, Math.PI * 2)
  ctx.fill() // head
  ctx.fillStyle = '#7a2a3a'
  ctx.fillRect(x - 1, y + 2, 2, 3) // the mark on its back
  ctx.fillStyle = '#e04050'
  ctx.fillRect(x - 2, y - 3, 1, 1)
  ctx.fillRect(x + 1, y - 3, 1, 1)
}

/** A boxwood shuttle flying along its loom track, trailing purple thread. */
export function drawShuttle(ctx, x, y, dir, minX, maxX, frame) {
  // the track it runs along
  ctx.fillStyle = 'rgba(140,110,60,0.45)'
  ctx.fillRect(Math.round(minX - 8), Math.round(y + 4), Math.round(maxX - minX + 16), 1)
  ctx.fillStyle = 'rgba(180,140,70,0.7)'
  ctx.fillRect(Math.round(minX - 9), Math.round(y + 2), 2, 4)
  ctx.fillRect(Math.round(maxX + 7), Math.round(y + 2), 2, 4)
  // the thread paid out behind it
  ctx.strokeStyle = 'rgba(168,106,172,0.6)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(x - dir * 7, y)
  ctx.quadraticCurveTo(x - dir * 18, y + 2 + Math.sin(frame / 5), x - dir * 30, y + 3)
  ctx.stroke()
  // the shuttle: pointed at both ends, a bobbin in the middle
  const cx = Math.round(x),
    cy = Math.round(y)
  ctx.fillStyle = '#4a3010'
  ctx.beginPath()
  ctx.moveTo(cx - 8, cy)
  ctx.lineTo(cx - 4, cy - 3)
  ctx.lineTo(cx + 4, cy - 3)
  ctx.lineTo(cx + 8, cy)
  ctx.lineTo(cx + 4, cy + 3)
  ctx.lineTo(cx - 4, cy + 3)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#b08a48'
  ctx.fillRect(cx - 5, cy - 2, 10, 1)
  ctx.fillStyle = '#6a2a70'
  ctx.fillRect(cx - 2, cy - 1, 4, 3)
  ctx.fillStyle = '#c890cc'
  ctx.fillRect(cx - 2, cy - 1, 4, 1)
}

/** A spool of thread dyed Tyrian purple. */
export function drawSpool(ctx, c, r, frame) {
  const x = c * TILE + 8,
    y = (r + 1) * TILE - 1
  const glow = 0.25 + 0.15 * Math.sin(frame / 14 + c)
  const g = ctx.createRadialGradient(x, y - 6, 1, x, y - 6, 10)
  g.addColorStop(0, `rgba(200,100,210,${glow})`)
  g.addColorStop(1, 'rgba(200,100,210,0)')
  ctx.fillStyle = g
  ctx.fillRect(x - 10, y - 16, 20, 20)
  drawSpoolAt(ctx, x, y - 6, frame)
}

export function drawSpoolAt(ctx, x, y, frame = 0) {
  const cx = Math.round(x),
    cy = Math.round(y)
  ctx.fillStyle = '#5a3a1a'
  ctx.fillRect(cx - 4, cy - 6, 8, 2)
  ctx.fillRect(cx - 4, cy + 4, 8, 2)
  ctx.fillStyle = '#5c1060'
  ctx.fillRect(cx - 3, cy - 4, 6, 8)
  ctx.fillStyle = '#8a2a90'
  for (let k = -4; k < 4; k += 2) ctx.fillRect(cx - 3, cy + k, 6, 1)
  ctx.fillStyle = '#c060c8'
  ctx.fillRect(cx - 2, cy - 3, 1, 6)
}

/** Arachne at her great loom; the tapestry fills with colour as the spools come back. */
export function drawLoom(ctx, c, r, frame, filled = 0, total = 5, weaving = true) {
  const x = c * TILE,
    base = (r + 1) * TILE,
    w = 5 * TILE,
    top = base - 4 * TILE
  // frame
  ctx.fillStyle = '#2e2018'
  ctx.fillRect(x + 2, top, 4, base - top)
  ctx.fillRect(x + w - 6, top, 4, base - top)
  ctx.fillRect(x, top, w, 4)
  ctx.fillStyle = '#4a3424'
  ctx.fillRect(x + 2, top, 1, base - top)
  ctx.fillRect(x + w - 6, top, 1, base - top)
  ctx.fillRect(x, top, w, 1)
  // the tapestry: Ovid's first scene on Arachne's cloth is Europa carried off by the bull over the sea
  const tx = x + 8,
    ty = top + 6,
    tw = w - 16,
    th = 38
  ctx.fillStyle = '#2a2a2e'
  ctx.fillRect(tx, ty, tw, th) // unwoven: grey warp
  ctx.fillStyle = 'rgba(160,160,170,0.25)'
  for (let k = tx; k < tx + tw; k += 2) ctx.fillRect(k, ty, 1, th)
  const stripW = tw / total
  for (let i = 0; i < filled; i++) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(tx + i * stripW, ty, Math.ceil(stripW), th)
    ctx.clip()
    ctx.fillStyle = '#3a0e40'
    ctx.fillRect(tx, ty, tw, th) // purple ground
    ctx.fillStyle = '#1e3a6a'
    ctx.fillRect(tx, ty + th - 10, tw, 10) // the sea
    ctx.fillStyle = '#4a6aa8'
    for (let k = 0; k < tw; k += 6) ctx.fillRect(tx + k, ty + th - 10 + ((k / 6) % 2), 4, 1)
    ctx.fillStyle = '#e8e0d0' // the white bull
    ctx.fillRect(tx + 18, ty + 18, 26, 9)
    ctx.fillRect(tx + 40, ty + 13, 8, 8)
    ctx.fillRect(tx + 46, ty + 11, 2, 3)
    ctx.fillRect(tx + 41, ty + 11, 2, 3)
    ctx.fillRect(tx + 19, ty + 27, 3, 4)
    ctx.fillRect(tx + 38, ty + 27, 3, 4)
    ctx.fillStyle = '#c8a050'
    ctx.fillRect(tx + 26, ty + 10, 6, 9)
    ctx.fillStyle = '#2a1a14'
    ctx.fillRect(tx + 26, ty + 8, 6, 3) // Europa
    ctx.fillStyle = '#c8a040'
    ctx.fillRect(tx, ty, tw, 2)
    ctx.fillRect(tx, ty + th - 2, tw, 2) // gold border
    ctx.fillStyle = '#4a7a3a'
    for (let k = 2; k < tw; k += 5) ctx.fillRect(tx + k, ty + 2, 2, 2) // ivy
    ctx.restore()
  }
  ctx.strokeStyle = '#1a1210'
  ctx.lineWidth = 1
  ctx.strokeRect(tx - 0.5, ty - 0.5, tw + 1, th + 1)
  // the warp continues below the woven part, with loom weights
  ctx.fillStyle = 'rgba(200,190,200,0.35)'
  for (let k = tx + 1; k < tx + tw; k += 3) ctx.fillRect(k, ty + th, 1, 10)
  ctx.fillStyle = '#3a2e28'
  for (let k = tx + 2; k < tx + tw - 2; k += 7) ctx.fillRect(k, ty + th + 10, 4, 4)
  if (weaving) drawArachneFigure(ctx, x + w - 2, base, frame, true)
}

/** Arachne: a young Lydian weaver, dark-haired, in a saffron dress; seated at her loom when `seated`. */
export function drawArachneFigure(ctx, x, base, frame, seated = true, scale = 1) {
  const reach = Math.sin(frame / 9) * 2
  ctx.save()
  ctx.translate(x, base)
  ctx.scale(scale, scale)
  if (seated) {
    ctx.fillStyle = '#2e2018'
    ctx.fillRect(-2, -8, 10, 2)
    ctx.fillRect(0, -6, 2, 6)
    ctx.fillRect(6, -6, 2, 6)
  }
  ctx.fillStyle = '#b8862e'
  ctx.fillRect(-1, seated ? -20 : -24, 8, seated ? 12 : 18) // dress
  ctx.fillStyle = '#8a6420'
  ctx.fillRect(-1, seated ? -12 : -12, 8, 1)
  ctx.fillStyle = '#d4a888'
  ctx.fillRect(-4 + reach, seated ? -17 : -21, 5, 2) // arms at the weft
  ctx.fillStyle = '#d4a888'
  ctx.fillRect(1, seated ? -25 : -29, 5, 5) // face
  ctx.fillStyle = '#1a100c'
  ctx.fillRect(1, seated ? -26 : -30, 6, 2)
  ctx.fillRect(5, seated ? -25 : -29, 3, 8) // dark hair, falling behind
  ctx.restore()
}

/** Athena, grey-eyed: crested helmet, the aegis on her breast, a long peplos. */
export function drawAthena(ctx, x, base, frame, alpha = 1, armUp = 0) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.translate(x, base)
  const glow = ctx.createRadialGradient(0, -20, 2, 0, -20, 28)
  glow.addColorStop(0, 'rgba(200,210,255,0.25)')
  glow.addColorStop(1, 'rgba(200,210,255,0)')
  ctx.fillStyle = glow
  ctx.fillRect(-28, -48, 56, 56)
  ctx.fillStyle = '#c8ccd8'
  ctx.fillRect(-5, -26, 10, 26) // peplos
  ctx.fillStyle = '#9a9eb0'
  ctx.fillRect(-5, -10, 10, 1)
  ctx.fillRect(-1, -26, 2, 26)
  ctx.fillStyle = '#c8a040'
  ctx.fillRect(-5, -26, 10, 7) // the aegis
  ctx.fillStyle = '#5a6a3a'
  ctx.fillRect(-1, -24, 2, 2) // the Gorgon's face on it
  ctx.fillStyle = '#d4b090'
  ctx.fillRect(-2, -32, 5, 6) // face
  ctx.fillStyle = '#8a8e9a'
  ctx.fillRect(-3, -35, 7, 4)
  ctx.fillRect(-3, -31, 2, 3) // helmet
  ctx.fillStyle = '#8a2a1a'
  ctx.fillRect(-4, -39, 9, 3)
  ctx.fillRect(-5, -38, 2, 5) // crest
  ctx.fillStyle = '#a8b8d8'
  ctx.fillRect(1, -30, 1, 1) // grey eye
  // her arm, raising the boxwood shuttle
  const ang = -0.4 - armUp * 1.8
  ctx.save()
  ctx.translate(-4, -23)
  ctx.rotate(ang)
  ctx.fillStyle = '#d4b090'
  ctx.fillRect(-10, -1, 10, 3)
  ctx.fillStyle = '#4a3010'
  ctx.fillRect(-15, -2, 7, 4)
  ctx.fillStyle = '#b08a48'
  ctx.fillRect(-14, -1, 5, 1)
  ctx.restore()
  ctx.restore()
}
