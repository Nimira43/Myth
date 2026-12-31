// Myth — test-play mode. Manic Miner–style rules:
//  • fixed-arc jumps: direction is locked at take-off
//  • walking off a ledge drops you straight down
//  • falling too far kills you (PHYSICS.fatalFallTiles)
//  • the exit opens when the level is solved: every relic collected and, if
//    the level has thrones, every pomegranate seed offered there
//  • guardians and deadly water kill you; the screen then resets
//
// Set pieces: Charon's ferry (a moving platform that costs an obol per
// crossing), shades (drift up and down through platforms), and Cerberus
// (chained; lunges only when Sally heads for the exit, then rests).

import { lyrePhrase, thunder, unlockAudio } from '../audio.js'
import { HERO_BOX, ROWS, SKELETON_BOX, TILE } from '../config.js'
import { cloneLevel, ferryRoute } from '../level.js'
import { WHEEL_R, createWeather, updateWeather } from '../render.js'
import {
  ARA,
  ASCENT,
  BOULDER,
  CERBERUS,
  GIFTS,
  HES,
  KEYS,
  MEDUSA,
  MINOTAUR,
  LAMENT,
  ODY,
  PLENTY,
  WINGS,
  NAMING,
  LEAPS,
  KNOWLEDGE,
  DROWNING,
  GODDEU,
  SPOILS,
  MERE,
  BARROW,
  WAYLAND,
  LINDEN,
  RA,
  ROAR,
  SCENE,
  SHADE_BOX,
  WGH,
  WHEEL_SPIN,
  overlap,
} from './constants.js'

import { worldMethods } from './world.js'
import { heroMethods } from './hero.js'
import { underworldMethods } from './underworld.js'
import { tartarusMethods } from './tartarus.js'
import { orpheusMethods } from './orpheus.js'
import { labyrinthMethods } from './labyrinth.js'
import { gorgonsMethods } from './gorgons.js'
import { forgeMethods } from './forge.js'
import { straitMethods } from './strait.js'
import { tapestryMethods } from './tapestry.js'
import { gardenMethods } from './garden.js'
import { templeMethods } from './temple.js'
import { barqueMethods } from './barque.js'
import { osirisMethods } from './osiris.js'
import { unasMethods } from './unas.js'
import { taraMethods } from './tara.js'
import { dagdaMethods } from './dagda.js'
import { moyleMethods } from './moyle.js'
import { culannMethods } from './culann.js'
import { leapsMethods } from './leaps.js'
import { segaisMethods } from './segais.js'
import { gwaelodMethods } from './gwaelod.js'
import { goddeuMethods } from './goddeu.js'
import { annwnMethods } from './annwn.js'
import { mereMethods } from './mere.js'
import { barrowMethods } from './barrow.js'
import { waylandMethods } from './wayland.js'
import { lindenMethods } from './linden.js'
import { scenesMethods } from './scenes.js'
import { drawMethods } from './draw.js'

export class Game {
  constructor(level, zone, sprites, { onExit }) {
    this.source = cloneLevel(level)
    this.zone = zone
    this.sprites = sprites
    this.onExit = onExit
    this.held = new Set()
    this.deaths = 0
    this.frame = 0
    this.setting = this.source.setting ?? 'storm'
    this.weather = createWeather(
      7,
      [
        'underworld',
        'labyrinth',
        'ascent',
        'forge',
        'loom',
        'garden',
        'temple',
        'duat',
        'abydos',
        'pyramid',
        'tara',
        'dagda',
        'moyle',
        'culann',
        'leaps',
        'segais',
        'annwn',
        'mere',
        'barrow',
        'wayland',
        'linden',
      ].includes(this.setting)
        ? this.setting
        : 'storm',
    )
    this.lyreT = 60
    this.intro = { t: 0 } // the title card, shown once when the level starts
    unlockAudio()
    this.reset()
  }

  // ------------------------------------------------------------ setup
  reset() {
    const lvl = cloneLevel(this.source)
    const ents = lvl.entities
    const of = (type) => ents.filter((e) => e.type === type)
    this.tiles = lvl.tiles
    this.crumble = new Map()
    const spawn = ents.find((e) => e.type === 'spawn') ?? { c: 2, r: ROWS - 2 }
    this.hero = {
      x: spawn.c * TILE + TILE / 2,
      y: (spawn.r + 1) * TILE,
      dir: 1,
      state: 'ground',
      vy: 0,
      jumpDir: 0,
      peakY: 0,
      airT: 0,
      t: 0,
      moving: false,
    }
    this.items = [...of('relic'), ...of('seed'), ...of('obol'), ...of('labrys'), ...GIFTS.flatMap((t) => of(t))].map(
      (e) => ({ ...e, got: false }),
    )
    this.statues = of('statue')
    this.medusas = of('medusa').map((e) => ({
      x: e.c * TILE + TILE,
      y: (e.r + 1) * TILE,
      dir: (e.dir ?? -1) < 0 ? -1 : 1,
      state: 'rest',
      timer: MEDUSA.rest,
      t: 0,
    }))
    this.scene = null
    this.torches = of('torch')
    this.obols = 0
    this.seedsTotal = of('seed').length
    this.thrones = ents.find((e) => e.type === 'thrones') ?? null
    this.offered = false
    this.exit = ents.find((e) => e.type === 'exit') ?? null

    this.skeletons = of('skeleton').map((e) => ({
      x: e.c * TILE + TILE / 2,
      y: (e.r + 1) * TILE,
      dir: e.dir ?? 1,
      vy: 0,
      t: 0,
    }))
    this.shades = of('shade').map((e) => ({ x: e.c * TILE + TILE / 2, y: (e.r + 1) * TILE, dir: e.dir ?? 1, t: 0 }))
    this.ferries = of('ferry').map((e) => {
      const route = ferryRoute(lvl, e) ?? [e.c, e.c]
      const minX = route[0] * TILE,
        maxX = route[1] * TILE
      const x = Math.max(minX, Math.min(maxX, e.c * TILE))
      return {
        x,
        deckY: (e.r + 1) * TILE,
        minX,
        maxX,
        vx: 0,
        dir: x - minX <= maxX - x ? 1 : -1, // the prow points the way it will next sail
        boardT: 0,
        waitForLeave: false,
        warned: false,
      }
    })
    this.cerberi = of('cerberus').map((e) => {
      const post = e.c * TILE + TILE
      return {
        post,
        x: post,
        y: (e.r + 1) * TILE,
        home: (e.dir ?? -1) < 0 ? -1 : 1,
        dir: (e.dir ?? -1) < 0 ? -1 : 1,
        state: 'guard',
        timer: 0,
        t: 0,
      }
    })

    this.initTartarus(ents, of, lvl)
    this.initAscent(ents, of, lvl)
    this.initThread(ents, of, lvl)
    this.initForge(ents, of, lvl)
    this.initStrait(ents, of, lvl)
    this.initHall(ents, of, lvl)
    this.initGarden(ents, of, lvl)
    this.initTemple(ents, of, lvl)
    this.initLoom(ents, of, lvl)
    this.initBarque(ents, of, lvl)
    this.initOsiris(ents, of, lvl)
    this.initUnas(ents, of, lvl)
    this.initTara(ents, of, lvl)
    this.initDagda(ents, of, lvl)
    this.initMoyle(ents, of, lvl)
    this.initCulann(ents, of, lvl)
    this.initLeaps(ents, of, lvl)
    this.initSegais(ents, of, lvl)
    this.initGwaelod(ents, of, lvl)
    this.initGoddeu(ents, of, lvl)
    this.initAnnwn(ents, of, lvl)
    this.initMere(ents, of, lvl)
    this.initBarrow(ents, of, lvl)
    this.initWayland(ents, of, lvl)
    this.initLinden(ents, of, lvl)

    this.msg = null
    this.thronesWarned = false
    this.exitWarned = false
    this.status = 'playing'
    this.timer = 0
  }

  get collected() {
    const got = (type) => this.items.filter((i) => i.type === type && i.got).length
    const all = (type) => this.items.filter((i) => i.type === type).length
    return {
      relics: got('relic'),
      relicsTotal: all('relic'),
      seeds: got('seed'),
      axes: got('labrys'),
      axesTotal: all('labrys'),
      fruit: this.fruits.filter((f) => f.got).length,
      fruitTotal: this.fruits.length,
      gifts: this.items.filter((i) => GIFTS.includes(i.type) && i.got).length,
      giftsTotal: this.items.filter((i) => GIFTS.includes(i.type)).length,
    }
  }

  has(type) {
    return this.items.some((i) => i.type === type && i.got)
  }

  get exitOpen() {
    const c = this.collected
    if (c.relics < c.relicsTotal) return false
    if (c.axes < c.axesTotal) return false
    if (c.fruit < c.fruitTotal) return false
    if (c.gifts < c.giftsTotal) return false
    if (this.eury && this.eury.lost) return false
    if (this.thread && this.thread.broken) return false
    if (this.forge && !this.forged) return false
    if (this.thrones) return this.offered
    return c.seeds >= this.seedsTotal
  }

  say(text, frames = 180) {
    this.msg = { text, t: frames, max: frames }
  }

  // ------------------------------------------------------------ input
  keyDown(e) {
    unlockAudio()
    if (e.code === 'Escape') {
      this.onExit()
      return
    }
    if (this.intro && this.intro.t > 20) {
      this.intro = null
      return
    } // any key dismisses the title card
    if (e.code === 'KeyR') {
      this.reset()
      return
    }
    if (this.status === 'cutscene' && (e.code === 'Enter' || e.code === 'Space') && this.scene.t > 30) {
      this.status = 'won'
      this.scene.t =
        this.scene.kind === 'odysseus'
          ? ODY.text + 60
          : this.scene.kind === 'arachne'
            ? ARA.text + 60
            : this.scene.kind === 'hesperides'
              ? HES.text + 60
              : this.scene.kind === 'weighing'
                ? WGH.text + 60
                : this.scene.kind === 'ra'
                  ? RA.text + 60
                  : this.scene.kind === 'lament'
                    ? LAMENT.text + 60
                    : this.scene.kind === 'ascent'
                      ? ASCENT.text + 60
                      : this.scene.kind === 'roar'
                        ? ROAR.text + 60
                        : this.scene.kind === 'plenty'
                          ? PLENTY.text + 60
                          : this.scene.kind === 'wings'
                            ? WINGS.text + 60
                            : this.scene.kind === 'naming'
                              ? NAMING.text + 60
                              : this.scene.kind === 'leap'
                                ? LEAPS.text + 60
                                : this.scene.kind === 'knowledge'
                                  ? KNOWLEDGE.text + 60
                                  : this.scene.kind === 'drowning'
                                    ? DROWNING.text + 60
                                    : this.scene.kind === 'goddeu'
                                      ? GODDEU.text + 60
                                      : this.scene.kind === 'spoils'
                                        ? SPOILS.text + 60
                                        : this.scene.kind === 'mere'
                                          ? MERE.text + 60
                                          : this.scene.kind === 'barrow'
                                            ? BARROW.text + 60
                                            : this.scene.kind === 'wayland'
                                              ? WAYLAND.text + 60
                                              : this.scene.kind === 'linden'
                                                ? LINDEN.text + 60
                                                : SCENE.text
      return
    }
    if (e.code === 'Enter' && this.status === 'won') {
      this.deaths = 0
      this.reset()
      return
    }
    this.held.add(e.code)
    if (Object.values(KEYS).flat().includes(e.code)) e.preventDefault()
  }

  keyUp(e) {
    this.held.delete(e.code)
  }

  pressed(action) {
    return KEYS[action].some((k) => this.held.has(k))
  }

  // ------------------------------------------------------------ update
  update() {
    this.frame++
    updateWeather(this.weather, () => thunder())
    if (this.msg && --this.msg.t <= 0) this.msg = null
    if (this.intro) {
      if (++this.intro.t > 300) this.intro = null
      return
    }
    if (this.status === 'dead') {
      if (++this.timer > 70) this.reset()
      return
    }
    if (this.status === 'lost') {
      this.eury.fade = Math.min(1, this.eury.fade + 0.015)
      if (++this.timer > 150) this.reset()
      return
    }
    if (this.status === 'farewell') {
      this.eury.fade = Math.min(1, this.eury.fade + 0.008)
      if (++this.timer > 220) this.status = 'won'
      return
    }
    if (this.status === 'stone') {
      if (++this.timer > 100) this.reset()
      return
    }
    if (this.status === 'cutscene') {
      this.updateScene()
      return
    }
    if (this.status === 'won') return
    if (this.setting === 'ascent' && --this.lyreT <= 0) {
      lyrePhrase()
      this.lyreT = 170 + Math.floor(Math.random() * 120)
    }

    this.tick++
    this.updateFerries()
    this.updateStrait()
    this.updateBarque()
    this.updateOsiris()
    this.updateUnas()
    this.updateTara()
    this.updateDagda()
    this.updateMoyle()
    this.updateCulann()
    this.updateLeaps()
    this.updateSegais()
    this.updateGwaelod()
    this.updateGoddeu()
    this.updateAnnwn()
    this.updateMere()
    this.updateBarrow()
    this.updateWayland()
    this.updateLinden()
    this.updateMovers()
    this.updateHero()
    this.updateSkeletons()
    this.updateShades()
    this.updateCerberi()
    this.updateMinotaurs()
    this.updateThread()
    this.updateFruit()
    this.updateSisyphi()
    for (const w of this.wheels) w.angle += WHEEL_SPIN * w.dir
    this.updateEurydice()
    this.updateMedusas()
    this.updateForge()
    this.updateHall()
    this.updateGarden()
    this.updateTemple()
    this.checkPickupsAndDanger()
  }

  checkPickupsAndDanger() {
    const h = this.hero
    const box = { l: h.x - HERO_BOX.w / 2, r: h.x + HERO_BOX.w / 2, t: h.y - HERO_BOX.h, b: h.y }

    for (const it of this.items) {
      if (it.got) continue
      const ib = { l: it.c * TILE + 3, r: it.c * TILE + 13, t: it.r * TILE + 2, b: it.r * TILE + 14 }
      if (overlap(box, ib)) {
        it.got = true
        if (it.type === 'obol') {
          this.obols++
          this.say('An obol: the ferryman’s fare.', 120)
        }
        if (it.type === 'seed') {
          const n = this.collected.seeds
          this.say(
            n === this.seedsTotal
              ? 'The last seed. Take them to the thrones.'
              : `A pomegranate seed (${n} of ${this.seedsTotal}).`,
            120,
          )
        }
      }
    }

    for (const f of this.fruits) {
      if (f.got) continue
      if (overlap(box, { l: f.x - 5, r: f.x + 5, t: f.y - 6, b: f.y + 5 })) {
        f.got = true
        const c = this.collected
        this.say(
          c.fruit === c.fruitTotal
            ? 'The last of the fruit Tantalus can never reach.'
            : `A fruit Tantalus will never taste (${c.fruit} of ${c.fruitTotal}).`,
          140,
        )
      }
    }

    // offering at the thrones
    if (this.thrones && !this.offered) {
      const t = this.thrones
      const tb = { l: t.c * TILE + 4, r: (t.c + 3) * TILE - 4, t: (t.r - 1) * TILE, b: (t.r + 1) * TILE }
      if (overlap(box, tb)) {
        if (this.collected.seeds >= this.seedsTotal) {
          this.offered = true
          this.say('The thrones accept the seeds of Persephone. Far below, the gates unseal.', 240)
        } else if (!this.thronesWarned) {
          this.thronesWarned = true
          const left = this.seedsTotal - this.collected.seeds
          this.say(`The thrones wait for ${left} more pomegranate seed${left === 1 ? '' : 's'}.`)
        }
      } else {
        this.thronesWarned = false
      }
    }

    if (this.pickupsBarque(h, box)) return
    if (this.pickupsOsiris(h, box)) return
    if (this.pickupsUnas(h, box)) return
    if (this.pickupsTara(h, box)) return
    if (this.pickupsDagda(h, box)) return
    if (this.pickupsMoyle(h, box)) return
    if (this.pickupsCulann(h, box)) return
    if (this.pickupsLeaps(h, box)) return
    if (this.pickupsSegais(h, box)) return
    if (this.pickupsGoddeu(h, box)) return
    if (this.pickupsTemple(h, box)) return
    if (this.pickupsGarden(h, box)) return
    if (this.pickupsHall(h, box)) return
    if (this.pickupsStrait(h, box)) return
    if (this.pickupsForge(h, box)) return
    // deadly tiles (shrink the box a little so grazing an edge is fair)
    const inner = { l: box.l + 2, r: box.r - 2, t: box.t + 4, b: box.b - 2 }
    for (let r = Math.floor(inner.t / TILE); r <= Math.floor(inner.b / TILE); r++) {
      for (let c = Math.floor(inner.l / TILE); c <= Math.floor(inner.r / TILE); c++) {
        if (this.behaviour(c, r) === 'hazard') {
          this.die()
          return
        }
      }
    }

    for (const s of this.skeletons) {
      const sb = {
        l: s.x - SKELETON_BOX.w / 2 + 2,
        r: s.x + SKELETON_BOX.w / 2 - 2,
        t: s.y - SKELETON_BOX.h + 4,
        b: s.y,
      }
      if (overlap(inner, sb)) {
        this.die()
        return
      }
    }
    for (const s of this.shades) {
      const sb = { l: s.x - SHADE_BOX.w / 2, r: s.x + SHADE_BOX.w / 2, t: s.y - SHADE_BOX.h, b: s.y - 2 }
      if (overlap(inner, sb)) {
        this.die()
        return
      }
    }
    for (const s of this.sisyphi) {
      const b = s.boulder
      if (
        b &&
        overlap(inner, { l: b.x - BOULDER.r + 1, r: b.x + BOULDER.r - 1, t: b.y - BOULDER.r + 1, b: b.y + BOULDER.r })
      ) {
        this.die()
        return
      }
    }
    for (const w of this.wheels) {
      for (let k = 0; k < 3; k++) {
        const a = w.angle + (k * Math.PI * 2) / 3
        const fx = w.cx + Math.cos(a) * WHEEL_R,
          fy = w.cy + Math.sin(a) * WHEEL_R
        if (overlap(inner, { l: fx - 4, r: fx + 4, t: fy - 5, b: fy + 3 })) {
          this.die()
          return
        }
      }
    }
    for (const m of this.medusas) {
      if (overlap(inner, { l: m.x - MEDUSA.w / 2, r: m.x + MEDUSA.w / 2, t: m.y - MEDUSA.h, b: m.y })) {
        this.die()
        return
      }
    }
    for (const m of this.minotaurs) {
      const mb = { l: m.x - MINOTAUR.w / 2, r: m.x + MINOTAUR.w / 2, t: m.y - MINOTAUR.h + 4, b: m.y }
      if (overlap(inner, mb)) {
        this.die()
        return
      }
    }
    if (this.dangerBarque(h, inner)) return
    if (this.dangerOsiris(h, inner)) return
    if (this.dangerUnas(h, inner)) return
    if (this.dangerTara(h, inner)) return
    if (this.dangerDagda(h, inner)) return
    if (this.dangerMoyle(h, inner)) return
    if (this.dangerCulann(h, inner)) return
    if (this.dangerLeaps(h, inner)) return
    if (this.dangerSegais(h, inner)) return
    if (this.dangerGwaelod(h, inner)) return
    if (this.dangerGoddeu(h)) return
    if (this.dangerAnnwn(h)) return
    if (this.dangerMere(h)) return
    if (this.dangerBarrow(h)) return
    if (this.dangerWayland(h)) return
    if (this.dangerLinden(h)) return
    if (this.dangerTemple(h, inner)) return
    if (this.dangerGarden(h, inner)) return
    if (this.dangerHall(h, inner)) return
    if (this.dangerStrait(h, inner)) return
    if (this.dangerForge(h, inner)) return
    for (const cb of this.cerberi) {
      const half = CERBERUS.w / 2
      const cbx = { l: cb.x - half + 2, r: cb.x + half - 2, t: cb.y - CERBERUS.h, b: cb.y }
      if (overlap(inner, cbx)) {
        this.die()
        return
      }
    }

    if (this.exit) {
      const eb = {
        l: this.exit.c * TILE + 8,
        r: this.exit.c * TILE + 24,
        t: (this.exit.r - 1) * TILE + 8,
        b: (this.exit.r + 1) * TILE,
      }
      if (overlap(box, eb)) {
        if (this.exitOpen && this.eury) {
          // at the threshold she stops, as the myth says she must
          this.status = 'farewell'
          this.timer = 0
          this.say(
            'At the threshold Eurydice stops. \u201cFarewell,\u201d she whispers, and the dark takes her back.',
            240,
          )
        } else if (this.exitOpen && this.source.cutscene === 'perseus') {
          this.status = 'cutscene'
          this.scene = { t: 0 }
          this.say('Sally lays the three gifts on the stone, and slips away.', 120)
        } else if (this.exitOpen) this.status = 'won'
        else if (!this.exitWarned && this.thread) {
          this.exitWarned = true
          const c = this.collected
          if (c.axes < c.axesTotal) this.say('The double axes still lie somewhere in the dark.')
          else if (this.thread.broken) this.say('Without the whole thread, the way out cannot be found.')
        }
      } else {
        this.exitWarned = false
      }
    }
  }

  die() {
    if (this.status !== 'playing') return
    this.status = 'dead'
    this.timer = 0
    this.deaths++
  }
}

// Each myth's systems live in their own file; they are mixed into the Game class here.
for (const methods of [
  worldMethods,
  heroMethods,
  underworldMethods,
  tartarusMethods,
  orpheusMethods,
  labyrinthMethods,
  gorgonsMethods,
  forgeMethods,
  straitMethods,
  tapestryMethods,
  gardenMethods,
  templeMethods,
  barqueMethods,
  osirisMethods,
  unasMethods,
  taraMethods,
  dagdaMethods,
  moyleMethods,
  culannMethods,
  leapsMethods,
  segaisMethods,
  gwaelodMethods,
  goddeuMethods,
  annwnMethods,
  mereMethods,
  barrowMethods,
  waylandMethods,
  lindenMethods,
  scenesMethods,
  drawMethods,
])
  Object.defineProperties(Game.prototype, Object.getOwnPropertyDescriptors(methods))
