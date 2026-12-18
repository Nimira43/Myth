// The Bridge of the Leaps: Scáthach's island in the mist, the bridge that tilts and throws, the phantom warriors,
// the ogham staves, her fortress gate, and in the ending Cú Chulainn's salmon leap and Scáthach herself

import { VIEW_H, VIEW_W } from '../config.js'
import { drawOgham } from './tara.js'
import { backdrops, hashString, seeded } from './util.js'

/** A grey dawn over the island: ridge after ridge of black mountains fading into mist, the sea far below. */
export function drawLeapsBackdrop(ctx, zone) {
  const key = zone.id + '|leaps'
  let cv = backdrops.get(key)
  if (!cv) {
    cv = document.createElement('canvas')
    cv.width = VIEW_W
    cv.height = VIEW_H
    const g = cv.getContext('2d')
    const rand = seeded(hashString(key))
    const sky = g.createLinearGradient(0, 0, 0, VIEW_H)
    sky.addColorStop(0, '#3a4250')
    sky.addColorStop(0.45, '#8a8e96')
    sky.addColorStop(0.7, '#aaa8a6')
    sky.addColorStop(1, '#6a6e76')
    g.fillStyle = sky
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    // a low sun behind the cloud
    const sun = g.createRadialGradient(150, 120, 0, 150, 120, 140)
    sun.addColorStop(0, 'rgba(255,230,190,0.45)')
    sun.addColorStop(1, 'rgba(255,230,190,0)')
    g.fillStyle = sun
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    // ranges of jagged mountains, each paler with distance (the Cuillin)
    const ranges = [
      [150, 60, '#6a707a', 0.5],
      [185, 75, '#4e545e', 0.7],
      [225, 90, '#363b44', 0.9],
    ]
    for (const [base, amp, col, a] of ranges) {
      g.globalAlpha = a
      g.fillStyle = col
      g.beginPath()
      g.moveTo(0, VIEW_H)
      let y = base
      for (let x = 0; x <= VIEW_W; x += 6) {
        y += (rand() - 0.5) * 14
        y = Math.max(base - amp, Math.min(base + 10, y))
        g.lineTo(x, y + Math.sin(x / 50) * amp * 0.3)
      }
      g.lineTo(VIEW_W, VIEW_H)
      g.fill()
      // mist lying in the corries below each range
      const mist = g.createLinearGradient(0, base - 10, 0, base + 40)
      mist.addColorStop(0, 'rgba(200,204,210,0)')
      mist.addColorStop(1, 'rgba(200,204,210,0.5)')
      g.fillStyle = mist
      g.fillRect(0, base - 10, VIEW_W, 50)
    }
    g.globalAlpha = 1
    // the deep chasm under everything, full of cloud
    const deep = g.createLinearGradient(0, 220, 0, VIEW_H)
    deep.addColorStop(0, 'rgba(180,186,194,0)')
    deep.addColorStop(1, 'rgba(160,166,176,0.75)')
    g.fillStyle = deep
    g.fillRect(0, 220, VIEW_W, VIEW_H - 220)
    // gulls
    g.fillStyle = 'rgba(40,44,50,0.6)'
    for (let i = 0; i < 5; i++) {
      const x = 260 + rand() * 220,
        y = 40 + rand() * 60
      g.fillRect(x - 2, y, 2, 1)
      g.fillRect(x + 1, y, 2, 1)
      g.fillRect(x, y + 1, 1, 1)
    }
    backdrops.set(key, cv)
  }
  ctx.drawImage(cv, 0, 0)
}

/** Drifting mist, in front of the cliffs, thickest down in the chasm. */
export function drawLeapsMist(ctx, frame) {
  for (let i = 0; i < 7; i++) {
    const y = 210 + i * 16
    const x = ((frame * (0.2 + (i % 3) * 0.1) + i * 97) % (VIEW_W + 200)) - 100
    const g = ctx.createRadialGradient(x, y, 0, x, y, 90)
    g.addColorStop(0, `rgba(210,214,220,${0.1 + i * 0.03})`)
    g.addColorStop(1, 'rgba(210,214,220,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - 90, y - 40, 180, 80)
  }
}

/**
 * Scáthach's bridge: a single narrow span of stone on a pivot over the chasm. θ tilts it; the support is a needle of
 * rock rising from the mist to its middle.
 */
export function drawLeapBridge(ctx, b, frame) {
  const c = Math.cos(b.theta),
    s = Math.sin(b.theta)
  // the needle of rock it balances on
  ctx.fillStyle = '#3a3c40'
  ctx.beginPath()
  ctx.moveTo(b.pvx - 3, b.pvy + 4)
  ctx.lineTo(b.pvx + 3, b.pvy + 4)
  ctx.lineTo(b.pvx + 10, VIEW_H)
  ctx.lineTo(b.pvx - 10, VIEW_H)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#52555a'
  ctx.fillRect(b.pvx - 3, b.pvy + 4, 2, VIEW_H - b.pvy)
  // the span
  ctx.save()
  ctx.translate(b.pvx, b.pvy)
  ctx.rotate(b.theta)
  ctx.fillStyle = '#6a6c70'
  ctx.fillRect(-b.L, 0, b.L * 2, 5)
  ctx.fillStyle = '#8a8c90'
  ctx.fillRect(-b.L, 0, b.L * 2, 1)
  ctx.fillStyle = '#3e4044'
  ctx.fillRect(-b.L, 5, b.L * 2, 2)
  // the joints between its slabs, and moss
  for (let x = -b.L + 12; x < b.L; x += 16) {
    ctx.fillStyle = '#4a4c50'
    ctx.fillRect(x, 1, 1, 4)
  }
  ctx.fillStyle = '#4a6a3a'
  ctx.fillRect(-b.L + 4, 0, 6, 1)
  ctx.fillRect(b.L - 20, 0, 4, 1)
  // the pivot stone
  ctx.fillStyle = '#2a2c30'
  ctx.beginPath()
  ctx.arc(0, 6, 4, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
  // dust and grit spilling from the low end when it is steep
  if (Math.abs(b.theta) > 0.18) {
    const side = Math.sign(b.theta)
    const ex = b.pvx + side * b.L * c,
      ey = b.pvy + side * b.L * s
    for (let i = 0; i < 3; i++) {
      const u = ((frame + i * 9) % 24) / 24
      ctx.fillStyle = `rgba(120,120,124,${1 - u})`
      ctx.fillRect(Math.round(ex + side * (1 + i)), Math.round(ey + 4 + u * 20), 1, 1)
    }
  }
}

/**
 * A phantom warrior of Scáthach's school, half there in the mist: a tall ghost with a shield, thrusting a spear.
 * k (0..1) is how solid it has become; thrust (0..1) how far the spear is out.
 */
export function drawPhantom(ctx, x, y, dir, k, thrust, reach, frame) {
  if (k <= 0.01) return
  ctx.save()
  ctx.globalAlpha *= k * (0.7 + 0.08 * Math.sin(frame / 7))
  ctx.translate(Math.round(x), Math.round(y))
  ctx.scale(dir, 1)
  const ghost = '#c8d4e0',
    dim = '#8a9aac'
  // a trailing cloak of mist instead of legs
  ctx.fillStyle = 'rgba(200,212,224,0.5)'
  ctx.beginPath()
  ctx.moveTo(-6, -14)
  ctx.lineTo(6, -14)
  ctx.lineTo(4 + Math.sin(frame / 6) * 2, 0)
  ctx.lineTo(-8 + Math.sin(frame / 5) * 2, -2)
  ctx.closePath()
  ctx.fill()
  // body, helm, eyes
  ctx.fillStyle = ghost
  ctx.fillRect(-5, -26, 10, 13)
  ctx.fillRect(-3, -32, 7, 6)
  ctx.fillStyle = dim
  ctx.fillRect(-4, -34, 8, 2)
  ctx.fillStyle = '#2a3a5a'
  ctx.fillRect(1, -30, 2, 1)
  // the round shield on the back arm
  ctx.fillStyle = dim
  ctx.beginPath()
  ctx.arc(-6, -20, 5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = ghost
  ctx.fillRect(-7, -21, 2, 2)
  // the spear: drawn back, then driven forward at chest height
  const out = Math.round(thrust * reach)
  ctx.fillStyle = '#b0bccc'
  ctx.fillRect(-6 + out, -20, 22, 1)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(16 + out, -21, 4, 3)
  ctx.fillRect(20 + out, -20, 2, 1)
  ctx.restore()
  // the warning: a cold glint where the spear will strike
  if (k > 0.3 && thrust < 0.05) {
    ctx.fillStyle = `rgba(220,230,255,${0.5 + 0.5 * Math.sin(frame / 2)})`
    ctx.fillRect(Math.round(x + dir * (20 + reach)), Math.round(y - 21), 1, 3)
  }
}

/** An ogham stave: a peeled hazel rod notched with a name. */
export function drawStave(ctx, x, y, frame, carried = false) {
  if (!carried) {
    const g = ctx.createRadialGradient(x, y - 8, 0, x, y - 8, 12)
    g.addColorStop(0, `rgba(240,230,180,${0.3 + 0.1 * Math.sin(frame / 14)})`)
    g.addColorStop(1, 'rgba(240,230,180,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - 12, y - 20, 24, 24)
  }
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.rotate(carried ? -0.9 : -0.15)
  ctx.fillStyle = '#d8c8a0'
  ctx.fillRect(-1, -16, 2, 16)
  ctx.fillStyle = '#5a4a30'
  for (let i = 0; i < 5; i++) ctx.fillRect(i % 2 ? 1 : -2, -14 + i * 3, 2, 1)
  ctx.restore()
}

/** The gate of Dún Scáith: a stone arch in a dry-stone wall, with three sockets for the staves. */
export function drawScathGate(ctx, x, base, placed, open, frame) {
  // the wall of the fortress
  ctx.fillStyle = '#4a4c50'
  ctx.fillRect(x - 40, base - 56, 80, 56)
  for (let r = 0; r < 7; r++)
    for (let c = 0; c < 6; c++) {
      ctx.fillStyle = (r + c) % 2 ? '#56585c' : '#424448'
      ctx.fillRect(x - 40 + c * 14 + (r % 2) * 6, base - 56 + r * 8, 12, 7)
    }
  ctx.fillStyle = '#6a6c70'
  ctx.fillRect(x - 42, base - 58, 84, 3)
  // the arch, dark, or open on light
  ctx.fillStyle = open > 0 ? `rgba(255,236,200,${0.25 + open * 0.6})` : '#14161a'
  ctx.beginPath()
  ctx.moveTo(x - 12, base)
  ctx.lineTo(x - 12, base - 24)
  ctx.arc(x, base - 24, 12, Math.PI, 0)
  ctx.lineTo(x + 12, base)
  ctx.closePath()
  ctx.fill()
  if (open < 1) {
    // the door of oak boards, swinging in as it opens
    ctx.fillStyle = '#4a3420'
    const w = Math.round(24 * (1 - open))
    ctx.fillRect(x - 12, base - 30, w, 30)
    ctx.fillStyle = '#2a1c10'
    for (let i = 0; i < w; i += 5) ctx.fillRect(x - 12 + i, base - 30, 1, 30)
  }
  // the three sockets over the arch, each with its stave once set there
  for (let i = 0; i < 3; i++) {
    const sx = x - 18 + i * 18,
      sy = base - 46
    ctx.fillStyle = '#1a1c20'
    ctx.fillRect(sx - 2, sy - 4, 4, 8)
    if (i < placed) {
      drawStave(ctx, sx, sy + 6, frame, false)
      ctx.fillStyle = `rgba(240,230,180,${0.4 + 0.2 * Math.sin(frame / 10 + i)})`
      ctx.fillRect(sx - 3, sy - 5, 6, 1)
    }
  }
}

/** Cú Chulainn as a young man: dark-haired, a crimson cloak, a spear. pose 'stand' | 'flung' | 'leap' | 'crouch'. */
export function drawCuchulainn(ctx, x, base, dir, pose, frame) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(base))
  ctx.scale(dir, 1)
  if (pose === 'flung') ctx.rotate(-1.2)
  if (pose === 'leap') ctx.rotate(0.35)
  const crouch = pose === 'crouch' ? 4 : 0
  ctx.fillStyle = '#2a2018'
  if (pose === 'leap') {
    ctx.fillRect(-4, -9, 3, 7)
    ctx.fillRect(1, -7, 3, 6)
  } else {
    ctx.fillRect(-3, -9 + crouch, 2, 9 - crouch)
    ctx.fillRect(1, -9 + crouch, 2, 9 - crouch)
  }
  ctx.fillStyle = '#c8c0a8' // a white tunic
  ctx.fillRect(-4, -20 + crouch, 8, 12)
  ctx.fillStyle = '#9a1e1a' // the crimson cloak streaming
  ctx.beginPath()
  ctx.moveTo(-3, -20 + crouch)
  ctx.lineTo(-11 + Math.sin(frame / 5) * 2, -10 + crouch)
  ctx.lineTo(-4, -9 + crouch)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#d8b090'
  ctx.fillRect(-2, -26 + crouch, 5, 6)
  ctx.fillStyle = '#1a1412' // dark hair
  ctx.fillRect(-3, -28 + crouch, 6, 3)
  ctx.fillRect(-3, -26 + crouch, 2, 4)
  ctx.fillStyle = '#000'
  ctx.fillRect(2, -24 + crouch, 1, 1)
  ctx.fillStyle = '#7a5a3a'
  ctx.fillRect(4, -30 + crouch, 1, 28) // his spear
  ctx.fillStyle = '#c8ccd4'
  ctx.fillRect(3, -34 + crouch, 3, 4)
  ctx.restore()
}

/** Scáthach, the warrior woman of Skye, at her gate: tall, grey-cloaked, a spear and a round shield. */
export function drawScathach(ctx, x, base, dir, k, frame) {
  if (k <= 0) return
  ctx.save()
  ctx.globalAlpha *= k
  ctx.translate(Math.round(x), Math.round(base))
  ctx.scale(dir, 1)
  ctx.fillStyle = '#2a2a2e'
  ctx.fillRect(-3, -10, 2, 10)
  ctx.fillRect(1, -10, 2, 10)
  ctx.fillStyle = '#5a6068' // a grey cloak
  ctx.beginPath()
  ctx.moveTo(-5, -28)
  ctx.lineTo(5, -28)
  ctx.lineTo(7, -6)
  ctx.lineTo(-8, -6)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#e0c0a0'
  ctx.fillRect(-2, -34, 5, 6)
  ctx.fillStyle = '#c8c8c8' // her hair, iron-grey, bound back
  ctx.fillRect(-3, -36, 6, 3)
  ctx.fillRect(-5, -34, 3, 7)
  ctx.fillStyle = '#000'
  ctx.fillRect(2, -32, 1, 1)
  ctx.fillStyle = '#7a5a3a'
  ctx.fillRect(6, -42, 1, 40)
  ctx.fillStyle = '#c8ccd4'
  ctx.fillRect(5, -46, 3, 4)
  ctx.fillStyle = '#6a5030'
  ctx.beginPath()
  ctx.arc(-6, -18, 5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#c8a060'
  ctx.fillRect(-7, -19, 2, 2)
  ctx.restore()
}

export function drawScathachOgham(ctx, x, yBottom, k) {
  drawOgham(ctx, x, yBottom, 'SCATHACH', k, '240,230,190')
}

/** The bridge's height under a point, for the ending's staging. */
export function bridgeYAt(b, x) {
  return b.pvy + (x - b.pvx) * Math.tan(b.theta)
}
