// The Spoils of Annwn: Caer Siddi in the dark, its blue braziers, the spirit bridges, the glass fort's sentinels, the
// cauldron of the Chief of Annwn and the nine maidens whose breath kindles it, Gweir in his chain, and the ship Prydwen

import { TILE, VIEW_H, VIEW_W } from '../config.js'
import { backdrops, hashString, seeded } from './util.js'

/** The Otherworld under the sea: a black vault, far-off towers of glass, the four-cornered fort, mist over the abyss. */
export function drawAnnwnBackdrop(ctx, zone) {
  const key = zone.id + '|annwn'
  let cv = backdrops.get(key)
  if (!cv) {
    cv = document.createElement('canvas')
    cv.width = VIEW_W
    cv.height = VIEW_H
    const g = cv.getContext('2d')
    const rand = seeded(hashString(key))
    const sky = g.createLinearGradient(0, 0, 0, VIEW_H)
    sky.addColorStop(0, '#04060c')
    sky.addColorStop(0.6, '#0a1020')
    sky.addColorStop(1, '#101a2c')
    g.fillStyle = sky
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    // faint stars that are not stars
    for (let i = 0; i < 60; i++) {
      g.fillStyle = `rgba(140,180,255,${0.1 + rand() * 0.3})`
      g.fillRect(rand() * VIEW_W, rand() * 160, 1, 1)
    }
    // far towers of the Fortress of Glass
    for (let i = 0; i < 9; i++) {
      const x = rand() * VIEW_W,
        w = 8 + rand() * 14,
        h = 60 + rand() * 120
      g.fillStyle = 'rgba(90,130,170,0.12)'
      g.fillRect(x, 230 - h, w, h)
      g.fillStyle = 'rgba(200,230,255,0.18)'
      g.fillRect(x + 2, 230 - h, 1, h)
      g.beginPath()
      g.moveTo(x - 2, 230 - h)
      g.lineTo(x + w / 2, 230 - h - 14)
      g.lineTo(x + w + 2, 230 - h)
      g.fillStyle = 'rgba(90,130,170,0.16)'
      g.fill()
    }
    // the four-cornered fort, dark against the dark
    g.fillStyle = 'rgba(14,18,30,0.9)'
    g.fillRect(150, 150, 210, 90)
    for (const x of [150, 200, 300, 350]) g.fillRect(x - 6, 120, 18, 40)
    g.fillStyle = 'rgba(80,140,220,0.25)'
    for (let i = 0; i < 6; i++) g.fillRect(170 + i * 30, 180, 3, 5)
    // mist over the abyss
    const mist = g.createLinearGradient(0, VIEW_H - 80, 0, VIEW_H)
    mist.addColorStop(0, 'rgba(60,90,140,0)')
    mist.addColorStop(1, 'rgba(60,90,140,0.3)')
    g.fillStyle = mist
    g.fillRect(0, VIEW_H - 80, VIEW_W, 80)
    backdrops.set(key, cv)
  }
  ctx.drawImage(cv, 0, 0)
}

/** A spirit bridge tile as the light finds it: `k` 0..1 how solid it shows. */
export function drawSpiritBridgeTile(ctx, c, r, k, frame) {
  if (k <= 0) return
  const x = c * TILE,
    y = r * TILE
  ctx.fillStyle = `rgba(110,160,230,${0.35 * k})`
  ctx.fillRect(x, y + 2, TILE, 5)
  ctx.fillStyle = `rgba(210,235,255,${0.85 * k})`
  ctx.fillRect(x, y + 2, TILE, 1)
  ctx.fillStyle = `rgba(160,200,255,${0.4 * k})`
  for (let i = 0; i < 4; i++) {
    const sx = x + ((i * 5 + frame / 3 + c * 7) % TILE)
    ctx.fillRect(Math.round(sx), y + 4, 1, 1)
  }
  ctx.fillStyle = `rgba(110,160,230,${0.2 * k})`
  ctx.fillRect(x + 2, y + 7, 2, 3)
  ctx.fillRect(x + 10, y + 7, 2, 2)
}

/** A faint shimmer where a spirit bridge waits in the dark, so a careful eye can find it. */
export function drawSpiritBridgeHint(ctx, c, r, frame) {
  const a = 0.14 + 0.08 * Math.sin(frame / 30 + c * 0.7)
  ctx.fillStyle = `rgba(160,200,255,${a})`
  ctx.fillRect(c * TILE, r * TILE + 2, TILE, 1)
  ctx.fillStyle = `rgba(160,200,255,${a * 0.5})`
  for (let i = 2; i < TILE; i += 5) ctx.fillRect(c * TILE + i, r * TILE + 4, 1, 1)
}

/** A brazier of Caer Siddi: a bronze bowl on a stand, with a blue flame when lit. */
export function drawBlueBrazier(ctx, x, base, lit, frame) {
  ctx.fillStyle = '#4a3a22'
  ctx.fillRect(x - 1, base - 10, 2, 10)
  ctx.fillRect(x - 4, base - 1, 8, 1)
  ctx.fillStyle = '#8a6a34'
  ctx.fillRect(x - 6, base - 13, 12, 3)
  ctx.fillStyle = '#b08a44'
  ctx.fillRect(x - 6, base - 13, 12, 1)
  if (!lit) {
    ctx.fillStyle = 'rgba(100,120,140,0.5)'
    ctx.fillRect(x - 3, base - 14, 6, 1)
    return
  }
  const g = ctx.createRadialGradient(x, base - 18, 1, x, base - 18, 34)
  g.addColorStop(0, 'rgba(90,150,255,0.35)')
  g.addColorStop(1, 'rgba(90,150,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(x - 34, base - 52, 68, 68)
  for (let i = 0; i < 6; i++) {
    const t = ((frame + i * 9) % 30) / 30
    const fx = x - 4 + i * 1.6 + Math.sin(frame / 5 + i) * 1.2
    ctx.fillStyle = `rgba(${140 + i * 15},${200 + i * 8},255,${0.9 * (1 - t)})`
    ctx.fillRect(Math.round(fx), Math.round(base - 14 - t * 12), 2, 3)
  }
}

/** The torch Sally carries, burning blue, guttering as it burns down (k 0..1 of its life). */
export function drawBlueTorch(ctx, x, y, k, frame) {
  ctx.fillStyle = '#5a3a1a'
  ctx.fillRect(Math.round(x), Math.round(y), 2, 10)
  if (k <= 0) return
  const flick = k < 0.25 && Math.floor(frame / 3) % 3 === 0
  if (flick) return
  const s = 0.5 + 0.5 * k
  ctx.fillStyle = `rgba(120,180,255,${0.25 * s})`
  ctx.beginPath()
  ctx.arc(x + 1, y - 2, 6 * s, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(200,230,255,0.95)'
  ctx.fillRect(Math.round(x), Math.round(y - 4 + Math.sin(frame / 3)), 2, 3)
  ctx.fillStyle = 'rgba(120,170,255,0.9)'
  ctx.fillRect(Math.round(x - 1), Math.round(y - 2), 4, 2)
}

/** A sentinel of the glass fort: an armoured figure, still as a statue; its eyes gather light before it fires. */
export function drawWarden(ctx, x, base, dir, charge, frame) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(base))
  ctx.scale(dir, 1)
  ctx.fillStyle = '#5a6272'
  ctx.fillRect(-5, -28, 10, 22) // body
  ctx.fillRect(-4, -6, 3, 6) // legs
  ctx.fillRect(1, -6, 3, 6)
  ctx.fillStyle = '#7a8496'
  ctx.fillRect(-5, -28, 10, 2)
  ctx.fillRect(-6, -22, 2, 10) // shield arm
  ctx.fillStyle = '#4a5262'
  ctx.fillRect(-4, -34, 8, 7) // helm
  ctx.fillStyle = '#8a94a6'
  ctx.fillRect(-4, -34, 8, 1)
  ctx.fillRect(-1, -37, 2, 3) // crest
  // the visor slit, glowing as it charges
  ctx.fillStyle = charge > 0 ? `rgba(220,240,255,${0.4 + 0.6 * charge})` : 'rgba(40,50,70,1)'
  ctx.fillRect(0, -31, 4, 1)
  // a spear
  ctx.fillStyle = '#3a3226'
  ctx.fillRect(5, -40, 1, 40)
  ctx.fillStyle = '#9aa4b6'
  ctx.fillRect(4, -44, 3, 4)
  ctx.restore()
  if (charge > 0 && charge < 1) {
    ctx.fillStyle = `rgba(220,240,255,${0.5 * charge})`
    ctx.beginPath()
    ctx.arc(x + dir * 2, base - 31, 2 + charge * 4, 0, Math.PI * 2)
    ctx.fill()
  }
}

/** The line a sentinel's beam will take, shown faintly while it gathers light (k 0..1), so the shot can be read. */
export function drawWardenAim(ctx, x0, x1, y, k, frame) {
  const l = Math.min(x0, x1),
    w = Math.abs(x1 - x0)
  const a = 0.08 + 0.3 * k * k
  ctx.fillStyle = `rgba(220,235,255,${a})`
  for (let i = 0; i < w; i += 6) if ((i / 6 + Math.floor(frame / 3)) % 2 === 0) ctx.fillRect(l + i, y, 3, 1)
  if (k > 0.75 && Math.floor(frame / 3) % 2) {
    ctx.fillStyle = `rgba(255,255,255,${0.25 * k})`
    ctx.fillRect(l, y - 1, w, 3)
  }
}

/** A sentinel's beam of pale light, from x0 to x1 at height y. */
export function drawWardenBeam(ctx, x0, x1, y, frame) {
  const l = Math.min(x0, x1),
    w = Math.abs(x1 - x0)
  ctx.fillStyle = 'rgba(200,225,255,0.22)'
  ctx.fillRect(l, y - 4, w, 8)
  ctx.fillStyle = 'rgba(230,245,255,0.6)'
  ctx.fillRect(l, y - 2, w, 4)
  ctx.fillStyle = 'rgba(255,255,255,0.95)'
  ctx.fillRect(l, y - 1, w, 1)
  for (let i = 0; i < w; i += 9) {
    const a = 0.4 + 0.4 * Math.sin(frame / 2 + i)
    ctx.fillStyle = `rgba(255,255,255,${a})`
    ctx.fillRect(l + i, y - 3 + (i % 3) * 2, 2, 1)
  }
}

/** The cauldron of the Chief of Annwn: dark-blue rim set with pearls, a blue fire beneath. */
export function drawAnnwnCauldron(ctx, x, base, frame, fire = 1, scale = 1) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(base))
  ctx.scale(scale, scale)
  if (fire > 0) {
    for (let i = 0; i < 7; i++) {
      const t = ((frame + i * 5) % 20) / 20
      ctx.fillStyle = `rgba(${120 + i * 10},${180 + i * 8},255,${fire * 0.8 * (1 - t)})`
      ctx.fillRect(-7 + i * 2, -3 - t * 6, 2, 3)
    }
  }
  ctx.fillStyle = '#20242e'
  ctx.beginPath()
  ctx.ellipse(0, -11, 10, 8, 0, 0, Math.PI)
  ctx.fill()
  ctx.fillRect(-10, -15, 20, 4)
  ctx.fillStyle = '#1a2c5a' // the dark-blue rim
  ctx.fillRect(-11, -16, 22, 2)
  ctx.fillStyle = '#f0eee4' // pearls
  for (let i = -10; i <= 10; i += 3) ctx.fillRect(i, -17, 1, 1)
  ctx.fillStyle = '#3a4050'
  ctx.fillRect(-12, -14, 2, 2)
  ctx.fillRect(10, -14, 2, 2)
  // the brew within, faintly glowing
  ctx.fillStyle = `rgba(120,200,255,${0.3 + 0.15 * Math.sin(frame / 10)})`
  ctx.fillRect(-9, -15, 18, 1)
  ctx.restore()
}

/** The nine maidens round the cauldron, whose breath kindles its fire. */
export function drawNineMaidens(ctx, cx, base, frame, k = 1) {
  if (k <= 0) return
  ctx.save()
  ctx.globalAlpha *= k
  for (let i = 0; i < 9; i++) {
    const side = i < 5 ? -1 : 1
    const n = i < 5 ? i : i - 5
    const x = cx + side * (16 + n * 9),
      y = base - (n % 2) * 2
    const bob = Math.sin(frame / 25 + i) * 1
    ctx.fillStyle = 'rgba(150,180,230,0.55)'
    ctx.beginPath()
    ctx.moveTo(x - 3, y)
    ctx.lineTo(x + 3, y)
    ctx.lineTo(x + 1, y - 14 + bob)
    ctx.lineTo(x - 1, y - 14 + bob)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = 'rgba(210,225,250,0.7)'
    ctx.fillRect(Math.round(x - 1), Math.round(y - 18 + bob), 3, 3)
    // their breath, drifting toward the cauldron
    const t = ((frame + i * 11) % 40) / 40
    ctx.fillStyle = `rgba(160,210,255,${0.5 * (1 - t)})`
    ctx.fillRect(Math.round(x - side * (3 + t * 10)), Math.round(y - 16 + t * 8), 1, 1)
  }
  ctx.restore()
}

/** Gweir in his heavy chain in Caer Siddi, singing before the spoils of Annwn. */
export function drawGweir(ctx, x, base, frame) {
  ctx.fillStyle = '#3a3a3a'
  ctx.fillRect(x - 12, base - 24, 2, 24) // the chain to the wall
  for (let i = 0; i < 6; i++) ctx.fillRect(x - 11 + i * 2, base - 10 + (i % 2), 2, 1)
  ctx.fillStyle = '#5a4a3a'
  ctx.fillRect(x - 3, base - 12, 6, 10) // a hunched body
  ctx.fillStyle = '#c8b090'
  ctx.fillRect(x - 2, base - 16, 4, 4)
  ctx.fillStyle = '#4a3a2a'
  ctx.fillRect(x - 2, base - 17, 4, 1)
  ctx.fillStyle = '#5a4a3a'
  ctx.fillRect(x - 5, base - 2, 10, 2)
  // his song, rising in faint notes
  const t = (frame % 90) / 90
  ctx.fillStyle = `rgba(180,200,240,${0.6 * (1 - t)})`
  ctx.fillRect(Math.round(x + 3 + t * 6), Math.round(base - 20 - t * 14), 1, 2)
  ctx.fillRect(Math.round(x + 4 + t * 6), Math.round(base - 21 - t * 14), 2, 1)
}

/** Prydwen, Arthur's ship, moored at the quay; it can be drawn further out on the dark water as it sails. */
export function drawPrydwen(ctx, x, base, frame, sail = 0, crew = 0) {
  const bob = Math.sin(frame / 30) * 1.5
  ctx.save()
  ctx.translate(Math.round(x), Math.round(base + bob))
  // hull
  ctx.fillStyle = '#3a2a1a'
  ctx.beginPath()
  ctx.moveTo(-26, -10)
  ctx.lineTo(26, -10)
  ctx.lineTo(18, 0)
  ctx.lineTo(-18, 0)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#5a4026'
  ctx.fillRect(-26, -10, 52, 2)
  // prow and stern posts
  ctx.fillRect(24, -18, 2, 9)
  ctx.fillRect(-26, -16, 2, 7)
  // mast and sail
  ctx.fillStyle = '#4a3420'
  ctx.fillRect(-1, -44, 2, 34)
  ctx.fillStyle = `rgba(180,170,150,${0.6 + 0.3 * sail})`
  ctx.beginPath()
  ctx.moveTo(1, -42)
  ctx.quadraticCurveTo(16 + sail * 6, -30, 1, -14)
  ctx.closePath()
  ctx.fill()
  // the seven on deck
  for (let i = 0; i < crew; i++) {
    ctx.fillStyle = i === 0 ? '#c8b080' : '#6a6a74'
    ctx.fillRect(-20 + i * 6, -16, 3, 6)
    ctx.fillStyle = '#c8a888'
    ctx.fillRect(-20 + i * 6, -18, 3, 2)
  }
  ctx.restore()
}
