// The Pyramid of Unas: the sand-clock stairs that fill and drain in turn, the cobras of the serpent spells,
// the Seven Sacred Oils and the sarcophagus, and the staircase to the sky

import { chime, hiss, lyrePhrase, oilTake, sandPour } from '../audio.js'
import { TILE, VIEW_H, VIEW_W } from '../config.js'
import { drawBa, drawCartouche, drawImperishableSky, drawSkyStair } from '../render.js'
import { ASCENT, COBRA, SANDCLOCK, overlap } from './constants.js'

const cobraCycle = () => COBRA.hidden + COBRA.rise + COBRA.up + COBRA.sink

export const unasMethods = {
  initUnas(ents, of, lvl) {
    this.stairs = of('sandstair').map((e) => ({
      c: e.c,
      r: e.r,
      dir: e.dir || 1,
      steps: e.steps || 4,
      phase: e.phase || 0,
      fill: 0,
      pouring: false,
      draining: false,
    }))
    this.sandCells = this.stairs.length ? new Set() : null
    this.oils = of('oil').map((e) => ({ c: e.c, r: e.r, got: false }))
    this.oilsCarried = 0
    const sc = ents.find((e) => e.type === 'sarcophagus')
    this.sarcophagus = sc ? { x: sc.c * TILE, base: (sc.r + 1) * TILE, laid: 0 } : null
    this.cobras = of('cobra').map((e, i) => ({
      x: e.c * TILE + 8,
      y: (e.r + 1) * TILE,
      dir: e.dir || 1,
      offset: e.offset ?? i * 97,
      k: 0,
      lunge: 0,
      wasUp: false,
    }))
    this.unHints = {}
    if (this.stairs.length) this.updateStairs()
  },

  unHint(key, text, frames = 170) {
    if (this.unHints[key]) return
    this.unHints[key] = true
    this.say(text, frames)
  },

  /** Each stair fills from the bottom up, stands full, drains from the top down, and stands empty: one sand clock. */
  updateStairs() {
    const S = SANDCLOCK
    this.sandCells.clear()
    for (const st of this.stairs) {
      const u = (this.tick / S.period + st.phase) % 1
      const fillEnd = S.rise,
        drainStart = S.rise + S.hold,
        drainEnd = drainStart + S.rise
      let fill
      if (u < fillEnd) fill = (u / S.rise) * st.steps
      else if (u < drainStart) fill = st.steps
      else if (u < drainEnd) fill = (1 - (u - drainStart) / S.rise) * st.steps
      else fill = 0
      st.pouring = u < fillEnd
      st.draining = u >= drainStart && u < drainEnd
      if (st.pouring && !st.wasPouring && this.status === 'playing') sandPour()
      st.wasPouring = st.pouring
      st.fill = fill
      for (let k = 0; k < st.steps; k++) {
        if (fill < k + 1 - 1e-6) break
        const r = st.r - 2 * k,
          c0 = st.dir > 0 ? st.c + 2 * k : st.c - 2 * k - 1
        this.sandCells.add(r * 64 + c0)
        this.sandCells.add(r * 64 + c0 + 1)
      }
    }
  },

  updateUnas() {
    if (this.stairs.length) {
      this.updateStairs()
      if (this.tick === 30)
        this.unHint('sand', 'Sand pours from the ceiling and builds a stair. Climb it while it stands.', 200)
    }
    const h = this.hero
    const cyc = cobraCycle()
    for (const cb of this.cobras) {
      const t = (this.tick + cb.offset) % cyc
      if (t < COBRA.hidden) cb.k = 0
      else if (t < COBRA.hidden + COBRA.rise) cb.k = (t - COBRA.hidden) / COBRA.rise
      else if (t < COBRA.hidden + COBRA.rise + COBRA.up) cb.k = 1
      else cb.k = 1 - (t - COBRA.hidden - COBRA.rise - COBRA.up) / COBRA.sink
      const up = cb.k >= 1
      if (up && !cb.wasUp) {
        hiss()
        this.unHint('cobra', 'A cobra rears from its hole. The old spells say: fall down, serpent!', 160)
      }
      cb.wasUp = up
      // it strikes at her if she comes within reach in front of it
      const ahead = (h.x - cb.x) * cb.dir
      const want = up && ahead > -4 && ahead < 26 && Math.abs(h.y - cb.y) < 20 ? 1 : 0
      cb.lunge += (want - cb.lunge) * 0.3
    }
  },

  pickupsUnas(h, box) {
    for (const o of this.oils) {
      if (o.got || !overlap(box, { l: o.c * TILE + 3, r: o.c * TILE + 13, t: o.r * TILE + 2, b: (o.r + 1) * TILE }))
        continue
      o.got = true
      this.oilsCarried++
      oilTake()
      const left = this.oils.filter((x) => !x.got).length
      this.say(
        left
          ? `A jar of one of the Seven Sacred Oils. ${left} more.`
          : 'The last of the seven oils. Bring them to the sarcophagus.',
        150,
      )
    }
    const S = this.sarcophagus
    if (S && this.oilsCarried > 0 && overlap(box, { l: S.x, r: S.x + 50, t: S.base - 24, b: S.base })) {
      S.laid += this.oilsCarried
      this.oilsCarried = 0
      chime(0)
      const total = this.oils.length
      if (S.laid >= total) {
        this.status = 'cutscene'
        this.scene = { t: 0, kind: 'ascent' }
        this.say('The seventh oil is laid. The king is anointed.', 160)
        return true
      }
      this.say(`Sally sets the oils before the sarcophagus. ${total - S.laid} more to find.`, 150)
    }
    return false
  },

  dangerUnas(h, inner) {
    for (const cb of this.cobras) {
      if (cb.k < 0.75) continue
      const reach = cb.lunge * 20 * cb.dir
      const box = {
        l: cb.x - 5 + Math.min(0, reach),
        r: cb.x + 5 + Math.max(0, reach),
        t: cb.y - 22 * cb.k,
        b: cb.y,
      }
      if (overlap(inner, box)) {
        this.die()
        this.say('The cobra strikes.', 130)
        return true
      }
    }
    return false
  },

  updateAscentScene(sc) {
    const A = ASCENT
    if (this.stairs.length) this.updateStairs()
    for (let i = 0; i < 7; i++) if (sc.t === A.anoint + i * 22) chime(i % 2)
    if (sc.t === A.ba) lyrePhrase(0.12)
    if (sc.t === A.sky) chime(1)
    if (sc.t === A.star) chime(0)
    if (sc.t >= A.text + 300) this.status = 'won'
  },

  /**
   * The Pyramid Texts of Unas: the king is anointed with the seven sacred oils; "a staircase to the sky is laid for him,
   * that he may ascend on it to the sky", and he goes up to live among the imperishable stars around the pole, which never set.
   */
  drawAscentScene(ctx) {
    const t = this.scene.t,
      f = this.frame,
      A = ASCENT,
      S = this.sarcophagus
    if (S) {
      const sx = S.x + 22,
        sy = S.base - 22
      // the anointing: a glint at each jar in turn
      for (let i = 0; i < 7; i++) {
        const tt = t - (A.anoint + i * 22)
        if (tt < 0 || tt > 40) continue
        const k = Math.sin((tt / 40) * Math.PI)
        const g = ctx.createRadialGradient(S.x + 4 + i * 6, S.base - 26, 0, S.x + 4 + i * 6, S.base - 26, 8)
        g.addColorStop(0, `rgba(255,240,190,${0.9 * k})`)
        g.addColorStop(1, 'rgba(255,240,190,0)')
        ctx.fillStyle = g
        ctx.fillRect(S.x - 6 + i * 6, S.base - 36, 20, 20)
      }
      // the staircase to the sky, from the sarcophagus up to the summit of the chamber and through its ceiling
      const top = { x: VIEW_W / 2, y: 18 }
      if (t >= A.stair) drawSkyStair(ctx, sx, sy, top.x, top.y, Math.min(1, (t - A.stair) / 80), f)
      if (t >= A.sky)
        drawImperishableSky(ctx, Math.min(1, (t - A.sky) / 90), f, t >= A.star ? Math.min(1, (t - A.star) / 30) : 0)
      if (t >= A.sky && t < A.sky + 90) drawSkyStair(ctx, sx, sy, top.x, top.y, 1, f, 1 - (t - A.sky) / 90)
      // the ba rises from the sarcophagus and climbs the stair
      if (t >= A.ba && t < A.star + 20) {
        const a = Math.min(1, (t - A.ba) / 40) * (t > A.star ? 1 - (t - A.star) / 20 : 1)
        let x = sx,
          y = sy - Math.min(1, (t - A.ba) / 60) * 14
        if (t >= A.climb) {
          const u = Math.min(1, (t - A.climb) / (A.star - A.climb))
          const e = u * u * (3 - 2 * u)
          x = sx + (top.x - sx) * e
          y = sy - 14 + (top.y + 40 - (sy - 14)) * e
        }
        const halo = ctx.createRadialGradient(x, y, 0, x, y, 30)
        halo.addColorStop(0, `rgba(255,230,160,${0.4 * a})`)
        halo.addColorStop(1, 'rgba(255,230,160,0)')
        ctx.fillStyle = halo
        ctx.fillRect(x - 30, y - 30, 60, 60)
        ctx.save()
        ctx.translate(x, y)
        ctx.scale(1.9, 1.9)
        drawBa(ctx, 0, 0, f, a)
        ctx.restore()
      }
      if (t >= A.write) {
        const k = Math.min(1, (t - A.write) / 150) * (t >= A.done ? Math.max(0, 1 - (t - A.done) / 60) : 1)
        drawCartouche(ctx, VIEW_W / 2, 170, k, f, 'unas')
      }
    }
    let dark = 0
    if (t >= A.gone && t < A.dark) dark = (t - A.gone) / (A.dark - A.gone)
    else if (t >= A.dark && t < A.light) dark = 1
    else if (t >= A.light && t < A.lit) dark = 1 - (t - A.light) / (A.lit - A.light)
    else if (t >= A.done && t < A.end) dark = (t - A.done) / (A.end - A.done)
    else if (t >= A.end) dark = 1
    if (dark > 0) {
      ctx.fillStyle = `rgba(0,0,0,${dark})`
      ctx.fillRect(0, 0, VIEW_W, VIEW_H)
    }
    if (t >= A.end + 20) {
      ctx.globalAlpha = Math.min(1, (t - A.end - 20) / 60)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      ctx.font = 'italic 17px Almendra, serif'
      ctx.fillStyle = '#d8ccb0'
      ctx.fillText('A staircase to the sky was laid for Unas, and he climbed it', VIEW_W / 2, VIEW_H / 2 - 22)
      ctx.fillText('to the imperishable stars about the pole, which never set.', VIEW_W / 2, VIEW_H / 2 + 2)
      ctx.globalAlpha = 1
    }
  },
}
