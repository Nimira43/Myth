// The Bridge of the Leaps: Scáthach's bridge, which tilts under Sally's weight and throws her back if she lingers;
// the phantom warriors thrusting their spears across the ledges; the three ogham staves carried one at a time across
// the bridge to the gate of Dún Scáith; and the ending, Cú Chulainn's salmon leap

import { anvilRing, chime, featherTake, houndGrowl, iceCrack } from '../audio.js'
import { HERO_BOX, TILE, VIEW_H, VIEW_W } from '../config.js'
import { drawCuchulainn, drawScathach, drawScathachOgham, drawScathGate } from '../render.js'
import { LEAPS, PHANTOM, TILT, overlap } from './constants.js'

const FEATS = ['the apple feat', 'the thunder feat', 'the hero’s salmon leap']

export const leapsMethods = {
  initLeaps(ents, of, lvl) {
    this.leapsOn = lvl.setting === 'leaps'
    this.lpHints = {}
    this.bridges = of('leapbridge').map((e) => {
      const L = (((e.variant ?? 3) % 6) + 3) * TILE
      const pvx = (e.c + 1) * TILE,
        pvy = e.r * TILE
      return {
        pvx,
        pvy,
        L,
        theta: 0,
        linger: 0,
        entry: -1,
        on: false,
        x: pvx - L,
        w: 2 * L,
        y: pvy,
        px: pvx - L,
        py: pvy,
      }
    })
    if (this.bridges.length) this.movers.push(...this.bridges)
    this.phantoms = of('phantom').map((e) => ({
      x: e.c * TILE + 8,
      y: (e.r + 1) * TILE,
      dir: (e.dir ?? 1) < 0 ? -1 : 1,
      offset: ((e.variant ?? 0) % 4) * 55,
      k: 0,
      thrust: 0,
    }))
    this.staves = of('stave').map((e, i) => ({ x: e.c * TILE + 8, y: (e.r + 1) * TILE, got: false, feat: i % 3 }))
    this.staveCarry = null
    this.stavesIn = 0
    const gt = ents.find((e) => e.type === 'scathgate')
    this.scathGate = gt ? { x: gt.c * TILE + 24, base: (gt.r + 1) * TILE, open: 0 } : null
  },

  lpHint(key, text, frames = 190) {
    if (this.lpHints[key]) return
    this.lpHints[key] = true
    this.say(text, frames)
  },

  /** The height of a bridge's walking surface at x. */
  bridgeY(b, x) {
    return b.pvy + (x - b.pvx) * Math.tan(b.theta)
  },

  updateLeaps() {
    if (!this.leapsOn) return
    const h = this.hero
    // Scáthach's bridge: it tips toward whichever end she stands nearer; stay on a steep end and it throws her back
    for (const b of this.bridges) {
      const on = h.mover === b && h.state === 'ground'
      if (on && !b.on) {
        b.entry = h.x < b.pvx ? -1 : 1
        b.linger = 0
        this.lpHint('bridge', 'The bridge tips under her. Linger on a steep end and it will throw her back.', 200)
      }
      b.on = on
      const target = on ? TILT.max * Math.max(-1, Math.min(1, (h.x - b.pvx) / (TILT.reach * b.L))) : 0
      b.theta += Math.sign(target - b.theta) * Math.min(on ? TILT.rate : TILT.rate * 0.6, Math.abs(target - b.theta))
      if (on && Math.abs(b.theta) >= TILT.max * 0.95) b.linger++
      else b.linger = 0
      if (on && Math.abs(b.theta) > 0.02) {
        // she slides toward the low end
        this.moveX(h, HERO_BOX.w, HERO_BOX.h, (TILT.slide * Math.sin(b.theta)) / Math.sin(TILT.max))
      }
      if (on && b.linger > TILT.linger) {
        // it bucks, and throws her back the way she came
        this.startJump(b.entry, TILT.throwV)
        b.linger = 0
        b.on = false
        b.theta = -b.theta * 0.6
        iceCrack()
        this.say('The bridge bucks and throws her back!', 140)
      }
      b.px = b.x
      b.py = b.y
      const c = Math.cos(b.theta)
      b.x = b.pvx - b.L * c
      b.w = 2 * b.L * c
      b.y = this.bridgeY(b, Math.max(b.x, Math.min(b.x + b.w, h.x)))
      if (!b.on) b.py = Math.min(b.py, b.y) // a fresh landing is judged against where the bridge is now
    }
    // the phantom warriors: they gather out of the mist, drive their spears, and fade
    for (const p of this.phantoms) {
      const ph = (this.tick + p.offset) % PHANTOM.period
      const F = PHANTOM.fade,
        T = PHANTOM.thrust,
        Hd = PHANTOM.hold,
        B = PHANTOM.back
      if (ph < F) {
        p.k = ph / F
        p.thrust = 0
      } else if (ph < F + T) {
        p.k = 1
        p.thrust = (ph - F) / T
        if (ph === F && Math.abs(h.x - p.x) < 120 && Math.abs(h.y - p.y) < 40) anvilRing(0.03)
      } else if (ph < F + T + Hd) {
        p.k = 1
        p.thrust = 1
      } else if (ph < F + T + Hd + B) {
        p.k = 1
        p.thrust = 1 - (ph - F - T - Hd) / B
      } else if (ph < 2 * F + T + Hd + B) {
        p.k = 1 - (ph - F - T - Hd - B) / F
        p.thrust = 0
      } else {
        p.k = 0
        p.thrust = 0
      }
    }
    if (this.scathGate && this.stavesIn >= this.staves.length && this.staves.length)
      this.scathGate.open = Math.min(1, this.scathGate.open + 0.02)
  },

  pickupsLeaps(h, box) {
    if (!this.leapsOn) return false
    for (const s of this.staves) {
      if (s.got || !overlap(box, { l: s.x - 6, r: s.x + 6, t: s.y - 16, b: s.y })) continue
      if (this.staveCarry) {
        this.lpHint('one', 'One stave at a time.', 120)
        continue
      }
      s.got = true
      this.staveCarry = s
      featherTake()
      this.say(
        `An ogham stave, cut with the name of one of Scáthach’s feats: ${FEATS[s.feat]}. Take it to her gate.`,
        220,
      )
    }
    const G = this.scathGate
    if (G && this.staveCarry && overlap(box, { l: G.x - 14, r: G.x + 14, t: G.base - 30, b: G.base })) {
      this.staveCarry = null
      this.stavesIn++
      chime(0)
      const left = this.staves.length - this.stavesIn
      if (left > 0)
        this.say(
          left === 1 ? 'The stave goes into its socket. One more.' : 'The stave goes into its socket. Two more.',
          160,
        )
      else {
        this.status = 'cutscene'
        this.scene = { t: 0, kind: 'leap' }
        this.say('The three staves are in their sockets, and the gate of Dún Scáith stands open.', 180)
        return true
      }
    }
    return false
  },

  dangerLeaps(h, inner) {
    if (!this.leapsOn) return false
    for (const p of this.phantoms) {
      if (p.k < 0.9 || p.thrust < 0.3) continue
      const out = p.thrust * PHANTOM.reach
      const a = p.x + p.dir * (out - 6),
        b = p.x + p.dir * (out + 22)
      if (overlap(inner, { l: Math.min(a, b), r: Math.max(a, b), t: p.y - 22, b: p.y - 18 })) {
        this.die()
        this.say('A phantom warrior’s spear, out of the mist.', 140)
        return true
      }
    }
    return false
  },

  /** The ending, staged on the bridge: three throws, then the salmon leap, then Scáthach at her gate. */
  drawLeapsActors(ctx) {
    const f = this.frame
    const G = this.scathGate
    const t = this.scene?.kind === 'leap' ? this.scene.t : -1
    const S = LEAPS
    if (G) {
      drawScathGate(ctx, G.x, G.base, this.stavesIn, G.open, f)
      if (t >= S.scathach) drawScathach(ctx, G.x - 22, G.base, -1, Math.min(1, (t - S.scathach) / 40), f)
      if (t >= S.write) drawScathachOgham(ctx, G.x - 44, G.base - 2, Math.min(1, (t - S.write) / 150))
    }
    const b = this.bridges[0]
    if (t < 0 || !b || t >= S.done) return
    const start = b.pvx - b.L - 14,
      nearEnd = b.pvx - b.L + 10,
      far = b.pvx + b.L + 26
    const base = b.pvy
    let x = start,
      y = base,
      pose = 'stand'
    const tries = [S.try1, S.try2, S.try3]
    const tr = tries.findIndex((t0) => t >= t0 && t < t0 + 110)
    if (tr >= 0) {
      const u = t - tries[tr]
      if (u < 20) x = start + ((nearEnd - start) * u) / 20
      else if (u < 30) {
        x = nearEnd
        y = this.bridgeY(b, x)
      } else if (u < 70) {
        const v = (u - 30) / 40
        x = nearEnd + (start - 20 - nearEnd) * v
        y = base - Math.sin(v * Math.PI) * 46
        pose = 'flung'
      } else if (u < 90) {
        x = start - 20
        pose = 'crouch'
      } else x = start - 20 + ((u - 90) / 20) * 20
      if (u === 22) iceCrack()
    } else if (t >= S.gather && t < S.leap) {
      x = start
      pose = 'crouch'
    } else if (t >= S.leap && t < S.land) {
      const v = (t - S.leap) / (S.land - S.leap)
      x = start + (b.pvx - start) * v
      y = base - Math.sin(v * Math.PI) * 90
      pose = 'leap'
    } else if (t >= S.land && t < S.across) {
      x = b.pvx
      y = base
    } else if (t >= S.across && t < S.scathach) {
      const v = (t - S.across) / (S.scathach - S.across)
      x = b.pvx + (far - b.pvx) * v
      y = base - Math.sin(v * Math.PI) * 50
      pose = 'leap'
    } else if (t >= S.scathach) {
      x = far
    }
    // in his fury before the leap the hero's light rises from his head
    if (t >= S.gather && t < S.land) {
      const g = ctx.createRadialGradient(x, y - 30, 0, x, y - 30, 26)
      g.addColorStop(0, 'rgba(255,230,160,0.7)')
      g.addColorStop(1, 'rgba(255,200,120,0)')
      ctx.fillStyle = g
      ctx.fillRect(x - 26, y - 56, 52, 52)
    }
    drawCuchulainn(ctx, x, y, 1, pose, f)
  },

  updateLeapScene(sc) {
    const S = LEAPS
    // the phantoms melt back into the mist, and the gate swings open
    for (const p of this.phantoms) {
      p.k = Math.max(0, p.k - 0.03)
      p.thrust = Math.max(0, p.thrust - 0.05)
    }
    if (this.scathGate) this.scathGate.open = Math.min(1, this.scathGate.open + 0.02)
    const b = this.bridges[0]
    // the bridge, whipping up as he steps on it each time
    if (b) {
      for (const t0 of [S.try1, S.try2, S.try3]) {
        const u = sc.t - t0
        if (u >= 20 && u < 30) b.theta = -TILT.max * ((u - 20) / 10) * 1.4
        else if (u >= 30 && u < 110) b.theta *= 0.93
      }
      if (sc.t >= S.land && sc.t < S.land + 30)
        b.theta = Math.sin((sc.t - S.land) / 3) * 0.04 * (1 - (sc.t - S.land) / 30)
    }
    if (sc.t === S.try1 + 5)
      this.say('Three times Cú Chulainn stepped onto the bridge, and three times it threw him back.', 230)
    if (sc.t === S.try3 + 40) this.say('The people of the island laughed at him.', 180)
    if (sc.t === S.gather) {
      houndGrowl()
      this.say('Then his fury rose in him.', 140)
    }
    if (sc.t === S.leap) this.say('He made the salmon leap: onto the middle of the bridge, and over.', 200)
    if (sc.t === S.land) anvilRing(0.05)
    if (sc.t === S.scathach) {
      chime(1)
      this.say('Scáthach came to her gate and took him as her pupil.', 200)
    }
    if (sc.t >= S.text + 330) this.status = 'won'
  },

  drawLeapScene(ctx) {
    const t = this.scene.t,
      S = LEAPS
    let dark = 0
    if (t >= S.gone && t < S.dark) dark = ((t - S.gone) / (S.dark - S.gone)) * 0.5
    else if (t >= S.dark && t < S.light) dark = 0.5
    else if (t >= S.light && t < S.lit) dark = 0.5 * (1 - (t - S.light) / (S.lit - S.light))
    else if (t >= S.done && t < S.end) dark = (t - S.done) / (S.end - S.done)
    else if (t >= S.end) dark = 1
    if (dark > 0) {
      ctx.fillStyle = `rgba(6,8,12,${dark})`
      ctx.fillRect(0, 0, VIEW_W, VIEW_H)
    }
    if (t >= S.end + 20) {
      ctx.globalAlpha = Math.min(1, (t - S.end - 20) / 60)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      ctx.font = 'italic 17px Almendra, serif'
      ctx.fillStyle = '#e4e0d4'
      ctx.fillText('Scáthach taught him all her feats, and the Gáe Bulg,', VIEW_W / 2, VIEW_H / 2 - 52)
      ctx.fillText('which she taught to no one else.', VIEW_W / 2, VIEW_H / 2 - 30)
      ctx.globalAlpha = Math.min(1, Math.max(0, (t - S.end - 120) / 60))
      ctx.font = 'italic 14px Almendra, serif'
      ctx.fillStyle = '#a8a69e'
      ctx.fillText('Years later, with the Gáe Bulg, he killed Ferdia,', VIEW_W / 2, VIEW_H / 2 + 4)
      ctx.fillText('his foster-brother, who had trained beside him here.', VIEW_W / 2, VIEW_H / 2 + 22)
      ctx.globalAlpha = 1
    }
  },
}
