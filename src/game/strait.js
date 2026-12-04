// The Meadow of Anthemoessa and the Strait of Scylla and Charybdis: the Sirens, Scylla, Charybdis and the ship

import { gurgle, roar, sirenPhrase, yelp } from '../audio.js'
import { COLS, ROWS, TILE, VIEW_H, VIEW_W } from '../config.js'
import {
  SCYLLA,
  SEA,
  SEA_DRAIN,
  SEA_SURGE,
  SONG_RANGE,
  drawSea,
  drawShipDeck,
  headPos,
  headReach,
  scyllaAnchor,
  seaLevel,
} from '../render.js'
import { EMPTY } from '../tiles.js'
import { DROWN, ODY, WAX_TIME, overlap } from './constants.js'

export const straitMethods = {
  /** The ship's deck rides the sea; with no Charybdis it simply stays where it was placed. */
  shipDeck() {
    return this.seaY === null ? this.ship.home : Math.round((this.seaY - 8) * 4) / 4
  },

  /** Is x over open sea? */
  overSea(x) {
    const c = Math.floor(x / TILE)
    return this.seaCols.some(([a, b]) => c >= a && c <= b)
  },

  /** Can this Siren's song reach Sally: near enough, and no solid rock between? */
  hears(sn) {
    const h = this.hero
    const hx = h.x,
      hy = h.y - 22
    const dx = hx - sn.x,
      dy = hy - sn.y,
      d = Math.hypot(dx, dy)
    if (d > SONG_RANGE) return false
    const steps = Math.ceil(d / 4)
    for (let i = 1; i < steps; i++) {
      const x = sn.x + (dx * i) / steps,
        y = sn.y + (dy * i) / steps
      if (this.isSolid(Math.floor(x / TILE), Math.floor(y / TILE))) return false
    }
    return true
  },

  /** Which way the nearest Siren is calling: -1 or 1. */
  songDir() {
    const h = this.hero
    let best = null
    for (const sn of this.sirens) if (!best || Math.abs(sn.x - h.x) < Math.abs(best.x - h.x)) best = sn
    return best ? Math.sign(best.x - h.x) || 0 : 0
  },

  updateStrait() {
    if (this.charybdis) {
      this.seaY = seaLevel(this.tick)
      const t = this.tick % SEA.cycle
      if (t === SEA_DRAIN) {
        gurgle()
        if (!this.drainHinted) {
          this.drainHinted = true
          this.say('Charybdis drinks the sea down. The wreckage below is bare, for a while.', 170)
        }
      }
      if (t === SEA_SURGE) {
        roar()
        if (!this.surgeHinted) {
          this.surgeHinted = true
          this.say('She throws the sea back up. The ship rises with it.', 150)
        }
      }
    }
    if (this.ship) {
      this.ship.px = this.ship.x
      this.ship.py = this.ship.y
      this.ship.y = this.shipDeck()
    }
    if (this.waxT > 0) this.waxT--
    const was = this.songOn
    // the song takes hold at once, and lets go only after Sally has been out of its hearing for half a second
    const heard = this.waxT === 0 && this.sirens.some((sn) => this.hears(sn))
    if (heard) this.songHold = 10
    else if (this.songHold > 0) this.songHold--
    this.songOn = this.waxT === 0 && (heard || this.songHold > 0)
    if (this.songOn && !was && !this.songHinted) {
      this.songHinted = true
      this.say('The Sirens\u2019 song pulls at Sally. Walk away from it, or it will carry her to them.', 180)
    }
    if (this.sirens.length && --this.songT <= 0) {
      this.songT = 150
      if (this.songOn) sirenPhrase(0.16)
      else if (this.waxT === 0) sirenPhrase(0.03)
    }
    if (this.cave) {
      for (const hd of this.heads) {
        const t = this.tick + hd.phase
        const r = headReach(t)
        hd.pos = headPos(hd.anchor, hd.target, r.k)
        hd.bite = r.bite
        hd.gape = r.gape
        if (t % SCYLLA.cycle === SCYLLA.rest) yelp()
      }
    }
  },

  /** Darkness; then the black ship rows past the Sirens, Odysseus bound to the mast, the crew deaf to the song. */
  drawOdysseusScene(ctx) {
    const t = this.scene.t,
      f = this.frame,
      S = ODY
    if (t >= S.light && t < S.sail + 40) {
      // the ship that Sally readied: the crew at the oars, Odysseus at the mast, rowing away past the isle
      const deck = this.ship ? this.ship.y : SEA.mid - 8,
        w = this.ship ? this.ship.w : 128
      const x0 = this.ship ? this.ship.x : -w - 20
      const x = x0 + Math.max(0, t - S.lit) * ((VIEW_W - x0 + 40) / (S.sail - S.lit))
      drawShipDeck(ctx, x, deck, w, f, 4, 4)
      const stroke = t > S.lit ? Math.sin(f / 9) : 0
      for (let k = 0; k < 6; k++) {
        const ox = x + 12 + k * 18
        if (Math.abs(ox - (x + w / 2)) < 8) continue
        ctx.fillStyle = '#1e1816'
        ctx.fillRect(ox - 2, deck - 9 + Math.round(stroke), 5, 7)
        ctx.fillStyle = '#c8a888'
        ctx.fillRect(ox - 1, deck - 13 + Math.round(stroke), 3, 4)
        ctx.fillStyle = '#e8c050'
        ctx.fillRect(ox + 1, deck - 12 + Math.round(stroke), 1, 1)
        ctx.strokeStyle = '#4a3624'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(ox, deck + 5)
        ctx.lineTo(ox - 8 - stroke * 5, deck + 18)
        ctx.stroke()
      }
      const mx = x + w / 2,
        strain = Math.sin(f / 7) * 1.5
      ctx.fillStyle = '#5a2a20'
      ctx.fillRect(mx - 3 - strain, deck - 22, 7, 14)
      ctx.fillStyle = '#c8a888'
      ctx.fillRect(mx - 2 - strain * 1.5, deck - 28, 5, 6)
      ctx.fillStyle = '#2a1e18'
      ctx.fillRect(mx - 2 - strain * 1.5, deck - 29, 5, 2)
      ctx.fillRect(mx - 2 - strain * 1.5, deck - 24, 2, 3)
      ctx.fillStyle = '#3a2a1a'
      ctx.fillRect(mx - 3, deck - 8, 2, 8)
      ctx.fillRect(mx + 1, deck - 8, 2, 8)
      ctx.fillStyle = '#a07a44'
      for (const yy of [deck - 20, deck - 15, deck - 6]) ctx.fillRect(mx - 4, yy, 9, 2)
      if (this.charybdis) drawSea(ctx, SEA.mid, f, this.seaCols)
    }
    let dark = 0
    if (t >= S.gone && t < S.dark) dark = (t - S.gone) / (S.dark - S.gone)
    else if (t >= S.dark && t < S.light) dark = 1
    else if (t >= S.light && t < S.lit) dark = 1 - (t - S.light) / (S.lit - S.light)
    else if (t >= S.sail && t < S.end) dark = (t - S.sail) / (S.end - S.sail)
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
      ctx.fillText('Bound to the mast, Odysseus heard the Sirens sing, and lived.', VIEW_W / 2, VIEW_H / 2 - 10)
      ctx.globalAlpha = 1
    }
  },

  initStrait(ents, of, lvl) {
    // the Strait of Anthemoessa: the Sirens' song, Scylla's heads, Charybdis's sea, the ship, rope and wax
    this.sirens = of('siren').map((e) => ({
      c: e.c,
      r: e.r,
      dir: (e.dir ?? 1) < 0 ? -1 : 1,
      x: e.c * TILE + TILE,
      y: e.r * TILE - 6,
    }))
    this.cave = ents.find((e) => e.type === 'scylla') ?? null
    this.heads = this.cave
      ? of('head').map((e, i, all) => {
          // the six necks fan out from across the mouth of the cave
          const a = scyllaAnchor(this.cave)
          const anchor = { x: a.x + (i - (all.length - 1) / 2) * 4, y: a.y + 8 + (i % 2) * 4 }
          return {
            target: { x: e.c * TILE + 8, y: e.r * TILE + 8 },
            phase: (e.variant ?? 0) * 55,
            pos: null,
            bite: false,
            gape: 0,
            anchor,
          }
        })
      : []
    this.charybdis = ents.find((e) => e.type === 'charybdis') ?? null
    this.seaCols = []
    if (this.charybdis) {
      let a = null
      for (let c = 0; c <= COLS; c++) {
        const open = c < COLS && this.tiles[ROWS - 1][c] === EMPTY
        if (open && a === null) a = c
        if (!open && a !== null) {
          this.seaCols.push([a, c - 1])
          a = null
        }
      }
    }
    this.seaY = this.charybdis ? seaLevel(0) : null
    const shipE = ents.find((e) => e.type === 'ship')
    this.ship = shipE
      ? {
          x: shipE.c * TILE,
          w: 8 * TILE,
          y: (shipE.r + 1) * TILE,
          px: shipE.c * TILE,
          py: (shipE.r + 1) * TILE,
          home: (shipE.r + 1) * TILE,
        }
      : null
    if (this.ship) {
      this.ship.y = this.ship.py = this.shipDeck()
      this.movers.push(this.ship)
    }
    // what the ship needs: coils of rope for the mast, or the oars the grey water took
    this.ropes = [...of('rope'), ...of('oar')].map((e) => ({ c: e.c, r: e.r, kind: e.type, got: false }))
    this.cargo = this.ropes.length && this.ropes.every((x) => x.kind === 'oar') ? 'oar' : 'rope'
    this.ropeCarried = 0
    this.ropeTied = 0
    this.waxes = of('wax').map((e) => ({ c: e.c, r: e.r, got: false }))
    this.waxT = 0
    this.songOn = false
    this.songHold = 0
    this.songT = 30
  },

  pickupsStrait(h, box) {
    // the strait: rope, wax, and the mast
    for (const rp of this.ropes) {
      if (
        rp.got ||
        !overlap(box, { l: rp.c * TILE + 2, r: rp.c * TILE + 14, t: rp.r * TILE + 6, b: (rp.r + 1) * TILE })
      )
        continue
      rp.got = true
      this.ropeCarried++
      const left = this.ropes.filter((x) => !x.got).length
      if (this.cargo === 'oar')
        this.say(left ? `An oar from Odysseus\u2019s ship. ${left} more.` : 'The last oar. Now, back to the ship.', 140)
      else this.say(left ? `A coil of rope. ${left} more.` : 'The last coil of rope. Now, to the mast.', 140)
    }
    for (const wx of this.waxes) {
      if (
        wx.got ||
        !overlap(box, { l: wx.c * TILE + 2, r: wx.c * TILE + 14, t: wx.r * TILE + 6, b: (wx.r + 1) * TILE })
      )
        continue
      wx.got = true
      this.waxT = WAX_TIME
      this.say('Soft beeswax, warmed in the sun. Sally stops her ears.', 140)
    }
    const atMast = this.cargo === 'oar' || Math.abs(h.x - (this.ship?.x + this.ship?.w / 2)) < 12
    if (this.ship && this.ropeCarried > 0 && h.mover === this.ship && atMast) {
      this.ropeTied += this.ropeCarried
      this.ropeCarried = 0
      const left = this.ropes.length - this.ropeTied
      if (left <= 0) {
        if (this.source.cutscene === 'odysseus') {
          this.status = 'cutscene'
          this.scene = { t: 0, kind: 'odysseus' }
          this.songOn = false
          this.say('The ropes are made fast to the mast. Sally slips away over the side.', 140)
        } else {
          this.status = 'won'
          this.say(
            this.cargo === 'oar'
              ? 'The oars are aboard. Row hard, as Circe said, and keep close under Scylla\u2019s rock.'
              : 'The ropes are made fast.',
            240,
          )
        }
        return true
      }
      this.say(
        this.cargo === 'oar'
          ? `Sally lays the oar along the benches. ${left} more.`
          : `Sally makes the rope fast to the mast. ${left} more.`,
        140,
      )
    }
    return false
  },

  dangerStrait(h, inner) {
    for (const sn of this.sirens) {
      if (overlap(inner, { l: sn.x - 6, r: sn.x + 6, t: sn.y - 14, b: sn.y + 22 })) {
        this.die()
        this.say('Sally sits down among the bones to listen, and never rises.', 160)
        return true
      }
    }
    if (this.charybdis && this.overSea(h.x) && h.y > this.seaY + DROWN && h.mover !== this.ship) {
      this.die()
      this.say('Charybdis takes Sally down into the dark water.', 140)
      return true
    }
    for (const hd of this.heads) {
      if (hd.bite && overlap(inner, { l: hd.pos.x - 7, r: hd.pos.x + 7, t: hd.pos.y - 6, b: hd.pos.y + 6 })) {
        this.die()
        this.say('Scylla takes her, as she took six of Odysseus\u2019s men.', 140)
        return true
      }
    }
    return false
  },
}
