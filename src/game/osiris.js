// The Tomb of Osiris: Set's sandstorm under the open sky, the obelisks that swap the granite portcullises,
// the Set-animals, the thirteen reliquaries, and the bier where Isis and Nephthys keep vigil

import { chime, gateSlam, lament, relicTake, rumble, sandGust } from '../audio.js'
import { HERO_BOX, TILE, VIEW_H, VIEW_W } from '../config.js'
import { drawBier, drawCartouche, drawKite, drawOsirisRisen } from '../render.js'
import { GUST, LAMENT, SETBEAST, overlap } from './constants.js'

export const osirisMethods = {
  initOsiris(ents, of, lvl) {
    this.gusty = lvl.setting === 'abydos'
    this.gustOn = 0
    this.gustWarn = false
    this.gustK = 0
    this.gustDir = 1
    this.reliquaries = of('reliquary').map((e) => ({ c: e.c, r: e.r, taken: false }))
    const b = ents.find((e) => e.type === 'bier')
    this.bier = b ? { x: b.c * TILE, base: (b.r + 1) * TILE, laid: 0 } : null
    this.obelisks = of('obelisk').map((e) => ({ x: e.c * TILE + 8, base: (e.r + 1) * TILE, flare: 0, touching: false }))
    this.setBeasts = of('setbeast').map((e) => ({ x: e.c * TILE + 8, y: (e.r + 1) * TILE, dir: e.dir || 1, t: 0 }))
    this.piecesCarried = 0
    this.gateState = 0
    this.gateK = 0
    // the portcullises: vertical runs of F or N tiles
    this.gateRuns = []
    for (let c = 0; c < (this.tiles[0] || '').length; c++) {
      let r = 0
      while (r < this.tiles.length) {
        const ch = this.tiles[r][c]
        if (ch === 'F' || ch === 'N') {
          let r1 = r
          while (r1 + 1 < this.tiles.length && this.tiles[r1 + 1][c] === ch) r1++
          this.gateRuns.push({ c, r0: r, r1, code: ch })
          r = r1 + 1
        } else r++
      }
    }
    this.osHints = {}
  },

  osHint(key, text, frames = 170) {
    if (this.osHints[key]) return
    this.osHints[key] = true
    this.say(text, frames)
  },

  /** Is Sally out under the open sky, where Set's wind can reach her? Then which way it pushes her. */
  gustAt(h) {
    if (this.gale) return this.galeAt(h) // the Moyle's gale has its own shelter
    if (!this.gustOn) return 0
    const c = Math.floor(h.x / TILE),
      top = Math.floor((h.y - HERO_BOX.h) / TILE)
    for (let r = 0; r <= top; r++) if (this.isSolid(c, r) || this.behaviour(c, r) === 'ladder') return 0 // a roof, or a tomb shaft
    return this.gustDir
  },

  updateOsiris() {
    const h = this.hero
    if (this.gusty && this.tick >= GUST.first) {
      const t = this.tick - GUST.first
      const ph = t % GUST.cycle
      const n = Math.floor(t / GUST.cycle)
      this.gustDir = n % 2 ? -1 : 1 // from the west, then from the east
      this.gustWarn = ph < GUST.warn
      this.gustOn = ph >= GUST.warn && ph < GUST.warn + GUST.blow ? 1 : 0
      if (ph === 0) {
        sandGust()
        this.osHint('gust', 'Set’s wind! Under open sky it pushes Sally about.', 200)
      }
    }
    const target = this.gustOn ? 1 : this.gustWarn ? 0.45 : 0
    this.gustK += (target - this.gustK) * 0.06
    // the obelisks: touch one and every portcullis in the tomb changes over
    const box = { l: h.x - HERO_BOX.w / 2, r: h.x + HERO_BOX.w / 2, t: h.y - HERO_BOX.h, b: h.y }
    for (const ob of this.obelisks) {
      ob.flare = Math.max(0, ob.flare - 0.02)
      const on = overlap(box, { l: ob.x - 7, r: ob.x + 7, t: ob.base - 60, b: ob.base })
      if (on && !ob.touching && this.status === 'playing' && h.state === 'ground') {
        this.gateState = this.gateState === 1 ? 0 : 1
        ob.flare = 1
        chime(1)
        setTimeout(() => gateSlam(), 250)
        this.osHint('obelisk', 'Moonlight flares on the gold. Below, the granite gates grind.', 180)
      }
      ob.touching = on && h.state === 'ground'
    }
    const gk = this.gateState === 1 ? 1 : 0
    this.gateK += Math.sign(gk - this.gateK) * Math.min(Math.abs(gk - this.gateK), 1 / 24)
    // the Set-animals prowl; they turn at walls, ledge ends and the granite gates, open or shut
    for (const s of this.setBeasts) {
      s.t++
      const ahead = s.x + s.dir * (SETBEAST.w / 2 + SETBEAST.speed)
      const ac = Math.floor(ahead / TILE)
      const ch = (r) => this.tiles[r]?.[ac]
      const r0 = Math.floor((s.y - 1) / TILE),
        r1 = Math.floor((s.y - SETBEAST.h) / TILE)
      const blocked =
        this.isSolid(ac, r0) || this.isSolid(ac, r1) || 'FN'.includes(ch(r0) || '.') || 'FN'.includes(ch(r1) || '.')
      if (blocked || !this.isStandable(ac, s.y / TILE) || ahead < 0 || ahead > VIEW_W) s.dir = -s.dir
      else s.x += s.dir * SETBEAST.speed
    }
  },

  pickupsOsiris(h, box) {
    for (const rq of this.reliquaries) {
      if (
        rq.taken ||
        !overlap(box, { l: rq.c * TILE + 1, r: rq.c * TILE + 15, t: rq.r * TILE + 1, b: (rq.r + 1) * TILE })
      )
        continue
      rq.taken = true
      this.piecesCarried++
      relicTake()
      const left = this.reliquaries.filter((x) => !x.taken).length
      this.say(
        left
          ? `Sally takes a piece of the god from its shrine, gently. ${left} more.`
          : 'The last of the thirteen. Carry them to the bier.',
        150,
      )
    }
    const B = this.bier
    if (B && this.piecesCarried > 0 && overlap(box, { l: B.x + 4, r: B.x + 60, t: B.base - 26, b: B.base })) {
      B.laid += this.piecesCarried
      this.piecesCarried = 0
      chime(0)
      const total = this.reliquaries.length
      if (B.laid >= total) {
        this.status = 'cutscene'
        this.scene = { t: 0, kind: 'lament' }
        this.say('The thirteenth piece is laid with the rest. Isis and Nephthys begin their lament.', 170)
        return true
      }
      this.say(`Sally lays the pieces on the bier. Isis and Nephthys watch. ${total - B.laid} still missing.`, 160)
    }
    return false
  },

  dangerOsiris(h, inner) {
    for (const s of this.setBeasts) {
      if (overlap(inner, { l: s.x - 9, r: s.x + 9, t: s.y - 18, b: s.y })) {
        this.die()
        this.say('The beast of Set catches her.', 140)
        return true
      }
    }
    return false
  },

  updateLamentScene(sc) {
    const S = LAMENT
    if (sc.t === S.sing) lament()
    if (sc.t === S.sing + 260) lament()
    if (sc.t === S.fourteenth) chime(1)
    if (sc.t === S.rise) rumble()
    if (sc.t === S.write) chime(0)
    if (sc.t === S.sing + 20) this.say('“Come back to your house, come back to your house…”', 220)
    if (sc.t === S.fourteenth + 10)
      this.say('The fourteenth piece, which the fish of the Nile had taken, Isis fashioned anew.', 200)
    if (sc.t >= S.text + 300) this.status = 'won'
  },

  /**
   * Plutarch, On Isis and Osiris: Set tore the body into fourteen pieces and scattered them; Isis found every piece but one,
   * which the fish had eaten, and made it anew. Isis and Nephthys lament over him, and Osiris lives again, as king of the dead.
   */
  drawLamentScene(ctx) {
    const t = this.scene.t,
      f = this.frame,
      S = LAMENT,
      B = this.bier
    if (B) {
      const cx = B.x + 32
      if (t >= S.fourteenth && t < S.fourteenth + 120) {
        const k = Math.sin(((t - S.fourteenth) / 120) * Math.PI)
        const g = ctx.createRadialGradient(cx, B.base - 18, 0, cx, B.base - 18, 22)
        g.addColorStop(0, `rgba(255,220,140,${0.8 * k})`)
        g.addColorStop(1, 'rgba(255,220,140,0)')
        ctx.fillStyle = g
        ctx.fillRect(cx - 24, B.base - 42, 48, 48)
      }
      if (t >= S.rise) {
        const up = Math.min(1, (t - S.rise) / 60)
        const sink = t >= S.sink ? Math.min(1, (t - S.sink) / 80) : 0
        const oy = B.base - 16 - up * 12 + sink * 50
        ctx.save()
        ctx.translate(cx, oy)
        ctx.scale(1.8, 1.8)
        drawOsirisRisen(ctx, 0, 0, up * (1 - sink), f)
        ctx.restore()
      }
      if (t >= S.kite && t < S.sink + 60) {
        const a = Math.min(1, (t - S.kite) / 40) * (t > S.sink ? 1 - (t - S.sink) / 60 : 1)
        ctx.save()
        ctx.translate(cx + Math.sin(t / 40) * 14, B.base - 168 + Math.sin(t / 23) * 4)
        ctx.scale(1.6, 1.6)
        drawKite(ctx, 0, 0, f, a)
        ctx.restore()
      }
      if (t >= S.write) {
        const k = Math.min(1, (t - S.write) / 150) * (t >= S.done ? Math.max(0, 1 - (t - S.done) / 60) : 1)
        drawCartouche(ctx, cx, B.base - 140, k, f, 'osiris')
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
      ctx.fillText('Isis and Nephthys sang their lament over him, and Osiris woke:', VIEW_W / 2, VIEW_H / 2 - 22)
      ctx.fillText('not to the world of the living, but to rule the dead as their king.', VIEW_W / 2, VIEW_H / 2 + 2)
      ctx.globalAlpha = 1
    }
  },

  /** The bier, drawn in the world: as whole as the pieces laid on it, green and empty as he wakes in the ending. */
  drawBierNow(ctx) {
    const B = this.bier
    if (!B) return
    const total = Math.max(1, this.reliquaries.length)
    const t = this.scene?.kind === 'lament' ? this.scene.t : -1
    const S = LAMENT
    drawBier(ctx, B.x, B.base, Math.min(1, B.laid / total), this.frame, {
      lift: t >= S.sing ? Math.min(1, (t - S.sing) / 40) : 0,
      green: t >= S.green ? Math.min(1, (t - S.green) / 60) : 0,
      empty: t >= S.rise ? Math.min(1, (t - S.rise) / 40) : 0,
    })
  },
}
