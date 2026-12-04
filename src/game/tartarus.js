// The Crag of Tartarus: Tantalus's fruit and Sisyphus's boulder

import { PHYSICS, TILE, VIEW_H } from '../config.js'
import { BOULDER, FRUIT } from './constants.js'

export const tartarusMethods = {
  /** Tantalus's fruit drifts away from anyone who comes near, and back home when they leave. */
  updateFruit() {
    const h = this.hero
    for (const f of this.fruits) {
      if (f.got) continue
      const dx = f.x - h.x
      const near = Math.abs(dx) < FRUIT.sense && Math.abs(h.y - 16 - f.y) < 28
      if (near) f.x += (Math.sign(dx) || 1) * FRUIT.flee
      else if (Math.abs(f.x - f.homeX) > 0.5) f.x += Math.sign(f.homeX - f.x) * FRUIT.home
      f.x = Math.max(f.minX, Math.min(f.maxX, f.x))
    }
  },

  /**
   * Sisyphus pushes; the boulder breaks loose and rolls, bouncing off walls
   * and dropping off ledges, until it falls away. Then he starts again.
   */
  updateSisyphi() {
    for (const s of this.sisyphi) {
      s.t++
      if (s.state === 'push') {
        if (--s.timer <= 0) {
          s.boulder = { x: s.x + s.dir * 10, y: s.y - BOULDER.r, vx: s.dir * BOULDER.speed, vy: 0, angle: 0, life: 0 }
          s.state = 'despair'
        }
        continue
      }
      const b = s.boulder
      if (!b) {
        s.state = 'push'
        s.timer = BOULDER.push
        continue
      }
      b.life++
      const feet = b.y + BOULDER.r
      const grounded = feet % TILE === 0 && this.supported(b.x, feet, 12)
      if (grounded) {
        const ac = Math.floor((b.x + Math.sign(b.vx) * (BOULDER.r + 1)) / TILE)
        if (this.isSolid(ac, Math.floor(b.y / TILE))) b.vx = -b.vx // bounce off the rock
        b.x += b.vx
        b.angle += b.vx / BOULDER.r
      } else {
        b.vy = Math.min(b.vy + PHYSICS.gravity, PHYSICS.maxFall + 1)
        const nf = feet + b.vy
        const rowTop = Math.floor(nf / TILE) * TILE
        if (feet <= rowTop && nf >= rowTop && this.supported(b.x, rowTop, 12)) {
          b.y = rowTop - BOULDER.r
          b.vy = 0
        } else b.y += b.vy
        b.x += b.vx * 0.5
      }
      const inHazard = this.behaviour(Math.floor(b.x / TILE), Math.floor(b.y / TILE)) === 'hazard'
      if (inHazard || b.y > VIEW_H + 20 || b.life > BOULDER.life) s.boulder = null
    }
  },

  initTartarus(ents, of, lvl) {
    // Tartarus: Tantalus's fruit, Sisyphus's boulder, Ixion's wheel
    this.fruits = of('fruit').map((e) => {
      const [minX, maxX] = this.rowRange(e.c, e.r)
      return { x: e.c * TILE + 8, y: e.r * TILE + 9, homeX: e.c * TILE + 8, minX, maxX, got: false }
    })
    this.tantali = of('tantalus')
    this.sisyphi = of('sisyphus').map((e) => ({
      x: e.c * TILE + TILE,
      y: (e.r + 1) * TILE,
      dir: (e.dir ?? -1) < 0 ? -1 : 1,
      state: 'push',
      timer: 90,
      boulder: null,
      t: 0,
    }))
    this.wheels = of('wheel').map((e) => ({
      cx: e.c * TILE + 2 * TILE,
      cy: (e.r + 1) * TILE - 2 * TILE,
      dir: (e.dir ?? 1) < 0 ? -1 : 1,
      angle: 0,
      fires: [],
    }))
  },
}
