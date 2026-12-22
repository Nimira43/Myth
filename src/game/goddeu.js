// The Battle of the Trees (Cad Goddeu): Gwydion's marks cut in the bark wake the living branches of the old wood for
// a while; Arawn's thorn-creepers roll along the floor and his white, red-eared hounds of Annwn run the boughs and leap
// the gaps. Sally gathers three sprigs of alder and lays them at the foot of the great Alder, first in the line of
// battle, and the trees rise and march for Gwydion

import { chime, featherTake, gong, iceCrack } from '../audio.js'
import { TILE, VIEW_H, VIEW_W } from '../config.js'
import { drawGreatAlder, drawGwydion, drawMarchingTree } from '../render.js'
import { ANNWN, BRANCH, GODDEU, MARK, THORN, overlap } from './constants.js'

export const goddeuMethods = {
  initGoddeu(ents, of, lvl) {
    this.goddeu = lvl.setting === 'goddeu'
    this.gdHints = {}
    this.marks = of('treemark').map((e) => ({
      x: e.c * TILE + 8,
      y: e.r * TILE + 8,
      colour: (e.variant ?? 0) % 3,
      lit: 0,
    }))
    this.branches = of('livingbranch').map((e) => {
      const colour = (e.variant ?? 0) % 3,
        full = (2 + Math.floor((e.variant ?? 0) / 3)) * TILE
      const dir = this.isSolid(e.c - 1, e.r) ? 1 : this.isSolid(e.c + 1, e.r) ? -1 : 1
      const x0 = dir > 0 ? e.c * TILE : (e.c + 1) * TILE
      const b = { x0, dir, full, len: 0, colour, x: x0, y: e.r * TILE, w: 0, px: x0, py: e.r * TILE }
      return b
    })
    this.movers.push(...this.branches)
    this.annwn = of('annwnhound').map((e) => ({
      x: e.c * TILE + 8,
      feet: (e.r + 1) * TILE,
      y: (e.r + 1) * TILE,
      row: e.r,
      dir: e.dir === -1 ? -1 : 1,
      leap: null,
      wait: 0,
    }))
    this.thorns = of('thorncreeper').map((e) => {
      const span = (2 + ((e.variant ?? 2) % 5)) * TILE // it rolls this far either side of where it starts
      return { x: e.c * TILE + 8, row: e.r, dir: 1, angle: 0, l: e.c * TILE + 8 - span, r: e.c * TILE + 8 + span }
    })
    this.sprigs = of('aldersprig').map((e) => ({ x: e.c * TILE + 8, y: e.r * TILE + 8, got: false }))
    const a = ents.find((e) => e.type === 'greatalder')
    this.alder = a ? { x: a.c * TILE + 24, base: (a.r + 1) * TILE } : null
  },

  gdHint(key, text, frames = 190) {
    if (this.gdHints[key]) return
    this.gdHints[key] = true
    this.say(text, frames)
  },

  updateGoddeu() {
    if (!this.goddeu) return
    const h = this.hero
    const box = { l: h.x - 5, r: h.x + 5, t: h.y - 28, b: h.y }
    // the marks: touching one lights it, and every branch of its colour reaches out until it goes dark
    for (const m of this.marks) {
      if (overlap(box, { l: m.x - 7, r: m.x + 7, t: m.y - 8, b: m.y + 8 })) {
        if (m.lit < MARK.lit - 30) chime(m.colour)
        m.lit = MARK.lit
        this.gdHint(
          'mark',
          'One of Gwydion’s marks glows, and the old wood stirs: a branch reaches out. It will not stay out long.',
          220,
        )
      } else if (m.lit > 0) m.lit--
    }
    for (const b of this.branches) {
      const on = this.marks.some((m) => m.colour === b.colour && m.lit > 0)
      b.len = Math.max(0, Math.min(b.full, b.len + (on ? 1 : -1) * (b.full / BRANCH.grow)))
      b.w = b.len
      b.x = b.dir > 0 ? b.x0 : b.x0 - b.len
      b.px = b.x // a branch grows out from the trunk; it doesn't carry Sally with it
      b.py = b.y
    }
    // the hounds of Annwn run the boughs and leap the gaps between them
    for (const d of this.annwn) {
      if (d.leap) {
        d.leap.t++
        const u = d.leap.t / d.leap.n
        d.x = d.leap.x0 + (d.leap.x1 - d.leap.x0) * u
        d.y = d.feet - Math.sin(Math.PI * u) * ANNWN.leap
        if (u >= 1) {
          d.leap = null
          d.y = d.feet
        }
        continue
      }
      if (d.wait > 0) {
        d.wait--
        continue
      }
      const ahead = d.x + d.dir * (ANNWN.w / 2 + 1)
      const col = Math.floor(ahead / TILE)
      if (ahead < 0 || ahead >= VIEW_W || this.isSolid(col, d.row)) {
        d.dir = -d.dir
        d.wait = ANNWN.pause
        continue
      }
      if (!this.isStandable(col, d.row + 1)) {
        let land = 0
        for (let k = 1; k <= 4 && !land; k++) {
          const c = col + d.dir * k
          if (c < 0 || c * TILE >= VIEW_W || this.isSolid(c, d.row)) break
          if (this.isStandable(c, d.row + 1)) land = c
        }
        if (land) {
          const x1 = land * TILE + 8 + d.dir * 4
          d.leap = { x0: d.x, x1, t: 0, n: Math.max(16, Math.round(Math.abs(x1 - d.x) / (ANNWN.speed * 1.6))) }
          if (Math.abs(h.y - d.feet) < 60) iceCrack()
        } else {
          d.dir = -d.dir
          d.wait = ANNWN.pause
        }
        continue
      }
      d.x += d.dir * ANNWN.speed
    }
    // Arawn's thorn-creepers roll along the floor, back and forth
    for (const t of this.thorns) {
      const ahead = t.x + t.dir * (THORN.r + 1)
      const col = Math.floor(ahead / TILE)
      if (
        ahead < 0 ||
        ahead >= VIEW_W ||
        (t.dir < 0 ? t.x <= t.l : t.x >= t.r) ||
        this.isSolid(col, t.row) ||
        !this.isStandable(col, t.row + 1)
      )
        t.dir = -t.dir
      else t.x += t.dir * THORN.speed
      t.angle += (t.dir * THORN.speed) / THORN.r
    }
    if (this.tick === 50)
      this.gdHint('start', 'Three sprigs of alder for the great Alder, and the trees will rise for Gwydion.', 200)
  },

  pickupsGoddeu(h, box) {
    if (!this.goddeu) return false
    for (const s of this.sprigs) {
      if (s.got || !overlap(box, { l: s.x - 6, r: s.x + 6, t: s.y - 7, b: s.y + 7 })) continue
      s.got = true
      featherTake()
      const left = this.sprigs.filter((x) => !x.got).length
      if (left > 0) this.say(`A sprig of alder. ${left} more for the great Alder.`, 160)
      else this.say('Three sprigs of alder. Now to the great Alder at the top of the wood.', 200)
    }
    if (
      this.alder &&
      overlap(box, { l: this.alder.x - 12, r: this.alder.x + 12, t: this.alder.base - 40, b: this.alder.base })
    ) {
      if (this.sprigs.every((s) => s.got)) {
        this.status = 'cutscene'
        this.scene = { t: 0, kind: 'goddeu' }
        this.say('Sally lays the three sprigs of alder at the great Alder’s roots.', 150)
        return true
      }
      this.gdHint('asleep', 'The great Alder sleeps. It wants three sprigs of alder.', 160)
    }
    return false
  },

  dangerGoddeu(h) {
    if (!this.goddeu) return false
    const box = { l: h.x - 4, r: h.x + 4, t: h.y - 26, b: h.y - 1 }
    for (const d of this.annwn) {
      if (overlap(box, { l: d.x - ANNWN.w / 2 + 2, r: d.x + ANNWN.w / 2 - 2, t: d.y - ANNWN.h, b: d.y })) {
        this.die()
        this.say('A hound of Annwn brings her down.', 140)
        return true
      }
    }
    for (const t of this.thorns) {
      const y = (t.row + 1) * TILE - THORN.r
      if (overlap(box, { l: t.x - THORN.r + 2, r: t.x + THORN.r - 2, t: y - THORN.r + 2, b: y + THORN.r })) {
        this.die()
        this.say('Arawn’s thorns take her.', 140)
        return true
      }
    }
    return false
  },

  /** The great Alder and, in the ending, Gwydion beside it. */
  drawGoddeuBack(ctx) {
    if (!this.alder) return
    const t = this.scene?.kind === 'goddeu' ? this.scene.t : -1
    const S = GODDEU
    const wake = t < S.wake ? 0 : Math.min(1, (t - S.wake) / 60)
    // the great Alder pulls up its roots and goes down to lead the line
    const k = t < S.march ? 1 : Math.max(0, 1 - (t - S.march) / 40)
    if (k <= 0) return
    ctx.globalAlpha = k
    drawGreatAlder(ctx, this.alder.x, this.alder.base, this.frame, wake, t < S.march ? 0 : (t - S.march) / 6)
    ctx.globalAlpha = 1
  },

  updateGoddeuScene(sc) {
    const S = GODDEU
    if (sc.t === S.wake) {
      chime(0)
      this.say('The great Alder wakes.', 120)
    }
    if (sc.t === S.gwydion + 20)
      this.say(
        'Gwydion the enchanter comes, and strikes the trees with his staff, and they rise up to fight for him.',
        240,
      )
    if (sc.t === S.march) gong()
    if (sc.t === S.alder) this.say('The alders, first in the line, began the battle.', 140)
    if (sc.t === S.birch) this.say('The birch armed late: not from cowardice, but from greatness.', 140)
    if (sc.t === S.oak) this.say('The oak came on swiftly, and heaven and earth trembled before him.', 180)
    if (sc.t === S.name) {
      chime(2)
      this.say('Arawn’s host could not be beaten while the name of Bran was hidden.', 200)
    }
    if (sc.t === S.name + 210) this.say('Gwydion knew Bran by the sprigs of alder in his hand, and named him.', 200)
    if (sc.t >= S.text + S.read) this.status = 'won'
  },

  /**
   * The trees march. Taliesin's poem, the Cad Goddeu in the Book of Taliesin, tells of the trees and plants Gwydion
   * raised and how each fought; a later note says Arawn's side could not be beaten unless the name of Bran was guessed,
   * and Gwydion guessed it from the sprigs of alder in his hand. The Triads count it one of the Three Futile Battles of Britain.
   */
  drawGoddeuScene(ctx) {
    const t = this.scene.t,
      S = GODDEU
    if (t >= S.march && t < S.done + 40) {
      // the army of the trees: alders first, then birches, oaks and all the rest of the wood
      const u = t - S.march
      const floor = VIEW_H - 2 * TILE
      for (let i = 15; i >= 0; i--) {
        // the great Alder at the head of the line, then alders, birches, oaks, hollies and thorns
        const kind = i < 4 ? 0 : i < 8 ? 1 : i < 11 ? 2 : 3
        const x = -40 + u * 0.85 - i * 44 - (i % 3) * 8
        if (x < -60 || x > VIEW_W + 60) continue
        drawMarchingTree(
          ctx,
          x,
          floor - (i % 2) * 3,
          kind,
          this.frame + i * 7,
          i === 0 ? 1.35 : 1 + (i % 3) * 0.12,
          i === 0,
        )
      }
    }
    // Gwydion stands at the edge of the wood and strikes the trees with his staff as they pass
    if (t >= S.gwydion && t < S.done + 40) {
      const k = Math.min(1, (t - S.gwydion) / 50)
      const raise = Math.floor(t / 40) % 2 && t >= S.gwydion + 60 ? 1 : 0
      drawGwydion(ctx, 470, VIEW_H - 2 * TILE, k, this.frame, raise)
    }
    let dark = 0
    if (t >= S.done && t < S.end) dark = (t - S.done) / (S.end - S.done)
    else if (t >= S.end) dark = 1
    if (dark > 0) {
      ctx.fillStyle = `rgba(4,6,3,${dark})`
      ctx.fillRect(0, 0, VIEW_W, VIEW_H)
    }
    if (t >= S.end + 20) {
      ctx.globalAlpha = Math.min(1, (t - S.end - 20) / 60)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      ctx.font = 'italic 17px Almendra, serif'
      ctx.fillStyle = '#dce6d0'
      ctx.fillText('So Gwydion won the Battle of the Trees,', VIEW_W / 2, VIEW_H / 2 - 84)
      ctx.fillText('by guessing a name.', VIEW_W / 2, VIEW_H / 2 - 62)
      ctx.globalAlpha = Math.min(1, Math.max(0, (t - S.end - 120) / 60))
      ctx.font = 'italic 14px Almendra, serif'
      ctx.fillStyle = '#9aa892'
      ctx.fillText('The Triads count it among the Three Futile Battles of Britain:', VIEW_W / 2, VIEW_H / 2 - 28)
      ctx.fillText('it was fought over a bitch, a roebuck and a lapwing.', VIEW_W / 2, VIEW_H / 2 - 10)
      ctx.fillText('Amaethon had stolen the whelp and the roebuck out of Annwn.', VIEW_W / 2, VIEW_H / 2 + 8)
      ctx.globalAlpha = 1
    }
  },
}
