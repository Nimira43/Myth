// The Sea of Moyle: the gale and the shelter of the stacks, the cracked ice that will not bear her twice, the icicles,
// the drifting floes, the four silver feathers and the four swans who were the children of Lir, gathering on
// Carraig na Rón, and the ending under Fionnuala's wings

import { chime, featherTake, galeHowl, iceCrack, icicleSnap, swanCall, swanSong } from '../audio.js'
import { HERO_BOX, TILE, VIEW_H, VIEW_W } from '../config.js'
import { drawLirOgham, drawSwan, drawSwanSong } from '../render.js'
import { FLOE, GALE, ICE, ICICLE, SWAN, WINGS, overlap } from './constants.js'

export const CHILDREN = ['Fionnuala', 'Aodh', 'Fiachra', 'Conn']
const FEATHER_SAY = [
  'A silver feather of Fionnuala’s, torn away on the frozen rock. She turns for Carraig na Rón, to wait for her brothers.',
  'Aodh’s feather. Far out in the storm, Aodh hears his sister calling, and turns for the rock.',
  'Fiachra’s feather. He comes to the rock through the storm, half dead with the cold.',
  'Conn’s feather, the youngest’s. He beats his way back to his sister.',
]
// where each swan settles on the rock: Fionnuala in the middle, her brothers about her
const SLOT = [
  [0, 0],
  [-20, 2],
  [20, 2],
  [-9, 4],
]

export const moyleMethods = {
  initMoyle(ents, of, lvl) {
    this.gale = lvl.setting === 'moyle'
    this.galeOn = 0
    this.galeWarn = false
    this.galeK = 0
    this.galeDir = 1
    this.mlHints = {}
    // the sea: the first row of open water, for the waves drawn over it
    this.seaTop = null
    for (let r = 0; r < this.tiles.length && this.seaTop === null; r++)
      if (this.tiles[r].includes('~')) this.seaTop = r * TILE
    // runs of cracked ice
    this.iceRuns = []
    this.iceAt = new Map()
    for (let r = 0; r < this.tiles.length; r++) {
      const row = this.tiles[r]
      for (let c = 0; c < row.length; c++) {
        if (row[c] !== 'c' || row[c - 1] === 'c') continue
        let c1 = c
        while (row[c1 + 1] === 'c') c1++
        const run = { r, c0: c, c1, state: 'whole', t: 0 }
        this.iceRuns.push(run)
        for (let cc = c; cc <= c1; cc++) this.iceAt.set(r * 64 + cc, run)
      }
    }
    this.icicles = of('icicle').map((e) => ({
      x: e.c * TILE + 8,
      y0: e.r * TILE,
      y: e.r * TILE,
      state: 'hang',
      t: 0,
      k: 1,
      vy: 0,
    }))
    this.floes = of('floe').map((e) => {
      const y = (e.r + 1) * TILE - 5
      const range = ((e.variant ?? 2) % 6) + 1
      return {
        x: e.c * TILE,
        y,
        base: y,
        w: 2 * TILE,
        x0: e.c * TILE,
        x1: (e.c + range) * TILE,
        dir: (e.dir ?? 1) < 0 ? -1 : 1,
        rest: 0,
        px: e.c * TILE,
        py: y,
      }
    })
    if (this.floes.length) this.movers.push(...this.floes)
    const cg = ents.find((e) => e.type === 'carraig')
    this.carraig = cg ? { x: cg.c * TILE + 2 * TILE, base: (cg.r + 1) * TILE } : null
    this.feathers = of('feather').map((e) => ({
      x: e.c * TILE + 8,
      y: (e.r + 1) * TILE,
      who: (e.variant ?? 0) % 4,
      got: false,
    }))
    this.swans = this.feathers.map((f) => ({ who: f.who, state: 'away', t: 0, x: f.x, y: f.y, fx: f.x, fy: f.y }))
  },

  mlHint(key, text, frames = 190) {
    if (this.mlHints[key]) return
    this.mlHints[key] = true
    this.say(text, frames)
  },

  /** The gale pushes her unless a basalt stack stands between her and the wind, close by on her own level. */
  galeAt(h) {
    if (!this.galeOn) return 0
    const c = Math.floor(h.x / TILE)
    const r0 = Math.floor((h.y - HERO_BOX.h) / TILE),
      r1 = Math.floor((h.y - 1) / TILE)
    for (let k = 1; k <= GALE.lee; k++)
      for (let r = r0; r <= r1; r++) if (this.isSolid(c - this.galeDir * k, r)) return 0
    return this.galeDir
  },

  /** Is Sally standing on this run of cracked ice? */
  onIce(run, h) {
    if (h.state !== 'ground' || h.mover || h.y !== run.r * TILE) return false
    return h.x + HERO_BOX.w / 2 > run.c0 * TILE && h.x - HERO_BOX.w / 2 < (run.c1 + 1) * TILE
  },

  /** A cracked-ice tile's state, for collision: gone while shattered, until it has frozen whole again. */
  iceGone(c, r) {
    const run = this.iceAt?.get(r * 64 + c)
    return !!run && (run.state === 'shatter' || run.state === 'gone' || run.state === 'refreeze')
  },

  updateMoyle() {
    if (!this.gale) return
    const h = this.hero
    // the gale: from the west, then from the east, with the snow streaming first
    if (this.tick >= GALE.first) {
      const t = this.tick - GALE.first
      const ph = t % GALE.cycle
      const n = Math.floor(t / GALE.cycle)
      this.galeDir = n % 2 ? -1 : 1
      this.galeWarn = ph < GALE.warn
      this.galeOn = ph >= GALE.warn && ph < GALE.warn + GALE.blow ? 1 : 0
      if (ph === 0) {
        galeHowl()
        this.mlHint('gale', 'The gale! Out in the open it pushes Sally about; the lee of a stack shelters her.', 220)
      }
    }
    const target = this.galeOn ? 1 : this.galeWarn ? 0.45 : 0.08
    this.galeK += (target - this.galeK) * 0.06
    // the cracked ice: it cracks as she stands on it, and shatters the moment she leaves it
    for (const run of this.iceRuns) {
      run.t++
      if (run.state === 'whole' && this.onIce(run, h)) {
        run.state = 'stood'
        run.t = 0
        this.mlHint('ice', 'The ice cracks under her. It will not bear her twice.', 160)
      } else if (run.state === 'stood' && !this.onIce(run, h)) {
        run.state = 'shatter'
        run.t = 0
        iceCrack()
      } else if (run.state === 'shatter' && run.t >= ICE.shatter) {
        run.state = 'gone'
        run.t = 0
      } else if (run.state === 'gone' && run.t >= ICE.refreeze) {
        run.state = 'refreeze'
        run.t = 0
      } else if (run.state === 'refreeze' && run.t >= ICE.grow) {
        run.state = 'whole'
        run.t = 0
      }
    }
    // icicles: they shake loose when she passes under them, fall, burst, and slowly grow again
    for (const ic of this.icicles) {
      ic.t++
      if (ic.state === 'hang') {
        if (Math.abs(h.x - ic.x) < ICICLE.reach && h.y - HERO_BOX.h > ic.y0 && this.status === 'playing') {
          ic.state = 'shake'
          ic.t = 0
        }
      } else if (ic.state === 'shake' && ic.t >= ICICLE.shake) {
        ic.state = 'fall'
        ic.t = 0
        ic.vy = 0
        icicleSnap()
      } else if (ic.state === 'fall') {
        ic.vy = Math.min(ICICLE.fall, ic.vy + ICICLE.gravity)
        ic.y += ic.vy
        const tip = ic.y + ICICLE.h
        const c = Math.floor(ic.x / TILE),
          r = Math.floor(tip / TILE)
        const prevR = Math.floor((tip - ic.vy) / TILE)
        const hitTop = r !== prevR && this.isStandable(c, r)
        if (tip >= VIEW_H || this.isSolid(c, r) || hitTop || this.code(c, r) === '~') {
          ic.state = 'burst'
          ic.t = 0
          ic.by = hitTop ? r * TILE : tip
          icicleSnap()
        }
      } else if (ic.state === 'burst' && ic.t >= 20) {
        ic.state = 'gone'
        ic.t = 0
        ic.y = ic.y0
      } else if (ic.state === 'gone' && ic.t >= ICICLE.regrow) {
        ic.state = 'grow'
        ic.t = 0
      } else if (ic.state === 'grow') {
        ic.k = Math.min(1, ic.t / ICICLE.grow)
        if (ic.k >= 1) ic.state = 'hang'
      }
      if (ic.state === 'gone') ic.k = 0
    }
    // the floes, riding the swell back and forth
    for (const f of this.floes) {
      f.px = f.x
      f.py = f.y
      if (f.rest > 0) f.rest--
      else {
        f.x += f.dir * FLOE.speed
        if (f.x >= f.x1) {
          f.x = f.x1
          f.dir = -1
          f.rest = FLOE.rest
        } else if (f.x <= f.x0) {
          f.x = f.x0
          f.dir = 1
          f.rest = FLOE.rest
        }
      }
      f.y = f.base + Math.sin(this.tick / 25 + f.x0) * FLOE.bob
    }
    // the swans flying home to the rock
    for (const s of this.swans) {
      if (s.state !== 'fly') continue
      s.t++
      const C = this.carraig
      const [tx, ty] = C ? [C.x + SLOT[s.who][0], C.base + SLOT[s.who][1]] : [s.fx, s.fy]
      const u = Math.min(1, s.t / SWAN.fly)
      const e = u * u * (3 - 2 * u)
      s.x = s.fx + (tx - s.fx) * e
      s.y = s.fy + (ty - s.fy) * e - Math.sin(u * Math.PI) * 60
      if (u >= 1) {
        s.state = 'home'
        swanCall()
        if (this.swans.every((w) => w.state === 'home'))
          this.say('All four children of Lir are together on Carraig na Rón.', 200)
      }
    }
  },

  pickupsMoyle(h, box) {
    if (!this.gale) return false
    for (const f of this.feathers) {
      if (f.got || !overlap(box, { l: f.x - 6, r: f.x + 6, t: f.y - 16, b: f.y })) continue
      f.got = true
      featherTake()
      const s = this.swans.find((w) => w.who === f.who && w.state === 'away')
      if (s) {
        s.state = 'fly'
        s.t = 0
        s.fx = f.x
        s.fy = f.y - 30
      }
      this.say(FEATHER_SAY[f.who], 230)
    }
    const C = this.carraig
    if (C && overlap(box, { l: C.x - 30, r: C.x + 30, t: C.base - 24, b: C.base })) {
      if (this.swans.length && this.swans.every((w) => w.state === 'home')) {
        this.status = 'cutscene'
        this.scene = { t: 0, kind: 'wings' }
        this.say('Carraig na Rón.', 120)
        return true
      }
      this.mlHint(
        'rock',
        'Carraig na Rón, the Seal Rock. Fionnuala told her brothers to meet her here if the storm ever scattered them.',
        230,
      )
    }
    return false
  },

  dangerMoyle(h, inner) {
    if (!this.gale) return false
    for (const ic of this.icicles) {
      if (ic.state !== 'fall') continue
      if (overlap(inner, { l: ic.x - ICICLE.w / 2, r: ic.x + ICICLE.w / 2, t: ic.y, b: ic.y + ICICLE.h })) {
        this.die()
        this.say('An icicle breaks loose from the rock above her.', 140)
        return true
      }
    }
    return false
  },

  /** The swans: flying home, or on the rock; in the ending, gathering under Fionnuala's wings. */
  drawSwans(ctx) {
    const C = this.carraig
    const t = this.scene?.kind === 'wings' ? this.scene.t : -1
    const S = WINGS
    const gather = t >= S.gather ? Math.min(1, (t - S.gather) / 90) : 0
    const spread = t >= S.spread ? Math.min(1, (t - S.spread) / 60) : 0
    // in the ending her brothers close in about her: Conn before her breast, Fiachra and Aodh under her wings
    const under = [
      [0, 0],
      [-12, 1],
      [12, 1],
      [4, 2],
    ]
    // Fionnuala is drawn first once she opens her wings, so her brothers' heads show from under them
    const order = gather > 0.5 ? [0, 1, 2, 3] : [1, 2, 3, 0]
    const peekAt = [
      [0, 0],
      [-21, 1],
      [19, 1],
      [6, 3],
    ]
    for (const who of order) {
      const s = this.swans.find((w) => w.who === who)
      if (!s || s.state === 'away') continue
      if (s.state === 'fly') {
        drawSwan(ctx, s.x, s.y, s.x < (C?.x ?? s.x) ? 1 : -1, 'fly', this.frame + who * 7)
        continue
      }
      // in the ending the scene draws in close: the swans grow as they gather
      const zoom = 1 + 0.9 * gather
      let x = C.x + SLOT[who][0],
        y = C.base + SLOT[who][1]
      const to = gather > 0.5 ? peekAt[who] : under[who]
      if (gather > 0) {
        x += (C.x + to[0] * zoom - x) * gather
        y += (C.base + to[1] * zoom - y) * gather
      }
      const pose = who === 0 ? (spread > 0 ? 'spread' : 'sit') : gather > 0.5 ? 'peek' : 'sit'
      const dir = who === 0 ? -1 : who === 1 ? -1 : who === 2 ? 1 : gather > 0.5 ? 1 : -1
      drawSwan(ctx, x, y - 2, dir, pose, this.frame, spread, (who === 0 ? 1.15 : who === 3 ? 0.9 : 1) * zoom)
    }
    if (t >= S.song && C) drawSwanSong(ctx, C.x, C.base - 40, t - S.song)
  },

  updateWingsScene(sc) {
    const S = WINGS
    if (sc.t === S.gather) swanCall()
    if (sc.t === S.gather + 10) this.say('Fionnuala gathers her brothers to her on the rock.', 200)
    if (sc.t === S.spread) chime(1)
    if (sc.t === S.spread + 10)
      this.say('Conn under the feathers of her breast, Fiachra under her right wing, Aodh under her left.', 230)
    if (sc.t === S.song) swanSong()
    if (sc.t === S.song + 20)
      this.say('They sing, for they kept their human voices, and the storm goes on all night.', 230)
    if (sc.t === S.write) chime(0)
    if (sc.t >= S.text + 330) this.status = 'won'
  },

  /**
   * The children of Lir were not saved. Aoife's curse ran its whole course: three hundred years on Lough Derravaragh,
   * three hundred on the Sea of Moyle, three hundred at Iorras Domnann. When it ended they took human shape again,
   * withered and old, and died, and were buried together as Fionnuala asked. Sally eases one night of it, no more.
   */
  drawWingsScene(ctx) {
    const t = this.scene.t,
      S = WINGS,
      C = this.carraig
    if (C && t >= S.write) drawLirOgham(ctx, C.x - 34, C.base + 30, Math.min(1, (t - S.write) / 140))
    let dark = 0
    if (t >= S.gone && t < S.dark) dark = ((t - S.gone) / (S.dark - S.gone)) * 0.55
    else if (t >= S.dark && t < S.light) dark = 0.55
    else if (t >= S.light && t < S.lit) dark = 0.55 * (1 - (t - S.light) / (S.lit - S.light))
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
      ctx.fillStyle = '#dfe6f0'
      ctx.fillText('On Carraig na Rón, Fionnuala sheltered her brothers', VIEW_W / 2, VIEW_H / 2 - 52)
      ctx.fillText('under her wings.', VIEW_W / 2, VIEW_H / 2 - 30)
      ctx.globalAlpha = Math.min(1, Math.max(0, (t - S.end - 120) / 60))
      ctx.font = 'italic 14px Almendra, serif'
      ctx.fillStyle = '#a8b0bc'
      ctx.fillText('Nothing lifted the curse. Three hundred years on the Sea of Moyle,', VIEW_W / 2, VIEW_H / 2 + 2)
      ctx.fillText('three hundred more at Iorras Domnann. When it ran out they were', VIEW_W / 2, VIEW_H / 2 + 20)
      ctx.fillText('old and withered, and they died, and were buried together.', VIEW_W / 2, VIEW_H / 2 + 38)
      ctx.globalAlpha = 1
    }
  },
}
