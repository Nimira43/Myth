import { TILE, COLS, ROWS, VIEW_W, VIEW_H } from './config.js'
import { drawTile, neighbours, EMPTY, TILE_BY_CODE } from './tiles.js'
import { drawSprite } from './sprites.js'

const backdrops = new Map()

function seeded(seed) {
  let s = seed >>> 0 || 1
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296
}

function hashString(str) {
  let h = 2166136261
  for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return h >>> 0
}

function deadTree(g, x, baseY, height, rand) {
  const branch = (bx, by, len, ang, w) => {
    if (len < 3 || w < 0.6) return
    const ex = bx + Math.sin(ang) * len
    const ey = by - Math.cos(ang) * len
    g.lineWidth = w
    g.beginPath()
    g.moveTo(bx, by)
    g.lineTo(ex, ey)
    g.stroke()
    const n = rand() < 0.35 ? 3 : 2
    for (let i = 0; i < n; i++) {
      branch(ex, ey, len * (0.55 + rand() * 0.25), ang + (rand() - 0.5) * 1.6, w * 0.65)
    }
  }
  branch(x, baseY, height * 0.45, (rand() - 0.5) * 0.25, Math.max(2, height / 14))
}

export function drawBackdrop(ctx, zone, setting = 'storm') {
  if (setting === 'underworld') {
    drawUnderworldBackdrop(ctx, zone)
    return
  }
  if (setting === 'labyrinth') {
    drawLabyrinthBackdrop(ctx, zone)
    return
  }
  if (setting === 'ascent') {
    drawAscentBackdrop(ctx, zone)
    return
  }
  if (setting === 'forge') {
    drawForgeBackdrop(ctx, zone)
    return
  }
  if (setting === 'loom') {
    drawLoomBackdrop(ctx, zone)
    return
  }
  if (setting === 'garden') {
    drawGardenBackdrop(ctx, zone)
    return
  }
  let cv = backdrops.get(zone.id)
  if (!cv) {
    cv = document.createElement('canvas')
    cv.width = VIEW_W
    cv.height = VIEW_H
    const g = cv.getContext('2d')
    const rand = seeded(hashString(zone.id))

    const grad = g.createLinearGradient(0, 0, 0, VIEW_H)
    grad.addColorStop(0, zone.sky[0])
    grad.addColorStop(0.55, zone.sky[1])
    grad.addColorStop(1, zone.sky[2])
    g.fillStyle = grad
    g.fillRect(0, 0, VIEW_W, VIEW_H)

    if (zone.aurora) {
      for (let i = 0; i < 3; i++) {
        g.strokeStyle = zone.accent
        g.globalAlpha = 0.07
        for (let w = 18; w > 2; w -= 4) {
          g.lineWidth = w
          g.beginPath()
          for (let x = -10; x <= VIEW_W + 10; x += 8) {
            const y = 50 + i * 22 + Math.sin(x / 70 + i * 2) * 16 + Math.sin(x / 23) * 4
            x < 0 ? g.moveTo(x, y) : g.lineTo(x, y)
          }
          g.stroke()
        }
      }
      g.globalAlpha = 1
    }

    const mx = 90 + rand() * (VIEW_W - 180),
      my = 38 + rand() * 20
    const halo = g.createRadialGradient(mx, my, 6, mx, my, 70)
    halo.addColorStop(0, zone.moon + '55')
    halo.addColorStop(1, zone.moon + '00')
    g.fillStyle = halo
    g.fillRect(mx - 70, my - 70, 140, 140)
    g.fillStyle = zone.moon
    g.beginPath()
    g.arc(mx, my, 11, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = zone.sky[0] + 'aa'
    g.beginPath()
    g.arc(mx + 4, my - 2, 9, 0, Math.PI * 2)
    g.fill() // crescent shadow

    for (let i = 0; i < 9; i++) {
      const cy = 20 + rand() * 90,
        cx = rand() * VIEW_W,
        w = 80 + rand() * 160
      g.fillStyle = i % 3 === 0 ? zone.sky[2] : zone.sky[1]
      g.globalAlpha = 0.45 + rand() * 0.35
      for (let k = 0; k < 6; k++) {
        g.beginPath()
        g.ellipse(cx + ((k - 3) * w) / 6, cy + Math.sin(k) * 3, w / 5, 5 + rand() * 4, 0, 0, Math.PI * 2)
        g.fill()
      }
    }
    g.globalAlpha = 1

    g.fillStyle = zone.far
    g.globalAlpha = 0.85
    for (let x = 0; x < VIEW_W; x++) {
      const h = 60 + Math.sin(x / 61 + zone.id.length) * 20 + Math.sin(x / 17) * 5
      g.fillRect(x, VIEW_H - h - 10, 1, h + 10)
    }
    g.globalAlpha = 1

    g.lineCap = 'round'
    g.strokeStyle = zone.far
    g.globalAlpha = 0.9
    for (let x = -10; x < VIEW_W + 10; x += 22 + rand() * 30) {
      deadTree(g, x, VIEW_H - 40 - rand() * 10, 40 + rand() * 30, rand)
    }
    g.strokeStyle = '#030305'
    g.globalAlpha = 1
    for (let x = -20; x < VIEW_W + 20; x += 50 + rand() * 70) {
      deadTree(g, x, VIEW_H + 4, 70 + rand() * 50, rand)
    }

    const mist = g.createLinearGradient(0, VIEW_H - 90, 0, VIEW_H)
    mist.addColorStop(0, zone.mist + '00')
    mist.addColorStop(1, zone.mist + '55')
    g.fillStyle = mist
    g.fillRect(0, VIEW_H - 90, VIEW_W, 90)

    backdrops.set(zone.id, cv)
  }
  ctx.drawImage(cv, 0, 0)
}

function drawUnderworldBackdrop(ctx, zone) {
  const key = zone.id + '|underworld'
  let cv = backdrops.get(key)
  if (!cv) {
    cv = document.createElement('canvas')
    cv.width = VIEW_W
    cv.height = VIEW_H
    const g = cv.getContext('2d')
    const rand = seeded(hashString(key))
    const grad = g.createLinearGradient(0, 0, 0, VIEW_H)
    grad.addColorStop(0, '#020103')
    grad.addColorStop(0.5, '#0a0708')
    grad.addColorStop(1, '#1c0e0a')
    g.fillStyle = grad
    g.fillRect(0, 0, VIEW_W, VIEW_H)

    const glow = g.createRadialGradient(VIEW_W / 2, VIEW_H + 40, 20, VIEW_W / 2, VIEW_H + 40, VIEW_W * 0.7)
    glow.addColorStop(0, 'rgba(160,60,24,0.35)')
    glow.addColorStop(1, 'rgba(160,60,24,0)')
    g.fillStyle = glow
    g.fillRect(0, 0, VIEW_W, VIEW_H)

    g.fillStyle = '#120c0e'
    const baseY = VIEW_H - 70
    for (let x = 6; x < VIEW_W; x += 34) {
      const h = 90 + (x % 3) * 8
      g.fillRect(x, baseY - h, 10, h + 70)
      g.fillRect(x - 2, baseY - h, 14, 3) 
    }
    g.fillRect(0, baseY - 104, VIEW_W, 6) 
    g.fillStyle = '#0d090b'
    for (let x = 0; x < VIEW_W; x += 2) {
      // a broken pediment line
      const peak = 30 - Math.abs((x % 170) - 85) * 0.35
      if (peak > 0) g.fillRect(x, baseY - 104 - peak, 2, peak)
    }

    for (const [col, maxLen, step] of [
      ['#08060a', 60, 9],
      ['#030204', 38, 13],
    ]) {
      g.fillStyle = col
      g.fillRect(0, 0, VIEW_W, 6)
      for (let x = -4; x < VIEW_W; x += step * (0.6 + rand() * 0.8)) {
        const len = 8 + rand() * maxLen,
          w = 4 + rand() * 9
        g.beginPath()
        g.moveTo(x, 0)
        g.lineTo(x + w, 0)
        g.lineTo(x + w / 2 + (rand() - 0.5) * 3, len)
        g.closePath()
        g.fill()
      }
    }

    const mist = g.createLinearGradient(0, VIEW_H - 70, 0, VIEW_H)
    mist.addColorStop(0, 'rgba(120,128,140,0)')
    mist.addColorStop(1, 'rgba(120,128,140,0.25)')
    g.fillStyle = mist
    g.fillRect(0, VIEW_H - 70, VIEW_W, 70)
    backdrops.set(key, cv)
  }
  ctx.drawImage(cv, 0, 0)
}

function drawLabyrinthBackdrop(ctx, zone) {
  const key = zone.id + '|labyrinth'
  let cv = backdrops.get(key)
  if (!cv) {
    cv = document.createElement('canvas')
    cv.width = VIEW_W
    cv.height = VIEW_H
    const g = cv.getContext('2d')
    const rand = seeded(hashString(key))
    g.fillStyle = '#1a130d'
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    for (let y = 0; y < VIEW_H; y += 24) {
      const off = (y / 24) % 2 ? 20 : 0
      for (let x = -off; x < VIEW_W; x += 40) {
        const shade = 22 + Math.floor(rand() * 8)
        g.fillStyle = `rgb(${shade + 8},${shade},${shade - 8})`
        g.fillRect(x + 1, y + 1, 38, 22)
      }
    }
    for (const by of [54, 134, 214]) {
      g.fillStyle = 'rgba(40,56,70,0.55)'
      g.fillRect(0, by, VIEW_W, 10)
      g.strokeStyle = 'rgba(120,140,150,0.35)'
      g.lineWidth = 1
      for (let x = 6; x < VIEW_W; x += 16) {
        g.beginPath()
        g.arc(x, by + 5, 3, 0, Math.PI * 1.6)
        g.stroke()
      }
    }
    g.fillStyle = 'rgba(120,40,30,0.22)'
    for (const [bx, by] of [
      [70, 100],
      [330, 180],
      [210, 260],
    ]) {
      g.fillRect(bx, by, 26, 9)
      g.fillRect(bx + 24, by - 3, 8, 7)
      g.fillRect(bx + 29, by - 7, 1, 4)
      g.fillRect(bx + 26, by - 6, 1, 3)
      g.fillRect(bx + 2, by + 9, 2, 6)
      g.fillRect(bx + 20, by + 9, 2, 6)
      g.fillRect(bx - 4, by + 1, 4, 1)
    }
    const soot = g.createLinearGradient(0, 0, 0, VIEW_H)
    soot.addColorStop(0, 'rgba(0,0,0,0.55)')
    soot.addColorStop(1, 'rgba(0,0,0,0.15)')
    g.fillStyle = soot
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    backdrops.set(key, cv)
  }
  ctx.drawImage(cv, 0, 0)
}

function drawAscentBackdrop(ctx, zone) {
  const key = zone.id + '|ascent'
  let cv = backdrops.get(key)
  if (!cv) {
    cv = document.createElement('canvas')
    cv.width = VIEW_W
    cv.height = VIEW_H
    const g = cv.getContext('2d')
    const rand = seeded(hashString(key))
    const grad = g.createLinearGradient(0, 0, 0, VIEW_H)
    grad.addColorStop(0, '#20242a')
    grad.addColorStop(0.35, '#0e1014')
    grad.addColorStop(1, '#050506')
    g.fillStyle = grad
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    const light = g.createRadialGradient(VIEW_W * 0.85, -20, 10, VIEW_W * 0.85, -20, 220)
    light.addColorStop(0, 'rgba(190,200,210,0.35)')
    light.addColorStop(1, 'rgba(190,200,210,0)')
    g.fillStyle = light
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    
    for (const side of [0, 1]) {
      g.fillStyle = side ? '#08090b' : '#0b0c0f'
      g.beginPath()
      const edge = side ? VIEW_W : 0
      g.moveTo(edge, 0)
      for (let y = 0; y <= VIEW_H; y += 10) {
        const depth = 30 + rand() * 40 + Math.sin(y / 37) * 12
        g.lineTo(side ? VIEW_W - depth : depth, y)
      }
      g.lineTo(edge, VIEW_H)
      g.closePath()
      g.fill()
    }
    backdrops.set(key, cv)
  }
  ctx.drawImage(cv, 0, 0)
}

function drawForgeBackdrop(ctx, zone) {
  const key = zone.id + '|forge'
  let cv = backdrops.get(key)
  if (!cv) {
    cv = document.createElement('canvas')
    cv.width = VIEW_W
    cv.height = VIEW_H
    const g = cv.getContext('2d')
    const rand = seeded(hashString(key))
    const grad = g.createLinearGradient(0, 0, 0, VIEW_H)
    grad.addColorStop(0, '#0a0606')
    grad.addColorStop(0.55, '#1e0c08')
    grad.addColorStop(1, '#4a1608')
    g.fillStyle = grad
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    g.fillStyle = '#140a08'
    for (const [x, y, r] of [
      [60, 120, 46],
      [250, 70, 34],
      [440, 150, 58],
      [150, 230, 30],
    ]) {
      g.beginPath()
      for (let k = 0; k < 24; k++) {
        const a = (k / 24) * Math.PI * 2
        const rr = k % 2 ? r : r + 6
        g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr)
      }
      g.closePath()
      g.fill()
      g.fillStyle = '#1e0e0a'
      g.beginPath()
      g.arc(x, y, r * 0.35, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = '#140a08'
    }
    g.fillStyle = '#100806'
    for (let k = 0; k < 7; k++) {
      const x = 20 + rand() * (VIEW_W - 40),
        len = 40 + rand() * 120
      for (let y = 0; y < len; y += 4) g.fillRect(x + (y % 8 ? 0 : 1), y, 2, 3)
    }
    for (const side of [0, 1]) {
      g.fillStyle = '#0c0606'
      g.beginPath()
      const edge = side ? VIEW_W : 0
      g.moveTo(edge, 0)
      for (let y = 0; y <= VIEW_H; y += 12) {
        const d = 14 + rand() * 22
        g.lineTo(side ? VIEW_W - d : d, y)
      }
      g.lineTo(edge, VIEW_H)
      g.closePath()
      g.fill()
    }
    const glow = g.createLinearGradient(0, VIEW_H - 120, 0, VIEW_H)
    glow.addColorStop(0, 'rgba(255,90,20,0)')
    glow.addColorStop(1, 'rgba(255,90,20,0.35)')
    g.fillStyle = glow
    g.fillRect(0, VIEW_H - 120, VIEW_W, 120)
    backdrops.set(key, cv)
  }
  ctx.drawImage(cv, 0, 0)
}

export const LOOM_WINDOWS = [
  [72, 26],
  [200, 26],
  [312, 26],
  [440, 26],
]

function drawLoomBackdrop(ctx, zone) {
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
    g.fillStyle = 'rgba(255,255,255,0.025)'
    for (let y = 0; y < VIEW_H; y += 12)
      for (let x = (y / 12) % 2 ? 0 : 14; x < VIEW_W; x += 28) g.fillRect(x, y, 26, 1)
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
      g.fillStyle = '#211a1e'
      for (let x = lx + 8; x < lx + lw - 2; x += 9) g.fillRect(x, 254 + ((x * 7) % 5), 4, 5)
    }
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

function drawGardenBackdrop(ctx, zone) {
  const key = zone.id + '|garden'
  let cv = backdrops.get(key)
  if (!cv) {
    cv = document.createElement('canvas')
    cv.width = VIEW_W
    cv.height = VIEW_H
    const g = cv.getContext('2d')
    const rand = seeded(hashString(key))
    const grad = g.createLinearGradient(0, 0, 0, VIEW_H)
    grad.addColorStop(0, '#0a0c22')
    grad.addColorStop(0.45, '#2a1e44')
    grad.addColorStop(0.7, '#6a3a4a')
    grad.addColorStop(0.82, '#c87a48')
    grad.addColorStop(0.9, '#3a2a30')
    g.fillStyle = grad
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    for (let k = 0; k < 160; k++) {
      const y = rand() * 170
      g.fillStyle = `rgba(230,230,255,${0.2 + rand() * 0.6 * (1 - y / 200)})`
      g.fillRect(Math.floor(rand() * VIEW_W), Math.floor(y), 1, 1)
    }
    g.fillStyle = '#fff8e0'
    g.fillRect(96, 70, 2, 2)
    g.fillStyle = 'rgba(255,248,224,0.25)'
    g.fillRect(94, 68, 6, 6)
    g.fillStyle = '#1a1a2c'
    g.fillRect(0, 252, VIEW_W, 68)
    g.fillStyle = 'rgba(230,150,90,0.35)'
    for (let k = 0; k < 40; k++)
      g.fillRect(Math.floor(rand() * VIEW_W), 254 + Math.floor(rand() * 20), 6 + Math.floor(rand() * 10), 1)
    g.fillStyle = '#120e1c'
    const ax = 430,
      ay = 252
    g.beginPath()
    g.moveTo(ax - 40, ay)
    g.lineTo(ax - 30, ay - 30)
    g.lineTo(ax - 14, ay - 34)
    g.lineTo(ax - 18, ay - 70)
    g.lineTo(ax - 34, ay - 96)
    g.lineTo(ax - 22, ay - 104)
    g.lineTo(ax - 8, ay - 92)
    g.lineTo(ax - 4, ay - 108)
    g.lineTo(ax + 10, ay - 108)
    g.lineTo(ax + 14, ay - 92)
    g.lineTo(ax + 28, ay - 104)
    g.lineTo(ax + 40, ay - 96)
    g.lineTo(ax + 22, ay - 70)
    g.lineTo(ax + 20, ay - 40)
    g.lineTo(ax + 36, ay - 20)
    g.lineTo(ax + 30, ay)
    g.closePath()
    g.fill()
    g.strokeStyle = 'rgba(120,110,170,0.35)'
    g.lineWidth = 2
    g.beginPath()
    g.arc(ax + 3, ay - 40, 120, Math.PI * 1.15, Math.PI * 1.85)
    g.stroke() 
    g.fillStyle = '#0e1410'
    
    for (let k = 0; k < 9; k++) {
      const x = 8 + k * 58 + rand() * 20,
        h = 50 + rand() * 40
      g.beginPath()
      g.moveTo(x, 272)
      g.quadraticCurveTo(x - 7, 272 - h * 0.5, x, 272 - h)
      g.quadraticCurveTo(x + 7, 272 - h * 0.5, x, 272)
      g.fill()
    }
    backdrops.set(key, cv)
  }
  ctx.drawImage(cv, 0, 0)
}

let darkCv = null

export function drawDarkness(ctx, lights, alpha = 0.965) {
  if (!darkCv) {
    darkCv = document.createElement('canvas')
    darkCv.width = VIEW_W
    darkCv.height = VIEW_H
  }
  const g = darkCv.getContext('2d')
  g.globalCompositeOperation = 'source-over'
  g.clearRect(0, 0, VIEW_W, VIEW_H)
  g.fillStyle = `rgba(4,2,2,${alpha})`
  g.fillRect(0, 0, VIEW_W, VIEW_H)
  g.globalCompositeOperation = 'destination-out'
  for (const l of lights) {
    const grad = g.createRadialGradient(l.x, l.y, l.r * 0.15, l.x, l.y, l.r)
    grad.addColorStop(0, 'rgba(0,0,0,1)')
    grad.addColorStop(0.6, 'rgba(0,0,0,0.75)')
    grad.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = grad
    g.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2)
  }
  ctx.drawImage(darkCv, 0, 0)
  ctx.globalCompositeOperation = 'lighter'
  for (const l of lights) {
    if (!l.warm) continue
    const grad = ctx.createRadialGradient(l.x, l.y, 1, l.x, l.y, l.r * 0.8)
    grad.addColorStop(0, 'rgba(90,40,10,0.35)')
    grad.addColorStop(1, 'rgba(90,40,10,0)')
    ctx.fillStyle = grad
    ctx.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2)
  }
  ctx.globalCompositeOperation = 'source-over'
}

export function drawThread(ctx, points, tail, broken, frame) {
  if (!points.length) return
  for (const [col, w] of [
    ['rgba(200,40,50,0.25)', 3],
    ['rgba(230,70,80,0.9)', 1],
  ]) {
    ctx.strokeStyle = col
    ctx.lineWidth = w
    ctx.beginPath()
    ctx.moveTo(points[0].x, points[0].y)
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y)
    if (tail) ctx.lineTo(tail.x, tail.y)
    ctx.stroke()
  }
  if (broken) {
    const p = points[points.length - 1]
    const pulse = 0.5 + 0.5 * Math.sin(frame / 6)
    const glow = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, 10)
    glow.addColorStop(0, `rgba(255,90,100,${0.6 * pulse + 0.2})`)
    glow.addColorStop(1, 'rgba(255,90,100,0)')
    ctx.fillStyle = glow
    ctx.fillRect(p.x - 10, p.y - 10, 20, 20)
  }
}

export function createWeather(seed = 1, mode = 'storm') {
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
    for (let i = 0; i < 7; i++) {
      const y = 20 + i * 44 + Math.sin(w.t / 140 + i) * 8
      const x = ((w.t * (0.15 + i * 0.03) + i * 97) % (VIEW_W + 300)) - 150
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
  if (w.mode === 'garden') ctx.globalAlpha = 0.9
  ctx.drawImage(vignette, 0, 0)
  ctx.globalAlpha = 1
}

export function drawTiles(ctx, level, frame = 0, crumble = null) {
  const grid = level.tiles
  for (let pass = 0; pass < 2; pass++) {
    for (let r = 0; r < ROWS; r++) {
      const row = grid[r]
      for (let c = 0; c < COLS; c++) {
        const code = row[c]
        if (code === EMPTY) continue
        if ((code === 'T' || code === 'Y' || code === 'C' || code === 'P') !== (pass === 0)) continue
        let amount = 0
        if (crumble && TILE_BY_CODE[code]?.behaviour === 'crumble') {
          amount = crumble.get(`${c},${r}`) ?? 0
          if (amount >= 1) continue
        }
        const x = c * TILE,
          y = r * TILE
        if (amount > 0) {
          const cut = Math.ceil(amount * 8)
          ctx.save()
          ctx.beginPath()
          ctx.rect(x, y + cut, TILE, TILE)
          ctx.clip()
          drawTile(ctx, code, x, y + cut, neighbours(grid, c, r), c, r, frame)
          ctx.restore()
        } else {
          drawTile(ctx, code, x, y, neighbours(grid, c, r), c, r, frame)
        }
      }
    }
  }
}

export function drawExit(ctx, c, r, zone, open, frame, style = 'temple') {
  if (style === 'gates') {
    drawGates(ctx, c, r, open, frame)
    return
  }
  if (style === 'minoan') {
    drawMinoanDoor(ctx, c, r, open, frame)
    return
  }
  if (style === 'cave') {
    drawCaveMouth(ctx, c, r, open, frame)
    return
  }
  if (style === 'stone') {
    drawShoreStone(ctx, c, r, open, frame)
    return
  }
  const x = c * TILE,
    y = (r - 1) * TILE
  const stone = '#8c867a',
    shade = '#4e4a42'
  for (const cx of [x + 1, x + 26]) {
    ctx.fillStyle = stone
    ctx.fillRect(cx, y + 5, 5, 27)
    ctx.fillStyle = shade
    ctx.fillRect(cx + 4, y + 5, 1, 27)
    ctx.fillStyle = stone
    ctx.fillRect(cx - 1, y + 29, 7, 3)
  }
  ctx.fillStyle = stone
  ctx.fillRect(x, y + 2, 32, 4)
  ctx.fillStyle = shade
  ctx.fillRect(x, y + 5, 32, 1)
  ctx.fillStyle = stone
  ctx.fillRect(x + 2, y + 1, 28, 1) 
  ctx.fillRect(x + 6, y, 20, 1)
  ctx.fillRect(x + 10, y - 1, 12, 1)
  ctx.fillRect(x + 14, y - 2, 4, 1)
  ctx.fillStyle = '#120a18'
  ctx.fillRect(x + 6, y + 6, 20, 26)
  if (open) {
    for (let i = 0; i < 5; i++) {
      const a = frame / 10 + i * 1.3
      ctx.fillStyle = i % 2 ? zone.accent : '#ffffff'
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(frame / 6 + i)
      ctx.fillRect(x + 15 + Math.cos(a) * (3 + i * 1.4), y + 19 + Math.sin(a) * (4 + i * 2), 2, 2)
    }
    ctx.globalAlpha = 0.25 + 0.15 * Math.sin(frame / 8)
    ctx.fillStyle = zone.accent
    ctx.fillRect(x + 6, y + 6, 20, 26)
    ctx.globalAlpha = 1
  } else {
    ctx.fillStyle = '#3a2e44'
    for (let yy = 8; yy < 32; yy += 4) ctx.fillRect(x + 8, y + yy, 16, 1)
  }
}

function drawGates(ctx, c, r, open, frame) {
  const x = c * TILE,
    y = (r - 1) * TILE
  const bronze = '#8a6430',
    hi = '#c09048',
    dk = '#4a3418'
  ctx.fillStyle = bronze
  ctx.fillRect(x, y, 4, 32)
  ctx.fillRect(x + 28, y, 4, 32)
  ctx.fillRect(x, y, 32, 4)
  ctx.fillStyle = hi
  ctx.fillRect(x, y, 1, 32)
  ctx.fillRect(x + 28, y, 1, 32)
  ctx.fillRect(x, y, 32, 1)
  ctx.fillStyle = dk
  for (let k = 0; k < 7; k++) ctx.fillRect(x + 3 + k * 4, y + 2, 2, 1)
  if (open) {
    const pulse = 0.55 + 0.15 * Math.sin(frame / 10)
    ctx.fillStyle = `rgba(200,206,214,${pulse})`
    ctx.fillRect(x + 4, y + 4, 24, 28)
    ctx.fillStyle = 'rgba(255,255,255,0.5)'
    for (let i = 0; i < 4; i++) {
      const py = y + 30 - ((frame * 0.6 + i * 9) % 26)
      ctx.fillRect(x + 8 + i * 5, py, 1, 2)
    }
    ctx.fillStyle = bronze
    ctx.fillRect(x + 4, y + 4, 3, 28)
    ctx.fillRect(x + 25, y + 4, 3, 28)
    ctx.fillStyle = dk
    ctx.fillRect(x + 6, y + 4, 1, 28)
    ctx.fillRect(x + 25, y + 4, 1, 28)
  } else {
    ctx.fillStyle = '#0a0806'
    ctx.fillRect(x + 4, y + 4, 24, 28)
    ctx.fillStyle = bronze
    for (let bx = x + 6; bx < x + 27; bx += 4) ctx.fillRect(bx, y + 4, 2, 28)
    ctx.fillRect(x + 4, y + 12, 24, 2)
    ctx.fillRect(x + 4, y + 24, 24, 2)
    ctx.fillStyle = dk
    ctx.fillRect(x + 15, y + 4, 2, 28) 
    const glow = 0.45 + 0.35 * Math.sin(frame / 12)
    ctx.fillStyle = `rgba(200,40,24,${glow})` 
    ctx.beginPath()
    ctx.arc(x + 16, y + 18, 4, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = `rgba(255,140,90,${glow})`
    ctx.fillRect(x + 15, y + 17, 2, 2)
  }
}

function drawMinoanDoor(ctx, c, r, open, frame) {
  const x = c * TILE,
    y = (r - 1) * TILE
  ctx.fillStyle = '#d8ccb0'
  ctx.fillRect(x + 6, y - 3, 20, 3)
  ctx.fillRect(x + 6, y - 9, 3, 6)
  ctx.fillRect(x + 23, y - 9, 3, 6)
  ctx.fillRect(x + 5, y - 10, 2, 2)
  ctx.fillRect(x + 25, y - 10, 2, 2)
  ctx.fillStyle = '#1a1414'
  ctx.fillRect(x, y, 32, 4)
  ctx.fillStyle = '#c8a050'
  ctx.fillRect(x, y + 4, 32, 1)
  for (const px of [x + 1, x + 26]) {
    for (let yy = 5; yy < 32; yy++) {
      const half = 2 + Math.round((32 - yy) / 14)
      ctx.fillStyle = '#8a2a20'
      ctx.fillRect(px + 3 - half, y + yy, half * 2, 1)
    }
  }
  if (open) {
    const pulse = 0.6 + 0.15 * Math.sin(frame / 10)
    const grad = ctx.createLinearGradient(0, y + 5, 0, y + 32)
    grad.addColorStop(0, `rgba(240,220,170,${pulse})`)
    grad.addColorStop(1, `rgba(200,150,90,${pulse * 0.6})`)
    ctx.fillStyle = grad
    ctx.fillRect(x + 7, y + 5, 18, 27)
  } else {
    ctx.fillStyle = '#0c0806'
    ctx.fillRect(x + 7, y + 5, 18, 27)
  }
  ctx.fillStyle = open ? '#f0d080' : '#8a6a30'
  ctx.fillRect(x + 15, y + 8, 2, 7)
  ctx.fillRect(x + 11, y + 8, 4, 3)
  ctx.fillRect(x + 17, y + 8, 4, 3)
}

export function drawLabrys(ctx, c, r, frame) {
  const cx = c * TILE + 8,
    cy = r * TILE + 7 + Math.sin(frame / 13 + c) * 1.2
  const w = Math.max(1, Math.round(Math.abs(Math.cos(frame / 20 + c)) * 4))
  ctx.fillStyle = '#5a3a14'
  ctx.fillRect(cx, cy - 4, 1, 11) 
  ctx.fillStyle = '#b8863a'
  ctx.fillRect(cx - w - 1, cy - 4, w + 1, 6)
  ctx.fillRect(cx + 1, cy - 4, w + 1, 6) 
  ctx.fillStyle = '#e8c070'
  ctx.fillRect(cx - w - 1, cy - 4, 1, 6)
  ctx.fillRect(cx + w + 1, cy - 4, 1, 6)
  if (Math.floor(frame / 16 + c) % 6 === 0) {
    ctx.fillStyle = '#fff4c0'
    ctx.fillRect(cx + 1, cy - 3, 1, 1)
  }
}

export function drawTorch(ctx, c, r, frame) {
  const x = c * TILE + 8,
    y = r * TILE + 8
  ctx.fillStyle = '#2a2420'
  ctx.fillRect(x - 1, y, 3, 7)
  ctx.fillRect(x - 3, y + 6, 7, 1)
  ctx.fillStyle = '#4a3a2a'
  ctx.fillRect(x - 2, y - 1, 5, 2)
  const f = frame + c * 13 + r * 7
  const h = 5 + Math.round(Math.sin(f / 3) * 1 + Math.sin(f / 5.3))
  ctx.fillStyle = '#c84a1a'
  ctx.fillRect(x - 2, y - h, 5, h)
  ctx.fillStyle = '#f0a030'
  ctx.fillRect(x - 1, y - h + 1, 3, h - 1)
  ctx.fillStyle = '#fff0b0'
  ctx.fillRect(x, y - h + 2, 1, Math.max(1, h - 3))
}

function drawCaveMouth(ctx, c, r, open, frame) {
  const x = c * TILE,
    y = (r - 1) * TILE
  ctx.fillStyle = '#16171a'
  ctx.beginPath()
  ctx.moveTo(x - 2, y + 32)
  ctx.lineTo(x + 2, y + 8)
  ctx.lineTo(x + 9, y - 2)
  ctx.lineTo(x + 20, y - 4)
  ctx.lineTo(x + 29, y + 4)
  ctx.lineTo(x + 34, y + 32)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#2a2c30'
  ctx.fillRect(x + 4, y + 6, 2, 3)
  ctx.fillRect(x + 25, y + 2, 3, 2)
  const inner = () => {
    ctx.beginPath()
    ctx.moveTo(x + 4, y + 32)
    ctx.lineTo(x + 7, y + 10)
    ctx.lineTo(x + 12, y + 3)
    ctx.lineTo(x + 19, y + 2)
    ctx.lineTo(x + 25, y + 8)
    ctx.lineTo(x + 28, y + 32)
    ctx.closePath()
  }
  if (open) {
    const pulse = 0.55 + 0.12 * Math.sin(frame / 14)
    const grad = ctx.createLinearGradient(0, y, 0, y + 32)
    grad.addColorStop(0, `rgba(215,222,230,${pulse + 0.2})`)
    grad.addColorStop(1, `rgba(150,160,170,${pulse * 0.5})`)
    ctx.fillStyle = grad
    inner()
    ctx.fill()
  } else {
    ctx.fillStyle = '#030304'
    inner()
    ctx.fill()
  }
}

export function drawFruit(ctx, x, y, frame) {
  const cx = Math.round(x),
    cy = Math.round(y + Math.sin(frame / 15 + x) * 1)
  ctx.fillStyle = '#4a6a2a'
  ctx.fillRect(cx, cy - 7, 1, 2)
  ctx.fillRect(cx + 1, cy - 7, 3, 1) 
  ctx.fillStyle = '#7a8a2a'
  ctx.fillRect(cx - 1, cy - 5, 3, 3)
  ctx.fillRect(cx - 3, cy - 2, 7, 5)
  ctx.fillRect(cx - 2, cy + 3, 5, 1)
  ctx.fillStyle = '#c8b84a'
  ctx.fillRect(cx - 2, cy - 1, 2, 2)
  ctx.fillStyle = '#4e5a1c'
  ctx.fillRect(cx + 2, cy, 2, 3)
}

export function drawBoulder(ctx, x, y, angle) {
  const r = 7
  ctx.fillStyle = '#4a4440'
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#6a625a'
  ctx.beginPath()
  ctx.arc(x - 2, y - 2, r - 3, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#2a2622'
  ctx.lineWidth = 1
  for (let k = 0; k < 3; k++) {
    const a = angle + k * 2.1
    ctx.beginPath()
    ctx.moveTo(x + Math.cos(a) * 2, y + Math.sin(a) * 2)
    ctx.lineTo(x + Math.cos(a) * (r - 1), y + Math.sin(a) * (r - 1))
    ctx.stroke()
  }
}

export const WHEEL_R = 26

export function drawWheel(ctx, cx, cy, angle, frame) {
  const fires = []
  ctx.strokeStyle = '#6a4a24'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(cx, cy, WHEEL_R, 0, Math.PI * 2)
  ctx.stroke()
  ctx.strokeStyle = '#a8783a'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.arc(cx, cy, WHEEL_R - 1, 0, Math.PI * 2)
  ctx.stroke()
  for (let k = 0; k < 6; k++) {
    const a = angle + (k * Math.PI) / 3
    ctx.strokeStyle = '#5a3e1e'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx + Math.cos(a) * WHEEL_R, cy + Math.sin(a) * WHEEL_R)
    ctx.stroke()
  }
  ctx.strokeStyle = '#9c9084'
  ctx.lineWidth = 2
  for (const off of [0.7, 2.4, 3.9, 5.5]) {
    const a = angle + off
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx + Math.cos(a) * 9, cy + Math.sin(a) * 9)
    ctx.stroke()
  }
  ctx.fillStyle = '#9c9084'
  ctx.fillRect(cx - 2, cy - 2, 4, 4)
  ctx.fillStyle = '#3a3430'
  ctx.fillRect(cx + Math.cos(angle) * 4 - 1, cy + Math.sin(angle) * 4 - 1, 3, 3)
  
  for (let k = 0; k < 3; k++) {
    const a = angle + (k * Math.PI * 2) / 3
    const fx = cx + Math.cos(a) * WHEEL_R,
      fy = cy + Math.sin(a) * WHEEL_R
    fires.push({ x: fx, y: fy })
    const fl = 0.7 + 0.3 * Math.sin(frame / 3 + k)
    const glow = ctx.createRadialGradient(fx, fy, 1, fx, fy, 12)
    glow.addColorStop(0, `rgba(255,170,60,${0.6 * fl})`)
    glow.addColorStop(1, 'rgba(255,90,20,0)')
    ctx.fillStyle = glow
    ctx.fillRect(fx - 12, fy - 12, 24, 24)
    ctx.fillStyle = '#e8501a'
    ctx.fillRect(fx - 3, fy - 5, 6, 7)
    ctx.fillStyle = '#ffc040'
    ctx.fillRect(fx - 2, fy - 3, 4, 4)
    ctx.fillStyle = '#fff4c0'
    ctx.fillRect(fx - 1, fy - 1, 2, 2)
  }
  return fires
}

export function drawTantalus(ctx, sprites, c, r, frame) {
  const x = c * TILE + TILE / 2,
    y = (r + 1) * TILE
  const anim = Math.floor(frame / 200) % 3 === 2 ? 'stoop' : 'reach'
  const fr = Math.floor(frame / 40) % sprites.tantalus.meta.animations[anim].frames
  drawSprite(ctx, sprites.tantalus, anim, fr, x, y, false)
  ctx.fillStyle = 'rgba(28,56,80,0.75)'
  ctx.fillRect(x - 8, y - 8, 16, 8)
  ctx.fillStyle = 'rgba(120,150,180,0.6)'
  ctx.fillRect(x - 8, y - 8, 16, 1)
}

function drawShoreStone(ctx, c, r, open, frame) {
  const x = c * TILE,
    y = (r + 1) * TILE
  if (open) {
    const pulse = 0.35 + 0.15 * Math.sin(frame / 12)
    const glow = ctx.createRadialGradient(x + 16, y - 6, 2, x + 16, y - 6, 26)
    glow.addColorStop(0, `rgba(220,210,170,${pulse})`)
    glow.addColorStop(1, 'rgba(220,210,170,0)')
    ctx.fillStyle = glow
    ctx.fillRect(x - 10, y - 32, 52, 36)
  }
  ctx.fillStyle = '#4a4844'
  ctx.fillRect(x + 1, y - 7, 30, 7)
  ctx.fillStyle = '#6a6862'
  ctx.fillRect(x + 1, y - 7, 30, 2)
  ctx.fillStyle = '#2e2c2a'
  ctx.fillRect(x + 3, y - 1, 26, 1)
  ctx.fillStyle = open ? '#8a8270' : '#2a2826'
  for (const hx of [x + 5, x + 14, x + 23]) ctx.fillRect(hx, y - 6, 4, 1)
}

export function drawGift(ctx, type, x, y, frame = 0) {
  const cx = Math.round(x),
    cy = Math.round(y)
  if (type === 'shield') {
    ctx.fillStyle = '#6a4a1c'
    ctx.beginPath()
    ctx.arc(cx, cy, 6, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#c8963c'
    ctx.beginPath()
    ctx.arc(cx, cy, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#f0d890'
    ctx.beginPath()
    ctx.arc(cx - 1, cy - 1, 2, 0, Math.PI * 2)
    ctx.fill()
    if (Math.floor(frame / 14) % 6 === 0) {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(cx - 3, cy - 3, 1, 1)
    }
  } else if (type === 'helm') {
    ctx.fillStyle = '#1a1820'
    ctx.fillRect(cx - 4, cy - 4, 8, 6)
    ctx.fillRect(cx - 5, cy - 2, 2, 6)
    ctx.fillRect(cx + 3, cy - 2, 2, 6)
    ctx.fillStyle = '#3a3646'
    ctx.fillRect(cx - 3, cy - 4, 6, 1)
    ctx.fillStyle = '#4a2a6a'
    ctx.fillRect(cx - 1, cy - 7, 2, 3) 
    ctx.fillStyle = `rgba(120,90,180,${0.3 + 0.2 * Math.sin(frame / 10)})`
    ctx.fillRect(cx - 5, cy - 5, 10, 11)
  } else if (type === 'sandals') {
    ctx.fillStyle = '#6a4a2a'
    ctx.fillRect(cx - 5, cy + 2, 7, 2)
    ctx.fillRect(cx - 4, cy - 1, 2, 3)
    ctx.fillRect(cx - 2, cy, 3, 1)
    const flap = Math.floor(frame / 6) % 2
    ctx.fillStyle = '#f0f0f0'
    ctx.fillRect(cx - 6, cy - 2 - flap, 3, 2)
    ctx.fillRect(cx - 7, cy - 4 - flap, 2, 2)
    ctx.fillStyle = '#c8c8d0'
    ctx.fillRect(cx - 5, cy - 1, 2, 1)
  }
}

export function drawStatue(ctx, sprites, c, r, variant = 0) {
  drawSprite(ctx, sprites.statues, 'poses', variant % 4, c * TILE + TILE / 2, (r + 1) * TILE, false)
}

export function drawMedusa(ctx, sprites, x, y, dir, state, frame) {
  const fr = Math.floor(frame / (state === 'gaze' ? 8 : 14)) % sprites.medusa.meta.animations[state].frames
  drawSprite(ctx, sprites.medusa, state, fr, x, y, dir < 0)
}

export function drawGaze(ctx, ex, ey, dir, range, strength, frame) {
  ctx.save()
  const grad = ctx.createRadialGradient(ex, ey, 2, ex, ey, range)
  grad.addColorStop(0, `rgba(210,255,120,${0.28 * strength})`)
  grad.addColorStop(1, 'rgba(210,255,120,0)')
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.moveTo(ex, ey)
  const a0 = dir > 0 ? -Math.PI / 4 : Math.PI - Math.PI / 4
  ctx.arc(ex, ey, range, a0, a0 + Math.PI / 2)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = `rgba(240,255,170,${0.6 + 0.4 * Math.sin(frame / 3)})`
  ctx.fillRect(ex - 1, ey - 1, 2, 2)
  ctx.restore()
}

export function drawShip(ctx, x, waterY) {
  const hull = '#2a1e14',
    hi = '#4a3624'
  ctx.fillStyle = hull
  ctx.beginPath()
  ctx.moveTo(x - 90, waterY - 10)
  ctx.lineTo(x, waterY - 10)
  ctx.lineTo(x + 14, waterY - 24)
  ctx.lineTo(x + 16, waterY - 20)
  ctx.lineTo(x + 6, waterY + 4)
  ctx.lineTo(x - 90, waterY + 4)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = hi
  ctx.fillRect(x - 90, waterY - 10, 92, 2)
  ctx.fillStyle = '#e8e0cc'
  ctx.fillRect(x - 6, waterY - 6, 5, 3) 
  ctx.fillStyle = '#1a1014'
  ctx.fillRect(x - 4, waterY - 6, 2, 3)
  ctx.fillStyle = '#5a2a20'
  ctx.fillRect(x - 60, waterY - 70, 2, 60) 
  ctx.fillStyle = 'rgba(190,170,140,0.85)'
  ctx.beginPath()
  ctx.moveTo(x - 82, waterY - 66)
  ctx.lineTo(x - 36, waterY - 66)
  ctx.lineTo(x - 40, waterY - 22)
  ctx.lineTo(x - 78, waterY - 22)
  ctx.closePath()
  ctx.fill()
}

export const SEA = { low: 296, mid: 264, high: 216, cycle: 420 }
const SEA_KEYS = [
  [0, 'mid'],
  [60, 'mid'],
  [100, 'low'],
  [220, 'low'],
  [250, 'high'],
  [330, 'high'],
  [390, 'mid'],
  [420, 'mid'],
]
export const SEA_DRAIN = 60,
  SEA_SURGE = 220
export function seaLevel(t) {
  t = ((t % SEA.cycle) + SEA.cycle) % SEA.cycle
  for (let i = 1; i < SEA_KEYS.length; i++) {
    const [t1, k1] = SEA_KEYS[i],
      [t0, k0] = SEA_KEYS[i - 1]
    if (t <= t1) {
      const u = (t - t0) / (t1 - t0),
        e = u * u * (3 - 2 * u)
      return SEA[k0] + (SEA[k1] - SEA[k0]) * e
    }
  }
  return SEA.mid
}
export function seaPhase(t) {
  t = ((t % SEA.cycle) + SEA.cycle) % SEA.cycle
  if (t >= 60 && t < 220) return 'drain'
  if (t >= 220 && t < 330) return 'surge'
  return null
}

export const SONG_RANGE = 18 * TILE

export const SCYLLA = { cycle: 220, rest: 90, windup: 22, strike: 12, hold: 30 }
export function scyllaAnchor(cave) {
  return { x: cave.c * TILE + 24, y: (cave.r - 1) * TILE + 10 }
}
export function headReach(t) {
  const S = SCYLLA
  t = ((t % S.cycle) + S.cycle) % S.cycle
  const a = S.rest,
    b = a + S.windup,
    c = b + S.strike,
    d = c + S.hold
  if (t < a) return { k: 0.12 + 0.03 * Math.sin(t / 11), bite: false, gape: 0.1, phase: 'rest' }
  if (t < b) {
    const u = (t - a) / S.windup
    return { k: 0.12 - 0.1 * u, bite: false, gape: u, phase: 'windup' }
  }
  if (t < c) {
    const u = (t - b) / S.strike,
      k = 0.02 + 0.98 * u * u
    return { k, bite: k > 0.75, gape: 1, phase: 'strike' }
  }
  if (t < d) return { k: 1, bite: true, gape: 0.6 + 0.4 * Math.sin((t - c) / 2), phase: 'hold' }
  const u = (t - d) / (S.cycle - d)
  return { k: 1 - 0.88 * u, bite: false, gape: 0.3 * (1 - u), phase: 'withdraw' }
}
export function headPos(anchor, target, k) {
  return { x: anchor.x + (target.x - anchor.x) * k, y: anchor.y + (target.y - anchor.y) * k }
}

export function drawSea(ctx, seaY, frame, cols, whirl = null, phase = null) {
  const y0 = Math.round(seaY)
  for (const [a, b] of cols) {
    const x0 = a * TILE,
      x1 = (b + 1) * TILE
    const grad = ctx.createLinearGradient(0, y0 - 4, 0, VIEW_H)
    grad.addColorStop(0, 'rgba(40,70,78,0.92)')
    grad.addColorStop(1, 'rgba(8,16,22,0.97)')
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.moveTo(x0, VIEW_H)
    for (let x = x0; x <= x1; x += 4)
      ctx.lineTo(x, y0 + Math.sin((x + frame * 1.6) / 11) * 2 + Math.sin((x - frame) / 5) * 0.8)
    ctx.lineTo(x1, VIEW_H)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = 'rgba(210,225,220,0.55)'
    for (let x = x0; x < x1; x += 3) {
      const wy = y0 + Math.sin((x + frame * 1.6) / 11) * 2 + Math.sin((x - frame) / 5) * 0.8
      if ((x * 7 + Math.floor(frame / 6)) % 5 < 2) ctx.fillRect(x, Math.round(wy) - 1, 2, 1)
    }
    if (phase === 'surge') {
      ctx.fillStyle = 'rgba(230,240,235,0.6)'
      for (let k = 0; k < (x1 - x0) / 8; k++) {
        const x = x0 + ((k * 37 + frame * 3) % (x1 - x0))
        ctx.fillRect(x, y0 - 2 - ((k * 13 + frame) % 6), 2, 2)
      }
    }
  }
  if (whirl) {
    const spin = frame * (phase === 'drain' ? 0.12 : 0.04)
    const strength = phase === 'drain' ? 1 : 0.45
    ctx.save()
    ctx.translate(whirl.x, y0 + 3)
    ctx.scale(1, 0.3)
    for (let k = 0; k < 5; k++) {
      ctx.strokeStyle = `rgba(200,220,215,${(0.12 + 0.08 * k) * strength})`
      ctx.lineWidth = 2
      ctx.beginPath()
      const r = 6 + k * 7
      ctx.arc(0, 0, r, spin + k, spin + k + Math.PI * 1.2)
      ctx.stroke()
    }
    ctx.fillStyle = `rgba(0,0,0,${0.5 * strength})`
    ctx.beginPath()
    ctx.arc(0, 0, 6 * strength + 2, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
}

export function drawShipDeck(ctx, x, deckY, w, frame, ropes = 0, total = 0) {
  const y = Math.round(deckY)
  const mastX = x + Math.round(w / 2)
  ctx.fillStyle = '#3a2418'
  ctx.fillRect(mastX - 1, y - 78, 3, 78)
  ctx.fillStyle = '#2e1c12'
  ctx.fillRect(mastX - 30, y - 72, 60, 3)
  ctx.fillStyle = '#a89878'
  for (let k = -28; k < 28; k += 4) ctx.fillRect(mastX + k, y - 69 + (k % 8 === 0 ? 1 : 0), 4, 4)
  ctx.strokeStyle = 'rgba(120,100,80,0.8)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(mastX, y - 78)
  ctx.lineTo(x + 6, y - 2)
  ctx.moveTo(mastX, y - 78)
  ctx.lineTo(x + w - 10, y - 2)
  ctx.stroke()
  ctx.fillStyle = '#16100e'
  ctx.beginPath()
  ctx.moveTo(x - 6, y - 14)
  ctx.quadraticCurveTo(x - 2, y, x + 8, y + 2)
  ctx.lineTo(x + w - 10, y + 2)
  ctx.lineTo(x + w + 6, y - 16)
  ctx.lineTo(x + w + 9, y - 13)
  ctx.lineTo(x + w - 2, y + 26)
  ctx.lineTo(x + 6, y + 26)
  ctx.quadraticCurveTo(x - 6, y + 14, x - 6, y - 14)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#3a2a20'
  ctx.fillRect(x, y, w, 2)
  ctx.fillStyle = '#5a3a28'
  ctx.fillRect(x, y, w, 1)
  ctx.fillStyle = '#7a1a14'
  ctx.fillRect(x + 4, y + 9, w - 12, 2) 
  ctx.fillStyle = '#0a0808'
  for (let k = x + 10; k < x + w - 14; k += 10) ctx.fillRect(k, y + 5, 3, 2)
  ctx.fillStyle = '#e8e0cc'
  ctx.fillRect(x + w - 12, y + 4, 6, 3)
  ctx.fillStyle = '#1a1014'
  ctx.fillRect(x + w - 10, y + 4, 2, 3)
  for (let k = 0; k < ropes; k++) drawRopeCoil(ctx, mastX + (k % 2 ? 7 : -6), y - 3 - Math.floor(k / 2) * 4)
  if (total && ropes < total && Math.floor(frame / 30) % 2) {
    ctx.fillStyle = 'rgba(240,220,160,0.5)'
    ctx.fillRect(mastX - 4, y - 40, 9, 1)
  }
}

export function drawRopeCoil(ctx, x, y) {
  const cx = Math.round(x),
    cy = Math.round(y)
  ctx.fillStyle = '#5a3c1c'
  ctx.fillRect(cx - 5, cy - 2, 10, 5)
  ctx.fillStyle = '#a07a44'
  ctx.fillRect(cx - 4, cy - 3, 8, 1)
  ctx.fillRect(cx - 5, cy - 1, 10, 1)
  ctx.fillRect(cx - 4, cy + 1, 8, 1)
  ctx.fillStyle = '#c89a5a'
  ctx.fillRect(cx - 2, cy - 3, 3, 1)
}

export function drawRope(ctx, c, r, frame) {
  const bob = Math.sin(frame / 20 + c) > 0.6 ? 1 : 0
  drawRopeCoil(ctx, c * TILE + 8, (r + 1) * TILE - 5 - bob)
  ctx.fillStyle = '#a07a44'
  ctx.fillRect(c * TILE + 12, (r + 1) * TILE - 4 - bob, 1, 4)
}

export function drawOar(ctx, c, r, frame) {
  const x = c * TILE,
    y = (r + 1) * TILE - 3
  const glint = Math.floor(frame / 40 + c) % 6 === 0
  ctx.fillStyle = '#3a2614'
  ctx.fillRect(x - 6, y - 1, 22, 3)
  ctx.fillStyle = '#8a6438'
  ctx.fillRect(x - 6, y - 1, 22, 1)
  ctx.fillStyle = '#5a3c1c'
  ctx.fillRect(x + 14, y - 3, 8, 6)
  ctx.fillStyle = glint ? '#c8a070' : '#7a5630'
  ctx.fillRect(x + 15, y - 2, 6, 1)
}

export function drawOarOnDeck(ctx, x, y, len) {
  ctx.fillStyle = '#5a3c1c'
  ctx.fillRect(Math.round(x), Math.round(y), len, 2)
  ctx.fillStyle = '#8a6438'
  ctx.fillRect(Math.round(x), Math.round(y), len, 1)
}

export function drawOarCarried(ctx, x, y, dir, n) {
  for (let k = 0; k < Math.min(n, 4); k++) {
    const yy = Math.round(y - k * 2)
    ctx.fillStyle = '#5a3c1c'
    ctx.fillRect(Math.round(x - 12), yy, 24, 2)
    ctx.fillStyle = '#8a6438'
    ctx.fillRect(Math.round(x - 12), yy, 24, 1)
    ctx.fillStyle = '#4a3018'
    ctx.fillRect(Math.round(dir < 0 ? x + 8 : x - 14), yy - 2, 6, 5)
  }
}

export function drawWax(ctx, c, r, frame) {
  const x = c * TILE + 8,
    y = (r + 1) * TILE - 4
  const glow = 0.25 + 0.15 * Math.sin(frame / 12 + c)
  ctx.fillStyle = `rgba(255,220,120,${glow})`
  ctx.fillRect(x - 6, y - 7, 12, 9)
  ctx.fillStyle = '#8a6418'
  ctx.fillRect(x - 5, y - 4, 10, 5)
  ctx.fillStyle = '#e8c050'
  ctx.fillRect(x - 4, y - 5, 8, 4)
  ctx.fillStyle = '#c89a30'
  ctx.fillRect(x - 3, y - 4, 1, 1)
  ctx.fillRect(x, y - 3, 1, 1)
  ctx.fillRect(x + 2, y - 4, 1, 1)
}

export function drawSiren(ctx, c, r, frame, dir = 1, singing = true) {
  const x = c * TILE + TILE,
    y = (r + 1) * TILE
  ctx.save()
  ctx.translate(x, 0)
  if (dir < 0) ctx.scale(-1, 1)
  ctx.fillStyle = '#c8c0a8'
  ctx.fillRect(-14, y - 2, 7, 2)
  ctx.fillRect(6, y - 2, 8, 2)
  ctx.fillRect(-4, y - 3, 3, 3)
  ctx.fillStyle = '#e0d8c0'
  ctx.fillRect(9, y - 5, 4, 3)
  ctx.fillStyle = '#2a2420'
  ctx.fillRect(10, y - 4, 1, 1)
  ctx.fillStyle = '#3a3634'
  ctx.fillRect(-8, y - 6, 16, 6)
  ctx.fillStyle = '#4e4a46'
  ctx.fillRect(-8, y - 6, 16, 1)
  ctx.fillStyle = '#c8a050'
  ctx.fillRect(-3, y - 7, 2, 2)
  ctx.fillRect(2, y - 7, 2, 2)
  ctx.fillStyle = '#3a2a22'
  ctx.beginPath()
  ctx.moveTo(-10, y - 8)
  ctx.lineTo(-4, y - 12)
  ctx.lineTo(-6, y - 7)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#5a4030'
  ctx.beginPath()
  ctx.ellipse(0, y - 13, 6, 6, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#7a5a40'
  ctx.fillRect(1, y - 16, 3, 5)
  const lift = singing ? Math.sin(frame / 18) * 3 : 0
  ctx.fillStyle = '#4a3428'
  ctx.beginPath()
  ctx.moveTo(-3, y - 17)
  ctx.lineTo(-14, y - 24 - lift)
  ctx.lineTo(-12, y - 14)
  ctx.lineTo(-4, y - 9)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#6a4c38'
  for (let k = 0; k < 3; k++) ctx.fillRect(-12 + k * 3, y - 20 - lift + k * 2, 2, 5)
  ctx.fillStyle = '#1e1614'
  ctx.fillRect(-1, y - 27, 7, 9)
  ctx.fillRect(-2, y - 22, 3, 7)
  ctx.fillStyle = '#d8b8a0'
  ctx.fillRect(1, y - 26, 5, 6)
  ctx.fillRect(2, y - 20, 3, 2)
  ctx.fillStyle = '#1e1614'
  ctx.fillRect(0, y - 27, 7, 2)
  ctx.fillStyle = '#2a1a18'
  ctx.fillRect(4, y - 24, 1, 1)
  const open = singing && Math.floor(frame / 14) % 3 !== 0
  ctx.fillStyle = '#5a1a1a'
  ctx.fillRect(4, y - 22, 2, open ? 2 : 1)
  ctx.restore()
  if (singing) {
    for (let k = 0; k < 3; k++) {
      const t = (frame + k * 40 + c * 17) % 120
      ctx.fillStyle = `rgba(230,200,255,${0.5 * (1 - t / 120)})`
      ctx.fillRect(
        Math.round(x + dir * (6 + t * 0.5)),
        Math.round(y - 24 - t * 0.15 + Math.sin((t + k * 9) / 8) * 3),
        2,
        1,
      )
    }
  }
}

export function drawScyllaCave(ctx, c, r, frame) {
  const x = c * TILE,
    top = (r - 2) * TILE
  ctx.fillStyle = '#050405'
  ctx.beginPath()
  ctx.moveTo(x + 2, top + 48)
  ctx.quadraticCurveTo(x, top + 4, x + 24, top + 2)
  ctx.quadraticCurveTo(x + 48, top + 4, x + 46, top + 48)
  ctx.closePath()
  ctx.fill()
  const breathe = Math.sin(frame / 40) * 1.5
  ctx.fillStyle = '#18201c'
  ctx.beginPath()
  ctx.ellipse(x + 26, top + 26, 15 + breathe, 12 + breathe, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#232e28'
  ctx.beginPath()
  ctx.ellipse(x + 23, top + 22, 9, 6, -0.3, 0, Math.PI * 2)
  ctx.fill()
  for (let k = 0; k < 5; k++) {
    ctx.fillStyle = '#2c3a33'
    ctx.fillRect(x + 16 + k * 4, top + 17 + (k % 2) * 3, 2, 2)
  }
  ctx.strokeStyle = '#2a3430'
  ctx.lineWidth = 1
  for (let k = 0; k < 12; k++) {
    const fx = x + 6 + k * 3.2,
      sway = Math.sin(frame / 17 + k * 1.3) * 2
    const len = 9 + ((k * 7) % 5)
    ctx.beginPath()
    ctx.moveTo(fx, top + 44)
    ctx.quadraticCurveTo(fx + sway, top + 44 + len / 2, fx + sway * 1.5, top + 44 + len)
    ctx.stroke()
    ctx.fillStyle = '#3a4640'
    ctx.fillRect(Math.round(fx + sway * 1.5) - 1, top + 44 + len, 2, 1)
  }
  ctx.strokeStyle = '#2a2826'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x + 2, top + 48)
  ctx.quadraticCurveTo(x, top + 4, x + 24, top + 2)
  ctx.quadraticCurveTo(x + 48, top + 4, x + 46, top + 48)
  ctx.stroke()
}

function neckPoint(a, ctrl, p, u) {
  const v = 1 - u
  return { x: v * v * a.x + 2 * v * u * ctrl.x + u * u * p.x, y: v * v * a.y + 2 * v * u * ctrl.y + u * u * p.y }
}

export function drawScyllaHead(ctx, anchor, pos, gape = 0, frame = 0, idx = 0) {
  const len = Math.hypot(pos.x - anchor.x, pos.y - anchor.y)
  const sway = Math.sin(frame / 23 + idx * 1.7) * Math.min(14, 4 + len * 0.08)
  const ctrl = {
    x: (anchor.x + pos.x) / 2 + sway,
    y: Math.max(anchor.y, pos.y) + 10 + len * 0.15 + Math.cos(frame / 29 + idx) * 4,
  }
  const n = Math.max(6, Math.ceil(len / 3))
  const pts = []
  for (let i = 0; i <= n; i++) pts.push(neckPoint(anchor, ctrl, pos, i / n))
  const rad = (i) => 5.5 - 2 * (i / n)
  ctx.fillStyle = '#0c120f'
  for (let i = 0; i < pts.length; i++) {
    ctx.beginPath()
    ctx.arc(pts[i].x, pts[i].y, rad(i) + 1, 0, Math.PI * 2)
    ctx.fill()
  }
  for (let i = 0; i < pts.length; i++) {
    ctx.fillStyle = i % 3 === 0 ? '#3a4c43' : '#455a4f'
    ctx.beginPath()
    ctx.arc(pts[i].x, pts[i].y, rad(i), 0, Math.PI * 2)
    ctx.fill()
  }
  for (let i = 1; i < pts.length; i += 2) {
    ctx.fillStyle = '#7a8a6e'
    ctx.fillRect(Math.round(pts[i].x) - 1, Math.round(pts[i].y + rad(i) * 0.5), 2, 1)
    ctx.fillStyle = '#5e7466'
    ctx.fillRect(Math.round(pts[i].x) - 1, Math.round(pts[i].y - rad(i) * 0.6), 2, 1)
  }
  const prev = pts[Math.max(0, pts.length - 3)]
  const ang = Math.atan2(pos.y - prev.y, pos.x - prev.x)
  const flip = Math.cos(ang) < 0
  ctx.save()
  ctx.translate(pos.x, pos.y)
  ctx.rotate(ang)
  if (flip) ctx.scale(1, -1)
  const g = 1 + gape * 6 
  ctx.fillStyle = '#0c120f'
  ctx.beginPath()
  ctx.moveTo(-7, 2)
  ctx.lineTo(13, 1 + g)
  ctx.lineTo(13, 4 + g)
  ctx.lineTo(2, 7)
  ctx.lineTo(-7, 6)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#4a5e52'
  ctx.beginPath()
  ctx.moveTo(-6, 3)
  ctx.lineTo(12, 2 + g)
  ctx.lineTo(12, 3 + g)
  ctx.lineTo(2, 6)
  ctx.lineTo(-6, 5)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#5a0e10'
  ctx.beginPath()
  ctx.moveTo(-5, 0)
  ctx.lineTo(12, -1 - g * 0.6)
  ctx.lineTo(12, 1 + g)
  ctx.lineTo(-5, 2)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#0c120f'
  ctx.beginPath()
  ctx.moveTo(-9, -1)
  ctx.lineTo(-6, -8)
  ctx.lineTo(4, -8)
  ctx.lineTo(15, -2 - g * 0.6)
  ctx.lineTo(14, 0 - g * 0.6)
  ctx.lineTo(-6, 2)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#4e6457'
  ctx.beginPath()
  ctx.moveTo(-8, -1)
  ctx.lineTo(-5, -7)
  ctx.lineTo(4, -7)
  ctx.lineTo(14, -2 - g * 0.6)
  ctx.lineTo(13, -1 - g * 0.6)
  ctx.lineTo(-6, 1)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#6e8676'
  ctx.fillRect(-4, -7, 8, 1)
  ctx.fillStyle = '#26342c'
  for (const [sx, h] of [
    [-6, 4],
    [-3, 5],
    [0, 4],
    [3, 3],
  ]) {
    ctx.beginPath()
    ctx.moveTo(sx, -7)
    ctx.lineTo(sx + 1, -7 - h)
    ctx.lineTo(sx + 3, -7)
    ctx.closePath()
    ctx.fill()
  }
  ctx.fillStyle = '#ece6d6'
  for (let row = 0; row < 3; row++) {
    const inset = row * 3
    for (let tx = -2 + inset; tx < 12; tx += 2) {
      const tUp = -1 - g * 0.6 * ((tx + 5) / 17) + row * 0.6
      const tLo = 1 + g * ((tx + 5) / 17) - row * 0.6
      ctx.fillRect(Math.round(tx), Math.round(tUp), 1, 2)
      ctx.fillRect(Math.round(tx), Math.round(tLo) - 1, 1, 2)
    }
  }
  const glow = 0.7 + 0.3 * Math.sin(frame / 5 + idx)
  ctx.fillStyle = `rgba(255,210,60,${glow})`
  ctx.fillRect(-2, -5, 4, 2)
  ctx.fillStyle = '#1a0a04'
  ctx.fillRect(0, -5, 1, 2)
  ctx.restore()
}

export const BAND = { snapAfter: 3, reweave: 420 }
export const SPIDER = { cycle: 240, rest: 100, drop: 14, hang: 50, top: 6 }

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

export function drawSpider(ctx, x, topY, y, frame, phase = 'rest') {
  ctx.strokeStyle = 'rgba(220,215,230,0.55)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(x + 0.5, topY)
  ctx.lineTo(x + 0.5, y - 4)
  ctx.stroke()
  const wiggle = phase === 'climb' ? Math.sin(frame / 2) : phase === 'drop' ? 0 : Math.sin(frame / 8) * 0.5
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

export function drawShuttle(ctx, x, y, dir, minX, maxX, frame) {
  ctx.fillStyle = 'rgba(140,110,60,0.45)'
  ctx.fillRect(Math.round(minX - 8), Math.round(y + 4), Math.round(maxX - minX + 16), 1)
  ctx.fillStyle = 'rgba(180,140,70,0.7)'
  ctx.fillRect(Math.round(minX - 9), Math.round(y + 2), 2, 4)
  ctx.fillRect(Math.round(maxX + 7), Math.round(y + 2), 2, 4)
  ctx.strokeStyle = 'rgba(168,106,172,0.6)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(x - dir * 7, y)
  ctx.quadraticCurveTo(x - dir * 18, y + 2 + Math.sin(frame / 5), x - dir * 30, y + 3)
  ctx.stroke()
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

export function drawLoom(ctx, c, r, frame, filled = 0, total = 5, weaving = true) {
  const x = c * TILE,
    base = (r + 1) * TILE,
    w = 5 * TILE,
    top = base - 4 * TILE
  ctx.fillStyle = '#2e2018'
  ctx.fillRect(x + 2, top, 4, base - top)
  ctx.fillRect(x + w - 6, top, 4, base - top)
  ctx.fillRect(x, top, w, 4)
  ctx.fillStyle = '#4a3424'
  ctx.fillRect(x + 2, top, 1, base - top)
  ctx.fillRect(x + w - 6, top, 1, base - top)
  ctx.fillRect(x, top, w, 1)
  const tx = x + 8,
    ty = top + 6,
    tw = w - 16,
    th = 38
  ctx.fillStyle = '#2a2a2e'
  ctx.fillRect(tx, ty, tw, th)
  ctx.fillStyle = 'rgba(160,160,170,0.25)'
  for (let k = tx; k < tx + tw; k += 2) ctx.fillRect(k, ty, 1, th)
  const stripW = tw / total
  for (let i = 0; i < filled; i++) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(tx + i * stripW, ty, Math.ceil(stripW), th)
    ctx.clip()
    ctx.fillStyle = '#3a0e40'
    ctx.fillRect(tx, ty, tw, th)
    ctx.fillStyle = '#1e3a6a'
    ctx.fillRect(tx, ty + th - 10, tw, 10) 
    ctx.fillStyle = '#4a6aa8'
    for (let k = 0; k < tw; k += 6) ctx.fillRect(tx + k, ty + th - 10 + ((k / 6) % 2), 4, 1)
    ctx.fillStyle = '#e8e0d0' 
    ctx.fillRect(tx + 18, ty + 18, 26, 9)
    ctx.fillRect(tx + 40, ty + 13, 8, 8)
    ctx.fillRect(tx + 46, ty + 11, 2, 3)
    ctx.fillRect(tx + 41, ty + 11, 2, 3)
    ctx.fillRect(tx + 19, ty + 27, 3, 4)
    ctx.fillRect(tx + 38, ty + 27, 3, 4)
    ctx.fillStyle = '#c8a050'
    ctx.fillRect(tx + 26, ty + 10, 6, 9)
    ctx.fillStyle = '#2a1a14'
    ctx.fillRect(tx + 26, ty + 8, 6, 3) 
    ctx.fillStyle = '#c8a040'
    ctx.fillRect(tx, ty, tw, 2)
    ctx.fillRect(tx, ty + th - 2, tw, 2) 
    ctx.fillStyle = '#4a7a3a'
    for (let k = 2; k < tw; k += 5) ctx.fillRect(tx + k, ty + 2, 2, 2) // ivy
    ctx.restore()
  }
  ctx.strokeStyle = '#1a1210'
  ctx.lineWidth = 1
  ctx.strokeRect(tx - 0.5, ty - 0.5, tw + 1, th + 1)
  
  ctx.fillStyle = 'rgba(200,190,200,0.35)'
  for (let k = tx + 1; k < tx + tw; k += 3) ctx.fillRect(k, ty + th, 1, 10)
  ctx.fillStyle = '#3a2e28'
  for (let k = tx + 2; k < tx + tw - 2; k += 7) ctx.fillRect(k, ty + th + 10, 4, 4)
  if (weaving) drawArachneFigure(ctx, x + w - 2, base, frame, true)
}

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
  ctx.fillRect(-1, seated ? -20 : -24, 8, seated ? 12 : 18) 
  ctx.fillStyle = '#8a6420'
  ctx.fillRect(-1, seated ? -12 : -12, 8, 1)
  ctx.fillStyle = '#d4a888'
  ctx.fillRect(-4 + reach, seated ? -17 : -21, 5, 2) 
  ctx.fillStyle = '#d4a888'
  ctx.fillRect(1, seated ? -25 : -29, 5, 5) 
  ctx.fillStyle = '#1a100c'
  ctx.fillRect(1, seated ? -26 : -30, 6, 2)
  ctx.fillRect(5, seated ? -25 : -29, 3, 8)
  ctx.restore()
}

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
  ctx.fillRect(-5, -26, 10, 26) 
  ctx.fillStyle = '#9a9eb0'
  ctx.fillRect(-5, -10, 10, 1)
  ctx.fillRect(-1, -26, 2, 26)
  ctx.fillStyle = '#c8a040'
  ctx.fillRect(-5, -26, 10, 7) 
  ctx.fillStyle = '#5a6a3a'
  ctx.fillRect(-1, -24, 2, 2) 
  ctx.fillStyle = '#d4b090'
  ctx.fillRect(-2, -32, 5, 6) 
  ctx.fillStyle = '#8a8e9a'
  ctx.fillRect(-3, -35, 7, 4)
  ctx.fillRect(-3, -31, 2, 3) 
  ctx.fillStyle = '#8a2a1a'
  ctx.fillRect(-4, -39, 9, 3)
  ctx.fillRect(-5, -38, 2, 5) 
  ctx.fillStyle = '#a8b8d8'
  ctx.fillRect(1, -30, 1, 1) 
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

export const STARLIGHT = { lit: 600, warn: 120 }
export const LADON = { cycle: 300, warn: 40, breathe: 90 }
export const BRAMBLE = { grow: 90, wither: 30, max: 5 }
export const ATLAS = { every: 900, shake: 90 }

export function drawStarlightRun(ctx, c0, c1, r, group, litT, frame) {
  const x0 = c0 * TILE,
    x1 = (c1 + 1) * TILE,
    y = r * TILE
  const col = group ? [232, 208, 128] : [200, 216, 240]
  const warn = litT > 0 && litT < STARLIGHT.warn && Math.floor(frame / 6) % 2 === 0
  if (litT > 0 && !warn) {
    const g = ctx.createLinearGradient(0, y - 2, 0, y + 7)
    g.addColorStop(0, `rgba(${col},0.0)`)
    g.addColorStop(0.4, `rgba(${col},0.75)`)
    g.addColorStop(1, `rgba(${col},0.1)`)
    ctx.fillStyle = g
    ctx.fillRect(x0, y - 2, x1 - x0, 9)
    ctx.fillStyle = `rgba(${col},0.95)`
    ctx.fillRect(x0, y, x1 - x0, 1)
    for (let x = x0 + 2; x < x1; x += 5) {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(x + (((frame >> 3) + x) % 3), y + 2, 1, 1)
    }
  } else {
    for (let x = x0 + 2; x < x1; x += 6) {
      const tw = 0.25 + 0.25 * Math.sin(frame / 20 + x)
      ctx.fillStyle = `rgba(${col},${warn ? 0.6 : tw})`
      ctx.fillRect(x, y + 2, 1, 1)
    }
  }
}

export function drawDial(ctx, c, r, group, litT, frame) {
  const x = c * TILE + 8,
    base = (r + 1) * TILE
  const col = group ? '#e8d080' : '#c8d8f0'
  ctx.fillStyle = '#4a4650'
  ctx.fillRect(x - 6, base - 9, 12, 9)
  ctx.fillStyle = '#6a6672'
  ctx.fillRect(x - 6, base - 9, 12, 1)
  ctx.fillRect(x - 7, base - 11, 14, 2)
  const turn = litT > 0 ? (STARLIGHT.lit - litT) / 20 : 0
  ctx.save()
  ctx.translate(x, base - 16)
  ctx.rotate(turn)
  ctx.fillStyle = litT > 0 ? col : '#5a5662'
  ctx.beginPath()
  ctx.arc(0, 0, 5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#2a2632'
  ctx.beginPath()
  ctx.arc(2, -1, 4, 0, Math.PI * 2)
  ctx.fill() 
  ctx.restore()
  if (litT > 0) {
    const g = ctx.createRadialGradient(x, base - 16, 1, x, base - 16, 14)
    g.addColorStop(0, group ? 'rgba(232,208,128,0.35)' : 'rgba(200,216,240,0.35)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - 14, base - 30, 28, 28)
  }
}

export function drawBramble(ctx, x0, dir, y, len, frame) {
  if (len <= 0) return
  const xa = dir > 0 ? x0 : x0 - len
  for (let x = 0; x < len; x += 3) {
    const xx = Math.round(xa + x),
      h = 6 + ((x * 7) % 5) + Math.sin(frame / 30 + x) * 0.8
    ctx.strokeStyle = '#2a3a1c'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(xx, y)
    ctx.quadraticCurveTo(xx + 2, y - h * 0.6, xx + 1, y - h)
    ctx.stroke()
    ctx.fillStyle = '#c8b890'
    ctx.fillRect(xx + 2, y - Math.round(h * 0.5), 1, 1)
    ctx.fillRect(xx - 1, y - Math.round(h * 0.8), 1, 1) 
  }
  ctx.fillStyle = '#4a5a2a'
  const tip = dir > 0 ? xa + len : xa
  ctx.fillRect(Math.round(tip) - 1, y - 4, 2, 2)
}

export function drawApple(ctx, c, r, frame) {
  const x = c * TILE + 8,
    y = (r + 1) * TILE - 6 + Math.sin(frame / 25 + c) * 0.8
  const g = ctx.createRadialGradient(x, y, 1, x, y, 12)
  g.addColorStop(0, `rgba(255,220,100,${0.35 + 0.1 * Math.sin(frame / 12)})`)
  g.addColorStop(1, 'rgba(255,220,100,0)')
  ctx.fillStyle = g
  ctx.fillRect(x - 12, y - 12, 24, 24)
  drawAppleAt(ctx, x, y)
}
export function drawAppleAt(ctx, x, y) {
  const cx = Math.round(x),
    cy = Math.round(y)
  ctx.fillStyle = '#8a5a10'
  ctx.beginPath()
  ctx.arc(cx, cy, 4, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#e8b830'
  ctx.beginPath()
  ctx.arc(cx, cy, 3.4, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#fff0a0'
  ctx.fillRect(cx - 2, cy - 2, 1, 2)
  ctx.fillStyle = '#4a3010'
  ctx.fillRect(cx, cy - 6, 1, 3)
  ctx.fillStyle = '#3a6a2a'
  ctx.fillRect(cx + 1, cy - 6, 3, 2)
}

export function drawPedestal(ctx, c, r, frame, apples = 0) {
  const x = c * TILE + 8,
    base = (r + 1) * TILE
  ctx.fillStyle = '#5a5662'
  ctx.fillRect(x - 7, base - 4, 14, 4)
  ctx.fillRect(x - 4, base - 20, 8, 16)
  ctx.fillRect(x - 8, base - 24, 16, 4)
  ctx.fillStyle = '#7a7684'
  ctx.fillRect(x - 8, base - 24, 16, 1)
  ctx.fillRect(x - 4, base - 20, 1, 16)
  for (let k = 0; k < apples; k++) drawAppleAt(ctx, x - 4 + k * 4, base - 28 - (k === 1 ? 2 : 0))
}

export function drawTreeCrown(ctx, x0, w, yTop, yBase, groundY, frame) {
  ctx.fillStyle = '#22160e'
  for (const side of [-1, 1]) {
    const ex = side < 0 ? x0 : x0 + w
    ctx.beginPath()
    ctx.moveTo(ex - side * 10, yBase)
    ctx.quadraticCurveTo(ex + side * 4, yBase + 10, ex + side * 22, groundY)
    ctx.lineTo(ex + side * 8, groundY)
    ctx.quadraticCurveTo(ex - side * 2, yBase + 16, ex - side * 18, yBase)
    ctx.closePath()
    ctx.fill()
  }
  ctx.fillStyle = '#3a2818'
  ctx.fillRect(x0 + 6, yBase, w - 12, 3)
  const rand = seeded(x0 * 31 + yTop)
  const clusters = []
  for (let k = 0; k < 46; k++) {
    const u = rand()
    const y = yTop - 18 + u * (yBase - yTop) * 0.62
    const spread = 40 + (1 - Math.abs(u - 0.35)) * 70
    clusters.push([x0 + w / 2 + (rand() - 0.5) * spread * 2, y, 8 + rand() * 9])
  }
  for (const [cx, cy, r] of clusters) {
    ctx.fillStyle = 'rgba(14,30,18,0.9)'
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fill()
  }
  for (const [cx, cy, r] of clusters) {
    ctx.fillStyle = 'rgba(30,56,34,0.8)'
    ctx.beginPath()
    ctx.arc(cx - r * 0.25, cy - r * 0.3, r * 0.55, 0, Math.PI * 2)
    ctx.fill()
  }
  for (let k = 0; k < 10; k++) {
    const [cx, cy] = clusters[(k * 7) % clusters.length]
    const on = 0.4 + 0.6 * Math.max(0, Math.sin(frame / 30 + k * 2))
    ctx.fillStyle = `rgba(255,220,110,${0.5 * on})`
    ctx.fillRect(Math.round(cx), Math.round(cy), 1, 1)
  }
}

export function drawLadon(ctx, x0, w, yTop, yBase, frame, lanes = []) {
  const turns = Math.max(3, Math.round((yBase - yTop) / 40))
  ctx.lineCap = 'round'
  for (let pass = 0; pass < 2; pass++) {
    ctx.strokeStyle = pass ? '#3e5a34' : '#0e1a0e'
    ctx.lineWidth = pass ? 6 : 8
    ctx.beginPath()
    for (let i = 0; i <= turns * 24; i++) {
      const u = i / (turns * 24),
        a = u * turns * Math.PI * 2 + frame / 90
      const y = yBase - u * (yBase - yTop) + Math.sin(a) * 3
      const x = x0 + w / 2 + Math.cos(a) * (w / 2 + 3)
      if (Math.sin(a) < -0.2) {
        ctx.moveTo(x, y)
        continue
      } 
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
  ctx.lineCap = 'butt'
  ctx.fillStyle = '#c8b040'
  for (let i = 0; i < turns * 12; i++) {
    const u = i / (turns * 12),
      a = u * turns * Math.PI * 2 + frame / 90
    if (Math.sin(a) < 0.3) continue
    ctx.fillRect(
      Math.round(x0 + w / 2 + Math.cos(a) * (w / 2 + 3)),
      Math.round(yBase - u * (yBase - yTop) + Math.sin(a) * 3) - 1,
      1,
      1,
    )
  }
  for (let k = 0; k < 9; k++) {
    const hx = x0 + ((k * 37) % w),
      hy = yTop + 20 + ((k * 53) % Math.max(10, yBase - yTop - 30))
    const look = Math.sin(frame / 40 + k) > 0 ? 1 : -1
    ctx.fillStyle = '#2a4226'
    ctx.fillRect(hx - 2, hy - 2, 5, 3)
    ctx.fillRect(hx + look * 3 - 1, hy - 1, 3, 2)
    ctx.fillStyle = '#e8c840'
    ctx.fillRect(hx + (look > 0 ? 1 : -1), hy - 2, 1, 1)
  }
  for (const ln of lanes) drawLadonHead(ctx, ln.x, ln.y, ln.dir, ln.state, frame)
}

export function drawLadonHead(ctx, x, y, dir, state, frame) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.scale(dir, 1)
  const rear = state === 'warn' ? -2 : 0,
    gape = state === 'breathe' ? 3 : state === 'warn' ? 1 : 0
  ctx.fillStyle = '#0e1a0e'
  ctx.fillRect(-4, -6 + rear, 14, 9 + gape)
  ctx.fillStyle = '#3e5a34'
  ctx.fillRect(-3, -5 + rear, 12, 4) 
  ctx.fillStyle = '#34502c'
  ctx.fillRect(-3, 0 + rear + gape, 11, 2) 
  ctx.fillStyle = '#5a1a14'
  ctx.fillRect(2, -1 + rear, 7, 1 + gape)
  ctx.fillStyle = '#e8e4d8'
  for (let k = 2; k < 9; k += 2) {
    ctx.fillRect(k, -1 + rear, 1, 1)
    ctx.fillRect(k, rear + gape, 1, 1)
  }
  ctx.fillStyle = state === 'warn' ? '#ffe060' : '#c8a030'
  ctx.fillRect(1, -5 + rear, 2, 1)
  ctx.fillStyle = '#2a4226'
  ctx.fillRect(-5, -7 + rear, 3, 2)
  ctx.fillRect(-2, -8 + rear, 2, 2) // crest
  if (state === 'warn') {
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = `rgba(200,220,120,${0.3 - k * 0.08})`
      ctx.fillRect(10 + k * 3 + (frame % 4), -3 - k, 2, 2)
    }
  }
  ctx.restore()
}

export function drawBreath(ctx, x, y, dir, len, frame) {
  const n = Math.ceil(len / 4)
  for (let i = 0; i < n; i++) {
    const u = i / n,
      xx = x + dir * i * 4,
      wob = Math.sin(frame / 3 + i) * 2
    const r = 3 + u * 4
    const g = ctx.createRadialGradient(xx, y + wob, 0, xx, y + wob, r + 3)
    g.addColorStop(0, 'rgba(255,240,150,0.9)')
    g.addColorStop(0.5, `rgba(${200 - u * 80},${220 - u * 60},60,0.7)`)
    g.addColorStop(1, 'rgba(80,120,20,0)')
    ctx.fillStyle = g
    ctx.fillRect(xx - r - 3, y + wob - r - 3, (r + 3) * 2, (r + 3) * 2)
  }
}

export function drawHesperis(ctx, x, base, frame, alpha = 1, hue = 0) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.translate(Math.round(x), base)
  const dress = ['#c86a4a', '#a85a8a', '#d8a050'][hue % 3]
  const glow = ctx.createRadialGradient(0, -16, 1, 0, -16, 20)
  glow.addColorStop(0, 'rgba(255,200,140,0.2)')
  glow.addColorStop(1, 'rgba(255,200,140,0)')
  ctx.fillStyle = glow
  ctx.fillRect(-20, -36, 40, 40)
  const sway = Math.sin(frame / 20 + hue) * 1
  ctx.fillStyle = dress
  ctx.beginPath()
  ctx.moveTo(-5 + sway, 0)
  ctx.lineTo(-3, -18)
  ctx.lineTo(3, -18)
  ctx.lineTo(5 + sway, 0)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#d8b090'
  ctx.fillRect(-2, -24, 4, 5)
  ctx.fillStyle = hue === 1 ? '#1a100c' : '#6a3a1a'
  ctx.fillRect(-3, -25, 6, 2)
  ctx.fillRect(2, -24, 2, 7)
  ctx.fillStyle = '#e8c840'
  ctx.fillRect(-1, -26, 2, 1)
  ctx.restore()
}

export const METALS = [
  { name: 'bronze', body: '#c87a3a', hi: '#f0a868', dk: '#7a4418' },
  { name: 'tin', body: '#a8aeb8', hi: '#dce0e8', dk: '#6a707a' },
  { name: 'gold', body: '#e8b830', hi: '#fff0a0', dk: '#9a7414' },
  { name: 'silver', body: '#d8dce4', hi: '#ffffff', dk: '#8a8e98' },
]

export function drawIngotBar(ctx, metal, x, y) {
  const m = METALS[metal % 4]
  const cx = Math.round(x),
    cy = Math.round(y)
  ctx.fillStyle = m.dk
  ctx.fillRect(cx - 5, cy - 1, 10, 4)
  ctx.fillStyle = m.body
  ctx.fillRect(cx - 4, cy - 2, 8, 4)
  ctx.fillStyle = m.hi
  ctx.fillRect(cx - 3, cy - 2, 6, 1)
}

export function drawIngot(ctx, c, r, metal, frame) {
  const x = c * TILE + 8,
    y = (r + 1) * TILE
  for (let i = 0; i < 3; i++) {
    const t = (frame / 2 + i * 20 + c * 7) % 60
    ctx.fillStyle = `rgba(200,200,210,${0.25 * (1 - t / 60)})`
    ctx.fillRect(x - 3 + i * 3 + Math.sin((frame + i * 9) / 10), y - 9 - t / 4, 2, 2)
  }
  drawIngotBar(ctx, metal, x, y - 7)
  ctx.fillStyle = '#3a3634'
  ctx.fillRect(x - 7, y - 5, 14, 5)
  ctx.fillStyle = '#56524e'
  ctx.fillRect(x - 7, y - 5, 14, 1)
  ctx.fillStyle = '#1e2a3a'
  ctx.fillRect(x - 6, y - 4, 12, 2) }

export function drawLift(ctx, x, y, w, topY) {
  const anchor = topY - 20
  ctx.fillStyle = '#3a363c'
  for (const cx of [x + 3, x + w - 4]) {
    for (let yy = anchor; yy < y; yy += 4) ctx.fillRect(cx, yy, 2, 3)
  }
  ctx.fillStyle = '#2a2830'
  ctx.beginPath()
  ctx.arc(x + w / 2, anchor, 6, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#5a5662'
  ctx.fillRect(x + w / 2 - 1, anchor - 1, 2, 2)
  ctx.fillStyle = '#4a464e'
  ctx.fillRect(x, y, w, 5)
  ctx.fillStyle = '#6e6a74'
  ctx.fillRect(x, y, w, 1)
  ctx.fillStyle = '#24222a'
  ctx.fillRect(x, y + 4, w, 1)
}

export function drawGear(ctx, cx, cy, R, angle, gondolas) {
  const teeth = Math.round(R / 4)
  ctx.fillStyle = '#2a2420'
  ctx.beginPath()
  for (let k = 0; k < teeth * 2; k++) {
    const a = angle + (k / (teeth * 2)) * Math.PI * 2
    const rr = k % 2 ? R - 10 : R - 4
    ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr)
  }
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#4a3e34'
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.fillStyle = '#120e0c'
  ctx.beginPath()
  ctx.arc(cx, cy, R - 16, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#3a302a'
  ctx.lineWidth = 3
  for (let k = 0; k < 4; k++) {
    const a = angle + (k * Math.PI) / 2 + Math.PI / 4
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx + Math.cos(a) * (R - 12), cy + Math.sin(a) * (R - 12))
    ctx.stroke()
  }
  ctx.fillStyle = '#5a4a3a'
  ctx.beginPath()
  ctx.arc(cx, cy, 5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#8a7a60'
  ctx.fillRect(cx - 1, cy - 1, 2, 2)
  for (const g of gondolas) {
    ctx.strokeStyle = '#4a3e34'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(g.pinX, g.pinY)
    ctx.lineTo(g.x + g.w / 2, g.y)
    ctx.stroke()
    ctx.fillStyle = '#5a4a3a'
    ctx.fillRect(g.x, g.y, g.w, 4)
    ctx.fillStyle = '#8a7258'
    ctx.fillRect(g.x, g.y, g.w, 1)
    ctx.fillStyle = '#c89a50'
    ctx.fillRect(g.pinX - 1, g.pinY - 1, 3, 3)
  }
}

export function drawGong(ctx, c, r, frame, swing = 0) {
  const x = c * TILE + 8,
    top = (r - 1) * TILE
  ctx.fillStyle = '#3a2a1a'
  ctx.fillRect(x - 8, top - 2, 2, 32)
  ctx.fillRect(x + 6, top - 2, 2, 32)
  ctx.fillRect(x - 8, top - 2, 16, 2)
  const dx = Math.sin(frame / 2) * 2 * swing
  ctx.fillStyle = '#5a3a12'
  ctx.beginPath()
  ctx.arc(x + dx, top + 11, 6, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#c8902e'
  ctx.beginPath()
  ctx.arc(x + dx, top + 11, 5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#f0c868'
  ctx.beginPath()
  ctx.arc(x + dx - 1, top + 10, 2, 0, Math.PI * 2)
  ctx.fill()
  if (swing > 0) {
    ctx.strokeStyle = `rgba(255,210,120,${swing * 0.6})`
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(x, top + 11, 8 + (1 - swing) * 10, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.fillStyle = '#3a2a1a'
  ctx.fillRect(x - 1, top, 2, 4)
}

export const GEYSER = { cycle: 260, idle: 150, bubble: 40, height: 4 * TILE }

export function drawGeyser(ctx, c, r, phaseT) {
  const x = c * TILE,
    floor = (r + 1) * TILE
  let top = null
  const t = phaseT
  if (t >= GEYSER.idle + GEYSER.bubble) {
    const e = t - GEYSER.idle - GEYSER.bubble,
      len = GEYSER.cycle - GEYSER.idle - GEYSER.bubble
    const h = GEYSER.height * Math.min(1, e / 8, (len - e) / 10)
    top = floor - h
    const grad = ctx.createLinearGradient(0, top, 0, floor)
    grad.addColorStop(0, '#ffd060')
    grad.addColorStop(0.3, '#f07a18')
    grad.addColorStop(1, '#b8340c')
    ctx.fillStyle = grad
    ctx.fillRect(x + 3, top, 10, h)
    ctx.fillStyle = 'rgba(255,200,90,0.8)'
    for (let k = 0; k < 4; k++) ctx.fillRect(x + 2 + ((e * 3 + k * 5) % 12), top - 2 - ((e + k * 3) % 5), 2, 2)
    const glow = ctx.createRadialGradient(x + 8, top + h / 2, 2, x + 8, top + h / 2, 30)
    glow.addColorStop(0, 'rgba(255,120,30,0.35)')
    glow.addColorStop(1, 'rgba(255,120,30,0)')
    ctx.fillStyle = glow
    ctx.fillRect(x - 22, top - 10, 60, h + 20)
  } else if (t >= GEYSER.idle) {
    const b = (t - GEYSER.idle) / GEYSER.bubble
    ctx.fillStyle = `rgba(255,140,40,${0.3 + b * 0.5})`
    ctx.fillRect(x + 3, floor - 3, 10, 2)
    ctx.fillStyle = '#ffb040'
    if (Math.floor(t / 4) % 2) ctx.fillRect(x + 4 + ((t * 7) % 8), floor - 4 - (t % 6), 2, 2)
  }
  // the grate itself
  ctx.fillStyle = '#1a1416'
  ctx.fillRect(x + 2, floor - 2, 12, 2)
  ctx.fillStyle = '#4a3e3a'
  for (let k = 3; k < 14; k += 3) ctx.fillRect(x + k, floor - 2, 1, 2)
  return top
}

export function drawForge(ctx, sprites, c, r, frame, delivered = [], forged = false) {
  const x = c * TILE,
    floor = (r + 1) * TILE
  const glow = ctx.createRadialGradient(x + 34, floor - 10, 2, x + 34, floor - 10, 34)
  glow.addColorStop(0, `rgba(255,120,30,${0.35 + 0.1 * Math.sin(frame / 7)})`)
  glow.addColorStop(1, 'rgba(255,120,30,0)')
  ctx.fillStyle = glow
  ctx.fillRect(x - 10, floor - 50, 70, 54)
  ctx.fillStyle = '#2a282e'
  ctx.fillRect(x + 26, floor - 12, 18, 4)
  ctx.fillRect(x + 31, floor - 8, 8, 8)
  ctx.fillRect(x + 22, floor - 12, 4, 2)
  ctx.fillStyle = '#5a5662'
  ctx.fillRect(x + 26, floor - 12, 18, 1)
  const fr = Math.floor(frame / 10) % 3
  drawSprite(ctx, sprites.hephaestus, 'hammer', fr, x + 14, floor, false)
  if (fr === 2) {
    ctx.fillStyle = '#ffd060'
    for (let k = 0; k < 5; k++) ctx.fillRect(x + 28 + ((frame + k * 7) % 10), floor - 14 - ((k * 5 + frame) % 7), 1, 1)
  }
  delivered.forEach((m, i) => drawIngotBar(ctx, m, x + 6 + (i % 2) * 6, floor - 2 - Math.floor(i / 2) * 4))
  if (forged) {
    const sx = x + 36,
      sy = floor - 22
    const halo = ctx.createRadialGradient(sx, sy, 2, sx, sy, 20)
    halo.addColorStop(0, `rgba(255,230,140,${0.45 + 0.15 * Math.sin(frame / 8)})`)
    halo.addColorStop(1, 'rgba(255,230,140,0)')
    ctx.fillStyle = halo
    ctx.fillRect(sx - 20, sy - 20, 40, 40)
    for (const [rad, col] of [
      [9, '#8a6418'],
      [8, '#e8b830'],
      [6, '#c87a3a'],
      [4, '#d8dce4'],
      [2, '#3a6aa8'],
    ]) {
      ctx.fillStyle = col
      ctx.beginPath()
      ctx.arc(sx, sy, rad, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

export function drawRelic(ctx, c, r, frame) {
  const bob = Math.round(Math.sin(frame / 10 + c) * 1.5)
  const x = c * TILE + 4,
    y = r * TILE + 3 + bob
  const gold = '#f0c040',
    dark = '#a8781c',
    light = '#fff0a0'
  ctx.fillStyle = dark
  ctx.fillRect(x + 3, y, 3, 1) 
  ctx.fillRect(x + 1, y + 2, 1, 2) 
  ctx.fillRect(x + 7, y + 2, 1, 2)
  ctx.fillStyle = gold
  ctx.fillRect(x + 3, y + 1, 3, 2) 
  ctx.fillRect(x + 2, y + 3, 5, 1)
  ctx.fillRect(x + 1, y + 4, 7, 4) 
  ctx.fillRect(x + 2, y + 8, 5, 1)
  ctx.fillRect(x + 3, y + 9, 3, 1) 
  ctx.fillStyle = dark
  ctx.fillRect(x + 1, y + 6, 7, 1) 
  ctx.fillStyle = light
  if (Math.floor(frame / 20 + c) % 6 === 0) ctx.fillRect(x + 2, y + 4, 1, 2)
  else ctx.fillRect(x + 2, y + 4, 1, 1)
}

export function drawSeed(ctx, c, r, frame) {
  const bob = Math.sin(frame / 12 + c * 1.7) * 1.5
  const cx = c * TILE + 8,
    cy = r * TILE + 8 + bob
  const halo = ctx.createRadialGradient(cx, cy, 1, cx, cy, 8)
  halo.addColorStop(0, `rgba(220,30,50,${0.35 + 0.15 * Math.sin(frame / 8 + c)})`)
  halo.addColorStop(1, 'rgba(220,30,50,0)')
  ctx.fillStyle = halo
  ctx.fillRect(cx - 8, cy - 8, 16, 16)
  ctx.fillStyle = '#7a0c1c'
  ctx.fillRect(cx - 2, cy - 3, 4, 6)
  ctx.fillRect(cx - 3, cy - 2, 6, 4)
  ctx.fillStyle = '#c8203a'
  ctx.fillRect(cx - 2, cy - 2, 4, 4)
  ctx.fillStyle = '#ff8a9a'
  ctx.fillRect(cx - 1, cy - 2, 1, 1)
}

export function drawObol(ctx, c, r, frame) {
  const cx = c * TILE + 8,
    cy = r * TILE + 9 + Math.sin(frame / 14 + c) * 1
  const w = Math.max(1, Math.round(Math.abs(Math.cos(frame / 14 + c)) * 4))
  ctx.fillStyle = '#5e646e'
  ctx.fillRect(cx - w - 1, cy - 4, w * 2 + 2, 8)
  ctx.fillStyle = '#c8ccd4'
  ctx.fillRect(cx - w, cy - 4, w * 2, 8)
  ctx.fillRect(cx - w - 1, cy - 3, w * 2 + 2, 6)
  if (w > 2) {
    ctx.fillStyle = '#8a909a'
    ctx.fillRect(cx - 1, cy - 2, 2, 3)
  } // the owl, in miniature
  if (Math.floor(frame / 18 + c) % 5 === 0) {
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(cx - w, cy - 3, 1, 1)
  }
}

export function drawThrones(ctx, c, r, frame, offered = false) {
  const x = c * TILE,
    y = (r - 1) * TILE
  const ob = '#0e0c12',
    obHi = '#2a2636',
    bronze = '#8a6430',
    bronzeHi = '#c09048'
  ctx.fillStyle = ob
  ctx.fillRect(x, y + 27, 48, 5) 
  ctx.fillStyle = obHi
  ctx.fillRect(x, y + 27, 48, 1)
  ctx.fillStyle = ob
  ctx.fillRect(x + 2, y + 2, 14, 25)
  ctx.fillRect(x + 1, y - 2, 3, 6)
  ctx.fillRect(x + 14, y - 2, 3, 6) 
  ctx.fillStyle = bronze
  ctx.fillRect(x + 2, y + 16, 14, 2)
  ctx.fillRect(x + 2, y + 2, 1, 25)
  ctx.fillStyle = obHi
  ctx.fillRect(x + 4, y + 4, 10, 1)
  ctx.fillStyle = ob
  ctx.fillRect(x + 32, y + 6, 14, 21)
  ctx.fillStyle = bronze
  ctx.fillRect(x + 32, y + 16, 14, 2)
  ctx.fillRect(x + 45, y + 6, 1, 21)
  ctx.fillStyle = '#9a1428'
  ctx.fillRect(x + 37, y + 9, 4, 4)
  ctx.fillStyle = '#e04a5a'
  ctx.fillRect(x + 37, y + 9, 1, 1)
  ctx.fillStyle = bronze
  ctx.fillRect(x + 23, y + 18, 2, 9)
  ctx.fillRect(x + 19, y + 16, 10, 2)
  ctx.fillStyle = bronzeHi
  ctx.fillRect(x + 19, y + 16, 10, 1)
  if (offered) {
    const glow = ctx.createRadialGradient(x + 24, y + 14, 1, x + 24, y + 14, 22)
    glow.addColorStop(0, `rgba(230,60,70,${0.45 + 0.15 * Math.sin(frame / 9)})`)
    glow.addColorStop(1, 'rgba(230,60,70,0)')
    ctx.fillStyle = glow
    ctx.fillRect(x + 2, y - 8, 44, 44)
    ctx.fillStyle = '#c8203a'
    for (const dx of [-3, 0, 3]) ctx.fillRect(x + 23 + dx, y + 14, 2, 2)
  }
}

export function drawFerry(ctx, x, deckY, dir, sprites, frame, moving = false) {
  const wood = '#2a1e14',
    woodHi = '#4a3624',
    woodDk = '#120c08'
  ctx.fillStyle = wood
  ctx.fillRect(x, deckY, 48, 4)
  ctx.fillRect(x + 2, deckY + 4, 44, 3)
  ctx.fillRect(x + 5, deckY + 7, 38, 3)
  ctx.fillStyle = woodHi
  ctx.fillRect(x, deckY, 48, 1)
  ctx.fillStyle = woodDk
  for (let k = 8; k < 48; k += 10) ctx.fillRect(x + k, deckY + 1, 1, 6)
  const px = dir > 0 ? x + 46 : x - 1
  ctx.fillStyle = wood
  ctx.fillRect(px, deckY - 8, 3, 10)
  ctx.fillRect(px + (dir > 0 ? -2 : 2), deckY - 10, 3, 3)
  const lx = dir > 0 ? x + 40 : x + 7
  ctx.fillStyle = woodDk
  ctx.fillRect(lx, deckY - 16, 1, 16)
  ctx.fillRect(lx, deckY - 16, dir > 0 ? 4 : -3, 1)
  const lan = lx + (dir > 0 ? 3 : -3)
  const flick = 0.6 + 0.25 * Math.sin(frame / 3) + 0.15 * Math.sin(frame / 7)
  const glow = ctx.createRadialGradient(lan, deckY - 12, 1, lan, deckY - 12, 18)
  glow.addColorStop(0, `rgba(160,220,170,${0.35 * flick})`) 
  glow.addColorStop(1, 'rgba(160,220,170,0)')
  ctx.fillStyle = glow
  ctx.fillRect(lan - 18, deckY - 30, 36, 36)
  ctx.fillStyle = `rgba(200,255,210,${flick})`
  ctx.fillRect(lan - 1, deckY - 14, 2, 3)
  const sx = dir > 0 ? x + 10 : x + 38
  const anim = moving ? 'pole' : 'idle'
  const fr = Math.floor(frame / (moving ? 12 : 30)) % sprites.charon.meta.animations[anim].frames
  drawSprite(ctx, sprites.charon, anim, fr, sx, deckY, dir < 0)
}

export function drawCerberus(ctx, sprites, x, y, dir, anim, frame, postX) {
  const collarX = x + dir * 12,
    collarY = y - 14
  ctx.fillStyle = '#3a3a40'
  ctx.fillRect(postX - 1, y - 6, 3, 6)
  ctx.fillStyle = '#5a5a62'
  const links = 10
  for (let i = 0; i <= links; i++) {
    const t = i / links
    const lx = postX + (collarX - postX) * t
    const ly = y - 4 + (collarY - (y - 4)) * t + Math.sin(t * Math.PI) * 4
    ctx.fillRect(Math.round(lx), Math.round(ly), 2, 1)
  }
  const fr = Math.floor(frame / (anim === 'run' ? 5 : 20)) % sprites.cerberus.meta.animations[anim].frames
  drawSprite(ctx, sprites.cerberus, anim, fr, x, y, dir < 0)
}

export function drawEntity(ctx, e, zone, sprites, frame, level = null) {
  const footX = e.c * TILE + TILE / 2
  const footY = (e.r + 1) * TILE
  switch (e.type) {
    case 'spawn':
      drawSprite(ctx, sprites.sally, 'idle', 0, footX, footY, false)
      break
    case 'exit':
      drawExit(ctx, e.c, e.r, zone, true, frame, e.style)
      break
    case 'relic':
      drawRelic(ctx, e.c, e.r, frame)
      break
    case 'seed':
      drawSeed(ctx, e.c, e.r, frame)
      break
    case 'obol':
      drawObol(ctx, e.c, e.r, frame)
      break
    case 'labrys':
      drawLabrys(ctx, e.c, e.r, frame)
      break
    case 'torch':
      drawTorch(ctx, e.c, e.r, frame)
      break
    case 'fruit':
      drawFruit(ctx, e.c * TILE + 8, e.r * TILE + 9, frame)
      break
    case 'tantalus':
      drawTantalus(ctx, sprites, e.c, e.r, frame)
      break
    case 'eurydice':
      ctx.globalAlpha = 0.85
      drawSprite(ctx, sprites.eurydice, 'drift', Math.floor(frame / 12) % 4, footX, footY, false)
      ctx.globalAlpha = 1
      break
    case 'sisyphus': {
      const d = (e.dir ?? -1) < 0 ? -1 : 1
      const sx = e.c * TILE + TILE
      drawSprite(ctx, sprites.sisyphus, 'push', Math.floor(frame / 15) % 4, sx - d * 4, footY, d < 0)
      drawBoulder(ctx, sx + d * 9, footY - 7, 0)
      break
    }
    case 'wheel':
      drawWheel(ctx, e.c * TILE + 2 * TILE, (e.r + 1) * TILE - 2 * TILE, frame * 0.03 * (e.dir ?? 1), frame)
      break
    case 'statue':
      drawStatue(ctx, sprites, e.c, e.r, e.variant ?? 0)
      break
    case 'sandals':
    case 'shield':
    case 'helm':
      drawGift(ctx, e.type, e.c * TILE + 8, e.r * TILE + 9 + Math.sin(frame / 12 + e.c) * 1.2, frame)
      break
    case 'medusa':
      drawMedusa(ctx, sprites, e.c * TILE + TILE, footY, (e.dir ?? -1) < 0 ? -1 : 1, 'rest', frame)
      break
    case 'ingot':
      drawIngot(ctx, e.c, e.r, e.variant ?? 0, frame)
      break
    case 'rope':
      drawRope(ctx, e.c, e.r, frame)
      break
    case 'wax':
      drawWax(ctx, e.c, e.r, frame)
      break
    case 'oar':
      drawOar(ctx, e.c, e.r, frame)
      break
    case 'spool':
      drawSpool(ctx, e.c, e.r, frame)
      break
    case 'apple':
      drawApple(ctx, e.c, e.r, frame)
      break
    case 'pedestal':
      drawPedestal(ctx, e.c, e.r, frame, 0)
      break
    case 'dial':
      drawDial(ctx, e.c, e.r, e.variant ?? 0, STARLIGHT.lit, frame)
      break
    case 'bramble': {
      const d = (e.dir ?? 1) < 0 ? -1 : 1
      drawBramble(ctx, d > 0 ? e.c * TILE : (e.c + 1) * TILE, d, (e.r + 1) * TILE, 3 * TILE, frame)
      break
    }
    case 'ladon':
      drawLadon(ctx, e.c * TILE, 4 * TILE, (e.r - 10) * TILE, (e.r + 1) * TILE, frame)
      break
    case 'breath': {
      const d = (e.dir ?? 1) < 0 ? -1 : 1
      drawLadonHead(ctx, d > 0 ? e.c * TILE : (e.c + 1) * TILE, (e.r + 1) * TILE - 12, d, 'warn', frame)
      drawBreath(ctx, d > 0 ? e.c * TILE + 10 : (e.c + 1) * TILE - 10, (e.r + 1) * TILE - 12, d, 3 * TILE, frame)
      break
    }
    case 'loom':
      drawLoom(ctx, e.c, e.r, frame, 0, 5, true)
      break
    case 'spider': {
      const x = e.c * TILE + 8,
        y = (e.r + 1) * TILE - 6
      drawSpider(ctx, x, 0, y, frame, 'hang')
      break
    }
    case 'shuttle': {
      const len = (4 + 2 * (e.variant ?? 0)) * TILE
      const minX = e.c * TILE + 8,
        maxX = minX + len - TILE
      drawShuttle(ctx, minX, (e.r + 1) * TILE - 7, 1, minX, maxX, frame)
      break
    }
    case 'siren':
      drawSiren(ctx, e.c, e.r, frame, e.dir ?? 1, true)
      break
    case 'scylla':
      drawScyllaCave(ctx, e.c, e.r, frame)
      break
    case 'head': {
      ctx.fillStyle = 'rgba(200,60,40,0.5)'
      ctx.fillRect(e.c * TILE + 4, e.r * TILE + 4, 8, 8)
      ctx.fillStyle = '#e8e4d8'
      ctx.fillRect(e.c * TILE + 5, e.r * TILE + 7, 6, 1)
      ctx.fillRect(e.c * TILE + 5, e.r * TILE + 9, 6, 1)
      break
    }
    case 'charybdis':
      drawSea(ctx, (e.r + 1) * TILE - 6, frame, [[e.c - 1, e.c + 1]], { x: e.c * TILE + 8 }, 'drain')
      break
    case 'ship':
      drawShipDeck(ctx, e.c * TILE, (e.r + 1) * TILE, 8 * TILE, frame)
      break
    case 'forge':
      drawForge(ctx, sprites, e.c, e.r, frame, [], false)
      break
    case 'gong':
      drawGong(ctx, e.c, e.r, frame, 0)
      break
    case 'geyser':
      drawGeyser(ctx, e.c, e.r, (frame + (e.variant ?? 0) * 65) % GEYSER.cycle)
      break
    case 'lift': {
      const top = (e.r + 1) * TILE - (3 + (e.variant ?? 0)) * TILE
      drawLift(ctx, e.c * TILE, (e.r + 1) * TILE, 32, top)
      break
    }
    case 'gear': {
      const R = 32 + 8 * (e.variant ?? 0),
        cx = e.c * TILE + 8,
        cy = (e.r + 1) * TILE
      const a = frame * 0.012
      const gs = [0, 1, 2, 3].map((k) => {
        const aa = a + (k * Math.PI) / 2
        const px = cx + Math.cos(aa) * R,
          py = cy + Math.sin(aa) * R
        return { pinX: px, pinY: py, x: px - 11, y: py, w: 22 }
      })
      drawGear(ctx, cx, cy, R, a, gs)
      break
    }
    case 'maiden':
      drawSprite(ctx, sprites.maiden, 'walk', Math.floor(frame / 10) % 4, e.c * TILE + TILE, footY, (e.dir ?? 1) < 0)
      break
    case 'minotaur':
      drawSprite(ctx, sprites.minotaur, 'walk', Math.floor(frame / 10) % 4, e.c * TILE + TILE, footY, (e.dir ?? 1) < 0)
      break
    case 'thrones':
      drawThrones(ctx, e.c, e.r, frame, false)
      break
    case 'ferry':
      drawFerry(ctx, e.c * TILE, footY, 1, sprites, frame, false)
      break
    case 'skeleton':
      drawSprite(ctx, sprites.skeleton, 'walk', Math.floor(frame / 8) % 4, footX, footY, e.dir < 0)
      break
    case 'shade':
      drawSprite(ctx, sprites.shade, 'drift', Math.floor(frame / 10) % 4, footX, footY, false)
      break
    case 'cerberus': {
      const cx = e.c * TILE + TILE
      drawCerberus(ctx, sprites, cx, footY, (e.dir ?? -1) < 0 ? -1 : 1, 'idle', frame, cx)
      break
    }
  }
}

export function drawGrid(ctx) {
  ctx.fillStyle = 'rgba(201,164,90,0.10)'
  for (let c = 1; c < COLS; c++) ctx.fillRect(c * TILE, 0, 1, VIEW_H)
  for (let r = 1; r < ROWS; r++) ctx.fillRect(0, r * TILE, VIEW_W, 1)
}
