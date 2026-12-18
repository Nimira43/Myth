// The Well of Segais: the cave under the hill where the Boyne rises, the nine hazels of wisdom dropping their nuts
// into the water, the hazel rafts, the stone heads that breathe steam, the Salmon of Knowledge, the well and its
// falls, and in the ending Finnegas, the boy Fionn, the fire and the burnt thumb

import { VIEW_H, VIEW_W } from '../config.js'
import { drawOgham } from './tara.js'
import { backdrops, hashString, seeded } from './util.js'

/** A cave under the hill: dark green-black, roots hanging through the roof, and a cold glow from the water. */
export function drawSegaisBackdrop(ctx, zone) {
  const key = zone.id + '|segais'
  let cv = backdrops.get(key)
  if (!cv) {
    cv = document.createElement('canvas')
    cv.width = VIEW_W
    cv.height = VIEW_H
    const g = cv.getContext('2d')
    const rand = seeded(hashString(key))
    const bg = g.createLinearGradient(0, 0, 0, VIEW_H)
    bg.addColorStop(0, '#0a0e0c')
    bg.addColorStop(0.6, '#10181a')
    bg.addColorStop(1, '#0c1416')
    g.fillStyle = bg
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    // the cave wall behind: rounded masses of stone
    for (let i = 0; i < 40; i++) {
      const x = rand() * VIEW_W,
        y = rand() * VIEW_H,
        r = 20 + rand() * 50
      const c = 18 + ((rand() * 10) | 0)
      g.fillStyle = `rgba(${c},${c + 6},${c + 4},0.7)`
      g.beginPath()
      g.ellipse(x, y, r, r * 0.7, rand(), 0, Math.PI * 2)
      g.fill()
    }
    // hazel roots hanging through the roof
    g.strokeStyle = 'rgba(60,46,30,0.8)'
    for (let i = 0; i < 14; i++) {
      let x = rand() * VIEW_W,
        y = 0
      g.lineWidth = 1 + rand() * 2
      g.beginPath()
      g.moveTo(x, y)
      const len = 30 + rand() * 80
      while (y < len) {
        y += 6
        x += (rand() - 0.5) * 6
        g.lineTo(x, y)
      }
      g.stroke()
    }
    // the cold light of the well, from above right, and of the pool below
    const well = g.createRadialGradient(420, 90, 0, 420, 90, 220)
    well.addColorStop(0, 'rgba(140,230,210,0.25)')
    well.addColorStop(1, 'rgba(140,230,210,0)')
    g.fillStyle = well
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    const pool = g.createLinearGradient(0, 200, 0, VIEW_H)
    pool.addColorStop(0, 'rgba(80,180,170,0)')
    pool.addColorStop(1, 'rgba(80,180,170,0.14)')
    g.fillStyle = pool
    g.fillRect(0, 200, VIEW_W, VIEW_H - 200)
    backdrops.set(key, cv)
  }
  ctx.drawImage(cv, 0, 0)
}

/** Light moving on the water: the pool's ripples and the glints thrown up on the rock. */
export function drawPoolLight(ctx, top, x0, x1, frame, current) {
  for (let i = 0; i < 18; i++) {
    const x = x0 + ((i * 37 + frame * current * 1.5) % (x1 - x0))
    const y = top + 2 + (i % 4) * 4 + Math.sin(frame / 15 + i) * 1
    ctx.fillStyle = `rgba(170,240,230,${0.25 + 0.2 * Math.sin(frame / 9 + i * 2)})`
    ctx.fillRect(Math.round(x), Math.round(y), 4 + (i % 3) * 2, 1)
  }
  // the current: small arrows of ripple running downstream
  for (let i = 0; i < 6; i++) {
    const x = x0 + ((i * 61 + frame * current) % (x1 - x0))
    ctx.fillStyle = 'rgba(200,250,240,0.4)'
    ctx.fillRect(Math.round(x), top + 1, 3, 1)
    ctx.fillRect(Math.round(x) + 3, top + 2, 1, 1)
  }
}

/** One of the nine hazels of wisdom, gnarled and leaning out over the water, its nuts glowing. */
export function drawHazel(ctx, x, base, dir, frame, shake = 0) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(base))
  ctx.scale(dir, 1)
  // trunk and boughs
  ctx.strokeStyle = '#3a2a1a'
  ctx.lineCap = 'round'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.quadraticCurveTo(-4, -14, 4, -26)
  ctx.stroke()
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(4, -24)
  ctx.quadraticCurveTo(14, -30, 24, -26)
  ctx.moveTo(2, -20)
  ctx.quadraticCurveTo(-8, -28, -16, -26)
  ctx.stroke()
  // leaves
  const sway = Math.sin(frame / 30) * 1 + shake * Math.sin(frame) * 2
  for (let i = 0; i < 16; i++) {
    const a = i * 0.9
    const lx = Math.cos(a) * (8 + (i % 4) * 4) + 4 + sway,
      ly = -30 + Math.sin(a) * 6 - (i % 3) * 2
    ctx.fillStyle = i % 3 ? '#2e5a2a' : '#3e7a36'
    ctx.fillRect(Math.round(lx), Math.round(ly), 4, 3)
  }
  // the nuts of wisdom
  for (let i = 0; i < 4; i++) {
    const nx = -10 + i * 9 + sway,
      ny = -24 + (i % 2) * 3
    ctx.fillStyle = `rgba(255,220,120,${0.5 + 0.3 * Math.sin(frame / 10 + i)})`
    ctx.fillRect(Math.round(nx), Math.round(ny), 2, 2)
  }
  ctx.restore()
}

/** A hazelnut falling from its tree, glowing. */
export function drawFallingNut(ctx, x, y) {
  ctx.fillStyle = 'rgba(255,220,120,0.35)'
  ctx.fillRect(Math.round(x) - 2, Math.round(y) - 6, 4, 6)
  ctx.fillStyle = '#c8902a'
  ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3)
  ctx.fillStyle = '#ffe0a0'
  ctx.fillRect(Math.round(x), Math.round(y) - 1, 1, 1)
}

/** A raft: a broad hazel leaf afloat, its nut at the heart of it. `sink` (0..1) is how far it has gone under. */
export function drawRaft(ctx, r, frame) {
  const x = Math.round(r.x),
    y = Math.round(r.y),
    w = r.w
  ctx.save()
  ctx.globalAlpha *= 1 - r.sink * 0.6
  ctx.fillStyle = '#3e7a36'
  ctx.beginPath()
  ctx.ellipse(x + w / 2, y + 2, w / 2, 3.5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#5a9a4a'
  ctx.fillRect(x + 3, y, w - 6, 1)
  ctx.fillStyle = '#2a5a26'
  ctx.fillRect(x + 4, y + 2, w - 8, 1) // the midrib
  ctx.fillStyle = '#c8902a'
  ctx.fillRect(x + w / 2 - 2, y - 2, 4, 3)
  ctx.fillStyle = `rgba(255,230,150,${0.5 + 0.3 * Math.sin(frame / 8)})`
  ctx.fillRect(x + w / 2 - 1, y - 2, 1, 1)
  ctx.restore()
  // the water closing over it as it sinks, and rings around it
  ctx.fillStyle = `rgba(170,240,230,${0.3 + r.sink * 0.4})`
  const ring = ((frame + r.x) % 40) / 40
  ctx.fillRect(Math.round(x - ring * 4), y + 4, Math.round(w + ring * 8), 1)
}

/** A stone head in the rock with its mouth open, breathing steam (warn 0..1 first, then the jet). */
export function drawSteamHead(ctx, x, y, warn, jet, len, frame) {
  // the head
  ctx.fillStyle = '#4a524c'
  ctx.fillRect(x - 7, y - 2, 14, 10)
  ctx.fillStyle = '#5e6860'
  ctx.fillRect(x - 7, y - 2, 14, 1)
  ctx.fillStyle = '#1a201c'
  ctx.fillRect(x - 4, y + 1, 2, 2) // eyes
  ctx.fillRect(x + 2, y + 1, 2, 2)
  ctx.fillStyle = jet > 0 || warn > 0 ? '#ff9a5a' : '#2a302c'
  ctx.fillRect(x - 2, y + 5, 4, 3) // the mouth, glowing when it breathes
  // a ring of carved spirals on its brow
  ctx.fillStyle = '#3a423c'
  ctx.fillRect(x - 5, y, 1, 1)
  ctx.fillRect(x + 4, y, 1, 1)
  if (warn > 0) {
    for (let i = 0; i < 4; i++) {
      const u = ((frame + i * 9) % 30) / 30
      ctx.fillStyle = `rgba(230,236,240,${0.4 * warn * (1 - u)})`
      ctx.fillRect(Math.round(x - 2 + Math.sin(u * 6 + i) * 2), Math.round(y + 8 + u * 12), 2, 2)
    }
  }
  if (jet > 0) {
    const top = y + 8
    const g = ctx.createLinearGradient(x - 8, 0, x + 8, 0)
    g.addColorStop(0, 'rgba(230,236,240,0)')
    g.addColorStop(0.5, `rgba(240,244,248,${0.75 * jet})`)
    g.addColorStop(1, 'rgba(230,236,240,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - 8, top, 16, len)
    for (let i = 0; i < 8; i++) {
      const u = ((frame * 2 + i * 11) % 40) / 40
      ctx.fillStyle = `rgba(255,255,255,${0.6 * jet * (1 - u * 0.5)})`
      ctx.fillRect(Math.round(x - 4 + ((i * 3) % 8)), Math.round(top + u * len), 2, 3)
    }
    // where it strikes, it billows
    for (let i = 0; i < 5; i++) {
      const u = ((frame + i * 7) % 24) / 24
      ctx.fillStyle = `rgba(230,236,240,${0.5 * jet * (1 - u)})`
      ctx.fillRect(Math.round(x + (i - 2) * u * 8), Math.round(top + len - 4 - u * 6), 3, 3)
    }
  }
}

/** The Salmon of Knowledge: silver, speckled with one spot for every nut of wisdom it has eaten. */
export function drawSalmon(ctx, x, y, angle, frame, glow = 1) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.rotate(angle)
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 16)
  g.addColorStop(0, `rgba(200,255,240,${0.35 * glow})`)
  g.addColorStop(1, 'rgba(200,255,240,0)')
  ctx.fillStyle = g
  ctx.fillRect(-16, -16, 32, 32)
  ctx.fillStyle = '#b8c8d0'
  ctx.beginPath()
  ctx.ellipse(0, 0, 8, 3.5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#e8f0f4'
  ctx.fillRect(-6, 0, 12, 2)
  ctx.fillStyle = '#7a8a94'
  ctx.fillRect(-6, -3, 11, 1)
  // the tail, flicking
  const flick = Math.sin(frame * 0.6) * 2
  ctx.fillStyle = '#9aaab4'
  ctx.beginPath()
  ctx.moveTo(-7, 0)
  ctx.lineTo(-12, -4 + flick)
  ctx.lineTo(-12, 4 + flick)
  ctx.closePath()
  ctx.fill()
  // the spots of wisdom
  ctx.fillStyle = '#c8902a'
  for (const [sx, sy] of [
    [-3, -2],
    [0, -1],
    [3, -2],
    [-1, 1],
    [2, 1],
  ])
    ctx.fillRect(sx, sy, 1, 1)
  ctx.fillStyle = '#1a1a1a'
  ctx.fillRect(5, -1, 1, 1)
  ctx.restore()
}

/** The salmon circling in the pool before it rises: only a shadow and a glint. */
export function drawSalmonShadow(ctx, x, y, frame) {
  ctx.fillStyle = 'rgba(200,240,230,0.25)'
  ctx.fillRect(Math.round(x) - 7, Math.round(y), 14, 2)
  if (frame % 60 < 6) {
    ctx.fillStyle = 'rgba(255,255,255,0.8)'
    ctx.fillRect(Math.round(x) + 2, Math.round(y) - 1, 1, 1)
  }
}

/** The Well of Segais: a basin of clear glowing water in the rock, spilling over its lip in a fall to the pool. */
export function drawWell(ctx, w, frame) {
  const g = ctx.createRadialGradient(w.x, w.y, 0, w.x, w.y, 60)
  g.addColorStop(0, 'rgba(150,240,220,0.35)')
  g.addColorStop(1, 'rgba(150,240,220,0)')
  ctx.fillStyle = g
  ctx.fillRect(w.x - 60, w.y - 60, 120, 120)
  ctx.fillStyle = 'rgba(90,190,180,0.85)'
  ctx.fillRect(w.x - w.half, w.y, w.half * 2, 6)
  ctx.fillStyle = 'rgba(200,255,245,0.8)'
  for (let i = 0; i < 6; i++)
    ctx.fillRect(Math.round(w.x - w.half + ((i * 13 + frame / 3) % (w.half * 2))), w.y + 1, 4, 1)
  // the falls, from the lip down to the pool
  if (w.fallX !== null) {
    const top = w.y + 2,
      bot = w.fallBottom
    const fg = ctx.createLinearGradient(w.fallX - 4, 0, w.fallX + 4, 0)
    fg.addColorStop(0, 'rgba(150,230,220,0.2)')
    fg.addColorStop(0.5, 'rgba(210,250,245,0.7)')
    fg.addColorStop(1, 'rgba(150,230,220,0.2)')
    ctx.fillStyle = fg
    ctx.fillRect(w.fallX - 4, top, 8, bot - top)
    for (let i = 0; i < 6; i++) {
      const u = ((frame * 3 + i * 23) % (bot - top)) / (bot - top)
      ctx.fillStyle = 'rgba(255,255,255,0.7)'
      ctx.fillRect(w.fallX - 3 + (i % 3) * 2, Math.round(top + u * (bot - top)), 1, 4)
    }
    for (let i = 0; i < 6; i++) {
      const u = ((frame + i * 9) % 20) / 20
      ctx.fillStyle = `rgba(230,250,250,${0.7 * (1 - u)})`
      ctx.fillRect(Math.round(w.fallX + (i - 3) * u * 4), Math.round(bot - 2 - Math.sin(u * Math.PI) * 6), 1, 1)
    }
  }
}

/** A golden hazelnut of wisdom, hung on a twig. */
export function drawGoldNut(ctx, x, y, frame) {
  const g = ctx.createRadialGradient(x, y - 6, 0, x, y - 6, 12)
  g.addColorStop(0, `rgba(255,220,120,${0.45 + 0.15 * Math.sin(frame / 10)})`)
  g.addColorStop(1, 'rgba(255,220,120,0)')
  ctx.fillStyle = g
  ctx.fillRect(x - 12, y - 18, 24, 24)
  const bob = Math.round(Math.sin(frame / 20 + x) * 1.5)
  ctx.fillStyle = '#5a3a1a'
  ctx.fillRect(x, y - 12 + bob, 1, 3)
  ctx.fillStyle = '#d8a030'
  ctx.beginPath()
  ctx.ellipse(x, y - 6 + bob, 3, 4, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#ffe8a0'
  ctx.fillRect(x - 1, y - 8 + bob, 1, 2)
  ctx.fillStyle = '#7a5a20'
  ctx.fillRect(x - 3, y - 10 + bob, 6, 2) // its cup
}

/** Finnegas the poet: an old man in a grey cloak with a long white beard; `hold` raises the salmon. */
export function drawFinnegas(ctx, x, base, dir, hold, frame) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(base))
  ctx.scale(dir, 1)
  ctx.fillStyle = '#3a3a3e'
  ctx.fillRect(-3, -8, 2, 8)
  ctx.fillRect(1, -8, 2, 8)
  ctx.fillStyle = '#6a6a72'
  ctx.beginPath()
  ctx.moveTo(-6, -26)
  ctx.lineTo(5, -26)
  ctx.lineTo(7, -7)
  ctx.lineTo(-7, -7)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#d8b898'
  ctx.fillRect(-2, -32, 5, 6)
  ctx.fillStyle = '#e8e8e8'
  ctx.fillRect(-3, -34, 6, 2)
  ctx.fillRect(-2, -28, 5, 8) // the white beard
  ctx.fillStyle = '#000'
  ctx.fillRect(2, -31, 1, 1)
  // his rod, or the salmon held up in both hands
  if (hold > 0) {
    ctx.fillStyle = '#d8b898'
    ctx.fillRect(3, -30 - hold * 4, 3, 6)
    drawSalmon(ctx, 8, -36 - hold * 6, -0.3, frame, 1)
  } else {
    ctx.strokeStyle = '#7a5a3a'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(4, -18)
    ctx.lineTo(24, -36)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(220,220,220,0.5)'
    ctx.beginPath()
    ctx.moveTo(24, -36)
    ctx.lineTo(26, 0)
    ctx.stroke()
  }
  ctx.restore()
}

/** The boy Fionn (still called Demne): fair-haired, crouched at the fire; `thumb` brings his thumb to his mouth. */
export function drawFionn(ctx, x, base, dir, thumb, frame) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(base))
  ctx.scale(dir, 1)
  ctx.fillStyle = '#3a2a1a'
  ctx.fillRect(-4, -6, 8, 6) // crouched legs
  ctx.fillStyle = '#4a6a3a'
  ctx.fillRect(-4, -16, 8, 10)
  ctx.fillStyle = '#e0b898'
  ctx.fillRect(-2, -22, 5, 6)
  ctx.fillStyle = '#f0e0a0' // his hair, so fair they named him Fionn
  ctx.fillRect(-3, -24, 6, 3)
  ctx.fillRect(-3, -22, 2, 3)
  ctx.fillStyle = '#000'
  ctx.fillRect(2, -20, 1, 1)
  ctx.fillStyle = '#e0b898'
  if (thumb > 0) ctx.fillRect(3, -18 - Math.round(thumb * 2), 2, 4)
  else ctx.fillRect(4, -12, 6, 2) // his hand on the spit
  ctx.restore()
}

/** The cooking fire and the spit with the salmon on it; `blister` (0..1) rises on its skin. */
export function drawCookingFire(ctx, x, base, blister, frame) {
  for (let i = 0; i < 7; i++) {
    const h = 6 + Math.abs(Math.sin(frame / 4 + i)) * 7
    ctx.fillStyle = i % 2 ? '#ff8a30' : '#ffd060'
    ctx.fillRect(x - 7 + i * 2, base - h, 2, h)
  }
  ctx.fillStyle = '#3a2a1a'
  ctx.fillRect(x - 9, base - 2, 18, 2)
  ctx.fillRect(x - 10, base - 22, 1, 20)
  ctx.fillRect(x + 9, base - 22, 1, 20)
  ctx.fillRect(x - 12, base - 20, 24, 1) // the spit
  drawSalmon(ctx, x, base - 20, 0, frame, 0.6)
  if (blister > 0) {
    ctx.fillStyle = '#f0e8d8'
    ctx.beginPath()
    ctx.arc(x + 2, base - 23, 1 + blister * 2, Math.PI, 0)
    ctx.fill()
  }
  for (let i = 0; i < 3; i++) {
    const u = ((frame + i * 15) % 45) / 45
    ctx.fillStyle = `rgba(180,180,180,${0.4 * (1 - u)})`
    ctx.fillRect(Math.round(x - 2 + Math.sin(u * 5 + i) * 3), Math.round(base - 26 - u * 30), 3, 3)
  }
}

export function drawFionnOgham(ctx, x, yBottom, k) {
  drawOgham(ctx, x, yBottom, 'FIONN', k, '180,250,230')
}
