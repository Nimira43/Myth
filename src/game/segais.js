// The Well of Segais: hazels dropping their nuts into the pool, where they float as rafts that sink under Sally and
// drift on the current toward the brambles; stone heads breathing steam; the three golden nuts; and the Salmon of
// Knowledge leaping between the pool and the well. The ending: Finnegas, the boy Fionn, and the burnt thumb

import { anvilRing, chime, featherTake, iceCrack, slagHiss, swanCall } from '../audio.js'
import { TILE, VIEW_H, VIEW_W } from '../config.js'
import {
  drawCookingFire,
  drawFallingNut,
  drawFinnegas,
  drawFionn,
  drawFionnOgham,
  drawRaft,
  drawSalmon,
  drawSalmonShadow,
} from '../render.js'
import { KNOWLEDGE, NUTFALL, RAFT, SALMON, STEAM, overlap } from './constants.js'

export const segaisMethods = {
  initSegais(ents, of, lvl) {
    this.segais = lvl.setting === 'segais'
    this.sgHints = {}
    this.hazels = of('hazel').map((e) => ({
      x: e.c * TILE + TILE,
      base: (e.r + 1) * TILE,
      dir: (e.dir ?? 1) < 0 ? -1 : 1,
      offset: ((e.variant ?? 0) % 4) * 43,
      nut: null,
    }))
    this.rafts = []
    this.heads = of('steamhead').map((e) => {
      const x = e.c * TILE + 8,
        y = e.r * TILE + 4
      let r = e.r + 1
      while (r < this.tiles.length && this.tiles[r][e.c] === '.') r++
      return { x, y, len: r * TILE - (y + 8), offset: ((e.variant ?? 0) % 4) * 50, warn: 0, jet: 0 }
    })
    this.goldNuts = of('goldnut').map((e) => ({ x: e.c * TILE + 8, y: (e.r + 1) * TILE, got: false }))
    const sm = ents.find((e) => e.type === 'salmon')
    const wl = ents.find((e) => e.type === 'well')
    this.well = null
    if (wl) {
      // the falls pour over the well's left lip, down the rock to whatever is below
      const fallX = wl.c * TILE - 4
      let r = wl.r + 3
      while (r < this.tiles.length && this.tiles[r][wl.c - 1] === '.') r++
      this.well = {
        x: wl.c * TILE + 2 * TILE,
        y: (wl.r + 1) * TILE - 4,
        half: 2 * TILE,
        fallX,
        fallBottom: r * TILE + 2,
      }
    }
    this.salmon = sm
      ? { x0: sm.c * TILE + 8, y0: (sm.r + 1) * TILE + 4, x: 0, y: 0, angle: 0, flying: false, since: null }
      : null
    if (this.salmon && !this.goldNuts.length) this.salmon.since = 0
  },

  sgHint(key, text, frames = 190) {
    if (this.sgHints[key]) return
    this.sgHints[key] = true
    this.say(text, frames)
  },

  /** Take a raft out of the water (and out from under Sally, if she is on it). */
  dropRaft(r) {
    const i = this.movers.indexOf(r)
    if (i >= 0) this.movers.splice(i, 1)
    r.gone = true
    if (this.hero.mover === r) this.startFall()
  },

  updateSegais() {
    if (!this.segais) return
    const h = this.hero
    // the hazels drop their nuts; each one that falls in the pool floats on its leaf
    for (const t of this.hazels) {
      if ((this.tick + t.offset) % NUTFALL.period === 0 && !t.nut)
        t.nut = { x: t.x + t.dir * 14, y: t.base - 26, vy: 0 }
      const n = t.nut
      if (!n) continue
      n.vy += NUTFALL.gravity
      n.y += n.vy
      const c = Math.floor(n.x / TILE),
        r = Math.floor(n.y / TILE)
      const code = this.code(c, r)
      if (code === '~') {
        const raft = {
          x: n.x - RAFT.w / 2,
          w: RAFT.w,
          surface: r * TILE,
          y: r * TILE - 5,
          px: n.x - RAFT.w / 2,
          py: r * TILE - 5,
          sink: 0,
          age: 0,
        }
        this.rafts.push(raft)
        this.movers.push(raft)
        t.nut = null
      } else if (r >= this.tiles.length || code !== '.') t.nut = null
    }
    // the rafts drift on the current; one with Sally on it sinks; the brambles tear them apart
    for (const r of this.rafts) {
      if (r.gone) continue
      r.px = r.x
      r.py = r.y
      r.age++
      const on = h.mover === r
      if (on) {
        if (r.sink === 0)
          this.sgHint('raft', 'The hazelnut floats on its leaf, but it will not bear her for long.', 170)
        r.sink = Math.min(1, r.sink + 1 / RAFT.sink)
      }
      r.x += RAFT.drift
      // it rides low as it sinks, and goes under only at the very end
      r.y = r.surface - 5 + r.sink * RAFT.depth + Math.sin((this.tick + r.age) / 20) * 0.5 * (1 - r.sink)
      const ahead = Math.floor((r.x + r.w) / TILE),
        row = Math.floor(r.surface / TILE)
      const next = this.code(ahead, row)
      if (r.sink >= 1 || r.age > RAFT.life || next === '$' || (next !== '~' && next !== '.')) {
        if (next === '$' && Math.abs(h.x - r.x) < 200) iceCrack()
        this.dropRaft(r)
      }
    }
    this.rafts = this.rafts.filter((r) => !r.gone)
    // the stone heads breathe steam on their beat
    for (const hd of this.heads) {
      const ph = (this.tick + hd.offset) % STEAM.period
      hd.warn = ph < STEAM.warn ? ph / STEAM.warn : 0
      hd.jet = ph >= STEAM.warn && ph < STEAM.warn + STEAM.jet ? 1 : 0
      if (ph === STEAM.warn && Math.abs(h.x - hd.x) < 160) slagHiss()
    }
    // the salmon: once it has the scent of the golden nuts it leaps between the pool and the well
    const S = this.salmon,
      W = this.well
    if (S && W) {
      S.flying = false
      S.catchable = false
      if (S.since !== null) {
        const ph = (this.tick - S.since) % SALMON.period
        let u = -1
        if (ph < SALMON.up) u = ph / SALMON.up
        else if (ph >= SALMON.up + SALMON.stay && ph < SALMON.up + SALMON.stay + SALMON.down)
          u = 1 - (ph - SALMON.up - SALMON.stay) / SALMON.down
        if (u >= 0) {
          const up = ph < SALMON.up
          S.flying = true
          S.catchable = u >= 0.25 && u <= 0.5 // only in the heart of its leap, out over the falls
          S.x = S.x0 + (W.x - S.x0) * u
          S.y = S.y0 + (W.y - S.y0) * u - SALMON.arc * Math.sin(Math.PI * u)
          const dx = (W.x - S.x0) * 0.02 * (up ? 1 : -1),
            dy = ((W.y - S.y0) * 0.02 - SALMON.arc * Math.PI * Math.cos(Math.PI * u) * 0.02) * (up ? 1 : -1)
          S.angle = Math.atan2(dy, dx) + (dx < 0 ? Math.PI : 0)
          if (ph === 0) swanCall()
        }
      }
      if (!S.flying) {
        // swimming in the pool below the falls
        S.x = S.x0 + Math.sin(this.tick / 40) * 30
        S.y = S.y0
      }
    }
  },

  pickupsSegais(h, box) {
    if (!this.segais) return false
    for (const n of this.goldNuts) {
      if (n.got || !overlap(box, { l: n.x - 5, r: n.x + 5, t: n.y - 14, b: n.y })) continue
      n.got = true
      featherTake()
      const left = this.goldNuts.filter((m) => !m.got).length
      if (left > 0) this.say(`A golden hazelnut from one of the nine hazels of wisdom. ${left} more.`, 170)
      else if (this.salmon) {
        this.salmon.since = this.tick + 60
        chime(0)
        this.say('The Salmon of Knowledge rises to the scent of the hazelnuts. Now it will leap for the well.', 240)
      }
    }
    const S = this.salmon
    if (
      S &&
      S.catchable &&
      overlap(box, { l: S.x - SALMON.w / 2, r: S.x + SALMON.w / 2, t: S.y - SALMON.h, b: S.y + SALMON.h })
    ) {
      this.status = 'cutscene'
      this.scene = { t: 0, kind: 'knowledge', x: h.x, y: h.y }
      anvilRing(0.05)
      this.say('She has the Salmon of Knowledge in her hands.', 150)
      return true
    }
    return false
  },

  dangerSegais(h, inner) {
    if (!this.segais) return false
    for (const hd of this.heads) {
      if (!hd.jet) continue
      if (overlap(inner, { l: hd.x - STEAM.w / 2, r: hd.x + STEAM.w / 2, t: hd.y + 8, b: hd.y + 8 + hd.len })) {
        this.die()
        this.say('Scalding steam from the stone head.', 140)
        return true
      }
    }
    return false
  },

  /** The nuts, rafts and salmon in play; and in the ending, the poet, the boy and the fire. */
  drawSegaisActors(ctx) {
    const f = this.frame
    for (const t of this.hazels) if (t.nut) drawFallingNut(ctx, t.nut.x, t.nut.y)
    for (const r of this.rafts) drawRaft(ctx, r, f)
    const t = this.scene?.kind === 'knowledge' ? this.scene.t : -1
    const K = KNOWLEDGE
    const S = this.salmon
    if (S && t < 0) {
      if (S.flying) drawSalmon(ctx, S.x, S.y, S.angle, f)
      else if (S.since !== null || f % 200 < 120) drawSalmonShadow(ctx, S.x, S.y, f)
    }
    if (t < 0) return
    const sc = this.scene
    // Finnegas on the ledge, holding up the fish he waited seven years for
    if (t >= K.catch && t < K.cook - 20) drawFinnegas(ctx, sc.x, sc.y, -1, Math.min(1, (t - K.catch) / 30), f)
    // the boy at the fire on the bank
    const bank = this.fireSpot()
    if (t >= K.cook - 20 && t < K.done) {
      const blister = t >= K.blister ? Math.min(1, (t - K.blister) / 40) : 0
      drawCookingFire(ctx, bank.x + 22, bank.y, t >= K.thumb ? 0 : blister, f)
      const thumb = t >= K.thumb ? Math.min(1, (t - K.thumb) / 12) : 0
      drawFionn(ctx, bank.x, bank.y, 1, thumb, f)
      if (t >= K.glow) {
        // the light of knowledge in his face
        const k = Math.min(1, (t - K.glow) / 80)
        const g = ctx.createRadialGradient(bank.x, bank.y - 20, 0, bank.x, bank.y - 20, 30 + k * 40)
        g.addColorStop(0, `rgba(200,255,240,${0.6 * k})`)
        g.addColorStop(1, 'rgba(200,255,240,0)')
        ctx.fillStyle = g
        ctx.fillRect(bank.x - 80, bank.y - 100, 160, 140)
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + t / 60
          ctx.fillStyle = `rgba(220,255,245,${0.5 * k})`
          ctx.fillRect(
            Math.round(bank.x + Math.cos(a) * (14 + k * 14)),
            Math.round(bank.y - 20 + Math.sin(a) * (14 + k * 14)),
            1,
            1,
          )
        }
      }
      if (t >= K.poet) {
        const v = Math.min(1, (t - K.poet) / 60)
        drawFinnegas(ctx, bank.x + 76 - 30 * v, bank.y, -1, 0, f)
      }
    }
    if (t >= K.write) drawFionnOgham(ctx, bank.x - 6, bank.y + 60, Math.min(1, (t - K.write) / 140))
  },

  /** Where the boy's fire is: on the rock beside the well. */
  fireSpot() {
    const W = this.well
    return W ? { x: W.x + 56, y: W.y + 4 } : { x: 30, y: 240 }
  },

  updateKnowledgeScene(sc) {
    const K = KNOWLEDGE
    for (const hd of this.heads) {
      hd.jet = 0
      hd.warn = 0
    }
    if (sc.t === K.catch)
      this.say('Finnegas the poet had fished the pool for seven years, waiting for this salmon.', 220)
    if (sc.t === K.cook) this.say('He gave it to the boy Fionn to cook, and told him to eat none of it.', 220)
    if (sc.t === K.blister)
      this.say('A blister rose on the salmon’s skin. Fionn pressed it down, and burned his thumb.', 200)
    if (sc.t === K.thumb) {
      slagHiss()
      this.say('He put his thumb in his mouth.', 140)
    }
    if (sc.t === K.glow) chime(1)
    if (sc.t === K.poet + 30)
      this.say('“There is a light in your face,” said Finnegas. “Eat the salmon. It was meant for you.”', 240)
    if (sc.t === K.write) chime(0)
    if (sc.t >= K.text + 340) this.status = 'won'
  },

  drawKnowledgeScene(ctx) {
    const t = this.scene.t,
      K = KNOWLEDGE
    let dark = 0
    if (t >= K.gone && t < K.dark) dark = ((t - K.gone) / (K.dark - K.gone)) * 0.5
    else if (t >= K.dark && t < K.light) dark = 0.5
    else if (t >= K.light && t < K.lit) dark = 0.5 * (1 - (t - K.light) / (K.lit - K.light))
    else if (t >= K.cook - 40 && t < K.cook) dark = (t - (K.cook - 40)) / 40
    else if (t >= K.cook && t < K.cook + 40) dark = 1 - (t - K.cook) / 40
    else if (t >= K.done && t < K.end) dark = (t - K.done) / (K.end - K.done)
    else if (t >= K.end) dark = 1
    if (dark > 0) {
      ctx.fillStyle = `rgba(4,8,8,${dark})`
      ctx.fillRect(0, 0, VIEW_W, VIEW_H)
    }
    if (t >= K.end + 20) {
      ctx.globalAlpha = Math.min(1, (t - K.end - 20) / 60)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      ctx.font = 'italic 17px Almendra, serif'
      ctx.fillStyle = '#d8ece4'
      ctx.fillText('Finnegas fished seven years for the Salmon of Knowledge,', VIEW_W / 2, VIEW_H / 2 - 56)
      ctx.fillText('and the boy Fionn had all its wisdom from a burnt thumb.', VIEW_W / 2, VIEW_H / 2 - 34)
      ctx.globalAlpha = Math.min(1, Math.max(0, (t - K.end - 120) / 60))
      ctx.font = 'italic 14px Almendra, serif'
      ctx.fillStyle = '#9ab0a8'
      ctx.fillText(
        'Ever after, he had only to put his thumb to his mouth to know what he needed.',
        VIEW_W / 2,
        VIEW_H / 2,
      )
      ctx.fillText('Yet when Diarmuid lay dying, Fionn twice let the healing water', VIEW_W / 2, VIEW_H / 2 + 18)
      ctx.fillText('run through his fingers.', VIEW_W / 2, VIEW_H / 2 + 36)
      ctx.globalAlpha = 1
    }
  },
}
