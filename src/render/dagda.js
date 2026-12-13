// The Great Hall of the Dagda: the megalithic hall under the hill, its falls of golden light, the strain-stones that hold
// only while their strain sounds, the bronze sentinels, the broth grates, the harp Uaithne, the three standing stones of
// Boand's sons, the sanctum and the Cauldron of plenty, and the Dagda himself

import { TILE, VIEW_H, VIEW_W } from '../config.js'
import { strainMark } from '../tiles.js'
import { drawLiaFail, drawOgham, drawSpear, drawSword } from './tara.js'
import { backdrops, hashString, seeded } from './util.js'

export const STRAIN_RGB = ['150,180,230', '240,200,90', '180,140,230']

/** The hall under the hill: walls of grey kerbstones pecked with spirals, a corbelled vault, a warm glow at the heart. */
export function drawDagdaBackdrop(ctx, zone) {
  const key = zone.id + '|dagda'
  let cv = backdrops.get(key)
  if (!cv) {
    cv = document.createElement('canvas')
    cv.width = VIEW_W
    cv.height = VIEW_H
    const g = cv.getContext('2d')
    const rand = seeded(hashString(key))
    const wall = g.createLinearGradient(0, 0, 0, VIEW_H)
    wall.addColorStop(0, '#0c0e14')
    wall.addColorStop(0.5, '#141822')
    wall.addColorStop(1, '#0e1016')
    g.fillStyle = wall
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    // courses of great stones, laid without mortar
    let y = 16
    while (y < VIEW_H) {
      const hgt = 22 + ((rand() * 16) | 0)
      let x = -((rand() * 40) | 0)
      while (x < VIEW_W) {
        const w = 30 + ((rand() * 40) | 0)
        const shade = 22 + ((rand() * 10) | 0)
        g.fillStyle = `rgb(${shade},${shade + 3},${shade + 10})`
        g.beginPath()
        g.moveTo(x + 3, y + 2)
        g.quadraticCurveTo(x + w / 2, y - 1, x + w - 2, y + 3)
        g.lineTo(x + w - 1, y + hgt - 3)
        g.quadraticCurveTo(x + w / 2, y + hgt, x + 2, y + hgt - 2)
        g.closePath()
        g.fill()
        // some stones carry the old carvings: spirals, lozenges, cup-marks
        const v = rand()
        g.strokeStyle = `rgba(70,76,92,0.55)`
        g.lineWidth = 1
        if (v < 0.22) {
          const cx = x + w / 2,
            cy = y + hgt / 2
          g.beginPath()
          for (let a = 0; a < Math.PI * 5; a += 0.2) {
            const r = 1 + a * 0.9
            g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.9)
          }
          g.stroke()
        } else if (v < 0.36) {
          const cx = x + w / 2,
            cy = y + hgt / 2
          for (let k = 0; k < 3; k++) {
            g.beginPath()
            g.moveTo(cx - 10 + k * 7, cy)
            g.lineTo(cx - 6 + k * 7, cy - 5)
            g.lineTo(cx - 2 + k * 7, cy)
            g.lineTo(cx - 6 + k * 7, cy + 5)
            g.closePath()
            g.stroke()
          }
        } else if (v < 0.46) {
          g.fillStyle = 'rgba(8,10,14,0.6)'
          for (let k = 0; k < 3; k++)
            g.fillRect(x + 6 + ((rand() * (w - 12)) | 0), y + 5 + ((rand() * (hgt - 10)) | 0), 2, 2)
        }
        x += w
      }
      y += hgt
    }
    // the corbelled vault rising over the sanctum, stone stepped in over stone
    for (let k = 0; k < 7; k++) {
      const w = 170 - k * 22
      g.fillStyle = `rgba(${40 + k * 3},${44 + k * 3},${54 + k * 3},0.85)`
      g.fillRect(256 - w / 2, 16 + k * 6, w, 5)
      g.fillStyle = 'rgba(0,0,0,0.5)'
      g.fillRect(256 - w / 2, 21 + k * 6, w, 1)
    }
    // the warm heart of the hall: the Cauldron's glow on the stones
    const heart = g.createRadialGradient(256, 70, 10, 256, 140, 260)
    heart.addColorStop(0, 'rgba(255,190,90,0.28)')
    heart.addColorStop(0.5, 'rgba(200,130,50,0.08)')
    heart.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = heart
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    // and the shadows at the edges of the hall
    const edge = g.createRadialGradient(256, 170, 160, 256, 170, 360)
    edge.addColorStop(0, 'rgba(0,0,0,0)')
    edge.addColorStop(1, 'rgba(0,0,0,0.55)')
    g.fillStyle = edge
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    backdrops.set(key, cv)
  }
  ctx.drawImage(cv, 0, 0)
}

/**
 * A strain-stone in play. `k` is how solid it is (0 a ghost, 1 stone); `coming` makes a ghost shimmer while the harp
 * is being struck for its strain.
 */
export function drawStrainTile(ctx, c, r, kind, k, coming, frame) {
  const x = c * TILE,
    y = r * TILE
  const rgb = STRAIN_RGB[kind]
  if (k > 0.02) {
    ctx.save()
    ctx.globalAlpha *= k
    const base = ['#46506a', '#7a6430', '#4e3e6a'][kind]
    const lite = ['#7a8aaa', '#d8b458', '#8a74b0'][kind]
    const dark = ['#2a3044', '#4a3a16', '#2c2240'][kind]
    ctx.fillStyle = base
    ctx.fillRect(x, y, TILE, TILE)
    ctx.fillStyle = lite
    ctx.fillRect(x, y, TILE, 2)
    ctx.fillRect(x, y, 1, TILE)
    ctx.fillStyle = dark
    ctx.fillRect(x, y + TILE - 1, TILE, 1)
    ctx.fillRect(x + TILE - 1, y, 1, TILE)
    strainMark(ctx, kind, x + 8, y + 9, dark)
    // the strain humming in the stone
    const p = 0.35 + 0.25 * Math.sin(frame / 8 + c)
    ctx.fillStyle = `rgba(${rgb},${p})`
    ctx.fillRect(x + 1, y + 2, TILE - 2, 1)
    ctx.restore()
  }
  if (k < 0.98) {
    const a = (1 - k) * (coming ? 0.5 + 0.4 * Math.sin(frame * 0.9) : 0.28)
    ctx.fillStyle = `rgba(${rgb},${a * 0.35})`
    ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2)
    ctx.fillStyle = `rgba(${rgb},${a})`
    ctx.fillRect(x, y, TILE, 1)
    for (let i = 0; i < TILE; i += 3) {
      ctx.fillRect(x, y + i, 1, 1)
      ctx.fillRect(x + TILE - 1, y + i, 1, 1)
      ctx.fillRect(x + i, y + TILE - 1, 1, 1)
    }
    ctx.save()
    ctx.globalAlpha *= Math.min(1, a * 1.6)
    strainMark(ctx, kind, x + 8, y + 9, `rgb(${rgb})`)
    ctx.restore()
  }
}

/** A door-slab of the sanctum: closed, or (k → 1) sinking into the dais and fading. */
export function drawSealTile(ctx, c, r, k, frame) {
  if (k >= 1) return
  const x = c * TILE,
    y = r * TILE + Math.round(k * k * 40)
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, 0, TILE, 5 * TILE) // the slab sinks into the dais and is gone
  ctx.clip()
  ctx.globalAlpha *= 1 - k
  ctx.fillStyle = '#4a4a58'
  ctx.fillRect(x, y, TILE, TILE)
  ctx.fillStyle = '#56566a'
  ctx.fillRect(x + 2, y + 1, 3, 2)
  ctx.fillRect(x + 9, y + 10, 4, 2)
  ctx.fillStyle = '#2a2a34'
  ctx.fillRect(x, y, 1, TILE)
  ctx.fillRect(x + TILE - 1, y, 1, TILE)
  ctx.fillStyle = '#a07a3a'
  ctx.fillRect(x, y + 7, TILE, 2)
  ctx.fillStyle = '#d0a858'
  ctx.fillRect(x, y + 7, TILE, 1)
  // the triple spiral on the door, glowing faintly as the stones answer
  ctx.fillStyle = k > 0 ? `rgba(255,220,140,${0.8 * (1 - k)})` : '#2a2a34'
  ctx.fillRect(x + 7, y + 2, 2, 2)
  ctx.fillRect(x + 5, y + 11, 2, 2)
  ctx.fillRect(x + 10, y + 11, 2, 2)
  ctx.restore()
}

/** A fall of golden light, pouring from its spout down to the floor. */
export function drawLightFall(ctx, lf, frame) {
  const x0 = lf.x0,
    w = lf.x1 - lf.x0,
    top = lf.top,
    bot = lf.bottom
  const g = ctx.createLinearGradient(x0, 0, x0 + w, 0)
  g.addColorStop(0, 'rgba(255,210,110,0)')
  g.addColorStop(0.25, 'rgba(255,214,120,0.22)')
  g.addColorStop(0.5, 'rgba(255,236,170,0.34)')
  g.addColorStop(0.75, 'rgba(255,214,120,0.22)')
  g.addColorStop(1, 'rgba(255,210,110,0)')
  ctx.fillStyle = g
  ctx.fillRect(x0 - 3, top, w + 6, bot - top)
  // bright threads of light running down
  for (let i = 0; i < 3 + w / 8; i++) {
    const sx = x0 + 2 + ((i * 5.3) % (w - 3))
    const len = 18 + ((i * 13) % 20)
    const sp = 1.6 + (i % 3) * 0.5
    const y = top + ((frame * sp + i * 47) % (bot - top + len)) - len
    const yy = Math.max(top, y),
      ye = Math.min(bot, y + len)
    if (ye > yy) {
      ctx.fillStyle = `rgba(255,246,200,${0.4 + 0.2 * Math.sin(i)})`
      ctx.fillRect(Math.round(sx), Math.round(yy), 1, Math.round(ye - yy))
    }
  }
  // motes drifting down inside it
  ctx.fillStyle = 'rgba(255,250,220,0.8)'
  for (let i = 0; i < 6; i++) {
    const y = top + ((frame * 0.7 + i * 53) % (bot - top))
    ctx.fillRect(Math.round(x0 + ((i * 7 + frame / 9) % w)), Math.round(y), 1, 1)
  }
  // where it strikes the floor, a pool of light and a spray
  const pool = ctx.createRadialGradient(x0 + w / 2, bot, 0, x0 + w / 2, bot, 18 + w / 2)
  pool.addColorStop(0, 'rgba(255,230,150,0.5)')
  pool.addColorStop(1, 'rgba(255,200,100,0)')
  ctx.fillStyle = pool
  ctx.fillRect(x0 - 20, bot - 20, w + 40, 22)
  for (let i = 0; i < 5; i++) {
    const u = ((frame + i * 13) % 30) / 30
    ctx.fillStyle = `rgba(255,240,190,${0.7 * (1 - u)})`
    ctx.fillRect(Math.round(x0 + w / 2 + (i - 2) * 3 * u * 2), Math.round(bot - 2 - Math.sin(u * Math.PI) * 7), 1, 1)
  }
  // the spout it pours from: a carved mouth in the roof (the cauldron's fall pours from under the dais)
  if (lf.spout) {
    const cx = x0 + w / 2
    ctx.fillStyle = '#3c4250'
    ctx.fillRect(cx - 7, top - 2, 14, 6)
    ctx.fillStyle = '#5a6070'
    ctx.fillRect(cx - 7, top - 2, 14, 1)
    ctx.fillStyle = '#ffe8a8'
    ctx.fillRect(cx - 3, top + 3, 6, 2)
  }
}

/** A grate's broth: bubbles and steam as it comes to the boil (`warn`), then a column boiling up `height` px. */
export function drawBroth(ctx, run, frame) {
  const x0 = run.c0 * TILE,
    x1 = (run.c1 + 1) * TILE,
    y = run.r * TILE
  // the broth always simmers below the bars
  ctx.fillStyle = `rgba(255,170,60,${0.12 + 0.06 * Math.sin(frame / 10 + run.c0)})`
  ctx.fillRect(x0 + 1, y + 2, x1 - x0 - 2, 4)
  if (run.warn > 0) {
    for (let i = 0; i < (x1 - x0) / 4; i++) {
      const u = ((frame * 1.3 + i * 17) % 24) / 24
      const bx = x0 + 2 + ((i * 7) % (x1 - x0 - 4))
      ctx.fillStyle = `rgba(220,150,70,${(1 - u) * run.warn})`
      ctx.fillRect(Math.round(bx), Math.round(y - u * 10 * run.warn), 2, 2)
      ctx.fillStyle = `rgba(230,220,200,${0.25 * (1 - u) * run.warn})`
      ctx.fillRect(Math.round(bx + Math.sin(u * 6 + i) * 2), Math.round(y - 8 - u * 22), 2, 3)
    }
  }
  const hgt = run.height
  if (hgt > 0) {
    const top = y - hgt
    const w = x1 - x0
    // a churning jet of broth: wide and dark at the grate, frothing gold at its crest
    for (let yy = Math.floor(top); yy < y; yy += 2) {
      const v = (yy - top) / hgt // 0 at the crest, 1 at the grate
      const half = (w / 2 - 1) * (0.82 + 0.18 * v) + Math.sin(frame / 2.5 + yy / 3) * 1.2
      const cx = x0 + w / 2 + Math.sin(frame / 4 + yy / 7) * 1.2
      const r = Math.round(255 - v * 120),
        gg = Math.round(200 - v * 120),
        b = Math.round(110 - v * 80)
      ctx.fillStyle = `rgba(${r},${gg},${b},${0.75 + 0.2 * v})`
      ctx.fillRect(Math.round(cx - half), yy, Math.round(half * 2), 2)
    }
    // its boiling crest
    for (let i = 0; i < 5; i++) {
      const bx = x0 + 3 + ((i * 7 + frame) % (w - 6))
      ctx.fillStyle = 'rgba(255,240,200,0.9)'
      ctx.fillRect(Math.round(bx), Math.round(top + Math.sin(frame / 3 + i) * 2), 2, 2)
    }
    // flung drops
    for (let i = 0; i < 6; i++) {
      const u = ((frame + i * 9) % 26) / 26
      ctx.fillStyle = `rgba(230,150,60,${1 - u})`
      ctx.fillRect(
        Math.round(x0 + w / 2 + (i % 2 ? 1 : -1) * (2 + u * (6 + i))),
        Math.round(top + 2 - Math.sin(u * Math.PI) * 12 + u * 6),
        1,
        2,
      )
    }
    // steam
    for (let i = 0; i < 4; i++) {
      const u = ((frame * 0.6 + i * 20) % 50) / 50
      ctx.fillStyle = `rgba(240,230,220,${0.25 * (1 - u)})`
      ctx.fillRect(Math.round(x0 + 3 + ((i * 9) % (w - 6)) + Math.sin(u * 5) * 3), Math.round(top - 6 - u * 26), 3, 3)
    }
  }
}

/**
 * A bronze sentinel of the hall: a tall warrior of riveted bronze with a crested helm and a spiral-bossed shield.
 * mode: 'none' | 'sorrow' (head bowed, weeping) | 'joy' (head thrown back, shaking with laughter) | 'sleep' (slumped).
 */
export function drawSentinel(ctx, x, y, dir, mode, gait, sleepK, frame) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  if (dir < 0) ctx.scale(-1, 1)
  const bronze = '#a8782e',
    lite = '#e0b060',
    dark = '#5a3a12',
    deep = '#3a2408'
  const step = Math.sin(gait * 0.35)
  const laugh = mode === 'joy' ? Math.abs(Math.sin(frame * 0.5)) * 2 : 0
  const slump = sleepK * 3
  const bow = mode === 'sorrow' ? 3 : 0
  // legs
  ctx.fillStyle = dark
  const l1 = Math.round(step * 3 * (1 - sleepK)),
    l2 = -l1
  ctx.fillRect(-4 + l1, -9, 3, 9)
  ctx.fillRect(1 + l2, -9, 3, 9)
  ctx.fillStyle = bronze
  ctx.fillRect(-4 + l1, -9, 1, 8)
  ctx.fillRect(1 + l2, -9, 1, 8)
  ctx.fillStyle = deep
  ctx.fillRect(-5 + l1, -1, 4, 1)
  ctx.fillRect(1 + l2, -1, 4, 1)
  ctx.translate(0, Math.round(slump - laugh))
  // the body: a bronze cuirass with rows of rivets and a short kilt of plates
  ctx.fillStyle = dark
  ctx.fillRect(-5, -12, 10, 4)
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? bronze : dark
    ctx.fillRect(-5 + i * 2, -12, 2, 4)
  }
  ctx.fillStyle = bronze
  ctx.fillRect(-5, -21, 10, 9)
  ctx.fillStyle = lite
  ctx.fillRect(-4, -21, 2, 8)
  ctx.fillStyle = deep
  for (let i = 0; i < 3; i++) ctx.fillRect(1 + (i % 2), -19 + i * 3, 1, 1)
  // the head: helm with a cheek-guard and a horsehair crest
  ctx.save()
  ctx.translate(1, -21)
  if (mode === 'sorrow') ctx.rotate(0.45)
  if (mode === 'joy') ctx.rotate(-0.4)
  if (sleepK > 0) ctx.rotate(0.6 * sleepK)
  ctx.fillStyle = bronze
  ctx.fillRect(-3, -7 + bow * 0, 7, 7)
  ctx.fillStyle = lite
  ctx.fillRect(-3, -7, 7, 1)
  ctx.fillStyle = deep
  ctx.fillRect(1, -4, 3, 3) // the face-slot
  // the eyes: amber when awake, dark when asleep
  ctx.fillStyle = sleepK > 0.5 ? '#2a1a08' : mode === 'joy' ? '#fff0a0' : '#ffb040'
  ctx.fillRect(2, -4, 1, 1)
  ctx.fillRect(3, -4, 1, 1)
  if (mode === 'joy') {
    ctx.fillStyle = '#1a0e04'
    ctx.fillRect(2, -2, 2, 1) // the laughing mouth
  }
  ctx.fillStyle = '#8a1e1a'
  ctx.fillRect(-4, -10, 5, 3) // the crest
  ctx.fillRect(-6, -9, 2, 4)
  ctx.restore()
  // the shield on the forward arm, bossed with a spiral
  const sy = -16 + (mode === 'sorrow' ? 2 : 0)
  ctx.fillStyle = dark
  ctx.beginPath()
  ctx.arc(5, sy, 5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = bronze
  ctx.beginPath()
  ctx.arc(5, sy, 4, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = lite
  ctx.fillRect(4, sy - 2, 2, 1)
  ctx.fillRect(6, sy - 1, 1, 2)
  ctx.fillRect(4, sy + 1, 2, 1)
  ctx.fillStyle = deep
  ctx.fillRect(5, sy, 1, 1)
  // the spear on the back arm (lowered in sleep)
  ctx.fillStyle = '#6a4a22'
  const sp = sleepK > 0.5 ? 1 : 0
  if (sp) ctx.fillRect(-10, -6, 14, 1)
  else ctx.fillRect(-6, -30, 1, 26)
  ctx.fillStyle = '#d8c8a0'
  if (sp) ctx.fillRect(4, -7, 3, 3)
  else ctx.fillRect(-7, -33, 3, 4)
  ctx.restore()
  // what the strain does to them
  if (mode === 'sorrow') {
    ctx.fillStyle = 'rgba(160,200,255,0.9)'
    for (let i = 0; i < 2; i++) {
      const u = ((frame + i * 23) % 40) / 40
      ctx.fillRect(Math.round(x + dir * 4), Math.round(y - 22 + u * 20), 1, 2)
    }
  } else if (mode === 'joy') {
    ctx.fillStyle = 'rgba(255,230,140,0.9)'
    for (let i = 0; i < 3; i++) {
      const u = ((frame * 1.5 + i * 13) % 30) / 30
      ctx.fillRect(Math.round(x + dir * (6 + u * 8) + (i - 1) * 3), Math.round(y - 30 - u * 10), 1, 1)
    }
  } else if (mode === 'sleep' && sleepK > 0.5) {
    ctx.fillStyle = 'rgba(200,180,255,0.85)'
    for (let i = 0; i < 2; i++) {
      const u = ((frame * 0.5 + i * 30) % 60) / 60
      const zx = Math.round(x + 4 + u * 8 + i * 2),
        zy = Math.round(y - 30 - u * 16)
      ctx.fillRect(zx, zy, 3, 1)
      ctx.fillRect(zx + 1, zy + 1, 1, 1)
      ctx.fillRect(zx, zy + 2, 3, 1)
    }
  }
}

/** Uaithne, the Dagda's harp: oak, with a curved fore-pillar and bright strings. `s` scales it. */
export function drawHarp(ctx, x, y, frame, s = 1, glow = 0) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.scale(s, s)
  if (glow > 0) {
    const g = ctx.createRadialGradient(0, -8, 0, 0, -8, 16)
    g.addColorStop(0, `rgba(255,220,140,${0.5 * glow})`)
    g.addColorStop(1, 'rgba(255,220,140,0)')
    ctx.fillStyle = g
    ctx.fillRect(-16, -24, 32, 32)
  }
  // the soundbox
  ctx.fillStyle = '#6a4220'
  ctx.beginPath()
  ctx.moveTo(-5, 0)
  ctx.lineTo(-3, -16)
  ctx.lineTo(-1, -16)
  ctx.lineTo(-2, 0)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#9a6a34'
  ctx.fillRect(-4, -14, 1, 12)
  // the neck, curving over
  ctx.strokeStyle = '#7a4e24'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(-2, -16)
  ctx.quadraticCurveTo(2, -19, 6, -15)
  ctx.stroke()
  // the fore-pillar
  ctx.beginPath()
  ctx.moveTo(6, -15)
  ctx.quadraticCurveTo(8, -7, -4, 0)
  ctx.stroke()
  // the strings
  ctx.strokeStyle = 'rgba(255,236,180,0.85)'
  ctx.lineWidth = 0.5
  for (let i = 0; i < 4; i++) {
    const v = glow > 0 ? Math.sin(frame * 1.3 + i) * 0.4 : 0
    ctx.beginPath()
    ctx.moveTo(-2 + i * 1.8, -16 + i * 0.4)
    ctx.lineTo(-3 + i * 1.6 + v, -1 - i * 2.2)
    ctx.stroke()
  }
  ctx.fillStyle = '#e0b060'
  ctx.fillRect(-3, -17, 2, 1)
  ctx.restore()
}

/** The harp hanging on its peg in the wall, before she takes it down. */
export function drawHarpOnWall(ctx, x, y, frame) {
  ctx.fillStyle = '#3a2a1a'
  ctx.fillRect(x - 1, y - 22, 3, 2)
  drawHarp(ctx, x, y - 2, frame, 1, 0.5 + 0.3 * Math.sin(frame / 20))
}

/**
 * A standing stone of one of the three sons of Boand's harper, for whom the strains were named: Goltraiges (sorrow),
 * Gentraiges (joy), Suantraiges (sleep). `awake` (0..1) fills its carved mark with its strain's light.
 */
export function drawStrainStone(ctx, x, base, strain, awake, frame, listening = 0) {
  const rgb = STRAIN_RGB[strain]
  if (awake > 0 || listening > 0) {
    const a = Math.max(awake * (0.5 + 0.15 * Math.sin(frame / 10)), listening * 0.3)
    const g = ctx.createRadialGradient(x, base - 16, 0, x, base - 16, 28)
    g.addColorStop(0, `rgba(${rgb},${a})`)
    g.addColorStop(1, `rgba(${rgb},0)`)
    ctx.fillStyle = g
    ctx.fillRect(x - 28, base - 44, 56, 48)
  }
  ctx.fillStyle = '#4a4e5a'
  ctx.beginPath()
  ctx.moveTo(x - 6, base)
  ctx.lineTo(x - 6, base - 24)
  ctx.quadraticCurveTo(x - 4, base - 31, x + 1, base - 31)
  ctx.quadraticCurveTo(x + 6, base - 29, x + 6, base - 22)
  ctx.lineTo(x + 6, base)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#6a6e7c'
  ctx.fillRect(x - 5, base - 26, 2, 25)
  ctx.fillStyle = '#30343e'
  ctx.fillRect(x + 4, base - 22, 2, 21)
  // its mark, cut deep, dark until its strain is played beside it
  strainMark(ctx, strain, x, base - 17, awake > 0 ? `rgba(${rgb},${0.4 + 0.6 * awake})` : '#262a32')
  // an ogham score down its edge
  ctx.fillStyle = awake > 0 ? `rgba(${rgb},${0.6 * awake})` : '#30343e'
  for (let i = 0; i < 3 + strain; i++) ctx.fillRect(x - 6, base - 8 - i * 2, 2, 1)
}

/**
 * The Cauldron of the Dagda, from Murias, that never ran empty: a great bronze cauldron on three legs over embers,
 * brimming. `fill` (0..1) is how far it overflows with golden light in the ending.
 */
export function drawCauldron(ctx, x, base, frame, fill = 0) {
  const w = 44
  // embers under it
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 3 ? '#c84a1a' : '#ffa040'
    ctx.fillRect(Math.round(x - 14 + i * 3.4), base - 3 + (i % 2), 2, 2)
  }
  const glow = ctx.createRadialGradient(x, base - 18, 0, x, base - 18, 44 + fill * 60)
  glow.addColorStop(0, `rgba(255,200,110,${0.3 + 0.5 * fill})`)
  glow.addColorStop(1, 'rgba(255,180,80,0)')
  ctx.fillStyle = glow
  ctx.fillRect(x - 110, base - 120, 220, 130)
  // three legs
  ctx.fillStyle = '#4a3010'
  ctx.fillRect(x - 15, base - 7, 3, 7)
  ctx.fillRect(x - 1, base - 6, 3, 6)
  ctx.fillRect(x + 12, base - 7, 3, 7)
  // the bowl
  ctx.fillStyle = '#7a5218'
  ctx.beginPath()
  ctx.moveTo(x - w / 2, base - 26)
  ctx.quadraticCurveTo(x - w / 2 - 2, base - 6, x, base - 5)
  ctx.quadraticCurveTo(x + w / 2 + 2, base - 6, x + w / 2, base - 26)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#a8782e'
  ctx.beginPath()
  ctx.moveTo(x - w / 2 + 3, base - 25)
  ctx.quadraticCurveTo(x - w / 2 + 1, base - 9, x - 6, base - 7)
  ctx.lineTo(x - 10, base - 12)
  ctx.quadraticCurveTo(x - w / 2 + 6, base - 14, x - w / 2 + 7, base - 25)
  ctx.closePath()
  ctx.fill()
  // a band of running spirals under the rim
  ctx.fillStyle = '#4a3010'
  ctx.fillRect(x - w / 2 + 1, base - 22, w - 2, 1)
  ctx.fillRect(x - w / 2 + 2, base - 17, w - 4, 1)
  ctx.fillStyle = '#e0b060'
  for (let i = 0; i < 7; i++) {
    const sx = x - w / 2 + 5 + i * 6
    ctx.fillRect(sx, base - 21, 2, 1)
    ctx.fillRect(sx + 2, base - 20, 1, 2)
    ctx.fillRect(sx, base - 18, 2, 1)
  }
  // ring handles
  ctx.strokeStyle = '#a8782e'
  ctx.lineWidth = 2
  for (const s of [-1, 1]) {
    ctx.beginPath()
    ctx.arc(x + s * (w / 2 + 2), base - 22, 3.5, 0, Math.PI * 2)
    ctx.stroke()
  }
  // the rim, and the broth that is always at the brim
  ctx.fillStyle = '#c8963c'
  ctx.fillRect(x - w / 2 - 1, base - 27, w + 2, 2)
  ctx.fillStyle = '#ffe8a8'
  ctx.fillRect(x - w / 2 - 1, base - 27, w + 2, 1)
  ctx.fillStyle = `rgb(${220 + fill * 35},${160 + fill * 70},${70 + fill * 100})`
  ctx.beginPath()
  ctx.ellipse(x, base - 28, w / 2 - 1, 3, 0, Math.PI, 0)
  ctx.fill()
  for (let i = 0; i < 4; i++) {
    const u = ((frame + i * 17) % 34) / 34
    ctx.fillStyle = `rgba(255,236,190,${0.8 * (1 - u)})`
    ctx.fillRect(Math.round(x - 14 + i * 9), Math.round(base - 29 - u * 2), 2, 1)
  }
  // steam, and in the ending a column of light
  for (let i = 0; i < 5; i++) {
    const u = ((frame * 0.5 + i * 19) % 60) / 60
    ctx.fillStyle = `rgba(250,240,225,${(0.2 + fill * 0.3) * (1 - u)})`
    ctx.fillRect(Math.round(x - 12 + i * 6 + Math.sin(u * 6 + i) * 4), Math.round(base - 32 - u * 30), 3, 3)
  }
  if (fill > 0) {
    const col = ctx.createLinearGradient(x - 20, 0, x + 20, 0)
    col.addColorStop(0, 'rgba(255,230,150,0)')
    col.addColorStop(0.5, `rgba(255,240,190,${0.55 * fill})`)
    col.addColorStop(1, 'rgba(255,230,150,0)')
    ctx.fillStyle = col
    ctx.fillRect(x - 20, 0, 40, base - 27)
    // and it brims over, running down its sides
    ctx.fillStyle = `rgba(255,214,120,${fill})`
    for (const s of [-1, 1]) {
      const len = Math.min(20, fill * 30)
      ctx.fillRect(Math.round(x + s * (w / 2 - 1)) - (s > 0 ? 1 : 0), base - 26, 2, Math.round(len))
    }
  }
}

/**
 * The Dagda, the Good God, Eochu Ollathair: a huge figure in a short tunic, his great club on his shoulder and his
 * harp at his side, seen as a shape of golden light. k (0..1) is how far he has appeared; s scales him from his feet.
 */
let dagdaCanvas = null
function dagdaShape() {
  if (dagdaCanvas) return dagdaCanvas
  const cv = document.createElement('canvas')
  cv.width = 140
  cv.height = 150
  const g = cv.getContext('2d')
  g.translate(70, 146) // his feet
  const body = '#ffd890',
    shade = '#e0a850',
    line = '#a86a20'
  g.fillStyle = body
  // legs and boots
  g.fillRect(-15, -38, 9, 34)
  g.fillRect(6, -38, 9, 34)
  g.fillStyle = shade
  g.fillRect(-17, -6, 12, 6)
  g.fillRect(5, -6, 12, 6)
  // the short tunic, too short for decency as the tale says, over a great round belly
  g.fillStyle = body
  g.beginPath()
  g.moveTo(-24, -40)
  g.lineTo(-22, -96)
  g.quadraticCurveTo(0, -104, 22, -96)
  g.lineTo(24, -40)
  g.quadraticCurveTo(0, -34, -24, -40)
  g.fill()
  g.beginPath()
  g.ellipse(0, -64, 25, 21, 0, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = shade
  g.fillRect(-24, -44, 48, 3) // the hem
  g.fillRect(-22, -70, 44, 3) // the belt
  g.fillStyle = line
  g.fillRect(-3, -71, 6, 5) // its buckle
  // the cloak from the shoulders
  g.fillStyle = shade
  g.beginPath()
  g.moveTo(-30, -98)
  g.lineTo(-34, -48)
  g.lineTo(-24, -52)
  g.lineTo(-22, -96)
  g.fill()
  // arms: the right raised to the club, the left down to the harp
  g.fillStyle = body
  g.save()
  g.translate(22, -94)
  g.rotate(-0.9)
  g.fillRect(-4, -26, 8, 28)
  g.restore()
  g.save()
  g.translate(-24, -94)
  g.rotate(0.35)
  g.fillRect(-4, 0, 8, 34)
  g.restore()
  // shoulders, the great head, the beard
  g.beginPath()
  g.ellipse(0, -98, 30, 8, 0, 0, Math.PI * 2)
  g.fill()
  g.beginPath()
  g.arc(0, -116, 12, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = shade
  g.beginPath()
  g.moveTo(-11, -114)
  g.quadraticCurveTo(-8, -92, 0, -88)
  g.quadraticCurveTo(8, -92, 11, -114)
  g.quadraticCurveTo(0, -106, -11, -114)
  g.fill()
  g.fillStyle = line
  for (let i = -6; i <= 6; i += 3) g.fillRect(i, -104 + Math.abs(i) * 0.4, 1, 8)
  g.fillRect(-6, -119, 3, 1) // brows
  g.fillRect(3, -119, 3, 1)
  g.fillStyle = '#fff8e0'
  g.fillRect(-5, -117, 2, 2) // eyes
  g.fillRect(4, -117, 2, 2)
  // hair
  g.fillStyle = shade
  g.beginPath()
  g.arc(0, -119, 12, Math.PI, 0)
  g.fill()
  // the club, so heavy it took eight men to carry it, resting on his right shoulder
  g.save()
  g.translate(30, -110)
  g.rotate(0.55)
  g.fillStyle = line
  g.fillRect(-3, -4, 6, 58)
  g.fillStyle = shade
  g.beginPath()
  g.ellipse(0, -14, 9, 17, 0, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = line
  for (let i = 0; i < 4; i++) g.fillRect(-6 + i * 3, -22 + (i % 2) * 6, 2, 2)
  g.restore()
  dagdaCanvas = cv
  return cv
}

export function drawDagda(ctx, x, base, k, frame, s = 1) {
  if (k <= 0) return
  const cv = dagdaShape()
  const sway = Math.sin(frame / 40) * 1.5
  ctx.save()
  // a halo of light about him
  const g = ctx.createRadialGradient(x, base - 70 * s, 0, x, base - 70 * s, 90 * s)
  g.addColorStop(0, `rgba(255,214,140,${0.35 * k})`)
  g.addColorStop(1, 'rgba(255,214,140,0)')
  ctx.fillStyle = g
  ctx.fillRect(x - 90 * s, base - 160 * s, 180 * s, 170 * s)
  ctx.globalAlpha *= k * (0.62 + 0.06 * Math.sin(frame / 15))
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(cv, Math.round(x + sway - 70 * s), Math.round(base - 146 * s), Math.round(140 * s), Math.round(150 * s))
  ctx.restore()
  // the harp at his left hand
  ctx.save()
  ctx.globalAlpha *= k * 0.9
  drawHarp(ctx, x + sway - 36 * s, base - 50 * s, frame, 1.3 * s, 0.9)
  ctx.restore()
}

/** The Four Treasures in a ring of light: Stone from Falias, Spear from Gorias, Sword from Findias, Cauldron from Murias. */
export function drawFourTreasures(ctx, cx, cy, shown, frame) {
  const pts = [
    [-172, 12],
    [-100, -12],
    [100, -12],
    [172, 12],
  ]
  for (let i = 0; i < 4; i++) {
    const k = Math.max(0, Math.min(1, shown - i))
    if (k <= 0) continue
    const [dx, dy] = pts[i]
    const x = cx + dx,
      y = cy + dy + Math.sin(frame / 20 + i) * 2
    ctx.save()
    ctx.globalAlpha *= k
    const g = ctx.createRadialGradient(x, y - 10, 0, x, y - 10, 22)
    g.addColorStop(0, 'rgba(255,236,180,0.6)')
    g.addColorStop(1, 'rgba(255,236,180,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - 22, y - 32, 44, 44)
    if (i === 0) {
      ctx.translate(x, y)
      ctx.scale(0.8, 0.8)
      drawLiaFail(ctx, 0, 0, frame)
    } else if (i === 1) {
      ctx.translate(x, y)
      ctx.scale(1.5, 1.5)
      drawSpear(ctx, 0, 0, frame, -0.3)
    } else if (i === 2) {
      ctx.translate(x, y)
      ctx.scale(1.5, 1.5)
      drawSword(ctx, 0, -2, frame, 0.3)
    } else {
      ctx.translate(x, y)
      ctx.scale(0.55, 0.55)
      drawCauldron(ctx, 0, 0, frame, 0.6)
    }
    ctx.restore()
  }
}

/** A strain rising from a stone to the cauldron: a thread of coloured light. */
export function drawStrainThread(ctx, x0, y0, x1, y1, strain, u, frame) {
  const rgb = STRAIN_RGB[strain]
  for (let i = 0; i < 18; i++) {
    const v = (i / 18) * u
    const x = x0 + (x1 - x0) * v,
      y = y0 + (y1 - y0) * v - Math.sin(v * Math.PI) * 40 + Math.sin(frame / 5 + i) * 1.5
    ctx.fillStyle = `rgba(${rgb},${0.3 + 0.6 * (i / 18)})`
    ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3)
  }
}

export function drawDagdaOgham(ctx, x, yBottom, k) {
  drawOgham(ctx, x, yBottom, 'DAGDA', k, '255,220,140')
}
