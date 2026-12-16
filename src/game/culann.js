// The Forge of Culann: the bellows that heat the iron gates open, the crucibles and their slag, the anvils swinging on
// their chains, the Hound of Culann lunging along the floor, the three ingots carried to Culann's anvil, and the
// ending: Sétanta comes late to the feast, kills the hound, and takes its place, and so becomes Cú Chulainn

import { anvilRing, bellowsPump, chime, houndBay, houndGrowl, slagHiss } from '../audio.js'
import { HERO_BOX, TILE, VIEW_H, VIEW_W } from '../config.js'
import {
  drawBall,
  drawCulann,
  drawCuchulainnOgham,
  drawGreatAnvil,
  drawHound,
  drawSetanta,
  drawWhelp,
} from '../render.js'
import { HEAT, HOUND, NAMING, SLAG, SWING, overlap } from './constants.js'

const CRUCIBLE = { period: 160, tip: 24 }

export const culannMethods = {
  initCulann(ents, of, lvl) {
    this.culann = lvl.setting === 'culann'
    this.heat = [0, 0]
    this.cuHints = {}
    this.bellows = of('bellows').map((e) => ({
      x: e.c * TILE + TILE,
      base: (e.r + 1) * TILE,
      group: (e.variant ?? 0) % 2,
      squash: 0,
    }))
    this.gates = []
    for (let r = 0; r < this.tiles.length; r++)
      for (let c = 0; c < this.tiles[r].length; c++) {
        const ch = this.tiles[r][c]
        if (ch === 'h' || ch === 't') this.gates.push({ c, r, group: ch === 'h' ? 0 : 1, open: 0 })
      }
    this.crucibles = of('crucible').map((e) => ({
      x: e.c * TILE + 8,
      y: e.r * TILE,
      offset: ((e.variant ?? 0) % 4) * 40,
      tip: 0,
      slag: null,
    }))
    this.swings = of('swinganvil').map((e) => ({
      pvx: e.c * TILE + 8, // the pivot
      pvy: e.r * TILE,
      px: 0,
      py: 0,
      L: (((e.variant ?? 3) % 6) + 3) * TILE,
      phase: (e.dir ?? 1) < 0 ? Math.PI : 0,
      x: 0,
      y: 0,
      w: SWING.w,
      ax: 0,
      ay: 0,
    }))
    for (const s of this.swings) this.placeSwing(s, true)
    if (this.swings.length) this.movers.push(...this.swings)
    const hd = ents.find((e) => e.type === 'hound')
    if (hd) {
      const [minX, maxX] = this.walkRange(hd.c, hd.r + 1)
      this.hound = {
        x: hd.c * TILE + 8,
        y: (hd.r + 1) * TILE,
        dir: (hd.dir ?? 1) < 0 ? -1 : 1,
        min: minX + 6,
        max: maxX - 6,
        state: 'wait',
        t: 0,
        v: 0,
        gait: 0,
      }
    } else this.hound = null
    this.irons = of('ironingot').map((e) => ({ x: e.c * TILE + 8, y: (e.r + 1) * TILE, got: false }))
    this.ironCarry = false
    this.ironsIn = 0
    const an = ents.find((e) => e.type === 'greatanvil')
    this.greatAnvil = an ? { x: an.c * TILE + TILE, base: (an.r + 1) * TILE } : null
    this.cuGround = true
  },

  cuHint(key, text, frames = 190) {
    if (this.cuHints[key]) return
    this.cuHints[key] = true
    this.say(text, frames)
  },

  /** Put a swinging anvil where it is now on its swing; (x, y) is the top-left of its face, which she can stand on. */
  placeSwing(s, first = false) {
    const th = SWING.amp * Math.sin(((this.tick ?? 0) / SWING.period) * Math.PI * 2 + s.phase)
    s.ax = s.pvx + s.L * Math.sin(th)
    s.ay = s.pvy + s.L * Math.cos(th)
    s.x = s.ax - SWING.w / 2
    s.y = s.ay
    if (first) {
      s.px = s.x
      s.py = s.y
    }
  },

  /** Is a gate of this group open? Hot from its bellows, or held open while she stands in the gateway. */
  gateHot(group, c, r) {
    if (!this.culann) return false
    if (this.heat[group] > 0) return true
    const h = this.hero
    if (!h) return false
    return (
      h.x + HERO_BOX.w / 2 > c * TILE &&
      h.x - HERO_BOX.w / 2 < (c + 1) * TILE &&
      h.y > r * TILE &&
      h.y - HERO_BOX.h < (r + 1) * TILE &&
      this.gates.some((g) => g.c === c && g.r === r && g.open > 0.5)
    )
  },

  updateCulann() {
    if (!this.culann) return
    const h = this.hero
    // the bellows: jump on one to pump it, and its gates glow and slide open for a while
    const landed = h.state === 'ground' && !this.cuGround
    this.cuGround = h.state === 'ground'
    for (const b of this.bellows) {
      const on = h.state === 'ground' && Math.abs(h.x - b.x) < 14 && h.y === b.base
      if (landed && on) {
        this.heat[b.group] = HEAT.time
        b.squash = 1
        bellowsPump()
        this.cuHint(
          'bellows' + b.group,
          b.group
            ? 'The bellows roar: the gates marked in purple glow red and slide up, for a while.'
            : 'The bellows roar: the gates marked in blue glow red and slide up, for a while.',
          200,
        )
      }
      b.squash = on ? Math.max(b.squash, 0.5) : Math.max(0, b.squash - 0.05)
    }
    for (let g = 0; g < 2; g++) if (this.heat[g] > 0) this.heat[g]--
    for (const gt of this.gates) {
      const want = this.gateHot(gt.group, gt.c, gt.r) ? 1 : 0
      gt.open += Math.sign(want - gt.open) * Math.min(0.12, Math.abs(want - gt.open))
    }
    // the crucibles: each tips and pours a gobbet of slag on its own beat
    for (const cr of this.crucibles) {
      const ph = (this.tick + cr.offset) % CRUCIBLE.period
      cr.tip = ph < CRUCIBLE.tip ? Math.sin((ph / CRUCIBLE.tip) * Math.PI) : 0
      if (ph === Math.floor(CRUCIBLE.tip / 2)) cr.slag = { x: cr.x + 4, y: cr.y + 14, vy: 0, splash: 0 }
      const s = cr.slag
      if (!s) continue
      if (s.splash > 0) {
        s.splash += 1 / SLAG.splash
        if (s.splash >= 1) cr.slag = null
        continue
      }
      s.vy = Math.min(SLAG.fall, s.vy + SLAG.gravity)
      const ny = s.y + s.vy
      const c = Math.floor(s.x / TILE)
      const r0 = Math.floor((s.y + SLAG.h) / TILE),
        r1 = Math.floor((ny + SLAG.h) / TILE)
      let hit = null
      for (let r = r0; r <= r1; r++) {
        if (r > r0 && this.isStandable(c, r)) {
          hit = r * TILE
          break
        }
        if (this.isSolid(c, r)) {
          hit = r * TILE
          break
        }
      }
      if (hit !== null || ny > VIEW_H) {
        s.y = (hit ?? VIEW_H) - 1
        s.splash = 0.001
        if (Math.abs(h.x - s.x) < 160) slagHiss()
      } else s.y = ny
    }
    // the anvils swinging on their chains
    for (const s of this.swings) {
      s.px = s.x
      s.py = s.y
      this.placeSwing(s)
    }
    // the hound: crouch, then a long lunge to the end of the floor, skid, turn, crouch again
    const D = this.hound
    if (D && this.status === 'playing') {
      D.t++
      if (D.state === 'wait') {
        if (D.t === 20 && Math.abs(h.y - D.y) < 40) houndGrowl()
        if (D.t >= HOUND.wait) {
          D.state = 'lunge'
          D.t = 0
          D.v = 0
          houndBay()
        }
      } else if (D.state === 'lunge') {
        D.v = Math.min(HOUND.lunge, D.v + HOUND.accel)
        D.x += D.dir * D.v
        D.gait += D.v
        if ((D.dir > 0 && D.x >= D.max) || (D.dir < 0 && D.x <= D.min)) {
          D.x = Math.max(D.min, Math.min(D.max, D.x))
          D.state = 'skid'
          D.t = 0
        }
      } else if (D.state === 'skid' && D.t >= HOUND.skid) {
        D.dir = -D.dir
        D.state = 'wait'
        D.t = 0
      }
    }
  },

  pickupsCulann(h, box) {
    if (!this.culann) return false
    for (const ig of this.irons) {
      if (ig.got || !overlap(box, { l: ig.x - 6, r: ig.x + 6, t: ig.y - 10, b: ig.y })) continue
      if (this.ironCarry) {
        this.cuHint('two', 'Iron is heavy: one ingot at a time.', 150)
        continue
      }
      ig.got = true
      this.ironCarry = true
      anvilRing(0.06)
      this.cuHint(
        'iron',
        'An ingot of iron from the cooling rack. It is heavy: carrying it she cannot jump so high or so far. Take it to Culann’s anvil.',
        240,
      )
    }
    const A = this.greatAnvil
    if (A && this.ironCarry && overlap(box, { l: A.x - 16, r: A.x + 16, t: A.base - 28, b: A.base })) {
      this.ironCarry = false
      this.ironsIn++
      anvilRing(0.12)
      const left = this.irons.length - this.ironsIn
      if (left > 0)
        this.say(
          left === 1
            ? 'Culann lays the iron in the fire without a word. One more.'
            : 'Culann the smith takes the iron and lays it in the fire. Two more.',
          170,
        )
      else {
        this.status = 'cutscene'
        this.scene = { t: 0, kind: 'naming' }
        this.say('Culann has his iron. He begins to forge a collar, for a hound.', 180)
        return true
      }
    }
    return false
  },

  dangerCulann(h, inner) {
    if (!this.culann) return false
    const D = this.hound
    if (D && overlap(inner, { l: D.x - HOUND.w / 2, r: D.x + HOUND.w / 2, t: D.y - HOUND.h, b: D.y })) {
      this.die()
      this.say('The Hound of Culann. It took three chains to hold it, and three men on each chain.', 180)
      return true
    }
    for (const cr of this.crucibles) {
      const s = cr.slag
      if (!s || s.splash > 0.5) continue
      const box =
        s.splash > 0
          ? { l: s.x - 7, r: s.x + 7, t: s.y - 6, b: s.y + 2 }
          : { l: s.x - SLAG.w / 2, r: s.x + SLAG.w / 2, t: s.y, b: s.y + SLAG.h }
      if (overlap(inner, box)) {
        this.die()
        this.say('Molten slag from the crucible.', 140)
        return true
      }
    }
    return false
  },

  /** Culann at his anvil, and in the ending the night of the feast: the boy, the hound, the grief, the naming. */
  drawCulannActors(ctx) {
    const A = this.greatAnvil
    const f = this.frame
    const t = this.scene?.kind === 'naming' ? this.scene.t : -1
    const S = NAMING
    if (A) {
      const forging = t >= S.forge && t < S.night
      const beat = forging ? (t - S.forge) % 50 : (f % 140) - 90
      const swing = beat >= 0 && beat < 50 ? Math.sin((beat / 50) * Math.PI) : 0
      if (forging && beat === 25) anvilRing(0.1)
      const glow = forging ? 0.6 + 0.4 * Math.sin(t / 5) : 0
      const delivered = t >= S.forge ? 0 : this.ironsIn
      drawGreatAnvil(ctx, A.x, A.base, delivered, f, glow)
      if (forging && swing > 0.9) {
        for (let i = 0; i < 8; i++) {
          ctx.fillStyle = `rgba(255,${180 + i * 8},80,0.9)`
          ctx.fillRect(A.x - 4 + Math.round(Math.sin(i * 2.1 + t) * (6 + i * 2)), A.base - 24 - ((i * 5) % 14), 1, 1)
        }
      }
      // Culann himself: at the anvil, or kneeling by his hound
      if (t >= S.grief) drawCulann(ctx, A.x - 18, A.base, -1, 0, f, Math.min(1, (t - S.grief) / 30))
      else drawCulann(ctx, A.x + 26, A.base, -1, swing, f)
    }
    if (t < 0) {
      const D = this.hound
      if (D)
        drawHound(ctx, D.x, D.y, D.dir, D.state === 'lunge' ? 'run' : D.state === 'skid' ? 'skid' : 'wait', D.gait, f)
      return
    }
    if (!A) return
    // the ending, staged on the forge floor
    const base = A.base
    const boyStop = A.x - 92
    if (t >= S.arrive) {
      const u = Math.min(1, (t - S.arrive) / (S.charge - S.arrive))
      const bx = 30 + (boyStop - 30) * u
      const hit = t >= S.strike - 10 && t < S.strike + 10 ? (t - (S.strike - 10)) / 20 : 0
      if (t < S.done) drawSetanta(ctx, bx, base, 1, u < 1 ? t : 0, hit, f)
      // the ball: driven ahead of him as he comes, then struck at the hound
      if (t < S.charge) {
        const bounce = Math.abs(Math.sin(t / 12)) * 18
        drawBall(ctx, bx + 18, base - 4 - bounce)
      } else if (t < S.strike) drawBall(ctx, bx + 10, base - 18)
      else if (t < S.fall) {
        const v = (t - S.strike) / (S.fall - S.strike)
        drawBall(ctx, bx + 10 + v * 30, base - 18 + v * 4)
      }
    }
    // the hound: waiting by the forge, then charging the boy, then dead
    const hx0 = A.x + 70
    if (t < S.done) {
      if (t < S.night) drawHound(ctx, hx0, base, -1, 'wait', 0, f)
      else if (t < S.charge) drawHound(ctx, hx0, base, -1, 'wait', 0, f)
      else if (t < S.fall) {
        const v = (t - S.charge) / (S.fall - S.charge)
        drawHound(ctx, hx0 + (boyStop + 44 - hx0) * v, base, -1, 'run', t * 3, f)
      } else drawHound(ctx, boyStop + 44, base, -1, 'dead', 0, f)
    }
    if (t >= S.pledge && t < S.done) drawWhelp(ctx, boyStop - 14, base, 1, f)
    // his new name, cut in ogham on the wall over the anvil
    if (t >= S.write) drawCuchulainnOgham(ctx, A.x, base - 76, Math.min(1, (t - S.write) / 160))
  },

  updateNamingScene(sc) {
    const S = NAMING
    if (sc.t === S.forge) this.say('Culann the smith forges a collar of iron.', 200)
    if (sc.t === S.night) this.say('Night. The feast is laid, and the great hound is loosed to guard the house.', 200)
    if (sc.t === S.arrive) this.say('Sétanta comes late, driving his ball before him with his hurley.', 200)
    if (sc.t === S.charge) houndBay()
    if (sc.t === S.strike) anvilRing(0.05)
    if (sc.t === S.fall) houndGrowl()
    if (sc.t === S.grief) this.say('Culann grieves for his hound, the guardian of his house and his herds.', 220)
    if (sc.t === S.pledge)
      this.say('“Rear me a whelp of its breed,” says the boy, “and until it is grown I will be your hound.”', 240)
    if (sc.t === S.name) {
      chime(1)
      this.say('Cathbad the druid gives him his name: Cú Chulainn, the Hound of Culann.', 220)
    }
    if (sc.t >= S.text + 330) this.status = 'won'
  },

  /** The ending's darkness, night and words. */
  drawNamingScene(ctx) {
    const t = this.scene.t,
      S = NAMING
    let dark = 0
    if (t >= S.gone && t < S.dark) dark = ((t - S.gone) / (S.dark - S.gone)) * 0.6
    else if (t >= S.dark && t < S.light) dark = 0.6
    else if (t >= S.light && t < S.lit) dark = 0.6 * (1 - (t - S.light) / (S.lit - S.light))
    else if (t >= S.night && t < S.done) dark = Math.min(0.4, ((t - S.night) / 40) * 0.4)
    else if (t >= S.done && t < S.end) dark = 0.4 + 0.6 * ((t - S.done) / (S.end - S.done))
    else if (t >= S.end) dark = 1
    if (dark > 0) {
      ctx.fillStyle = `rgba(0,0,6,${dark})`
      ctx.fillRect(0, 0, VIEW_W, VIEW_H)
    }
    if (t >= S.end + 20) {
      ctx.globalAlpha = Math.min(1, (t - S.end - 20) / 60)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      ctx.font = 'italic 17px Almendra, serif'
      ctx.fillStyle = '#ecd2b0'
      ctx.fillText('So Sétanta became Cú Chulainn, the Hound of Culann,', VIEW_W / 2, VIEW_H / 2 - 52)
      ctx.fillText('and guarded the smith’s house until the whelp was grown.', VIEW_W / 2, VIEW_H / 2 - 30)
      ctx.globalAlpha = Math.min(1, Math.max(0, (t - S.end - 120) / 60))
      ctx.font = 'italic 14px Almendra, serif'
      ctx.fillStyle = '#b0a494'
      ctx.fillText(
        'Because he was the Hound, he was bound never to eat the flesh of a dog.',
        VIEW_W / 2,
        VIEW_H / 2 + 4,
      )
      ctx.fillText('In the end, that geis helped to kill him.', VIEW_W / 2, VIEW_H / 2 + 22)
      ctx.globalAlpha = 1
    }
  },
}
