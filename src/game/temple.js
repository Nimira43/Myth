// The Hall of Two Truths: the great scale, Ammit, the scribes and the heart scarabs

import { creak, devour, inkZap, pluck } from '../audio.js'
import { COLS, ROWS, TILE, VIEW_H, VIEW_W } from '../config.js'
import { SCALE, drawCartouche, drawThoth, scaleGeometry, scaleParts } from '../render.js'
import { AMMIT, SCRIBE, WGH, overlap } from './constants.js'

export const templeMethods = {
  /** Hang the pans and cradles where the beam's tilt puts them. */
  placeScale(first = false) {
    const S = this.scale
    const P = scaleParts(S.G, S.tilt)
    for (const k of ['left', 'right', 'cradleL', 'cradleR']) {
      const m = S[k]
      m.px = first ? P[k].x : m.x
      m.py = first ? P[k].y : m.y
      m.x = P[k].x
      m.y = P[k].y
    }
  },

  /** The great scale: Sally's weight on a pan pulls the beam down on that side; off it, the beam swings back, past level and back again. */
  updateScale() {
    const S = this.scale
    if (!S) return
    const h = this.hero
    const on = h.state === 'ground' ? h.mover : null
    const target = on === S.left ? 1 : on === S.right ? -1 : 0
    S.vel += SCALE.K * (target - S.tilt) - SCALE.D * S.vel
    S.tilt += S.vel
    if (S.tilt > 1) {
      S.tilt = 1
      S.vel = 0
    }
    if (S.tilt < -1) {
      S.tilt = -1
      S.vel = 0
    }
    if (Math.abs(S.vel) > 0.012 && --S.creakT <= 0) {
      creak()
      S.creakT = 40
    }
    this.placeScale()
  },

  /** The garden: the moon dials and their starlight, Ladon's heads, the brambles, and Atlas straining. */
  /** Ammit pacing beneath the scale, and Thoth's scribes firing their ink-light. */
  updateTemple() {
    const A = this.ammit
    if (A) {
      A.t++
      const S = this.scale
      const lowSide = S ? (S.tilt > AMMIT.low ? -1 : S.tilt < -AMMIT.low ? 1 : 0) : 0 // -1: the left pan is down
      const panX = (side) => (side < 0 ? S.left.x : S.right.x) + SCALE.panW / 2
      if (A.state === 'pace') {
        A.x += A.dir * AMMIT.pace
        if (A.x <= A.minX) {
          A.x = A.minX
          A.dir = 1
        }
        if (A.x >= A.maxX) {
          A.x = A.maxX
          A.dir = -1
        }
        if (lowSide) {
          A.state = 'rush'
          A.side = lowSide
        }
      } else if (A.state === 'rush') {
        if (!lowSide) {
          A.state = 'pace'
        } else {
          const tx = panX(lowSide) - 14 * Math.sign(panX(lowSide) - A.x || 1)
          A.dir = tx > A.x ? 1 : -1
          A.x += A.dir * Math.min(AMMIT.rush, Math.abs(tx - A.x))
          if (Math.abs(tx - A.x) < 1) {
            A.dir = panX(lowSide) > A.x ? 1 : -1
            A.state = 'lunge'
            A.t = 0
            devour()
          }
        }
      } else if (A.state === 'lunge') {
        A.lunge = Math.sin(Math.min(1, A.t / AMMIT.lunge) * Math.PI)
        if (A.t >= AMMIT.lunge) {
          A.lunge = 0
          A.state = 'recover'
          A.t = 0
        }
      } else if (A.state === 'recover') {
        if (A.t >= AMMIT.recover) A.state = 'pace'
      }
    }
    for (const sc of this.scribes) {
      const t = (this.tick + (sc.group ? SCRIBE.cycle / 2 : 0)) % SCRIBE.cycle
      const prev = sc.state
      sc.state =
        t >= 40 && t < 40 + SCRIBE.warn
          ? 'warn'
          : t >= 40 + SCRIBE.warn && t < 40 + SCRIBE.warn + SCRIBE.fire
            ? 'fire'
            : 'idle'
      if (sc.state === 'fire' && prev !== 'fire') inkZap()
    }
  },

  /**
   * The Book of the Dead, spell 125 and the Papyrus of Ani: the heart weighed against the feather of Ma'at.
   * The balance hangs level; Ammit goes hungry; Thoth, the scribe of the gods, writes the verdict: true of voice.
   * Ani's name is written in its cartouche again, and the way to the Field of Reeds stands open.
   */
  drawWeighingScene(ctx) {
    const t = this.scene.t,
      f = this.frame,
      S = WGH
    if (t >= S.light && t < S.end && this.scale) {
      const G = this.scale.G
      if (t >= S.thoth) {
        const a = Math.min(1, (t - S.thoth) / 50) * (t >= S.done - 40 ? Math.max(0, (S.done - t) / 40) : 1)
        drawThoth(ctx, G.px + 30, (ROWS - 2) * TILE, f, a, t >= S.write && t < S.doors)
      }
      if (t >= S.write) {
        const k = Math.min(1, (t - S.write) / 180)
        drawCartouche(ctx, G.px, 150, k * (t >= S.done - 40 ? Math.max(0, (S.done - t) / 40) : 1), f)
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
      ctx.fillText('Thoth wrote the verdict: Ani, true of voice.', VIEW_W / 2, VIEW_H / 2 - 22)
      ctx.fillText('And the doors to the Field of Reeds stood open.', VIEW_W / 2, VIEW_H / 2 + 2)
      ctx.globalAlpha = 1
    }
  },

  initTemple(ents, of, lvl) {
    // the Hall of Two Truths: the great scale, its pans and cradles, Ammit, the scribes, the heart scarabs
    const scaleE = ents.find((e) => e.type === 'scale')
    this.scale = null
    if (scaleE) {
      const G = scaleGeometry(scaleE.c, scaleE.r)
      const mk = (w) => ({ x: 0, y: 0, px: 0, py: 0, w })
      this.scale = {
        G,
        tilt: 0,
        vel: 0,
        left: mk(SCALE.panW),
        right: mk(SCALE.panW),
        cradleL: mk(SCALE.cradleW),
        cradleR: mk(SCALE.cradleW),
        creakT: 0,
      }
      this.placeScale(true)
      this.movers.push(this.scale.left, this.scale.right, this.scale.cradleL, this.scale.cradleR)
    }
    this.scarabs = of('scarab').map((e) => ({ c: e.c, r: e.r, got: false }))
    this.scarabCarried = 0
    this.scarabLaid = 0
    const ammitE = ents.find((e) => e.type === 'ammit')
    this.ammit = null
    if (ammitE) {
      const G = this.scale?.G
      const minX = G ? G.px - SCALE.half - SCALE.panW / 2 + 12 : ammitE.c * TILE
      const maxX = G ? G.px + SCALE.half + SCALE.panW / 2 - 12 : ammitE.c * TILE + 6 * TILE
      this.ammit = {
        x: ammitE.c * TILE + 24,
        y: (ammitE.r + 1) * TILE,
        dir: 1,
        minX,
        maxX,
        state: 'pace',
        t: 0,
        lunge: 0,
        side: 0,
        gone: 0,
      }
    }
    this.scribes = of('scribe').map((e) => {
      const dir = (e.dir ?? 1) < 0 ? -1 : 1
      const base = (e.r + 1) * TILE,
        y = base - 19,
        row = Math.floor(y / TILE)
      let c = e.c + dir
      while (c >= 0 && c < COLS && !this.isSolid(c, row)) c += dir
      const x0 = e.c * TILE + 8 + dir * 10,
        x1 = dir > 0 ? c * TILE : (c + 1) * TILE
      return { x: e.c * TILE + 8, base, dir, y, x0, x1, group: dir < 0 ? 1 : 0, state: 'idle' }
    })
  },

  pickupsTemple(h, box) {
    // the Hall of Two Truths: heart scarabs, laid on the right-hand pan by the heart
    for (const sb of this.scarabs) {
      if (
        sb.got ||
        !overlap(box, { l: sb.c * TILE + 2, r: sb.c * TILE + 14, t: sb.r * TILE + 4, b: (sb.r + 1) * TILE })
      )
        continue
      sb.got = true
      this.scarabCarried++
      pluck(294 + 74 * this.scarabCarried, 0.12)
      const left = this.scarabs.filter((x) => !x.got).length
      this.say(
        left
          ? `A heart scarab of gold and lapis. ${left} more.`
          : 'The last heart scarab. Lay them by the heart on the great scale.',
        150,
      )
    }
    if (this.scale && this.scarabCarried > 0 && h.state === 'ground' && h.mover === this.scale.right) {
      this.scarabLaid += this.scarabCarried
      this.scarabCarried = 0
      const left = this.scarabs.length - this.scarabLaid
      if (left <= 0) {
        this.status = 'cutscene'
        this.scene = { t: 0, kind: 'weighing', tilt0: this.scale.tilt }
        this.say('The beam steadies. Heart and feather hang level.', 150)
        return true
      }
      this.say(`Sally lays the scarab by the heart. ${left} more.`, 140)
    }
    return false
  },

  dangerTemple(h, inner) {
    if (this.ammit && !this.ammit.gone) {
      const A = this.ammit
      if (overlap(inner, { l: A.x - 20, r: A.x + 20, t: A.y - 16, b: A.y })) {
        this.die()
        this.say('Ammit, the Devourer, takes her.', 140)
        return true
      }
      if (A.lunge > 0.2) {
        const hx = A.x + A.dir * 18,
          hy = A.y - 18 - A.lunge * 26
        if (overlap(inner, { l: hx - 10, r: hx + 10, t: hy - 8, b: hy + 8 })) {
          this.die()
          this.say('The pan sank too far. Ammit, the Devourer, takes her.', 160)
          return true
        }
      }
    }
    for (const sc of this.scribes) {
      if (sc.state !== 'fire') continue
      if (overlap(inner, { l: Math.min(sc.x0, sc.x1), r: Math.max(sc.x0, sc.x1), t: sc.y - 3, b: sc.y + 3 })) {
        this.die()
        this.say('The scribe\u2019s ink-light strikes her down.', 140)
        return true
      }
    }
    return false
  },
}
