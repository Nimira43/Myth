// The Sea of Moyle: the winter strait between Ireland and Scotland, the gale and its driven snow, the waves, the
// basalt stacks and their ice, the icicles, the floes, the silver feathers, the four swans who were the children of
// Lir, the seals of Carraig na Rón, and the ending under Fionnuala's wings

import { TILE, VIEW_H, VIEW_W } from '../config.js'
import { drawOgham } from './tara.js'
import { backdrops, hashString, seeded } from './util.js'

/** A winter night over the strait: low storm cloud, the far hills of Kintyre and Rathlin, a grey sea to the horizon. */
export function drawMoyleBackdrop(ctx, zone) {
  const key = zone.id + '|moyle'
  let cv = backdrops.get(key)
  if (!cv) {
    cv = document.createElement('canvas')
    cv.width = VIEW_W
    cv.height = VIEW_H
    const g = cv.getContext('2d')
    const rand = seeded(hashString(key))
    const sky = g.createLinearGradient(0, 0, 0, VIEW_H)
    sky.addColorStop(0, '#0a0e16')
    sky.addColorStop(0.45, '#1c2432')
    sky.addColorStop(0.62, '#2c3646')
    sky.addColorStop(1, '#141a24')
    g.fillStyle = sky
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    // banks of storm cloud, darker above, torn and lit grey underneath
    for (let layer = 0; layer < 3; layer++) {
      const y0 = 20 + layer * 42
      for (let i = 0; i < 9; i++) {
        const cx = rand() * VIEW_W * 1.2 - 40,
          w = 90 + rand() * 140,
          h = 16 + rand() * 18
        const c = 22 + layer * 8
        g.fillStyle = `rgba(${c},${c + 4},${c + 12},0.75)`
        g.beginPath()
        g.ellipse(cx, y0 + rand() * 20, w / 2, h / 2, 0, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = `rgba(${c + 30},${c + 36},${c + 46},0.35)`
        g.fillRect(cx - w / 3, y0 + h / 2 - 2 + rand() * 10, (w * 2) / 3, 1)
      }
    }
    // a faint break in the cloud where the moon is hidden
    const moon = g.createRadialGradient(360, 60, 0, 360, 60, 120)
    moon.addColorStop(0, 'rgba(180,196,220,0.18)')
    moon.addColorStop(1, 'rgba(180,196,220,0)')
    g.fillStyle = moon
    g.fillRect(200, 0, 320, 200)
    // the far shore: the hills of Kintyre to the east, Rathlin low in the middle
    const horizon = 196
    g.fillStyle = '#1a2230'
    g.beginPath()
    g.moveTo(300, horizon)
    for (let x = 300; x <= VIEW_W; x += 8) g.lineTo(x, horizon - 18 - Math.sin(x / 40) * 10 - Math.sin(x / 13) * 3)
    g.lineTo(VIEW_W, horizon)
    g.fill()
    g.fillStyle = '#1e2634'
    g.beginPath()
    g.moveTo(120, horizon)
    for (let x = 120; x <= 230; x += 6) g.lineTo(x, horizon - 6 - Math.sin((x - 120) / 35) * 5)
    g.lineTo(230, horizon)
    g.fill()
    // snow lying on the far hills
    g.fillStyle = 'rgba(200,210,224,0.18)'
    for (let x = 300; x < VIEW_W; x += 3)
      g.fillRect(x, horizon - 18 - Math.sin(x / 40) * 10 - Math.sin(x / 13) * 3, 2, 2)
    // the open sea to the horizon, streaked with foam
    const sea = g.createLinearGradient(0, horizon, 0, VIEW_H)
    sea.addColorStop(0, '#2a3442')
    sea.addColorStop(1, '#10161e')
    g.fillStyle = sea
    g.fillRect(0, horizon, VIEW_W, VIEW_H - horizon)
    for (let i = 0; i < 140; i++) {
      const y = horizon + 2 + Math.pow(rand(), 1.6) * (VIEW_H - horizon)
      const w = 2 + ((y - horizon) / 20) * rand() * 6
      g.fillStyle = `rgba(200,214,228,${0.08 + rand() * 0.14})`
      g.fillRect(rand() * VIEW_W, y, w, 1)
    }
    backdrops.set(key, cv)
  }
  ctx.drawImage(cv, 0, 0)
}

/** The sea along the bottom: dark heaving swells and breaking crests, more violent while the gale blows. */
export function drawMoyleSea(ctx, top, frame, gale, dir) {
  const h = VIEW_H - top
  ctx.fillStyle = '#0e1620'
  ctx.fillRect(0, top + 4, VIEW_W, h)
  for (let band = 0; band < 3; band++) {
    const y0 = top + band * 9
    const amp = 3 + band + gale * 3
    const sp = (0.04 + band * 0.015) * (1 + gale) * (dir || 1)
    ctx.fillStyle = ['#1e2c3a', '#182432', '#121c28'][band]
    ctx.beginPath()
    ctx.moveTo(0, VIEW_H)
    for (let x = 0; x <= VIEW_W; x += 4) ctx.lineTo(x, y0 + Math.sin(x / (22 + band * 6) - frame * sp) * amp)
    ctx.lineTo(VIEW_W, VIEW_H)
    ctx.closePath()
    ctx.fill()
    // foam on the crests
    ctx.fillStyle = `rgba(220,232,242,${0.5 - band * 0.12})`
    for (let x = 0; x <= VIEW_W; x += 3) {
      const ph = x / (22 + band * 6) - frame * sp
      const s = Math.sin(ph)
      if (s < -0.7) ctx.fillRect(x, Math.round(y0 + s * amp) - 1, 3, 1 + (band === 0 ? 1 : 0))
    }
  }
  // spray flung off the crests
  const n = 6 + Math.round(gale * 18)
  for (let i = 0; i < n; i++) {
    const u = ((frame * 1.1 + i * 37) % 40) / 40
    const x = (i * 71 + frame * (dir || 1) * (1 + gale * 2)) % VIEW_W
    ctx.fillStyle = `rgba(230,240,250,${0.6 * (1 - u)})`
    ctx.fillRect(Math.round(x < 0 ? x + VIEW_W : x), Math.round(top - Math.sin(u * Math.PI) * (6 + gale * 10)), 1, 1)
  }
}

/** Snow, always falling, driven sideways and thick when the gale blows. `k` is the gale's strength (0..1). */
export function drawMoyleSnow(ctx, frame, k, dir) {
  const n = 70 + Math.round(k * 130)
  for (let i = 0; i < n; i++) {
    const seed = i * 97.13
    const fall = 0.4 + (i % 5) * 0.12
    const drift = (dir || 1) * k * (3 + (i % 3))
    let x = ((seed * 7.3 + frame * (0.15 * Math.sin(i) + drift)) % (VIEW_W + 40)) - 20
    if (x < -20) x += VIEW_W + 40
    const y = (seed * 3.1 + frame * fall) % VIEW_H
    ctx.fillStyle = `rgba(235,242,250,${0.45 + (i % 4) * 0.12})`
    if (k > 0.3) ctx.fillRect(Math.round(x), Math.round(y), 1 + Math.round(k * 3), 1)
    else ctx.fillRect(Math.round(x), Math.round(y), 1, 1)
  }
}

/** A cracked-ice tile in play: whole, cracking under her (`crack` 0..1), shattered (`gone`), or freezing back (`k`). */
export function drawCrackedIceTile(ctx, c, r, state, k, frame) {
  const x = c * TILE,
    y = r * TILE
  if (state === 'gone') return
  if (state === 'shatter') {
    // shards falling away
    for (let i = 0; i < 6; i++) {
      const dx = (i - 2.5) * 3 + Math.sin(i * 3) * 2
      const fy = k * k * 60 + i * 2 * k
      ctx.fillStyle = `rgba(190,215,235,${1 - k})`
      ctx.fillRect(Math.round(x + 8 + dx * (1 + k)), Math.round(y + 2 + fy), 3, 2)
    }
    return
  }
  ctx.save()
  if (state === 'refreeze') ctx.globalAlpha *= k
  ctx.fillStyle = '#a4c4dc'
  ctx.fillRect(x, y, TILE, 5)
  ctx.fillStyle = '#eef6fc'
  ctx.fillRect(x, y, TILE, 1)
  ctx.fillStyle = '#6a8aa4'
  ctx.fillRect(x, y + 4, TILE, 1)
  ctx.fillStyle = '#4a6a84'
  for (const [cx, cy] of [
    [2, 1],
    [3, 2],
    [4, 2],
    [5, 3],
    [9, 1],
    [10, 2],
    [10, 3],
    [11, 3],
    [13, 2],
  ])
    ctx.fillRect(x + cx, y + cy, 1, 1)
  if (state === 'stood') {
    // it groans under her: the cracks widen and glint
    ctx.fillStyle = `rgba(255,255,255,${0.5 + 0.4 * Math.sin(frame / 3)})`
    ctx.fillRect(x + 4, y + 2, 1, 1)
    ctx.fillRect(x + 11, y + 3, 1, 1)
    ctx.fillStyle = '#2a4a64'
    ctx.fillRect(x + 6, y + 1, 1, 3)
    ctx.fillRect(x + 7, y + 3, 2, 1)
  }
  ctx.fillStyle = '#a8c8e0'
  ctx.fillRect(x + 6, y + 5, 1, 2)
  ctx.fillRect(x + 12, y + 5, 1, 3)
  ctx.restore()
}

/** An icicle hanging from the rock (grown k 0..1), shaking loose, or falling. */
export function drawIcicle(ctx, x, y, k, shake, frame) {
  if (k <= 0) return
  const len = Math.round(14 * k)
  const sx = shake ? Math.round(Math.sin(frame * 1.7) * 1) : 0
  ctx.fillStyle = '#c4dcee'
  ctx.beginPath()
  ctx.moveTo(x - 3 + sx, y)
  ctx.lineTo(x + 3 + sx, y)
  ctx.lineTo(x + sx, y + len)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(x - 2 + sx, y, 1, Math.max(1, len - 5))
  ctx.fillStyle = '#7a9ab4'
  ctx.fillRect(x + 1 + sx, y + 1, 1, Math.max(1, len - 7))
  if (shake) {
    ctx.fillStyle = 'rgba(230,240,250,0.8)'
    ctx.fillRect(x - 4 + ((frame * 3) % 8), y + 1, 1, 1)
  }
}

/** An icicle burst on the rock or the ice. */
export function drawIcicleShards(ctx, x, y, t) {
  const u = t / 20
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI * (0.15 + (i / 5) * 0.7)
    ctx.fillStyle = `rgba(210,230,245,${1 - u})`
    ctx.fillRect(Math.round(x + Math.cos(a) * u * 12), Math.round(y + Math.sin(a) * u * 10 + u * u * 8), 2, 1)
  }
}

/** A floe of sea ice riding the swell. */
export function drawFloe(ctx, f, frame) {
  const x = Math.round(f.x),
    y = Math.round(f.y),
    w = f.w
  ctx.fillStyle = 'rgba(10,16,24,0.5)'
  ctx.fillRect(x + 1, y + 6, w - 2, 3)
  ctx.fillStyle = '#9cbcd4'
  ctx.beginPath()
  ctx.moveTo(x + 2, y)
  ctx.lineTo(x + w - 3, y)
  ctx.lineTo(x + w, y + 4)
  ctx.lineTo(x + w - 2, y + 7)
  ctx.lineTo(x + 2, y + 7)
  ctx.lineTo(x, y + 3)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#eaf4fc'
  ctx.fillRect(x + 2, y, w - 5, 2)
  ctx.fillStyle = '#6a8ca8'
  ctx.fillRect(x + 3, y + 5, w - 6, 1)
  // the sea washing over its edges
  ctx.fillStyle = 'rgba(220,232,242,0.7)'
  const s = Math.round(Math.sin(frame / 9) * 2)
  ctx.fillRect(x - 1 + s, y + 6, 4, 1)
  ctx.fillRect(x + w - 4 - s, y + 6, 4, 1)
}

/** A silver feather, torn from a swan on the frozen rock, glinting and lifting in the wind. */
export function drawFeather(ctx, x, y, frame, gale = 0, dir = 1) {
  const bob = Math.sin(frame / 18 + x) * 1.5
  const lean = Math.sin(frame / 25 + x) * 0.15 + gale * dir * 0.35
  const g = ctx.createRadialGradient(x, y - 6, 0, x, y - 6, 12)
  g.addColorStop(0, 'rgba(220,235,255,0.35)')
  g.addColorStop(1, 'rgba(220,235,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(x - 12, y - 18, 24, 24)
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y - 2 + bob))
  ctx.rotate(-0.35 + lean)
  ctx.fillStyle = '#dfe8f2'
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.quadraticCurveTo(-4, -6, -1, -13)
  ctx.quadraticCurveTo(3, -7, 0, 0)
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(-1, -12, 1, 2)
  ctx.fillStyle = '#9aa8b8'
  ctx.fillRect(0, -11, 1, 11) // the quill
  ctx.fillStyle = '#b8c4d0'
  for (let i = 0; i < 4; i++) ctx.fillRect(-3 + (i % 2), -9 + i * 2, 2, 1)
  ctx.restore()
  // a glint
  const t = (frame + Math.round(x)) % 90
  if (t < 8) {
    ctx.fillStyle = `rgba(255,255,255,${1 - t / 8})`
    ctx.fillRect(Math.round(x) - 2, Math.round(y - 9 + bob), 1, 1)
  }
}

/**
 * A swan. pose: 'sit' (on the rock, neck curved), 'fly' (wings beating), 'spread' (Fionnuala's wings opened over her
 * brothers, k 0..1), 'huddle' (tucked in, only head and neck showing). dir faces left or right. s scales.
 */
export function drawSwan(ctx, x, y, dir, pose, frame, k = 1, s = 1) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.scale(dir * s, s)
  const white = '#f0f4f8',
    shade = '#b8c4d0',
    deep = '#8a98a8'
  if (pose === 'fly') {
    const flap = Math.sin(frame * 0.35)
    // body
    ctx.fillStyle = white
    ctx.beginPath()
    ctx.ellipse(0, 0, 7, 3, 0, 0, Math.PI * 2)
    ctx.fill()
    // the long neck stretched out, the head and the bill
    ctx.fillRect(6, -1, 7, 2)
    ctx.fillRect(12, -2, 3, 3)
    ctx.fillStyle = '#e07a20'
    ctx.fillRect(15, -1, 3, 2)
    ctx.fillStyle = '#1a1a1a'
    ctx.fillRect(14, -1, 1, 1)
    // the wings
    ctx.fillStyle = shade
    ctx.beginPath()
    ctx.moveTo(-3, -1)
    ctx.lineTo(4, -1)
    ctx.lineTo(-2 + flap * 2, -1 - 10 * flap)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = white
    ctx.beginPath()
    ctx.moveTo(-2, 0)
    ctx.lineTo(4, 0)
    ctx.lineTo(0 + flap * 2, -9 * flap)
    ctx.closePath()
    ctx.fill()
    // tail and feet
    ctx.fillStyle = deep
    ctx.fillRect(-9, 0, 3, 1)
    ctx.restore()
    return
  }
  if (pose === 'peek') {
    // only the head and neck showing, from under a wing
    ctx.fillStyle = white
    ctx.fillRect(0, -6, 2, 6)
    ctx.fillRect(1, -9, 2, 4)
    ctx.fillRect(2, -10, 3, 3)
    ctx.fillStyle = '#e07a20'
    ctx.fillRect(5, -9, 2, 2)
    ctx.fillStyle = '#1a1a1a'
    ctx.fillRect(4, -9, 1, 2)
    ctx.fillStyle = deep
    ctx.fillRect(0, -1, 2, 1)
    ctx.restore()
    return
  }
  const lift = pose === 'spread' ? k : 0
  // wings opened wide and arched over the others
  if (lift > 0) {
    for (const side of [-1, 1]) {
      const tipX = side * 22 * lift - 1,
        tipY = -3 * lift - 1
      ctx.fillStyle = white
      ctx.strokeStyle = deep
      ctx.lineWidth = 0.6
      ctx.beginPath()
      ctx.moveTo(-1, -7)
      ctx.quadraticCurveTo(side * 9 * lift - 1, -18 * lift - 7, tipX, tipY)
      ctx.quadraticCurveTo(side * 12 * lift - 1, -2, -1, -2)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      // the long flight feathers along the wing's edge
      ctx.fillStyle = shade
      for (let i = 0; i < 5; i++) {
        const u = 0.35 + i * 0.14
        const fx = -1 + side * 19 * lift * u,
          fy = -2 - 6 * lift * (1 - u) * 1.2
        ctx.fillRect(Math.round(fx), Math.round(fy) - 1, 1, 3)
      }
      ctx.fillStyle = 'rgba(138,152,168,0.6)'
      ctx.beginPath()
      ctx.moveTo(-1, -7)
      ctx.quadraticCurveTo(side * 8 * lift - 1, -12 * lift - 6, side * 15 * lift - 1, -6 * lift - 2)
      ctx.lineTo(side * 14 * lift - 1, -5 * lift - 1)
      ctx.quadraticCurveTo(side * 7 * lift - 1, -10 * lift - 5, -1, -6)
      ctx.fill()
    }
  }
  // the body, sitting low
  ctx.fillStyle = white
  ctx.beginPath()
  ctx.ellipse(-1, -4, 8, 4.5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = shade
  ctx.fillRect(-7, -3, 10, 1)
  ctx.fillRect(-9, -6, 3, 2) // the tail
  // the neck in its curve, the head bowed a little against the cold
  {
    const bow = pose === 'huddle' ? 3 : 0
    ctx.fillStyle = white
    ctx.fillRect(4, -10 + bow, 2, 7 - bow)
    ctx.fillRect(5, -13 + bow, 2, 4)
    ctx.fillRect(6, -14 + bow, 3, 3)
    ctx.fillStyle = '#e07a20'
    ctx.fillRect(9, -13 + bow, 2, 2)
    ctx.fillStyle = '#1a1a1a'
    ctx.fillRect(8, -13 + bow, 1, 2) // the black knob at the base of the bill
    ctx.fillRect(7, -13 + bow, 1, 1)
  }
  // frost on the back
  ctx.fillStyle = 'rgba(255,255,255,0.9)'
  ctx.fillRect(-4, -8, 3, 1)
  ctx.restore()
}

/** A grey seal hauled out on Carraig na Rón, lifting its head now and then. */
export function drawSeal(ctx, x, y, dir, frame, ph = 0) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.scale(dir, 1)
  const up = Math.max(0, Math.sin(frame / 70 + ph)) > 0.6 ? 2 : 0
  ctx.fillStyle = '#5a5e66'
  ctx.beginPath()
  ctx.ellipse(0, -3, 9, 3, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#6e737c'
  ctx.fillRect(-7, -5, 10, 1)
  ctx.fillStyle = '#5a5e66'
  ctx.beginPath()
  ctx.ellipse(8, -4 - up, 3, 2.5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#1a1a1e'
  ctx.fillRect(9, -5 - up, 1, 1)
  ctx.fillRect(11, -4 - up, 1, 1)
  ctx.fillStyle = '#4a4e56'
  ctx.fillRect(-11, -3, 3, 2) // flippers
  ctx.fillStyle = 'rgba(240,244,248,0.8)'
  ctx.fillRect(-4, -6, 4, 1) // snow on its back
  ctx.restore()
}

export function drawLirOgham(ctx, x, yBottom, k) {
  drawOgham(ctx, x, yBottom, 'LIR', k, '220,232,250')
}

/** Notes of the swans' song drifting up into the storm. */
export function drawSwanSong(ctx, x, y, t) {
  for (let i = 0; i < 6; i++) {
    const u = ((t + i * 37) % 120) / 120
    const nx = x + Math.sin(u * 6 + i) * 14 + (i - 3) * 6
    const ny = y - u * 70
    ctx.fillStyle = `rgba(230,238,250,${0.8 * (1 - u)})`
    ctx.fillRect(Math.round(nx), Math.round(ny), 2, 2)
    ctx.fillRect(Math.round(nx) + 2, Math.round(ny) - 5, 1, 6)
    if (i % 2) ctx.fillRect(Math.round(nx) + 2, Math.round(ny) - 5, 3, 1)
  }
}
