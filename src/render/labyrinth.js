// The Labyrinth of Knossos: the maze walls, the labrys and the torches

import { TILE, VIEW_H, VIEW_W } from '../config.js'
import { backdrops, hashString, seeded } from './util.js'

/** The Labyrinth: deep ashlar walls, a faded fresco band, warm torch-soot. */
export function drawLabyrinthBackdrop(ctx, zone) {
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
    // big recessed blocks
    for (let y = 0; y < VIEW_H; y += 24) {
      const off = (y / 24) % 2 ? 20 : 0
      for (let x = -off; x < VIEW_W; x += 40) {
        const shade = 22 + Math.floor(rand() * 8)
        g.fillStyle = `rgb(${shade + 8},${shade},${shade - 8})`
        g.fillRect(x + 1, y + 1, 38, 22)
      }
    }
    // a faded fresco band: blue running spirals and, here and there, a charging bull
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
      // a simple bull silhouette: body, head, horns and legs
      g.fillRect(bx, by, 26, 9)
      g.fillRect(bx + 24, by - 3, 8, 7)
      g.fillRect(bx + 29, by - 7, 1, 4)
      g.fillRect(bx + 26, by - 6, 1, 3)
      g.fillRect(bx + 2, by + 9, 2, 6)
      g.fillRect(bx + 20, by + 9, 2, 6)
      g.fillRect(bx - 4, by + 1, 4, 1)
    }
    // soot from centuries of torches
    const soot = g.createLinearGradient(0, 0, 0, VIEW_H)
    soot.addColorStop(0, 'rgba(0,0,0,0.55)')
    soot.addColorStop(1, 'rgba(0,0,0,0.15)')
    g.fillStyle = soot
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    backdrops.set(key, cv)
  }
  ctx.drawImage(cv, 0, 0)
}

/** A bronze double axe (labrys), turning slowly. */
export function drawLabrys(ctx, c, r, frame) {
  const cx = c * TILE + 8,
    cy = r * TILE + 7 + Math.sin(frame / 13 + c) * 1.2
  const w = Math.max(1, Math.round(Math.abs(Math.cos(frame / 20 + c)) * 4))
  ctx.fillStyle = '#5a3a14'
  ctx.fillRect(cx, cy - 4, 1, 11) // haft
  ctx.fillStyle = '#b8863a'
  ctx.fillRect(cx - w - 1, cy - 4, w + 1, 6) // left blade
  ctx.fillRect(cx + 1, cy - 4, w + 1, 6) // right blade
  ctx.fillStyle = '#e8c070'
  ctx.fillRect(cx - w - 1, cy - 4, 1, 6)
  ctx.fillRect(cx + w + 1, cy - 4, 1, 6)
  if (Math.floor(frame / 16 + c) % 6 === 0) {
    ctx.fillStyle = '#fff4c0'
    ctx.fillRect(cx + 1, cy - 3, 1, 1)
  }
}

/** A wall torch in an iron bracket, flame flickering. */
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
