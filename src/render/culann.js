// The Forge of Culann: the smith's great hall glowing with molten iron, the wrought-iron gates that open when the
// bellows heat them, the crucibles and their slag, the anvils swinging on their chains, the Hound of Culann, the
// ingots, Culann at his anvil, and in the ending Sétanta with his hurley and ball, and the whelp

import { TILE, VIEW_H, VIEW_W } from '../config.js'
import { drawOgham } from './tara.js'
import { backdrops, hashString, seeded } from './util.js'

/** The smithy: a vaulted stone hall, chains hanging in the dark, and the great hearth glowing at its heart. */
export function drawCulannBackdrop(ctx, zone) {
  const key = zone.id + '|culann'
  let cv = backdrops.get(key)
  if (!cv) {
    cv = document.createElement('canvas')
    cv.width = VIEW_W
    cv.height = VIEW_H
    const g = cv.getContext('2d')
    const rand = seeded(hashString(key))
    const wall = g.createLinearGradient(0, 0, 0, VIEW_H)
    wall.addColorStop(0, '#0e0806')
    wall.addColorStop(0.6, '#1e100a')
    wall.addColorStop(1, '#2a140a')
    g.fillStyle = wall
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    // courses of rough stone
    for (let y = 8; y < VIEW_H; y += 14) {
      let x = -((rand() * 30) | 0)
      while (x < VIEW_W) {
        const w = 20 + ((rand() * 26) | 0)
        const s = 26 + ((rand() * 12) | 0)
        g.fillStyle = `rgb(${s + 6},${s - 4},${s - 10})`
        g.fillRect(x + 1, y + 1, w - 2, 12)
        x += w
      }
    }
    // great roof beams
    for (const bx of [64, 192, 320, 448]) {
      g.fillStyle = '#1a0e08'
      g.fillRect(bx - 5, 0, 10, VIEW_H)
      g.fillStyle = 'rgba(200,100,50,0.12)'
      g.fillRect(bx - 5, 0, 1, VIEW_H)
    }
    // tools on the walls: tongs, hammers, horseshoes
    g.fillStyle = 'rgba(10,6,4,0.8)'
    for (let i = 0; i < 10; i++) {
      const x = 20 + rand() * 470,
        y = 40 + rand() * 120
      if (i % 3 === 0) {
        g.fillRect(x, y, 2, 16)
        g.fillRect(x - 3, y, 8, 4)
      } else if (i % 3 === 1) {
        g.fillRect(x, y, 1, 14)
        g.fillRect(x + 3, y, 1, 14)
        g.fillRect(x, y + 12, 4, 1)
      } else {
        g.beginPath()
        g.arc(x, y, 4, Math.PI * 0.1, Math.PI * 0.9, true)
        g.lineWidth = 2
        g.strokeStyle = 'rgba(10,6,4,0.8)'
        g.stroke()
      }
    }
    // the hearth's glow from below, and the heat-haze over it
    const glow = g.createRadialGradient(256, 330, 10, 256, 300, 300)
    glow.addColorStop(0, 'rgba(255,140,40,0.55)')
    glow.addColorStop(0.4, 'rgba(200,80,20,0.2)')
    glow.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = glow
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    const edge = g.createRadialGradient(256, 200, 150, 256, 200, 380)
    edge.addColorStop(0, 'rgba(0,0,0,0)')
    edge.addColorStop(1, 'rgba(0,0,0,0.6)')
    g.fillStyle = edge
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    backdrops.set(key, cv)
  }
  ctx.drawImage(cv, 0, 0)
  // embers rising from the hearth
  const f = performance.now() / 16.7
  for (let i = 0; i < 18; i++) {
    const u = ((f * 0.6 + i * 41) % 200) / 200
    const x = 256 + Math.sin(i * 2.3 + u * 6) * (30 + i * 9)
    ctx.fillStyle = `rgba(255,${150 + (i % 4) * 25},60,${0.8 * (1 - u)})`
    ctx.fillRect(Math.round(x), Math.round(VIEW_H - u * 300), 1, 1)
  }
}

/**
 * A wrought-iron gate in play. heat (0..1) is how hot its bellows have made it: as it heats it glows and slides up
 * into its slot in the stone; `warn` makes it flicker as it cools.
 */
export function drawIronGateTile(ctx, c, r, group, open, glow, warn, frame) {
  const x = c * TILE,
    y = r * TILE
  const lift = Math.round(open * TILE)
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, TILE, TILE)
  ctx.clip()
  const gy = y - lift
  const hot = glow * (warn ? 0.6 + 0.4 * Math.sin(frame / 3) : 1)
  const bar = hot > 0.05 ? `rgb(${90 + 165 * hot},${60 + 60 * hot},${66 - 30 * hot})` : '#3a3c42'
  const lit = hot > 0.05 ? `rgb(255,${140 + 100 * hot},${80 + 80 * hot})` : '#5a5e66'
  for (let bx = 1; bx < TILE; bx += 4) {
    ctx.fillStyle = bar
    ctx.fillRect(x + bx, gy, 2, TILE)
    ctx.fillStyle = lit
    ctx.fillRect(x + bx, gy, 1, TILE)
  }
  ctx.fillStyle = hot > 0.05 ? `rgb(${70 + 150 * hot},${40 + 40 * hot},30)` : '#2a2c30'
  ctx.fillRect(x, gy + 2, TILE, 2)
  ctx.fillRect(x, gy + 12, TILE, 2)
  // the group's mark on the gate
  ctx.fillStyle = group ? '#d080d0' : '#80b0e0'
  ctx.fillRect(x + 7, gy + 7, 2, 2)
  ctx.restore()
  if (hot > 0.05) {
    const g = ctx.createRadialGradient(x + 8, y + 8, 0, x + 8, y + 8, 14)
    g.addColorStop(0, `rgba(255,120,40,${0.3 * hot})`)
    g.addColorStop(1, 'rgba(255,120,40,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - 6, y - 6, 28, 28)
  }
}

/** A great leather bellows on the floor: `squash` (0..1) is how far it is pressed down; its gates' mark on its side. */
export function drawBellows(ctx, x, base, group, squash, heat, frame) {
  const h = 14 - squash * 7
  // the nozzle into the forge's fire-pipe
  ctx.fillStyle = '#4a3a2a'
  ctx.fillRect(x + 12, base - 6, 8, 3)
  ctx.fillStyle = heat > 0 ? '#ff9040' : '#2a2018'
  ctx.fillRect(x + 19, base - 6, 2, 3)
  // the boards and the leather between them
  ctx.fillStyle = '#5a3a20'
  ctx.fillRect(x - 14, base - 3, 28, 3)
  ctx.fillStyle = '#7a4a28'
  ctx.beginPath()
  ctx.moveTo(x - 13, base - 3)
  ctx.lineTo(x + 12, base - 4)
  ctx.lineTo(x + 12, base - 3 - h)
  ctx.lineTo(x - 13, base - 3 - h * 0.6)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#4a2a14'
  for (let i = 1; i < 4; i++) ctx.fillRect(x - 12, base - 3 - (h * i) / 4, 24, 1)
  ctx.fillStyle = '#6a4424'
  ctx.fillRect(x - 15, base - 5 - h, 30, 3)
  ctx.fillStyle = '#9a6a3a'
  ctx.fillRect(x - 15, base - 5 - h, 30, 1)
  // a handle
  ctx.fillStyle = '#3a2414'
  ctx.fillRect(x - 18, base - 6 - h, 4, 2)
  // the mark of the gates it heats
  ctx.fillStyle = group ? '#d080d0' : '#80b0e0'
  ctx.fillRect(x - 2, base - 3 - h * 0.6, 4, 2)
  // a gust of sparks as it is pumped
  if (squash > 0.3) {
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = `rgba(255,${160 + i * 15},60,${squash})`
      ctx.fillRect(Math.round(x + 22 + i * 3 + Math.sin(frame + i) * 2), Math.round(base - 6 - i * 2 * squash), 1, 1)
    }
  }
}

/** A crucible of molten iron hanging from a hook, tipping as it pours (tip 0..1). */
export function drawCrucible(ctx, x, y, tip, frame) {
  ctx.fillStyle = '#2a2420'
  ctx.fillRect(x, y, 1, 4) // the hook's chain
  ctx.save()
  ctx.translate(x, y + 9)
  ctx.rotate(tip * 0.5)
  ctx.fillStyle = '#4a4440'
  ctx.beginPath()
  ctx.moveTo(-6, -5)
  ctx.lineTo(6, -5)
  ctx.lineTo(4, 5)
  ctx.lineTo(-4, 5)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#6a625a'
  ctx.fillRect(-6, -5, 12, 1)
  ctx.fillStyle = `rgb(255,${140 + Math.round(40 * Math.sin(frame / 6))},40)`
  ctx.fillRect(-5, -4, 10, 1)
  ctx.restore()
  const g = ctx.createRadialGradient(x, y + 6, 0, x, y + 6, 12)
  g.addColorStop(0, `rgba(255,140,40,${0.25 + tip * 0.4})`)
  g.addColorStop(1, 'rgba(255,140,40,0)')
  ctx.fillStyle = g
  ctx.fillRect(x - 12, y - 6, 24, 24)
  // a drip gathering at its lip
  if (tip > 0.2) {
    ctx.fillStyle = '#ffb040'
    ctx.fillRect(x + 4, y + 13, 2, Math.round(tip * 4))
  }
}

/** A falling gobbet of slag, or (splash 0..1) its spatter where it struck. */
export function drawSlag(ctx, x, y, splash) {
  if (splash > 0) {
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI * (0.1 + (i / 6) * 0.8)
      const d = 3 + splash * 10
      ctx.fillStyle = `rgba(255,${120 + i * 15},40,${1 - splash})`
      ctx.fillRect(Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d * 0.8 + splash * splash * 6), 2, 2)
    }
    ctx.fillStyle = `rgba(255,100,30,${0.8 * (1 - splash)})`
    ctx.fillRect(Math.round(x) - 5, Math.round(y) - 1, 10, 2)
    return
  }
  ctx.fillStyle = '#ff8a30'
  ctx.fillRect(Math.round(x) - 2, Math.round(y), 4, 5)
  ctx.fillStyle = '#ffe080'
  ctx.fillRect(Math.round(x) - 1, Math.round(y) + 1, 2, 2)
  ctx.fillStyle = 'rgba(255,140,40,0.5)'
  ctx.fillRect(Math.round(x) - 1, Math.round(y) - 6, 2, 6)
}

/** An anvil on a chain, swinging from its pivot; its flat top is where she stands. */
export function drawSwingAnvil(ctx, px, py, x, y, frame) {
  // the chain, link by link
  const n = Math.max(2, Math.round(Math.hypot(x - px, y - py) / 5))
  for (let i = 0; i <= n; i++) {
    const u = i / n
    ctx.fillStyle = i % 2 ? '#4a4c52' : '#6a6e76'
    ctx.fillRect(Math.round(px + (x - px) * u) - 1, Math.round(py + (y - py) * u) - 1, 3, 3)
  }
  ctx.fillStyle = '#2a2c30'
  ctx.fillRect(Math.round(px) - 3, Math.round(py) - 2, 6, 3) // the pivot
  const ax = Math.round(x),
    ay = Math.round(y)
  // the anvil: a flat face with a horn, a waist and a foot
  ctx.fillStyle = '#3e4046'
  ctx.fillRect(ax - 12, ay, 24, 4)
  ctx.beginPath()
  ctx.moveTo(ax + 12, ay)
  ctx.lineTo(ax + 18, ay + 1)
  ctx.lineTo(ax + 12, ay + 4)
  ctx.fill()
  ctx.fillRect(ax - 6, ay + 4, 12, 4)
  ctx.fillRect(ax - 10, ay + 8, 20, 3)
  ctx.fillStyle = '#8a8e96'
  ctx.fillRect(ax - 12, ay, 24, 1)
  ctx.fillStyle = 'rgba(255,150,80,0.6)'
  ctx.fillRect(ax - 11, ay + 1, 10, 1)
}

/**
 * The Hound of Culann: a huge, shadowy wolfhound. pose: 'wait' (crouched, growling), 'run' (stretched in its lunge),
 * 'skid', 'dead' (lying still, in the ending). dir faces left or right.
 */
export function drawHound(ctx, x, y, dir, pose, gait, frame) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.scale(dir * 1.35, 1.35) // a huge beast, as big as a calf
  const body = '#18100e',
    mid = '#2a1e1a',
    rim = 'rgba(255,120,50,0.55)'
  if (pose === 'dead') {
    ctx.fillStyle = body
    ctx.beginPath()
    ctx.ellipse(0, -5, 18, 5, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillRect(14, -8, 8, 5)
    ctx.fillRect(-22, -4, 6, 2)
    ctx.fillStyle = rim
    ctx.fillRect(-16, -10, 30, 1)
    ctx.restore()
    return
  }
  const crouch = pose === 'wait' ? 4 : 0
  const stretch = pose === 'run' ? 1 : 0
  const leg = pose === 'run' ? Math.sin(gait * 0.5) : pose === 'skid' ? 0.6 : 0
  // legs
  ctx.fillStyle = body
  ctx.fillRect(-12 - leg * 6, -9 + crouch / 2, 3, 9 - crouch / 2)
  ctx.fillRect(-8 + leg * 4, -9 + crouch / 2, 3, 9 - crouch / 2)
  ctx.fillRect(8 + leg * 6, -9 + crouch / 2, 3, 9 - crouch / 2)
  ctx.fillRect(12 - leg * 4, -9 + crouch / 2, 3, 9 - crouch / 2)
  // the body: deep chest, tucked waist, shaggy back
  ctx.beginPath()
  ctx.moveTo(-16 - stretch * 2, -16 + crouch)
  ctx.quadraticCurveTo(-4, -22 + crouch, 10 + stretch * 2, -20 + crouch)
  ctx.lineTo(15 + stretch * 2, -10 + crouch)
  ctx.quadraticCurveTo(0, -9 + crouch, -14, -11 + crouch)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = mid
  for (let i = 0; i < 6; i++) ctx.fillRect(-12 + i * 4, -21 + crouch + (i % 2), 2, 2)
  // the head, low and forward, ears back
  ctx.fillStyle = body
  ctx.save()
  ctx.translate(14 + stretch * 3, -18 + crouch + (pose === 'wait' ? 3 : 0))
  ctx.fillRect(0, -3, 7, 6)
  ctx.fillRect(6, -1, 6, 4) // the muzzle
  ctx.fillRect(-1, -6, 3, 3) // an ear
  // eyes like coals, and teeth bared
  ctx.fillStyle = '#ff6a20'
  ctx.fillRect(5, -2, 2, 1)
  ctx.fillStyle = '#e8dcc8'
  if (pose !== 'skid') {
    ctx.fillRect(8, 2, 1, 1)
    ctx.fillRect(10, 2, 1, 1)
  }
  ctx.restore()
  // the tail streaming out behind
  ctx.fillStyle = body
  ctx.save()
  ctx.translate(-16, -15 + crouch)
  ctx.rotate(pose === 'run' ? -0.2 : 0.5)
  ctx.fillRect(-10, -1, 10, 2)
  ctx.restore()
  // forge light along its back
  ctx.fillStyle = rim
  ctx.fillRect(-12, -21 + crouch, 20, 1)
  // the broken ends of the three chains that held it, dragging from its collar
  ctx.fillStyle = '#4a4c52'
  for (let i = 0; i < 3; i++) ctx.fillRect(10 - i * 3, -12 + crouch + i, 2, 2)
  ctx.restore()
  // in its lunge the dust and sparks fly up behind it
  if (pose === 'run' || pose === 'skid') {
    for (let i = 0; i < 4; i++) {
      const u = ((frame + i * 7) % 16) / 16
      ctx.fillStyle = `rgba(200,120,60,${0.6 * (1 - u)})`
      ctx.fillRect(Math.round(x - dir * (24 + u * 12)), Math.round(y - 2 - u * 6 + i), 1, 1)
    }
  }
}

/** An iron ingot, cooling on its rack: dark, with a dull red heart. */
export function drawIronIngot(ctx, x, y, frame, carried = false) {
  if (!carried) {
    const g = ctx.createRadialGradient(x, y - 3, 0, x, y - 3, 14)
    g.addColorStop(0, `rgba(255,110,40,${0.45 + 0.15 * Math.sin(frame / 12)})`)
    g.addColorStop(1, 'rgba(255,90,30,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - 14, y - 17, 28, 28)
    // a wisp of heat rising off it
    const u = (frame % 40) / 40
    ctx.fillStyle = `rgba(255,200,150,${0.3 * (1 - u)})`
    ctx.fillRect(x - 1 + Math.round(Math.sin(u * 6) * 2), Math.round(y - 6 - u * 10), 1, 2)
  }
  ctx.fillStyle = '#3a3a40'
  ctx.beginPath()
  ctx.moveTo(x - 6, y)
  ctx.lineTo(x + 6, y)
  ctx.lineTo(x + 4, y - 4)
  ctx.lineTo(x - 4, y - 4)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#6a6c74'
  ctx.fillRect(x - 4, y - 4, 8, 1)
  ctx.fillStyle = `rgba(200,70,30,${0.6 + 0.2 * Math.sin(frame / 10)})`
  ctx.fillRect(x - 2, y - 2, 4, 1)
}

/** Culann's great anvil on its oak block, with his hammer leaning on it. `glow` lights the iron on it. */
export function drawGreatAnvil(ctx, x, base, delivered, frame, glow = 0) {
  ctx.fillStyle = '#4a2e1a'
  ctx.fillRect(x - 12, base - 10, 24, 10) // the oak block
  ctx.fillStyle = '#6a4224'
  ctx.fillRect(x - 12, base - 10, 24, 1)
  ctx.fillStyle = '#34363c'
  ctx.fillRect(x - 10, base - 14, 20, 4)
  ctx.fillRect(x - 6, base - 18, 12, 4)
  ctx.fillRect(x - 16, base - 22, 30, 5)
  ctx.beginPath()
  ctx.moveTo(x + 14, base - 22)
  ctx.lineTo(x + 24, base - 20)
  ctx.lineTo(x + 14, base - 17)
  ctx.fill()
  ctx.fillStyle = '#8a8e96'
  ctx.fillRect(x - 16, base - 22, 30, 1)
  // the ingots delivered, laid on its face
  for (let i = 0; i < delivered; i++) drawIronIngot(ctx, x - 9 + i * 9, base - 22, frame, true)
  // the hammer
  ctx.fillStyle = '#5a3a20'
  ctx.fillRect(x - 20, base - 24, 2, 24)
  ctx.fillStyle = '#3a3c42'
  ctx.fillRect(x - 23, base - 27, 8, 4)
  if (glow > 0) {
    const g = ctx.createRadialGradient(x, base - 24, 0, x, base - 24, 30)
    g.addColorStop(0, `rgba(255,170,60,${glow})`)
    g.addColorStop(1, 'rgba(255,170,60,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - 30, base - 54, 60, 60)
  }
}

/** Culann the smith: broad, bearded, leather-aproned, his hammer raised (swing 0..1) or down. */
export function drawCulann(ctx, x, base, dir, swing, frame, kneel = 0) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(base))
  ctx.scale(dir, 1)
  const skin = '#c8906a',
    apron = '#5a3a22',
    tunic = '#3a4a3a'
  const k = Math.round(kneel * 8)
  // legs
  ctx.fillStyle = '#2a2018'
  if (kneel > 0) {
    ctx.fillRect(-5, -5, 10, 5)
  } else {
    ctx.fillRect(-5, -12, 4, 12)
    ctx.fillRect(1, -12, 4, 12)
  }
  ctx.translate(0, k)
  // body and apron
  ctx.fillStyle = tunic
  ctx.fillRect(-7, -30, 14, 18)
  ctx.fillStyle = apron
  ctx.fillRect(-6, -24, 12, 14)
  // head, beard, hair
  ctx.fillStyle = skin
  ctx.fillRect(-3, -37, 7, 7)
  ctx.fillStyle = '#8a4a2a'
  ctx.fillRect(-3, -33, 7, 5)
  ctx.fillRect(-4, -39, 8, 3)
  ctx.fillStyle = '#1a1a1a'
  ctx.fillRect(2, -35, 1, 1)
  if (kneel > 0) {
    // bowed over his dead hound, his hand on it
    ctx.fillStyle = skin
    ctx.fillRect(6, -18, 6, 3)
  } else {
    // the arm and hammer, rising and falling
    ctx.save()
    ctx.translate(5, -27)
    ctx.rotate(-1.6 * swing + 0.6)
    ctx.fillStyle = skin
    ctx.fillRect(0, -2, 9, 4)
    ctx.fillStyle = '#5a3a20'
    ctx.fillRect(8, -1, 7, 2)
    ctx.fillStyle = '#3a3c42'
    ctx.fillRect(14, -4, 4, 8)
    ctx.restore()
  }
  ctx.restore()
}

/** Sétanta, a boy of seven with his hurley and ball, sometimes hitting the ball ahead of him (hit 0..1). */
export function drawSetanta(ctx, x, base, dir, gait, hit, frame) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(base))
  ctx.scale(dir, 1)
  const step = Math.sin(gait * 0.3)
  ctx.fillStyle = '#2a2a20'
  ctx.fillRect(-3 + Math.round(step * 2), -8, 2, 8)
  ctx.fillRect(1 - Math.round(step * 2), -8, 2, 8)
  ctx.fillStyle = '#8a2a20' // a red tunic
  ctx.fillRect(-4, -18, 8, 11)
  ctx.fillStyle = '#e0b090'
  ctx.fillRect(-2, -24, 5, 6)
  ctx.fillStyle = '#c8a040' // fair hair
  ctx.fillRect(-3, -26, 6, 3)
  ctx.fillRect(-4, -24, 2, 4)
  ctx.fillStyle = '#1a1a1a'
  ctx.fillRect(2, -22, 1, 1)
  // the hurley in both hands, swinging
  ctx.save()
  ctx.translate(2, -14)
  ctx.rotate(hit > 0 ? 1.2 - hit * 2.4 : 0.9)
  ctx.fillStyle = '#c8a070'
  ctx.fillRect(0, -1, 11, 2)
  ctx.fillRect(9, -1, 4, 4) // the bas
  ctx.restore()
  ctx.restore()
}

/** The sliotar, his leather ball. */
export function drawBall(ctx, x, y) {
  ctx.fillStyle = '#d8c8a0'
  ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, 4, 4)
  ctx.fillStyle = '#8a6a40'
  ctx.fillRect(Math.round(x) - 2, Math.round(y), 4, 1)
}

/** The whelp of the hound's breed, in its new iron collar. */
export function drawWhelp(ctx, x, base, dir, frame) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(base))
  ctx.scale(dir, 1)
  const wag = Math.sin(frame / 4) > 0 ? 1 : 0
  ctx.fillStyle = '#3a2a24'
  ctx.fillRect(-6, -7, 12, 4)
  ctx.fillRect(-6, -3, 2, 3)
  ctx.fillRect(3, -3, 2, 3)
  ctx.fillRect(5, -10, 5, 5)
  ctx.fillRect(9, -8, 3, 2)
  ctx.fillRect(5, -12, 2, 2)
  ctx.fillRect(-9, -8 - wag, 3, 1)
  ctx.fillStyle = '#9a9ea6' // the collar
  ctx.fillRect(5, -6, 3, 1)
  ctx.fillStyle = '#ffa040'
  ctx.fillRect(6, -6, 1, 1)
  ctx.fillStyle = '#ff6a20'
  ctx.fillRect(8, -9, 1, 1)
  ctx.restore()
}

export function drawCuchulainnOgham(ctx, x, yBottom, k) {
  drawOgham(ctx, x, yBottom, 'CUCHULAINN', k, '255,190,120')
}
