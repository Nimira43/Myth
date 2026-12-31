// The sky behind every screen: storm, moon and hills, the open-air ascent, and the switch that picks each level's backdrop

import { VIEW_H, VIEW_W } from '../config.js'
import { drawDuatBackdrop } from './barque.js'
import { drawAbydosBackdrop } from './osiris.js'
import { drawPyramidBackdrop } from './unas.js'
import { drawTaraBackdrop } from './tara.js'
import { drawDagdaBackdrop } from './dagda.js'
import { drawMoyleBackdrop } from './moyle.js'
import { drawCulannBackdrop } from './culann.js'
import { drawLeapsBackdrop } from './leaps.js'
import { drawAnnwnBackdrop } from './annwn.js'
import { drawMereBackdrop } from './mere.js'
import { drawBarrowBackdrop } from './barrow.js'
import { drawWaylandBackdrop } from './wayland.js'
import { drawLindenBackdrop } from './linden.js'
import { drawGoddeuBackdrop } from './goddeu.js'
import { drawGwaelodBackdrop } from './gwaelod.js'
import { drawSegaisBackdrop } from './segais.js'
import { drawForgeBackdrop } from './forge.js'
import { drawGardenBackdrop } from './garden.js'
import { drawLabyrinthBackdrop } from './labyrinth.js'
import { drawLoomBackdrop } from './tapestry.js'
import { drawTempleBackdrop } from './temple.js'
import { drawUnderworldBackdrop } from './underworld.js'
import { backdrops, deadTree, hashString, seeded } from './util.js'

// A storm-dark sky per zone: a moon fighting through cloud, distant hills,
// two layers of dead-tree forest and a band of ground mist. Cached per zone.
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
  if (setting === 'temple') {
    drawTempleBackdrop(ctx, zone)
    return
  }
  if (setting === 'linden') {
    drawLindenBackdrop(ctx, performance.now() / 16)
    return
  }
  if (setting === 'wayland') {
    drawWaylandBackdrop(ctx, performance.now() / 16)
    return
  }
  if (setting === 'barrow') {
    drawBarrowBackdrop(ctx, zone)
    return
  }
  if (setting === 'mere') {
    drawMereBackdrop(ctx, zone)
    return
  }
  if (setting === 'annwn') {
    drawAnnwnBackdrop(ctx, zone)
    return
  }
  if (setting === 'goddeu') {
    drawGoddeuBackdrop(ctx, zone)
    return
  }
  if (setting === 'gwaelod') {
    drawGwaelodBackdrop(ctx, zone)
    return
  }
  if (setting === 'segais') {
    drawSegaisBackdrop(ctx, zone)
    return
  }
  if (setting === 'leaps') {
    drawLeapsBackdrop(ctx, zone)
    return
  }
  if (setting === 'culann') {
    drawCulannBackdrop(ctx, zone)
    return
  }
  if (setting === 'moyle') {
    drawMoyleBackdrop(ctx, zone)
    return
  }
  if (setting === 'dagda') {
    drawDagdaBackdrop(ctx, zone)
    return
  }
  if (setting === 'tara') {
    drawTaraBackdrop(ctx, zone)
    return
  }
  if (setting === 'pyramid') {
    drawPyramidBackdrop(ctx, zone)
    return
  }
  if (setting === 'abydos') {
    drawAbydosBackdrop(ctx, zone)
    return
  }
  if (setting === 'duat') {
    drawDuatBackdrop(ctx, zone)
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

    // aurora (Norse)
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

    // moon with a halo, half lost in cloud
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

    // cloud bands drifting across the moon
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

    // distant hills
    g.fillStyle = zone.far
    g.globalAlpha = 0.85
    for (let x = 0; x < VIEW_W; x++) {
      const h = 60 + Math.sin(x / 61 + zone.id.length) * 20 + Math.sin(x / 17) * 5
      g.fillRect(x, VIEW_H - h - 10, 1, h + 10)
    }
    g.globalAlpha = 1

    // two rows of dead trees: far (lighter, smaller) and near (black)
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

    // ground mist
    const mist = g.createLinearGradient(0, VIEW_H - 90, 0, VIEW_H)
    mist.addColorStop(0, zone.mist + '00')
    mist.addColorStop(1, zone.mist + '55')
    g.fillStyle = mist
    g.fillRect(0, VIEW_H - 90, VIEW_W, 90)

    backdrops.set(zone.id, cv)
  }
  ctx.drawImage(cv, 0, 0)
}

/** The path up from Hades: steep black rock, a faint grey light far above. */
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
    // the far-off light of the living world
    const light = g.createRadialGradient(VIEW_W * 0.85, -20, 10, VIEW_W * 0.85, -20, 220)
    light.addColorStop(0, 'rgba(190,200,210,0.35)')
    light.addColorStop(1, 'rgba(190,200,210,0)')
    g.fillStyle = light
    g.fillRect(0, 0, VIEW_W, VIEW_H)
    // jagged rock walls closing in from both sides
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
