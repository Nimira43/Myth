// Text helpers for the title card and banners

import { VIEW_H, VIEW_W } from '../config.js'

export function wrap(ctx, text, x, y, maxW, lineH) {
  const words = text.split(/\s+/)
  let line = ''
  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y)
      y += lineH
      line = w
    } else {
      line = test
    }
  }
  if (line) ctx.fillText(line, x, y)
}

export function banner(ctx, text, colour, sub) {
  const h = sub ? 52 : 38
  const top = VIEW_H / 2 - 24
  ctx.fillStyle = 'rgba(4,3,6,0.85)'
  ctx.fillRect(0, top, VIEW_W, h)
  ctx.fillStyle = colour
  ctx.globalAlpha = 0.5
  ctx.fillRect(0, top, VIEW_W, 1)
  ctx.fillRect(0, top + h - 1, VIEW_W, 1)
  ctx.globalAlpha = 1
  ctx.font = '26px Almendra, serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  ctx.fillStyle = colour
  ctx.fillText(text, VIEW_W / 2, top + 5)
  if (sub) {
    ctx.font = '16px VT323, monospace'
    ctx.fillStyle = '#cfc6b2'
    ctx.fillText(sub, VIEW_W / 2, top + 34)
  }
}
