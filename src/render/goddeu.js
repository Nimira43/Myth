// The Battle of the Trees: the old forest at dusk, Gwydion's marks, the living branches, the hounds of Annwn, the
// thorn-creepers, the sprigs of alder, the great Alder, Gwydion, and the trees marching to war

import { VIEW_H, VIEW_W } from '../config.js'
import { backdrops, hashString, seeded } from './util.js'

/** The colours of Gwydion's marks: green, gold and silver. */
export const MARK_RGB = ['120,220,120', '240,200,90', '200,210,240']

/** The deep wood at dusk: tall trunks fading into mist, a pale sky through the canopy. */
export function drawGoddeuBackdrop(ctx, zone) {
  const key = zone.id + '|goddeu'
  let cv = backdrops.get(key)
  if (!cv) {
    cv = document.createElement('canvas')
    cv.width = VIEW_W
    cv.height = VIEW_H
    const g = cv.getContext('2d')
    const rand = seeded(hashString(key))
    const sky = g.createLinearGradient(0, 0, 0, VIEW_H)
    sky.addColorStop(0, '#2a3428')
    sky.addColorStop(0.45, '#1a2218')
    sky.addColorStop(1, '#0c100a')
    g.fillStyle = sky
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    // three ranks of trunks, the far ones palest in the mist
    for (const [n, shade, wMin] of [
      [18, 'rgba(60,72,56,0.55)', 6],
      [12, 'rgba(36,44,32,0.8)', 10],
      [7, 'rgba(20,24,16,0.95)', 16],
    ]) {
      for (let i = 0; i < n; i++) {
        const x = rand() * VIEW_W,
          w = wMin + rand() * wMin
        g.fillStyle = shade
        g.fillRect(x, 0, w, VIEW_H)
        // a limb or two
        for (let k = 0; k < 2; k++) {
          const y = 20 + rand() * 180,
            dir = rand() < 0.5 ? -1 : 1
          g.beginPath()
          g.moveTo(x + w / 2, y)
          g.lineTo(x + w / 2 + dir * (20 + rand() * 40), y - 10 - rand() * 20)
          g.lineWidth = 2 + w / 6
          g.strokeStyle = shade
          g.stroke()
        }
      }
    }
    // the canopy overhead
    for (let i = 0; i < 70; i++) {
      g.fillStyle = `rgba(${20 + ((rand() * 14) | 0)},${32 + ((rand() * 16) | 0)},${18 + ((rand() * 10) | 0)},0.8)`
      g.beginPath()
      g.ellipse(rand() * VIEW_W, rand() * 40, 14 + rand() * 24, 6 + rand() * 10, 0, 0, Math.PI * 2)
      g.fill()
    }
    // mist along the floor
    const mist = g.createLinearGradient(0, VIEW_H - 90, 0, VIEW_H)
    mist.addColorStop(0, 'rgba(120,140,120,0)')
    mist.addColorStop(1, 'rgba(120,140,120,0.22)')
    g.fillStyle = mist
    g.fillRect(0, VIEW_H - 90, VIEW_W, 90)
    backdrops.set(key, cv)
  }
  ctx.drawImage(cv, 0, 0)
}

/** Motes drifting in the half-light, and leaves falling. */
export function drawGoddeuMotes(ctx, frame) {
  for (let i = 0; i < 26; i++) {
    const x = (i * 83 + Math.sin(frame / 60 + i) * 20 + frame * 0.1) % VIEW_W,
      y = (i * 47 + frame * (0.15 + (i % 5) * 0.05)) % VIEW_H
    if (i % 3 === 0) {
      ctx.fillStyle = 'rgba(160,110,50,0.7)'
      ctx.fillRect(Math.round(x), Math.round(y), 2, 1)
    } else {
      ctx.fillStyle = `rgba(200,230,180,${0.15 + 0.15 * Math.sin(frame / 20 + i)})`
      ctx.fillRect(Math.round(x), Math.round(y), 1, 1)
    }
  }
}

/** One of Gwydion's marks: a triple spiral cut into the bark, glowing while lit (k 0..1). */
export function drawMark(ctx, x, y, colour, k, frame) {
  const rgb = MARK_RGB[colour % 3]
  if (k > 0) {
    const g = ctx.createRadialGradient(x, y, 1, x, y, 18)
    g.addColorStop(0, `rgba(${rgb},${0.45 * k})`)
    g.addColorStop(1, `rgba(${rgb},0)`)
    ctx.fillStyle = g
    ctx.fillRect(x - 18, y - 18, 36, 36)
  }
  ctx.strokeStyle = k > 0 ? `rgba(${rgb},${0.6 + 0.4 * k})` : `rgba(${rgb},${0.35 + 0.1 * Math.sin(frame / 25)})`
  ctx.lineWidth = 1
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 - Math.PI / 2
    const cx = x + Math.cos(a) * 3.5,
      cy = y + Math.sin(a) * 3.5
    ctx.beginPath()
    for (let t = 0; t <= 1; t += 0.1) {
      const r = 3.2 * t,
        th = a + Math.PI + t * Math.PI * 2.2
      const px = cx + Math.cos(th) * r,
        py = cy + Math.sin(th) * r
      if (t === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.stroke()
  }
}

/** A living branch reaching out from a trunk; `len` px out of `full`, glowing with its mark's colour. */
export function drawLivingBranch(ctx, x0, y, dir, len, full, colour, frame, glow) {
  if (len <= 0.5) {
    // just the bud on the bark where it will come out
    ctx.fillStyle = `rgba(${MARK_RGB[colour % 3]},${0.5 + 0.3 * Math.sin(frame / 18)})`
    ctx.fillRect(Math.round(x0 + (dir > 0 ? 0 : -2)), Math.round(y), 2, 3)
    return
  }
  const x1 = x0 + dir * len
  const l = Math.min(x0, x1)
  ctx.fillStyle = '#4e3c28'
  ctx.fillRect(Math.round(l), Math.round(y), Math.round(len), 6)
  ctx.fillStyle = '#6e563a'
  ctx.fillRect(Math.round(l), Math.round(y), Math.round(len), 1)
  ctx.fillStyle = '#2a2016'
  ctx.fillRect(Math.round(l), Math.round(y) + 5, Math.round(len), 1)
  // it tapers to a twiggy tip with new leaves
  ctx.fillStyle = '#3a6a2e'
  for (let i = 0; i < len; i += 7) {
    const sway = Math.sin(frame / 14 + i) * 1.5
    ctx.fillRect(Math.round(x0 + dir * i), Math.round(y + 6 + sway), 2, 2)
  }
  ctx.fillStyle = '#5a8a3a'
  ctx.fillRect(Math.round(x1 - (dir > 0 ? 3 : 0)), Math.round(y - 2), 3, 3)
  if (glow > 0) {
    ctx.fillStyle = `rgba(${MARK_RGB[colour % 3]},${0.35 * glow})`
    ctx.fillRect(Math.round(l), Math.round(y) - 1, Math.round(len), 1)
  }
  // a creak as it moves: little splinters while growing
  if (len < full)
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = 'rgba(160,130,90,0.7)'
      ctx.fillRect(Math.round(x1 + dir * (2 + i * 2)), Math.round(y - 2 + ((frame + i * 3) % 6)), 1, 1)
    }
}

/** A hound of Annwn: white, with red ears, as the tales have them. */
export function drawAnnwnHound(ctx, x, feet, dir, frame, leaping, baying = false) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(feet))
  ctx.scale(dir, 1)
  const run = leaping || baying ? 0 : Math.floor(frame / 5) % 2
  // a ghostly sheen
  ctx.fillStyle = 'rgba(220,240,255,0.15)'
  ctx.fillRect(-12, -14, 24, 14)
  ctx.fillStyle = '#e8ecf0'
  ctx.fillRect(-9, -9, 15, 5) // body
  const hy = baying ? -3 : 0 // the head thrown back to bay
  ctx.fillRect(5, -12 + hy, 5, 5) // head
  ctx.fillRect(10, -10 + hy * 1.5, 3, 2) // muzzle
  ctx.fillStyle = '#c02020'
  ctx.fillRect(6, -14 + hy, 2, 3) // red ears
  ctx.fillRect(8, -13 + hy, 1, 2)
  ctx.fillStyle = '#ff6040'
  ctx.fillRect(9, -11 + hy, 1, 1) // eye
  if (baying) {
    ctx.fillStyle = `rgba(220,240,255,${0.4 + 0.3 * Math.sin(frame / 3)})`
    ctx.fillRect(14, -18, 1, 1)
    ctx.fillRect(16, -20, 1, 1)
  }
  ctx.fillStyle = '#d0d6dc'
  // legs, stretched when leaping
  if (leaping) {
    ctx.fillRect(-11, -6, 4, 1)
    ctx.fillRect(5, -5, 4, 1)
  } else {
    ctx.fillRect(-8 + run, -4, 2, 4)
    ctx.fillRect(-5 - run, -4, 2, 4)
    ctx.fillRect(2 + run, -4, 2, 4)
    ctx.fillRect(4 - run, -4, 2, 4)
  }
  ctx.fillRect(-12, -10 + run, 3, 2) // tail
  ctx.restore()
}

/** One of Arawn's thorn-creepers: a tumbling knot of black briar. */
export function drawThornCreeper(ctx, x, y, r, angle, frame) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.rotate(angle)
  ctx.strokeStyle = '#2a1a1e'
  ctx.lineWidth = 2
  for (let i = 0; i < 5; i++) {
    ctx.beginPath()
    ctx.arc(0, 0, r - (i % 2) * 2, i * 1.3, i * 1.3 + 3.6)
    ctx.stroke()
  }
  ctx.fillStyle = '#5a2a30'
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2
    ctx.fillRect(Math.cos(a) * (r + 1) - 1, Math.sin(a) * (r + 1) - 1, 2, 2)
  }
  ctx.fillStyle = `rgba(200,40,60,${0.5 + 0.3 * Math.sin(frame / 9)})`
  ctx.fillRect(-1, -1, 2, 2)
  ctx.restore()
}

/** A sprig of alder: a twig with toothed leaves and the little dark cones. */
export function drawAlderSprig(ctx, x, y, frame) {
  const bob = Math.round(Math.sin(frame / 20) * 1.5)
  y += bob
  const gl = ctx.createRadialGradient(x, y, 1, x, y, 10)
  gl.addColorStop(0, `rgba(210,240,170,${0.35 + 0.15 * Math.sin(frame / 15)})`)
  gl.addColorStop(1, 'rgba(210,240,170,0)')
  ctx.fillStyle = gl
  ctx.fillRect(x - 10, y - 10, 20, 20)
  ctx.fillStyle = '#5a4028'
  ctx.fillRect(x - 5, y + 3, 10, 1)
  ctx.fillRect(x - 1, y - 4, 1, 8)
  ctx.fillStyle = '#4a7a30'
  ctx.fillRect(x - 5, y - 2, 4, 3)
  ctx.fillRect(x + 1, y - 4, 4, 3)
  ctx.fillRect(x + 1, y + 0, 3, 2)
  ctx.fillStyle = '#6a9a40'
  ctx.fillRect(x - 5, y - 2, 4, 1)
  ctx.fillRect(x + 1, y - 4, 4, 1)
  ctx.fillStyle = '#3a2418' // cones
  ctx.fillRect(x - 3, y + 4, 2, 2)
  ctx.fillRect(x + 2, y + 4, 2, 2)
}

/** The great Alder at the summit, first in the line of battle. `wake` 0..1 as it stirs; `uproot` lifts it. */
export function drawGreatAlder(ctx, x, base, frame, wake = 0, uproot = 0) {
  const sway = Math.sin(frame / 40) * (1 + wake * 3)
  const y = base - uproot
  // roots
  ctx.fillStyle = '#2e2216'
  for (let i = -3; i <= 3; i++) ctx.fillRect(Math.round(x + i * 6 - 2), Math.round(y - 4), 4, 4 + uproot * 0.3)
  // trunk
  ctx.fillStyle = '#3e3022'
  ctx.fillRect(Math.round(x - 6), Math.round(y - 40), 12, 40)
  ctx.fillStyle = '#58462e'
  ctx.fillRect(Math.round(x - 6), Math.round(y - 40), 2, 40)
  // a face in the bark, once it wakes
  if (wake > 0) {
    ctx.fillStyle = `rgba(200,240,160,${wake})`
    ctx.fillRect(Math.round(x - 3), Math.round(y - 30), 2, 2)
    ctx.fillRect(Math.round(x + 2), Math.round(y - 30), 2, 2)
    ctx.fillStyle = `rgba(20,14,8,${wake})`
    ctx.fillRect(Math.round(x - 2), Math.round(y - 24), 5, 2)
  }
  // the crown, dark green, toothed
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2
    const cx = x + sway + Math.cos(a) * 18,
      cy = y - 50 + Math.sin(a) * 9
    ctx.fillStyle = i % 2 ? '#24401e' : '#2e5226'
    ctx.beginPath()
    ctx.ellipse(cx, cy, 10, 7, a, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = '#3a6a2e'
  ctx.beginPath()
  ctx.ellipse(x + sway, y - 53, 14, 9, 0, 0, Math.PI * 2)
  ctx.fill()
  if (wake > 0) {
    ctx.fillStyle = `rgba(180,240,140,${0.25 * wake})`
    ctx.beginPath()
    ctx.ellipse(x + sway, y - 40, 30, 26, 0, 0, Math.PI * 2)
    ctx.fill()
  }
}

/** Gwydion the enchanter: grey-cloaked, with his staff; `k` fades him in. */
export function drawGwydion(ctx, x, feet, k, frame, raise = 0) {
  if (k <= 0) return
  ctx.save()
  ctx.globalAlpha *= k
  ctx.translate(Math.round(x), Math.round(feet))
  ctx.fillStyle = '#6a6a74'
  ctx.beginPath()
  ctx.moveTo(-6, 0)
  ctx.lineTo(6, 0)
  ctx.lineTo(3, -20)
  ctx.lineTo(-3, -20)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#8a8a94'
  ctx.fillRect(-3, -20, 6, 2)
  ctx.fillStyle = '#d8c0a0'
  ctx.fillRect(-2, -26, 4, 5) // face
  ctx.fillStyle = '#c8c8d0'
  ctx.fillRect(-3, -22, 6, 4) // beard
  ctx.fillStyle = '#4a4a54'
  ctx.fillRect(-3, -28, 6, 3) // hood
  // the staff, raised as he strikes the trees
  ctx.fillStyle = '#6a4a2a'
  ctx.fillRect(7, -24 - raise * 8, 2, 24)
  ctx.fillStyle = `rgba(160,240,140,${0.6 + 0.4 * Math.sin(frame / 6)})`
  ctx.fillRect(6, -26 - raise * 8, 4, 3)
  ctx.restore()
}

/**
 * A tree on the march, striding on its roots. `kind` 0 alder, 1 birch, 2 oak, 3 holly or thorn; `eyes` lights a face
 * in the bark (the great Alder leading the line).
 */
export function drawMarchingTree(ctx, x, base, kind, frame, scale = 1, eyes = false) {
  const step = Math.sin(frame / 9 + x / 40)
  const h = [78, 92, 100, 64][kind] * scale,
    w = [9, 5, 15, 7][kind] * scale
  const bark = ['#2e2418', '#d8d6cc', '#2a2014', '#2a2418'][kind]
  const lean = step * 2
  ctx.save()
  ctx.translate(Math.round(x), Math.round(base))
  // root-legs, striding
  ctx.strokeStyle = bark === '#d8d6cc' ? '#8a887e' : bark
  ctx.lineWidth = Math.max(2, w / 3)
  for (const s of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(s * w * 0.3, -10 * scale)
    ctx.lineTo(s * w * 0.6 + step * s * 5, -3)
    ctx.lineTo(s * w * 0.9 + step * s * 7, 0)
    ctx.stroke()
  }
  // the trunk, leaning into each stride
  ctx.fillStyle = bark
  ctx.beginPath()
  ctx.moveTo(-w / 2, -8 * scale)
  ctx.lineTo(w / 2, -8 * scale)
  ctx.lineTo(w / 3 + lean, -h * 0.8)
  ctx.lineTo(-w / 3 + lean, -h * 0.8)
  ctx.closePath()
  ctx.fill()
  if (kind === 1) {
    ctx.fillStyle = '#2a2a26' // the birch's dark marks
    for (let y = 14; y < h * 0.8; y += 8) ctx.fillRect(-w / 2 + ((y * 7) % 3), -y, Math.max(2, w * 0.6), 1)
  }
  // arms
  ctx.strokeStyle = bark
  ctx.lineWidth = Math.max(1.5, w / 4)
  for (const s of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(lean * 0.6, -h * 0.55)
    ctx.lineTo(s * (12 + w) * scale + lean, -h * 0.68 - step * s * 4)
    ctx.stroke()
  }
  // the crown
  const crowns = {
    0: [['#1e3a1a', 0, -0.88, 13, 20]], // alder: dark, tall, conical
    1: [
      ['#5a8a3a', 0, -0.9, 9, 18],
      ['#6a9a46', 3, -0.8, 7, 12],
    ], // birch: light and slight
    2: [
      ['#22381a', -12, -0.82, 16, 13],
      ['#2a4420', 10, -0.84, 17, 14],
      ['#2e4a22', 0, -0.98, 18, 14],
      ['#1e3418', -2, -0.74, 20, 10],
    ], // oak: broad
    3: [
      ['#1a3016', 0, -0.92, 12, 14],
      ['#2a1e14', 0, -0.8, 13, 6],
    ],
  }[kind]
  for (const [c, dx, dy, rx, ry] of crowns) {
    ctx.fillStyle = c
    ctx.beginPath()
    ctx.ellipse(dx * scale + lean * 1.4, dy * h, rx * scale, ry * scale, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  if (kind === 3) {
    ctx.fillStyle = '#b02020' // holly berries
    for (let i = 0; i < 5; i++) ctx.fillRect(((i * 7) % 16) - 8, -h * 0.92 + ((i * 5) % 10) - 4, 2, 2)
  }
  if (eyes) {
    ctx.fillStyle = `rgba(200,250,160,${0.7 + 0.3 * Math.sin(frame / 5)})`
    ctx.fillRect(-3 + lean * 0.4, -h * 0.5, 2, 2)
    ctx.fillRect(2 + lean * 0.4, -h * 0.5, 2, 2)
  }
  ctx.restore()
}
