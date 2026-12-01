import { TILE, COLS, ROWS, VIEW_W, VIEW_H, HUD_H, PHYSICS, HERO_BOX, SKELETON_BOX, SKELETON_SPEED } from '../config.js'
import { TILE_BY_CODE, EMPTY } from '../tiles.js'
import {
  drawBackdrop,
  drawTiles,
  drawExit,
  drawRelic,
  drawSeed,
  drawObol,
  drawLabrys,
  drawTorch,
  drawThrones,
  drawFerry,
  drawCerberus,
  drawFruit,
  drawBoulder,
  drawWheel,
  drawTantalus,
  WHEEL_R,
  drawGift,
  drawStatue,
  drawMedusa,
  drawGaze,
  drawShip,
  drawDarkness,
  drawThread,
  createWeather,
  updateWeather,
  drawWeatherBack,
  drawWeatherFront,
  drawLift,
  drawGear,
  drawGong,
  drawGeyser,
  GEYSER,
  drawIngot,
  drawIngotBar,
  drawForge,
  METALS,
  SEA,
  SEA_DRAIN,
  SEA_SURGE,
  seaLevel,
  seaPhase,
  SONG_RANGE,
  SCYLLA,
  scyllaAnchor,
  headReach,
  headPos,
  drawSea,
  drawShipDeck,
  drawRope,
  drawRopeCoil,
  drawWax,
  drawSiren,
  drawScyllaCave,
  drawScyllaHead,
  drawOar,
  drawOarOnDeck,
  drawOarCarried,
  STARLIGHT,
  LADON,
  BRAMBLE,
  ATLAS,
  drawStarlightRun,
  drawDial,
  drawBramble,
  drawApple,
  drawAppleAt,
  drawPedestal,
  drawLadon,
  drawBreath,
  drawHesperis,
  drawTreeCrown,
  BAND,
  SPIDER,
  spiderReach,
  drawBandRun,
  drawSpider,
  drawShuttle,
  drawSpool,
  drawSpoolAt,
  drawLoom,
  drawArachneFigure,
  drawAthena,
  drawLoomWindowFlash,
} from '../render.js'
import {
  unlockAudio,
  thunder,
  lyrePhrase,
  lyreLament,
  hiss,
  stoneCrack,
  waves,
  gong,
  clang,
  whoosh,
  sirenPhrase,
  yelp,
  roar,
  gurgle,
  twang,
  snapThread,
  skitter,
  strike,
  pluck,
  chime,
  hissBreath,
  rumble,
} from '../audio.js'
import { drawSprite, frameAt } from '../sprites.js'
import { cloneLevel, ferryRoute } from '../level.js'

const KEYS = {
  left: ['ArrowLeft', 'KeyO'],
  right: ['ArrowRight', 'KeyP'],
  up: ['ArrowUp', 'KeyQ'],
  down: ['ArrowDown', 'KeyA'],
  jump: ['Space'],
  shield: ['ShiftLeft', 'ShiftRight', 'KeyZ'],
}

const FERRY_W = 48
const FERRY_SPEED = 0.9
const FERRY_BOARD_DELAY = 30
const SHADE_SPEED = 0.5
const SHADE_BOX = { w: 10, h: 26 }
const CERBERUS = { chain: 3 * TILE, sight: 3 * TILE + 24, lunge: 3, back: 0.8, snarl: 24, rest: 150, w: 30, h: 20 }
const MINOTAUR = { walk: 0.7, charge: 3.2, sight: 9 * TILE, paw: 36, stunWall: 100, stunEdge: 50, w: 16, h: 32 }
const THREAD_STEP = 6
const LIGHT = { sally: 62, torch: 46, exit: 40, ascentSally: 84, eurydice: 26, daylight: 70 }
const FRUIT = { sense: 44, flee: 1.3, home: 0.3 }
const BOULDER = { r: 7, speed: 1.5, push: 150, life: 2400 }
const WHEEL_SPIN = 0.025
const EURYDICE_GAP = 34
const MEDUSA = { rest: 170, wake: 45, gaze: 140, range: 15 * TILE, w: 16, h: 32 }
const SANDALS_JUMP = 1.22
const GIFTS = ['sandals', 'shield', 'helm']

const SCENE = {
  gone: 50,
  dark: 80,
  light: 200,
  lit: 230,
  shipIn: 350,
  walked: 430,
  sandals: 450,
  helm: 470,
  shield: 490,
  turn: 515,
  away: 700,
  end: 760,
  text: 1000,
}

const LIFT = { speed: 0.8, wait: 50, w: 32 }
const GEAR = { spin: 0.012, gondolaW: 22 }
const MAIDEN = { walk: 0.5, every: 160, thrust: 30, w: 12, h: 28, reach: 18 }
const GONG_COOLDOWN = 60
const BOUNCE_V = -6.0
const SHUTTLE = { speed: 1.4, w: 14, h: 6 }

const HES = {
  gone: 50,
  dark: 80,
  light: 170,
  lit: 200,
  nymphs: 220,
  rise: 320,
  glow: 480,
  done: 700,
  end: 760,
  text: 780,
}
const BREATH_LEN = 4 * TILE
const ARA = {
  gone: 50,
  dark: 80,
  light: 170,
  lit: 200,
  athena: 260,
  tear: 340,
  strikes: [380, 410, 440],
  change: 480,
  spider: 520,
  web: 600,
  done: 800,
  end: 860,
  text: 880,
}

const WAX_TIME = 480
const PULL = { idle: 0.6, toward: 0.7, away: 0.85 }
const DROWN = 6 
const ODY = { gone: 50, dark: 80, light: 180, lit: 210, sail: 820, end: 880, text: 900 }

const overlap = (a, b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t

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
      ['underworld', 'labyrinth', 'ascent', 'forge', 'loom', 'garden'].includes(this.setting) ? this.setting : 'storm',
    )
    this.lyreT = 60
    this.intro = { t: 0 }
    unlockAudio()
    this.reset()
  }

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
        dir: x - minX <= maxX - x ? 1 : -1,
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

    this.fruits = of('fruit').map((e) => {
      const [minX, maxX] = this.rowRange(e.c, e.r)
      return { x: e.c * TILE + 8, y: e.r * TILE + 9, homeX: e.c * TILE + 8, minX, maxX, got: false }
    })
    this.tantali = of('tantalus')
    this.sisyphi = of('sisyphus').map((e) => ({
      x: e.c * TILE + TILE,
      y: (e.r + 1) * TILE,
      dir: (e.dir ?? -1) < 0 ? -1 : 1,
      state: 'push',
      timer: 90,
      boulder: null,
      t: 0,
    }))
    this.wheels = of('wheel').map((e) => ({
      cx: e.c * TILE + 2 * TILE,
      cy: (e.r + 1) * TILE - 2 * TILE,
      dir: (e.dir ?? 1) < 0 ? -1 : 1,
      angle: 0,
      fires: [],
    }))
    
    const eu = ents.find((e) => e.type === 'eurydice')
    this.eury = eu
      ? {
          x: eu.c * TILE + TILE / 2,
          y: (eu.r + 1) * TILE,
          trail: [{ x: eu.c * TILE + TILE / 2, y: (eu.r + 1) * TILE, d: 0 }],
          total: 0,
          fade: 0,
          lost: false,
          t: 0,
        }
      : null
    if (this.eury) {
      const d = Math.hypot(this.hero.x - this.eury.x, this.hero.y - this.eury.y)
      this.eury.total = d
      this.eury.trail.push({ x: this.hero.x, y: this.hero.y, d })
    }
    this.minotaurs = of('minotaur').map((e) => ({
      x: e.c * TILE + TILE,
      y: (e.r + 1) * TILE,
      dir: (e.dir ?? 1) < 0 ? -1 : 1,
      state: 'patrol',
      timer: 0,
      vy: 0,
      t: 0,
    }))
    this.thread = null
    if (this.setting === 'labyrinth') {
      const anchor = this.exit
        ? { x: this.exit.c * TILE + TILE, y: (this.exit.r + 1) * TILE - 8 }
        : { x: this.hero.x, y: this.hero.y - 8 }
      this.thread = { points: [anchor], broken: false }
    }

    this.lifts = of('lift').map((e) => {
      const base = (e.r + 1) * TILE
      return {
        x: e.c * TILE,
        y: base,
        px: e.c * TILE,
        py: base,
        w: LIFT.w,
        base,
        top: base - (3 + (e.variant ?? 0)) * TILE,
        dir: -1,
        wait: LIFT.wait,
      }
    })
    this.gears = of('gear').map((e) => ({
      cx: e.c * TILE + 8,
      cy: (e.r + 1) * TILE,
      R: 32 + 8 * (e.variant ?? 0),
      angle: 0,
      gondolas: [0, 1, 2, 3].map(() => ({ x: 0, y: 0, px: 0, py: 0, w: GEAR.gondolaW, pinX: 0, pinY: 0 })),
    }))
    this.gearDir = 1
    this.placeGondolas(true)
    this.movers = [...this.lifts, ...this.gears.flatMap((g) => g.gondolas)]
    this.gongs = of('gong').map((e) => ({ c: e.c, r: e.r, cool: 0, swing: 0, near: false }))
    this.geysers = of('geyser').map((e) => ({ c: e.c, r: e.r, phase: (e.variant ?? 0) * 65, top: null }))
    this.maidens = of('maiden').map((e) => {
      const x = e.c * TILE + TILE,
        y = (e.r + 1) * TILE
      const [minX, maxX] = this.walkRange(e.c, e.r + 1)
      return { x, y, dir: (e.dir ?? 1) < 0 ? -1 : 1, minX, maxX, state: 'walk', timer: MAIDEN.every, t: 0 }
    })
    this.ingots = of('ingot').map((e) => ({ c: e.c, r: e.r, metal: (e.variant ?? 0) % 4, got: false, warned: false }))
    this.forge = ents.find((e) => e.type === 'forge') ?? null
    this.carrying = null
    this.delivered = []
    this.forged = false
    this.gongHint = false
    this.tick = 0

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
    this.ropes = [...of('rope'), ...of('oar')].map((e) => ({ c: e.c, r: e.r, kind: e.type, got: false }))
    this.cargo = this.ropes.length && this.ropes.every((x) => x.kind === 'oar') ? 'oar' : 'rope'
    this.ropeCarried = 0
    this.ropeTied = 0
    this.waxes = of('wax').map((e) => ({ c: e.c, r: e.r, got: false }))
    this.waxT = 0
    this.songOn = false
    this.songHold = 0
    this.songT = 30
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
    this.tilesNoBands = /[WUV]/.test(this.tiles.join(''))
      ? this.tiles.map((row) => row.replace(/[WUV]/g, EMPTY))
      : this.tiles

    this.starLit = [0, 0]
    this.starRuns = []
    for (let r = 0; r < ROWS; r++) {
      let c = 0
      while (c < COLS) {
        const ch = this.tiles[r][c]
        if (ch !== 'U' && ch !== 'V') {
          c++
          continue
        }
        const run = { r, c0: c, c1: c, group: ch === 'V' ? 1 : 0 }
        while (c < COLS && this.tiles[r][c] === ch) {
          run.c1 = c
          c++
        }
        this.starRuns.push(run)
      }
    }
    this.dials = of('dial').map((e) => ({ c: e.c, r: e.r, group: (e.variant ?? 0) % 2, near: false }))
    this.apples = of('apple').map((e) => ({ c: e.c, r: e.r, got: false }))
    this.appleCarried = 0
    this.appleLaid = 0
    this.pedestal = ents.find((e) => e.type === 'pedestal') ?? null
    const ladonE = ents.find((e) => e.type === 'ladon')
    this.ladon = null
    if (ladonE) {
      let top = ladonE.r
      while (top > 0 && this.tiles[top - 1][ladonE.c + 1] === 'Q') top--
      this.ladon = { x: ladonE.c * TILE, w: 4 * TILE, yTop: top * TILE, yBase: (ladonE.r + 1) * TILE }
    }
    this.breaths = this.ladon
      ? of('breath').map((e) => {
          const dir = (e.dir ?? 1) < 0 ? -1 : 1
          return {
            x: dir > 0 ? e.c * TILE : (e.c + 1) * TILE,
            y: (e.r + 1) * TILE - 12,
            dir,
            group: (Math.floor(e.r / 4) + (dir > 0 ? 1 : 0)) % 2,
            state: 'idle',
          }
        })
      : []
    this.brambles = of('bramble').map((e) => {
      const dir = (e.dir ?? 1) < 0 ? -1 : 1,
        row = e.r + 1
      let a = e.c,
        b = e.c
      while (a > 0 && this.isStandable(a - 1, row)) a--
      while (b < COLS - 1 && this.isStandable(b + 1, row)) b++
      const room = dir > 0 ? b - e.c + 1 : e.c - a + 1
      return {
        x0: dir > 0 ? e.c * TILE : (e.c + 1) * TILE,
        dir,
        y: row * TILE,
        runL: a * TILE,
        runR: (b + 1) * TILE,
        max: Math.min(BRAMBLE.max, room) * TILE,
        len: 0,
      }
    })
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

  keyDown(e) {
    unlockAudio()
    if (e.code === 'Escape') {
      this.onExit()
      return
    }
    if (this.intro && this.intro.t > 20) {
      this.intro = null
      return
    } 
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

  code(c, r) {
    r = Math.floor(r)
    if (r < 0 || r >= ROWS) return EMPTY
    if (c < 0 || c >= COLS) return '#'
    const ch = this.tiles[r][c]
    if (TILE_BY_CODE[ch]?.behaviour === 'crumble' && (this.crumble.get(`${c},${r}`) ?? 0) >= 1) return EMPTY
    if (ch === 'W' && this.bandAt?.get(`${c},${r}`)?.snapT > 0) return EMPTY
    if ((ch === 'U' || ch === 'V') && !(this.starLit?.[ch === 'V' ? 1 : 0] > 0)) return EMPTY
    return ch
  }

  behaviour(c, r) {
    return TILE_BY_CODE[this.code(c, r)]?.behaviour ?? null
  }

  isSolid(c, r) {
    return this.behaviour(c, r) === 'solid'
  }

  isStandable(c, r) {
    const b = this.behaviour(c, r)
    if (b === 'solid' || b === 'platform' || b === 'crumble' || b === 'slow') return true
    if (b === 'ladder') return this.behaviour(c, r - 1) !== 'ladder' 
    if (b === 'tree') return this.code(c, r - 1) !== 'T'
    return false
  }

  span(x, w) {
    return [Math.floor((x - w / 2) / TILE), Math.floor((x + w / 2 - 1) / TILE)]
  }

  rowRange(c, r) {
    const solid = (cc) => cc < 0 || cc >= COLS || TILE_BY_CODE[this.tiles[r][cc]]?.behaviour === 'solid'
    let a = c,
      b = c
    while (!solid(a - 1)) a--
    while (!solid(b + 1)) b++
    return [a * TILE + 5, (b + 1) * TILE - 5]
  }

  ferryAt(x, y, w) {
    for (const f of this.ferries) {
      if (y === f.deckY && x + w / 2 > f.x + 2 && x - w / 2 < f.x + FERRY_W - 2) return f
    }
    return null
  }

  walkRange(c, r) {
    const ok = (cc) => cc >= 0 && cc < COLS && this.isStandable(cc, r) && !this.isSolid(cc, r - 1)
    let a = c,
      b = c
    while (ok(a - 1)) a--
    while (ok(b + 1)) b++
    return [a * TILE + 8, (b + 1) * TILE - 8]
  }

  overMover(x, m) {
    return x + HERO_BOX.w / 2 > m.x + 1 && x - HERO_BOX.w / 2 < m.x + m.w - 1
  }

  moverAt(x, y, tol = 1.5) {
    return this.movers.find((m) => Math.abs(m.y - y) <= tol && this.overMover(x, m)) ?? null
  }

  supported(x, y, w) {
    if (y % TILE !== 0) return false
    if (this.ferryAt(x, y, w)) return true
    const r = y / TILE
    const [c0, c1] = this.span(x, w)
    for (let c = c0; c <= c1; c++) if (this.isStandable(c, r)) return true
    return false
  }

  moveX(body, w, h, dx) {
    if (!dx) return false
    const nx = body.x + dx
    const edge = dx > 0 ? nx + w / 2 - 1 : nx - w / 2
    const c = Math.floor(edge / TILE)
    const r0 = Math.floor((body.y - h) / TILE),
      r1 = Math.floor((body.y - 1) / TILE)
    for (let r = r0; r <= r1; r++) {
      if (this.isSolid(c, r)) {
        body.x = dx > 0 ? c * TILE - w / 2 : (c + 1) * TILE + w / 2
        return true
      }
    }
    body.x = nx
    return false
  }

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
    this.checkPickupsAndDanger()
  }

  placeGondolas(first = false) {
    for (const g of this.gears) {
      g.gondolas.forEach((m, k) => {
        const a = g.angle + (k * Math.PI) / 2
        m.pinX = g.cx + Math.cos(a) * g.R
        m.pinY = g.cy + Math.sin(a) * g.R
        m.px = first ? m.pinX - m.w / 2 : m.x
        m.py = first ? m.pinY : m.y
        m.x = m.pinX - m.w / 2
        m.y = m.pinY
      })
    }
  }

  shipDeck() {
    return this.seaY === null ? this.ship.home : Math.round((this.seaY - 8) * 4) / 4
  }

  overSea(x) {
    const c = Math.floor(x / TILE)
    return this.seaCols.some(([a, b]) => c >= a && c <= b)
  }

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
  }

  songDir() {
    const h = this.hero
    let best = null
    for (const sn of this.sirens) if (!best || Math.abs(sn.x - h.x) < Math.abs(best.x - h.x)) best = sn
    return best ? Math.sign(best.x - h.x) || 0 : 0
  }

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
  }

  updateMovers() {
    for (const L of this.lifts) {
      L.px = L.x
      L.py = L.y
      if (L.wait > 0) {
        L.wait--
        continue
      }
      L.y += L.dir * LIFT.speed
      if (L.dir < 0 && L.y <= L.top) {
        L.y = L.top
        L.dir = 1
        L.wait = LIFT.wait
      } else if (L.dir > 0 && L.y >= L.base) {
        L.y = L.base
        L.dir = -1
        L.wait = LIFT.wait
      }
    }
    for (const g of this.gears) g.angle += GEAR.spin * this.gearDir
    this.placeGondolas()

    const h = this.hero
    if (h.state !== 'ground' || this.status !== 'playing') return
    if (h.mover) {
      this.moveX(h, HERO_BOX.w, HERO_BOX.h, h.mover.x - h.mover.px)
      h.y = h.mover.y
      return
    }
    for (const m of this.movers) {
      if (m.y < m.py && m.y < h.y && m.py >= h.y - 0.5 && this.overMover(h.x, m)) {
        h.mover = m
        h.y = m.y
        return
      }
    }
  }

  updateForge() {
    const h = this.hero
    const box = { l: h.x - HERO_BOX.w / 2, r: h.x + HERO_BOX.w / 2, t: h.y - HERO_BOX.h, b: h.y }
    for (const g of this.gongs) {
      if (g.cool > 0) g.cool--
      g.swing = Math.max(0, g.swing - 0.008)
      const near = overlap(box, { l: g.c * TILE, r: g.c * TILE + TILE, t: (g.r - 1) * TILE, b: (g.r + 1) * TILE })
      if (near && !g.near && !this.gongHint) {
        this.gongHint = true
        this.say('A great bronze gong. Press UP to strike it.', 150)
      }
      g.near = near
      if (near && this.pressed('up') && g.cool === 0 && h.state === 'ground') {
        g.cool = GONG_COOLDOWN
        g.swing = 1
        this.gearDir = -this.gearDir
        gong()
        this.say('The gong booms through the mountain, and every wheel turns back.', 150)
      }
    }
    for (const gy of this.geysers) {
      const t = (this.tick + gy.phase) % GEYSER.cycle
      if (t === GEYSER.idle + GEYSER.bubble) whoosh()
    }
    for (const m of this.maidens) {
      m.t++
      if (m.state === 'walk') {
        m.x += m.dir * MAIDEN.walk
        if (m.x <= m.minX) {
          m.x = m.minX
          m.dir = 1
        }
        if (m.x >= m.maxX) {
          m.x = m.maxX
          m.dir = -1
        }
        if (--m.timer <= 0) {
          m.state = 'thrust'
          m.timer = MAIDEN.thrust
        }
      } else if (--m.timer <= 0) {
        m.state = 'walk'
        m.timer = MAIDEN.every
      }
    }
    if (this.forge && !this.forged && this.tick % 30 === 20) clang(0.025)
  }

  updateGarden() {
    const h = this.hero
    const box = { l: h.x - HERO_BOX.w / 2, r: h.x + HERO_BOX.w / 2, t: h.y - HERO_BOX.h, b: h.y }
    for (let gi = 0; gi < 2; gi++) if (this.starLit[gi] > 0) this.starLit[gi]--
    for (const d of this.dials) {
      const near = overlap(box, { l: d.c * TILE - 2, r: d.c * TILE + 18, t: d.r * TILE - 8, b: (d.r + 1) * TILE })
      if (near && !d.near && !this.dialHinted) {
        this.dialHinted = true
        this.say('A sundial with a moon for its face. Press UP to turn it.', 160)
      }
      d.near = near
      if (near && this.pressed('up') && h.state === 'ground' && this.starLit[d.group] < STARLIGHT.lit - 20) {
        this.starLit[d.group] = STARLIGHT.lit
        chime(d.group)
        if (!this.starHinted) {
          this.starHinted = true
          this.say(
            d.group
              ? 'The golden stars draw together into bridges of light. They will not hold for long.'
              : 'The silver stars draw together into bridges of light. They will not hold for long.',
            180,
          )
        }
      }
    }
    for (const b of this.breaths) {
      const t = (this.tick + (b.group ? LADON.cycle / 2 : 0)) % LADON.cycle
      const w0 = 60,
        w1 = w0 + LADON.warn,
        w2 = w1 + LADON.breathe
      const prev = b.state
      b.state = t >= w0 && t < w1 ? 'warn' : t >= w1 && t < w2 ? 'breathe' : 'idle'
      if (b.state === 'breathe' && prev !== 'breathe') hissBreath()
    }
    for (const br of this.brambles) {
      const here = h.state === 'ground' && Math.abs(h.y - br.y) < 0.5 && h.x > br.runL && h.x < br.runR
      br.len = here ? Math.max(0, br.len - TILE / BRAMBLE.wither) : Math.min(br.max, br.len + TILE / BRAMBLE.grow)
    }
    if (this.setting === 'garden') {
      const at = this.tick % ATLAS.every
      if (at === ATLAS.every - ATLAS.shake) {
        rumble()
        if (!this.atlasHinted) {
          this.atlasHinted = true
          this.say('Atlas strains beneath the sky, and the whole garden trembles.', 160)
        }
      }
    }
  }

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
  }

  spearBox(m) {
    if (m.state !== 'thrust') return null
    const k = MAIDEN.thrust - m.timer
    if (k < 8 || k > 24) return null
    const near = m.x + m.dir * 6,
      far = m.x + m.dir * (6 + MAIDEN.reach)
    return { l: Math.min(near, far), r: Math.max(near, far), t: m.y - 21, b: m.y - 15 }
  }

  updateFerries() {
    const h = this.hero
    for (const f of this.ferries) {
      const aboard = h.state === 'ground' && this.ferryAt(h.x, h.y, HERO_BOX.w) === f
      if (f.vx) {
        const nx = Math.max(f.minX, Math.min(f.maxX, f.x + f.vx))
        const moved = nx - f.x
        f.x = nx
        if (aboard) h.x += moved
        if (f.x === f.minX || f.x === f.maxX) {
          f.vx = 0
          f.dir = f.x === f.minX ? 1 : -1
          f.waitForLeave = true
        }
        continue
      }
      if (!aboard) {
        f.boardT = 0
        f.waitForLeave = false
        f.warned = false
        continue
      }
      if (f.waitForLeave) continue
      if (++f.boardT < FERRY_BOARD_DELAY) continue
      if (this.obols > 0) {
        this.obols--
        f.vx = f.dir * FERRY_SPEED
        this.say('Charon takes the obol, and pushes off into the dark.')
      } else if (!f.warned) {
        f.warned = true
        this.say('Charon will not carry the living without an obol.')
      }
    }
  }

  updateHero() {
    const h = this.hero
    const { w, h: hh } = HERO_BOX
    const P = PHYSICS
    const input = (this.pressed('right') ? 1 : 0) - (this.pressed('left') ? 1 : 0)
    const cc = Math.floor(h.x / TILE)
    h.t++
    h.moving = false
    h.input = input
    h.raised = this.has('shield') && this.pressed('shield')

    const ladderInBody = () => {
      const r0 = Math.floor((h.y - hh) / TILE),
        r1 = Math.floor((h.y - 1) / TILE)
      for (let r = r0; r <= r1; r++) if (this.behaviour(cc, r) === 'ladder') return true
      return false
    }
    const ladderBelow = h.y % TILE === 0 && this.behaviour(cc, h.y / TILE) === 'ladder'

    if (h.state !== 'climb') {
      const grabUp = this.pressed('up') && ladderInBody()
      const grabDown = this.pressed('down') && h.state === 'ground' && ladderBelow
      if (grabUp || grabDown) {
        h.state = 'climb'
        h.mover = null
        h.x = cc * TILE + TILE / 2
        h.vy = 0
      }
    }

    if (h.state === 'climb') {
      const dy = (this.pressed('down') ? 1 : 0) - (this.pressed('up') ? 1 : 0)
      if (this.pressed('jump')) {
        this.startJump(input)
        return
      }
      if (input && h.y % TILE === 0 && this.supported(h.x, h.y, w)) {
        h.state = 'ground'
      } else if (dy) {
        h.moving = true
        h.y += dy * P.climbSpeed
        if (dy > 0) {
          const m = this.moverAt(h.x, h.y, 2)
          if (m) {
            h.state = 'ground'
            h.mover = m
            h.y = m.y
            return
          }
        }
        const feetRow = Math.floor((h.y - 1) / TILE)
        if (this.behaviour(cc, feetRow) !== 'ladder') {
          if (dy < 0) {
            h.y = (feetRow + 1) * TILE
            h.state = 'ground'
          } else {
            h.y = feetRow * TILE
            if (this.supported(h.x, h.y, w)) h.state = 'ground'
            else this.startFall()
          }
        }
        return
      } else {
        return
      }
    }

    if (h.state === 'ground') {
      if (this.pressed('jump')) {
        this.startJump(input)
      } else {
        const pull = this.songOn ? this.songDir() : 0
        if (input) {
          if (!h.raised) h.dir = input
          h.moving = true
          const onSwamp = this.code(cc, h.y / TILE) === 'w'
          let speed = onSwamp ? P.swampSpeed : P.walkSpeed
          if (pull) speed += input === pull ? PULL.toward : -PULL.away
          this.moveX(h, w, hh, input * speed)
        } else if (pull) {
          this.moveX(h, w, hh, pull * PULL.idle)
        }
        if (h.mover) {
          if (this.overMover(h.x, h.mover)) return
          h.mover = null
          const rowTop = Math.round(h.y / TILE) * TILE
          if (Math.abs(h.y - rowTop) <= 4 && this.supported(h.x, rowTop, w)) {
            h.y = rowTop
            return
          }
        }
        if (!this.supported(h.x, h.y, w)) {
          const m = this.moverAt(h.x, h.y)
          if (m) {
            h.mover = m
            h.y = m.y
            return
          }
          this.startFall()
        } else this.crumbleUnder(h)
        return
      }
    }

    h.vy = Math.min(h.vy + P.gravity, P.maxFall)
    h.airT++
    if (h.state === 'jump' && h.airT <= (2 * -(h.jumpV ?? P.jumpVelocity)) / P.gravity) {
      this.moveX(h, w, hh, h.jumpDir * P.walkSpeed)
    }
    const ny = h.y + h.vy
    if (h.vy < 0) {
      const headRow = Math.floor((ny - hh) / TILE)
      const [c0, c1] = this.span(h.x, w)
      let bonk = false
      for (let c = c0; c <= c1; c++) if (this.isSolid(c, headRow)) bonk = true
      if (bonk) {
        h.y = (headRow + 1) * TILE + hh
        h.vy = 0
      } else h.y = ny
    } else {
      const rowTop = Math.floor(ny / TILE) * TILE
      const lander = this.movers.find((m) => h.y <= m.py + 1 && ny >= m.y && this.overMover(h.x, m))
      if (lander) {
        h.y = lander.y
        h.mover = lander
        const fell = h.y - h.peakY
        h.state = 'ground'
        h.vy = 0
        if (P.fatalFallTiles && fell > P.fatalFallTiles * TILE) this.die()
      } else if (h.y <= rowTop && ny >= rowTop && this.supported(h.x, rowTop, w)) {
        h.y = rowTop
        const fell = h.y - h.peakY
        h.state = 'ground'
        h.vy = 0
        const band = this.bandUnder(h.x, h.y)
        if (band && !this.pressed('down')) {
          const input = (this.pressed('right') ? 1 : 0) - (this.pressed('left') ? 1 : 0)
          this.bounceOn(band, input)
          return
        }
        if (P.fatalFallTiles && fell > P.fatalFallTiles * TILE) this.die()
      } else {
        h.y = ny
      }
    }
    h.peakY = Math.min(h.peakY, h.y)
    if (h.y - hh > VIEW_H) this.die()
  }

  bandUnder(x, y) {
    if (!this.bands.length || y % TILE !== 0) return null
    const r = y / TILE
    const [c0, c1] = this.span(x, HERO_BOX.w)
    for (let c = c0; c <= c1; c++) {
      const b = this.bandAt.get(`${c},${r}`)
      if (b && b.snapT === 0) return b
    }
    return null
  }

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
  }

  startJump(dir, velocity = null) {
    const h = this.hero
    if (velocity === null && h.state === 'ground') {
      const band = this.bandUnder(h.x, h.y)
      if (band) {
        this.bounceOn(band, dir)
        return
      }
    }
    h.state = 'jump'
    h.mover = null
    h.jumpV = velocity ?? PHYSICS.jumpVelocity * (this.has('sandals') ? SANDALS_JUMP : 1)
    h.vy = h.jumpV
    h.jumpDir = dir
    if (dir && !h.raised) h.dir = dir
    h.peakY = h.y
    h.airT = 0
  }

  startFall() {
    const h = this.hero
    h.state = 'fall'
    h.mover = null
    h.vy = 0
    h.jumpDir = 0
    h.peakY = h.y
    h.airT = 0
  }

  crumbleUnder(h) {
    const r = h.y / TILE
    const [c0, c1] = this.span(h.x, HERO_BOX.w)
    for (let c = c0; c <= c1; c++) {
      if (this.behaviour(c, r) === 'crumble') {
        const key = `${c},${r}`
        this.crumble.set(key, (this.crumble.get(key) ?? 0) + 1 / PHYSICS.crumbleTime)
      }
    }
  }

  updateSkeletons() {
    const { w, h } = SKELETON_BOX
    for (const s of this.skeletons) {
      s.t++
      if (!this.supported(s.x, s.y, w)) {
        s.vy = Math.min(s.vy + PHYSICS.gravity, PHYSICS.maxFall)
        const ny = s.y + s.vy
        const rowTop = Math.floor(ny / TILE) * TILE
        if (s.y <= rowTop && ny >= rowTop && this.supported(s.x, rowTop, w)) {
          s.y = rowTop
          s.vy = 0
        } else s.y = ny
        continue
      }
      const aheadX = s.x + s.dir * (w / 2 + SKELETON_SPEED)
      const ac = Math.floor(aheadX / TILE)
      const blocked = this.isSolid(ac, Math.floor((s.y - 1) / TILE)) || this.isSolid(ac, Math.floor((s.y - h) / TILE))
      const floor = this.isStandable(ac, s.y / TILE)
      if (blocked || !floor) s.dir = -s.dir
      else s.x += s.dir * SKELETON_SPEED
    }
  }

  updateShades() {
    const c = (s) => Math.floor(s.x / TILE)
    for (const s of this.shades) {
      s.t++
      const ny = s.y + s.dir * SHADE_SPEED
      const probeRow = s.dir > 0 ? Math.floor(ny / TILE) : Math.floor((ny - SHADE_BOX.h) / TILE)
      const offScreen = s.dir > 0 ? ny > VIEW_H : ny - SHADE_BOX.h < 0
      if (offScreen || this.isSolid(c(s), probeRow)) s.dir = -s.dir
      else s.y = ny
    }
  }

  updateCerberi() {
    const h = this.hero
    const exitX = this.exit ? this.exit.c * TILE + TILE : null
    for (const cb of this.cerberi) {
      cb.t++
      const exitDir = exitX === null ? -cb.home : Math.sign(exitX - cb.post) || -cb.home
      switch (cb.state) {
        case 'guard': {
          cb.dir = Math.sign(h.x - cb.x) || cb.home
          const near = Math.abs(h.x - cb.x) <= CERBERUS.sight && Math.abs(h.y - cb.y) < 24
          if (near && h.input === exitDir && this.status === 'playing') {
            cb.state = 'lunge'
            cb.dir = Math.sign(h.x - cb.x) || cb.home
          }
          break
        }
        case 'lunge': {
          cb.x += cb.dir * CERBERUS.lunge
          if (Math.abs(cb.x - cb.post) >= CERBERUS.chain) {
            cb.x = cb.post + Math.sign(cb.x - cb.post) * CERBERUS.chain
            cb.state = 'snarl'
            cb.timer = CERBERUS.snarl
          }
          break
        }
        case 'snarl':
          if (--cb.timer <= 0) cb.state = 'return'
          break
        case 'return': {
          const d = cb.post - cb.x
          cb.dir = Math.sign(d) || cb.home
          if (Math.abs(d) <= CERBERUS.back) {
            cb.x = cb.post
            cb.state = 'rest'
            cb.timer = CERBERUS.rest
          } else cb.x += cb.dir * CERBERUS.back
          break
        }
        case 'rest':
          if (--cb.timer <= 0) cb.state = 'guard'
          break
      }
    }
  }

  updateMinotaurs() {
    const h = this.hero
    const { w, h: mh } = MINOTAUR
    for (const m of this.minotaurs) {
      m.t++
      if (!this.supported(m.x, m.y, w)) {
        m.vy = Math.min(m.vy + PHYSICS.gravity, PHYSICS.maxFall)
        const ny = m.y + m.vy
        const rowTop = Math.floor(ny / TILE) * TILE
        if (m.y <= rowTop && ny >= rowTop && this.supported(m.x, rowTop, w)) {
          m.y = rowTop
          m.vy = 0
        } else m.y = ny
        continue
      }
      const ahead = (speed) => {
        const ac = Math.floor((m.x + m.dir * (w / 2 + speed)) / TILE)
        const wall =
          this.isSolid(ac, Math.floor((m.y - 1) / TILE)) || this.isSolid(ac, Math.floor((m.y - mh + 2) / TILE))
        const floor = this.isStandable(ac, m.y / TILE)
        return { wall, floor }
      }
      switch (m.state) {
        case 'patrol': {
          const a = ahead(MINOTAUR.walk)
          if (a.wall || !a.floor) m.dir = -m.dir
          else m.x += m.dir * MINOTAUR.walk
          if (this.status === 'playing' && this.canSee(m)) {
            m.state = 'paw'
            m.timer = MINOTAUR.paw
          }
          break
        }
        case 'paw':
          if (--m.timer <= 0) m.state = 'charge'
          break
        case 'charge': {
          const a = ahead(MINOTAUR.charge)
          if (a.wall || !a.floor) {
            m.state = 'stunned'
            m.timer = a.wall ? MINOTAUR.stunWall : MINOTAUR.stunEdge
            if (a.wall) this.say('The Minotaur crashes into the wall, dazed.', 100)
          } else {
            m.x += m.dir * MINOTAUR.charge
          }
          break
        }
        case 'stunned':
          if (--m.timer <= 0) {
            m.state = 'patrol'
            m.dir = -m.dir
          }
          break
      }
      if (this.thread) this.trampleThread(m)
    }
  }

  canSee(m) {
    const h = this.hero
    const dx = h.x - m.x
    if (Math.sign(dx) !== m.dir || Math.abs(dx) > MINOTAUR.sight) return false
    if (Math.abs(h.y - m.y) > 20) return false
    const r = Math.floor((m.y - 8) / TILE)
    const c0 = Math.floor(Math.min(h.x, m.x) / TILE),
      c1 = Math.floor(Math.max(h.x, m.x) / TILE)
    for (let c = c0; c <= c1; c++) if (this.isSolid(c, r)) return false
    return true
  }

  trampleThread(m) {
    const t = this.thread
    const box = { l: m.x - MINOTAUR.w / 2, r: m.x + MINOTAUR.w / 2, t: m.y - MINOTAUR.h, b: m.y }
    for (let i = 1; i < t.points.length; i++) {
      const p = t.points[i]
      if (p.x >= box.l && p.x <= box.r && p.y >= box.t && p.y <= box.b) {
        const wasWhole = !t.broken
        t.points.length = i
        t.broken = true
        if (wasWhole) this.say('The Minotaur has trampled the thread! Find the loose end.', 200)
        return
      }
    }
  }

  updateThread() {
    const t = this.thread
    if (!t || this.status !== 'playing') return
    const h = this.hero
    const here = { x: h.x, y: h.y - 8 }
    const pts = t.points
    const last = pts[pts.length - 1]
    const d = Math.hypot(here.x - last.x, here.y - last.y)
    if (t.broken) {
      if (d < 10) {
        t.broken = false
        this.say('You find the loose end, and take up the thread again.', 140)
      }
      return
    }
    for (let k = pts.length - 4; k >= 0; k--) {
      if (Math.hypot(here.x - pts[k].x, here.y - pts[k].y) < 5) {
        pts.length = k + 1
        return
      }
    }
    if (d > THREAD_STEP) pts.push(here)
  }

  updateFruit() {
    const h = this.hero
    for (const f of this.fruits) {
      if (f.got) continue
      const dx = f.x - h.x
      const near = Math.abs(dx) < FRUIT.sense && Math.abs(h.y - 16 - f.y) < 28
      if (near) f.x += (Math.sign(dx) || 1) * FRUIT.flee
      else if (Math.abs(f.x - f.homeX) > 0.5) f.x += Math.sign(f.homeX - f.x) * FRUIT.home
      f.x = Math.max(f.minX, Math.min(f.maxX, f.x))
    }
  }

  updateSisyphi() {
    for (const s of this.sisyphi) {
      s.t++
      if (s.state === 'push') {
        if (--s.timer <= 0) {
          s.boulder = { x: s.x + s.dir * 10, y: s.y - BOULDER.r, vx: s.dir * BOULDER.speed, vy: 0, angle: 0, life: 0 }
          s.state = 'despair'
        }
        continue
      }
      const b = s.boulder
      if (!b) {
        s.state = 'push'
        s.timer = BOULDER.push
        continue
      }
      b.life++
      const feet = b.y + BOULDER.r
      const grounded = feet % TILE === 0 && this.supported(b.x, feet, 12)
      if (grounded) {
        const ac = Math.floor((b.x + Math.sign(b.vx) * (BOULDER.r + 1)) / TILE)
        if (this.isSolid(ac, Math.floor(b.y / TILE))) b.vx = -b.vx 
        b.x += b.vx
        b.angle += b.vx / BOULDER.r
      } else {
        b.vy = Math.min(b.vy + PHYSICS.gravity, PHYSICS.maxFall + 1)
        const nf = feet + b.vy
        const rowTop = Math.floor(nf / TILE) * TILE
        if (feet <= rowTop && nf >= rowTop && this.supported(b.x, rowTop, 12)) {
          b.y = rowTop - BOULDER.r
          b.vy = 0
        } else b.y += b.vy
        b.x += b.vx * 0.5
      }
      const inHazard = this.behaviour(Math.floor(b.x / TILE), Math.floor(b.y / TILE)) === 'hazard'
      if (inHazard || b.y > VIEW_H + 20 || b.life > BOULDER.life) s.boulder = null
    }
  }

  updateEurydice() {
    const e = this.eury
    if (!e || e.lost) return
    const h = this.hero
    e.t++
    const last = e.trail[e.trail.length - 1]
    const step = Math.hypot(h.x - last.x, h.y - last.y)
    if (step > 2) {
      e.total += step
      e.trail.push({ x: h.x, y: h.y, d: e.total })
    }
    const want = Math.max(0, e.total - EURYDICE_GAP)
    let i = e.trail.length - 1
    while (i > 0 && e.trail[i - 1].d > want) i--
    const a = e.trail[Math.max(0, i - 1)],
      b = e.trail[i]
    const span = b.d - a.d || 1
    const t = Math.max(0, Math.min(1, (want - a.d) / span))
    e.x = a.x + (b.x - a.x) * t
    e.y = a.y + (b.y - a.y) * t
    
    const dx = e.x - h.x
    if (
      h.input &&
      Math.abs(dx) > 8 &&
      Math.abs(e.y - h.y) < 40 &&
      Math.sign(dx) === h.input &&
      this.status === 'playing'
    ) {
      e.lost = true
      this.status = 'lost'
      this.timer = 0
      this.deaths++
      lyreLament()
      this.say('You turned back. Eurydice slips away into the dark.', 160)
    }
  }

  updateMedusas() {
    for (const m of this.medusas) {
      m.t++
      if (m.state === 'rest') {
        if (--m.timer <= 0) {
          m.state = 'wake'
          m.timer = MEDUSA.wake
          hiss()
        }
      } else if (m.state === 'wake') {
        if (--m.timer <= 0) {
          m.state = 'gaze'
          m.timer = MEDUSA.gaze
        }
      } else {
        if (this.status === 'playing' && this.inGaze(m)) {
          this.petrify()
          return
        }
        if (--m.timer <= 0) {
          m.state = 'rest'
          m.timer = MEDUSA.rest
          m.dir = -m.dir
        }
      }
    }
  }

  medusaEye(m) {
    return { x: m.x + m.dir * 2, y: m.y - 25 }
  }

  inGaze(m) {
    const h = this.hero
    if (h.state === 'climb' || h.raised) return false
    const eye = this.medusaEye(m)
    const head = { x: h.x, y: h.y - 24 }
    const dx = head.x - eye.x,
      dy = head.y - eye.y
    if (Math.sign(dx) !== m.dir || Math.abs(dx) > MEDUSA.range || Math.abs(dy) > Math.abs(dx) + 8) return false
    if (Math.sign(eye.x - h.x) !== h.dir) return false 
    return this.lineOfSight(eye, head)
  }

  lineOfSight(a, b) {
    const dist = Math.hypot(b.x - a.x, b.y - a.y)
    const steps = Math.ceil(dist / 4)
    for (let i = 1; i < steps; i++) {
      const x = a.x + ((b.x - a.x) * i) / steps,
        y = a.y + ((b.y - a.y) * i) / steps
      if (this.isSolid(Math.floor(x / TILE), Math.floor(y / TILE))) return false
      for (const st of this.statues) {
        if (x >= st.c * TILE + 2 && x <= st.c * TILE + 14 && y >= (st.r - 1) * TILE + 2 && y <= (st.r + 1) * TILE)
          return false
      }
    }
    return true
  }

  petrify() {
    if (this.status !== 'playing') return
    this.status = 'stone'
    this.timer = 0
    this.deaths++
    stoneCrack()
    this.say('You looked upon Medusa.', 140)
  }

  updateScene() {
    const sc = this.scene
    sc.t++
    if (sc.kind === 'hesperides') {
      if (sc.t === HES.lit || sc.t === HES.nymphs + 40) lyrePhrase(0.12)
      if (sc.t === HES.glow) chime(1)
      if (sc.t >= HES.text + 300) this.status = 'won'
      return
    }
    if (sc.kind === 'arachne') {
      if (sc.t === ARA.lit) pluck(220, 0.1)
      if (ARA.strikes.includes(sc.t)) strike()
      if (sc.t === ARA.change) snapThread()
      if (sc.t >= ARA.text + 260) this.status = 'won'
      return
    }
    if (sc.kind === 'odysseus') {
      if (sc.t === ODY.lit) waves(4)
      if (sc.t > ODY.lit && sc.t < ODY.sail && sc.t % 150 === 0) sirenPhrase(0.12)
      if (sc.t >= ODY.text + 260) this.status = 'won'
      return
    }
    if (sc.t === SCENE.dark + 20) waves(4)
    for (const m of this.medusas) {
      m.state = 'rest'
      m.t++
    }
    if (sc.t >= SCENE.text + 240) this.status = 'won'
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

    for (const ap of this.apples) {
      if (
        ap.got ||
        !overlap(box, { l: ap.c * TILE + 2, r: ap.c * TILE + 14, t: ap.r * TILE + 2, b: (ap.r + 1) * TILE })
      )
        continue
      ap.got = true
      this.appleCarried++
      pluck(392 + 98 * this.appleCarried, 0.12)
      const left = this.apples.filter((x) => !x.got).length
      this.say(
        left
          ? `A golden apple, Hera\u2019s wedding gift. ${left} more.`
          : 'The last golden apple. Take them to the pedestal at the gate.',
        150,
      )
    }
    if (this.pedestal && this.appleCarried > 0) {
      const pb = {
        l: this.pedestal.c * TILE - 4,
        r: this.pedestal.c * TILE + 20,
        t: (this.pedestal.r - 1) * TILE,
        b: (this.pedestal.r + 1) * TILE,
      }
      if (overlap(box, pb)) {
        this.appleLaid += this.appleCarried
        this.appleCarried = 0
        const left = this.apples.length - this.appleLaid
        if (left <= 0) {
          this.status = 'cutscene'
          this.scene = { t: 0, kind: 'hesperides' }
          this.say('Sally lays the last apple on the stone.', 140)
          return
        }
        this.say(`Sally lays the apple on the pedestal. ${left} more.`, 140)
      }
    }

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
          return
        }
        this.say(`Arachne weaves the purple into her cloth. ${left} more.`, 140)
      }
    }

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
        return
      }
      this.say(
        this.cargo === 'oar'
          ? `Sally lays the oar along the benches. ${left} more.`
          : `Sally makes the rope fast to the mast. ${left} more.`,
        140,
      )
    }

    for (const ig of this.ingots) {
      if (ig.got) continue
      const near = overlap(box, { l: ig.c * TILE + 2, r: ig.c * TILE + 14, t: ig.r * TILE + 4, b: (ig.r + 1) * TILE })
      if (!near) {
        ig.warned = false
        continue
      }
      if (this.carrying === null) {
        ig.got = true
        this.carrying = ig.metal
        this.say(`An ingot of ${METALS[ig.metal].name}, still warm. Take it to the forge.`, 150)
      } else if (!ig.warned) {
        ig.warned = true
        this.say('The ingots are too heavy to carry two at once.', 150)
      }
    }
    if (this.forge && this.carrying !== null) {
      const fb = {
        l: this.forge.c * TILE,
        r: (this.forge.c + 3) * TILE,
        t: (this.forge.r - 1) * TILE,
        b: (this.forge.r + 1) * TILE,
      }
      if (overlap(box, fb)) {
        this.delivered.push(this.carrying)
        this.carrying = null
        clang(0.12)
        const left = this.ingots.length - this.delivered.length
        if (left === 0) {
          this.forged = true
          gong()
          this.say('The lame god strikes, and strikes, and lifts the Shield of Achilles from the fire.', 260)
        } else {
          this.say(
            `Hephaestus takes the ${METALS[this.delivered[this.delivered.length - 1]].name} without a word. ${left} more.`,
            160,
          )
        }
      }
    }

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
    for (const b of this.breaths) {
      if (b.state !== 'breathe') continue
      const xa = Math.min(b.x, b.x + b.dir * BREATH_LEN),
        xb = Math.max(b.x, b.x + b.dir * BREATH_LEN)
      if (overlap(inner, { l: xa, r: xb, t: b.y - 7, b: b.y + 7 })) {
        this.die()
        this.say('Ladon\u2019s breath burns her.', 120)
        return
      }
    }
    for (const br of this.brambles) {
      if (br.len < 3) continue
      const xa = Math.min(br.x0, br.x0 + br.dir * br.len),
        xb = Math.max(br.x0, br.x0 + br.dir * br.len)
      if (overlap(inner, { l: xa + 1, r: xb - 1, t: br.y - 9, b: br.y })) {
        this.die()
        this.say('The thorns take her.', 120)
        return
      }
    }
    for (const sp of this.spiders) {
      if (sp.phaseName === 'rest') continue
      if (overlap(inner, { l: sp.x - 5, r: sp.x + 5, t: sp.y - 4, b: sp.y + 7 })) {
        this.die()
        this.say('The spider drops onto her.', 120)
        return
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
        return
      }
    }
    for (const sn of this.sirens) {
      if (overlap(inner, { l: sn.x - 6, r: sn.x + 6, t: sn.y - 14, b: sn.y + 22 })) {
        this.die()
        this.say('Sally sits down among the bones to listen, and never rises.', 160)
        return
      }
    }
    if (this.charybdis && this.overSea(h.x) && h.y > this.seaY + DROWN && h.mover !== this.ship) {
      this.die()
      this.say('Charybdis takes Sally down into the dark water.', 140)
      return
    }
    for (const hd of this.heads) {
      if (hd.bite && overlap(inner, { l: hd.pos.x - 7, r: hd.pos.x + 7, t: hd.pos.y - 6, b: hd.pos.y + 6 })) {
        this.die()
        this.say('Scylla takes her, as she took six of Odysseus\u2019s men.', 140)
        return
      }
    }
    for (const gy of this.geysers) {
      const t = (this.tick + gy.phase) % GEYSER.cycle
      if (t < GEYSER.idle + GEYSER.bubble) continue
      const e = t - GEYSER.idle - GEYSER.bubble,
        len = GEYSER.cycle - GEYSER.idle - GEYSER.bubble
      const top = (gy.r + 1) * TILE - GEYSER.height * Math.min(1, e / 8, (len - e) / 10)
      if (overlap(inner, { l: gy.c * TILE + 3, r: gy.c * TILE + 13, t: top, b: (gy.r + 1) * TILE })) {
        this.die()
        return
      }
    }
    for (const m of this.maidens) {
      if (overlap(inner, { l: m.x - MAIDEN.w / 2, r: m.x + MAIDEN.w / 2, t: m.y - MAIDEN.h, b: m.y })) {
        this.die()
        return
      }
      const sp = this.spearBox(m)
      if (sp && overlap(inner, sp)) {
        this.die()
        return
      }
    }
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

  draw(ctx) {
    const f = this.frame
    const at = this.tick % ATLAS.every
    const shaking = this.setting === 'garden' && at >= ATLAS.every - ATLAS.shake && this.status === 'playing'
    if (shaking) {
      const k = Math.sin(((at - (ATLAS.every - ATLAS.shake)) / ATLAS.shake) * Math.PI)
      ctx.save()
      ctx.translate(Math.round((Math.random() - 0.5) * 3 * k), Math.round((Math.random() - 0.5) * 3 * k))
    }
    drawBackdrop(ctx, this.zone, this.setting)
    drawWeatherBack(ctx, this.weather)
    if (this.setting === 'loom') drawLoomWindowFlash(ctx, this.weather.flash)
    if (this.ladon)
      drawTreeCrown(ctx, this.ladon.x, this.ladon.w, this.ladon.yTop, this.ladon.yBase, (ROWS - 2) * TILE, f)
    drawTiles(ctx, { tiles: this.tilesNoBands }, f, this.crumble)
    for (const b of this.bands) drawBandRun(ctx, b.c0, b.c1, b.r, b.hits, b.snapT, f)
    for (const sr of this.starRuns) drawStarlightRun(ctx, sr.c0, sr.c1, sr.r, sr.group, this.starLit[sr.group], f)
    if (this.thrones) drawThrones(ctx, this.thrones.c, this.thrones.r, f, this.offered)
    if (this.exit) drawExit(ctx, this.exit.c, this.exit.r, this.zone, this.exitOpen, f, this.exit.style)
    for (const t of this.torches) drawTorch(ctx, t.c, t.r, f)
    const odyScene = this.scene && this.scene.kind === 'odysseus'
    const araScene = this.scene && this.scene.kind === 'arachne'
    const hesScene = this.scene && this.scene.kind === 'hesperides'
    if (this.ladon) {
      const quiet = hesScene && this.scene.t >= HES.dark
      drawLadon(
        ctx,
        this.ladon.x,
        this.ladon.w,
        this.ladon.yTop,
        this.ladon.yBase,
        f,
        quiet ? [] : this.breaths.map((b) => ({ x: b.x, y: b.y, dir: b.dir, state: b.state })),
      )
      if (!quiet)
        for (const b of this.breaths)
          if (b.state === 'breathe') drawBreath(ctx, b.x + b.dir * 10, b.y, b.dir, BREATH_LEN - 10, f)
    }
    for (const d of this.dials) drawDial(ctx, d.c, d.r, d.group, this.starLit[d.group], f)
    for (const br of this.brambles) drawBramble(ctx, br.x0, br.dir, br.y, br.len, f)
    if (this.pedestal && !(hesScene && this.scene.t >= HES.dark))
      drawPedestal(ctx, this.pedestal.c, this.pedestal.r, f, this.appleLaid)
    for (const ap of this.apples) if (!ap.got && !hesScene) drawApple(ctx, ap.c, ap.r, f)
    if (this.loom && !(araScene && this.scene.t >= ARA.dark))
      drawLoom(ctx, this.loom.c, this.loom.r, f, this.spoolLaid, this.spools.length, true)
    for (const sp of this.spools) if (!sp.got) drawSpool(ctx, sp.c, sp.r, f)
    if (!(araScene && this.scene.t >= ARA.dark)) {
      for (const sh of this.shuttles) drawShuttle(ctx, sh.x, sh.y, sh.dir, sh.minX, sh.maxX, f)
      for (const sp of this.spiders) drawSpider(ctx, sp.x, 0, sp.y, f, sp.phaseName)
    }
    if (this.cave) drawScyllaCave(ctx, this.cave.c, this.cave.r, f)
    for (const sn of this.sirens) drawSiren(ctx, sn.c, sn.r, f, sn.dir, true)
    if (this.ship && !(odyScene && this.scene.t >= ODY.dark)) {
      drawShipDeck(
        ctx,
        this.ship.x,
        this.ship.y,
        this.ship.w,
        f,
        this.cargo === 'rope' ? this.ropeTied : 0,
        this.cargo === 'rope' ? this.ropes.length : 0,
      )
      if (this.cargo === 'oar')
        for (let k = 0; k < this.ropeTied; k++)
          drawOarOnDeck(ctx, this.ship.x + 14 + k * 3, this.ship.y - 2 - k, this.ship.w - 34)
    }
    for (const rp of this.ropes) if (!rp.got) (rp.kind === 'oar' ? drawOar : drawRope)(ctx, rp.c, rp.r, f)
    for (const wx of this.waxes) if (!wx.got) drawWax(ctx, wx.c, wx.r, f)
    for (const g of this.gears) drawGear(ctx, g.cx, g.cy, g.R, g.angle, g.gondolas)
    for (const L of this.lifts) drawLift(ctx, L.x, L.y, L.w, L.top)
    for (const g of this.gongs) drawGong(ctx, g.c, g.r, f, g.swing)
    for (const gy of this.geysers) drawGeyser(ctx, gy.c, gy.r, (this.tick + gy.phase) % GEYSER.cycle)
    for (const ig of this.ingots) if (!ig.got) drawIngot(ctx, ig.c, ig.r, ig.metal, f)
    if (this.forge) drawForge(ctx, this.sprites, this.forge.c, this.forge.r, f, this.delivered, this.forged)
    for (const m of this.maidens) {
      const thrust = m.state === 'thrust'
      const fr = thrust
        ? Math.min(2, Math.floor(((MAIDEN.thrust - m.timer) / MAIDEN.thrust) * 3))
        : Math.floor(m.t / 12) % 4
      drawSprite(ctx, this.sprites.maiden, thrust ? 'thrust' : 'walk', fr, m.x, m.y, m.dir < 0)
    }
    for (const it of this.items) {
      if (it.got) continue
      if (it.type === 'relic') drawRelic(ctx, it.c, it.r, f)
      else if (it.type === 'seed') drawSeed(ctx, it.c, it.r, f)
      else if (it.type === 'labrys') drawLabrys(ctx, it.c, it.r, f)
      else if (GIFTS.includes(it.type))
        drawGift(ctx, it.type, it.c * TILE + 8, it.r * TILE + 9 + Math.sin(f / 12 + it.c) * 1.2, f)
      else drawObol(ctx, it.c, it.r, f)
    }
    for (const st of this.statues) drawStatue(ctx, this.sprites, st.c, st.r, st.variant ?? 0)
    for (const m of this.medusas) {
      drawMedusa(ctx, this.sprites, m.x, m.y, m.dir, m.state, m.t)
      if (m.state !== 'rest' && this.status !== 'cutscene') {
        const e = this.medusaEye(m)
        drawGaze(ctx, e.x, e.y, m.dir, MEDUSA.range, m.state === 'gaze' ? 1 : 0.35 * (1 - m.timer / MEDUSA.wake), f)
      }
    }
    for (const t of this.tantali) drawTantalus(ctx, this.sprites, t.c, t.r, f)
    for (const fr of this.fruits) if (!fr.got) drawFruit(ctx, fr.x, fr.y, f)
    for (const w of this.wheels) drawWheel(ctx, w.cx, w.cy, w.angle, f)
    for (const sy of this.sisyphi) {
      const pushing = sy.state === 'push'
      drawSprite(
        ctx,
        this.sprites.sisyphus,
        pushing ? 'push' : 'despair',
        pushing ? Math.floor(sy.t / 15) % 4 : 0,
        sy.x - sy.dir * 4,
        sy.y,
        sy.dir < 0,
      )
      if (pushing) drawBoulder(ctx, sy.x + sy.dir * 10, sy.y - BOULDER.r, sy.t * 0.02 * sy.dir)
      if (sy.boulder) drawBoulder(ctx, sy.boulder.x, sy.boulder.y, sy.boulder.angle)
    }
    for (const fy of this.ferries) drawFerry(ctx, fy.x, fy.deckY, fy.dir, this.sprites, f, fy.vx !== 0)
    for (const cb of this.cerberi) {
      const anim = cb.state === 'lunge' ? 'run' : cb.state === 'return' ? 'run' : cb.state === 'rest' ? 'rest' : 'idle'
      drawCerberus(ctx, this.sprites, cb.x, cb.y, cb.dir, anim, f, cb.post)
    }
    for (const s of this.skeletons) {
      drawSprite(ctx, this.sprites.skeleton, 'walk', frameAt(this.sprites.skeleton, 'walk', s.t), s.x, s.y, s.dir < 0)
    }
    for (const m of this.minotaurs) {
      const anim = m.state === 'patrol' ? 'walk' : m.state
      drawSprite(ctx, this.sprites.minotaur, anim, frameAt(this.sprites.minotaur, anim, m.t), m.x, m.y, m.dir < 0)
    }
    this.drawHero(ctx)
    if (this.appleCarried && this.status === 'playing') {
      for (let k = 0; k < this.appleCarried; k++)
        drawAppleAt(ctx, this.hero.x - this.hero.dir * 5 + k * 3 - 3, this.hero.y - 13 - (k % 2) * 3)
    }
    if (this.spoolCarried && this.status === 'playing') {
      for (let k = 0; k < Math.min(this.spoolCarried, 3); k++)
        drawSpoolAt(ctx, this.hero.x - this.hero.dir * 6, this.hero.y - 12 - k * 5, f)
    }
    if (this.ropeCarried && this.status === 'playing') {
      if (this.cargo === 'oar') drawOarCarried(ctx, this.hero.x, this.hero.y - 20, this.hero.dir, this.ropeCarried)
      else drawRopeCoil(ctx, this.hero.x - this.hero.dir * 4, this.hero.y - 16)
    }
    if (this.charybdis) {
      const calm = odyScene && this.scene.t >= ODY.dark
      const cx = this.charybdis.c * TILE + 8
      drawSea(
        ctx,
        calm ? SEA.mid : this.seaY,
        f,
        this.seaCols,
        calm ? null : { x: cx },
        calm ? null : seaPhase(this.tick),
      )
    }
    if (this.cave && !(odyScene && this.scene.t >= ODY.dark)) {
      this.heads.forEach((hd, i) => drawScyllaHead(ctx, hd.anchor, hd.pos ?? hd.anchor, hd.gape, f, i))
    }
    if (this.songOn && this.status === 'playing') {
      const h = this.hero
      let sn = null
      for (const s2 of this.sirens) if (!sn || Math.abs(s2.x - h.x) < Math.abs(sn.x - h.x)) sn = s2
      const sx = sn.x,
        sy = sn.y,
        hx = h.x,
        hy = h.y - 18
      for (let strand = 0; strand < 2; strand++) {
        for (let k = 0; k < 40; k++) {
          const u = (k / 40 + f / 160 + strand * 0.5) % 1 // flowing towards the Siren
          const x = hx + (sx - hx) * u,
            y = hy + (sy - hy) * u + Math.sin(u * 12 + f / 8 + strand * 3) * 4
          ctx.fillStyle = `rgba(220,180,255,${0.55 * Math.sin(u * Math.PI)})`
          ctx.fillRect(Math.round(x), Math.round(y), 2, 1)
        }
      }
    }
    for (const s of this.shades) {
      drawSprite(
        ctx,
        this.sprites.shade,
        'drift',
        frameAt(this.sprites.shade, 'drift', s.t),
        s.x,
        s.y,
        this.hero.x < s.x,
      )
    }
    if (this.eury) {
      ctx.globalAlpha = 0.8 * (1 - this.eury.fade)
      drawSprite(
        ctx,
        this.sprites.eurydice,
        'drift',
        frameAt(this.sprites.eurydice, 'drift', this.eury.t),
        this.eury.x,
        this.eury.y,
        this.eury.x > this.hero.x,
      )
      ctx.globalAlpha = 1
    }
    if (this.setting === 'labyrinth') this.drawLabyrinthLight(ctx)
    if (this.setting === 'ascent') {
      const lights = [{ x: this.hero.x, y: this.hero.y - 16, r: LIGHT.ascentSally }]
      if (this.eury && this.eury.fade < 1)
        lights.push({ x: this.eury.x, y: this.eury.y - 16, r: LIGHT.eurydice * (1 - this.eury.fade) + 1 })
      if (this.exit) lights.push({ x: this.exit.c * TILE + TILE, y: this.exit.r * TILE, r: LIGHT.daylight })
      for (const t of this.torches) lights.push({ x: t.c * TILE + 8, y: t.r * TILE + 4, r: LIGHT.torch, warm: true })
      drawDarkness(ctx, lights, 0.9)
    }
    drawWeatherFront(ctx, this.weather)
    if (shaking) ctx.restore()
    this.drawHud(ctx)

    if (this.status === 'cutscene' || (this.status === 'won' && this.scene)) this.drawScene(ctx)
    if (this.intro) {
      this.drawIntro(ctx)
      return
    }
    if (this.status === 'dead') {
      ctx.fillStyle = `rgba(120,10,10,${0.4 * Math.abs(Math.sin(this.timer / 6))})`
      ctx.fillRect(0, 0, VIEW_W, VIEW_H)
      banner(ctx, 'You have perished', '#c86a5a')
    }
    if (this.status === 'lost' && this.timer > 30) banner(ctx, 'Eurydice is lost', '#a8b4c4')
    if (this.status === 'stone' && this.timer > 30) banner(ctx, 'Turned to stone', '#a8a49c')
    if (this.status === 'won') {
      ctx.fillStyle = 'rgba(0,0,0,0.45)'
      ctx.fillRect(0, 0, VIEW_W, VIEW_H)
      banner(ctx, 'The tale is remembered', this.zone.accent, 'ENTER TO PLAY AGAIN  ·  ESC FOR THE EDITOR')
    }
  }

  drawLabyrinthLight(ctx) {
    const f = this.frame
    const lights = [{ x: this.hero.x, y: this.hero.y - 16, r: LIGHT.sally }]
    for (const t of this.torches) {
      lights.push({
        x: t.c * TILE + 8,
        y: t.r * TILE + 4,
        r: LIGHT.torch + Math.sin(f / 4 + t.c) * 2 + Math.sin(f / 7.3 + t.r) * 2,
        warm: true,
      })
    }
    if (this.exit && this.exitOpen)
      lights.push({ x: this.exit.c * TILE + TILE, y: this.exit.r * TILE, r: LIGHT.exit, warm: true })
    drawDarkness(ctx, lights)
    if (this.thread) {
      const tail = this.thread.broken ? null : { x: this.hero.x, y: this.hero.y - 8 }
      drawThread(ctx, this.thread.points, tail, this.thread.broken, f)
    }
    for (const m of this.minotaurs) {
      const ex = m.x + m.dir * (m.state === 'charge' || m.state === 'paw' ? 9 : 6)
      const ey = m.y - (m.state === 'charge' || m.state === 'paw' ? 24 : 28)
      ctx.fillStyle = 'rgba(255,60,30,0.9)'
      ctx.fillRect(Math.round(ex), Math.round(ey), 1, 1)
      ctx.fillStyle = 'rgba(255,60,30,0.25)'
      ctx.fillRect(Math.round(ex) - 1, Math.round(ey) - 1, 3, 3)
    }
  }

  drawScene(ctx) {
    if (this.scene.kind === 'odysseus') {
      this.drawOdysseusScene(ctx)
      return
    }
    if (this.scene.kind === 'arachne') {
      this.drawArachneScene(ctx)
      return
    }
    if (this.scene.kind === 'hesperides') {
      this.drawHesperidesScene(ctx)
      return
    }
    const t = this.scene.t,
      f = this.frame,
      S = SCENE
    const ex = this.exit.c * TILE,
      ground = (this.exit.r + 1) * TILE
    const stoneX = ex + 16
    const waterY = ground + 16
    const onStone = GIFTS.filter((g, i) => t < [S.sandals, S.helm, S.shield][i])
    if (t >= S.light) {
      const shipX = Math.min(ex - 6, -100 + (Math.max(0, t - S.lit) / (S.shipIn - S.lit)) * (ex + 94))
      drawShip(ctx, shipX, waterY)
      if (t >= S.shipIn) {
        let px,
          dir = 1,
          walking = false
        if (t < S.walked) {
          px = shipX + (stoneX - 6 - shipX) * ((t - S.shipIn) / (S.walked - S.shipIn))
          walking = true
        } else if (t < S.turn) {
          px = stoneX - 6
        } else {
          px = stoneX - 6 + (t - S.turn) * 0.6
          dir = -1
          walking = true
        } 
        this.drawPerseus(ctx, px, ground, dir, walking, f, {
          sandals: t >= S.sandals,
          helm: t >= S.helm,
          shield: t >= S.shield,
          raised: t >= S.turn,
        })
      }
    }
    onStone.forEach((g, i) => {
      if (t >= S.gone - 20) drawGift(ctx, g, ex + 7 + i * 9, ground - 10, f)
    })
    let dark = 0
    if (t >= S.gone && t < S.dark) dark = (t - S.gone) / (S.dark - S.gone)
    else if (t >= S.dark && t < S.light) dark = 1
    else if (t >= S.light && t < S.lit) dark = 1 - (t - S.light) / (S.lit - S.light)
    else if (t >= S.away && t < S.end) dark = (t - S.away) / (S.end - S.away)
    else if (t >= S.end) dark = 1
    if (dark > 0) {
      ctx.fillStyle = `rgba(0,0,0,${dark})`
      ctx.fillRect(0, 0, VIEW_W, VIEW_H)
    }
    if (t >= S.end + 20 && this.status === 'cutscene') {
      const a = Math.min(1, (t - S.end - 20) / 60)
      ctx.globalAlpha = a
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      ctx.font = 'italic 17px Almendra, serif'
      ctx.fillStyle = '#d8ccb0'
      ctx.fillText('And so it was that Perseus came to the isle of the Gorgons\u2026', VIEW_W / 2, VIEW_H / 2 - 10)
      ctx.globalAlpha = 1
    }
  }

  drawHesperidesScene(ctx) {
    const t = this.scene.t,
      f = this.frame,
      S = HES
    if (this.pedestal && t >= S.light && t < S.end) {
      const px = this.pedestal.c * TILE + 8,
        base = (this.pedestal.r + 1) * TILE
      drawPedestal(ctx, this.pedestal.c, this.pedestal.r, f, t < S.rise ? this.apples.length : 0)
      if (t >= S.nymphs) {
        const a = Math.min(1, (t - S.nymphs) / 60) * (t >= S.done - 40 ? Math.max(0, (S.done - t) / 40) : 1)
        ;[-22, 22, 40].forEach((dx, i) => drawHesperis(ctx, px + dx, base, f, a, i))
      }
      if (t >= S.rise) {
        const k = Math.min(1, (t - S.rise) / (S.glow - S.rise))
        this.apples.forEach((ap, i) => {
          const tx = ap.c * TILE + 8,
            ty = (ap.r + 1) * TILE - 6
          const sx = px - 4 + i * 4,
            sy = base - 28
          const e = k * k * (3 - 2 * k)
          const x = sx + (tx - sx) * e,
            y = sy + (ty - sy) * e - Math.sin(e * Math.PI) * 50
          if (k < 1) {
            ctx.fillStyle = 'rgba(255,220,100,0.25)'
            ctx.beginPath()
            ctx.arc(x, y, 7, 0, Math.PI * 2)
            ctx.fill()
            drawAppleAt(ctx, x, y)
          } else drawApple(ctx, ap.c, ap.r, f)
        })
      }
      if (t >= S.glow && this.ladon) {
        const g = Math.max(0, 1 - (t - S.glow) / 160)
        const cx = this.ladon.x + this.ladon.w / 2,
          cy = (this.ladon.yTop + this.ladon.yBase) / 2
        const rg = ctx.createRadialGradient(cx, cy, 10, cx, cy, 200)
        rg.addColorStop(0, `rgba(255,220,120,${0.35 * g})`)
        rg.addColorStop(1, 'rgba(255,220,120,0)')
        ctx.fillStyle = rg
        ctx.fillRect(0, 0, VIEW_W, VIEW_H)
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
      ctx.fillText('Athena carried the apples back to the garden,', VIEW_W / 2, VIEW_H / 2 - 22)
      ctx.fillText('for it was not right that they should be kept anywhere else.', VIEW_W / 2, VIEW_H / 2 + 2)
      ctx.globalAlpha = 1
    }
  }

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
      drawLoom(ctx, this.loom.c, this.loom.r, f, torn ? 0 : this.spools.length, this.spools.length, false)
      if (torn) {
        ctx.save()
        ctx.beginPath()
        ctx.rect(lx + 8, top + 6, w - 16, 38)
        ctx.clip()
        drawLoom(ctx, this.loom.c, this.loom.r, f, this.spools.length, this.spools.length, false)
        ctx.restore()
        const k = Math.min(1, (t - S.tear) / 30)
        ctx.fillStyle = '#0a0608'
        ctx.beginPath()
        ctx.moveTo(lx + w / 2 - 1, top + 6)
        for (let yy = 0; yy <= 38; yy += 4) ctx.lineTo(lx + w / 2 + (yy % 8 ? 3 : -3) * k, top + 6 + yy)
        for (let yy = 38; yy >= 0; yy -= 4) ctx.lineTo(lx + w / 2 + (yy % 8 ? 3 : -3) * k + 4 * k, top + 6 + yy)
        ctx.closePath()
        ctx.fill()
      }
      const ax = lx + w + 4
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
      } 
      if (t >= S.spider) {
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
  }

  drawOdysseusScene(ctx) {
    const t = this.scene.t,
      f = this.frame,
      S = ODY
    if (t >= S.light && t < S.sail + 40) {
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
  }

  drawPerseus(ctx, x, y, dir, walking, f, gear) {
    const sheet = this.sprites.perseus
    const fr = walking ? Math.floor(f / 8) % 4 : 0
    drawSprite(ctx, sheet, walking ? 'walk' : 'idle', fr, x, y, dir < 0)
    if (gear.sandals) {
      const flap = Math.floor(f / 5) % 2
      ctx.fillStyle = '#f0f0f0'
      ctx.fillRect(Math.round(x - dir * 4) - 1, y - 4 - flap, 3, 2)
      ctx.fillRect(Math.round(x - dir * 5) - 1, y - 6 - flap, 2, 2)
    }
    if (gear.helm) {
      ctx.fillStyle = '#1a1820'
      ctx.fillRect(Math.round(x) - 4, y - 32, 8, 4)
      ctx.fillStyle = '#4a2a6a'
      ctx.fillRect(Math.round(x) - 1, y - 35, 2, 3)
    }
    if (gear.shield) this.drawShieldOn(ctx, x, y, dir, gear.raised, f)
  }

  drawShieldOn(ctx, x, y, dir, raised, f) {
    const sx = raised ? x + dir * 6 : x + dir * 1,
      sy = raised ? y - 23 : y - 14
    ctx.fillStyle = '#6a4a1c'
    ctx.beginPath()
    ctx.arc(sx, sy, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#c8963c'
    ctx.beginPath()
    ctx.arc(sx, sy, 4, 0, Math.PI * 2)
    ctx.fill()
    if (raised) {
      ctx.fillStyle = `rgba(160,220,110,${0.5 + 0.3 * Math.sin(f / 6)})`
      ctx.fillRect(Math.round(sx) - 1, Math.round(sy) - 1, 2, 2)
    } else {
      ctx.fillStyle = '#f0d890'
      ctx.fillRect(Math.round(sx) - 2, Math.round(sy) - 2, 2, 1)
    }
  }

  drawHero(ctx) {
    const h = this.hero
    const sheet = this.sprites.sally
    if (this.status === 'cutscene' && this.scene.t >= SCENE.gone - 30) {
      ctx.globalAlpha = Math.max(0, 1 - (this.scene.t - (SCENE.gone - 30)) / 30)
    }
    if (this.status === 'cutscene' && this.scene.t >= SCENE.gone) {
      ctx.globalAlpha = 1
      return
    }
    if (this.status === 'stone') {
      ctx.save()
      ctx.filter = 'grayscale(1) brightness(0.8) contrast(1.3)'
      if (this.timer > 55) ctx.globalAlpha = Math.max(0, 1 - (this.timer - 55) / 30)
      drawSprite(ctx, sheet, h.state === 'climb' ? 'climb' : 'idle', 0, h.x, h.y, h.dir < 0)
      ctx.restore()
      if (this.timer > 50) {
        ctx.fillStyle = '#8a8680'
        for (let i = 0; i < 14; i++) {
          const k = this.timer - 50
          ctx.fillRect(
            Math.round(h.x - 6 + ((i * 7) % 12)),
            Math.round(h.y - 28 + ((i * 11) % 26) + k * (0.6 + (i % 3) * 0.3)),
            1,
            1,
          )
        }
      }
      return
    }
    if (this.status === 'dead' && Math.floor(this.timer / 4) % 2) return // flicker
    let anim = 'idle',
      fr = frameAt(sheet, 'idle', h.t)
    if (h.state === 'climb') {
      anim = 'climb'
      fr = Math.floor(h.y / 6) % 2
    } else if (h.state === 'jump' && h.vy < 0) {
      anim = 'jump'
      fr = 0
    } else if (h.state === 'jump' || h.state === 'fall') {
      anim = 'fall'
      fr = 0
    } else if (h.moving) {
      anim = 'walk'
      fr = Math.floor(h.x / 4) % 4
    }
    drawSprite(ctx, sheet, anim, fr, h.x, h.y, h.dir < 0)
    ctx.globalAlpha = 1
    if (this.has('shield') && h.state !== 'climb') this.drawShieldOn(ctx, h.x, h.y, h.dir, h.raised, this.frame)
    if (this.carrying !== null && this.status === 'playing') drawIngotBar(ctx, this.carrying, h.x + h.dir * 5, h.y - 14)
  }

  drawIntro(ctx) {
    const a = Math.min(1, this.intro.t / 30)
    ctx.fillStyle = `rgba(3,2,5,${0.82 * a})`
    ctx.fillRect(0, 0, VIEW_W, VIEW_H)
    ctx.globalAlpha = a
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.fillStyle = this.zone.accent
    ctx.font = '14px Almendra, serif'
    ctx.fillText(this.zone.name.toUpperCase(), VIEW_W / 2, 70)
    ctx.font = '30px Almendra, serif'
    ctx.fillStyle = '#e8dcc0'
    ctx.fillText(this.source.name, VIEW_W / 2, 90)
    ctx.fillStyle = this.zone.accent
    ctx.fillRect(VIEW_W / 2 - 60, 132, 120, 1)
    if (this.source.intro) {
      ctx.font = 'italic 15px Almendra, serif'
      ctx.fillStyle = '#b8ae98'
      wrap(ctx, this.source.intro, VIEW_W / 2, 146, 400, 19)
    }
    ctx.font = '16px VT323, monospace'
    ctx.fillStyle = '#7d7486'
    ctx.fillText(
      'QAOP / ARROWS MOVE  ·  SPACE JUMP  ·  SHIFT SHIELD  ·  R RESTART  ·  ESC EDITOR',
      VIEW_W / 2,
      VIEW_H - 46,
    )
    if (this.intro.t > 20 && Math.floor(this.frame / 30) % 2) ctx.fillText('PRESS ANY KEY', VIEW_W / 2, VIEW_H - 28)
    ctx.globalAlpha = 1
  }

  drawHud(ctx) {
    const y = VIEW_H
    ctx.fillStyle = '#08070a'
    ctx.fillRect(0, y, VIEW_W, HUD_H)
    ctx.fillStyle = this.zone.accent
    ctx.globalAlpha = 0.6
    ctx.fillRect(0, y, VIEW_W, 1)
    ctx.globalAlpha = 1
    ctx.textBaseline = 'top'
    ctx.textAlign = 'left'
    ctx.font = '13px Almendra, serif'
    ctx.fillStyle = this.zone.accent
    ctx.fillText(this.zone.name, 6, y + 2)
    ctx.font = '16px VT323, monospace'
    ctx.fillStyle = '#cfc6b2'
    ctx.fillText(this.source.name, 6, y + 16)

    const c = this.collected
    const counters = []
    if (c.relicsTotal) counters.push(`RELICS ${c.relics}/${c.relicsTotal}`)
    if (this.seedsTotal) counters.push(`SEEDS ${c.seeds}/${this.seedsTotal}`)
    if (c.axesTotal) counters.push(`AXES ${c.axes}/${c.axesTotal}`)
    if (c.fruitTotal) counters.push(`FRUIT ${c.fruit}/${c.fruitTotal}`)
    if (c.giftsTotal) counters.push(`GIFTS ${c.gifts}/${c.giftsTotal}`)
    if (this.eury) counters.push(this.eury.lost ? 'EURYDICE IS LOST' : 'EURYDICE FOLLOWS')
    if (this.thread) counters.push(this.thread.broken ? 'THREAD CUT' : 'THREAD WHOLE')
    if (this.apples.length) {
      counters.push(`APPLES ${this.appleLaid}/${this.apples.length}`)
      if (this.appleCarried) counters.push(`CARRYING ${this.appleCarried}`)
      if (this.starLit[0] > 0) counters.push(`SILVER ${Math.ceil(this.starLit[0] / 60)}s`)
      if (this.starLit[1] > 0) counters.push(`GOLD ${Math.ceil(this.starLit[1] / 60)}s`)
    }
    if (this.spools.length) {
      counters.push(`THREAD ${this.spoolLaid}/${this.spools.length}`)
      if (this.spoolCarried) counters.push(`CARRYING ${this.spoolCarried}`)
    }
    if (this.ropes.length) {
      counters.push(`${this.cargo === 'oar' ? 'OARS' : 'ROPE'} ${this.ropeTied}/${this.ropes.length}`)
      if (this.ropeCarried) counters.push(`CARRYING ${this.ropeCarried}`)
      if (this.waxT > 0) counters.push(`WAX ${Math.ceil(this.waxT / 60)}s`)
      else if (this.songOn) counters.push('THE SONG!')
    }
    if (this.ingots.length) {
      counters.push(this.forged ? 'THE SHIELD IS FORGED' : `METALS ${this.delivered.length}/${this.ingots.length}`)
      if (this.carrying !== null) counters.push(`CARRYING ${METALS[this.carrying].name.toUpperCase()}`)
    }
    if (this.ferries.length || this.items.some((i) => i.type === 'obol')) counters.push(`OBOLS ${this.obols}`)
    ctx.textAlign = 'right'
    ctx.fillStyle = '#cfc6b2'
    ctx.fillText(counters.join('   '), VIEW_W - 6, y + 2)
    ctx.fillStyle = '#9a5a4e'
    ctx.fillText(`DEATHS ${this.deaths}`, VIEW_W - 6, y + 16)

    if (this.msg) {
      const fade = Math.min(1, this.msg.t / 30, (this.msg.max - this.msg.t + 1) / 10)
      ctx.font = 'italic 14px Almendra, serif'
      const w = ctx.measureText(this.msg.text).width + 24
      ctx.globalAlpha = fade
      ctx.fillStyle = 'rgba(4,3,6,0.78)'
      ctx.fillRect(VIEW_W / 2 - w / 2, 22, w, 20)
      ctx.fillStyle = this.zone.accent
      ctx.fillRect(VIEW_W / 2 - w / 2, 22, w, 1)
      ctx.fillRect(VIEW_W / 2 - w / 2, 41, w, 1)
      ctx.textAlign = 'center'
      ctx.fillStyle = '#e0d4b8'
      ctx.fillText(this.msg.text, VIEW_W / 2, 25)
      ctx.globalAlpha = 1
    }
  }
}

function wrap(ctx, text, x, y, maxW, lineH) {
  const words = text.split(/\s+/)
  let line = ''
  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y)
      y += lineH
      line = w
    } else {
      line = test
    }
  }
  if (line) ctx.fillText(line, x, y)
}

function banner(ctx, text, colour, sub) {
  const h = sub ? 52 : 38
  const top = VIEW_H / 2 - 24
  ctx.fillStyle = 'rgba(4,3,6,0.85)'
  ctx.fillRect(0, top, VIEW_W, h)
  ctx.fillStyle = colour
  ctx.globalAlpha = 0.5
  ctx.fillRect(0, top, VIEW_W, 1)
  ctx.fillRect(0, top + h - 1, VIEW_W, 1)
  ctx.globalAlpha = 1
  ctx.font = '26px Almendra, serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  ctx.fillStyle = colour
  ctx.fillText(text, VIEW_W / 2, top + 5)
  if (sub) {
    ctx.font = '16px VT323, monospace'
    ctx.fillStyle = '#cfc6b2'
    ctx.fillText(sub, VIEW_W / 2, top + 34)
  }
}
