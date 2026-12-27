// The Tapestry Hall of Arachne: woven bands, spiders, shuttles and the spools of thread

import { pluck, skitter, snapThread, twang } from '../audio.js'
import { COLS, HERO_BOX, ROWS, TILE, VIEW_H, VIEW_W } from '../config.js'
import { BAND, SPIDER, drawArachneFigure, drawAthena, drawLoom, drawSpider, spiderReach } from '../render.js'
import { EMPTY } from '../tiles.js'
import { ARA, BOUNCE_V, SHUTTLE, overlap } from './constants.js'

export const tapestryMethods = {
  /** The woven band (not snapped) under feet at (x, y), if any. */
  bandUnder(x, y) {
    if (!this.bands.length || y % TILE !== 0) return null
    const r = y / TILE
    const [c0, c1] = this.span(x, HERO_BOX.w)
    for (let c = c0; c <= c1; c++) {
      const b = this.bandAt.get(`${c},${r}`)
      if (b && b.snapT === 0) return b
    }
    return null
  },

  /** Spring off a woven band; every bounce stretches it, and the third snaps it. */
  bounceOn(band, dir) {
    band.hits++
    if (band.hits >= BAND.snapAfter) {
      band.snapT = BAND.reweave
      snapThread()
      if (!this.snapHinted) {
        this.snapHinted = true
        this.say('The band snaps. Given time, the threads will weave themselves again.', 160)
      }
    } else {
      twang(band.hits)
      if (!this.bandHinted) {
        this.bandHinted = true
        this.say('The woven band throws Sally high. Each bounce stretches it. Hold DOWN to land and stay.', 200)
      }
    }
    this.startJump(dir, BOUNCE_V)
  },

  /** The Tapestry Hall: bands re-weaving, spiders dropping on their lines, shuttles flying. */
  updateHall() {
    for (const b of this.bands) {
      if (b.snapT > 0 && --b.snapT === 0) b.hits = 0
    }
    for (const sp of this.spiders) {
      const r = spiderReach(this.tick + sp.phase)
      sp.y = SPIDER.top + (sp.bottom - SPIDER.top) * r.k + (r.bob ?? 0)
      sp.phaseName = r.phase
      if ((this.tick + sp.phase) % SPIDER.cycle === SPIDER.rest) skitter()
    }
    for (const sh of this.shuttles) {
      sh.x += sh.dir * SHUTTLE.speed
      if (sh.x >= sh.maxX) {
        sh.x = sh.maxX
        sh.dir = -1
      }
      if (sh.x <= sh.minX) {
        sh.x = sh.minX
        sh.dir = 1
      }
    }
  },

  /**
   * Ovid, Metamorphoses VI: the tapestry is finished and flawless. Athena, in a rage, tears it and strikes
   * Arachne with her boxwood shuttle, three times. Then she sprinkles her with Hecate's herbs and Arachne
   * shrinks into a spider: "Live, then, but hang." She weaves still.
   */
  drawArachneScene(ctx) {
    const t = this.scene.t,
      f = this.frame,
      S = ARA
    if (this.loom && t >= S.light && t < S.end) {
      const lx = this.loom.c * TILE,
        base = (this.loom.r + 1) * TILE,
        w = 5 * TILE,
        top = base - 4 * TILE
      const torn = t >= S.tear
      // the finished tapestry, flawless; then Athena tears it from the loom
      drawLoom(ctx, this.loom.c, this.loom.r, f, torn ? 0 : this.spools.length, this.spools.length, false)
      if (torn) {
        ctx.save()
        ctx.beginPath()
        ctx.rect(lx + 8, top + 6, w - 16, 38)
        ctx.clip()
        drawLoom(ctx, this.loom.c, this.loom.r, f, this.spools.length, this.spools.length, false)
        ctx.restore()
        // the rent: a jagged dark tear down the cloth, its halves sagging
        const k = Math.min(1, (t - S.tear) / 30)
        ctx.fillStyle = '#0a0608'
        ctx.beginPath()
        ctx.moveTo(lx + w / 2 - 1, top + 6)
        for (let yy = 0; yy <= 38; yy += 4) ctx.lineTo(lx + w / 2 + (yy % 8 ? 3 : -3) * k, top + 6 + yy)
        for (let yy = 38; yy >= 0; yy -= 4) ctx.lineTo(lx + w / 2 + (yy % 8 ? 3 : -3) * k + 4 * k, top + 6 + yy)
        ctx.closePath()
        ctx.fill()
      }
      const ax = lx + w + 4 // Arachne, risen from her stool
      const shrink = t >= S.change ? Math.max(0, 1 - (t - S.change) / 40) : 1
      if (shrink > 0) drawArachneFigure(ctx, ax, base, t < S.athena ? f : 0, t < S.athena, shrink)
      if (t >= S.athena) {
        const appear = Math.min(1, (t - S.athena) / 50)
        let arm = 0
        for (const st of S.strikes)
          if (t >= st - 14 && t < st + 10) arm = t < st ? (t - st + 14) / 14 : 1 - (t - st) / 10
        if (t >= S.tear && t < S.tear + 30) arm = 0.6
        drawAthena(ctx, ax + 30, base, f, t >= S.done - 40 ? appear * Math.max(0, (S.done - t) / 40) : appear, arm)
        for (const st of S.strikes)
          if (t >= st && t < st + 6) {
            ctx.fillStyle = 'rgba(255,255,255,0.35)'
            ctx.fillRect(0, 0, VIEW_W, VIEW_H)
          }
      }
      if (t >= S.change && t < S.change + 12) {
        ctx.fillStyle = `rgba(160,220,140,${0.5 * (1 - (t - S.change) / 12)})`
        ctx.fillRect(0, 0, VIEW_W, VIEW_H)
      } // Hecate's herbs
      if (t >= S.spider) {
        // the spider climbs her own thread to the top of the loom, then starts to weave
        const climb = Math.min(1, (t - S.spider) / 70)
        const sx = ax + 3,
          sy = base - 6 - climb * (base - 6 - (top + 10))
        drawSpider(ctx, sx, top + 4, sy, f, climb < 1 ? 'climb' : 'hang')
        if (t >= S.web) {
          const k = Math.min(1, (t - S.web) / 150)
          ctx.strokeStyle = 'rgba(220,215,235,0.6)'
          ctx.lineWidth = 1
          const cx = lx + w - 4,
            cy = top + 12
          for (let i = 0; i < 8; i++) {
            const a = Math.PI / 2 + (i / 7) * Math.PI * 0.9
            ctx.beginPath()
            ctx.moveTo(cx, cy)
            ctx.lineTo(cx + Math.cos(a) * 18 * k, cy + Math.sin(a) * 18 * k)
            ctx.stroke()
          }
          for (let ring = 1; ring <= Math.floor(k * 5); ring++) {
            ctx.beginPath()
            ctx.arc(cx, cy, ring * 3.5, Math.PI / 2, Math.PI * 1.4)
            ctx.stroke()
          }
        }
      }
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
      ctx.fillText(
        '\u201cLive, then, but hang,\u201d said Athena. And Arachne weaves still.',
        VIEW_W / 2,
        VIEW_H / 2 - 10,
      )
      ctx.globalAlpha = 1
    }
  },

  initHall(ents, of, lvl) {
    // the Tapestry Hall: woven bands, spiders, shuttles, spools of Tyrian thread and Arachne's loom
    this.bands = []
    this.bandAt = new Map()
    for (let r = 0; r < ROWS; r++) {
      let c = 0
      while (c < COLS) {
        if (this.tiles[r][c] !== 'W') {
          c++
          continue
        }
        const b = { r, c0: c, c1: c, hits: 0, snapT: 0 }
        while (c < COLS && this.tiles[r][c] === 'W') {
          b.c1 = c
          this.bandAt.set(`${c},${r}`, b)
          c++
        }
        this.bands.push(b)
      }
    }
    this.tilesNoBands = /[WUVAFNkxyujzncht2-]/.test(this.tiles.join(''))
      ? this.tiles.map((row) => row.replace(/[WUVAFNkxyujzncht2-]/g, EMPTY))
      : this.tiles
  },

  initLoom(ents, of, lvl) {
    this.spiders = of('spider').map((e) => ({
      x: e.c * TILE + 8,
      bottom: (e.r + 1) * TILE - 6,
      phase: (e.variant ?? 0) * 60,
      y: SPIDER.top,
      phaseName: 'rest',
    }))
    this.shuttles = of('shuttle').map((e) => {
      const len = (4 + 2 * (e.variant ?? 0)) * TILE
      const minX = e.c * TILE + 8
      return { x: minX, y: (e.r + 1) * TILE - 7, minX, maxX: minX + len - TILE, dir: 1 }
    })
    this.spools = of('spool').map((e) => ({ c: e.c, r: e.r, got: false }))
    this.spoolCarried = 0
    this.spoolLaid = 0
    this.loom = ents.find((e) => e.type === 'loom') ?? null
  },

  pickupsHall(h, box) {
    // the Tapestry Hall: spools of Tyrian thread, carried to Arachne's loom
    for (const sp of this.spools) {
      if (
        sp.got ||
        !overlap(box, { l: sp.c * TILE + 2, r: sp.c * TILE + 14, t: sp.r * TILE + 2, b: (sp.r + 1) * TILE })
      )
        continue
      sp.got = true
      this.spoolCarried++
      pluck(330 + 55 * this.spoolCarried, 0.12)
      const left = this.spools.filter((x) => !x.got).length
      this.say(
        left
          ? `A spool of thread dyed Tyrian purple. ${left} more.`
          : 'The last spool. Take them to Arachne\u2019s loom.',
        140,
      )
    }
    if (this.loom && this.spoolCarried > 0) {
      const lb = {
        l: this.loom.c * TILE,
        r: (this.loom.c + 5) * TILE,
        t: (this.loom.r - 3) * TILE,
        b: (this.loom.r + 1) * TILE,
      }
      if (overlap(box, lb)) {
        this.spoolLaid += this.spoolCarried
        this.spoolCarried = 0
        const left = this.spools.length - this.spoolLaid
        if (left <= 0) {
          this.status = 'cutscene'
          this.scene = { t: 0, kind: 'arachne' }
          this.say('Arachne takes the last of the thread without looking up. Her shuttle flies.', 160)
          return true
        }
        this.say(`Arachne weaves the purple into her cloth. ${left} more.`, 140)
      }
    }
    return false
  },

  dangerHall(h, inner) {
    for (const sp of this.spiders) {
      if (sp.phaseName === 'rest') continue // up in the roof beams, waiting
      if (overlap(inner, { l: sp.x - 5, r: sp.x + 5, t: sp.y - 4, b: sp.y + 7 })) {
        this.die()
        this.say('The spider drops onto her.', 120)
        return true
      }
    }
    for (const sh of this.shuttles) {
      if (
        overlap(inner, {
          l: sh.x - SHUTTLE.w / 2,
          r: sh.x + SHUTTLE.w / 2,
          t: sh.y - SHUTTLE.h / 2,
          b: sh.y + SHUTTLE.h / 2,
        })
      ) {
        this.die()
        this.say('The boxwood shuttle strikes her down.', 120)
        return true
      }
    }
    return false
  },
}
