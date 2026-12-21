// Cantre'r Gwaelod: Gwyddno's sea-wall on the night of the storm, the tide climbing it, the waves, the sluice wheels,
// the bronze levers, falling masonry, the bell tower, the people fleeing, and the name of the land cut in stone

import { VIEW_H, VIEW_W } from '../config.js'
import { backdrops, hashString, seeded } from './util.js'

/** The skyline of the hills inland, where Gwyddno's people fled. */
export const hillY = (x) => 150 - x * 0.12 - Math.sin(x / 70) * 10 - Math.sin(x / 23) * 3

/** A storm night over Cardigan Bay: torn cloud, the lowland fields and towns behind the wall, the hills beyond. */
export function drawGwaelodBackdrop(ctx, zone) {
  const key = zone.id + '|gwaelod'
  let cv = backdrops.get(key)
  if (!cv) {
    cv = document.createElement('canvas')
    cv.width = VIEW_W
    cv.height = VIEW_H
    const g = cv.getContext('2d')
    const rand = seeded(hashString(key))
    const sky = g.createLinearGradient(0, 0, 0, VIEW_H)
    sky.addColorStop(0, '#06080c')
    sky.addColorStop(0.5, '#182028')
    sky.addColorStop(1, '#222a30')
    g.fillStyle = sky
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    // driving storm cloud
    for (let i = 0; i < 26; i++) {
      const x = rand() * VIEW_W * 1.2 - 40,
        y = 10 + rand() * 120,
        w = 60 + rand() * 120
      const c = 20 + ((rand() * 16) | 0)
      g.fillStyle = `rgba(${c},${c + 4},${c + 10},0.7)`
      g.beginPath()
      g.ellipse(x, y, w / 2, 10 + rand() * 10, -0.1, 0, Math.PI * 2)
      g.fill()
    }
    // the hills of Meirionnydd, far off
    g.fillStyle = '#1e262e'
    g.beginPath()
    g.moveTo(0, 190)
    for (let x = 0; x <= VIEW_W; x += 4) g.lineTo(x, hillY(x))
    g.lineTo(VIEW_W, 200)
    g.lineTo(0, 200)
    g.fill()
    // the low green country of the kingdom, its fields and the lights of its towns
    g.fillStyle = '#1a2418'
    g.fillRect(0, 190, VIEW_W, 40)
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(${rand() < 0.5 ? '34,48,30' : '28,40,26'},0.9)`
      g.fillRect(rand() * VIEW_W, 192 + rand() * 30, 20 + rand() * 40, 3)
    }
    for (let i = 0; i < 16; i++) {
      const x = rand() * VIEW_W,
        y = 194 + rand() * 24
      g.fillStyle = 'rgba(255,200,120,0.8)'
      g.fillRect(x, y, 1, 1)
      g.fillStyle = 'rgba(255,200,120,0.15)'
      g.fillRect(x - 2, y - 2, 5, 5)
    }
    backdrops.set(key, cv)
  }
  ctx.drawImage(cv, 0, 0)
}

/** Rain slanting in on the wind, and now and then lightning over the bay. */
export function drawGwaelodRain(ctx, frame) {
  ctx.strokeStyle = 'rgba(180,196,210,0.35)'
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let i = 0; i < 90; i++) {
    const x = ((i * 57 + frame * 5) % (VIEW_W + 60)) - 30,
      y = (i * 91 + frame * 9) % VIEW_H
    ctx.moveTo(x, y)
    ctx.lineTo(x - 4, y + 9)
  }
  ctx.stroke()
  const f = frame % 520
  if (f < 6 || (f > 10 && f < 14)) {
    ctx.fillStyle = 'rgba(220,230,255,0.18)'
    ctx.fillRect(0, 0, VIEW_W, VIEW_H)
  }
}

/** The sea, up to the tide line: dark and heaving, with a crest running across it when a wave comes in. */
export function drawTide(ctx, top, frame, crestX, warn) {
  if (top >= VIEW_H) return
  ctx.fillStyle = 'rgba(14,30,40,0.82)'
  ctx.beginPath()
  ctx.moveTo(0, VIEW_H)
  for (let x = 0; x <= VIEW_W; x += 4) {
    let y = top + Math.sin(x / 18 + frame / 10) * 2 + Math.sin(x / 7 - frame / 6) * 1
    if (crestX !== null) y -= 22 * Math.exp(-((x - crestX) ** 2) / 600)
    ctx.lineTo(x, y)
  }
  ctx.lineTo(VIEW_W, VIEW_H)
  ctx.closePath()
  ctx.fill()
  // the surface: foam and spray
  for (let x = 0; x <= VIEW_W; x += 3) {
    let y = top + Math.sin(x / 18 + frame / 10) * 2 + Math.sin(x / 7 - frame / 6) * 1
    if (crestX !== null) y -= 22 * Math.exp(-((x - crestX) ** 2) / 600)
    ctx.fillStyle = `rgba(210,226,236,${0.35 + 0.3 * Math.sin(x / 5 + frame / 4)})`
    ctx.fillRect(x, Math.round(y) - 1, 3, 1)
  }
  if (crestX !== null) {
    for (let i = 0; i < 10; i++) {
      const u = ((frame + i * 7) % 20) / 20
      ctx.fillStyle = `rgba(230,240,248,${0.8 * (1 - u)})`
      ctx.fillRect(Math.round(crestX - 6 + i * 2 - u * 8), Math.round(top - 24 - Math.sin(u * Math.PI) * 10), 2, 2)
    }
  }
  // the swell building at the left before a wave runs
  if (warn > 0) {
    for (let i = 0; i < 6; i++) {
      const u = ((frame + i * 5) % 30) / 30
      ctx.fillStyle = `rgba(230,240,248,${0.6 * warn * (1 - u)})`
      ctx.fillRect(Math.round(2 + i * 3), Math.round(top - 4 - u * 14 * warn), 2, 2)
    }
  }
  // deeper water darkens
  const g = ctx.createLinearGradient(0, top, 0, VIEW_H)
  g.addColorStop(0, 'rgba(0,0,0,0)')
  g.addColorStop(1, 'rgba(0,6,12,0.6)')
  ctx.fillStyle = g
  ctx.fillRect(0, top, VIEW_W, VIEW_H - top)
}

/** A great iron sluice wheel on its axle in the wall; `turn` (0..1) is how far it has been hauled round. */
export function drawSluiceWheel(ctx, x, y, turn, shut, frame) {
  const a = turn * Math.PI * 3
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  // the iron gate it lowers, in its slot below
  ctx.fillStyle = '#2a2c30'
  ctx.fillRect(-4, 6, 8, 12)
  ctx.fillStyle = shut ? '#5a6068' : '#14161a'
  ctx.fillRect(-3, 6 + Math.round(10 * (1 - turn)), 6, Math.round(10 * turn) + 2)
  // the wheel
  ctx.rotate(a)
  ctx.strokeStyle = '#4a4e56'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(0, 0, 11, 0, Math.PI * 2)
  ctx.stroke()
  ctx.strokeStyle = '#6a707a'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.arc(0, 0, 11, -0.6, 0.6)
  ctx.stroke()
  for (let i = 0; i < 6; i++) {
    const s = (i / 6) * Math.PI * 2
    ctx.fillStyle = '#3e424a'
    ctx.fillRect(Math.cos(s) * 5 - 1, Math.sin(s) * 5 - 1, 2, 2)
    ctx.strokeStyle = '#3e424a'
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(Math.cos(s) * 11, Math.sin(s) * 11)
    ctx.stroke()
    // handles on the rim
    ctx.fillStyle = '#5a3a20'
    ctx.fillRect(Math.cos(s) * 13 - 1, Math.sin(s) * 13 - 1, 2, 2)
  }
  ctx.fillStyle = '#7a808a'
  ctx.fillRect(-2, -2, 4, 4)
  ctx.restore()
  if (shut) {
    ctx.fillStyle = `rgba(180,220,255,${0.4 + 0.2 * Math.sin(frame / 10)})`
    ctx.fillRect(Math.round(x) - 1, Math.round(y) - 16, 2, 3)
  }
}

/** A bronze lever on the wall that opens a drain to let the sea out again; `pulled` (0..1). */
export function drawBronzeLever(ctx, x, base, pulled, frame) {
  ctx.fillStyle = '#3a3a34'
  ctx.fillRect(x - 6, base - 8, 12, 8)
  ctx.fillStyle = '#5a5a50'
  ctx.fillRect(x - 6, base - 8, 12, 1)
  ctx.save()
  ctx.translate(Math.round(x), base - 6)
  ctx.rotate(-0.7 + pulled * 1.4)
  ctx.fillStyle = '#b08a3a'
  ctx.fillRect(-1, -18, 3, 18)
  ctx.fillStyle = '#e0b860'
  ctx.fillRect(-1, -18, 1, 18)
  ctx.fillStyle = '#c89a4a'
  ctx.beginPath()
  ctx.arc(0, -19, 3, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
  if (!pulled) {
    ctx.fillStyle = `rgba(255,220,140,${0.3 + 0.25 * Math.sin(frame / 8)})`
    ctx.fillRect(Math.round(x) - 9, base - 30, 1, 1)
  }
}

/** The bell tower of the citadel; its bells swing (k) as the storm comes, and ring on under the sea. */
export function drawBellTower(ctx, x, base, swing, frame) {
  ctx.fillStyle = '#4a4a44'
  ctx.fillRect(x - 12, base - 56, 24, 56)
  ctx.fillStyle = '#5e5e56'
  ctx.fillRect(x - 12, base - 56, 24, 2)
  ctx.beginPath()
  ctx.moveTo(x - 14, base - 56)
  ctx.lineTo(x, base - 74)
  ctx.lineTo(x + 14, base - 56)
  ctx.closePath()
  ctx.fillStyle = '#3a3a34'
  ctx.fill()
  ctx.fillStyle = '#7a7a70'
  ctx.fillRect(x - 1, base - 82, 2, 9)
  ctx.fillRect(x - 3, base - 79, 6, 2)
  ctx.fillStyle = '#14161a'
  ctx.fillRect(x - 9, base - 46, 18, 14)
  ctx.beginPath()
  ctx.arc(x, base - 46, 9, Math.PI, 0)
  ctx.fill()
  ctx.fillStyle = '#5e5e56'
  ctx.fillRect(x - 1, base - 54, 2, 22) // the mullion between the two lights
  for (let i = 0; i < 2; i++) {
    ctx.save()
    ctx.translate(x - 5 + i * 10, base - 50)
    ctx.rotate(Math.sin(frame / 12 + i * 1.7) * 0.5 * swing)
    ctx.fillStyle = '#b8903a'
    ctx.beginPath()
    ctx.moveTo(-2, 2)
    ctx.lineTo(2, 2)
    ctx.lineTo(3, 8)
    ctx.lineTo(-3, 8)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = '#e0c070'
    ctx.fillRect(-3, 2, 1, 6)
    ctx.restore()
  }
  ctx.fillStyle = '#2a2a26'
  ctx.fillRect(x - 3, base - 20, 6, 10)
}

/** Tiny figures of Gwyddno's people, with torches, fleeing up into the hills, `u` (0..1) of the way. */
export function drawFleeing(ctx, x0, x1, u, frame) {
  for (let i = 0; i < 9; i++) {
    const v = Math.max(0, Math.min(1, u * 1.6 - i * 0.07))
    if (v <= 0 || v >= 1) continue
    const x = x0 + (x1 - x0) * v,
      y = hillY(x) + 1
    const step = Math.sin(frame / 3 + i) > 0 ? 1 : 0
    ctx.fillStyle = i % 3 === 0 ? '#6a4a3a' : i % 3 === 1 ? '#4a4a5a' : '#5a5a3a'
    ctx.fillRect(Math.round(x), Math.round(y) - 6, 2, 4)
    ctx.fillStyle = '#c8a888'
    ctx.fillRect(Math.round(x), Math.round(y) - 8, 2, 2)
    ctx.fillStyle = '#2a2a26'
    ctx.fillRect(Math.round(x) + step, Math.round(y) - 2, 1, 2)
    if (i % 3 === 0) {
      const fl = 0.6 + 0.4 * Math.sin(frame / 3 + i)
      ctx.fillStyle = `rgba(255,190,90,${fl})`
      ctx.fillRect(Math.round(x) + 2, Math.round(y) - 10, 1, 2)
      ctx.fillStyle = `rgba(255,170,80,${0.2 * fl})`
      ctx.fillRect(Math.round(x), Math.round(y) - 12, 5, 5)
    }
  }
}

/** The name of the land cut in Roman capitals on a stone of the wall, as the old stones of Wales were cut. */
export function drawCarvedName(ctx, x, y, text, k) {
  if (k <= 0) return
  ctx.save()
  ctx.globalAlpha *= k
  ctx.fillStyle = '#4a4a42'
  ctx.fillRect(x - 46, y - 9, 92, 18)
  ctx.fillStyle = '#5c5c52'
  ctx.fillRect(x - 46, y - 9, 92, 1)
  ctx.fillStyle = '#2e2e28'
  ctx.fillRect(x - 46, y + 8, 92, 1)
  ctx.font = 'bold 10px serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = 'rgba(20,20,18,0.9)'
  ctx.fillText(text, x + 1, y + 1)
  ctx.fillStyle = `rgba(230,220,190,${0.6 + 0.3 * k})`
  ctx.fillText(text, x, y)
  ctx.restore()
}
