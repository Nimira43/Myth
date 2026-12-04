// Where Orpheus Looked Back: Eurydice following in Sally's footsteps

import { lyreLament } from '../audio.js'
import { TILE } from '../config.js'
import { EURYDICE_GAP } from './constants.js'

export const orpheusMethods = {
  /** Eurydice follows the path Sally walked. Turning back towards her loses her. */
  updateEurydice() {
    const e = this.eury
    if (!e || e.lost) return
    const h = this.hero
    e.t++
    const last = e.trail[e.trail.length - 1]
    const step = Math.hypot(h.x - last.x, h.y - last.y)
    if (step > 2) {
      e.total += step
      e.trail.push({ x: h.x, y: h.y, d: e.total })
    }
    // place her EURYDICE_GAP behind Sally along the trail
    const want = Math.max(0, e.total - EURYDICE_GAP)
    let i = e.trail.length - 1
    while (i > 0 && e.trail[i - 1].d > want) i--
    const a = e.trail[Math.max(0, i - 1)],
      b = e.trail[i]
    const span = b.d - a.d || 1
    const t = Math.max(0, Math.min(1, (want - a.d) / span))
    e.x = a.x + (b.x - a.x) * t
    e.y = a.y + (b.y - a.y) * t
    // the one rule
    const dx = e.x - h.x
    if (
      h.input &&
      Math.abs(dx) > 8 &&
      Math.abs(e.y - h.y) < 40 &&
      Math.sign(dx) === h.input &&
      this.status === 'playing'
    ) {
      e.lost = true
      this.status = 'lost'
      this.timer = 0
      this.deaths++
      lyreLament()
      this.say('You turned back. Eurydice slips away into the dark.', 160)
    }
  },

  initAscent(ents, of, lvl) {
    // the ascent: Eurydice's shade follows Sally's exact path
    const eu = ents.find((e) => e.type === 'eurydice')
    this.eury = eu
      ? {
          x: eu.c * TILE + TILE / 2,
          y: (eu.r + 1) * TILE,
          trail: [{ x: eu.c * TILE + TILE / 2, y: (eu.r + 1) * TILE, d: 0 }],
          total: 0,
          fade: 0,
          lost: false,
          t: 0,
        }
      : null
    if (this.eury) {
      // the path runs from where she stands to where Sally starts
      const d = Math.hypot(this.hero.x - this.eury.x, this.hero.y - this.eury.y)
      this.eury.total = d
      this.eury.trail.push({ x: this.hero.x, y: this.hero.y, d })
    }
    this.minotaurs = of('minotaur').map((e) => ({
      x: e.c * TILE + TILE,
      y: (e.r + 1) * TILE,
      dir: (e.dir ?? 1) < 0 ? -1 : 1,
      state: 'patrol',
      timer: 0,
      vy: 0,
      t: 0,
    }))
  },
}
