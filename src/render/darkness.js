// Torchlit darkness and Ariadne's thread

import { VIEW_H, VIEW_W } from '../config.js'

// For torchlit levels: the screen is near-black except for soft pools of
// light around Sally, the torches and an open exit.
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
  // a warm tint where the torches burn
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

/** Ariadne's thread: a glimmering red line from the entrance to Sally (or to its cut end). */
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
    // the loose end pulses so it can be found in the dark
    const p = points[points.length - 1]
    const pulse = 0.5 + 0.5 * Math.sin(frame / 6)
    const glow = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, 10)
    glow.addColorStop(0, `rgba(255,90,100,${0.6 * pulse + 0.2})`)
    glow.addColorStop(1, 'rgba(255,90,100,0)')
    ctx.fillStyle = glow
    ctx.fillRect(p.x - 10, p.y - 10, 20, 20)
  }
}
