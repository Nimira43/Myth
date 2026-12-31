// Tuning for every system in the game: speeds, sizes and the timelines of the cutscenes

import { TILE } from '../config.js'

export const KEYS = {
  left: ['ArrowLeft', 'KeyO'],
  right: ['ArrowRight', 'KeyP'],
  up: ['ArrowUp', 'KeyQ'],
  down: ['ArrowDown', 'KeyA'],
  jump: ['Space'],
  shield: ['ShiftLeft', 'ShiftRight', 'KeyZ'],
}

export const FERRY_W = 48
export const FERRY_SPEED = 0.9
export const FERRY_BOARD_DELAY = 30 // frames Sally must stand on the deck before Charon sets off
export const SHADE_SPEED = 0.5
export const SHADE_BOX = { w: 10, h: 26 }
export const CERBERUS = {
  chain: 3 * TILE,
  sight: 3 * TILE + 24,
  lunge: 3,
  back: 0.8,
  snarl: 24,
  rest: 150,
  w: 30,
  h: 20,
}
export const MINOTAUR = { walk: 0.7, charge: 3.2, sight: 9 * TILE, paw: 36, stunWall: 100, stunEdge: 50, w: 16, h: 32 }
export const THREAD_STEP = 6 // px Sally moves before the thread gets a new point
export const LIGHT = { sally: 62, torch: 46, exit: 40, ascentSally: 84, eurydice: 26, daylight: 70 }
export const FRUIT = { sense: 44, flee: 1.3, home: 0.3 }
export const BOULDER = { r: 7, speed: 1.5, push: 150, life: 2400 }
export const WHEEL_SPIN = 0.025
export const EURYDICE_GAP = 34 // how far behind Sally she walks, along the path
export const MEDUSA = { rest: 170, wake: 45, gaze: 140, range: 15 * TILE, w: 16, h: 32 }
export const SANDALS_JUMP = 1.22 // the winged sandals lift every jump
export const GIFTS = ['sandals', 'shield', 'helm']
// the Perseus cutscene, in frames from the moment Sally lays the gifts down
export const SCENE = {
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

// the Forge of Etna
export const LIFT = { speed: 0.8, wait: 50, w: 32 }
export const GEAR = { spin: 0.012, gondolaW: 22 }
export const MAIDEN = { walk: 0.5, every: 160, thrust: 30, w: 12, h: 28, reach: 18 }
export const GONG_COOLDOWN = 60
// the Tapestry Hall
export const BOUNCE_V = -6.0 // a woven band throws Sally about five and a half tiles up
export const SHUTTLE = { speed: 1.4, w: 14, h: 6 }
// the Arachne cutscene, in frames from the moment the last spool is laid at the loom
// the Hesperides cutscene, in frames from the moment the last apple is laid on the pedestal
export const HES = {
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
export const BREATH_LEN = 4 * TILE
// the Hall of Two Truths
export const AMMIT = { pace: 0.6, rush: 2.2, lunge: 50, recover: 70, low: 0.8 }
export const SCRIBE = { cycle: 200, warn: 40, fire: 50 }
// the weighing cutscene, in frames from the moment the last scarab is laid by the heart
export const WGH = {
  gone: 50,
  dark: 80,
  light: 170,
  lit: 200,
  level: 260,
  thoth: 270,
  write: 320,
  slink: 340,
  doors: 540,
  done: 780,
  end: 840,
  text: 860,
}
export const ARA = {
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
// the Strait of Anthemoessa
export const WAX_TIME = 480
export const PULL = { idle: 0.6, toward: 0.7, away: 0.85 }
export const DROWN = 6 // how far below the surface Sally's feet can go before the sea has her
// the Odysseus cutscene, in frames from the moment the last rope is tied
export const ODY = { gone: 50, dark: 80, light: 180, lit: 210, sail: 820, end: 880, text: 900 }

export const overlap = (a, b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t

// The Night Barque of Ra: the brazier's light, and Apophis
export const LIGHT_RA = {
  Rmax: 420, // the reach of the brazier's light when it has just been fed (px)
  Rmin: 64, // what is left when it has burned down: the barque itself
  drain: 1 / 3600, // fuel lost per frame on its own: a full brazier lasts a minute
  first: 360, // the first time Apophis drinks, in frames from the start
  cycle: 660, // then every 11 seconds
  warn: 60, // his eyes burn and his jaws open first
  drink: 150, // then he drinks for two and a half seconds
  drinkDrain: 0.22 / 150, // and takes this much of the fuel each frame he drinks
  edge: 22, // akh-light this close to the edge of the light flickers
}
export const APOPHIS = {
  rise: 32, // how high each coil rises above the sand
  period: 260, // frames for a coil to rise and fall
  aim: 55, // his head draws back, eyes fixed on where she stands
  strike: 12, // the lunge
  bite: 18, // jaws shut on the spot
  back: 28, // and back up
  cool: 70, // a breath before he can strike again
  plantGap: 18, // frames between knives
}
// the ending: frames from the moment the last knife goes in
export const RA = {
  gone: 50,
  dark: 80,
  light: 170,
  lit: 200,
  isis: 230,
  serqet: 320,
  bind: 400,
  spew: 500,
  sail: 620,
  dawn: 820,
  write: 900,
  done: 1140,
  end: 1200,
  text: 1220,
}

// The Tomb of Osiris: Set's sandstorm, the Set-animals, and the lament
export const GUST = {
  first: 240, // frames before Set's first gust
  cycle: 600, // a gust every 10 seconds
  warn: 70, // the sand starts streaming first
  blow: 190, // then it blows for three seconds
  idle: 0.5, // standing in it, she is pushed along
  with: 0.5, // walking with it is faster
  against: 0.9, // walking into it is slow going
  air: 0.75, // and it carries her through the air
}
export const SETBEAST = { speed: 0.9, w: 18, h: 18 }
export const LAMENT = {
  gone: 50,
  dark: 80,
  light: 170,
  lit: 200,
  sing: 230,
  fourteenth: 420,
  green: 560,
  rise: 640,
  kite: 700,
  sink: 900,
  write: 980,
  done: 1180,
  end: 1240,
  text: 1260,
}

// The Pyramid of Unas: the sand-clock stairs, the cobras, and the ascent
export const SANDCLOCK = {
  period: 660, // frames for one stair to fill, hold, drain and stand empty: 11 seconds
  rise: 0.36, // fraction of the period spent filling (4 s for four steps)
  hold: 0.14, // standing full (1.5 s)
}
export const COBRA = { hidden: 150, rise: 36, up: 120, sink: 24 }
export const ASCENT = {
  gone: 50,
  dark: 80,
  light: 170,
  lit: 200,
  anoint: 230,
  ba: 400,
  stair: 470,
  climb: 560,
  sky: 760,
  star: 860,
  write: 920,
  done: 1160,
  end: 1220,
  text: 1240,
}

// The Hill of Tara: the moonbeams, the wraiths, and the roar of the stone
export const BEAM = { time: 420, warn: 100 } // a trodden plate keeps its moonbeam for seven seconds; it flickers for the last
export const WRAITH = { speed: 0.014, w: 12, h: 22 } // radians of drift per frame
export const ROAR = {
  gone: 50,
  dark: 80,
  light: 170,
  lit: 200,
  set: 230,
  roar: 330,
  hills: 520,
  write: 640,
  done: 900,
  end: 960,
  text: 980,
}

// The Great Hall of the Dagda: the three strains of his harp, the bronze sentinels, the broth, the light-falls
export const STRAINS = ['sorrow', 'joy', 'sleep']
export const STRAIN = { strum: 10, cooldown: 24, hear: 26 } // frames from touching the harp to the blocks shifting
export const SENTINEL = { w: 12, h: 26, none: 0.6, sorrow: 0.3, joy: 1.25, sleep: 0, ease: 0.05, doze: 1 / 30 }
export const BROTH = { period: 320, warn: 170, surge: 240, rise: 12, height: 56 } // a grate's cycle: quiet, bubbling, boiling over
export const LIGHTFALL = { fall: 1.1, press: 0.6 } // the light bears her down slowly, and will not let her rise
export const PLENTY = {
  gone: 50,
  dark: 80,
  light: 170,
  lit: 200,
  strains: 240, // the three strains, one after another
  fill: 460,
  dagda: 560,
  treasures: 680,
  write: 880,
  done: 1100,
  end: 1160,
  text: 1180,
}

// The Sea of Moyle: the gale, the cracked ice, the icicles, the drifting floes, the swans' arrival and the ending
export const GALE = {
  first: 300, // frames before the first gale
  cycle: 480, // a gale every eight seconds
  warn: 70, // the snow streams first
  blow: 200, // then it blows for three and a half seconds
  idle: 0.55, // standing in it, she is pushed along
  with: 0.5, // walking with it is faster
  against: 0.9, // walking into it is slow going
  air: 0.8, // and it carries her through the air
  lee: 3, // tiles of shelter behind a rock, out of the wind
}
export const ICE = { shatter: 24, refreeze: 420, grow: 50 } // cracked ice: breaking, gone, freezing back
export const ICICLE = { reach: 9, shake: 26, gravity: 0.3, fall: 6, regrow: 360, grow: 60, w: 6, h: 14 }
export const FLOE = { speed: 0.35, rest: 50, bob: 1.5 }
export const SWAN = { fly: 150 } // frames for a swan to fly to the rock
export const WINGS = {
  gone: 50,
  dark: 80,
  light: 160,
  lit: 190,
  gather: 230, // the brothers come in under her wings
  spread: 330,
  song: 420,
  write: 720,
  done: 960,
  end: 1020,
  text: 1040,
}

// The Forge of Culann: the bellows and the iron gates, the crucibles, the swinging anvils, the hound, the ingots
export const HEAT = { time: 720, warn: 180 } // frames a pumped bellows keeps its gates open, and the warning at the end
export const SLAG = { gravity: 0.25, fall: 5, splash: 18, w: 6, h: 6 } // a gobbet of molten slag
export const SWING = { period: 210, amp: 0.55, w: 24 } // a swinging anvil: one full swing, its angle, its top's width
export const HOUND = { wait: 70, lunge: 3.4, accel: 0.25, skid: 18, w: 42, h: 28 }
export const IRON_JUMP = 0.9 // carrying an ingot of iron, her jumps are lower and shorter
export const NAMING = {
  gone: 50,
  dark: 80,
  light: 160,
  lit: 190,
  forge: 200, // Culann hammers the collar
  night: 420, // the feast; the hound is loosed
  arrive: 470, // Sétanta comes late, driving his ball before him
  charge: 600,
  strike: 660,
  fall: 680,
  grief: 760,
  pledge: 880,
  name: 1010,
  write: 1060,
  done: 1300,
  end: 1360,
  text: 1380,
}

// The Bridge of the Leaps: Scáthach's bridge that tilts under you and throws you back, the phantom warriors, the staves
export const TILT = { max: 0.24, rate: 0.006, slide: 1.1, linger: 50, throwV: -5, reach: 0.5 }
export const PHANTOM = { period: 220, fade: 40, thrust: 14, hold: 34, back: 14, reach: 30, h: 8 }
export const LEAPS = {
  gone: 50,
  dark: 80,
  light: 160,
  lit: 190,
  try1: 220, // three times the bridge throws him back
  try2: 330,
  try3: 440,
  gather: 550,
  leap: 620, // the salmon leap
  land: 700,
  across: 740,
  scathach: 790,
  write: 900,
  done: 1140,
  end: 1200,
  text: 1220,
}

// The Well of Segais: hazelnuts that float as rafts and sink, the current, the steam, the salmon's leap
export const RAFT = { drift: 0.4, sink: 150, depth: 6, life: 900, w: 26 }
export const NUTFALL = { period: 170, gravity: 0.2 }
export const STEAM = { period: 200, warn: 34, jet: 60, w: 12 }
export const SALMON = { period: 330, up: 64, stay: 120, down: 64, w: 14, h: 8, arc: 70 }
export const KNOWLEDGE = {
  gone: 50,
  dark: 80,
  light: 160,
  lit: 190,
  catch: 200, // Finnegas holds up the salmon
  cook: 340, // the boy Fionn cooks it
  blister: 470,
  thumb: 520,
  glow: 540,
  poet: 660,
  write: 800,
  done: 1060,
  end: 1120,
  text: 1140,
}

// Cantre'r Gwaelod: the rising tide, the waves, the crumbling masonry, the sluice wheels and the bronze levers
export const TIDE = { start: 366, rate: 0.24, build: 1000, slow: 0.15, chest: 8 } // px/frame, quickening as the storm builds; each shut sluice slows it
export const WAVE = { first: 200, period: 260, warn: 70, speed: 4.2, h: 22, w: 36 }
export const WHEEL = { turn: 80 } // frames of hauling to shut a sluice
export const LEVER = { drain: 32, time: 140 } // px the tide drops when a bronze lever opens a drain, over this many frames
export const DROWNING = {
  flee: 150, // the sea holds back, and Gwyddno's people flee to the hills; Sally watches from the battlements
  storm: 520, // then the storm comes over the wall
  gone: 600, // Sally is gone from the wall
  under: 780, // the whole citadel is under the sea
  bells: 830, // the bells ring on under the water
  write: 960, // the name of the land, cut on a stone of the wall
  done: 1260,
  end: 1320,
  text: 1340,
  read: 600, // frames to read the last words before the banner
}

// The Battle of the Trees: Gwydion's marks on the bark, the living branches they wake, Arawn's hounds and the thorns
export const MARK = { lit: 300, warn: 90 } // frames a mark stays lit once Sally touches it; it flickers at the end
export const BRANCH = { grow: 28 } // frames for a living branch to reach out or draw back
export const ANNWN = { speed: 1.25, leap: 26, w: 20, h: 12, pause: 50 } // the white, red-eared hounds of Annwn; they stop to bay at each turn
export const THORN = { speed: 0.55, r: 7 } // Arawn's thorn-creepers, rolling along the forest floor
export const GODDEU = {
  lay: 40, // Sally lays the three sprigs at the Alder's foot
  wake: 100, // the Alder wakes
  gwydion: 200, // Gwydion comes with his staff
  gone: 300, // Sally is gone from the summit
  march: 360, // the trees march
  alder: 380,
  birch: 620,
  oak: 840,
  name: 1000, // Gwydion names Bran by the sprigs of alder in his hand
  done: 1440,
  end: 1500,
  text: 1520,
  read: 600,
}

// The Spoils of Annwn: torches, the braziers of Caer Siddi, the spirit bridges they show, the sentinels and the cauldron
export const TORCH = { life: 420, warn: 120, reach: 72 } // frames a torch burns; how near a spirit bridge must be to show
export const BRAZIER = { reach: 56 } // a lit brazier holds the spirit bridges near it for good
export const WARDEN = { period: 210, warn: 50, fire: 46, eye: 22 } // the glass fort's sentinels and their beams
export const ANNWN_CAULDRON = { jump: 0.9, reach: 68 } // it is heavy; its blue fire shows the bridges close by
export const SPOILS = {
  board: 40, // Sally carries the cauldron aboard Prydwen
  sail: 160, // Prydwen sails out over the dark water
  seven: 420, // seven figures on the deck
  done: 760,
  end: 820,
  text: 840,
  read: 640,
}

// The Haunted Mere: swimming, breath, the nicors, the fire on the water, Grendel's mother, and the giant sword
export const SWIM = { speed: 0.9, up: 1.15, sink: 0.4, ease: 0.15 } // px/frame; she drifts slowly down when idle
export const BREATH = { max: 480, warn: 150, refill: 8 } // frames of air; refills fast with her head out of the water
export const NICOR = { speed: 0.85, w: 32, h: 10 }
export const MEREFIRE = { speed: 0.45, w: 12 }
export const MEREWIFE = { speed: 0.75, period: 170, wind: 34, swing: 26, reach: 30, w: 18, h: 40 }
export const MERE = {
  gone: 90, // Sally is gone from the hall
  dive: 120, // Beowulf comes down through the mere
  seize: 320, // she seizes him
  hrunting: 360, // Hrunting will not bite
  sword: 470, // he sees the giant sword and takes it
  light: 520, // light fills the hall
  melt: 640, // the blade melts in her blood
  rise: 760, // he rises through the mere with the hilt
  done: 1000,
  end: 1060,
  text: 1080,
  read: 640,
}

// The Dragon's Barrow: the dragon's fire across the tiers, the tremors that bring the stones down, and Beowulf's death
export const WYRM = {
  glide: 26, // its head swings to the next tier
  warn: 48, // smoke and a glow in its jaws
  blast: 52, // the fire pours across the tier
  cool: 4,
  grow: 9, // px/frame the flame runs out from its jaws
  band: 30, // how high the flame reaches above the floor of a tier
  head: 400, // the head's left edge (x, px) when it breathes
  body: 418, // its coils fill everything to the right of this
}
export const QUAKE = { warn: 70, g: 0.25, max: 6 } // the tremor before the stones fall, and how they fall
export const BARROW = {
  gone: 90, // Sally steps back into the shadow
  out: 120, // the dragon comes out at the king
  break: 300, // Nægling shatters
  bite: 430, // it takes him by the neck
  wiglaf: 560, // Wiglaf strikes it lower down
  seax: 700, // the king cuts it through the middle
  sit: 840, // he sits by the wall
  gold: 990, // Wiglaf lays the gold before him
  collar: 1160, // he gives Wiglaf his collar
  die: 1330, // he dies
  done: 1480,
  end: 1540,
  text: 1560,
  read: 760,
}

// The Smithy of Wayland: winches and hoists, the king's guards with their lanterns, the red-hot tongs, Egil's birds
export const HOIST = { speed: 0.8, w: 48 } // cages and anvils, three tiles wide
export const LANTERN = { speed: 0.6, pause: 50, reach: 64, w: 10, h: 30, glance: 200, look: 45 } // a guard's walk, how far his lantern shows, and how often he glances back
export const TONGS = { period: 170, swing: 1.0, len: 60 } // swinging from a beam, red-hot at the jaws
export const EGIL = { first: 50, every: 120, fall: 0.8, sea: 288 } // when his arrows bring the birds down, and how the feathers drift
export const HAMMER = { lift: 40, hold: 50, drop: 7, rest: 25, w: 32, h: 14 } // the trip-hammers the waterwheel drives
export const SURGE = { calm: 170, rise: 50, high: 80, fall: 50, over: 34 } // the sea flooding into the cave
export const WAYLAND = {
  gone: 90,
  wings: 120, // he works the feathers into wings
  rise: 330, // he rises, laughing
  king: 540, // Nithhad comes out
  tells: 720, // what he has done
  shoot: 960, // Egil is commanded to shoot
  away: 1140, // he flies away
  done: 1330,
  end: 1390,
  text: 1410,
  read: 820,
}

// The Linden Leaf: the dragon's blood, the linden's drifting leaves, the vents, the falling dripstones, and Alberich
export const LEAF = {
  every: 26,
  vx: 0.55,
  vy: 0.3,
  sway: 0.7,
  bare: 480,
  settle: 90,
  gust: 420,
  gustLen: 110,
  gustEvery: 4,
} // how often a leaf blows in, how it drifts, how long Sally stays bare
export const VAPOUR = { on: 70, off: 90, h: 44, w: 14 } // a vent's breath of poison, and how tall it rises
export const DRIPSTONE = { every: 300, groups: 3, warn: 45, g: 0.3, max: 7, regrow: 420 } // the mountain shudders; a group of dripstones falls
export const ALBERICH = { speed: 0.55, pause: 40, lash: 140, lashT: 24, reach: 30 } // the invisible dwarf and his golden scourge
export const LINDEN = {
  gone: 90,
  bathe: 120, // Siegfried bathes in the dragon's blood
  leaf: 320, // the linden leaf falls between his shoulders
  spot: 520,
  won: 690, // the hoard, Balmung, the cloak
  years: 880, // years later: Kriemhild's cross
  spring: 1060, // the spring beneath the linden
  spear: 1240, // Hagen's spear
  flowers: 1360,
  done: 1500,
  end: 1560,
  text: 1580,
  read: 760,
}
