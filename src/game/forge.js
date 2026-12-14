// The Forge of Etna: lifts, gears, gongs, geysers, the golden maidens and the four metals

import { clang, gong, whoosh } from '../audio.js'
import { HERO_BOX, TILE } from '../config.js'
import { GEYSER, METALS } from '../render.js'
import { GEAR, GONG_COOLDOWN, LIFT, MAIDEN, overlap } from './constants.js'

export const forgeMethods = {
  // ------------------------------------------------------------ the forge: moving platforms
  placeGondolas(first = false) {
    for (const g of this.gears) {
      g.gondolas.forEach((m, k) => {
        const a = g.angle + (k * Math.PI) / 2
        m.pinX = g.cx + Math.cos(a) * g.R
        m.pinY = g.cy + Math.sin(a) * g.R
        m.px = first ? m.pinX - m.w / 2 : m.x
        m.py = first ? m.pinY : m.y
        m.x = m.pinX - m.w / 2
        m.y = m.pinY
      })
    }
  },

  /** Lifts, gears and their riders are done; now the gongs, geysers, maidens and the forge itself. */
  updateForge() {
    const h = this.hero
    const box = { l: h.x - HERO_BOX.w / 2, r: h.x + HERO_BOX.w / 2, t: h.y - HERO_BOX.h, b: h.y }
    for (const g of this.gongs) {
      if (g.cool > 0) g.cool--
      g.swing = Math.max(0, g.swing - 0.008)
      const near = overlap(box, { l: g.c * TILE, r: g.c * TILE + TILE, t: (g.r - 1) * TILE, b: (g.r + 1) * TILE })
      if (near && !g.near && !this.gongHint) {
        this.gongHint = true
        this.say('A great bronze gong. Press UP to strike it.', 150)
      }
      g.near = near
      if (near && this.pressed('up') && g.cool === 0 && h.state === 'ground') {
        g.cool = GONG_COOLDOWN
        g.swing = 1
        this.gearDir = -this.gearDir
        gong()
        this.say('The gong booms through the mountain, and every wheel turns back.', 150)
      }
    }
    for (const gy of this.geysers) {
      const t = (this.tick + gy.phase) % GEYSER.cycle
      if (t === GEYSER.idle + GEYSER.bubble) whoosh()
    }
    for (const m of this.maidens) {
      m.t++
      if (m.state === 'walk') {
        m.x += m.dir * MAIDEN.walk
        if (m.x <= m.minX) {
          m.x = m.minX
          m.dir = 1
        }
        if (m.x >= m.maxX) {
          m.x = m.maxX
          m.dir = -1
        }
        if (--m.timer <= 0) {
          m.state = 'thrust'
          m.timer = MAIDEN.thrust
        }
      } else if (--m.timer <= 0) {
        m.state = 'walk'
        m.timer = MAIDEN.every
      }
    }
    if (this.forge && !this.forged && this.tick % 30 === 20) clang(0.025)
  },

  /** The bronze maiden's spear, while it is thrust out. */
  spearBox(m) {
    if (m.state !== 'thrust') return null
    const k = MAIDEN.thrust - m.timer
    if (k < 8 || k > 24) return null
    const near = m.x + m.dir * 6,
      far = m.x + m.dir * (6 + MAIDEN.reach)
    return { l: Math.min(near, far), r: Math.max(near, far), t: m.y - 21, b: m.y - 15 }
  },

  initForge(ents, of, lvl) {
    // the Forge of Etna: lifts, great gears, gongs, lava geysers, bronze maidens, the four metals
    this.lifts = of('lift').map((e) => {
      const base = (e.r + 1) * TILE
      return {
        x: e.c * TILE,
        y: base,
        px: e.c * TILE,
        py: base,
        w: LIFT.w,
        base,
        top: base - (3 + (e.variant ?? 0)) * TILE,
        dir: -1,
        wait: LIFT.wait,
      }
    })
    this.gears = of('gear').map((e) => ({
      cx: e.c * TILE + 8,
      cy: (e.r + 1) * TILE,
      R: 32 + 8 * (e.variant ?? 0),
      angle: 0,
      gondolas: [0, 1, 2, 3].map(() => ({ x: 0, y: 0, px: 0, py: 0, w: GEAR.gondolaW, pinX: 0, pinY: 0 })),
    }))
    this.gearDir = 1
    this.placeGondolas(true)
    this.movers = [...this.lifts, ...this.gears.flatMap((g) => g.gondolas)]
    this.gongs = of('gong').map((e) => ({ c: e.c, r: e.r, cool: 0, swing: 0, near: false }))
    this.geysers = of('geyser').map((e) => ({ c: e.c, r: e.r, phase: (e.variant ?? 0) * 65, top: null }))
    this.maidens = of('maiden').map((e) => {
      const x = e.c * TILE + TILE,
        y = (e.r + 1) * TILE
      const [minX, maxX] = this.walkRange(e.c, e.r + 1)
      return { x, y, dir: (e.dir ?? 1) < 0 ? -1 : 1, minX, maxX, state: 'walk', timer: MAIDEN.every, t: 0 }
    })
    this.ingots = of('ingot').map((e) => ({ c: e.c, r: e.r, metal: (e.variant ?? 0) % 4, got: false, warned: false }))
    this.forge = ents.find((e) => e.type === 'forge') ?? null
    this.carrying = null
    this.delivered = []
    this.forged = false
    this.gongHint = false
    this.tick = 0
  },

  pickupsForge(h, box) {
    // the four metals, carried one at a time to Hephaestus
    for (const ig of this.ingots) {
      if (ig.got) continue
      const near = overlap(box, { l: ig.c * TILE + 2, r: ig.c * TILE + 14, t: ig.r * TILE + 4, b: (ig.r + 1) * TILE })
      if (!near) {
        ig.warned = false
        continue
      }
      if (this.carrying === null) {
        ig.got = true
        this.carrying = ig.metal
        this.say(`An ingot of ${METALS[ig.metal].name}, still warm. Take it to the forge.`, 150)
      } else if (!ig.warned) {
        ig.warned = true
        this.say('The ingots are too heavy to carry two at once.', 150)
      }
    }
    if (this.forge && this.carrying !== null) {
      const fb = {
        l: this.forge.c * TILE,
        r: (this.forge.c + 3) * TILE,
        t: (this.forge.r - 1) * TILE,
        b: (this.forge.r + 1) * TILE,
      }
      if (overlap(box, fb)) {
        this.delivered.push(this.carrying)
        this.carrying = null
        clang(0.12)
        const left = this.ingots.length - this.delivered.length
        if (left === 0) {
          this.forged = true
          gong()
          this.say('The lame god strikes, and strikes, and lifts the Shield of Achilles from the fire.', 260)
        } else {
          this.say(
            `Hephaestus takes the ${METALS[this.delivered[this.delivered.length - 1]].name} without a word. ${left} more.`,
            160,
          )
        }
      }
    }
    return false
  },

  dangerForge(h, inner) {
    for (const gy of this.geysers) {
      const t = (this.tick + gy.phase) % GEYSER.cycle
      if (t < GEYSER.idle + GEYSER.bubble) continue
      const e = t - GEYSER.idle - GEYSER.bubble,
        len = GEYSER.cycle - GEYSER.idle - GEYSER.bubble
      const top = (gy.r + 1) * TILE - GEYSER.height * Math.min(1, e / 8, (len - e) / 10)
      if (overlap(inner, { l: gy.c * TILE + 3, r: gy.c * TILE + 13, t: top, b: (gy.r + 1) * TILE })) {
        this.die()
        return true
      }
    }
    for (const m of this.maidens) {
      if (overlap(inner, { l: m.x - MAIDEN.w / 2, r: m.x + MAIDEN.w / 2, t: m.y - MAIDEN.h, b: m.y })) {
        this.die()
        return true
      }
      const sp = this.spearBox(m)
      if (sp && overlap(inner, sp)) {
        this.die()
        return true
      }
    }
    return false
  },
}
