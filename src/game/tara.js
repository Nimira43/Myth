// The Hill of Tara: the pressure plates and their moonbeam bridges, the earthen banks that fall in after two crossings,
// the druid wraiths, the Spear of Lugh and the Sword of Nuada, and the Lia Fáil that roars when they are set before it

import { bankFall, beamLight, chime, roar, rumble, treasureTake } from '../audio.js'
import { HERO_BOX, TILE, VIEW_H, VIEW_W } from '../config.js'
import { drawLiaFail, drawRoarRings, drawSidheGlow, drawSpear, drawSword } from '../render.js'
import { BEAM, ROAR, WRAITH, overlap } from './constants.js'

export const taraMethods = {
  initTara(ents, of, lvl) {
    this.beamT = [0, 0]
    this.plates = of('plate').map((e) => ({ c: e.c, r: e.r, group: e.dir === -1 ? 2 : 1, on: false }))
    // runs of earthen bank, and of each moonbeam, row by row
    this.bankRuns = []
    this.bankAt = new Map()
    this.beamRuns = []
    for (let r = 0; r < this.tiles.length; r++) {
      const row = this.tiles[r]
      let c = 0
      while (c < row.length) {
        const ch = row[c]
        if (ch === 'k' || ch === 'x' || ch === 'y') {
          let c1 = c
          while (c1 + 1 < row.length && row[c1 + 1] === ch) c1++
          if (ch === 'k') {
            const run = { r, c0: c, c1, count: 0, collapsed: false }
            this.bankRuns.push(run)
            for (let k = c; k <= c1; k++) this.bankAt.set(r * 64 + k, run)
          } else this.beamRuns.push({ r, c0: c, c1, group: ch === 'x' ? 1 : 2 })
          c = c1 + 1
        } else c++
      }
    }
    this.lastSurface = null
    this.wraiths = of('wraith').map((e, i) => ({
      x: e.c * TILE + 8,
      y0: (e.r + 1) * TILE,
      span: (e.range || 8) * TILE,
      offset: e.offset ?? i * 1.7,
      y: (e.r + 1) * TILE,
    }))
    this.treasures = ents
      .filter((e) => e.type === 'spear' || e.type === 'sword')
      .map((e) => ({ kind: e.type, c: e.c, r: e.r, got: false, laid: false }))
    this.treasuresCarried = []
    const lf = ents.find((e) => e.type === 'liafail')
    this.liaFail = lf ? { x: lf.c * TILE + 8, base: (lf.r + 1) * TILE } : null
    this.taHints = {}
  },

  taHint(key, text, frames = 170) {
    if (this.taHints[key]) return
    this.taHints[key] = true
    this.say(text, frames)
  },

  /** Where a beam's standing stone stands: on top of the ground beside the beam's end, up to four tiles above it. */
  beamStoneBase(c, r) {
    for (let k = 0; k <= 4; k++)
      if (this.isStandable(c, r - k) && !this.isStandable(c, r - k - 1) && !this.isSolid(c, r - k - 1))
        return (r - k) * TILE
    return r * TILE
  },

  /** The bank run (if any) under Sally's feet. */
  bankUnder(h) {
    if (h.y % TILE !== 0) return null
    const r = h.y / TILE
    for (const c of [Math.floor((h.x - 4) / TILE), Math.floor((h.x + 3) / TILE)]) {
      const run = this.bankAt.get(r * 64 + c)
      if (run && !run.collapsed) return run
    }
    return null
  },

  updateTara() {
    if (!this.plates.length && !this.bankRuns.length && !this.wraiths.length && !this.liaFail) return
    const h = this.hero
    const box = { l: h.x - HERO_BOX.w / 2, r: h.x + HERO_BOX.w / 2, t: h.y - HERO_BOX.h, b: h.y }
    // the plates: while she stands on one its moonbeam is full; it holds for a while after she steps off
    for (let g = 0; g < 2; g++) if (this.beamT[g] > 0) this.beamT[g]--
    for (const p of this.plates) {
      p.on =
        h.state === 'ground' &&
        overlap(box, { l: p.c * TILE + 2, r: p.c * TILE + 14, t: (p.r + 1) * TILE - 4, b: (p.r + 1) * TILE + 1 })
      if (p.on) {
        if (this.beamT[p.group - 1] === 0) {
          beamLight(p.group)
          this.taHint(
            'plate',
            'The standing stones line up, and the moonlight lies across the ditch like a bridge.',
            190,
          )
        }
        this.beamT[p.group - 1] = BEAM.time
      }
    }
    // the banks: each time she leaves one for somewhere else, it weakens; the second time, it falls in behind her
    if (h.state === 'ground') {
      const here = this.bankUnder(h) || 'ground'
      if (here !== this.lastSurface) {
        const was = this.lastSurface
        if (was && was !== 'ground' && !was.collapsed) {
          was.count++
          if (was.count === 1)
            this.taHint('bank', 'The bank cracks behind her. It will not bear her many more times.', 170)
          if (was.count >= 2) {
            was.collapsed = true
            bankFall()
            this.say('The old bank gives way and falls into the stakes of its ditch.', 150)
          }
        }
        this.lastSurface = here
      }
    }
    for (const w of this.wraiths) w.y = w.y0 + w.span * (0.5 - 0.5 * Math.cos(this.tick * WRAITH.speed + w.offset))
  },

  pickupsTara(h, box) {
    for (const t of this.treasures) {
      if (t.got || !overlap(box, { l: t.c * TILE + 2, r: t.c * TILE + 14, t: t.r * TILE - 4, b: (t.r + 1) * TILE }))
        continue
      t.got = true
      this.treasuresCarried.push(t)
      treasureTake(t.kind)
      this.say(
        t.kind === 'spear'
          ? 'The Spear of Lugh, from the city of Gorias. Its head burns like a coal.'
          : 'The Sword of Nuada, from the city of Findias. None escaped it once it was drawn.',
        170,
      )
    }
    const L = this.liaFail
    if (L && this.treasuresCarried.length && overlap(box, { l: L.x - 14, r: L.x + 14, t: L.base - 46, b: L.base })) {
      for (const t of this.treasuresCarried) t.laid = true
      this.treasuresCarried = []
      chime(0)
      if (this.treasures.every((t) => t.laid)) {
        this.status = 'cutscene'
        this.scene = { t: 0, kind: 'roar' }
        this.say('Both treasures lie before the Stone of Destiny.', 150)
        return true
      }
      this.say('Sally lays it before the Lia Fáil. The stone is silent. It waits for the other.', 160)
    }
    return false
  },

  dangerTara(h, inner) {
    for (const w of this.wraiths) {
      if (overlap(inner, { l: w.x - WRAITH.w / 2, r: w.x + WRAITH.w / 2, t: w.y - WRAITH.h, b: w.y })) {
        this.die()
        this.say('The cold of the wraith goes through her.', 140)
        return true
      }
    }
    return false
  },

  updateRoarScene(sc) {
    const S = ROAR
    if (sc.t === S.roar) {
      roar()
      rumble()
    }
    if (sc.t === S.roar + 40) roar()
    if (sc.t === S.roar + 10) this.say('The Stone of Fál roars, and all Ireland hears it.', 200)
    if (sc.t === S.hills) chime(1)
    if (sc.t === S.write) chime(0)
    if (sc.t >= S.text + 300) this.status = 'won'
  },

  /**
   * The Lia Fáil, one of the Four Treasures the Tuatha Dé Danann brought from Falias, roared beneath the rightful king of Ireland.
   * Here, with the Spear from Gorias and the Sword from Findias set before it, it roars; the fourth treasure, the Dagda's Cauldron
   * from Murias, waits under the hollow hills.
   */
  drawRoarScene(ctx) {
    const t = this.scene.t,
      f = this.frame,
      S = ROAR,
      L = this.liaFail
    if (L) {
      if (t >= S.roar && t < S.hills + 60) drawRoarRings(ctx, L.x, L.base - 20, t - S.roar, f)
      if (t >= S.hills)
        drawSidheGlow(
          ctx,
          330,
          256,
          Math.min(1, (t - S.hills) / 80) * (t >= S.done ? Math.max(0, 1 - (t - S.done) / 60) : 1),
          f,
        )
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
      ctx.fillText('The Stone of Fál roared, and all Ireland heard it.', VIEW_W / 2, VIEW_H / 2 - 22)
      ctx.fillText('Beneath the hollow hills, the Dagda’s Cauldron waited.', VIEW_W / 2, VIEW_H / 2 + 2)
      ctx.globalAlpha = 1
    }
  },

  /** The stone and the treasures laid before it, drawn in the world. */
  drawLiaFailNow(ctx) {
    const L = this.liaFail
    if (!L) return
    const t = this.scene?.kind === 'roar' ? this.scene.t : -1
    const S = ROAR
    const rk = t >= S.roar ? Math.max(0, 1 - (t - S.roar) / 200) * 1 + (t >= S.roar ? 0.25 : 0) : 0
    drawLiaFail(ctx, L.x, L.base, this.frame, Math.min(1, rk), t >= S.write ? Math.min(1, (t - S.write) / 150) : 0)
    const laid = this.treasures.filter((x) => x.laid)
    const lift = t >= S.set ? Math.min(1, (t - S.set) / 60) * 6 : 0
    for (const tr of laid) {
      if (tr.kind === 'spear') drawSpear(ctx, L.x - 14, L.base - 6 - lift, this.frame, -0.25)
      else drawSword(ctx, L.x + 14, L.base - 8 - lift, this.frame, 0.25)
    }
  },
}
