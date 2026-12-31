// Rain, lightning, embers and the vignette

import { VIEW_H, VIEW_W } from '../config.js'
import { seeded } from './util.js'

// Rain, lightning and a vignette. One weather object per screen; call
// updateWeather once per 60 fps tick and draw it in two passes:
// drawWeatherBack after the backdrop (the bolt sits in the sky) and
// drawWeatherFront after everything else (rain, flash, vignette).
export function createWeather(seed = 1, mode = 'storm') {
  if (mode === 'tara' || mode === 'dagda') mode = 'garden' // dusk motes drifting in the last light
  if (
    mode === 'temple' ||
    mode === 'duat' ||
    mode === 'abydos' ||
    mode === 'pyramid' ||
    mode === 'moyle' ||
    mode === 'culann' ||
    mode === 'leaps' ||
    mode === 'segais' ||
    mode === 'gwaelod' ||
    mode === 'goddeu' ||
    mode === 'annwn' ||
    mode === 'mere' ||
    mode === 'barrow' ||
    mode === 'wayland' ||
    mode === 'linden'
  )
    mode = 'labyrinth' // dust drifting in the lamplight
  const rand = seeded(seed * 7919 + 13)
  const drops = []
  for (let i = 0; i < 140; i++) {
    drops.push({ x: rand() * VIEW_W, y: rand() * VIEW_H, len: 5 + rand() * 7, speed: 5 + rand() * 3 })
  }
  const motes = []
  for (let i = 0; i < 60; i++) {
    motes.push({
      x: rand() * VIEW_W,
      y: rand() * VIEW_H,
      vy: 0.15 + rand() * 0.35,
      ph: rand() * 6,
      ember: rand() < 0.35,
    })
  }
  return { mode, rand, drops, motes, flash: 0, bolt: null, next: 180 + rand() * 300, thunder: [], t: 0 }
}

export function updateWeather(w, onThunder) {
  w.t++
  if (w.mode === 'forge') {
    // sparks flying up from the forge
    for (const m of w.motes) {
      m.y -= m.vy * 2.2
      m.x += Math.sin(w.t / 20 + m.ph) * 0.5
      if (m.y < -2) {
        m.y = VIEW_H + 2
        m.x = w.rand() * VIEW_W
      }
    }
    return
  }
  if (w.mode === 'ascent') {
    for (const m of w.motes) {
      m.y -= m.vy * 0.3
      m.x += Math.sin(w.t / 60 + m.ph) * 0.25
      if (m.y < -2) {
        m.y = VIEW_H + 2
        m.x = w.rand() * VIEW_W
      }
    }
    return
  }
  if (w.mode === 'garden') {
    // fireflies drifting among the trees; no storm here, only the sky trembling now and then
    for (const m of w.motes) {
      m.x += Math.sin(w.t / 50 + m.ph) * 0.4
      m.y += Math.cos(w.t / 63 + m.ph * 1.7) * 0.3
      if (m.x < 0) m.x += VIEW_W
      if (m.x > VIEW_W) m.x -= VIEW_W
      if (m.y < 60) m.y += 200
      if (m.y > VIEW_H) m.y -= 200
    }
    w.flash = 0
    return
  }
  if (w.mode === 'loom') {
    // loose fibres and dust drifting down through the hall; the storm only shows at the windows
    for (const m of w.motes) {
      m.y += m.vy * 0.25
      m.x += Math.sin(w.t / 70 + m.ph) * 0.3
      if (m.y > VIEW_H + 2) {
        m.y = -2
        m.x = w.rand() * VIEW_W
      }
    }
    w.flash *= 0.88
    if (--w.next <= 0) {
      w.flash = 0.5 + w.rand() * 0.3
      w.next = w.rand() < 0.25 ? 10 + w.rand() * 10 : 260 + w.rand() * 420
      w.thunder.push(25 + Math.floor(w.rand() * 50))
    }
    for (let i = w.thunder.length - 1; i >= 0; i--) {
      if (--w.thunder[i] <= 0) {
        w.thunder.splice(i, 1)
        onThunder?.()
      }
    }
    return
  }
  if (w.mode === 'labyrinth') {
    // dust sifting down through the torchlight
    for (const m of w.motes) {
      m.y += m.vy * 0.4
      m.x += Math.sin(w.t / 50 + m.ph) * 0.15
      if (m.y > VIEW_H + 2) {
        m.y = -2
        m.x = w.rand() * VIEW_W
      }
    }
    return
  }
  if (w.mode === 'underworld') {
    // ash and embers rising slowly through the dark
    for (const m of w.motes) {
      m.y -= m.vy
      m.x += Math.sin(w.t / 40 + m.ph) * 0.2
      if (m.y < -2) {
        m.y = VIEW_H + 2
        m.x = w.rand() * VIEW_W
      }
    }
    return
  }
  for (const d of w.drops) {
    d.y += d.speed
    d.x -= d.speed * 0.25
    if (d.y > VIEW_H) {
      d.y = -d.len
      d.x = w.rand() * (VIEW_W + 40)
    }
    if (d.x < -10) d.x += VIEW_W + 20
  }
  w.flash *= 0.88
  if (w.bolt && --w.bolt.life <= 0) w.bolt = null
  if (--w.next <= 0) {
    // strike: a jagged bolt from the clouds, a flash, then thunder a beat later
    const pts = []
    let x = 40 + w.rand() * (VIEW_W - 80),
      y = 0
    while (y < 110 + w.rand() * 60) {
      pts.push([x, y])
      x += (w.rand() - 0.5) * 22
      y += 6 + w.rand() * 12
    }
    w.bolt = { pts, life: 7 }
    w.flash = 0.55 + w.rand() * 0.3
    // sometimes a double strike
    w.next = w.rand() < 0.25 ? 10 + w.rand() * 10 : 240 + w.rand() * 420
    const delay = 20 + Math.floor(w.rand() * 50)
    w.thunder.push(delay)
  }
  for (let i = w.thunder.length - 1; i >= 0; i--) {
    if (--w.thunder[i] <= 0) {
      w.thunder.splice(i, 1)
      onThunder?.()
    }
  }
}

export function drawWeatherBack(ctx, w) {
  if (w.flash > 0.02) {
    ctx.fillStyle = `rgba(200,210,235,${w.flash * 0.35})`
    ctx.fillRect(0, 0, VIEW_W, VIEW_H)
  }
  if (w.bolt) {
    for (const [col, width] of [
      ['rgba(170,190,255,0.35)', 4],
      ['#eef2ff', 1.5],
    ]) {
      ctx.strokeStyle = col
      ctx.lineWidth = width
      ctx.beginPath()
      w.bolt.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
      ctx.stroke()
    }
  }
}

let vignette = null

export function drawWeatherFront(ctx, w, { rain = true } = {}) {
  if (w.mode === 'forge') {
    for (const m of w.motes) {
      const fl = 0.5 + 0.5 * Math.sin(w.t / 4 + m.ph)
      ctx.fillStyle = m.ember ? `rgba(255,200,90,${0.5 + fl * 0.5})` : `rgba(255,120,40,${0.3 + fl * 0.4})`
      ctx.fillRect(Math.round(m.x), Math.round(m.y), 1, m.ember ? 2 : 1)
    }
    rain = false
  }
  if (w.mode === 'ascent') {
    // banks of fog rolling slowly across the path
    for (let i = 0; i < 7; i++) {
      const y = 20 + i * 44 + Math.sin(w.t / 140 + i) * 8
      const x = ((w.t * (0.15 + i * 0.03) + i * 97) % (VIEW_W + 300)) - 150
      // an oval bank: a round gradient squashed flat, so it has no hard edges
      ctx.save()
      ctx.translate(x, y)
      ctx.scale(1, 0.35)
      const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, 150)
      grad.addColorStop(0, 'rgba(150,158,168,0.18)')
      grad.addColorStop(1, 'rgba(150,158,168,0)')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(0, 0, 150, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
    ctx.fillStyle = 'rgba(190,196,204,0.3)'
    for (const m of w.motes) ctx.fillRect(Math.round(m.x), Math.round(m.y), 1, 1)
    rain = false
  }
  if (w.mode === 'garden') {
    for (const m of w.motes) {
      const on = 0.5 + 0.5 * Math.sin(w.t / 13 + m.ph * 5)
      if (on < 0.35) continue
      ctx.fillStyle = `rgba(240,220,120,${0.5 * on})`
      ctx.fillRect(Math.round(m.x), Math.round(m.y), 1, 1)
      ctx.fillStyle = `rgba(240,220,120,${0.12 * on})`
      ctx.fillRect(Math.round(m.x) - 1, Math.round(m.y) - 1, 3, 3)
    }
    rain = false
  }
  if (w.mode === 'loom') {
    for (const m of w.motes) {
      ctx.fillStyle = m.ember ? 'rgba(190,140,200,0.35)' : 'rgba(200,190,170,0.22)'
      ctx.fillRect(Math.round(m.x), Math.round(m.y), 1, m.ember ? 2 : 1)
    }
    rain = false
  }
  if (w.mode === 'labyrinth') {
    ctx.fillStyle = 'rgba(200,170,120,0.25)'
    for (const m of w.motes) ctx.fillRect(Math.round(m.x), Math.round(m.y), 1, 1)
    rain = false
  }
  if (w.mode === 'underworld') {
    for (const m of w.motes) {
      const flicker = m.ember ? 0.5 + 0.5 * Math.sin(w.t / 6 + m.ph) : 0.5
      ctx.fillStyle = m.ember ? `rgba(230,120,50,${0.3 + flicker * 0.5})` : 'rgba(160,150,140,0.35)'
      ctx.fillRect(Math.round(m.x), Math.round(m.y), 1, 1)
    }
    rain = false
  }
  if (rain) {
    ctx.strokeStyle = 'rgba(170,185,210,0.28)'
    ctx.lineWidth = 1
    ctx.beginPath()
    for (const d of w.drops) {
      ctx.moveTo(d.x, d.y)
      ctx.lineTo(d.x - d.len * 0.25, d.y + d.len)
    }
    ctx.stroke()
  }
  if (w.flash > 0.02) {
    ctx.fillStyle = `rgba(225,232,255,${w.flash * 0.22})`
    ctx.fillRect(0, 0, VIEW_W, VIEW_H)
  }
  if (!vignette) {
    vignette = document.createElement('canvas')
    vignette.width = VIEW_W
    vignette.height = VIEW_H
    const g = vignette.getContext('2d')
    const r = g.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.35, VIEW_W / 2, VIEW_H / 2, VIEW_W * 0.65)
    r.addColorStop(0, 'rgba(0,0,0,0)')
    r.addColorStop(1, 'rgba(0,0,0,0.6)')
    g.fillStyle = r
    g.fillRect(0, 0, VIEW_W, VIEW_H)
  }
  ctx.globalAlpha = w.mode === 'labyrinth' || w.mode === 'ascent' || w.mode === 'forge' ? 0.5 : 1 - w.flash * 0.6
  if (w.mode === 'loom') ctx.globalAlpha = 0.75 - w.flash * 0.4
  if (w.mode === 'garden') ctx.globalAlpha = 0.9 // lightning briefly lifts the gloom
  ctx.drawImage(vignette, 0, 0)
  ctx.globalAlpha = 1
}
