// The Isle of the Gorgons: Medusa's gaze, the statues and Perseus

import { hiss, stoneCrack } from '../audio.js'
import { TILE } from '../config.js'
import { drawSprite } from '../sprites.js'
import { MEDUSA } from './constants.js'

export const gorgonsMethods = {
  /**
   * Medusa rests (eyes shut), wakes with a hiss, then gazes the way she faces.
   * Anyone in her sight who is facing her turns to stone, unless they are
   * hidden behind rock or a statue, climbing, or looking only into a raised
   * shield. After each gaze she turns about.
   */
  updateMedusas() {
    for (const m of this.medusas) {
      m.t++
      if (m.state === 'rest') {
        if (--m.timer <= 0) {
          m.state = 'wake'
          m.timer = MEDUSA.wake
          hiss()
        }
      } else if (m.state === 'wake') {
        if (--m.timer <= 0) {
          m.state = 'gaze'
          m.timer = MEDUSA.gaze
        }
      } else {
        if (this.status === 'playing' && this.inGaze(m)) {
          this.petrify()
          return
        }
        if (--m.timer <= 0) {
          m.state = 'rest'
          m.timer = MEDUSA.rest
          m.dir = -m.dir
        }
      }
    }
  },

  medusaEye(m) {
    return { x: m.x + m.dir * 2, y: m.y - 25 }
  },

  /** Can this Medusa see Sally's face right now? */
  inGaze(m) {
    const h = this.hero
    if (h.state === 'climb' || h.raised) return false
    const eye = this.medusaEye(m)
    const head = { x: h.x, y: h.y - 24 }
    const dx = head.x - eye.x,
      dy = head.y - eye.y
    if (Math.sign(dx) !== m.dir || Math.abs(dx) > MEDUSA.range || Math.abs(dy) > Math.abs(dx) + 8) return false
    if (Math.sign(eye.x - h.x) !== h.dir) return false // Sally has her back to her
    return this.lineOfSight(eye, head)
  },

  lineOfSight(a, b) {
    const dist = Math.hypot(b.x - a.x, b.y - a.y)
    const steps = Math.ceil(dist / 4)
    for (let i = 1; i < steps; i++) {
      const x = a.x + ((b.x - a.x) * i) / steps,
        y = a.y + ((b.y - a.y) * i) / steps
      if (this.isSolid(Math.floor(x / TILE), Math.floor(y / TILE))) return false
      for (const st of this.statues) {
        if (x >= st.c * TILE + 2 && x <= st.c * TILE + 14 && y >= (st.r - 1) * TILE + 2 && y <= (st.r + 1) * TILE)
          return false
      }
    }
    return true
  },

  petrify() {
    if (this.status !== 'playing') return
    this.status = 'stone'
    this.timer = 0
    this.deaths++
    stoneCrack()
    this.say('You looked upon Medusa.', 140)
  },

  drawPerseus(ctx, x, y, dir, walking, f, gear) {
    const sheet = this.sprites.perseus
    const fr = walking ? Math.floor(f / 8) % 4 : 0
    drawSprite(ctx, sheet, walking ? 'walk' : 'idle', fr, x, y, dir < 0)
    if (gear.sandals) {
      const flap = Math.floor(f / 5) % 2
      ctx.fillStyle = '#f0f0f0'
      ctx.fillRect(Math.round(x - dir * 4) - 1, y - 4 - flap, 3, 2)
      ctx.fillRect(Math.round(x - dir * 5) - 1, y - 6 - flap, 2, 2)
    }
    if (gear.helm) {
      ctx.fillStyle = '#1a1820'
      ctx.fillRect(Math.round(x) - 4, y - 32, 8, 4)
      ctx.fillStyle = '#4a2a6a'
      ctx.fillRect(Math.round(x) - 1, y - 35, 2, 3)
    }
    if (gear.shield) this.drawShieldOn(ctx, x, y, dir, gear.raised, f)
  },
}
