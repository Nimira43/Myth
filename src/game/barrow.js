// The Dragon's Barrow (Beowulf, lines 2200–3182): while the dragon pours its fire out of the barrow at the old king and
// Wiglaf, Sally carries the gold of the hoard to the barrow's mouth, one piece at a time, sheltering behind the stone
// pillars. Each piece laid there sets the dragon thrashing, and the tremors bring stones down. Then the fight ends as the
// poem tells it: Nægling breaks, the dragon bites, Wiglaf strikes it lower down, the king cuts it in two, and dies
// looking on the gold

import { bankFall, chime, gong, lament, roar, rumble, stoneCrack, strike, treasureTake, whoosh } from '../audio.js'
import { TILE, VIEW_H, VIEW_W } from '../config.js'
import { drawTile } from '../tiles.js'
import {
  drawGoldStandard,
  drawHoardCup,
  drawHoardDish,
  drawKingsGold,
  drawOldKing,
  drawWiglaf,
  drawWyrm,
  drawWyrmFire,
  drawWyrmSmoke,
} from '../render.js'
import { BARROW, QUAKE, WYRM, overlap } from './constants.js'

const HOARD_KINDS = { hoardcup: 'cup', hoarddish: 'dish', goldstandard: 'standard' }
const PIECE_NAMES = { cup: 'CUP', dish: 'DISH', standard: 'STANDARD' }
const PHASE = WYRM.glide + WYRM.warn + WYRM.blast + WYRM.cool

export const barrowMethods = {
  initBarrow(ents, of, lvl) {
    this.barrowOn = lvl.setting === 'barrow'
    this.brHints = {}
    this.hoard = ents
      .filter((e) => HOARD_KINDS[e.type])
      .map((e) => ({
        kind: HOARD_KINDS[e.type],
        variant: e.variant ?? 0,
        x: e.c * TILE + 8,
        feet: (e.r + 1) * TILE,
        taken: false,
      }))
    this.hoardCarry = null
    const kg = ents.find((e) => e.type === 'kingsgold')
    this.kingsGold = kg ? { x: kg.c * TILE + 8, feet: (kg.r + 1) * TILE, laid: [] } : null
    const ok = ents.find((e) => e.type === 'oldking')
    this.oldKing = ok ? { x: ok.c * TILE + 8, feet: (ok.r + 1) * TILE } : null
    const wg = ents.find((e) => e.type === 'wiglaf')
    this.wiglaf = wg ? { x: wg.c * TILE + 8, feet: (wg.r + 1) * TILE } : null
    const wy = ents.find((e) => e.type === 'wyrm')
    const lanes = of('firelane')
      .sort((a, b) => (a.variant ?? 0) - (b.variant ?? 0))
      .map((e) => ({ feet: (e.r + 1) * TILE, r: e.r }))
    this.wyrm =
      wy && lanes.length
        ? {
            bx: wy.c * TILE - 8,
            lanes,
            i: 0,
            t: 0,
            headY: lanes[0].feet,
            fromY: lanes[0].feet,
            front: WYRM.head,
            stop: 0,
          }
        : null
    // the loose stones, numbered by the tremor that brings them down
    this.looseStones = of('loosestone').map((e) => ({ c: e.c, r: e.r, group: e.variant ?? 1 }))
    this.looseGone = new Set()
    this.rubbleCells = new Set()
    this.fallingStones = []
    this.quake = null
    this.quakeQueue = []
    this.looseCells = []
    if (this.barrowOn)
      this.tiles.forEach((row, r) => {
        for (let c = 0; c < row.length; c++) if (row[c] === '2') this.looseCells.push({ c, r })
      })
  },

  brHint(key, text, frames = 200) {
    if (this.brHints[key]) return
    this.brHints[key] = true
    this.say(text, frames)
  },

  /** Where the fire on lane L stops: the right edge of the first stone (or rubble) it meets, going west. */
  fireStop(L) {
    for (let c = Math.floor(WYRM.head / TILE) - 1; c >= 0; c--)
      if (this.isSolid(c, L.r) || this.isSolid(c, L.r - 1)) return (c + 1) * TILE
    return 0
  },

  /** The dragon's cycle: swing its head to a tier, glow, pour fire across it, rest. */
  wyrmPhase() {
    const W = this.wyrm,
      t = W.t
    if (t < WYRM.glide) return { phase: 'glide', k: t / WYRM.glide }
    if (t < WYRM.glide + WYRM.warn) return { phase: 'warn', k: (t - WYRM.glide) / WYRM.warn }
    if (t < WYRM.glide + WYRM.warn + WYRM.blast) return { phase: 'blast', k: (t - WYRM.glide - WYRM.warn) / WYRM.blast }
    return { phase: 'cool', k: 0 }
  },

  updateBarrow() {
    if (!this.barrowOn) return
    const h = this.hero
    const W = this.wyrm
    if (W) {
      W.t++
      if (W.t >= PHASE) {
        W.t = 0
        W.fromY = W.lanes[W.i].feet
        W.i = (W.i + 1) % W.lanes.length
      }
      const L = W.lanes[W.i]
      const { phase, k } = this.wyrmPhase()
      W.headY = phase === 'glide' ? W.fromY + (L.feet - W.fromY) * (0.5 - 0.5 * Math.cos(k * Math.PI)) : L.feet
      if (phase === 'warn' && W.t === WYRM.glide + 1) {
        rumble()
        if (this.tick > 90)
          this.brHint('fire', 'Its jaws glow: the fire is coming. Get behind a stone pillar on that tier.', 180)
      }
      if (phase === 'blast') {
        if (W.t === WYRM.glide + WYRM.warn) {
          W.front = WYRM.head
          whoosh()
        }
        W.stop = this.fireStop(L)
        W.front = Math.max(W.stop, W.front - WYRM.grow)
      } else W.front = WYRM.head
    }
    // the tremors, and the stones they bring down
    if (!this.quake && this.quakeQueue.length) this.quake = { group: this.quakeQueue.shift(), t: 0 }
    const q = this.quake
    if (q) {
      q.t++
      if (q.t === 1) {
        roar()
        rumble()
      }
      if (q.t === QUAKE.warn) {
        for (const s of this.looseStones)
          if (s.group === q.group && !this.looseGone.has(s.r * 64 + s.c)) {
            this.looseGone.add(s.r * 64 + s.c)
            this.fallingStones.push({ c: s.c, x: s.c * TILE, y: s.r * TILE, vy: 0 })
          }
        stoneCrack()
        const say = {
          1: 'The barrow shakes, and a stone comes down into the low passage. That way is shut.',
          2: 'The barrow shakes again, and stones fall out of the middle tier. Its floor is broken.',
          3: 'A stone falls from the roof onto the upper tier. High over the hoard hangs the standard all of gold.',
        }[q.group]
        if (say) this.say(say, 230)
      }
      if (q.t >= QUAKE.warn + 20) this.quake = null
    }
    for (const s of this.fallingStones) {
      if (s.landed) continue
      s.vy = Math.min(QUAKE.max, s.vy + QUAKE.g)
      const ny = s.y + s.vy
      const below = Math.floor((ny + TILE) / TILE)
      if (below >= 20 || this.isStandable(s.c, below)) {
        s.y = below * TILE - TILE
        s.landed = true
        this.rubbleCells.add((below - 1) * 64 + s.c)
        bankFall()
      } else s.y = ny
    }
    this.fallingStones = this.fallingStones.filter((s) => !s.landed)

    // the gold: taken up one piece at a time, and laid by the barrow's mouth
    const box = { l: h.x - 5, r: h.x + 5, t: h.y - 28, b: h.y }
    for (const p of this.hoard) {
      if (p.taken) continue
      // the standard is taken from the ledge it stands on, not snatched from below
      const pb =
        p.kind === 'standard'
          ? { l: p.x - 6, r: p.x + 6, t: p.feet - 30, b: p.feet - 20 }
          : { l: p.x - 6, r: p.x + 6, t: p.feet - 12, b: p.feet }
      if (!overlap(box, pb)) continue
      if (this.hoardCarry) {
        this.brHint('one', 'One piece at a time: she can carry no more.', 120)
        continue
      }
      p.taken = true
      this.hoardCarry = p
      treasureTake()
      const say = {
        cup:
          p.variant === 0
            ? 'A cup of the men of old, its polishers long dead. Carry it out to the king at the barrow\u2019s mouth.'
            : 'Another cup, unburnished, robbed of its ornaments. Carry it out.',
        dish: 'A gold dish of the hoard, three hundred winters under the earth. Carry it out.',
        standard: 'The standard all of gold, a marvel of hand-work, shedding light. Carry it out to the king.',
      }[p.kind]
      this.say(say, 200)
    }
    const K = this.kingsGold
    if (K && this.hoardCarry && overlap(box, { l: K.x - 10, r: K.x + 10, t: K.feet - 20, b: K.feet })) {
      K.laid.push(this.hoardCarry.kind)
      this.hoardCarry = null
      chime(K.laid.length)
      if (K.laid.length >= this.hoard.length) {
        this.status = 'cutscene'
        this.scene = { t: 0, kind: 'barrow' }
        gong()
        this.say('The last of the gold is laid by the barrow\u2019s mouth. Now the dragon comes out at the king.', 220)
        return
      }
      this.say('Sally lays it by the wall at the barrow\u2019s mouth.', 120)
      if (this.looseStones.some((s) => s.group === K.laid.length)) this.quakeQueue.push(K.laid.length)
    }
    if (this.tick === 60)
      this.brHint(
        'start',
        'Carry the gold of the hoard out to the barrow\u2019s mouth, one piece at a time. Mind the dragon\u2019s fire.',
        220,
      )
  },

  /** How hard the barrow is shaking (0 when still). */
  barrowShake() {
    const q = this.quake
    if (!q) return 0
    return q.t < QUAKE.warn ? 0.6 + (q.t / QUAKE.warn) * 1.2 : 1.8 * (1 - (q.t - QUAKE.warn) / 20)
  },

  dangerBarrow(h) {
    if (!this.barrowOn) return false
    const box = { l: h.x - 4, r: h.x + 4, t: h.y - 26, b: h.y - 1 }
    const W = this.wyrm
    const die = (text) => {
      this.die()
      this.say(text, 150)
      return true
    }
    if (W) {
      const L = W.lanes[W.i]
      const { phase, k } = this.wyrmPhase()
      if (
        phase === 'blast' &&
        k > 0.03 &&
        overlap(box, { l: W.front, r: WYRM.head + 4, t: L.feet - WYRM.band, b: L.feet })
      )
        return die('The dragon\u2019s fire takes her.')
      if (overlap(box, { l: WYRM.head + 2, r: WYRM.head + 32, t: W.headY - 20, b: W.headY - 2 }))
        return die('The dragon\u2019s jaws close on her.')
      if (box.r > WYRM.body) return die('She falls among the dragon\u2019s coils.')
    }
    for (const s of this.fallingStones)
      if (overlap(box, { l: s.x + 1, r: s.x + TILE - 1, t: s.y, b: s.y + TILE }))
        return die('The barrow\u2019s stones come down on her.')
    return false
  },

  // ------------------------------------------------------------------ drawing in play

  /** Behind Sally: the king and Wiglaf at the mouth, the gold, the stones, and the dragon on its hoard. */
  drawBarrowBack(ctx, f) {
    if (!this.barrowOn) return
    const sc = this.scene?.kind === 'barrow'
    if (this.oldKing && !sc) drawOldKing(ctx, this.oldKing.x, this.oldKing.feet, 1, f, 'shield')
    if (this.wiglaf && !sc) drawWiglaf(ctx, this.wiglaf.x, this.wiglaf.feet, 1, f, 'stand')
    if (this.kingsGold && !(sc && this.scene.t >= BARROW.gold))
      drawKingsGold(ctx, this.kingsGold.x, this.kingsGold.feet, this.kingsGold.laid, f)
    for (const p of this.hoard) if (!p.taken) this.drawHoardPiece(ctx, p, p.x, p.feet, f, false)
    // the loose stones, trembling before they fall, and the rubble where they came down
    const q = this.quake
    const lone = { up: '.', down: '.', left: '.', right: '.' }
    for (const { c, r } of this.looseCells) {
      if (this.looseGone.has(r * 64 + c)) continue
      const n = {
        up: this.tiles[r - 1]?.[c] ?? '.',
        down: this.tiles[r + 1]?.[c] ?? '.',
        left: this.tiles[r][c - 1] ?? '.',
        right: this.tiles[r][c + 1] ?? '.',
      }
      const shaking =
        q && q.t < QUAKE.warn && this.looseStones.some((s) => s.c === c && s.r === r && s.group === q.group)
      const dx = shaking ? Math.round(Math.sin(f * 1.7 + c) * 1.5) : 0
      drawTile(ctx, '2', c * TILE + dx, r * TILE, n, c, r, f)
      if (shaking && f % 6 < 3) {
        ctx.fillStyle = 'rgba(150,130,100,0.5)'
        ctx.fillRect(c * TILE + ((f * 5 + c * 3) % 14), (r + 1) * TILE + ((f * 3) % 8), 1, 2)
      }
    }
    for (const k of this.rubbleCells)
      drawTile(ctx, '2', (k % 64) * TILE, Math.floor(k / 64) * TILE, lone, k % 64, Math.floor(k / 64) + 40, f)
    for (const s of this.fallingStones) drawTile(ctx, '2', s.x, Math.round(s.y), lone, s.c, 60, f)
    // the dragon on its hoard
    const W = this.wyrm
    if (W && !sc) {
      const { phase, k } = this.wyrmPhase()
      const glow = phase === 'warn' ? k : phase === 'blast' ? 1 : 0
      const open = phase === 'warn' ? k * 0.6 : phase === 'blast' ? 1 : 0.15
      drawWyrm(ctx, W.bx, WYRM.head, W.headY - 4, open, glow, f)
    }
  },

  /** In front of Sally: the dragon's fire, and the smoke before it. */
  drawBarrowFront(ctx, f) {
    const W = this.wyrm
    if (!this.barrowOn || !W || this.scene?.kind === 'barrow') return
    const L = W.lanes[W.i]
    const { phase, k } = this.wyrmPhase()
    if (phase === 'warn') drawWyrmSmoke(ctx, WYRM.head + 2, W.headY - 8, k, f)
    if (phase === 'blast') drawWyrmFire(ctx, W.front, WYRM.head + 4, L.feet, WYRM.band, f)
  },

  drawHoardPiece(ctx, p, x, feet, f, carried) {
    if (p.kind === 'cup') drawHoardCup(ctx, x, feet, f, p.variant, carried)
    else if (p.kind === 'dish') drawHoardDish(ctx, x, feet, f, carried)
    else drawGoldStandard(ctx, x, feet, f, carried)
  },

  drawBarrowCarry(ctx) {
    const p = this.hoardCarry
    if (!p || this.status !== 'playing') return
    const h = this.hero
    this.drawHoardPiece(ctx, p, h.x + h.dir * 6, h.y - (p.kind === 'standard' ? 4 : 10), this.frame, true)
  },

  hudBarrow(counters) {
    if (!this.barrowOn || !this.kingsGold) return
    counters.push(`GOLD ${this.kingsGold.laid.length}/${this.hoard.length}`)
    if (this.hoardCarry) counters.push(`CARRYING ${PIECE_NAMES[this.hoardCarry.kind]}`)
  },

  // ------------------------------------------------------------------ the ending

  /** The dragon's head in the ending: out along the floor to the king. */
  wyrmOutX(t) {
    const S = BARROW
    const K = this.oldKing ?? { x: 24 }
    const target = K.x + 24
    if (t < S.out) return WYRM.head
    const u = Math.min(1, (t - S.out) / 150)
    return WYRM.head + (target - WYRM.head) * (1 - (1 - u) * (1 - u))
  },

  updateBarrowScene(sc) {
    const S = BARROW
    if (sc.t === S.out) {
      roar()
      this.say('The dragon comes out of the barrow at the king, wreathed in fire, a third time.', 200)
    }
    if (sc.t === S.break) {
      strike()
      this.say('Beowulf strikes with Nægling, his old grey sword, and it shatters on the dragon\u2019s head.', 200)
    }
    if (sc.t === S.bite) {
      roar()
      this.say('The dragon takes him by the neck in its sharp teeth, and his life-blood wells out.', 200)
    }
    if (sc.t === S.wiglaf) {
      strike()
      this.say('Wiglaf strikes it lower down, his hand burned in the fire, and the flames begin to die.', 200)
    }
    if (sc.t === S.seax) {
      strike()
      this.say('The king draws the knife at his belt and cuts the dragon through the middle.', 200)
    }
    if (sc.t === S.sit)
      this.say('Beowulf sits by the wall and looks at the stone arches on their pillars. The poison burns in him.', 220)
    if (sc.t === S.gold) {
      chime(2)
      this.say(
        'Wiglaf brings him the gold of the hoard, the cups, the dish and the standard all of gold, and lays it before him.',
        230,
      )
    }
    if (sc.t === S.collar)
      this.say(
        'He gives thanks that he won such treasure for his people before he died, and gives Wiglaf his golden collar.',
        230,
      )
    if (sc.t === S.die) {
      lament()
      this.say('Then the old king dies, looking on the gold.', 200)
    }
    if (sc.t >= S.text + S.read) this.status = 'won'
  },

  drawBarrowScene(ctx) {
    const t = this.scene.t,
      S = BARROW,
      f = this.frame
    const K = this.oldKing ?? { x: 24, feet: 288 }
    const G = this.wiglaf ?? { x: 8, feet: 288 }
    const W = this.wyrm
    const feet = K.feet
    // the gold, laid before the king once Wiglaf has brought it
    if (this.kingsGold && t >= S.gold) {
      const u = Math.min(1, (t - S.gold) / 60)
      const gx = this.kingsGold.x + (K.x + 20 - this.kingsGold.x) * u
      drawKingsGold(ctx, gx, feet, this.kingsGold.laid, f)
    }
    // the dragon: out along the floor to the king, then cut through the middle
    if (W && t < S.done) {
      const hx = this.wyrmOutX(t)
      const hy = feet - 4
      const dead = t >= S.seax + 20
      const cut = t >= S.seax
      const glow = t < S.wiglaf ? 0.6 + 0.3 * Math.sin(t / 5) : t < S.seax ? Math.max(0, 0.6 - (t - S.wiglaf) / 120) : 0
      const open = dead ? 0.2 : 0.5 + 0.5 * Math.abs(Math.sin(t / 7))
      drawWyrm(ctx, W.bx, hx, hy, open, glow, f, dead, cut ? Math.min(1, (t - S.seax) / 60) : 0)
      // the fire on the iron shield
      if (t >= S.out + 100 && t < S.wiglaf + 60) drawWyrmFire(ctx, K.x + 8, hx, feet, 26, f)
    }
    // Beowulf
    let pose = 'shield'
    if (t >= S.break) pose = 'broken'
    if (t >= S.seax - 10) pose = 'seax'
    if (t >= S.sit) pose = 'sit'
    if (t >= S.die + 40) pose = 'dead'
    const kx = pose === 'sit' || pose === 'dead' ? K.x - 4 : K.x + (t >= S.bite && t < S.seax ? Math.sin(t / 3) : 0)
    drawOldKing(ctx, kx, feet, 1, f, pose)
    if (t >= S.bite && t < S.sit) {
      ctx.fillStyle = 'rgba(150,30,24,0.8)'
      ctx.fillRect(Math.round(K.x) - 2, feet - 26, 3, 2 + Math.min(8, (t - S.bite) / 12))
    }
    // Wiglaf: he comes to the king's side, strikes low, then brings the gold
    let wx = G.x,
      wpose = 'stand'
    if (t >= S.wiglaf - 40 && t < S.sit) {
      wx = G.x + Math.min(1, (t - S.wiglaf + 40) / 40) * 30
      wpose = t >= S.wiglaf && t < S.wiglaf + 60 ? 'strike' : 'stand'
    } else if (t >= S.sit) {
      wx = K.x + 36
      wpose = t >= S.gold + 60 ? 'kneel' : 'stand'
    }
    drawWiglaf(ctx, wx, feet, t >= S.sit ? -1 : 1, f, wpose, t >= S.wiglaf ? 1 : t >= S.out + 100 ? 0.5 : 0)
    // the dark, then the words
    let dark = 0
    if (t >= S.done && t < S.end) dark = (t - S.done) / (S.end - S.done)
    else if (t >= S.end) dark = 1
    if (dark > 0) {
      ctx.fillStyle = `rgba(4,3,3,${dark})`
      ctx.fillRect(0, 0, VIEW_W, VIEW_H)
    }
    if (t >= S.end + 20) {
      ctx.globalAlpha = Math.min(1, (t - S.end - 20) / 60)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      ctx.font = 'italic 17px Almendra, serif'
      ctx.fillStyle = '#e2dccc'
      ctx.fillText('They burned him on Hronesness, and raised his barrow', VIEW_W / 2, VIEW_H / 2 - 96)
      ctx.fillText('high on the headland, for seafarers to see from afar.', VIEW_W / 2, VIEW_H / 2 - 74)
      ctx.globalAlpha = Math.min(1, Math.max(0, (t - S.end - 140) / 60))
      ctx.font = 'italic 14px Almendra, serif'
      ctx.fillStyle = '#c8b070'
      ctx.fillText('They laid the dragon\u2019s gold in it, where it lies still,', VIEW_W / 2, VIEW_H / 2 - 38)
      ctx.fillText('as useless to men as it was before.', VIEW_W / 2, VIEW_H / 2 - 20)
      ctx.globalAlpha = Math.min(1, Math.max(0, (t - S.end - 280) / 60))
      ctx.fillStyle = '#a49c8c'
      ctx.fillText('Twelve riders circled the barrow, and said that of all the kings', VIEW_W / 2, VIEW_H / 2 + 14)
      ctx.fillText('of the world he was the mildest of men, the kindest to his people,', VIEW_W / 2, VIEW_H / 2 + 32)
      ctx.fillText('and the most eager for fame.', VIEW_W / 2, VIEW_H / 2 + 50)
      ctx.globalAlpha = 1
    }
  },
}
