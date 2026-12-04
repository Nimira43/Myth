// The Garden of the Hesperides: starlight bridges, Ladon, the brambles and the golden apples

import { chime, hissBreath, pluck, rumble } from '../audio.js'
import { COLS, HERO_BOX, ROWS, TILE, VIEW_H, VIEW_W } from '../config.js'
import { ATLAS, BRAMBLE, LADON, STARLIGHT, drawApple, drawAppleAt, drawHesperis, drawPedestal } from '../render.js'
import { BREATH_LEN, HES, overlap } from './constants.js'

export const gardenMethods = {
  updateGarden() {
    const h = this.hero
    const box = { l: h.x - HERO_BOX.w / 2, r: h.x + HERO_BOX.w / 2, t: h.y - HERO_BOX.h, b: h.y }
    for (let gi = 0; gi < 2; gi++) if (this.starLit[gi] > 0) this.starLit[gi]--
    for (const d of this.dials) {
      const near = overlap(box, { l: d.c * TILE - 2, r: d.c * TILE + 18, t: d.r * TILE - 8, b: (d.r + 1) * TILE })
      if (near && !d.near && !this.dialHinted) {
        this.dialHinted = true
        this.say('A sundial with a moon for its face. Press UP to turn it.', 160)
      }
      d.near = near
      if (near && this.pressed('up') && h.state === 'ground' && this.starLit[d.group] < STARLIGHT.lit - 20) {
        this.starLit[d.group] = STARLIGHT.lit
        chime(d.group)
        if (!this.starHinted) {
          this.starHinted = true
          this.say(
            d.group
              ? 'The golden stars draw together into bridges of light. They will not hold for long.'
              : 'The silver stars draw together into bridges of light. They will not hold for long.',
            180,
          )
        }
      }
    }
    for (const b of this.breaths) {
      const t = (this.tick + (b.group ? LADON.cycle / 2 : 0)) % LADON.cycle
      const w0 = 60,
        w1 = w0 + LADON.warn,
        w2 = w1 + LADON.breathe
      const prev = b.state
      b.state = t >= w0 && t < w1 ? 'warn' : t >= w1 && t < w2 ? 'breathe' : 'idle'
      if (b.state === 'breathe' && prev !== 'breathe') hissBreath()
    }
    for (const br of this.brambles) {
      const here = h.state === 'ground' && Math.abs(h.y - br.y) < 0.5 && h.x > br.runL && h.x < br.runR
      br.len = here ? Math.max(0, br.len - TILE / BRAMBLE.wither) : Math.min(br.max, br.len + TILE / BRAMBLE.grow)
    }
    if (this.setting === 'garden') {
      const at = this.tick % ATLAS.every
      if (at === ATLAS.every - ATLAS.shake) {
        rumble()
        if (!this.atlasHinted) {
          this.atlasHinted = true
          this.say('Atlas strains beneath the sky, and the whole garden trembles.', 160)
        }
      }
    }
  },

  /**
   * Apollodorus, Library II.5.11: Eurystheus gave the apples back to Heracles, who gave them to Athena,
   * and she carried them back again, for it was not right that they should be kept anywhere else.
   * The nymphs of evening come to the gate; the apples rise back to the highest boughs; the tree shines.
   */
  drawHesperidesScene(ctx) {
    const t = this.scene.t,
      f = this.frame,
      S = HES
    if (this.pedestal && t >= S.light && t < S.end) {
      const px = this.pedestal.c * TILE + 8,
        base = (this.pedestal.r + 1) * TILE
      drawPedestal(ctx, this.pedestal.c, this.pedestal.r, f, t < S.rise ? this.apples.length : 0)
      if (t >= S.nymphs) {
        const a = Math.min(1, (t - S.nymphs) / 60) * (t >= S.done - 40 ? Math.max(0, (S.done - t) / 40) : 1)
        ;[-22, 22, 40].forEach((dx, i) => drawHesperis(ctx, px + dx, base, f, a, i))
      }
      if (t >= S.rise) {
        // each apple rises in a slow arc from the pedestal back to its bough
        const k = Math.min(1, (t - S.rise) / (S.glow - S.rise))
        this.apples.forEach((ap, i) => {
          const tx = ap.c * TILE + 8,
            ty = (ap.r + 1) * TILE - 6
          const sx = px - 4 + i * 4,
            sy = base - 28
          const e = k * k * (3 - 2 * k)
          const x = sx + (tx - sx) * e,
            y = sy + (ty - sy) * e - Math.sin(e * Math.PI) * 50
          if (k < 1) {
            ctx.fillStyle = 'rgba(255,220,100,0.25)'
            ctx.beginPath()
            ctx.arc(x, y, 7, 0, Math.PI * 2)
            ctx.fill()
            drawAppleAt(ctx, x, y)
          } else drawApple(ctx, ap.c, ap.r, f)
        })
      }
      if (t >= S.glow && this.ladon) {
        // the tree shines gold for a moment, from its roots to its crown
        const g = Math.max(0, 1 - (t - S.glow) / 160)
        const cx = this.ladon.x + this.ladon.w / 2,
          cy = (this.ladon.yTop + this.ladon.yBase) / 2
        const rg = ctx.createRadialGradient(cx, cy, 10, cx, cy, 200)
        rg.addColorStop(0, `rgba(255,220,120,${0.35 * g})`)
        rg.addColorStop(1, 'rgba(255,220,120,0)')
        ctx.fillStyle = rg
        ctx.fillRect(0, 0, VIEW_W, VIEW_H)
      }
    }
    let dark = 0
    if (t >= S.gone && t < S.dark) dark = (t - S.gone) / (S.dark - S.gone)
    else if (t >= S.dark && t < S.light) dark = 1
    else if (t >= S.light && t < S.lit) dark = 1 - (t - S.light) / (S.lit - S.light)
    else if (t >= S.done && t < S.end) dark = (t - S.done) / (S.end - S.done)
    else if (t >= S.end) dark = 1
    if (dark > 0) {
      ctx.fillStyle = `rgba(0,0,0,${dark})`
      ctx.fillRect(0, 0, VIEW_W, VIEW_H)
    }
    if (t >= S.end + 20) {
      ctx.globalAlpha = Math.min(1, (t - S.end - 20) / 60)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      ctx.font = 'italic 17px Almendra, serif'
      ctx.fillStyle = '#d8ccb0'
      ctx.fillText('Athena carried the apples back to the garden,', VIEW_W / 2, VIEW_H / 2 - 22)
      ctx.fillText('for it was not right that they should be kept anywhere else.', VIEW_W / 2, VIEW_H / 2 + 2)
      ctx.globalAlpha = 1
    }
  },

  initGarden(ents, of, lvl) {
    // the Garden of the Hesperides: starlight bridges and their dials, Ladon, brambles, apples, the pedestal
    this.starLit = [0, 0]
    this.starRuns = []
    for (let r = 0; r < ROWS; r++) {
      let c = 0
      while (c < COLS) {
        const ch = this.tiles[r][c]
        if (ch !== 'U' && ch !== 'V') {
          c++
          continue
        }
        const run = { r, c0: c, c1: c, group: ch === 'V' ? 1 : 0 }
        while (c < COLS && this.tiles[r][c] === ch) {
          run.c1 = c
          c++
        }
        this.starRuns.push(run)
      }
    }
    this.dials = of('dial').map((e) => ({ c: e.c, r: e.r, group: (e.variant ?? 0) % 2, near: false }))
    this.apples = of('apple').map((e) => ({ c: e.c, r: e.r, got: false }))
    this.appleCarried = 0
    this.appleLaid = 0
    this.pedestal = ents.find((e) => e.type === 'pedestal') ?? null
    const ladonE = ents.find((e) => e.type === 'ladon')
    this.ladon = null
    if (ladonE) {
      let top = ladonE.r
      while (top > 0 && this.tiles[top - 1][ladonE.c + 1] === 'Q') top--
      this.ladon = { x: ladonE.c * TILE, w: 4 * TILE, yTop: top * TILE, yBase: (ladonE.r + 1) * TILE }
    }
    this.breaths = this.ladon
      ? of('breath').map((e) => {
          const dir = (e.dir ?? 1) < 0 ? -1 : 1
          return {
            x: dir > 0 ? e.c * TILE : (e.c + 1) * TILE,
            y: (e.r + 1) * TILE - 12,
            dir,
            group: (Math.floor(e.r / 4) + (dir > 0 ? 1 : 0)) % 2,
            state: 'idle',
          }
        })
      : []
    this.brambles = of('bramble').map((e) => {
      const dir = (e.dir ?? 1) < 0 ? -1 : 1,
        row = e.r + 1
      let a = e.c,
        b = e.c
      while (a > 0 && this.isStandable(a - 1, row)) a--
      while (b < COLS - 1 && this.isStandable(b + 1, row)) b++
      const room = dir > 0 ? b - e.c + 1 : e.c - a + 1
      return {
        x0: dir > 0 ? e.c * TILE : (e.c + 1) * TILE,
        dir,
        y: row * TILE,
        runL: a * TILE,
        runR: (b + 1) * TILE,
        max: Math.min(BRAMBLE.max, room) * TILE,
        len: 0,
      }
    })
  },

  pickupsGarden(h, box) {
    // the garden: golden apples, carried to the pedestal at the gate
    for (const ap of this.apples) {
      if (
        ap.got ||
        !overlap(box, { l: ap.c * TILE + 2, r: ap.c * TILE + 14, t: ap.r * TILE + 2, b: (ap.r + 1) * TILE })
      )
        continue
      ap.got = true
      this.appleCarried++
      pluck(392 + 98 * this.appleCarried, 0.12)
      const left = this.apples.filter((x) => !x.got).length
      this.say(
        left
          ? `A golden apple, Hera\u2019s wedding gift. ${left} more.`
          : 'The last golden apple. Take them to the pedestal at the gate.',
        150,
      )
    }
    if (this.pedestal && this.appleCarried > 0) {
      const pb = {
        l: this.pedestal.c * TILE - 4,
        r: this.pedestal.c * TILE + 20,
        t: (this.pedestal.r - 1) * TILE,
        b: (this.pedestal.r + 1) * TILE,
      }
      if (overlap(box, pb)) {
        this.appleLaid += this.appleCarried
        this.appleCarried = 0
        const left = this.apples.length - this.appleLaid
        if (left <= 0) {
          this.status = 'cutscene'
          this.scene = { t: 0, kind: 'hesperides' }
          this.say('Sally lays the last apple on the stone.', 140)
          return true
        }
        this.say(`Sally lays the apple on the pedestal. ${left} more.`, 140)
      }
    }
    return false
  },

  dangerGarden(h, inner) {
    for (const b of this.breaths) {
      if (b.state !== 'breathe') continue
      const xa = Math.min(b.x, b.x + b.dir * BREATH_LEN),
        xb = Math.max(b.x, b.x + b.dir * BREATH_LEN)
      if (overlap(inner, { l: xa, r: xb, t: b.y - 7, b: b.y + 7 })) {
        this.die()
        this.say('Ladon\u2019s breath burns her.', 120)
        return true
      }
    }
    for (const br of this.brambles) {
      if (br.len < 3) continue
      const xa = Math.min(br.x0, br.x0 + br.dir * br.len),
        xb = Math.max(br.x0, br.x0 + br.dir * br.len)
      if (overlap(inner, { l: xa + 1, r: xb - 1, t: br.y - 9, b: br.y })) {
        this.die()
        this.say('The thorns take her.', 120)
        return true
      }
    }
    return false
  },
}
