// The Labyrinth of Knossos: the Minotaur, Ariadne's thread and the torchlight

import { PHYSICS, TILE } from '../config.js'
import { drawDarkness, drawThread } from '../render.js'
import { LIGHT, MINOTAUR, THREAD_STEP } from './constants.js'

export const labyrinthMethods = {
  /**
   * The Minotaur walks his floor. When Sally is ahead of him on the same
   * level with nothing solid between, he paws the ground, then charges until
   * he hits a wall (and stuns himself) or runs out of floor.
   */
  updateMinotaurs() {
    const h = this.hero
    const { w, h: mh } = MINOTAUR
    for (const m of this.minotaurs) {
      m.t++
      if (!this.supported(m.x, m.y, w)) {
        m.vy = Math.min(m.vy + PHYSICS.gravity, PHYSICS.maxFall)
        const ny = m.y + m.vy
        const rowTop = Math.floor(ny / TILE) * TILE
        if (m.y <= rowTop && ny >= rowTop && this.supported(m.x, rowTop, w)) {
          m.y = rowTop
          m.vy = 0
        } else m.y = ny
        continue
      }
      const ahead = (speed) => {
        const ac = Math.floor((m.x + m.dir * (w / 2 + speed)) / TILE)
        const wall =
          this.isSolid(ac, Math.floor((m.y - 1) / TILE)) || this.isSolid(ac, Math.floor((m.y - mh + 2) / TILE))
        const floor = this.isStandable(ac, m.y / TILE)
        return { wall, floor }
      }
      switch (m.state) {
        case 'patrol': {
          const a = ahead(MINOTAUR.walk)
          if (a.wall || !a.floor) m.dir = -m.dir
          else m.x += m.dir * MINOTAUR.walk
          if (this.status === 'playing' && this.canSee(m)) {
            m.state = 'paw'
            m.timer = MINOTAUR.paw
          }
          break
        }
        case 'paw':
          if (--m.timer <= 0) m.state = 'charge'
          break
        case 'charge': {
          const a = ahead(MINOTAUR.charge)
          if (a.wall || !a.floor) {
            m.state = 'stunned'
            m.timer = a.wall ? MINOTAUR.stunWall : MINOTAUR.stunEdge
            if (a.wall) this.say('The Minotaur crashes into the wall, dazed.', 100)
          } else {
            m.x += m.dir * MINOTAUR.charge
          }
          break
        }
        case 'stunned':
          if (--m.timer <= 0) {
            m.state = 'patrol'
            m.dir = -m.dir
          }
          break
      }
      // he tramples the thread wherever he walks over it
      if (this.thread) this.trampleThread(m)
    }
  },

  /** Is Sally ahead of this Minotaur, on his level, with no wall between? */
  canSee(m) {
    const h = this.hero
    const dx = h.x - m.x
    if (Math.sign(dx) !== m.dir || Math.abs(dx) > MINOTAUR.sight) return false
    if (Math.abs(h.y - m.y) > 20) return false
    const r = Math.floor((m.y - 8) / TILE)
    const c0 = Math.floor(Math.min(h.x, m.x) / TILE),
      c1 = Math.floor(Math.max(h.x, m.x) / TILE)
    for (let c = c0; c <= c1; c++) if (this.isSolid(c, r)) return false
    return true
  },

  trampleThread(m) {
    const t = this.thread
    const box = { l: m.x - MINOTAUR.w / 2, r: m.x + MINOTAUR.w / 2, t: m.y - MINOTAUR.h, b: m.y }
    for (let i = 1; i < t.points.length; i++) {
      const p = t.points[i]
      if (p.x >= box.l && p.x <= box.r && p.y >= box.t && p.y <= box.b) {
        const wasWhole = !t.broken
        t.points.length = i
        t.broken = true
        if (wasWhole) this.say('The Minotaur has trampled the thread! Find the loose end.', 200)
        return
      }
    }
  },

  /** Lay the thread as Sally moves, wind it back up as she retraces, rejoin a cut end. */
  updateThread() {
    const t = this.thread
    if (!t || this.status !== 'playing') return
    const h = this.hero
    const here = { x: h.x, y: h.y - 8 }
    const pts = t.points
    const last = pts[pts.length - 1]
    const d = Math.hypot(here.x - last.x, here.y - last.y)
    if (t.broken) {
      if (d < 10) {
        t.broken = false
        this.say('You find the loose end, and take up the thread again.', 140)
      }
      return
    }
    // walking back along it winds the thread up
    for (let k = pts.length - 4; k >= 0; k--) {
      if (Math.hypot(here.x - pts[k].x, here.y - pts[k].y) < 5) {
        pts.length = k + 1
        return
      }
    }
    if (d > THREAD_STEP) pts.push(here)
  },

  /** Darkness with pools of light, then the things that glimmer through it. */
  drawLabyrinthLight(ctx) {
    const f = this.frame
    const lights = [{ x: this.hero.x, y: this.hero.y - 16, r: LIGHT.sally }]
    for (const t of this.torches) {
      lights.push({
        x: t.c * TILE + 8,
        y: t.r * TILE + 4,
        r: LIGHT.torch + Math.sin(f / 4 + t.c) * 2 + Math.sin(f / 7.3 + t.r) * 2,
        warm: true,
      })
    }
    if (this.exit && this.exitOpen)
      lights.push({ x: this.exit.c * TILE + TILE, y: this.exit.r * TILE, r: LIGHT.exit, warm: true })
    drawDarkness(ctx, lights)
    if (this.thread) {
      const tail = this.thread.broken ? null : { x: this.hero.x, y: this.hero.y - 8 }
      drawThread(ctx, this.thread.points, tail, this.thread.broken, f)
    }
    // the Minotaur's eyes burn in the dark
    for (const m of this.minotaurs) {
      const ex = m.x + m.dir * (m.state === 'charge' || m.state === 'paw' ? 9 : 6)
      const ey = m.y - (m.state === 'charge' || m.state === 'paw' ? 24 : 28)
      ctx.fillStyle = 'rgba(255,60,30,0.9)'
      ctx.fillRect(Math.round(ex), Math.round(ey), 1, 1)
      ctx.fillStyle = 'rgba(255,60,30,0.25)'
      ctx.fillRect(Math.round(ex) - 1, Math.round(ey) - 1, 3, 3)
    }
  },

  initThread(ents, of, lvl) {
    // Ariadne's thread, tied off at the way in
    this.thread = null
    if (this.setting === 'labyrinth') {
      const anchor = this.exit
        ? { x: this.exit.c * TILE + TILE, y: (this.exit.r + 1) * TILE - 8 }
        : { x: this.hero.x, y: this.hero.y - 8 }
      this.thread = { points: [anchor], broken: false }
    }
  },
}
