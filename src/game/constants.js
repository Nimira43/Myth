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
export const FERRY_BOARD_DELAY = 30 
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
export const THREAD_STEP = 6
export const LIGHT = { sally: 62, torch: 46, exit: 40, ascentSally: 84, eurydice: 26, daylight: 70 }
export const FRUIT = { sense: 44, flee: 1.3, home: 0.3 }
export const BOULDER = { r: 7, speed: 1.5, push: 150, life: 2400 }
export const WHEEL_SPIN = 0.025
export const EURYDICE_GAP = 34
export const MEDUSA = { rest: 170, wake: 45, gaze: 140, range: 15 * TILE, w: 16, h: 32 }
export const SANDALS_JUMP = 1.22
export const GIFTS = ['sandals', 'shield', 'helm']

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

export const LIFT = { speed: 0.8, wait: 50, w: 32 }
export const GEAR = { spin: 0.012, gondolaW: 22 }
export const MAIDEN = { walk: 0.5, every: 160, thrust: 30, w: 12, h: 28, reach: 18 }
export const GONG_COOLDOWN = 60

export const BOUNCE_V = -6.0 
export const SHUTTLE = { speed: 1.4, w: 14, h: 6 }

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
export const AMMIT = { pace: 0.6, rush: 2.2, lunge: 50, recover: 70, low: 0.8 }
export const SCRIBE = { cycle: 200, warn: 40, fire: 50 }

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

export const WAX_TIME = 480
export const PULL = { idle: 0.6, toward: 0.7, away: 0.85 }
export const DROWN = 6
export const ODY = { gone: 50, dark: 80, light: 180, lit: 210, sail: 820, end: 880, text: 900 }

export const overlap = (a, b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t
