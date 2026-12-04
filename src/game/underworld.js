// The Gates of the Underworld: Charon's ferry, the skeletons, the shades and Cerberus

import { HERO_BOX, PHYSICS, SKELETON_BOX, SKELETON_SPEED, TILE, VIEW_H } from '../config.js'
import { CERBERUS, FERRY_BOARD_DELAY, FERRY_SPEED, SHADE_BOX, SHADE_SPEED } from './constants.js'

export const underworldMethods = {
  updateFerries() {
    const h = this.hero
    for (const f of this.ferries) {
      const aboard = h.state === 'ground' && this.ferryAt(h.x, h.y, HERO_BOX.w) === f
      if (f.vx) {
        // sailing: carry Sally with the boat
        const nx = Math.max(f.minX, Math.min(f.maxX, f.x + f.vx))
        const moved = nx - f.x
        f.x = nx
        if (aboard) h.x += moved
        if (f.x === f.minX || f.x === f.maxX) {
          f.vx = 0
          f.dir = f.x === f.minX ? 1 : -1
          f.waitForLeave = true
        }
        continue
      }
      if (!aboard) {
        f.boardT = 0
        f.waitForLeave = false
        f.warned = false
        continue
      }
      if (f.waitForLeave) continue
      if (++f.boardT < FERRY_BOARD_DELAY) continue
      if (this.obols > 0) {
        this.obols--
        f.vx = f.dir * FERRY_SPEED
        this.say('Charon takes the obol, and pushes off into the dark.')
      } else if (!f.warned) {
        f.warned = true
        this.say('Charon will not carry the living without an obol.')
      }
    }
  },

  updateSkeletons() {
    const { w, h } = SKELETON_BOX
    for (const s of this.skeletons) {
      s.t++
      if (!this.supported(s.x, s.y, w)) {
        s.vy = Math.min(s.vy + PHYSICS.gravity, PHYSICS.maxFall)
        const ny = s.y + s.vy
        const rowTop = Math.floor(ny / TILE) * TILE
        if (s.y <= rowTop && ny >= rowTop && this.supported(s.x, rowTop, w)) {
          s.y = rowTop
          s.vy = 0
        } else s.y = ny
        continue
      }
      // turn at walls and at the end of a ledge
      const aheadX = s.x + s.dir * (w / 2 + SKELETON_SPEED)
      const ac = Math.floor(aheadX / TILE)
      const blocked = this.isSolid(ac, Math.floor((s.y - 1) / TILE)) || this.isSolid(ac, Math.floor((s.y - h) / TILE))
      const floor = this.isStandable(ac, s.y / TILE)
      if (blocked || !floor) s.dir = -s.dir
      else s.x += s.dir * SKELETON_SPEED
    }
  },

  /** Shades drift straight up and down through platforms, turning at solid tiles or the screen edge. */
  updateShades() {
    const c = (s) => Math.floor(s.x / TILE)
    for (const s of this.shades) {
      s.t++
      const ny = s.y + s.dir * SHADE_SPEED
      const probeRow = s.dir > 0 ? Math.floor(ny / TILE) : Math.floor((ny - SHADE_BOX.h) / TILE)
      const offScreen = s.dir > 0 ? ny > VIEW_H : ny - SHADE_BOX.h < 0
      if (offScreen || this.isSolid(c(s), probeRow)) s.dir = -s.dir
      else s.y = ny
    }
  },

  /**
   * Cerberus keeps the dead from leaving. He stays at his stake unless Sally,
   * within reach of his chain, moves towards the exit. Then he lunges to the
   * end of the chain, snarls, pads back, and lies down to rest for a while.
   */
  updateCerberi() {
    const h = this.hero
    const exitX = this.exit ? this.exit.c * TILE + TILE : null
    for (const cb of this.cerberi) {
      cb.t++
      const exitDir = exitX === null ? -cb.home : Math.sign(exitX - cb.post) || -cb.home
      switch (cb.state) {
        case 'guard': {
          cb.dir = Math.sign(h.x - cb.x) || cb.home
          const near = Math.abs(h.x - cb.x) <= CERBERUS.sight && Math.abs(h.y - cb.y) < 24
          if (near && h.input === exitDir && this.status === 'playing') {
            cb.state = 'lunge'
            cb.dir = Math.sign(h.x - cb.x) || cb.home
          }
          break
        }
        case 'lunge': {
          cb.x += cb.dir * CERBERUS.lunge
          if (Math.abs(cb.x - cb.post) >= CERBERUS.chain) {
            cb.x = cb.post + Math.sign(cb.x - cb.post) * CERBERUS.chain
            cb.state = 'snarl'
            cb.timer = CERBERUS.snarl
          }
          break
        }
        case 'snarl':
          if (--cb.timer <= 0) cb.state = 'return'
          break
        case 'return': {
          const d = cb.post - cb.x
          cb.dir = Math.sign(d) || cb.home
          if (Math.abs(d) <= CERBERUS.back) {
            cb.x = cb.post
            cb.state = 'rest'
            cb.timer = CERBERUS.rest
          } else cb.x += cb.dir * CERBERUS.back
          break
        }
        case 'rest':
          if (--cb.timer <= 0) cb.state = 'guard'
          break
      }
    }
  },
}
