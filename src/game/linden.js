// The Linden Leaf (the Nibelungenlied): the cave where Siegfried slew the dragon and bathed in its blood, so that his skin
// grew as hard as horn, all but one place between his shoulders where a linden leaf had fallen. Sally bathes in the
// blood too. While her skin is horn, the vents' poison cannot burn her and Alberich's golden scourge cannot hurt her,
// but a linden leaf that touches her leaves her bare for a while. She claims what Siegfried won: the sword Balmung,
// the cloak of invisibility (from Alberich himself), and the Nibelung hoard.

import { bankFall, chime, gong, lament, rumble, stoneCrack, strike, treasureTake, whoosh } from '../audio.js'
import { HERO_BOX, TILE, VIEW_H, VIEW_W } from '../config.js'
import {
  drawAlberich,
  drawBalmung,
  drawBloodPool,
  drawDripstone,
  drawHagen,
  drawLindenLeaf,
  drawLindenTree,
  drawNibHoard,
  drawSiegfried,
  drawVapour,
  drawHornSheen,
} from '../render.js'
import { ALBERICH, DRIPSTONE, LEAF, LINDEN, VAPOUR, overlap } from './constants.js'

/** A small repeatable random number generator, so the leaves blow the same way every time. */
const rng = (seed) => () => {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff
  return seed / 0x7fffffff
}

export const lindenMethods = {
  initLinden(ents, of, lvl) {
    this.lindenOn = lvl.setting === 'linden'
    this.lnHints = {}
    this.hornSkin = 'none' // 'none' until she bathes, then 'horn', or 'bare' for a while after a leaf
    this.bareT = 0
    const tr = ents.find((e) => e.type === 'lindentree')
    this.lindenTree = tr ? { x: tr.c * TILE + 8, feet: (tr.r + 1) * TILE } : null
    const bp = ents.find((e) => e.type === 'bloodpool')
    this.bloodPool = bp ? { x0: bp.c * TILE, x1: (bp.c + 3) * TILE, feet: (bp.r + 1) * TILE } : null
    this.lindenLeaves = []
    this.lindenGust = 0
    this.leafRand = rng(7)
    this.lindenVents = of('lindenvent').map((e) => ({
      x: e.c * TILE + 8,
      feet: (e.r + 1) * TILE,
      phase: ((e.variant ?? 0) % 4) * 40,
      k: 0,
    }))
    this.dripstones = of('dripstone').map((e) => ({
      c: e.c,
      x: e.c * TILE + 8,
      top: e.r * TILE,
      group: (e.variant ?? 0) % DRIPSTONE.groups,
      state: 'hang', // 'hang', 'shake', 'fall', 'gone'
      y: e.r * TILE,
      vy: 0,
      t: 0,
    }))
    this.dripShake = 0
    const al = ents.find((e) => e.type === 'alberich')
    this.alberich = al
      ? {
          x: al.c * TILE + 8,
          feet: (al.r + 1) * TILE,
          dir: (al.dir ?? 1) < 0 ? -1 : 1,
          wait: 0,
          lashT: 0,
          beaten: false,
        }
      : null
    this.lindenGoods = []
    for (const e of ents) {
      if (e.type === 'balmung' || e.type === 'nibhoard')
        this.lindenGoods.push({ kind: e.type, x: e.c * TILE + 8, feet: (e.r + 1) * TILE, got: false })
    }
    this.tarnkappe = false
  },

  lnHint(key, text, frames = 200) {
    if (this.lnHints[key]) return
    this.lnHints[key] = true
    this.say(text, frames)
  },

  lindenWon() {
    return this.lindenGoods.every((g) => g.got) && (!this.alberich || this.tarnkappe)
  },

  isHorn() {
    return this.hornSkin === 'horn'
  },

  updateLinden() {
    if (!this.lindenOn) return
    const h = this.hero
    const box = { l: h.x - HERO_BOX.w / 2, r: h.x + HERO_BOX.w / 2, t: h.y - HERO_BOX.h, b: h.y }

    // the dragon's blood: bathing in it hardens her skin
    const P = this.bloodPool
    if (P && h.x > P.x0 + 2 && h.x < P.x1 - 2 && Math.abs(h.y - P.feet) < 2 && h.state === 'ground') {
      if (this.hornSkin !== 'horn') {
        this.hornSkin = 'horn'
        this.bareT = 0
        chime(3)
        this.lnHint(
          'bathe',
          'Sally bathes in the dragon\u2019s blood, and her skin grows as hard as horn. Poison and blows cannot hurt her now. But mind the linden leaves.',
          260,
        )
      }
    }
    if (this.hornSkin === 'bare' && --this.bareT <= 0) {
      this.hornSkin = 'horn'
      chime(1)
    }

    // the linden's leaves, blowing in through the cave mouth and drifting east and down
    // and every so often the wind gusts through the mouth, and a flurry of them pours across the whole cave
    const gt = this.tick % LEAF.gust
    const gust = this.tick > LEAF.gust / 2 && gt < LEAF.gustLen
    this.lindenGust = gust ? Math.sin((gt / LEAF.gustLen) * Math.PI) : 0
    if (gust && gt === 0) {
      whoosh()
      this.lnHint(
        'gust',
        'The wind gusts through the cave mouth, and the linden\u2019s leaves pour in. Get clear of them!',
        200,
      )
    }
    if (this.lindenTree && (this.tick % LEAF.every === 0 || (gust && this.tick % LEAF.gustEvery === 0))) {
      const r = this.leafRand
      const k = gust ? 2.6 + r() * 1.4 : 0.6 + r() * 0.8
      this.lindenLeaves.push({
        x: this.lindenTree.x - 30 + r() * 80,
        y: this.lindenTree.feet - 150 + r() * 110,
        vx: LEAF.vx * k,
        vy: LEAF.vy * (gust ? 0.4 + r() * 3.2 : 0.5 + r() * 1.2),
        ph: r() * 6.28,
        settled: 0,
      })
    }
    for (const lf of this.lindenLeaves) {
      if (lf.settled) {
        lf.settled++
        continue
      }
      lf.x += lf.vx + Math.sin(this.tick / 20 + lf.ph) * LEAF.sway * 0.4
      lf.y += lf.vy + Math.cos(this.tick / 15 + lf.ph) * 0.15
      if (this.isSolid(Math.floor(lf.x / TILE), Math.floor((lf.y + 2) / TILE))) lf.settled = 1
      else if (this.hornSkin === 'horn' && overlap(box, { l: lf.x - 3, r: lf.x + 3, t: lf.y - 3, b: lf.y + 3 })) {
        // a leaf on her skin: there the blood is gone
        this.hornSkin = 'bare'
        this.bareT = LEAF.bare
        lf.settled = LEAF.settle // it falls away from her
        whoosh()
        this.lnHint(
          'leaf',
          'A linden leaf touches her, and there her skin is bare. Keep clear of poison and blows until the horn comes back.',
          240,
        )
      }
    }
    this.lindenLeaves = this.lindenLeaves.filter(
      (lf) => lf.settled < LEAF.settle && lf.x < VIEW_W + 10 && lf.y < VIEW_H + 10,
    )

    // the vents' breath
    for (const v of this.lindenVents) {
      const t = (this.tick + v.phase) % (VAPOUR.on + VAPOUR.off)
      v.k = t < VAPOUR.on ? Math.sin((t / VAPOUR.on) * Math.PI) : 0
    }

    // the mountain shudders, and a group of dripstones comes down
    if (this.dripstones.length && this.tick > 60 && this.tick % DRIPSTONE.every === 0) {
      const grp = Math.floor(this.tick / DRIPSTONE.every) % DRIPSTONE.groups
      this.dripShake = DRIPSTONE.warn
      rumble()
      for (const d of this.dripstones) if (d.group === grp && d.state === 'hang') ((d.state = 'shake'), (d.t = 0))
    }
    if (this.dripShake > 0) this.dripShake--
    for (const d of this.dripstones) {
      d.t++
      if (d.state === 'shake' && d.t >= DRIPSTONE.warn) {
        d.state = 'fall'
        d.vy = 0
        stoneCrack()
      } else if (d.state === 'fall') {
        d.vy = Math.min(DRIPSTONE.max, d.vy + DRIPSTONE.g)
        d.y += d.vy
        const below = Math.floor((d.y + 16) / TILE)
        if (below >= 20 || this.isStandable(Math.floor(d.x / TILE), below)) {
          d.state = 'gone'
          d.t = 0
          bankFall()
        }
      } else if (d.state === 'gone' && d.t >= DRIPSTONE.regrow) {
        d.state = 'hang'
        d.y = d.top
      }
    }

    // Alberich, unseen in his cloak, walking before the hoard with his golden scourge
    const A = this.alberich
    if (A && !A.beaten) {
      if (A.lashT > 0) A.lashT--
      else if (this.tick % ALBERICH.lash === 0) {
        A.lashT = ALBERICH.lashT
        strike()
      }
      if (A.wait > 0) {
        if (--A.wait === 0) A.dir = -A.dir
      } else if (A.lashT === 0) {
        const nx = A.x + A.dir * (ALBERICH.speed + 6)
        const c = Math.floor(nx / TILE),
          r = A.feet / TILE
        if (!this.isStandable(c, r) || this.isSolid(c, r - 1)) A.wait = ALBERICH.pause
        else A.x += A.dir * ALBERICH.speed
      }
      // with skin of horn she can master him, as Siegfried did, and take the cloak from him
      if (this.isHorn() && overlap(box, { l: A.x - 6, r: A.x + 6, t: A.feet - 22, b: A.feet })) {
        A.beaten = true
        this.tarnkappe = true
        treasureTake()
        gong()
        this.say(
          'His scourge cannot hurt her. Sally masters the dwarf Alberich and takes the cloak of invisibility from him. He kneels, and swears to keep the hoard.',
          260,
        )
      }
    }

    // Balmung and the hoard
    for (const g of this.lindenGoods) {
      if (g.got) continue
      if (!overlap(box, { l: g.x - 7, r: g.x + 7, t: g.feet - 16, b: g.feet })) continue
      if (g.kind === 'nibhoard' && A && !A.beaten) {
        this.lnHint(
          'keeper',
          'The hoard has a keeper: unseen, with a golden scourge. Only skin of horn can master him.',
          200,
        )
        continue
      }
      g.got = true
      treasureTake()
      this.say(
        g.kind === 'balmung'
          ? 'Balmung, the sword the Nibelung kings gave Siegfried, and with which he slew them.'
          : 'The hoard of the Nibelungs, gold and gems enough to fill a hundred wagons.',
        200,
      )
    }
    if (this.lindenWon()) {
      this.status = 'cutscene'
      this.scene = { t: 0, kind: 'linden' }
      gong()
      this.say('Sally has the three things Siegfried won.', 160)
      return
    }
    if (this.tick === 40 && this.hornSkin === 'none')
      this.lnHint(
        'start',
        'The cave of the dragon\u2019s blood, beneath the linden. Bathe in the steaming pool before you go further in.',
        220,
      )
  },

  dangerLinden(h) {
    if (!this.lindenOn) return false
    const box = { l: h.x - 4, r: h.x + 4, t: h.y - 26, b: h.y - 1 }
    const die = (text) => {
      this.die()
      this.say(text, 160)
      return true
    }
    for (const d of this.dripstones)
      if (d.state === 'fall' && overlap(box, { l: d.x - 4, r: d.x + 4, t: d.y, b: d.y + 16 }))
        return die('A dripstone falls on her. Not even skin of horn can bear that.')
    if (!this.isHorn()) {
      for (const v of this.lindenVents)
        if (
          v.k > 0.15 &&
          overlap(box, { l: v.x - VAPOUR.w / 2, r: v.x + VAPOUR.w / 2, t: v.feet - VAPOUR.h * v.k, b: v.feet })
        )
          return die(
            this.hornSkin === 'none'
              ? 'The poison from the vent burns her. Only the dragon\u2019s blood could have guarded her.'
              : 'The poison finds the bare place where the leaf touched her.',
          )
      const A = this.alberich
      if (A && !A.beaten) {
        if (overlap(box, { l: A.x - 6, r: A.x + 6, t: A.feet - 22, b: A.feet }))
          return die('She runs into something unseen, and Alberich\u2019s scourge strikes her down.')
        if (A.lashT > 0) {
          const k = Math.sin((1 - A.lashT / ALBERICH.lashT) * Math.PI)
          const tip = A.x + A.dir * (8 + ALBERICH.reach * k)
          if (overlap(box, { l: Math.min(A.x, tip), r: Math.max(A.x, tip), t: A.feet - 22, b: A.feet - 8 }))
            return die('Alberich\u2019s golden scourge strikes her down.')
        }
      }
    }
    return false
  },

  // ------------------------------------------------------------------ drawing in play

  drawLindenBack(ctx, f) {
    if (!this.lindenOn) return
    const sc = this.scene?.kind === 'linden'
    if (this.lindenTree) drawLindenTree(ctx, this.lindenTree.x, this.lindenTree.feet, f, this.lindenGust ?? 0)
    if (this.bloodPool)
      drawBloodPool(
        ctx,
        this.bloodPool.x0,
        this.bloodPool.x1,
        this.bloodPool.feet,
        f,
        sc && this.scene.t >= LINDEN.spring,
      )
    for (const d of this.dripstones) {
      if (d.state === 'gone') {
        const k = d.t / DRIPSTONE.regrow
        if (k > 0.5) drawDripstone(ctx, d.x, d.top, f, (k - 0.5) * 2)
      } else drawDripstone(ctx, d.x + (d.state === 'shake' ? Math.sin(f * 1.9) * 1.5 : 0), d.y, f, 1)
    }
    for (const g of this.lindenGoods) {
      if (g.got) continue
      if (g.kind === 'balmung') drawBalmung(ctx, g.x, g.feet, f)
      else drawNibHoard(ctx, g.x, g.feet, f)
    }
    const A = this.alberich
    if (A)
      drawAlberich(
        ctx,
        A.x,
        A.feet,
        A.dir,
        f,
        A.beaten,
        A.lashT > 0 ? 1 - A.lashT / ALBERICH.lashT : -1,
        ALBERICH.reach,
      )
  },

  drawLindenFront(ctx, f) {
    if (!this.lindenOn) return
    for (const v of this.lindenVents) drawVapour(ctx, v.x, v.feet, v.k, VAPOUR.h, f)
    for (const lf of this.lindenLeaves)
      drawLindenLeaf(ctx, lf.x, lf.y, f + lf.ph * 10, lf.settled ? 1 - lf.settled / LEAF.settle : 1)
    if (this.status === 'playing' || this.status === 'dead')
      if (this.hornSkin !== 'none')
        drawHornSheen(ctx, this.hero.x, this.hero.y, this.hero.dir, f, this.hornSkin === 'bare', this.bareT / LEAF.bare)
  },

  hudLinden(counters) {
    if (!this.lindenOn) return
    const n = this.lindenGoods.filter((g) => g.got).length + (this.tarnkappe ? 1 : 0)
    counters.push(`WON ${n}/${this.lindenGoods.length + (this.alberich ? 1 : 0)}`)
    counters.push(
      this.hornSkin === 'horn'
        ? 'SKIN OF HORN'
        : this.hornSkin === 'bare'
          ? `BARE ${Math.ceil(this.bareT / 60)}`
          : 'SKIN BARE',
    )
  },

  // ------------------------------------------------------------------ the ending

  updateLindenScene(sc) {
    const S = LINDEN
    const say = (t, text, frames = 220) => sc.t === t && this.say(text, frames)
    say(S.bathe, 'Long ago Siegfried slew a dragon here, and bathed in its blood, and his skin grew as hard as horn.')
    say(S.leaf, 'But as he bathed, a broad leaf fell from the linden and lay between his shoulders.')
    say(S.spot, 'There the blood never touched him. There, and only there, a blade could wound him.')
    say(
      S.won,
      'He won the Nibelung hoard, and the sword Balmung, and from the dwarf Alberich the cloak of invisibility; and Alberich kept the hoard for him.',
      240,
    )
    say(
      S.years,
      'Years later Kriemhild, his wife, told Hagen of the place, so that Hagen might guard him there in battle, and sewed a little cross upon his coat to mark it.',
      240,
    )
    say(S.spring, 'At a hunt in the Odenwald, Siegfried knelt to drink at a spring beneath a linden.')
    say(S.spear, 'Hagen thrust his spear through the cross.', 200)
    say(S.flowers, 'The flowers all around were wet with his blood.', 200)
    if (sc.t === S.spear) strike()
    if (sc.t === S.leaf) whoosh()
    if (sc.t === S.end) lament()
    if (sc.t >= S.text + S.read) this.status = 'won'
  },

  drawLindenScene(ctx) {
    const t = this.scene.t,
      S = LINDEN,
      f = this.frame
    const P = this.bloodPool ?? { x0: 80, x1: 128, feet: 160 }
    const px = (P.x0 + P.x1) / 2
    // the years between: the cave darkens, and the scene becomes a spring in the forest
    let dim = 0
    if (t >= S.years - 40 && t < S.spring) dim = Math.min(0.45, (t - S.years + 40) / 80)
    else if (t >= S.spring && t < S.spring + 60) dim = 0.45 * (1 - (t - S.spring) / 60)
    if (t >= S.bathe && t < S.years) {
      // Siegfried in the blood, and the leaf coming down onto his back
      drawSiegfried(ctx, px, P.feet + 6, 1, f, 'bathe')
      if (t >= S.leaf) {
        const u = Math.min(1, (t - S.leaf) / 160)
        const lx = px - 40 + 34 * u + Math.sin(u * 9) * 6 * (1 - u),
          ly = P.feet - 120 + (P.feet - 20 - (P.feet - 120)) * u
        drawLindenLeaf(ctx, lx, ly, f, 1, u >= 1)
      }
    }
    if (t >= S.spring && t < S.done) {
      // the spring under the linden: Siegfried kneeling to drink, Hagen behind him
      const kneel = t < S.spear + 10 ? 'kneel' : 'fallen'
      drawSiegfried(ctx, px + 4, P.feet, -1, f, kneel)
      const hx = px + 70 - Math.min(1, Math.max(0, (t - S.spring - 60) / 120)) * 36
      drawHagen(ctx, hx, P.feet, -1, f, t >= S.spear - 30 && t < S.spear + 40 ? 'thrust' : 'stand')
      if (t >= S.spear + 20) {
        ctx.fillStyle = 'rgba(150,20,20,0.85)'
        const n = Math.min(10, Math.floor((t - S.spear - 20) / 10))
        for (let i = 0; i < n; i++) ctx.fillRect(Math.round(px - 20 + ((i * 17) % 44)), P.feet - 2 - (i % 3), 2, 2)
      }
    }
    if (dim > 0) {
      ctx.fillStyle = `rgba(6,8,10,${dim})`
      ctx.fillRect(0, 0, VIEW_W, VIEW_H)
    }
    let dark = 0
    if (t >= S.done && t < S.end) dark = (t - S.done) / (S.end - S.done)
    else if (t >= S.end) dark = 1
    if (dark > 0) {
      ctx.fillStyle = `rgba(4,5,6,${dark})`
      ctx.fillRect(0, 0, VIEW_W, VIEW_H)
    }
    if (t >= S.end + 20) {
      const a = (d) => Math.min(1, Math.max(0, (t - S.end - d) / 60))
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      ctx.font = 'italic 16px Almendra, serif'
      ctx.globalAlpha = a(20)
      ctx.fillStyle = '#e0dccc'
      ctx.fillText('In the old tales many marvels are told us:', VIEW_W / 2, VIEW_H / 2 - 74)
      ctx.globalAlpha = a(120)
      ctx.fillText('of heroes worthy of praise, of great toil,', VIEW_W / 2, VIEW_H / 2 - 48)
      ctx.fillText('of joy and feasting, of weeping and lament.', VIEW_W / 2, VIEW_H / 2 - 28)
      ctx.globalAlpha = a(300)
      ctx.font = 'italic 14px Almendra, serif'
      ctx.fillStyle = '#a8b890'
      ctx.fillText('This was the tale of Siegfried, and of a linden leaf.', VIEW_W / 2, VIEW_H / 2 + 12)
      ctx.globalAlpha = 1
    }
  },
}
