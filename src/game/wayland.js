// The Smithy of Wayland (Völundarkviða, Deor, the Franks Casket, Þiðreks saga): King Nithhad has had the smith Weland
// lamed and set on an island to work for him alone. His brother Egil shoots birds for him from the cliff, and Sally
// gathers the feathers as they fall, past the king's guards and their lanterns, the swinging tongs, and the winches
// that raise and lower the cages and anvils. When she brings them to Weland, he makes his wings and flies.

import { anvilRing, chime, clang, gong, lament, pluck, rumble, strike, treasureTake, whoosh } from '../audio.js'
import { HERO_BOX, TILE, VIEW_H, VIEW_W } from '../config.js'
import {
  drawEgil,
  drawEgilBird,
  drawEgilFeather,
  drawSeaSurge,
  drawTripHammer,
  drawHoist,
  drawKingsGuard,
  drawNithhad,
  drawTongs,
  drawWeland,
  drawWinch,
} from '../render.js'
import { EGIL, HAMMER, HOIST, LANTERN, SURGE, TONGS, WAYLAND, overlap } from './constants.js'

export const waylandMethods = {
  initWayland(ents, of, lvl) {
    this.waylandOn = lvl.setting === 'wayland'
    this.wlHints = {}
    // the hoists: cages and anvils on chains, numbered by the winch that works them (+4: they start raised)
    const tops = of('hoisttop')
    this.hoists = ['hoistcage', 'hoistanvil'].flatMap((type) =>
      of(type).map((e) => {
        const link = (e.variant ?? 0) % 4
        const base = e.r * TILE
        const x = e.c * TILE
        const t = tops
          .filter((m) => (m.variant ?? 0) % 4 === link && m.c >= e.c && m.c < e.c + 3 && m.r < e.r)
          .sort((a, b) => b.r - a.r)[0]
        const top = t ? t.r * TILE : base - 4 * TILE
        const raised = (e.variant ?? 0) >= 4
        const y = raised ? top : base
        return {
          kind: type === 'hoistcage' ? 'cage' : 'anvil',
          link,
          x,
          y,
          px: x,
          py: y,
          w: HOIST.w,
          base,
          top,
          goal: y,
        }
      }),
    )
    if (this.hoists.length) this.movers.push(...this.hoists)
    this.winches = of('winch').map((e) => ({ c: e.c, r: e.r, link: (e.variant ?? 0) % 4, turn: 0, near: false }))
    this.wasUp = false
    this.wasDown = false
    // the king's guards, walking their floors with lanterns
    this.kingsGuards = of('kingsguard').map((e, i) => ({
      x: e.c * TILE + 8,
      feet: (e.r + 1) * TILE,
      dir: (e.dir ?? 1) < 0 ? -1 : 1,
      wait: 0,
      walked: (i * 70) % LANTERN.glance, // he glances back over his shoulder now and then
      look: 0,
      on: null, // the anvil he stands on, if any
    }))
    // the trip-hammers the waterwheel drives, pounding the floor below their beam
    this.hammers = of('triphammer').map((e) => {
      let r = e.r + 1
      while (r < 20 && !this.isStandable(e.c, r)) r++
      return { x: e.c * TILE, top: (e.r + 1) * TILE, floor: r * TILE, phase: (e.variant ?? 0) % 2, y: 0 }
    })
    // the sea surging into the cave
    this.surges = of('seasurge').map((e) => {
      let c1 = e.c
      while (c1 + 1 < 32 && !this.isStandable(c1 + 1, e.r) && !this.isSolid(c1 + 1, e.r)) c1++
      const floor = (e.r + 1) * TILE
      return { x0: e.c * TILE, x1: (c1 + 1) * TILE, floor, top: floor + 20, phase: (e.variant ?? 0) * 60 }
    })
    // the tongs, swinging red-hot from the beams
    this.tongs = of('tongs').map((e) => ({
      px: e.c * TILE + 8,
      py: e.r * TILE,
      len: TONGS.len + 8 * ((e.variant ?? 0) % 3),
      phase: (e.c * 37) % TONGS.period,
      a: 0,
    }))
    // Egil on the cliff, and the feathers his arrows bring down, in order
    const eg = ents.find((e) => e.type === 'egil')
    this.egil = eg ? { x: eg.c * TILE + 8, feet: (eg.r + 1) * TILE } : null
    this.egilFeathers = of('egilfeather')
      .map((e, i) => ({ order: e.variant ?? i, tx: e.c * TILE + 8, ty: (e.r + 1) * TILE - 4, i }))
      .sort((a, b) => a.order - b.order || a.i - b.i)
      .map((f, k) => ({
        ...f,
        shotAt: EGIL.first + k * EGIL.every,
        state: 'aloft',
        x: f.tx,
        y: -12,
        sea: this.code(Math.floor(f.tx / TILE), Math.floor(f.ty / TILE)) === '~', // it falls into the sea unless caught
      }))
    this.featherCount = 0
    const wl = ents.find((e) => e.type === 'weland')
    this.weland = wl ? { x: wl.c * TILE + 8, feet: (wl.r + 1) * TILE } : null
    const nk = ents.find((e) => e.type === 'nithhad')
    this.nithhad = nk ? { x: nk.c * TILE + 8, feet: (nk.r + 1) * TILE } : null
  },

  wlHint(key, text, frames = 200) {
    if (this.wlHints[key]) return
    this.wlHints[key] = true
    this.say(text, frames)
  },

  tongTip(t) {
    return { x: t.px + Math.sin(t.a) * t.len, y: t.py + Math.cos(t.a) * t.len }
  },

  /** Can a guard step to x? Floor (or a lowered anvil) under him, no wall, no hammer, no fire. */
  guardCanStep(g, x) {
    const c = Math.floor(x / TILE),
      r = g.feet / TILE
    if (c < 0 || c >= 32) return false
    if (this.isSolid(c, r - 1) || this.isSolid(c, r - 2)) return false
    if (this.hammers.some((hm) => x > hm.x - 6 && x < hm.x + HAMMER.w + 6 && hm.floor === g.feet)) return false
    if (this.isStandable(c, r) && this.behaviour(c, r) !== 'hazard') return true
    return this.hoists.some(
      (o) => o.kind === 'anvil' && o.y === g.feet && o.y === o.goal && x >= o.x - 1 && x <= o.x + o.w + 1,
    )
  },

  /** Which way a guard's lantern is pointing: back over his shoulder while he glances round. */
  guardFacing(g) {
    return g.look > 0 ? -g.dir : g.dir
  },

  /** Can a guard at g see a point (x, y)? His lantern shows the way ahead; stone and crates stop it. */
  guardSees(g, x, y) {
    const ahead = (x - g.x) * this.guardFacing(g)
    if (ahead < -2 || ahead > LANTERN.reach) return false
    if (y < g.feet - 32 || y > g.feet) return false
    const r = Math.floor(y / TILE)
    const c0 = Math.floor(Math.min(g.x, x) / TILE),
      c1 = Math.floor(Math.max(g.x, x) / TILE)
    for (let c = c0; c <= c1; c++) if (this.isSolid(c, r)) return false
    return true
  },

  updateWayland() {
    if (!this.waylandOn) return
    const h = this.hero
    const box = { l: h.x - HERO_BOX.w / 2, r: h.x + HERO_BOX.w / 2, t: h.y - HERO_BOX.h, b: h.y }
    const up = this.pressed('up'),
      down = this.pressed('down')
    const upTap = up && !this.wasUp,
      downTap = down && !this.wasDown
    this.wasUp = up
    this.wasDown = down

    // the winches: UP beside one winds its hoists the other way
    for (const w of this.winches) {
      if (w.turn > 0) w.turn--
      const near = overlap(box, { l: w.c * TILE - 2, r: w.c * TILE + 18, t: w.r * TILE - 8, b: (w.r + 1) * TILE })
      if (near && !w.near)
        this.wlHint(
          'winch',
          'A great winch. Press UP to wind it, and its chains raise or lower what hangs on them.',
          200,
        )
      w.near = near
      if (near && upTap && h.state === 'ground') {
        w.turn = 40
        clang()
        for (const o of this.hoists) {
          if (o.link !== w.link) continue
          if (this.kingsGuards.some((g) => g.on === o)) {
            this.say('The chain will not move while a guard stands on the anvil.', 140)
            continue
          }
          o.goal = o.goal === o.top ? o.base : o.top
        }
      }
    }
    // riding a cage: UP hauls it up, DOWN lets it down
    if (h.mover && h.mover.kind === 'cage' && h.state === 'ground') {
      const cg = h.mover
      if (upTap && cg.goal !== cg.top) {
        cg.goal = cg.top
        clang()
      }
      if (downTap && cg.goal !== cg.base) {
        cg.goal = cg.base
        clang()
      }
      this.wlHint('cage', 'In the cage: UP hauls it up on its chain, DOWN lets it down.', 180)
    }
    for (const o of this.hoists) {
      o.px = o.x
      o.py = o.y
      if (o.y !== o.goal) {
        const d = o.goal - o.y
        o.y += Math.sign(d) * Math.min(Math.abs(d), HOIST.speed)
        if (o.y === o.goal) anvilRing()
      }
    }

    // the guards
    for (const g of this.kingsGuards) {
      g.on = this.hoists.find((o) => o.kind === 'anvil' && o.y === g.feet && g.x > o.x && g.x < o.x + o.w) ?? null
      if (g.look > 0) {
        g.look--
        continue
      }
      if (g.wait > 0) {
        if (--g.wait === 0) g.dir = -g.dir
        continue
      }
      if (!this.guardCanStep(g, g.x + g.dir * (LANTERN.speed + 6))) {
        g.wait = LANTERN.pause
        continue
      }
      g.x += g.dir * LANTERN.speed
      if (++g.walked >= LANTERN.glance) {
        g.walked = 0
        g.look = LANTERN.look
      }
    }
    // the trip-hammers: lifted slowly by the wheel's cams, held, then dropped
    const cyc = HAMMER.lift + HAMMER.hold + HAMMER.drop + HAMMER.rest
    for (const hm of this.hammers) {
      const t = (this.tick + hm.phase * Math.floor(cyc / 2)) % cyc
      const low = hm.floor - HAMMER.h,
        high = hm.top
      let y
      if (t < HAMMER.lift) y = low + (high - low) * (t / HAMMER.lift)
      else if (t < HAMMER.lift + HAMMER.hold) y = high
      else if (t < HAMMER.lift + HAMMER.hold + HAMMER.drop)
        y = high + (low - high) * ((t - HAMMER.lift - HAMMER.hold) / HAMMER.drop)
      else y = low
      if (t === HAMMER.lift + HAMMER.hold + HAMMER.drop) anvilRing(0.06)
      hm.y = y
    }
    // the sea in the cave: calm, then surging in, then draining away
    const scyc = SURGE.calm + SURGE.rise + SURGE.high + SURGE.fall
    for (const sg of this.surges) {
      const t = (this.tick + sg.phase) % scyc
      const low = sg.floor + 20,
        high = sg.floor - SURGE.over
      let k = 0
      if (t < SURGE.calm) k = 0
      else if (t < SURGE.calm + SURGE.rise) k = (t - SURGE.calm) / SURGE.rise
      else if (t < SURGE.calm + SURGE.rise + SURGE.high) k = 1
      else k = 1 - (t - SURGE.calm - SURGE.rise - SURGE.high) / SURGE.fall
      sg.top = low + (high - low) * k
      if (t === SURGE.calm) {
        whoosh()
        if (Math.abs(h.x - (sg.x0 + sg.x1) / 2) < 120 && h.y > sg.floor - 120)
          this.wlHint('surge', 'The sea comes surging into the cave. Get up onto the ledges until it drains away.', 180)
      }
    }
    // the tongs
    for (const t of this.tongs) {
      t.a = TONGS.swing * Math.sin(((this.tick + t.phase) / TONGS.period) * Math.PI * 2)
    }

    // Egil's arrows and the feathers
    for (const f of this.egilFeathers) {
      if (f.state === 'aloft' && this.tick >= f.shotAt) {
        f.state = 'falling'
        f.y = -10
        if (this.egil) pluck()
        if (this.featherCount === 0 && f.shotAt === EGIL.first)
          this.wlHint(
            'egil',
            'On the cliff Egil shoots a bird for his brother. Gather the feathers as they fall, and bring them all to Weland.',
            240,
          )
      }
      if (f.state === 'falling' && f.sea && f.y >= EGIL.sea - 4) {
        // the sea takes it, and Egil must shoot another
        f.state = 'aloft'
        f.y = -12
        f.shotAt = Math.max(this.tick, ...this.egilFeathers.map((o) => o.shotAt)) + EGIL.every
        this.say('The sea takes the feather. Egil will have to shoot another.', 160)
        continue
      }
      if (f.state === 'falling') {
        f.y += EGIL.fall
        f.x = f.tx + Math.sin(f.y / 14) * 10 * Math.min(1, (f.ty - f.y) / 60)
        if (!f.sea && f.y >= f.ty) {
          f.y = f.ty
          f.x = f.tx
          f.state = 'rest'
        }
      }
      if (
        (f.state === 'falling' || f.state === 'rest') &&
        overlap(box, { l: f.x - 5, r: f.x + 5, t: f.y - 8, b: f.y + 4 })
      ) {
        f.state = 'got'
        this.featherCount++
        treasureTake()
        const left = this.egilFeathers.length - this.featherCount
        if (left === 0) this.say('That is every feather. Bring them to Weland at his forge.', 200)
        else if (this.featherCount === 1) this.say('A feather from Egil\u2019s bird. Weland will need every one.', 150)
      }
    }
    // Weland at his forge
    const W = this.weland
    if (W && overlap(box, { l: W.x - 12, r: W.x + 12, t: W.feet - 30, b: W.feet })) {
      if (this.featherCount >= this.egilFeathers.length) {
        this.status = 'cutscene'
        this.scene = { t: 0, kind: 'wayland' }
        gong()
        this.say('Sally brings Weland the feathers.', 160)
        return
      }
      this.wlHint(
        'weland',
        'Weland, lamed by the king\u2019s order, works at his forge for Nithhad alone. He needs every feather Egil brings down.',
        220,
      )
    }
    if (this.tick === 30)
      this.wlHint(
        'start',
        'Nithhad\u2019s island smithy. Beware the guards: if a lantern finds her, she is taken.',
        200,
      )
  },

  dangerWayland(h) {
    if (!this.waylandOn) return false
    const box = { l: h.x - 4, r: h.x + 4, t: h.y - 26, b: h.y - 1 }
    const die = (text) => {
      this.die()
      this.say(text, 160)
      return true
    }
    for (const g of this.kingsGuards) {
      if (overlap(box, { l: g.x - 5, r: g.x + 5, t: g.feet - LANTERN.h, b: g.feet }))
        return die('She walks into one of the king\u2019s guards, and he seizes her.')
      if (this.guardSees(g, h.x, h.y - 14)) {
        rumble()
        return die('The lantern finds her, and the king\u2019s guards seize her.')
      }
    }
    for (const hm of this.hammers)
      if (h.y <= hm.floor && overlap(box, { l: hm.x + 2, r: hm.x + HAMMER.w - 2, t: hm.y, b: hm.y + HAMMER.h }))
        return die('The great hammer comes down on her.')
    for (const sg of this.surges)
      if (h.x > sg.x0 && h.x < sg.x1 && h.y > sg.top + 6) return die('The sea comes into the cave and takes her.')
    for (const t of this.tongs) {
      const tip = this.tongTip(t)
      // the hot jaws: the last part of the tongs
      for (let u = 0.55; u <= 1.001; u += 0.15) {
        const x = t.px + (tip.x - t.px) * u,
          y = t.py + (tip.y - t.py) * u
        if (x > box.l - 4 && x < box.r + 4 && y > box.t - 3 && y < box.b + 3) return die('The red-hot tongs catch her.')
      }
    }
    for (const o of this.hoists) {
      // a hoist coming down on her
      if (o.y > o.py && h.mover !== o && box.r > o.x + 2 && box.l < o.x + o.w - 2) {
        const bottom = o.y + (o.kind === 'anvil' ? 14 : 6)
        if (bottom > box.t && o.y < box.b)
          return die(o.kind === 'anvil' ? 'The anvil comes down on her.' : 'The cage comes down on her.')
      }
    }
    return false
  },

  // ------------------------------------------------------------------ drawing in play

  drawWaylandBack(ctx, f) {
    if (!this.waylandOn) return
    const sc = this.scene?.kind === 'wayland'
    // the sea-cave inside the cliff, dark
    ctx.fillStyle = '#100c0a'
    for (let r = 7; r < 18; r++)
      for (let c = 0; c < 5; c++) if (this.code(c, r) === '.') ctx.fillRect(c * TILE, r * TILE, TILE, TILE)
    for (const w of this.winches) drawWinch(ctx, w.c * TILE + 8, (w.r + 1) * TILE, w.turn, f)
    for (const o of this.hoists) drawHoist(ctx, o.kind, o.x, o.y, o.w, f)
    for (const hm of this.hammers) drawTripHammer(ctx, hm.x, hm.top, hm.y, HAMMER.w, HAMMER.h, f)
    if (this.egil) drawEgil(ctx, this.egil.x, this.egil.feet, f, this.egilDraw(sc))
    if (this.weland && !sc) drawWeland(ctx, this.weland.x, this.weland.feet, f, 'forge')
    if (this.nithhad && sc && this.scene.t >= WAYLAND.king)
      drawNithhad(ctx, this.nithhad.x, this.nithhad.feet, f, Math.min(1, (this.scene.t - WAYLAND.king) / 40))
    // the bird falling to Egil's arrow, over the feather that is just loosed
    for (const fe of this.egilFeathers) {
      if (fe.state === 'falling' && fe.y < 60) drawEgilBird(ctx, fe.tx, 14 + fe.y * 0.6, f, fe.y)
    }
  },

  /** Egil's pose: drawing his bow as each shot comes, or (in the ending) at the king's word. */
  egilDraw(sc) {
    if (sc) {
      const t = this.scene.t - WAYLAND.shoot
      return t >= -30 && t < 50 ? Math.min(1, (t + 30) / 30) : 0
    }
    const next = this.egilFeathers.find((fe) => fe.state === 'aloft')
    if (!next) return 0
    const d = next.shotAt - this.tick
    return d >= 0 && d < 30 ? 1 - d / 30 : 0
  },

  drawWaylandFront(ctx, f) {
    if (!this.waylandOn) return
    for (const g of this.kingsGuards)
      drawKingsGuard(ctx, g.x, g.feet, this.guardFacing(g), f, g.wait > 0 || g.look > 0, LANTERN.reach)
    for (const sg of this.surges) drawSeaSurge(ctx, sg.x0, sg.x1, sg.top, sg.floor + 24, f)
    for (const t of this.tongs) drawTongs(ctx, t.px, t.py, t.a, t.len, f)
    for (const fe of this.egilFeathers)
      if (fe.state === 'falling' || fe.state === 'rest') drawEgilFeather(ctx, fe.x, fe.y, f, fe.state === 'falling')
  },

  hudWayland(counters) {
    if (!this.waylandOn || !this.egilFeathers.length) return
    counters.push(`FEATHERS ${this.featherCount}/${this.egilFeathers.length}`)
  },

  // ------------------------------------------------------------------ the ending

  /** Where Weland is in the ending: at the forge, then up into the air, then away west over the sea. */
  welandFlight(t) {
    const S = WAYLAND
    const W = this.weland ?? { x: 480, feet: 256 }
    const hover = { x: 440, y: 90 }
    if (t < S.rise) return { x: W.x, y: W.feet, fly: false }
    if (t < S.rise + 160) {
      const u = (t - S.rise) / 160
      const e = 0.5 - 0.5 * Math.cos(u * Math.PI)
      return { x: W.x + (hover.x - W.x) * e, y: W.feet + (hover.y - W.feet) * e + Math.sin(u * 9) * 4, fly: true }
    }
    if (t < S.away) return { x: hover.x + Math.sin(t / 40) * 6, y: hover.y + Math.sin(t / 17) * 3, fly: true }
    const u = (t - S.away) / 180
    return { x: hover.x - u * 520, y: hover.y - u * 60 + Math.sin(t / 9) * 3, fly: true }
  },

  updateWaylandScene(sc) {
    const S = WAYLAND
    if (sc.t === S.wings) {
      strike()
      this.say('Weland works the feathers into wings, as fine as anything he ever forged.', 210)
    }
    if (sc.t > S.wings && sc.t < S.rise && sc.t % 24 === 0) anvilRing()
    if (sc.t === S.rise) {
      whoosh()
      this.say('He puts them on, and rises into the air, laughing.', 200)
    }
    if (sc.t === S.king) this.say('King Nithhad comes out, and from the air Weland tells him what he has done.', 190)
    if (sc.t === S.tells)
      this.say(
        'He killed the king\u2019s two sons, and set their skulls in silver as cups for the king\u2019s table. And Beadohild, the king\u2019s daughter, is with child by him, though she never willed it.',
        240,
      )
    if (sc.t === S.shoot) {
      this.say(
        'The king commands Egil to shoot him down. Egil aims, as Weland told him, at the bladder of blood beneath his arm.',
        190,
      )
    }
    if (sc.t === S.shoot + 50) pluck()
    if (sc.t === S.away) {
      chime(1)
      this.say('The blood falls, the king believes him dead, and Weland flies away over the sea.', 190)
    }
    if (sc.t === S.end) lament()
    if (sc.t >= S.text + S.read) this.status = 'won'
  },

  drawWaylandScene(ctx) {
    const t = this.scene.t,
      S = WAYLAND,
      f = this.frame
    const p = this.welandFlight(t)
    if (!p.fly)
      drawWeland(
        ctx,
        p.x,
        p.y,
        f,
        t >= S.wings ? 'wings' : 'forge',
        t >= S.wings ? Math.min(1, (t - S.wings) / 180) : 0,
      )
    else drawWeland(ctx, p.x, p.y, f, 'fly', 1)
    // Egil's arrow, and the blood from the bladder
    if (this.egil && t >= S.shoot + 50 && t < S.shoot + 90) {
      const u = (t - S.shoot - 50) / 40
      const ax = this.egil.x + (p.x - this.egil.x) * u,
        ay = this.egil.feet - 24 + (p.y - 20 - this.egil.feet + 24) * u
      ctx.fillStyle = '#d8d0b8'
      ctx.fillRect(Math.round(ax) - 4, Math.round(ay), 8, 1)
    }
    if (t >= S.shoot + 90 && t < S.away + 120) {
      const k = (t - S.shoot - 90) / 120
      ctx.fillStyle = `rgba(150,20,20,${Math.max(0, 0.9 - k * 0.5)})`
      for (let i = 0; i < 6; i++) {
        const dy = ((t - S.shoot - 90) * 1.6 + i * 22) % 200
        ctx.fillRect(Math.round(p.x - 2 + Math.sin(i * 3) * 4), Math.round(p.y - 16 + dy), 2, 4)
      }
    }
    let dark = 0
    if (t >= S.done && t < S.end) dark = (t - S.done) / (S.end - S.done)
    else if (t >= S.end) dark = 1
    if (dark > 0) {
      ctx.fillStyle = `rgba(4,4,6,${dark})`
      ctx.fillRect(0, 0, VIEW_W, VIEW_H)
    }
    if (t >= S.end + 20) {
      const a = (d) => Math.min(1, Math.max(0, (t - S.end - d) / 60))
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      ctx.font = 'italic 15px Almendra, serif'
      ctx.globalAlpha = a(20)
      ctx.fillStyle = '#d8d4c8'
      ctx.fillText('Weland knew exile and misery, and the winter\u2019s cold,', VIEW_W / 2, VIEW_H / 2 - 100)
      ctx.fillText('when Nithhad laid fetters on him.', VIEW_W / 2, VIEW_H / 2 - 82)
      ctx.globalAlpha = a(120)
      ctx.font = 'italic 17px Almendra, serif'
      ctx.fillStyle = '#c8b070'
      ctx.fillText('That passed away; so may this.', VIEW_W / 2, VIEW_H / 2 - 54)
      ctx.globalAlpha = a(260)
      ctx.font = 'italic 15px Almendra, serif'
      ctx.fillStyle = '#d8d4c8'
      ctx.fillText('Beadohild grieved less for her brothers\u2019 death', VIEW_W / 2, VIEW_H / 2 - 10)
      ctx.fillText('than for her own trouble, when she knew she was with child.', VIEW_W / 2, VIEW_H / 2 + 8)
      ctx.globalAlpha = a(380)
      ctx.font = 'italic 17px Almendra, serif'
      ctx.fillStyle = '#c8b070'
      ctx.fillText('That passed away; so may this.', VIEW_W / 2, VIEW_H / 2 + 36)
      ctx.globalAlpha = 1
    }
  },
}
