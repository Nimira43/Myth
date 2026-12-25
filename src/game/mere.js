// The Haunted Mere (Beowulf, lines 1251–1650): Sally swims down through the mere, holding her breath, past the nicors
// and the fire that burns on the flood, into the dry hall of Grendel's mother, and takes down the giant-made sword
// from among the war-gear on the wall. Then Beowulf comes down after her, and the poem plays out

import { anvilRing, chime, gong, iceCrack } from '../audio.js'
import { HERO_BOX, TILE, VIEW_H, VIEW_W } from '../config.js'
import { drawBeowulf, drawGiantSword, drawMereWife } from '../render.js'
import { BREATH, MERE, MEREFIRE, MEREWIFE, NICOR, SWIM, overlap } from './constants.js'

export const mereMethods = {
  initMere(ents, of, lvl) {
    this.mereOn = lvl.setting === 'mere'
    this.meHints = {}
    this.breath = BREATH.max
    this.waterCells = []
    if (this.mereOn)
      this.tiles.forEach((row, r) => {
        for (let c = 0; c < row.length; c++)
          if (row[c] === '<') this.waterCells.push({ c, r, top: (this.tiles[r - 1]?.[c] ?? '.') === '.' })
      })
    this.mereFires = of('merefire').map((e, i) => ({ x: e.c * TILE + 8, r: e.r, dir: i % 2 ? -1 : 1 }))
    this.nicors = of('nicor').map((e) => ({ x: e.c * TILE + 8, r: e.r, dir: e.dir === -1 ? -1 : 1 }))
    this.mereWife =
      of('merewife').map((e) => ({
        x: e.c * TILE + 8,
        feet: (e.r + 1) * TILE,
        dir: -1,
        t: 0,
        x0: e.c * TILE + 8,
      }))[0] ?? null
    this.frostTrees = of('frosttree').map((e) => ({
      x: e.c * TILE + 16,
      base: (e.r + 1) * TILE,
      dir: e.dir === -1 ? -1 : 1,
    }))
    this.hallFires = of('hallfire').map((e) => ({ x: e.c * TILE + 8, base: (e.r + 1) * TILE }))
    const gr = ents.find((e) => e.type === 'grendel')
    this.grendel = gr ? { x: gr.c * TILE + 32, feet: (gr.r + 1) * TILE } : null
    // air trapped under the rocks: open cells with rock above and water below
    this.airPockets = []
    if (this.mereOn)
      this.tiles.forEach((row, r) => {
        for (let c = 0; c < row.length; c++)
          if (row[c] === '.' && this.tiles[r + 1]?.[c] === '<' && this.isSolid(c, r - 1)) this.airPockets.push({ c, r })
      })
    const sw = ents.find((e) => e.type === 'giantsword')
    this.giantSword = sw ? { x: sw.c * TILE + 8, y: sw.r * TILE + 6, taken: false } : null
    this.divePath = of('divepoint')
      .sort((a, b) => (a.variant ?? 0) - (b.variant ?? 0))
      .map((e) => ({ x: e.c * TILE + 8, y: (e.r + 1) * TILE }))
  },

  meHint(key, text, frames = 190) {
    if (this.meHints[key]) return
    this.meHints[key] = true
    this.say(text, frames)
  },

  isWater(x, y) {
    if (x < 0 || x >= VIEW_W || y < 0 || y >= VIEW_H) return false
    return this.behaviour(Math.floor(x / TILE), Math.floor(y / TILE)) === 'water'
  },

  /** Sally in the water: she swims in any direction, drifts slowly down, and can climb out at the surface. */
  swimHero(h, input) {
    const { w, h: hh } = HERO_BOX
    if (h.state === 'jump' && h.vy < 0) return false // leaping up out of the water
    if (!this.isWater(h.x, h.y - hh / 2)) {
      if (h.state === 'swim') this.startFall()
      return false
    }
    if (h.state !== 'swim') {
      h.state = 'swim'
      h.mover = null
      h.vy = Math.min(h.vy, 1.5) * 0.3 // the water breaks her fall
      this.meHint(
        'swim',
        'Sally swims: the arrows move her through the water, and she drifts down when she lets go.',
        220,
      )
    }
    const headOut =
      !this.isWater(h.x, h.y - hh + 2) && !this.isSolid(Math.floor(h.x / TILE), Math.floor((h.y - hh + 2) / TILE))
    if (this.pressed('jump') && headOut) {
      this.startJump(input) // out over the edge, onto the bank
      return true
    }
    if (input) {
      h.dir = input
      h.moving = true
      this.moveX(h, w, hh, input * SWIM.speed)
    }
    const up = this.pressed('up') || this.pressed('jump'),
      down = this.pressed('down')
    const target = up ? -SWIM.up : down ? SWIM.up : SWIM.sink
    h.vy += (target - h.vy) * SWIM.ease
    if (up || down) h.moving = true
    const ny = h.y + h.vy
    if (h.vy < 0) {
      const [c0, c1] = this.span(h.x, w)
      const headRow = Math.floor((ny - hh) / TILE)
      let bonk = false
      for (let c = c0; c <= c1; c++) if (this.isSolid(c, headRow)) bonk = true
      if (bonk) h.vy = 0
      else if (!this.isWater(h.x, ny - hh / 2))
        h.vy = 0 // at the surface: she bobs there with her head out
      else h.y = ny
    } else {
      const rowTop = Math.floor(ny / TILE) * TILE
      if (h.y <= rowTop && ny >= rowTop && this.supported(h.x, rowTop, w)) {
        h.y = rowTop
        h.vy = 0
      } else h.y = ny
    }
    h.peakY = h.y
    h.airT = 0
    return true
  },

  updateMere() {
    if (!this.mereOn) return
    const h = this.hero
    // breath: it runs out while her head is under, and comes back fast once it's clear
    if (this.isWater(h.x, h.y - HERO_BOX.h + 4)) {
      this.breath--
      if (this.breath === BREATH.warn) this.meHint('breath', 'Her breath is running out. Air, now.', 140)
      if (this.breath <= 0) {
        this.die()
        this.say('The mere closes over her.', 140)
        return
      }
    } else this.breath = Math.min(BREATH.max, this.breath + BREATH.refill)
    // fire on the flood, riding the surface
    for (const f of this.mereFires) {
      const nx = f.x + f.dir * MEREFIRE.speed
      const c = Math.floor((nx + f.dir * MEREFIRE.w * 0.5) / TILE)
      if (this.behaviour(c, f.r) !== 'water' || this.behaviour(c, f.r - 1) === 'water') f.dir = -f.dir
      else f.x = nx
    }
    // the nicors patrol the water
    for (const n of this.nicors) {
      const nx = n.x + n.dir * NICOR.speed
      const c = Math.floor((nx + n.dir * (NICOR.w / 2 + 2)) / TILE)
      if (this.behaviour(c, n.r) !== 'water') n.dir = -n.dir
      else n.x = nx
    }
    // Grendel's mother walks her hall, stops, draws back her arm and rakes it forward
    const m = this.mereWife
    if (m) {
      m.t++
      const ph = m.t % MEREWIFE.period
      const strike = MEREWIFE.period - MEREWIFE.wind - MEREWIFE.swing
      m.wind = ph >= strike && ph < strike + MEREWIFE.wind ? (ph - strike) / MEREWIFE.wind : 0
      m.swing = ph >= strike + MEREWIFE.wind ? (ph - strike - MEREWIFE.wind) / MEREWIFE.swing : 0
      // she turns toward Sally before she strikes, if Sally is in her hall
      if (ph === strike) m.walkDir = m.dir
      if (ph === strike && Math.abs(h.x - m.x) < 140 && Math.abs(h.y - m.feet) < 60) m.dir = h.x < m.x ? -1 : 1
      if (ph === 0 && m.walkDir) m.dir = m.walkDir // then she goes on her way
      if (ph === strike) {
        // the rake reaches until stone stops it
        m.reach = 0
        const r = Math.floor((m.feet - 26) / TILE)
        while (m.reach < MEREWIFE.reach && !this.isSolid(Math.floor((m.x + m.dir * (m.reach + 2)) / TILE), r))
          m.reach += 2
      }
      if (ph === strike + MEREWIFE.wind && Math.abs(h.x - m.x) < 90 && Math.abs(h.y - m.feet) < 50) anvilRing(0.04)
      if (ph < strike) {
        const nx = m.x + m.dir * MEREWIFE.speed
        const c = Math.floor((nx + m.dir * (MEREWIFE.w / 2 + 2)) / TILE)
        const r = Math.floor((m.feet - 4) / TILE)
        if (this.isSolid(c, r) || !this.isStandable(c, r + 1) || this.behaviour(c, r) === 'water') m.dir = -m.dir
        else m.x = nx
      }
    }
    // the giant sword
    const s = this.giantSword
    if (
      s &&
      !s.taken &&
      overlap({ l: h.x - 5, r: h.x + 5, t: h.y - 28, b: h.y }, { l: s.x - 6, r: s.x + 6, t: s.y - 12, b: s.y + 30 })
    ) {
      s.taken = true
      this.status = 'cutscene'
      this.scene = { t: 0, kind: 'mere' }
      gong()
      this.say(
        'Sally finds the giant-made sword among the war-gear, a blade too great for any other man to bear, and leaves it ready for Beowulf.',
        220,
      )
    }
    if (this.tick === 60)
      this.meHint('start', 'Down into the mere, to her hall below the water. Mind your breath.', 190)
  },

  dangerMere(h) {
    if (!this.mereOn) return false
    const box = { l: h.x - 4, r: h.x + 4, t: h.y - 26, b: h.y - 1 }
    for (const f of this.mereFires) {
      const y = f.r * TILE + 2
      if (overlap(box, { l: f.x - MEREFIRE.w / 2, r: f.x + MEREFIRE.w / 2, t: y - 12, b: y + 4 })) {
        this.die()
        this.say('The fire on the flood takes her.', 140)
        return true
      }
    }
    for (const n of this.nicors) {
      const y = n.r * TILE + 8
      if (overlap(box, { l: n.x - NICOR.w / 2 + 2, r: n.x + NICOR.w / 2 + 2, t: y - 5, b: y + 5 })) {
        this.die()
        this.say('A nicor drags her down.', 140)
        return true
      }
    }
    const m = this.mereWife
    if (m) {
      const body = { l: m.x - MEREWIFE.w / 2, r: m.x + MEREWIFE.w / 2, t: m.feet - MEREWIFE.h, b: m.feet }
      const claw =
        m.swing > 0
          ? {
              l: Math.min(m.x, m.x + m.dir * m.reach),
              r: Math.max(m.x, m.x + m.dir * m.reach),
              t: m.feet - 40,
              b: m.feet - 12,
            }
          : null
      if (overlap(box, body) || (claw && overlap(box, claw))) {
        this.die()
        this.say('Grendel’s mother seizes her in her terrible grip.', 150)
        return true
      }
    }
    return false
  },

  /** Beowulf's way down, and back up again: along the dive points, (u 0..1). */
  divePos(u) {
    const P = this.divePath
    if (!P.length) return { x: VIEW_W / 2, y: VIEW_H / 2 }
    if (P.length === 1) return P[0]
    const seg = Math.min(P.length - 2, Math.floor(u * (P.length - 1)))
    const v = u * (P.length - 1) - seg
    return { x: P[seg].x + (P[seg + 1].x - P[seg].x) * v, y: P[seg].y + (P[seg + 1].y - P[seg].y) * v }
  },

  updateMereScene(sc) {
    const S = MERE
    if (sc.t === S.dive)
      this.say('Beowulf comes down through the mere after her, in his mail-coat, with Unferth’s sword Hrunting.', 220)
    if (sc.t === S.seize) {
      iceCrack()
      this.say('Grendel’s mother seizes him and drags him into her hall.', 160)
    }
    if (sc.t === S.hrunting) {
      anvilRing(0.1)
      this.say('Hrunting will not bite: for the first time, the famous blade fails.', 180)
    }
    if (sc.t === S.sword) {
      chime(1)
      this.say('He sees among the war-gear a blade made by giants, and seizes it.', 180)
    }
    if (sc.t === S.light) {
      gong()
      this.say('Light shines out within the hall, as when heaven’s candle shines from the sky.', 200)
    }
    if (sc.t === S.melt)
      this.say('The blade begins to melt in her blood, like ice when the frost’s fetters are loosed.', 220)
    if (sc.t === S.rise + 30)
      this.say('He swims up through the mere with the golden hilt, to the Geats who waited for him.', 220)
    if (sc.t >= S.text + S.read) this.status = 'won'
  },

  /** Beowulf and Grendel's mother in the cutscene. */
  drawMereScene(ctx) {
    const t = this.scene.t,
      S = MERE
    const m = this.mereWife
    const fight = this.divePos(1)
    // Beowulf: down along the dive points, the fight, then back up again
    if (t >= S.dive && t < S.done) {
      let p,
        pose = 'stand',
        dir = 1
      if (t < S.seize) {
        p = this.divePos(Math.min(1, (t - S.dive) / (S.seize - S.dive - 20)))
        pose = this.isWater(p.x, p.y - 14) ? 'swim' : 'hrunting'
      } else if (t < S.rise) {
        p = fight
        pose = t < S.sword ? 'hrunting' : 'giantsword'
        dir = m && m.x < fight.x ? -1 : 1
      } else {
        p = this.divePos(Math.max(0, 1 - (t - S.rise) / 220))
        pose = this.isWater(p.x, p.y - 14) ? 'swim' : 'hilt'
        dir = -1
      }
      drawBeowulf(ctx, p.x, p.y, dir, this.frame, pose, t >= S.melt ? Math.min(1, (t - S.melt) / 100) : 0)
    }
    // Grendel's mother: she comes at him, grapples, and is gone in the light
    if (m && t < S.light + 10) {
      let x = m.x
      if (t >= S.seize - 60)
        x = m.x + (fight.x + (m.x > fight.x ? 20 : -20) - m.x) * Math.min(1, (t - S.seize + 60) / 60)
      const grapple = t >= S.seize ? Math.abs(Math.sin(t / 9)) : 0
      drawMereWife(ctx, x, m.feet, x > fight.x ? -1 : 1, this.frame, grapple * 0.6, 0, t < S.seize)
    }
    // the sword on the wall until he takes it
    if (this.giantSword && t >= MERE.gone && t < S.sword)
      drawGiantSword(ctx, this.giantSword.x, this.giantSword.y, this.frame)
    // the light
    if (t >= S.light && t < S.melt) {
      const k = 1 - Math.abs((t - S.light) / ((S.melt - S.light) / 2) - 1)
      ctx.fillStyle = `rgba(255,248,225,${0.85 * k})`
      ctx.fillRect(0, 0, VIEW_W, VIEW_H)
    }
    let dark = 0
    if (t >= S.done && t < S.end) dark = (t - S.done) / (S.end - S.done)
    else if (t >= S.end) dark = 1
    if (dark > 0) {
      ctx.fillStyle = `rgba(3,4,4,${dark})`
      ctx.fillRect(0, 0, VIEW_W, VIEW_H)
    }
    if (t >= S.end + 20) {
      ctx.globalAlpha = Math.min(1, (t - S.end - 20) / 60)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      ctx.font = 'italic 17px Almendra, serif'
      ctx.fillStyle = '#e2dccc'
      ctx.fillText('The blade melted in her blood like ice in spring;', VIEW_W / 2, VIEW_H / 2 - 84)
      ctx.fillText('only the golden hilt came home.', VIEW_W / 2, VIEW_H / 2 - 62)
      ctx.globalAlpha = Math.min(1, Math.max(0, (t - S.end - 120) / 60))
      ctx.font = 'italic 14px Almendra, serif'
      ctx.fillStyle = '#a49c8c'
      ctx.fillText('On the hilt was carved how strife began, and how the Flood', VIEW_W / 2, VIEW_H / 2 - 28)
      ctx.fillText('swept away the race of giants. Hrothgar looked long at it,', VIEW_W / 2, VIEW_H / 2 - 10)
      ctx.fillText('and warned that strength and glory pass in a moment.', VIEW_W / 2, VIEW_H / 2 + 8)
      ctx.globalAlpha = 1
    }
  },
}
