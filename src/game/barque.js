// The Night Barque of Ra: the brazier and its light, the akh-light that holds only inside it, Apophis drinking the light
// and striking at his coils, and the six knives that pin him

import { devour, drinkLight, hiss, kindle, knifeShing, roar, stab, waves, chime, lyrePhrase } from '../audio.js'
import { HERO_BOX, TILE, VIEW_H, VIEW_W } from '../config.js'
import { apophisGeometry, drawCartouche, drawDawn, drawSerqet } from '../render.js'
import { APOPHIS, LIGHT_RA, RA, overlap } from './constants.js'

const ease = (k) => k * k * (3 - 2 * k)

export const barqueMethods = {
  initBarque(ents, of, lvl) {
    const bq = ents.find((e) => e.type === 'barque')
    this.barque = null
    if (bq) {
      const x = bq.c * TILE,
        y = (bq.r + 1) * TILE
      const deck = { x, y, px: x, py: y, w: 12 * TILE }
      this.barque = { deck, x0: x, y0: y }
      this.movers.push(deck)
    }
    const brE = ents.find((e) => e.type === 'brazier')
    this.brazier = brE
      ? {
          x: brE.c * TILE + 8,
          base: (brE.r + 1) * TILE,
          lx: brE.c * TILE + 8,
          ly: (brE.r + 1) * TILE - 26,
          fuel: 1,
          kindleT: 0,
        }
      : null
    this.lightR = this.brazier ? LIGHT_RA.Rmax : 0
    this.akhTiles = []
    for (let r = 0; r < this.tiles.length; r++)
      for (let c = 0; c < this.tiles[r].length; c++) if (this.tiles[r][c] === 'A') this.akhTiles.push({ c, r })
    const apE = ents.find((e) => e.type === 'apophis')
    this.apophis = null
    if (apE) {
      const G = apophisGeometry(apE.c, apE.r)
      const humps = G.humps.map((hp, i) => ({
        x: hp.x,
        w: hp.w,
        y: G.base,
        px: hp.x,
        py: G.base,
        knives: 0,
        pinned: false,
        phase: i / 3,
      }))
      this.movers.push(...humps)
      this.apophis = {
        G,
        humps,
        head: { x: G.restX, y: G.restY, open: 0, eye: 0.3 },
        state: 'rest',
        t: 0,
        cool: 90,
        tx: 0,
        warn: false,
        drinking: false,
      }
    }
    this.knives = of('knife').map((e) => ({ c: e.c, r: e.r, got: false }))
    this.knifeCarried = 0
    this.knifePlanted = 0
    this.plantT = 0
    this.raHints = {}
  },

  /** Is the akh-light tile at (c, r) inside the brazier's light? */
  akhLit(c, r) {
    const B = this.brazier
    if (!B) return false
    const dx = c * TILE + 8 - B.lx,
      dy = r * TILE + 4 - B.ly
    return dx * dx + dy * dy <= this.lightR * this.lightR
  },

  /** How far inside the light an akh tile is (negative: outside). */
  akhDepth(c, r) {
    const B = this.brazier
    if (!B) return -1
    return this.lightR - Math.hypot(c * TILE + 8 - B.lx, r * TILE + 4 - B.ly)
  },

  raHint(key, text, frames = 170) {
    if (this.raHints[key]) return
    this.raHints[key] = true
    this.say(text, frames)
  },

  /** The surface of the sandbank (or the coil rising out of it) at x. */
  apophisSurface(x) {
    const A = this.apophis
    for (const hp of A.humps) if (x >= hp.x && x < hp.x + hp.w) return hp.y
    return A.G.base
  },

  updateBarque() {
    const B = this.brazier,
      A = this.apophis,
      L = LIGHT_RA
    if (!B && !A) return
    const h = this.hero
    // Apophis drinks the light, on his own slow rhythm
    let warn = false,
      drinking = false
    if (A && this.tick >= L.first) {
      const ph = (this.tick - L.first) % L.cycle
      warn = ph < L.warn
      drinking = ph >= L.warn && ph < L.warn + L.drink
      if (ph === L.warn) {
        drinkLight()
        this.raHint('drink', 'Apophis drinks the light. The brazier gutters, and the akh-light thins away.', 200)
      }
      A.warn = warn
      A.drinking = drinking
    }
    if (B) {
      B.fuel = Math.max(0, B.fuel - L.drain - (drinking ? L.drinkDrain : 0))
      if (B.kindleT > 0) B.kindleT--
      const box = { l: h.x - HERO_BOX.w / 2, r: h.x + HERO_BOX.w / 2, t: h.y - HERO_BOX.h, b: h.y }
      if (B.fuel < 0.97 && overlap(box, { l: B.x - 9, r: B.x + 9, t: B.base - 26, b: B.base })) {
        B.fuel = 1
        B.kindleT = 24
        kindle()
        this.raHint('kindle', 'Sally feeds the brazier, and the light of Ra swells out into the dark.', 180)
      }
      this.lightR = L.Rmin + (L.Rmax - L.Rmin) * B.fuel
    }
    if (!A) return
    // the coils rise and fall in a slow wave along his body; a pinned coil stiffens at its height and holds
    for (const hp of A.humps) {
      hp.px = hp.x
      hp.py = hp.y
      if (hp.pinned) {
        hp.y = Math.max(A.G.base - APOPHIS.rise, hp.y - 0.5)
        continue
      }
      const u = (this.tick / APOPHIS.period + hp.phase) % 1
      hp.y = A.G.base - APOPHIS.rise * (0.5 - 0.5 * Math.cos(u * Math.PI * 2))
    }
    // the head: rests, drinks, or fixes on Sally when she stands on his sandbank, and strikes
    const hd = A.head,
      G = A.G
    const onSand = h.state === 'ground' && h.x > G.x0 + 4 && h.x < G.neckX + 4 && h.y >= G.base - APOPHIS.rise - 1
    const target = () => {
      const ty = this.apophisSurface(A.tx)
      return { x: A.tx + 16 - 6, y: ty - 12 - 6 }
    }
    const toward = (tx, ty, k) => {
      hd.x += (tx - hd.x) * k
      hd.y += (ty - hd.y) * k
    }
    A.t++
    if (A.state === 'rest') {
      toward(G.restX, G.restY + Math.sin(this.frame / 30) * 3, 0.08)
      hd.open += ((drinking ? 1 : warn ? 0.45 : 0) - hd.open) * 0.1
      hd.eye += ((warn || drinking ? 1 : 0.3) - hd.eye) * 0.1
      if (A.cool > 0) A.cool--
      else if (onSand && !warn && !drinking) {
        A.state = 'aim'
        A.t = 0
        A.tx = Math.max(G.x0 + 12, Math.min(G.neckX - 18, h.x))
        hiss()
        this.raHint('aim', 'His eye fixes on where she stands. Move!', 140)
      }
    } else if (A.state === 'aim') {
      toward(G.restX + 10, G.restY - 10, 0.1)
      hd.open += (0.25 - hd.open) * 0.2
      hd.eye = 1
      if (A.t >= APOPHIS.aim) {
        A.state = 'strike'
        A.t = 0
        A.from = { x: hd.x, y: hd.y }
      }
    } else if (A.state === 'strike') {
      const k = Math.min(1, A.t / APOPHIS.strike),
        tg = target()
      hd.x = A.from.x + (tg.x - A.from.x) * k * k
      hd.y = A.from.y + (tg.y - A.from.y) * k * k
      hd.open = 1
      if (A.t >= APOPHIS.strike) {
        A.state = 'bite'
        A.t = 0
        devour()
      }
    } else if (A.state === 'bite') {
      const tg = target()
      hd.x = tg.x
      hd.y = tg.y
      hd.open = Math.max(0, 1 - A.t / 4)
      if (A.t >= APOPHIS.bite) {
        A.state = 'back'
        A.t = 0
      }
    } else if (A.state === 'back') {
      toward(G.restX, G.restY, 0.09)
      hd.eye += (0.3 - hd.eye) * 0.05
      if (A.t >= APOPHIS.back) {
        A.state = 'rest'
        A.t = 0
        A.cool = APOPHIS.cool
      }
    }
    if (this.plantT > 0) this.plantT--
  },

  pickupsBarque(h, box) {
    for (const kn of this.knives) {
      if (
        kn.got ||
        !overlap(box, { l: kn.c * TILE + 3, r: kn.c * TILE + 13, t: kn.r * TILE + 2, b: (kn.r + 1) * TILE })
      )
        continue
      kn.got = true
      this.knifeCarried++
      knifeShing()
      const left = this.knives.filter((x) => !x.got).length
      this.say(
        left
          ? `A flint knife, from him who is over his knives. ${left} more.`
          : 'The last knife. Drive them into the serpent’s coils, two in each.',
        160,
      )
    }
    const A = this.apophis
    if (!A || this.knifeCarried <= 0 || this.plantT > 0 || h.state !== 'ground') return false
    const hp = A.humps.find((x) => x === h.mover)
    if (!hp || hp.knives >= 2) return false
    hp.knives++
    this.knifeCarried--
    this.knifePlanted++
    this.plantT = APOPHIS.plantGap
    stab()
    if (hp.knives === 2) {
      hp.pinned = true
      if (A.humps.every((x) => x.pinned)) {
        this.status = 'cutscene'
        this.scene = { t: 0, kind: 'ra' }
        this.say('The last knife goes in. The serpent’s coils are pinned to the sand.', 160)
        return true
      }
      const left = A.humps.filter((x) => !x.pinned).length
      this.say(`Two knives through it: the coil stiffens and holds. ${left} more coil${left === 1 ? '' : 's'}.`, 160)
    } else this.say('Sally drives a knife into the coil. It needs one more.', 130)
    return false
  },

  dangerBarque(h, inner) {
    const A = this.apophis
    if (!A) return false
    const cx = A.head.x + 6,
      cy = A.head.y + 6
    const biting = (A.state === 'strike' && A.t >= APOPHIS.strike * 0.6) || (A.state === 'bite' && A.t < 10)
    const still = A.state === 'rest' || A.state === 'aim' // pulling back after a bite, the head is harmless
    if (!biting && !still) return false
    const box = biting
      ? { l: cx - 28, r: cx - 2, t: cy - 10, b: cy + 10 }
      : { l: cx - 24, r: cx + 8, t: cy - 10, b: cy + 9 }
    if (overlap(inner, box)) {
      this.die()
      this.say(biting ? 'Apophis strikes.' : 'She came too close to the serpent’s jaws.', 140)
      return true
    }
    return false
  },

  /** Ending: the tenth hour of the light. */
  updateRaScene(sc) {
    if (this.brazier) {
      this.brazier.fuel = Math.min(1, this.brazier.fuel + 0.01)
      this.lightR = LIGHT_RA.Rmin + (LIGHT_RA.Rmax - LIGHT_RA.Rmin) * this.brazier.fuel
    }
    const A = this.apophis
    if (A) {
      for (const hp of A.humps) hp.y = Math.max(A.G.base - APOPHIS.rise, hp.y - 0.5)
      const hd = A.head
      if (sc.t < RA.bind) {
        hd.x += (A.G.restX - hd.x) * 0.08
        hd.y += (A.G.restY - hd.y) * 0.08
        hd.open += ((sc.t > RA.isis ? 0.6 : 0) - hd.open) * 0.05
        hd.eye = 1
      } else {
        // bound: the head sinks down onto the sand, the eye dims
        const k = Math.min(1, (sc.t - RA.bind) / 120)
        hd.x = A.G.restX - ease(k) * 10
        hd.y = A.G.restY + ease(k) * 70
        hd.open = sc.t > RA.spew && sc.t < RA.spew + 80 ? 1 : Math.max(0, hd.open - 0.03)
        hd.eye = 1 - k * 0.7
      }
    }
    if (sc.t === RA.isis) chime(1)
    if (sc.t === RA.bind) hiss()
    if (sc.t === RA.spew) roar()
    if (sc.t === RA.spew + 60) waves(4)
    if (sc.t === RA.dawn + 40) lyrePhrase(0.12)
    if (sc.t === RA.write) chime(0)
    if (sc.t >= RA.text + 300) this.status = 'won'
  },

  /** How far the river has risen (px) and how far the barque has sailed, in the ending. */
  raSceneState() {
    const t = this.scene?.kind === 'ra' ? this.scene.t : 0
    const rise = t > RA.spew ? ease(Math.min(1, (t - RA.spew) / 100)) * 26 : 0
    const sail = t > RA.sail ? Math.pow(Math.min(1, (t - RA.sail) / (RA.dawn - RA.sail)), 2) * 380 : 0
    const cast = t > RA.isis ? Math.min(1, (t - RA.isis) / 40) * (t < RA.spew + 60 ? 1 : 0.4) : 0
    return { rise, sail, cast }
  },

  /**
   * The Amduat, seventh hour: Apophis lies on his sandbank and has drunk the river to strand the barque.
   * Isis speaks her words of power, Serqet binds his throat, and he who is over his knives drives them into his coils.
   * The serpent gives the water back, the barque sails on through the remaining hours, and in the twelfth the sun is born again as Khepri.
   */
  drawRaScene(ctx) {
    const t = this.scene.t,
      f = this.frame,
      S = RA
    const A = this.apophis
    if (A && t >= S.serqet && t < S.dawn) {
      const a = Math.min(1, (t - S.serqet) / 50)
      const sx = A.G.neckX - 6,
        base = A.G.base
      drawSerqet(ctx, sx, base, f, a, t >= S.bind ? 1 : 0)
      if (t >= S.bind - 30) {
        // her rope, from her hands up to his throat
        const hx = A.head.x + 14,
          hy = A.head.y + 18
        ctx.strokeStyle = `rgba(220,190,120,${a})`
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(sx - 8, base - 16)
        ctx.quadraticCurveTo((sx + hx) / 2 - 10, (base + hy) / 2 + 10, hx, hy)
        ctx.stroke()
      }
    }
    if (t >= S.dawn) {
      const k = Math.min(1, (t - S.dawn) / 120) * (t >= S.done ? Math.max(0, 1 - (t - S.done) / 60) : 1)
      drawDawn(ctx, Math.min(1, (t - S.dawn) / 120), f)
      if (t >= S.write) drawCartouche(ctx, VIEW_W / 2, 70, Math.min(1, (t - S.write) / 150) * k, f, 'ra')
    }
    let dark = 0
    if (t >= S.gone && t < S.dark) dark = (t - S.gone) / (S.dark - S.gone)
    else if (t >= S.dark && t < S.light) dark = 1
    else if (t >= S.light && t < S.lit) dark = 1 - (t - S.light) / (S.lit - S.light)
    else if (t >= S.dawn - 50 && t < S.dawn) dark = (t - (S.dawn - 50)) / 50
    else if (t >= S.dawn && t < S.dawn + 30) dark = 1 - (t - S.dawn) / 30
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
      ctx.fillText('Isis spoke her words of power, and Serqet bound the serpent fast.', VIEW_W / 2, VIEW_H / 2 - 22)
      ctx.fillText('The barque of Ra sailed on, and in the east the sun was born again.', VIEW_W / 2, VIEW_H / 2 + 2)
      ctx.globalAlpha = 1
    }
  },
}
