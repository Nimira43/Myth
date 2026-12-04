// The Gates of the Underworld: the Styx, relics, seeds, obols, the thrones, Charon's ferry and Cerberus

import { TILE, VIEW_H, VIEW_W } from '../config.js'
import { drawSprite } from '../sprites.js'
import { backdrops, hashString, seeded } from './util.js'

/** Underworld: no sky. A cavern roof of stalactites, a far colonnade, embers below. */
export function drawUnderworldBackdrop(ctx, zone) {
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

    // a far ember glow along the bottom, as if fire runs beneath everything
    const glow = g.createRadialGradient(VIEW_W / 2, VIEW_H + 40, 20, VIEW_W / 2, VIEW_H + 40, VIEW_W * 0.7)
    glow.addColorStop(0, 'rgba(160,60,24,0.35)')
    glow.addColorStop(1, 'rgba(160,60,24,0)')
    g.fillStyle = glow
    g.fillRect(0, 0, VIEW_W, VIEW_H)

    // distant colonnade: the halls of Hades, barely there
    g.fillStyle = '#120c0e'
    const baseY = VIEW_H - 70
    for (let x = 6; x < VIEW_W; x += 34) {
      const h = 90 + (x % 3) * 8
      g.fillRect(x, baseY - h, 10, h + 70)
      g.fillRect(x - 2, baseY - h, 14, 3) // capital
    }
    g.fillRect(0, baseY - 104, VIEW_W, 6) // entablature
    g.fillStyle = '#0d090b'
    for (let x = 0; x < VIEW_W; x += 2) {
      // a broken pediment line
      const peak = 30 - Math.abs((x % 170) - 85) * 0.35
      if (peak > 0) g.fillRect(x, baseY - 104 - peak, 2, peak)
    }

    // cavern roof: hanging stalactites in two depths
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

    // river mist low down
    const mist = g.createLinearGradient(0, VIEW_H - 70, 0, VIEW_H)
    mist.addColorStop(0, 'rgba(120,128,140,0)')
    mist.addColorStop(1, 'rgba(120,128,140,0.25)')
    g.fillStyle = mist
    g.fillRect(0, VIEW_H - 70, VIEW_W, 70)
    backdrops.set(key, cv)
  }
  ctx.drawImage(cv, 0, 0)
}

export function drawRelic(ctx, c, r, frame) {
  // small golden amphora, bobbing and glinting
  const bob = Math.round(Math.sin(frame / 10 + c) * 1.5)
  const x = c * TILE + 4,
    y = r * TILE + 3 + bob
  const gold = '#f0c040',
    dark = '#a8781c',
    light = '#fff0a0'
  ctx.fillStyle = dark
  ctx.fillRect(x + 3, y, 3, 1) // lip
  ctx.fillRect(x + 1, y + 2, 1, 2) // handles
  ctx.fillRect(x + 7, y + 2, 1, 2)
  ctx.fillStyle = gold
  ctx.fillRect(x + 3, y + 1, 3, 2) // neck
  ctx.fillRect(x + 2, y + 3, 5, 1)
  ctx.fillRect(x + 1, y + 4, 7, 4) // body
  ctx.fillRect(x + 2, y + 8, 5, 1)
  ctx.fillRect(x + 3, y + 9, 3, 1) // foot
  ctx.fillStyle = dark
  ctx.fillRect(x + 1, y + 6, 7, 1) // band
  ctx.fillStyle = light
  if (Math.floor(frame / 20 + c) % 6 === 0) ctx.fillRect(x + 2, y + 4, 1, 2)
  else ctx.fillRect(x + 2, y + 4, 1, 1)
}

/** A single pomegranate seed (aril), glowing blood-red. */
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

/** A silver obol, spinning. */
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

/** The thrones of Hades and Persephone (3×2 tiles) with an offering dish. */
export function drawThrones(ctx, c, r, frame, offered = false) {
  const x = c * TILE,
    y = (r - 1) * TILE
  const ob = '#0e0c12',
    obHi = '#2a2636',
    bronze = '#8a6430',
    bronzeHi = '#c09048'
  ctx.fillStyle = ob
  ctx.fillRect(x, y + 27, 48, 5) // dais step
  ctx.fillStyle = obHi
  ctx.fillRect(x, y + 27, 48, 1)
  // Hades' throne (left): tall, horned back
  ctx.fillStyle = ob
  ctx.fillRect(x + 2, y + 2, 14, 25)
  ctx.fillRect(x + 1, y - 2, 3, 6)
  ctx.fillRect(x + 14, y - 2, 3, 6) // horns
  ctx.fillStyle = bronze
  ctx.fillRect(x + 2, y + 16, 14, 2)
  ctx.fillRect(x + 2, y + 2, 1, 25)
  ctx.fillStyle = obHi
  ctx.fillRect(x + 4, y + 4, 10, 1)
  // Persephone's throne (right): lower, a pomegranate gem in the back
  ctx.fillStyle = ob
  ctx.fillRect(x + 32, y + 6, 14, 21)
  ctx.fillStyle = bronze
  ctx.fillRect(x + 32, y + 16, 14, 2)
  ctx.fillRect(x + 45, y + 6, 1, 21)
  ctx.fillStyle = '#9a1428'
  ctx.fillRect(x + 37, y + 9, 4, 4)
  ctx.fillStyle = '#e04a5a'
  ctx.fillRect(x + 37, y + 9, 1, 1)
  // offering dish on a stand between them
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

/** Charon's ferry: a dark hull, a lantern on a post, the ferryman at the stern. */
export function drawFerry(ctx, x, deckY, dir, sprites, frame, moving = false) {
  const wood = '#2a1e14',
    woodHi = '#4a3624',
    woodDk = '#120c08'
  // hull sits half in the water
  ctx.fillStyle = wood
  ctx.fillRect(x, deckY, 48, 4)
  ctx.fillRect(x + 2, deckY + 4, 44, 3)
  ctx.fillRect(x + 5, deckY + 7, 38, 3)
  ctx.fillStyle = woodHi
  ctx.fillRect(x, deckY, 48, 1)
  ctx.fillStyle = woodDk
  for (let k = 8; k < 48; k += 10) ctx.fillRect(x + k, deckY + 1, 1, 6)
  // curled prow at the front
  const px = dir > 0 ? x + 46 : x - 1
  ctx.fillStyle = wood
  ctx.fillRect(px, deckY - 8, 3, 10)
  ctx.fillRect(px + (dir > 0 ? -2 : 2), deckY - 10, 3, 3)
  // lantern post at the bow, with a flickering glow
  const lx = dir > 0 ? x + 40 : x + 7
  ctx.fillStyle = woodDk
  ctx.fillRect(lx, deckY - 16, 1, 16)
  ctx.fillRect(lx, deckY - 16, dir > 0 ? 4 : -3, 1)
  const lan = lx + (dir > 0 ? 3 : -3)
  const flick = 0.6 + 0.25 * Math.sin(frame / 3) + 0.15 * Math.sin(frame / 7)
  const glow = ctx.createRadialGradient(lan, deckY - 12, 1, lan, deckY - 12, 18)
  glow.addColorStop(0, `rgba(160,220,170,${0.35 * flick})`) // a cold, corpse-light green
  glow.addColorStop(1, 'rgba(160,220,170,0)')
  ctx.fillStyle = glow
  ctx.fillRect(lan - 18, deckY - 30, 36, 36)
  ctx.fillStyle = `rgba(200,255,210,${flick})`
  ctx.fillRect(lan - 1, deckY - 14, 2, 3)
  // Charon at the stern, facing the way the boat travels
  const sx = dir > 0 ? x + 10 : x + 38
  const anim = moving ? 'pole' : 'idle'
  const fr = Math.floor(frame / (moving ? 12 : 30)) % sprites.charon.meta.animations[anim].frames
  drawSprite(ctx, sprites.charon, anim, fr, sx, deckY, dir < 0)
}

/** Cerberus with his chain staked to the ground at `postX`. */
export function drawCerberus(ctx, sprites, x, y, dir, anim, frame, postX) {
  // chain from the stake to the collar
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
