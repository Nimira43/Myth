// The Great Hall of the Dagda: the harp Uaithne and its three strains (sorrow, joy and sleep, as in Cath Maige Tuired),
// the strain-stones that hold only while their strain sounds, the bronze sentinels that weep, laugh or sleep with it,
// the broth that boils up through the grates, the falls of golden light, the three standing stones of Boand's sons,
// and the Cauldron of plenty in its sanctum

import { brothBoil, chime, harpStrain, harpTake, rumble, stoneWake, treasureTake } from '../audio.js'
import { HERO_BOX, ROWS, TILE, VIEW_H, VIEW_W } from '../config.js'
import { drawCauldron, drawDagda, drawDagdaOgham, drawFourTreasures, drawStrainThread } from '../render.js'
import { TILE_BY_CODE } from '../tiles.js'
import { BROTH, LIGHTFALL, PLENTY, SENTINEL, STRAIN, STRAINS, overlap } from './constants.js'

const STONE_NAMES = ['Goltraiges', 'Gentraiges', 'Suantraiges']
const STRAIN_SAY = [
  'Goltraí, the strain of sorrow. The bronze sentinels bow their heads and weep.',
  'Geantraí, the strain of joy. The sentinels shake with laughter, and quicken.',
  'Suantraí, the strain of sleep. The sentinels sleep where they stand.',
]

export const dagdaMethods = {
  initDagda(ents, of, lvl) {
    this.strain = -1 // no strain sounds until she has the harp
    this.strainNext = null
    this.strumT = 0
    this.harpCool = 0
    this.playHeld = true // a key already down when the level starts does not play
    this.blockK = [0, 0, 0]
    const hp = ents.find((e) => e.type === 'harp')
    this.harp = hp ? { c: hp.c, r: hp.r, x: hp.c * TILE + 8, y: (hp.r + 1) * TILE, got: false } : null
    this.stones = of('strainstone').map((e) => ({
      x: e.c * TILE + 8,
      base: (e.r + 1) * TILE,
      strain: (e.variant ?? 0) % 3,
      awake: false,
      wakeK: 0,
    }))
    this.sanctumOpen = false
    this.sealK = 0
    this.strainCells = []
    this.sealCells = []
    this.grates = []
    for (let r = 0; r < this.tiles.length; r++) {
      const row = this.tiles[r]
      for (let c = 0; c < row.length; c++) {
        const ch = row[c]
        if (ch === 'u' || ch === 'j' || ch === 'z') this.strainCells.push({ c, r, kind: 'ujz'.indexOf(ch) })
        if (ch === 'n') this.sealCells.push({ c, r })
        if (ch === 'b' && row[c - 1] !== 'b') {
          let c1 = c
          while (row[c1 + 1] === 'b') c1++
          this.grates.push({ r, c0: c, c1, offset: (c * 53) % BROTH.period, height: 0, warn: 0 })
        }
      }
    }
    const rawSolid = (c, r) => TILE_BY_CODE[this.tiles[r]?.[c]]?.behaviour === 'solid' && this.tiles[r][c] !== 'n'
    // the falls of light: from their spout straight down to the first solid stone
    this.lightfalls = of('lightfall').map((e) => {
      const w = (e.variant ?? 0) ? 2 : 1
      let r = e.r
      while (r < ROWS - 1 && !rawSolid(e.c, r)) r++
      return {
        x0: e.c * TILE,
        x1: (e.c + w) * TILE,
        top: e.r * TILE,
        bottom: r * TILE,
        spout: this.tiles[e.r - 1]?.[e.c] === 'D',
      }
    })
    // the sentinels pace the stone they stand on (never the strain-stones), from end to end
    const floor = (c, r) => {
      const ch = this.tiles[r]?.[c]
      if (!ch || 'ujzn'.includes(ch)) return false
      const b = TILE_BY_CODE[ch]?.behaviour
      return b === 'solid' || b === 'platform' || b === 'ladder'
    }
    const clear = (c, r) => !rawSolid(c, r) && !rawSolid(c, r - 1)
    this.sentinels = of('sentinel').map((e) => {
      const fr = e.r + 1
      let c0 = e.c,
        c1 = e.c
      while (c0 - 1 >= 0 && floor(c0 - 1, fr) && clear(c0 - 1, e.r)) c0--
      while (c1 + 1 < 32 && floor(c1 + 1, fr) && clear(c1 + 1, e.r)) c1++
      return {
        x: e.c * TILE + 8,
        y: fr * TILE,
        dir: (e.dir ?? 1) < 0 ? -1 : 1,
        min: c0 * TILE + 6,
        max: (c1 + 1) * TILE - 6,
        speed: SENTINEL.none,
        gait: 0,
        sleepK: 0,
      }
    })
    const cd = ents.find((e) => e.type === 'cauldron')
    this.cauldron = cd ? { x: cd.c * TILE + 2 * TILE, base: (cd.r + 1) * TILE } : null
    this.dgHints = {}
  },

  dgHint(key, text, frames = 190) {
    if (this.dgHints[key]) return
    this.dgHints[key] = true
    this.say(text, frames)
  },

  /** The fall of light (if any) Sally is in. */
  lightFallAt(h) {
    if (!this.lightfalls?.length) return null
    for (const lf of this.lightfalls)
      if (h.x > lf.x0 - 3 && h.x < lf.x1 + 3 && h.y > lf.top && h.y - HERO_BOX.h < lf.bottom) return lf
    return null
  },

  /** In the air inside a fall of light: it carries her straight down, slowly, and she lands unhurt however far it was. */
  inLightFall(h) {
    if (!this.lightFallAt(h)) return false
    h.jumpDir = 0
    if (h.vy < 0) h.vy = Math.min(0, h.vy + LIGHTFALL.press)
    if (h.vy > LIGHTFALL.fall) h.vy = LIGHTFALL.fall
    h.peakY = h.y
    this.dgHint('fall', 'The golden light bears her down, gently, and will not let her rise through it.', 170)
    return true
  },

  updateDagda() {
    if (!this.harp && !this.stones.length && !this.sentinels.length && !this.grates.length) return
    const h = this.hero
    // the harp: each touch plays the next strain, sorrow, joy, sleep, and round again
    const down = this.pressed('shield')
    if (down && !this.playHeld && this.harp?.got && this.harpCool === 0) {
      const next = (this.strain + 1) % 3
      this.strainNext = next
      this.strumT = STRAIN.strum
      this.harpCool = STRAIN.cooldown
      harpStrain(next)
      this.dgHint('strain' + next, STRAIN_SAY[next], 200)
    }
    this.playHeld = down
    if (this.harpCool > 0) this.harpCool--
    if (this.strumT > 0 && --this.strumT === 0) {
      this.strain = this.strainNext
      this.strainNext = null
    }
    for (let k = 0; k < 3; k++) {
      const want = this.strain === k ? 1 : 0
      this.blockK[k] += Math.sign(want - this.blockK[k]) * Math.min(0.2, Math.abs(want - this.blockK[k]))
    }
    // the stones of Boand's three sons, each listening for its own strain
    for (const s of this.stones) {
      if (s.awake) {
        s.wakeK = Math.min(1, s.wakeK + 0.03)
        continue
      }
      if (
        this.strain === s.strain &&
        this.strumT === 0 &&
        Math.abs(h.x - s.x) < STRAIN.hear &&
        h.y > s.base - 40 &&
        h.y <= s.base + 4
      ) {
        s.awake = true
        stoneWake(s.strain)
        const n = this.stones.filter((t) => t.awake).length
        if (n === this.stones.length) {
          this.sanctumOpen = true
          rumble()
          this.say('The three stones answer one another, and the doors of the sanctum sink into the dais.', 220)
        } else
          this.say(
            `The stone of ${STONE_NAMES[s.strain]} answers the strain of ${STRAINS[s.strain]} (${n} of ${this.stones.length}).`,
            180,
          )
      }
    }
    if (this.sanctumOpen) this.sealK = Math.min(1, this.sealK + 0.015)
    // the sentinels: slow and weeping in sorrow, quick with laughter in joy, asleep in sleep
    const target = this.strain < 0 ? SENTINEL.none : SENTINEL[STRAINS[this.strain]]
    for (const s of this.sentinels) {
      s.speed += Math.sign(target - s.speed) * Math.min(SENTINEL.ease, Math.abs(target - s.speed))
      s.sleepK = Math.max(0, Math.min(1, s.sleepK + (this.strain === 2 ? SENTINEL.doze : -2 * SENTINEL.doze)))
      s.x += s.dir * s.speed
      if (s.x >= s.max) {
        s.x = s.max
        s.dir = -1
      } else if (s.x <= s.min) {
        s.x = s.min
        s.dir = 1
      }
      s.gait += s.speed
    }
    // the grates: quiet, then bubbling, then the broth boils up through them
    for (const g of this.grates) {
      const ph = (this.tick + g.offset) % BROTH.period
      const len = BROTH.period - BROTH.surge
      if (ph >= BROTH.surge) {
        const k = ph - BROTH.surge
        g.height = BROTH.height * Math.min(1, k / BROTH.rise, (len - k) / BROTH.rise)
        if (k === 0 && Math.abs(h.x - (g.c0 + g.c1 + 1) * 8) < 140) brothBoil()
      } else g.height = 0
      g.warn = ph >= BROTH.warn && ph < BROTH.surge ? Math.min(1, (ph - BROTH.warn) / 30) : 0
    }
  },

  pickupsDagda(h, box) {
    const H = this.harp
    if (H && !H.got && overlap(box, { l: H.x - 6, r: H.x + 6, t: H.y - 22, b: H.y })) {
      H.got = true
      harpTake()
      this.say(
        'Uaithne, the Dagda’s harp, that flew to his hand when he called it. (Z or Shift plays the next strain.)',
        260,
      )
    }
    const C = this.cauldron
    if (C && this.sanctumOpen && overlap(box, { l: C.x - 22, r: C.x + 22, t: C.base - 30, b: C.base })) {
      this.status = 'cutscene'
      this.scene = { t: 0, kind: 'plenty' }
      this.say('The Cauldron of the Dagda.', 150)
      return true
    }
    return false
  },

  dangerDagda(h, inner) {
    for (const s of this.sentinels) {
      if (s.sleepK >= 0.5) continue
      if (overlap(inner, { l: s.x - SENTINEL.w / 2, r: s.x + SENTINEL.w / 2, t: s.y - SENTINEL.h, b: s.y })) {
        this.die()
        this.say('The bronze sentinel strikes her down.', 140)
        return true
      }
    }
    for (const g of this.grates) {
      if (g.height < 6) continue
      const y = g.r * TILE
      if (overlap(inner, { l: g.c0 * TILE + 1, r: (g.c1 + 1) * TILE - 1, t: y - g.height, b: y + 2 })) {
        this.die()
        this.say('The broth of the Cauldron boils up through the grate.', 140)
        return true
      }
    }
    return false
  },

  updatePlentyScene(sc) {
    const S = PLENTY
    if (sc.t === S.light) chime(1)
    for (let k = 0; k < 3; k++) if (sc.t === S.strains + k * 70) harpStrain(k, 0.1)
    if (sc.t === S.strains + 10) this.say('The three strains sound together in the hall.', 200)
    if (sc.t === S.fill) {
      chime(0)
      this.say('The Cauldron fills, and goes on filling. No company ever went from it unsatisfied.', 220)
    }
    if (sc.t === S.dagda) {
      rumble()
      this.say('The Dagda: Eochu Ollathair, father of all, lord of great knowledge.', 220)
    }
    for (let k = 0; k < 4; k++) if (sc.t === S.treasures + k * 40) treasureTake(k % 2 ? 'spear' : 'sword')
    if (sc.t === S.treasures + 10)
      this.say('Stone from Falias, Spear from Gorias, Sword from Findias, Cauldron from Murias.', 220)
    if (sc.t === S.write) chime(0)
    if (sc.t >= S.text + 300) this.status = 'won'
  },

  /** The Cauldron in its sanctum, and in the ending the Dagda behind it and the treasures over it. */
  drawCauldronNow(ctx) {
    const C = this.cauldron
    if (!C) return
    const t = this.scene?.kind === 'plenty' ? this.scene.t : -1
    const S = PLENTY
    // the Dagda stands up out of the light in the middle of his hall, his head beneath the dais
    if (t >= S.dagda) drawDagda(ctx, C.x, (ROWS - 1) * TILE, Math.min(1, (t - S.dagda) / 90), this.frame, 1.6)
    const fill = t >= S.fill ? Math.min(1, (t - S.fill) / 80) : t >= S.lit ? 0.15 : 0
    drawCauldron(ctx, C.x, C.base, this.frame, fill)
    if (t >= S.treasures) drawFourTreasures(ctx, C.x, 150, (t - S.treasures) / 40, this.frame)
    if (t >= S.write) drawDagdaOgham(ctx, C.x - 38, C.base - 4, Math.min(1, (t - S.write) / 150))
  },

  /**
   * The Dagda's Cauldron came from Murias, one of the four cities of the Tuatha Dé Danann; no company ever went from it
   * unsatisfied. With it the Four Treasures are together again. But the age of the Tuatha Dé was ending: when the sons
   * of Míl came, they went into the hollow hills, and the Dagda gave out the sídhe among them.
   */
  drawPlentyScene(ctx) {
    const t = this.scene.t,
      f = this.frame,
      S = PLENTY,
      C = this.cauldron
    if (C && t >= S.strains && t < S.fill + 40) {
      // a thread of each strain rises from its stone to the Cauldron
      this.stones.forEach((s, i) => {
        const u = Math.min(1, Math.max(0, (t - S.strains - i * 70) / 70))
        if (u > 0) drawStrainThread(ctx, s.x, s.base - 20, C.x, C.base - 30, s.strain, u, f)
      })
    }
    let dark = 0
    if (t >= S.gone && t < S.dark) dark = ((t - S.gone) / (S.dark - S.gone)) * 0.6
    else if (t >= S.dark && t < S.light) dark = 0.6
    else if (t >= S.light && t < S.lit) dark = 0.6 * (1 - (t - S.light) / (S.lit - S.light))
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
      ctx.fillStyle = '#e8d4a8'
      ctx.fillText('From Murias came the Dagda’s Cauldron.', VIEW_W / 2, VIEW_H / 2 - 44)
      ctx.fillText('No company ever went from it unsatisfied.', VIEW_W / 2, VIEW_H / 2 - 22)
      ctx.globalAlpha = Math.min(1, Math.max(0, (t - S.end - 110) / 60))
      ctx.font = 'italic 14px Almendra, serif'
      ctx.fillStyle = '#b8b0a0'
      ctx.fillText('The Four Treasures were together again. But the age of the', VIEW_W / 2, VIEW_H / 2 + 10)
      ctx.fillText(
        'Tuatha Dé Danann was ending, and soon they would go into the hollow hills.',
        VIEW_W / 2,
        VIEW_H / 2 + 28,
      )
      ctx.globalAlpha = 1
    }
  },
}
