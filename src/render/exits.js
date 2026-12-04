// The exits: temple portal, the gates of Hades, the Minoan door, the cave mouth and the shore stone

import { TILE } from '../config.js'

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
  // 2×2 tiles; (c, r) is the bottom-left cell
  const x = c * TILE,
    y = (r - 1) * TILE
  const stone = '#8c867a',
    shade = '#4e4a42'
  // columns
  for (const cx of [x + 1, x + 26]) {
    ctx.fillStyle = stone
    ctx.fillRect(cx, y + 5, 5, 27)
    ctx.fillStyle = shade
    ctx.fillRect(cx + 4, y + 5, 1, 27)
    ctx.fillStyle = stone
    ctx.fillRect(cx - 1, y + 29, 7, 3)
  }
  // lintel + pediment
  ctx.fillStyle = stone
  ctx.fillRect(x, y + 2, 32, 4)
  ctx.fillStyle = shade
  ctx.fillRect(x, y + 5, 32, 1)
  ctx.fillStyle = stone
  ctx.fillRect(x + 2, y + 1, 28, 1) // pediment, stepped triangle
  ctx.fillRect(x + 6, y, 20, 1)
  ctx.fillRect(x + 10, y - 1, 12, 1)
  ctx.fillRect(x + 14, y - 2, 4, 1)
  // doorway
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

/** The bronze gates of the underworld: sealed with a red glow, or thrown open. */
function drawGates(ctx, c, r, open, frame) {
  const x = c * TILE,
    y = (r - 1) * TILE
  const bronze = '#8a6430',
    hi = '#c09048',
    dk = '#4a3418'
  // posts and lintel
  ctx.fillStyle = bronze
  ctx.fillRect(x, y, 4, 32)
  ctx.fillRect(x + 28, y, 4, 32)
  ctx.fillRect(x, y, 32, 4)
  ctx.fillStyle = hi
  ctx.fillRect(x, y, 1, 32)
  ctx.fillRect(x + 28, y, 1, 32)
  ctx.fillRect(x, y, 32, 1)
  ctx.fillStyle = dk
  for (let k = 0; k < 7; k++) ctx.fillRect(x + 3 + k * 4, y + 2, 2, 1) // meander band
  if (open) {
    // pale light from beyond, doors swung back against the posts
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
    for (let bx = x + 6; bx < x + 27; bx += 4) ctx.fillRect(bx, y + 4, 2, 28) // bars
    ctx.fillRect(x + 4, y + 12, 24, 2)
    ctx.fillRect(x + 4, y + 24, 24, 2)
    ctx.fillStyle = dk
    ctx.fillRect(x + 15, y + 4, 2, 28) // the join
    const glow = 0.45 + 0.35 * Math.sin(frame / 12)
    ctx.fillStyle = `rgba(200,40,24,${glow})` // the seal
    ctx.beginPath()
    ctx.arc(x + 16, y + 18, 4, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = `rgba(255,140,90,${glow})`
    ctx.fillRect(x + 15, y + 17, 2, 2)
  }
}

/** The way out of the Labyrinth: a red-pillared doorway under the horns of consecration. */
function drawMinoanDoor(ctx, c, r, open, frame) {
  const x = c * TILE,
    y = (r - 1) * TILE
  // horns of consecration on the lintel
  ctx.fillStyle = '#d8ccb0'
  ctx.fillRect(x + 6, y - 3, 20, 3)
  ctx.fillRect(x + 6, y - 9, 3, 6)
  ctx.fillRect(x + 23, y - 9, 3, 6)
  ctx.fillRect(x + 5, y - 10, 2, 2)
  ctx.fillRect(x + 25, y - 10, 2, 2)
  // lintel and two downward-tapering red pillars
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
  // the opening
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
  // a painted labrys above the door
  ctx.fillStyle = open ? '#f0d080' : '#8a6a30'
  ctx.fillRect(x + 15, y + 8, 2, 7)
  ctx.fillRect(x + 11, y + 8, 4, 3)
  ctx.fillRect(x + 17, y + 8, 4, 3)
}

/** A fissure in the rock: black when sealed, grey daylight when open. */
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

/** A flat offering stone at the water's edge, with three hollows for the gifts. */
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
