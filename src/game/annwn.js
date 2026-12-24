// The Spoils of Annwn (Preiddeu Annwfn): in Caer Siddi the spirit bridges show only near a light. Sally lights a torch
// at a brazier, and it burns down; lighting the dark braziers with it holds the bridges near them for good. The glass
// fort's sentinels fire slow beams of pale light. When she lifts the cauldron of the Chief of Annwn every light goes out
// but its own blue fire, and she must carry it, heavy, back to Prydwen

import { anvilRing, chime, gong, iceCrack } from '../audio.js'
import { TILE, VIEW_H, VIEW_W } from '../config.js'
import { drawAnnwnCauldron, drawGweir, drawNineMaidens, drawPrydwen } from '../render.js'
import { BRAZIER, ANNWN_CAULDRON, WARDEN, SPOILS, TORCH, overlap } from './constants.js'

export const annwnMethods = {
  initAnnwn(ents, of, lvl) {
    this.annwnOn = lvl.setting === 'annwn'
    this.lights = []
    this.anHints = {}
    this.blueTorch = 0
    this.cauldronCarry = false
    this.cauldronHintT = 0
    this.blueBraziers = of('bluebrazier').map((e) => ({
      x: e.c * TILE + 8,
      base: (e.r + 1) * TILE,
      lit: (e.variant ?? 0) % 2 === 1,
    }))
    this.wardens = of('glasswarden').map((e) => ({
      x: e.c * TILE + 8,
      base: (e.r + 1) * TILE,
      dir: e.dir === -1 ? -1 : 1,
      phase: ((e.variant ?? 0) % 4) * (WARDEN.period / 4),
      x1: 0,
    }))
    for (const s of this.wardens) {
      // the beam runs until it meets stone or glass
      const y = s.base - WARDEN.eye,
        r = Math.floor(y / TILE)
      let x = s.x + s.dir * 6
      while (x > 0 && x < VIEW_W && !this.isSolid(Math.floor(x / TILE), r)) x += s.dir * 2
      s.x1 = Math.max(0, Math.min(VIEW_W, x))
    }
    const c = ents.find((e) => e.type === 'annwncauldron')
    this.annwnCauldron = c ? { x: c.c * TILE + 16, base: (c.r + 1) * TILE, taken: false } : null
    const gw = ents.find((e) => e.type === 'gweir')
    this.gweir = gw ? { x: gw.c * TILE + 8, base: (gw.r + 1) * TILE } : null
    const sh = ents.find((e) => e.type === 'prydwen')
    this.prydwen = sh ? { x: sh.c * TILE + 32, base: (sh.r + 1) * TILE } : null
    this.spiritCells = []
    if (this.annwnOn)
      this.tiles.forEach((row, r) => {
        for (let cc = 0; cc < row.length; cc++) if (row[cc] === '-') this.spiritCells.push({ c: cc, r, k: 0 })
      })
    this.lights = []
  },

  anHint(key, text, frames = 190) {
    if (this.anHints[key]) return
    this.anHints[key] = true
    this.say(text, frames)
  },

  /** How strongly the light reaches a spirit bridge cell (0 = not at all; > 0 means it holds). */
  bridgeLight(c, r) {
    const x = c * TILE + 8,
      y = r * TILE + 4
    let best = 0
    for (const L of this.lights ?? []) {
      const d = Math.hypot(x - L.x, y - L.y)
      if (d < L.r) best = Math.max(best, 1 - d / L.r)
    }
    return best
  },

  bridgeLit(c, r) {
    return this.annwnOn && this.bridgeLight(c, r) > 0
  },

  updateAnnwn() {
    if (!this.annwnOn) return
    const h = this.hero
    const box = { l: h.x - 5, r: h.x + 5, t: h.y - 28, b: h.y }
    if (this.cauldronHintT > 0 && --this.cauldronHintT === 0)
      this.say(
        'Take it back to Prydwen. Left from the altar, the faint bridges lead down, and its fire will hold them.',
        260,
      )
    if (this.blueTorch > 0) {
      this.blueTorch--
      if (this.blueTorch === TORCH.warn) this.anHint('gutter', 'The torch is burning down.', 120)
      if (this.blueTorch === 0) this.say('The torch goes out.', 100)
    }
    for (const b of this.blueBraziers) {
      if (!overlap(box, { l: b.x - 7, r: b.x + 7, t: b.base - 20, b: b.base })) continue
      if (b.lit && !this.cauldronCarry) {
        if (this.blueTorch < TORCH.life - 30) chime(1)
        this.blueTorch = TORCH.life
        this.anHint(
          'torch',
          'Sally lights a torch at the brazier. Near its light the spirit bridges hold, but it burns down.',
          230,
        )
      } else if (!b.lit && this.blueTorch > 0) {
        b.lit = true
        chime(2)
        this.anHint('lit', 'She lights the brazier, and the bridges near it hold for good.', 180)
      }
    }
    // the lights that make the bridges hold
    this.lights = this.blueBraziers.filter((b) => b.lit).map((b) => ({ x: b.x, y: b.base - 8, r: BRAZIER.reach }))
    if (this.blueTorch > 0) this.lights.push({ x: h.x, y: h.y - 14, r: TORCH.reach })
    if (this.cauldronCarry) this.lights.push({ x: h.x, y: h.y - 12, r: ANNWN_CAULDRON.reach })
    for (const s of this.spiritCells) {
      const want = this.bridgeLight(s.c, s.r) > 0 ? 1 : 0
      s.k += (want - s.k) * 0.25
    }
    // the sentinels' beams
    for (const s of this.wardens) {
      const t = (this.tick + s.phase) % WARDEN.period
      s.charge = t >= WARDEN.period - WARDEN.fire - WARDEN.warn && t < WARDEN.period - WARDEN.fire
      s.k = s.charge ? (t - (WARDEN.period - WARDEN.fire - WARDEN.warn)) / WARDEN.warn : 0
      s.firing = t >= WARDEN.period - WARDEN.fire
      if (t === WARDEN.period - WARDEN.fire && Math.abs(h.y - s.base) < 80) iceCrack()
    }
    // the cauldron
    const c = this.annwnCauldron
    if (c && !c.taken && overlap(box, { l: c.x - 10, r: c.x + 10, t: c.base - 18, b: c.base })) {
      c.taken = true
      this.cauldronCarry = true
      this.blueTorch = 0
      for (const b of this.blueBraziers) b.lit = false
      gong()
      this.say('Sally lifts the cauldron, and every light in Caer Siddi goes out but its own blue fire.', 220)
      this.cauldronHintT = 230
    }
    // Prydwen
    const p = this.prydwen
    if (p && this.cauldronCarry && overlap(box, { l: p.x - 26, r: p.x + 26, t: p.base - 40, b: p.base + 4 })) {
      this.cauldronCarry = false
      this.status = 'cutscene'
      this.scene = { t: 0, kind: 'spoils' }
      anvilRing(0.06)
      this.say('Sally carries the cauldron aboard Prydwen.', 150)
    }
    if (this.tick === 50) this.anHint('start', 'In Caer Siddi the bridges show only near a light.', 180)
  },

  dangerAnnwn(h) {
    if (!this.annwnOn) return false
    const box = { l: h.x - 4, r: h.x + 4, t: h.y - 27, b: h.y - 1 }
    for (const s of this.wardens) {
      if (!s.firing) continue
      const y = s.base - WARDEN.eye
      if (overlap(box, { l: Math.min(s.x, s.x1), r: Math.max(s.x, s.x1), t: y - 3, b: y + 3 })) {
        this.die()
        this.say('The sentinel’s light strikes her down. Hard it was to speak with their sentinel.', 160)
        return true
      }
    }
    return false
  },

  /** Gweir, Prydwen and the cauldron with its nine maidens, behind the hero. */
  drawAnnwnBack(ctx) {
    if (this.gweir) drawGweir(ctx, this.gweir.x, this.gweir.base, this.frame)
    const sc = this.scene?.kind === 'spoils' ? this.scene.t : -1
    if (this.prydwen && sc < 0) drawPrydwen(ctx, this.prydwen.x, this.prydwen.base, this.frame)
    const c = this.annwnCauldron
    if (c && !c.taken) {
      drawNineMaidens(ctx, c.x, c.base, this.frame)
      drawAnnwnCauldron(ctx, c.x, c.base, this.frame)
    }
  },

  updateSpoilsScene(sc) {
    const S = SPOILS
    if (sc.t === S.sail) this.say('Prydwen sails out over the dark water.', 160)
    if (sc.t === S.seven) {
      chime(0)
      this.say('Three shipfuls of Prydwen went with Arthur into Annwn.', 200)
    }
    if (sc.t === S.seven + 180) this.say('Except seven, none came back from Caer Siddi.', 200)
    if (sc.t >= S.text + S.read) this.status = 'won'
  },

  /**
   * Prydwen sails away. Taliesin's poem, Preiddeu Annwfn in the Book of Taliesin, tells of Arthur's raid on the
   * Otherworld for the cauldron of the Chief of Annwn: dark-blue rim and pearls, kindled by the breath of nine maidens,
   * that will not boil a coward's food. Each verse ends the same way: except seven, none returned.
   */
  drawSpoilsScene(ctx) {
    const t = this.scene.t,
      S = SPOILS
    const p = this.prydwen
    if (p) {
      const u = Math.max(0, (t - S.sail) / (S.done - S.sail))
      const x = p.x + u * u * 420,
        y = p.base + Math.min(1, u * 4) * 92 // down off the quay onto the dark water, then away
      const crew = t < S.board ? 0 : t < S.seven ? 1 : Math.min(7, 1 + Math.floor((t - S.seven) / 25))
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, u - 0.65) / 0.35)
      drawPrydwen(ctx, x, y, this.frame, Math.min(1, u * 3), crew)
      if (t >= S.board) drawAnnwnCauldron(ctx, x + 12, y - 10, this.frame, 1, 0.6)
      ctx.globalAlpha = 1
    }
    let dark = 0
    if (t >= S.done && t < S.end) dark = (t - S.done) / (S.end - S.done)
    else if (t >= S.end) dark = 1
    if (dark > 0) {
      ctx.fillStyle = `rgba(2,3,8,${dark})`
      ctx.fillRect(0, 0, VIEW_W, VIEW_H)
    }
    if (t >= S.end + 20) {
      ctx.globalAlpha = Math.min(1, (t - S.end - 20) / 60)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      ctx.font = 'italic 17px Almendra, serif'
      ctx.fillStyle = '#d4dcec'
      ctx.fillText('Three shipfuls of Prydwen went into Annwn.', VIEW_W / 2, VIEW_H / 2 - 84)
      ctx.fillText('Except seven, none came back.', VIEW_W / 2, VIEW_H / 2 - 62)
      ctx.globalAlpha = Math.min(1, Math.max(0, (t - S.end - 120) / 60))
      ctx.font = 'italic 14px Almendra, serif'
      ctx.fillStyle = '#929cb0'
      ctx.fillText('Taliesin, who tells it, was one of the seven.', VIEW_W / 2, VIEW_H / 2 - 28)
      ctx.fillText('The poem never says that the cauldron came home.', VIEW_W / 2, VIEW_H / 2 - 10)
      ctx.fillText('Gweir still sings in his chain in Caer Siddi.', VIEW_W / 2, VIEW_H / 2 + 8)
      ctx.globalAlpha = 1
    }
  },
}
