// The Haunted Mere: the moor at night over the mere, frost-hung trees leaning over the water, fire burning on the
// flood, the nicors, Grendel's mother, her firelit hall with Grendel lying in it, the giant sword, and Beowulf

import { TILE, VIEW_H, VIEW_W } from '../config.js'
import { backdrops, hashString, seeded } from './util.js'

/** A moor at night: cold stars, a low moon behind cloud, wolf-slopes and windy headlands, as the poem has it. */
export function drawMereBackdrop(ctx, zone) {
  const key = zone.id + '|mere'
  let cv = backdrops.get(key)
  if (!cv) {
    cv = document.createElement('canvas')
    cv.width = VIEW_W
    cv.height = VIEW_H
    const g = cv.getContext('2d')
    const rand = seeded(hashString(key))
    const sky = g.createLinearGradient(0, 0, 0, VIEW_H)
    sky.addColorStop(0, '#05070a')
    sky.addColorStop(0.35, '#0e141a')
    sky.addColorStop(1, '#06080a')
    g.fillStyle = sky
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    for (let i = 0; i < 80; i++) {
      g.fillStyle = `rgba(200,215,235,${0.2 + rand() * 0.5})`
      g.fillRect(rand() * VIEW_W, rand() * 90, 1, 1)
    }
    // the moon behind torn cloud
    g.fillStyle = 'rgba(220,226,230,0.8)'
    g.beginPath()
    g.arc(420, 34, 9, 0, Math.PI * 2)
    g.fill()
    for (let i = 0; i < 12; i++) {
      g.fillStyle = 'rgba(20,26,32,0.8)'
      g.beginPath()
      g.ellipse(360 + rand() * 140, 26 + rand() * 24, 20 + rand() * 30, 4 + rand() * 4, 0, 0, Math.PI * 2)
      g.fill()
    }
    // the far shore: windy headlands
    g.fillStyle = '#10161a'
    g.beginPath()
    g.moveTo(0, 118)
    for (let x = 0; x <= VIEW_W; x += 8) g.lineTo(x, 96 + Math.sin(x / 50) * 10 + Math.sin(x / 13) * 3)
    g.lineTo(VIEW_W, 130)
    g.lineTo(0, 130)
    g.fill()
    // the deep, a long way down
    const deep = g.createLinearGradient(0, 110, 0, VIEW_H)
    deep.addColorStop(0, '#141a16')
    deep.addColorStop(1, '#040605')
    g.fillStyle = deep
    g.fillRect(0, 112, VIEW_W, VIEW_H - 112)
    backdrops.set(key, cv)
  }
  ctx.drawImage(cv, 0, 0)
}

/** A frost-hung tree leaning over the water, as in the poem. */
export function drawFrostTree(ctx, x, base, lean, frame) {
  ctx.strokeStyle = '#1e1a16'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(x, base)
  ctx.quadraticCurveTo(x + lean * 10, base - 30, x + lean * 26, base - 50)
  ctx.stroke()
  ctx.lineWidth = 1.5
  for (let i = 0; i < 6; i++) {
    const t = 0.35 + i * 0.11
    const bx = x + lean * 26 * t,
      by = base - 50 * t
    const s = i % 2 ? 1 : -1
    ctx.beginPath()
    ctx.moveTo(bx, by)
    ctx.lineTo(bx + s * 10 + lean * 6, by - 8 + Math.sin(frame / 40 + i) * 1)
    ctx.stroke()
    // rime on the twigs
    ctx.fillStyle = 'rgba(210,225,235,0.7)'
    ctx.fillRect(Math.round(bx + s * 10 + lean * 6), Math.round(by - 9), 2, 1)
  }
  // icicles hanging toward the water
  ctx.fillStyle = 'rgba(200,220,235,0.6)'
  for (let i = 0; i < 4; i++)
    ctx.fillRect(Math.round(x + lean * (14 + i * 4)), Math.round(base - 34 + i * 4), 1, 3 + (i % 2))
}

/** The water of the mere drawn over everything in it, so what swims there is seen through it. */
export function drawMereWaterOver(ctx, cells, frame) {
  for (const c of cells) {
    // darker the deeper it goes
    const d = Math.min(1, (c.r * TILE - 96) / 200)
    ctx.fillStyle = `rgba(${12 - d * 6},${40 - d * 16},${38 - d * 14},${0.5 + d * 0.15})`
    ctx.fillRect(c.c * TILE, c.r * TILE, TILE, TILE)
  }
  // slow bands of light moving through the water
  ctx.fillStyle = 'rgba(120,170,160,0.06)'
  for (const c of cells) {
    const k = Math.sin(c.c * 0.7 + c.r * 1.3 + frame / 50)
    if (k > 0.7) ctx.fillRect(c.c * TILE, c.r * TILE + ((frame / 4 + c.c * 3) % TILE), TILE, 1)
  }
  // the surface heaves a little, and is stained with blood
  for (const c of cells) {
    if (!c.top) continue
    const y = c.r * TILE + Math.sin(frame / 20 + c.c) * 1
    ctx.fillStyle = 'rgba(120,50,36,0.5)'
    ctx.fillRect(c.c * TILE, Math.round(y), TILE, 2)
    ctx.fillStyle = 'rgba(190,170,150,0.5)'
    ctx.fillRect(c.c * TILE + ((frame / 3 + c.c * 5) % 12), Math.round(y), 3, 1)
  }
}

/** A pocket of air trapped under the rocks: a pale shimmer, and bubbles gathering against the stone. */
export function drawAirPocket(ctx, cells, frame) {
  for (const p of cells) {
    const x = p.c * TILE,
      y = p.r * TILE
    ctx.fillStyle = `rgba(150,190,200,${0.24 + 0.06 * Math.sin(frame / 25 + p.c)})`
    ctx.fillRect(x, y, TILE, TILE)
    ctx.fillStyle = 'rgba(220,240,240,0.5)'
    ctx.fillRect(x + ((p.c * 7 + Math.floor(frame / 20)) % 12), y + 1, 2, 1)
    const t = ((frame + p.c * 17) % 60) / 60
    ctx.fillStyle = `rgba(220,240,240,${0.6 * (1 - t)})`
    ctx.fillRect(x + 4 + ((p.c * 5) % 8), y + TILE - t * 12, 2, 2)
  }
}

/** Bubbles rising from Sally while she holds her breath. */
export function drawBubbles(ctx, x, y, frame, k) {
  for (let i = 0; i < 3; i++) {
    const t = ((frame + i * 13) % 40) / 40
    ctx.fillStyle = `rgba(200,230,230,${0.6 * (1 - t) * k})`
    ctx.fillRect(Math.round(x + Math.sin(t * 6 + i) * 2), Math.round(y - t * 18), 2, 2)
  }
}

/** Fire burning on the flood, as the poem tells it: a ragged flame riding the surface. */
export function drawMereFire(ctx, x, y, frame) {
  const g = ctx.createRadialGradient(x, y - 4, 1, x, y - 4, 20)
  g.addColorStop(0, 'rgba(255,150,60,0.35)')
  g.addColorStop(1, 'rgba(255,150,60,0)')
  ctx.fillStyle = g
  ctx.fillRect(x - 20, y - 24, 40, 40)
  for (let i = 0; i < 7; i++) {
    const t = ((frame + i * 7) % 24) / 24
    const fx = x - 6 + i * 2 + Math.sin(frame / 4 + i) * 1.5
    ctx.fillStyle = `rgba(255,${120 + i * 15},${40 + i * 5},${0.95 * (1 - t)})`
    ctx.fillRect(Math.round(fx), Math.round(y - 2 - t * 14), 2, 3)
  }
  ctx.fillStyle = 'rgba(255,220,140,0.9)'
  ctx.fillRect(Math.round(x - 3), Math.round(y - 2), 6, 2)
}

/** A nicor, a water-monster of the mere: a long scaled body that ripples as it swims. */
export function drawNicor(ctx, x, y, dir, frame) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.scale(dir, 1)
  for (let i = 0; i < 8; i++) {
    const bx = -14 + i * 3.6,
      by = Math.sin(frame / 6 - i * 0.8) * 2
    ctx.fillStyle = i % 2 ? '#2e3a2a' : '#3a4834'
    ctx.fillRect(Math.round(bx), Math.round(by - 3 + (i === 7 ? -1 : 0)), 4, i === 7 ? 7 : 6)
    ctx.fillStyle = '#5a6a44'
    ctx.fillRect(Math.round(bx), Math.round(by - 3), 4, 1)
  }
  // head with teeth and a pale eye
  ctx.fillStyle = '#3a4834'
  ctx.fillRect(14, -4, 6, 6)
  ctx.fillStyle = '#d8d0b0'
  ctx.fillRect(18, 1, 1, 2)
  ctx.fillRect(16, 1, 1, 2)
  ctx.fillStyle = '#e0e06a'
  ctx.fillRect(16, -3, 2, 1)
  // fins
  ctx.fillStyle = '#26301e'
  ctx.fillRect(-4, -6 + Math.sin(frame / 6) * 1, 3, 3)
  ctx.fillRect(4, -6 + Math.sin(frame / 6 - 2) * 1, 3, 3)
  ctx.restore()
}

/**
 * Grendel's mother: hunched, grey and huge-handed, the "mighty mere-wife". `wind` 0..1 as she draws back her arm,
 * `swing` 0..1 as she rakes it forward.
 */
export function drawMereWife(ctx, x, feet, dir, frame, wind = 0, swing = 0, walk = true) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(feet))
  ctx.scale(dir, 1)
  const step = walk ? Math.sin(frame / 7) : 0
  // legs
  ctx.fillStyle = '#3a4038'
  ctx.fillRect(-6 + step * 2, -12, 4, 12)
  ctx.fillRect(2 - step * 2, -12, 4, 12)
  // body, hunched
  ctx.fillStyle = '#48504a'
  ctx.beginPath()
  ctx.moveTo(-8, -12)
  ctx.lineTo(8, -12)
  ctx.lineTo(10, -30)
  ctx.lineTo(2, -38)
  ctx.lineTo(-8, -32)
  ctx.closePath()
  ctx.fill()
  // hair, lank and dark
  ctx.fillStyle = '#1e201c'
  ctx.fillRect(-2, -42, 10, 6)
  ctx.fillRect(-4, -38, 3, 10)
  // head
  ctx.fillStyle = '#5a625a'
  ctx.fillRect(4, -42, 7, 7)
  ctx.fillStyle = '#e0d070'
  ctx.fillRect(9, -40, 1, 1)
  ctx.fillStyle = '#1a1a16'
  ctx.fillRect(8, -36, 3, 1)
  // the arm: drawn back, then raking forward with its claws
  const a = -0.9 * wind + 1.6 * swing
  ctx.save()
  ctx.translate(6, -30)
  ctx.rotate(a)
  ctx.fillStyle = '#48504a'
  ctx.fillRect(0, -2, 18, 4)
  ctx.fillStyle = '#c8c0a0'
  for (let i = 0; i < 3; i++) ctx.fillRect(18, -2 + i * 2, 4, 1)
  ctx.restore()
  // the other arm hanging
  ctx.fillStyle = '#404840'
  ctx.fillRect(-9, -28, 3, 14)
  ctx.restore()
  if (swing > 0) {
    ctx.strokeStyle = `rgba(230,230,210,${0.5 * swing})`
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(x + dir * 6, feet - 30, 26, dir > 0 ? -0.6 : Math.PI - 0.8, dir > 0 ? 0.8 : Math.PI + 0.6)
    ctx.stroke()
  }
}

/** Grendel lying dead in his mother's hall, his arm torn from the shoulder at Heorot. */
export function drawGrendelDead(ctx, x, feet) {
  ctx.fillStyle = '#2a2e28'
  ctx.beginPath()
  ctx.ellipse(x, feet - 6, 26, 7, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#3a4038'
  ctx.fillRect(Math.round(x + 18), Math.round(feet - 12), 10, 8)
  ctx.fillStyle = '#1a1c18'
  ctx.fillRect(Math.round(x - 30), Math.round(feet - 4), 14, 3)
  ctx.fillStyle = '#4a1a14'
  ctx.fillRect(Math.round(x - 14), Math.round(feet - 10), 4, 3) // where the arm was
}

/** The hall's fire, whose light lets Beowulf see her, "a fire-light, a brightly shining blaze". */
export function drawHallFire(ctx, x, base, frame) {
  const g = ctx.createRadialGradient(x, base - 6, 2, x, base - 6, 70)
  g.addColorStop(0, 'rgba(255,150,70,0.3)')
  g.addColorStop(1, 'rgba(255,150,70,0)')
  ctx.fillStyle = g
  ctx.fillRect(x - 70, base - 76, 140, 90)
  ctx.fillStyle = '#2a2420'
  ctx.fillRect(x - 10, base - 3, 20, 3)
  for (let i = 0; i < 9; i++) {
    const t = ((frame + i * 5) % 22) / 22
    ctx.fillStyle = `rgba(255,${110 + i * 14},${30 + i * 4},${0.9 * (1 - t)})`
    ctx.fillRect(Math.round(x - 8 + i * 2 + Math.sin(frame / 4 + i)), Math.round(base - 4 - t * 16), 2, 3)
  }
}

/** The giant-made sword on the wall among the war-gear: a blade too great for any other man to bear. */
export function drawGiantSword(ctx, x, y, frame, melt = 0) {
  // hilt of gold, carved
  ctx.fillStyle = '#c8a040'
  ctx.fillRect(Math.round(x - 1), Math.round(y - 10), 3, 8)
  ctx.fillStyle = '#e8c860'
  ctx.fillRect(Math.round(x - 5), Math.round(y - 2), 11, 2)
  ctx.fillRect(Math.round(x - 1), Math.round(y - 12), 3, 2)
  // the blade, melting away like ice when the time comes
  const len = Math.round(30 * (1 - melt))
  if (len > 0) {
    ctx.fillStyle = '#b8c0c8'
    ctx.fillRect(Math.round(x - 1), Math.round(y), 3, len)
    ctx.fillStyle = '#e0e8f0'
    ctx.fillRect(Math.round(x), Math.round(y), 1, len)
    if (melt > 0)
      for (let i = 0; i < 3; i++) {
        const t = ((frame + i * 9) % 26) / 26
        ctx.fillStyle = `rgba(200,210,220,${0.8 * (1 - t)})`
        ctx.fillRect(Math.round(x), Math.round(y + len + t * 14), 1, 2)
      }
  }
  if (!melt) {
    ctx.fillStyle = `rgba(255,230,160,${0.15 + 0.1 * Math.sin(frame / 12)})`
    ctx.fillRect(Math.round(x - 4), Math.round(y - 14), 9, 46)
  }
}

/** Beowulf in his mail-coat and boar-crested helm, with Hrunting, or with the giant sword's hilt. */
export function drawBeowulf(ctx, x, feet, dir, frame, pose = 'stand', melt = 0) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(feet))
  ctx.scale(dir, 1)
  const swim = pose === 'swim'
  if (swim) ctx.rotate(-0.4)
  ctx.fillStyle = '#3a3026'
  ctx.fillRect(-4, -10, 3, 10)
  ctx.fillRect(1, -10, 3, 10)
  ctx.fillStyle = '#7a7e84' // mail
  ctx.fillRect(-5, -24, 10, 15)
  ctx.fillStyle = '#9a9ea4'
  for (let i = 0; i < 4; i++) ctx.fillRect(-5, -23 + i * 4, 10, 1)
  ctx.fillStyle = '#d8b898'
  ctx.fillRect(-3, -30, 6, 6) // face
  ctx.fillStyle = '#c0a060'
  ctx.fillRect(-4, -30, 2, 7) // beard
  ctx.fillStyle = '#8a8e94' // helm
  ctx.fillRect(-4, -33, 8, 4)
  ctx.fillStyle = '#c8a040' // the boar crest
  ctx.fillRect(-2, -36, 5, 3)
  ctx.fillStyle = '#7a7e84'
  ctx.fillRect(4, -22, 6, 3) // arm
  if (pose === 'hrunting') {
    ctx.fillStyle = '#9aa0a8'
    ctx.fillRect(9, -30, 2, 18)
  } else if (pose === 'giantsword') {
    ctx.fillStyle = '#c8a040'
    ctx.fillRect(8, -24, 3, 4)
    ctx.fillRect(6, -25, 7, 1)
    // the blade, melting away like ice in her blood
    const len = Math.round(30 * (1 - melt))
    ctx.fillStyle = '#c8d0d8'
    ctx.fillRect(9, -25 - len, 2, len)
    if (melt > 0 && len > 0)
      for (let i = 0; i < 3; i++) {
        const t = ((frame + i * 9) % 24) / 24
        ctx.fillStyle = `rgba(210,220,230,${0.8 * (1 - t)})`
        ctx.fillRect(10, -25 - len + t * (len + 20), 1, 2)
      }
  } else if (pose === 'hilt' || swim) {
    ctx.fillStyle = '#e8c860'
    ctx.fillRect(9, -24, 3, 7)
  }
  ctx.restore()
}
