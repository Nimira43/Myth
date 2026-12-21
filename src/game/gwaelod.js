// Cantre'r Gwaelod: the tide climbing Gwyddno's sea-wall on the night of the storm, the waves that sweep its surface,
// the masonry that falls away under Sally, the bronze levers that let the sea out again for a while, and the three
// iron sluice wheels. Shutting them buys the people time to flee; it does not save the land

import { anvilRing, chime, gong, iceCrack, waves } from '../audio.js'
import { HERO_BOX, TILE, VIEW_H, VIEW_W } from '../config.js'
import { drawBellTower, drawCarvedName, drawFleeing, drawTide } from '../render.js'
import { DROWNING, LEVER, TIDE, WAVE, WHEEL, overlap } from './constants.js'

export const gwaelodMethods = {
  initGwaelod(ents, of, lvl) {
    this.flood = lvl.setting === 'gwaelod'
    this.gwHints = {}
    this.tideY = TIDE.start
    this.drain = 0
    this.crestX = null
    this.waveWarn = 0
    this.sluices = of('sluicewheel').map((e) => ({ x: e.c * TILE + TILE, y: e.r * TILE, turn: 0, shut: false }))
    this.levers = of('bronzelever').map((e) => ({ x: e.c * TILE + 8, base: (e.r + 1) * TILE, pulled: 0, used: false }))
    const bt = ents.find((e) => e.type === 'belltower')
    this.bellTower = bt ? { x: bt.c * TILE + TILE, base: (bt.r + 1) * TILE } : null
  },

  gwHint(key, text, frames = 190) {
    if (this.gwHints[key]) return
    this.gwHints[key] = true
    this.say(text, frames)
  },

  updateGwaelod() {
    if (!this.flood) return
    const h = this.hero
    // the tide: always rising, a little slower for each sluice shut; a lever's drain lets it fall back for a while
    const shut = this.sluices.filter((w) => w.shut).length
    if (this.drain > 0) {
      const d = LEVER.drain / LEVER.time
      this.tideY = Math.min(TIDE.start, this.tideY + d)
      this.drain -= d
    } else this.tideY -= TIDE.rate * (1 + this.tick / TIDE.build) * (1 - TIDE.slow * shut)
    if (this.tick === 60) this.gwHint('tide', 'The tide is coming in over the wall, and it will not stop.', 200)
    // a wave builds at the seaward end and runs the length of the wall at the waterline
    const ph = this.tick < WAVE.first ? -1 : (this.tick - WAVE.first) % WAVE.period
    this.waveWarn = ph >= 0 && ph < WAVE.warn ? ph / WAVE.warn : 0
    const cx = -40 + (ph - WAVE.warn) * WAVE.speed
    this.crestX = ph >= WAVE.warn && cx < VIEW_W + 40 ? cx : null
    if (ph === 0 && Math.abs(h.y - this.tideY) < 80) waves(2)
    // the sluice wheels: haul on one (Up) to shut its gate
    const box = { l: h.x - HERO_BOX.w / 2, r: h.x + HERO_BOX.w / 2, t: h.y - HERO_BOX.h, b: h.y }
    for (const w of this.sluices) {
      if (w.shut) continue
      if (
        this.pressed('up') &&
        h.state === 'ground' &&
        overlap(box, { l: w.x - 14, r: w.x + 14, t: w.y - 14, b: w.y + 18 })
      ) {
        w.turn = Math.min(1, w.turn + 1 / WHEEL.turn)
        if (Math.floor(w.turn * WHEEL.turn) % 20 === 0) anvilRing(0.03)
        this.gwHint('wheel', 'She hauls on the iron wheel, and the sluice gate grinds down.', 160)
        if (w.turn >= 1) {
          w.shut = true
          anvilRing(0.1)
          const left = this.sluices.filter((x) => !x.shut).length
          if (left > 0)
            this.say(
              `The sluice is shut. The tide comes on more slowly. ${left === 1 ? 'One more.' : 'Two more.'}`,
              180,
            )
          else {
            // the last gate goes home with a boom that carries over the whole bay
            gong()
            this.status = 'cutscene'
            this.scene = { t: 0, kind: 'drowning', tide0: this.tideY }
            this.say('The third sluice is shut, and the sea stands still against the wall.', 150)
          }
        }
      }
    }
    // the bronze levers open drains under the wall
    for (const lv of this.levers) {
      if (lv.used) lv.pulled = Math.min(1, lv.pulled + 0.08)
      else if (
        this.pressed('up') &&
        h.state === 'ground' &&
        overlap(box, { l: lv.x - 6, r: lv.x + 6, t: lv.base - 24, b: lv.base })
      ) {
        lv.used = true
        this.drain += LEVER.drain
        anvilRing(0.06)
        this.say('A bronze lever opens a drain under the wall, and the sea falls back, for a while.', 190)
      }
    }
  },

  dangerGwaelod(h) {
    if (!this.flood) return false
    if (this.tideY < h.y - TIDE.chest) {
      this.die()
      this.say('The sea comes in over her.', 140)
      return true
    }
    if (this.crestX !== null && Math.abs(h.x - this.crestX) < WAVE.w / 2 && h.y > this.tideY - WAVE.h) {
      this.die()
      this.say('A wave sweeps her off the wall.', 140)
      return true
    }
    return false
  },

  /** The bell tower, and in the ending the people fleeing inland; the tide itself is drawn over everything. */
  drawGwaelodBack(ctx) {
    const t = this.scene?.kind === 'drowning' ? this.scene.t : -1
    const S = DROWNING
    if (t >= S.flee && t < S.under) drawFleeing(ctx, 6, 186, (t - S.flee) / 340, this.frame)
    if (this.bellTower) drawBellTower(ctx, this.bellTower.x, this.bellTower.base, t >= S.storm ? 1 : 0.15, this.frame)
  },

  drawGwaelodFront(ctx) {
    const t = this.scene?.kind === 'drowning' ? this.scene.t : -1
    drawTide(ctx, this.tideY, this.frame, t >= 0 ? null : this.crestX, t >= 0 ? 0 : this.waveWarn)
    const S = DROWNING
    if (t >= S.write && this.bellTower)
      drawCarvedName(
        ctx,
        this.bellTower.x,
        this.bellTower.base + 8,
        'MAES GWYDDNO',
        Math.min(1, (t - S.write) / 120) * 0.9,
      )
  },

  updateDrowningScene(sc) {
    const S = DROWNING
    if (sc.t === S.flee)
      this.say('The sea holds back a while, and Gwyddno and his people flee by torchlight to the hills.', 300)
    if (sc.t === S.flee + 200) this.say('Sally watches the last torches climb into the hills.', 160)
    if (sc.t >= S.storm && sc.t <= S.under) {
      // then the storm drives the sea in over the wall, and it does not stop
      const u = (sc.t - S.storm) / (S.under - S.storm)
      this.tideY = sc.tide0 + (-30 - sc.tide0) * u * u
    }
    if (sc.t === S.storm) {
      iceCrack()
      waves(4)
      this.say('Then the storm comes in over the wall, and no sluice can hold it.', 220)
    }
    for (const at of [S.bells, S.bells + 100, S.bells + 200, S.bells + 300]) if (sc.t === at) gong()
    if (sc.t === S.bells + 20)
      this.say('“Seithennin, stand forth and look: the sea has covered the Plain of Gwyddno.”', 280)
    if (sc.t === S.write) chime(0)
    if (sc.t >= S.text + S.read) this.status = 'won'
  },

  /**
   * The land drowned. The oldest poem, in the Black Book of Carmarthen, blames a maiden, Mererid, who let a well
   * overflow; later tellers blame Seithennin, the keeper of the sluices, drunk at the king's feast. Either way the sea
   * took sixteen cities and never gave them back, and the bells still ring under the bay.
   */
  drawDrowningScene(ctx) {
    const t = this.scene.t,
      S = DROWNING
    let dark = 0
    if (t >= S.done && t < S.end) dark = (t - S.done) / (S.end - S.done)
    else if (t >= S.end) dark = 1
    if (t >= S.storm && t < S.storm + 200 && (t - S.storm) % 70 < 4) {
      ctx.fillStyle = 'rgba(220,230,255,0.3)'
      ctx.fillRect(0, 0, VIEW_W, VIEW_H)
    }
    if (dark > 0) {
      ctx.fillStyle = `rgba(2,6,10,${dark})`
      ctx.fillRect(0, 0, VIEW_W, VIEW_H)
    }
    if (t >= S.end + 20) {
      ctx.globalAlpha = Math.min(1, (t - S.end - 20) / 60)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      ctx.font = 'italic 17px Almendra, serif'
      ctx.fillStyle = '#d8e0e6'
      ctx.fillText('The sea covered the Plain of Gwyddno,', VIEW_W / 2, VIEW_H / 2 - 84)
      ctx.fillText('and it has never given it back.', VIEW_W / 2, VIEW_H / 2 - 62)
      ctx.globalAlpha = Math.min(1, Math.max(0, (t - S.end - 120) / 60))
      ctx.font = 'italic 14px Almendra, serif'
      ctx.fillStyle = '#9aa6b0'
      ctx.fillText(
        'The oldest poem blames a maiden who let a well overflow; later tellers',
        VIEW_W / 2,
        VIEW_H / 2 - 28,
      )
      ctx.fillText('blame Seithennin, drunk at the feast. On quiet days, they say,', VIEW_W / 2, VIEW_H / 2 - 10)
      ctx.fillText('the bells still ring under the water off Aberdyfi.', VIEW_W / 2, VIEW_H / 2 + 8)
      ctx.globalAlpha = 1
    }
  },
}
