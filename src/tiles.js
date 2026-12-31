// Myth — tile registry and tile artwork.
//
// Each tile has a single-character code (so level files stay readable in
// JSON), a category for the editor palette, and a behaviour used by the game:
//
//   solid    – blocks from every side (walls, bedrock)
//   platform – stand on it from above, jump up through it (Manic Miner floors)
//   crumble  – platform that gives way after you've stood on it briefly
//   slow     – platform that slows walking
//   hazard   – touching it kills
//   ladder   – climb with up/down; the top of a ladder can be stood on
//   tree     – decoration; the top-most tree tile (canopy) is a platform
//
// To add a tile: give it an unused code, a behaviour and a draw() function.

import { TILE } from './config.js'

export const EMPTY = '.'

export const TILES = [
  { code: 'g', name: 'Grass', category: 'Ground', behaviour: 'platform', draw: drawGrass },
  { code: 'm', name: 'Mud', category: 'Ground', behaviour: 'crumble', draw: drawMud },
  { code: 's', name: 'Sand', category: 'Ground', behaviour: 'platform', draw: drawSand },
  { code: 'w', name: 'Swamp', category: 'Ground', behaviour: 'slow', draw: drawSwamp },
  { code: 'd', name: 'Dirt', category: 'Ground', behaviour: 'solid', draw: drawDirt },
  { code: '~', name: 'Water', category: 'Ground', behaviour: 'hazard', draw: drawWater, animated: true },
  { code: 'L', name: 'Magma', category: 'Ground', behaviour: 'hazard', draw: drawMagma, animated: true },
  { code: 'l', name: 'Grey Water', category: 'Ground', behaviour: 'hazard', draw: drawGreyWater, animated: true },
  { code: '=', name: 'Wood', category: 'Ground', behaviour: 'platform', draw: drawWood },
  { code: 'M', name: 'Marble', category: 'Ground', behaviour: 'platform', draw: drawMarble },
  { code: 'I', name: 'Iron Catwalk', category: 'Ground', behaviour: 'platform', draw: drawCatwalk },
  { code: 'H', name: 'Ladder', category: 'Structure', behaviour: 'ladder', draw: drawLadder },
  { code: 'S', name: 'Silk Thread', category: 'Structure', behaviour: 'ladder', draw: drawSilk },
  { code: 'W', name: 'Woven Band', category: 'Ground', behaviour: 'platform', bounce: true, draw: drawBand },
  { code: 'X', name: 'Sandstone', category: 'Ground', behaviour: 'solid', draw: drawSandstone },
  { code: 'Z', name: 'Lotus Ledge', category: 'Ground', behaviour: 'platform', draw: drawLotusLedge },
  { code: 'G', name: 'Hieroglyph Pillar', category: 'Structure', behaviour: 'decor', draw: drawHieroPillar },
  { code: 'Q', name: 'Golden Bark', category: 'Structure', behaviour: 'solid', draw: drawBark },
  { code: 'J', name: 'Bough', category: 'Ground', behaviour: 'platform', draw: drawBough },
  {
    code: 'U',
    name: 'Starlight (silver)',
    category: 'Ground',
    behaviour: 'platform',
    starlight: 0,
    draw: (g, n) => drawStarlight(g, n, 0),
  },
  {
    code: 'V',
    name: 'Starlight (gold)',
    category: 'Ground',
    behaviour: 'platform',
    starlight: 1,
    draw: (g, n) => drawStarlight(g, n, 1),
  },
  { code: 'R', name: 'Duat Rock', category: 'Structure', behaviour: 'solid', draw: drawDuatRock },
  { code: 'E', name: 'Rock Ledge', category: 'Ground', behaviour: 'platform', draw: drawRockLedge },
  {
    code: 'A',
    name: 'Akh Light',
    category: 'Ground',
    behaviour: 'platform',
    spectral: true,
    draw: drawAkhLight,
  },
  { code: 'B', name: 'Mudbrick', category: 'Structure', behaviour: 'solid', draw: drawMudbrick },
  {
    code: 'F',
    name: 'Portcullis I',
    category: 'Structure',
    behaviour: 'solid',
    draw: (g, n) => drawPortcullis(g, n, 'F'),
  },
  {
    code: 'N',
    name: 'Portcullis II',
    category: 'Structure',
    behaviour: 'solid',
    draw: (g, n) => drawPortcullis(g, n, 'N'),
  },
  { code: 'O', name: 'Inscribed Limestone', category: 'Structure', behaviour: 'solid', draw: drawInscribedLimestone },
  { code: 'q', name: 'Limestone Ledge', category: 'Ground', behaviour: 'platform', draw: drawLimestoneLedge },
  { code: 'k', name: 'Earthen Bank', category: 'Ground', behaviour: 'platform', draw: drawEarthenBank },
  { code: 'p', name: 'Stakes', category: 'Ground', behaviour: 'hazard', draw: drawStakes },
  {
    code: 'x',
    name: 'Moonbeam I',
    category: 'Ground',
    behaviour: 'platform',
    spectral: true,
    draw: (g, n) => drawMoonbeam(g, n, 1),
  },
  {
    code: 'y',
    name: 'Moonbeam II',
    category: 'Ground',
    behaviour: 'platform',
    spectral: true,
    draw: (g, n) => drawMoonbeam(g, n, 2),
  },
  { code: 'D', name: 'Megalith', category: 'Structure', behaviour: 'solid', draw: drawMegalith },
  { code: 'e', name: 'Stone Lintel', category: 'Ground', behaviour: 'platform', draw: drawLintel },
  { code: 'b', name: 'Broth Grate', category: 'Ground', behaviour: 'platform', draw: drawBrothGrate },
  {
    code: 'u',
    name: 'Sorrow Stone',
    category: 'Ground',
    behaviour: 'platform',
    spectral: true,
    draw: (g) => drawStrainBlock(g, 0),
  },
  {
    code: 'j',
    name: 'Joy Stone',
    category: 'Ground',
    behaviour: 'platform',
    spectral: true,
    draw: (g) => drawStrainBlock(g, 1),
  },
  {
    code: 'z',
    name: 'Sleep Stone',
    category: 'Ground',
    behaviour: 'platform',
    spectral: true,
    draw: (g) => drawStrainBlock(g, 2),
  },
  { code: 'n', name: 'Sanctum Seal', category: 'Structure', behaviour: 'solid', draw: drawSanctumSeal },
  { code: 'a', name: 'Basalt', category: 'Structure', behaviour: 'solid', draw: drawBasalt },
  { code: 'i', name: 'Sea Ice', category: 'Ground', behaviour: 'platform', draw: drawSeaIce },
  { code: 'c', name: 'Cracked Ice', category: 'Ground', behaviour: 'platform', draw: drawCrackedIce },
  { code: 'f', name: 'Smithy Stone', category: 'Structure', behaviour: 'solid', draw: drawSmithyStone },
  { code: 'v', name: 'Forge Catwalk', category: 'Ground', behaviour: 'platform', draw: drawIronCatwalk },
  { code: 'h', name: 'Iron Gate I', category: 'Structure', behaviour: 'solid', draw: (g) => drawIronGate(g, 0) },
  { code: 't', name: 'Iron Gate II', category: 'Structure', behaviour: 'solid', draw: (g) => drawIronGate(g, 1) },
  { code: '&', name: 'Highland Rock', category: 'Structure', behaviour: 'solid', draw: drawHighlandRock },
  { code: '%', name: 'Abyss Mist', category: 'Ground', behaviour: 'hazard', draw: drawAbyssMist, animated: true },
  { code: '@', name: 'Cave Rock', category: 'Structure', behaviour: 'solid', draw: drawCaveRock },
  { code: '$', name: 'Brambles', category: 'Ground', behaviour: 'hazard', draw: drawBrambles, animated: true },
  { code: '<', name: 'Mere Water', category: 'Ground', behaviour: 'water', draw: drawMereWater },
  { code: '>', name: 'Giants\u2019 Hall Stone', category: 'Structure', behaviour: 'solid', draw: drawGiantStone },
  { code: ':', name: 'Caer Stone', category: 'Structure', behaviour: 'solid', draw: drawCaerStone },
  { code: ';', name: 'Glass Wall', category: 'Structure', behaviour: 'solid', draw: drawGlassWall },
  { code: '-', name: 'Spirit Bridge', category: 'Ground', behaviour: 'platform', draw: drawSpiritBridge },
  { code: '!', name: 'Oak Bark', category: 'Structure', behaviour: 'solid', draw: drawOakBark },
  { code: '?', name: 'Oak Bough', category: 'Ground', behaviour: 'platform', draw: drawLeafyBough },
  { code: '*', name: 'Forest Floor', category: 'Ground', behaviour: 'solid', draw: drawForestFloor },
  { code: '^', name: 'Sea-wall Stone', category: 'Structure', behaviour: 'solid', draw: drawSeaWall },
  { code: '+', name: 'Crumbling Masonry', category: 'Ground', behaviour: 'crumble', draw: drawCrumbling },
  { code: '1', name: 'Barrow Stone', category: 'Structure', behaviour: 'solid', draw: drawBarrowStone },
  { code: '2', name: 'Loose Stone', category: 'Structure', behaviour: 'solid', draw: drawLooseStone },
  { code: '3', name: 'Barrow Beam', category: 'Ground', behaviour: 'platform', draw: drawBarrowBeam },
  { code: '4', name: 'Heaped Gold', category: 'Structure', behaviour: 'solid', draw: drawHeapedGold },
  { code: '5', name: 'Smithy Boards', category: 'Ground', behaviour: 'platform', draw: drawSmithyBoards },
  { code: '9', name: 'Mountain Rock', category: 'Structure', behaviour: 'solid', draw: drawMountainRock },
  { code: '7', name: 'Forge Coals', category: 'Ground', behaviour: 'hazard', draw: drawForgeCoals, animated: true },
  { code: '6', name: 'Island Stone', category: 'Structure', behaviour: 'solid', draw: drawIslandStone },
  { code: 'T', name: 'Tree', category: 'Structure', behaviour: 'tree', draw: drawTree },
  { code: '#', name: 'Stone', category: 'Structure', behaviour: 'solid', draw: drawStone },
  { code: 'o', name: 'Obsidian', category: 'Structure', behaviour: 'solid', draw: drawObsidian },
  { code: 'Y', name: 'White Cypress', category: 'Structure', behaviour: 'decor', draw: drawCypress },
  { code: 'r', name: 'Scree', category: 'Structure', behaviour: 'crumble', draw: drawScree },
  { code: 'K', name: 'Labyrinth Wall', category: 'Structure', behaviour: 'solid', draw: drawLabyrinthWall },
  { code: 'P', name: 'Greek Column', category: 'Structure', behaviour: 'decor', draw: drawGreekColumn },
  { code: 'C', name: 'Minoan Column', category: 'Structure', behaviour: 'decor', draw: drawMinoanColumn },
]

export const TILE_BY_CODE = Object.fromEntries(TILES.map((t) => [t.code, t]))

export const TILE_HINTS = {
  platform: 'Stand on top, jump up through it',
  crumble: 'Crumbles away when stood on',
  slow: 'Slows you down',
  solid: 'Solid wall – blocks every side',
  hazard: 'Deadly',
  ladder: 'Climb with ↑ / ↓',
  tree: 'Decoration – the canopy can be stood on',
  decor: 'Decoration only',
}

// Ground-type tiles that visually "join" with each other when stacked
const GROUNDISH = new Set(['g', 'm', 's', 'w', 'd', '#', 'o', 'M', 'K', 'r', 'D'])

// ------------------------------------------------------------- tile cache
// Tiles are drawn once into small offscreen canvases and reused. A tile's
// look can depend on its neighbours (e.g. grass only has a green top when
// nothing is above it), so the cache key includes that variant.

const cache = new Map()

function hash(x, y) {
  let h = (x * 374761393 + y * 668265263) | 0
  h = (h ^ (h >>> 13)) * 1274126177
  return (h ^ (h >>> 16)) >>> 0
}

function rng(seed) {
  let s = seed || 1
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

/** Neighbour info for the tile at (c, r) in a level's tile grid. */
export function neighbours(grid, c, r) {
  const at = (cc, rr) => (grid[rr] && grid[rr][cc]) || EMPTY
  return { up: at(c, r - 1), down: at(c, r + 1), left: at(c - 1, r), right: at(c + 1, r) }
}

/**
 * Draw tile `code` at pixel (x, y). `n` is its neighbour info, `c`/`r` its
 * cell (used to pick a texture variant), `frame` the animation tick.
 */
export function drawTile(ctx, code, x, y, n, c, r, frame = 0) {
  const def = TILE_BY_CODE[code]
  if (!def) return
  const variant = hash(c, r) % 4
  const anim = def.animated ? Math.floor(frame / 12) % 4 : 0
  const key = `${code}|${variantKey(code, n)}|${variant}|${anim}`
  let entry = cache.get(key)
  if (!entry) {
    // Allow some tiles (tree canopies) to spill outside their cell
    const pad = 12
    const cv = document.createElement('canvas')
    cv.width = TILE + pad * 2
    cv.height = TILE + pad * 2
    const g = cv.getContext('2d')
    g.translate(pad, pad)
    def.draw(g, n, rng(variant * 977 + 13), anim)
    entry = { cv, pad }
    cache.set(key, entry)
  }
  ctx.drawImage(entry.cv, x - entry.pad, y - entry.pad)
}

function variantKey(code, n) {
  // Only neighbours that change a tile's look go into the key
  switch (code) {
    case 'T':
      return `${n.up === 'T'}${n.down === 'T'}`
    case 'Y':
      return `${n.up === 'Y'}${n.down === 'Y'}`
    case 'C':
      return `${n.up === 'C'}${n.down === 'C'}`
    case 'P':
      return `${n.up === 'P'}${n.down === 'P'}`
    case 'H':
      return `${n.up === 'H'}`
    case 'S':
      return `${n.up === 'S'}`
    case 'W':
      return `${n.left === 'W'}${n.right === 'W'}`
    case 'J':
      return `${n.left === 'J'}${n.right === 'J'}`
    case 'X':
      return `${n.up === 'X'}`
    case 'Z':
      return `${n.left === 'Z'}${n.right === 'Z'}`
    case 'G':
      return `${n.up === 'G'}${n.down === 'G'}`
    case 'Q':
      return `${n.up === 'Q'}${n.left === 'Q'}${n.right === 'Q'}`
    case 'U':
    case 'V':
    case 'E':
      return `${n.left === code}${n.right === code}`
    case '1':
      return `${n.up === '1' || n.up === '2'}${n.left === '1' || n.left === '2'}${n.right === '1' || n.right === '2'}${n.down === '1'}`
    case '2':
    case '3':
      return `${n.left === code}${n.right === code}`
    case '4':
      return `${n.up === '4'}`
    case '5':
      return `${n.left === '5'}${n.right === '5'}`
    case '6':
      return `${n.up === '6'}`
    case '9':
      return `${n.up === '9'}${n.down === '9'}`
    case 'R':
      return `${n.up === 'R'}${n.down === 'R'}${n.left === 'R'}${n.right === 'R'}`
    case 'a':
      return `${n.up === 'a'}${n.left === 'a'}${n.right === 'a'}`
    case 'B':
      return `${n.up === 'B'}`
    case 'k':
    case 'p':
    case 'x':
    case 'y':
      return ''
    case 'O':
      return `${n.up === 'O'}`
    case 'q':
      return ''
    case 'F':
    case 'N':
      return ''
    case 'A':
      return ''
    case '~':
      return `${n.up === '~'}`
    case 'l':
      return `${n.up === 'l'}`
    case 'L':
      return `${n.up === 'L'}`
    default:
      return `${GROUNDISH.has(n.up) || n.up === code}${GROUNDISH.has(n.down) || n.down === code}`
  }
}

// ------------------------------------------------------------- artwork
const px = (g, x, y, w, h, col) => {
  g.fillStyle = col
  g.fillRect(x, y, w, h)
}

function speckle(g, rand, x, y, w, h, cols, count) {
  for (let i = 0; i < count; i++) {
    px(g, x + Math.floor(rand() * w), y + Math.floor(rand() * h), 1, 1, cols[Math.floor(rand() * cols.length)])
  }
}

/** Platform tiles are drawn as an 8px ledge unless more ground sits below. */
function ledgeHeight(n, code) {
  return GROUNDISH.has(n.down) || n.down === code ? TILE : 8
}

function raggedUnderside(g, rand, h, col) {
  if (h >= TILE) return
  for (let x = 0; x < TILE; x += 2) {
    if (rand() < 0.5) px(g, x, h, 2, 1, col)
  }
}

function drawGrass(g, n, rand) {
  // dark, wet moorland turf with wiry grey-green blades
  const h = ledgeHeight(n, 'g')
  const covered = GROUNDISH.has(n.up) || n.up === 'g'
  px(g, 0, 0, TILE, h, '#2e2119')
  speckle(g, rand, 0, 0, TILE, h, ['#1f160f', '#3d2c20', '#271b13'], 14)
  if (!covered) {
    px(g, 0, 0, TILE, 3, '#2f3d27')
    px(g, 0, 3, TILE, 1, '#1b2416')
    for (let x = 0; x < TILE; x++) {
      if (rand() < 0.4)
        px(g, x, -1 - Math.floor(rand() * 3), 1, 2 + Math.floor(rand() * 2), rand() < 0.5 ? '#4a5a3a' : '#5d6650')
      if (rand() < 0.3) px(g, x, 3, 1, 1 + Math.floor(rand() * 2), '#26301f')
    }
  }
  raggedUnderside(g, rand, h, '#1f160f')
}

function drawMud(g, n, rand) {
  const h = ledgeHeight(n, 'm')
  px(g, 0, 0, TILE, h, '#2a1d14')
  speckle(g, rand, 0, 0, TILE, h, ['#1a110b', '#3a2a1d', '#22170f'], 18)
  if (!(GROUNDISH.has(n.up) || n.up === 'm')) {
    px(g, 0, 0, TILE, 2, '#3e2e20')
    px(g, 2 + Math.floor(rand() * 10), 0, 2, 1, '#5a6070') // wet sheen
    for (let x = 1; x < TILE; x += 4 + Math.floor(rand() * 3)) px(g, x, 2, 2, 1, '#120c08') // cracks
  }
  raggedUnderside(g, rand, h, '#1a110b')
}

function drawSand(g, n, rand) {
  // ashen, grave-coloured sand
  const h = ledgeHeight(n, 's')
  px(g, 0, 0, TILE, h, '#6e6450')
  speckle(g, rand, 0, 0, TILE, h, ['#5a5040', '#827660', '#4c4436'], 22)
  if (!(GROUNDISH.has(n.up) || n.up === 's')) px(g, 0, 0, TILE, 1, '#948a72')
  raggedUnderside(g, rand, h, '#4c4436')
}

function drawSwamp(g, n, rand) {
  const h = ledgeHeight(n, 'w')
  px(g, 0, 0, TILE, h, '#1e2416')
  speckle(g, rand, 0, 0, TILE, h, ['#141a0e', '#2a3220', '#232b18'], 18)
  if (!(GROUNDISH.has(n.up) || n.up === 'w')) {
    px(g, 0, 0, TILE, 3, '#2e3a22')
    for (let x = 0; x < TILE; x += 3) if (rand() < 0.6) px(g, x, 1, 2, 1, '#3e4c2c')
    if (rand() < 0.7) px(g, 3 + Math.floor(rand() * 9), -4, 1, 4, '#3a3420') // dead reed
    if (rand() < 0.5) px(g, 2 + Math.floor(rand() * 10), 0, 2, 1, '#6a7a52') // bubble
  }
  raggedUnderside(g, rand, h, '#141a0e')
}

function drawDirt(g, n, rand) {
  px(g, 0, 0, TILE, TILE, '#261b13')
  speckle(g, rand, 0, 0, TILE, TILE, ['#1a120c', '#33251a', '#20160f'], 26)
  for (let i = 0; i < 2; i++) {
    // stones, or something like bone
    const x = 2 + Math.floor(rand() * 11),
      y = 2 + Math.floor(rand() * 11)
    const bone = rand() < 0.15
    px(g, x, y, bone ? 3 : 2, bone ? 1 : 2, bone ? '#a49a84' : '#4a4640')
    if (!bone) px(g, x, y + 1, 2, 1, '#34312c')
  }
  if (!GROUNDISH.has(n.up)) px(g, 0, 0, TILE, 1, '#3a2a1d')
}

function drawWater(g, n, rand, anim) {
  // black water with a cold sheen
  px(g, 0, 0, TILE, TILE, '#0c1620')
  for (let y = 4; y < TILE; y += 4) {
    const off = (anim * 2 + y) % 8
    for (let x = -8; x < TILE; x += 8) px(g, x + off, y, 3, 1, '#16283a')
  }
  if (n.up !== '~') {
    px(g, 0, 0, TILE, 2, '#1c3246')
    for (let x = 0; x < TILE; x++) {
      const y = Math.round(Math.sin((x + anim * 4) / 2.5))
      px(g, x, y, 1, 1, '#5a7894')
    }
  }
}

function drawGreyWater(g, n, rand, anim) {
  // the water of forgetting: still, colourless, with mist curling off it
  px(g, 0, 0, TILE, TILE, '#3a3c40')
  for (let y = 3; y < TILE; y += 5) {
    const off = (anim + y) % 8
    for (let x = -8; x < TILE; x += 8) px(g, x + off, y, 4, 1, '#46494e')
  }
  if (n.up !== 'l') {
    px(g, 0, 0, TILE, 2, '#6a6e74')
    for (let x = 0; x < TILE; x++) if ((x + anim) % 5 === 0) px(g, x, 0, 1, 1, '#a8acb2')
    g.globalAlpha = 0.25
    for (let i = 0; i < 3; i++) px(g, ((i * 6 + anim * 2) % 20) - 2, -3 - i, 5, 2, '#b8bcc4')
    g.globalAlpha = 1
  }
}

function drawWood(g, n, rand) {
  // weathered, rotting planks with rusty nails
  px(g, 0, 0, TILE, 5, '#4a3a2a')
  px(g, 0, 0, TILE, 1, '#625040')
  px(g, 0, 4, TILE, 1, '#241a12')
  const seam = 4 + Math.floor(rand() * 8)
  px(g, seam, 0, 1, 4, '#241a12')
  speckle(g, rand, 0, 1, TILE, 3, ['#3a2c1f', '#564434'], 5)
  px(g, seam - 2, 2, 1, 1, '#7a4a2a')
  px(g, 2, 5, 2, 3, '#2e2218')
  px(g, 12, 5, 2, 2, '#2e2218')
}

function drawLadder(g, n) {
  px(g, 2, 0, 2, TILE, '#3e2e20')
  px(g, 12, 0, 2, TILE, '#3e2e20')
  px(g, 2, 0, 1, TILE, '#56422e')
  px(g, 12, 0, 1, TILE, '#56422e')
  for (let y = 2; y < TILE; y += 5) {
    px(g, 4, y, 8, 2, '#4a3828')
    px(g, 4, y, 8, 1, '#5e4a36')
  }
  if (n.up !== 'H') {
    px(g, 2, -2, 2, 2, '#3e2e20')
    px(g, 12, -2, 2, 2, '#3e2e20')
  }
}

function drawSilk(g, n) {
  // three taut warp threads, pale and faintly shining, with knots to grip
  for (const x of [5, 8, 11]) {
    px(g, x, 0, 1, TILE, x === 8 ? '#d8d4e4' : '#9a96aa')
  }
  px(g, 4, 6, 9, 1, '#6e6a80')
  px(g, 4, 13, 9, 1, '#6e6a80')
  if (n.up !== 'S') {
    px(g, 3, -1, 11, 2, '#4a3a2a')
    px(g, 3, -1, 11, 1, '#6a5640')
  }
}

function drawSandstone(g, n, rand) {
  px(g, 0, 0, TILE, TILE, '#8a6a40')
  px(g, 0, 7, TILE, 1, '#5a4228')
  px(g, (rand() * 8) | 0, 0, 1, 7, '#5a4228')
  px(g, 8 + ((rand() * 7) | 0), 8, 1, 8, '#5a4228')
  for (let k = 0; k < 6; k++) px(g, (rand() * 16) | 0, (rand() * 16) | 0, 1, 1, rand() < 0.5 ? '#a08050' : '#74583a')
  if (n.up !== 'X') {
    px(g, 0, 0, TILE, 2, '#b8935a')
    px(g, 0, 2, TILE, 1, '#6a5030')
  }
}

function drawDuatRock(g, n, rand) {
  // the rock of the Mysterious Cavern: blue-black basalt, a few cold glints
  px(g, 0, 0, TILE, TILE, '#161a26')
  for (let k = 0; k < 10; k++) px(g, (rand() * 16) | 0, (rand() * 16) | 0, 2, 1, rand() < 0.5 ? '#202638' : '#0e1018')
  if (rand() < 0.5) px(g, (rand() * 12) | 0, 4 + ((rand() * 8) | 0), 3, 1, '#0a0c12')
  if (rand() < 0.3) px(g, (rand() * 15) | 0, (rand() * 15) | 0, 1, 1, '#5a6a8a')
  if (n.up !== 'R') {
    px(g, 0, 0, TILE, 2, '#2e3650')
    px(g, 0, 2, TILE, 1, '#0c0e16')
  }
  if (n.down !== 'R') {
    // ragged underside: little stalactites
    px(g, 0, TILE - 2, TILE, 2, '#0e1018')
    px(g, 3 + ((rand() * 4) | 0), TILE, 2, 2, '#161a26')
    px(g, 10 + ((rand() * 3) | 0), TILE, 1, 3, '#161a26')
  }
  if (n.left !== 'R') px(g, 0, 0, 1, TILE, '#0a0c12')
  if (n.right !== 'R') px(g, TILE - 1, 0, 1, TILE, '#242a3c')
}

function drawRockLedge(g, n, rand) {
  // a shelf of the same rock jutting from the dark, its underside broken off
  px(g, 0, 0, TILE, 5, '#1c2130')
  px(g, 0, 0, TILE, 1, '#3a4462')
  px(g, 0, 1, TILE, 1, '#262c40')
  for (let k = 0; k < 4; k++) px(g, (rand() * 15) | 0, 2 + ((rand() * 3) | 0), 2, 1, '#121520')
  px(g, 1 + ((rand() * 4) | 0), 5, 4, 2, '#1c2130')
  px(g, 8 + ((rand() * 4) | 0), 5, 3, 1, '#1c2130')
  if (n.left !== 'E') px(g, 0, 0, 1, 5, '#10131c')
  if (n.right !== 'E') px(g, TILE - 1, 1, 1, 4, '#10131c')
}

function drawMudbrick(g, n, rand) {
  // sun-dried Nile mud: courses of dark brown brick, worn at the edges
  px(g, 0, 0, TILE, TILE, '#5a3e28')
  for (let row = 0; row < 4; row++) {
    const off = row % 2 ? 4 : 0
    px(g, 0, row * 4 + 3, TILE, 1, '#3a2818')
    for (let x = off; x < TILE; x += 8) px(g, x, row * 4, 1, 3, '#3a2818')
    if (rand() < 0.5) px(g, (rand() * 14) | 0, row * 4 + 1, 2, 1, '#6e4e34')
  }
  if (rand() < 0.3) px(g, (rand() * 12) | 0, (rand() * 12) | 0, 3, 2, '#4a3220')
  if (n.up !== 'B') {
    px(g, 0, 0, TILE, 1, '#8a6a48')
    px(g, (rand() * 10) | 0, 0, 3, 1, '#5a3e28') // a crumbled notch
  }
}

/** A granite portcullis slab. In play, the game draws it raised or lowered; in the editor, I is red-banded and II blue. */
function drawPortcullis(g, n, code) {
  px(g, 0, 0, TILE, TILE, '#4a4448')
  px(g, 1, 0, 1, TILE, '#5e585c')
  px(g, TILE - 2, 0, 1, TILE, '#2e2a2e')
  for (let k = 0; k < 6; k++) px(g, ((k * 5) % 14) + 1, (k * 7) % 15, 1, 1, k % 2 ? '#6e6268' : '#2a2428')
  px(g, 3, 6, TILE - 6, 2, code === 'F' ? '#8a3a2a' : '#2a4a7a')
}

function drawInscribedLimestone(g, n, rand) {
  // fine white Tura limestone, carved with columns of spells filled with blue-green pigment, as in Unas's chambers
  px(g, 0, 0, TILE, TILE, '#d8d0bc')
  px(g, 0, TILE - 1, TILE, 1, '#b8ae98')
  if (rand() < 0.5) px(g, TILE - 1, 0, 1, TILE, '#c4baa4')
  for (const x of [3, 9]) {
    px(g, x - 1, 0, 1, TILE, '#c8bea8') // the column dividers
    for (let y = 1; y < TILE - 2; y += 4) {
      if (rand() < 0.25) continue
      const w = 2 + ((rand() * 2) | 0)
      px(g, x, y, w, 2 + ((rand() * 2) | 0), rand() < 0.8 ? '#3a8a84' : '#2a5a6a')
    }
  }
  if (n.up !== 'O') px(g, 0, 0, TILE, 1, '#f0ead8')
}

function drawLimestoneLedge(g, n, rand) {
  px(g, 0, 0, TILE, 5, '#cec6b0')
  px(g, 0, 0, TILE, 1, '#f0ead8')
  px(g, 0, 4, TILE, 1, '#a89e88')
  for (let k = 0; k < 3; k++) px(g, (rand() * 14) | 0, 2, 2, 1, '#3a8a84')
}

function drawEarthenBank(g, n, rand) {
  // a raised bank of turf over packed earth, the old earthworks of Tara
  px(g, 0, 0, TILE, TILE, '#3a2a1c')
  speckle(g, rand, 0, 4, TILE, TILE - 4, ['#2a1d13', '#4a3624', '#33251a'], 16)
  px(g, 0, 0, TILE, 4, '#3e5230')
  px(g, 0, 4, TILE, 1, '#22301a')
  for (let x = 0; x < TILE; x++)
    if (rand() < 0.45) px(g, x, -1 - Math.floor(rand() * 2), 1, 2, rand() < 0.5 ? '#5a6e44' : '#6a7a52')
  if (rand() < 0.6) px(g, 3 + ((rand() * 8) | 0), 7 + ((rand() * 5) | 0), 3, 2, '#6a6458') // a stone in the bank
}

function drawStakes(g, n, rand) {
  // a pit of sharpened stakes, the bottom of an old defensive ditch
  px(g, 0, TILE - 4, TILE, 4, '#1a120c')
  for (let x = 1; x < TILE; x += 4) {
    const h = 8 + ((rand() * 5) | 0)
    px(g, x, TILE - h, 2, h, '#6a5434')
    px(g, x, TILE - h, 1, h, '#8a7048')
    px(g, x, TILE - h - 2, 1, 2, '#c8b890') // the sharpened point
  }
}

function drawMoonbeam(g, n, group) {
  // a bridge of moonlight between two standing stones (in play it holds only while its plate has been trodden)
  const c = group === 1 ? '200,220,255' : '200,255,220'
  px(g, 0, 0, TILE, 1, `rgb(${c})`)
  px(g, 0, 1, TILE, 2, `rgba(${c},0.75)`)
  px(g, 0, 3, TILE, 2, `rgba(${c},0.3)`)
  px(g, 4, 1, 1, 1, '#ffffff')
  px(g, 12, 2, 1, 1, '#ffffff')
}

function drawMegalith(g, n, rand) {
  // the great grey-blue stones of the Brú, pecked with spirals and lozenges
  px(g, 0, 0, TILE, TILE, '#3c4250')
  speckle(g, rand, 0, 0, TILE, TILE, ['#343a46', '#464c5a', '#2e333e', '#4e5462'], 30)
  if (n.up !== 'D') {
    px(g, 0, 0, TILE, 1, '#7a8090')
    px(g, 0, 1, TILE, 1, '#5a6070')
  }
  if (n.down !== 'D') px(g, 0, TILE - 1, TILE, 1, '#1e222a')
  const v = (rand() * 4) | 0
  if (v === 0) {
    // a pecked spiral
    const pts = [
      [8, 8],
      [9, 8],
      [9, 9],
      [8, 10],
      [7, 10],
      [6, 9],
      [6, 7],
      [7, 6],
      [9, 6],
      [11, 7],
      [11, 9],
      [11, 11],
      [9, 12],
      [6, 12],
      [4, 10],
    ]
    for (const [x, y] of pts) px(g, x, y, 1, 1, '#22262f')
    for (const [x, y] of pts) px(g, x, y - 1, 1, 1, '#5a6070')
  } else if (v === 1) {
    // a lozenge
    for (let k = 0; k < 4; k++) {
      px(g, 8 - k, 4 + k, 1, 1, '#22262f')
      px(g, 8 + k, 4 + k, 1, 1, '#22262f')
      px(g, 8 - k, 11 - k, 1, 1, '#22262f')
      px(g, 8 + k, 11 - k, 1, 1, '#22262f')
    }
  } else if (v === 2) px(g, 2 + ((rand() * 10) | 0), 3 + ((rand() * 8) | 0), 4, 1, '#2a2f38') // a seam
}

function drawLintel(g, n, rand) {
  // a carved stone lintel: a thick slab, chevrons pecked along its face, lit gold along its top
  px(g, 0, 0, TILE, 7, '#565c6a')
  px(g, 0, 0, TILE, 1, '#c8b070')
  px(g, 0, 1, TILE, 1, '#8a8e9a')
  px(g, 0, 6, TILE, 1, '#2a2e38')
  for (let x = 0; x < TILE; x += 4) {
    px(g, x, 3, 1, 1, '#32363f')
    px(g, x + 1, 4, 1, 1, '#32363f')
    px(g, x + 2, 3, 1, 1, '#32363f')
  }
  speckle(g, rand, 0, 2, TILE, 4, ['#4a505c', '#62687a'], 5)
}

function drawBrothGrate(g, n, rand) {
  // a bronze grate over the pit where the broth of the Cauldron's overflow simmers
  px(g, 0, 0, TILE, TILE, '#1a0e06')
  px(g, 0, 6, TILE, TILE - 6, '#5a3412')
  speckle(g, rand, 0, 6, TILE, TILE - 6, ['#7a4a1a', '#4a2a0e', '#8a5a22'], 14)
  px(g, 0, 0, TILE, 2, '#a8783a')
  px(g, 0, 0, TILE, 1, '#e0b060')
  for (let x = 1; x < TILE; x += 4) {
    px(g, x, 2, 2, 5, '#8a5e2a')
    px(g, x, 2, 1, 5, '#b8884a')
  }
  px(g, 0, 6, TILE, 1, '#6a4418')
}

const STRAIN_RGB = ['150,180,230', '240,200,90', '180,140,230']

/** A strain-stone as the editor shows it: a ghostly block with the strain's mark. */
function drawStrainBlock(g, kind) {
  const c = STRAIN_RGB[kind]
  px(g, 0, 0, TILE, TILE, `rgba(${c},0.22)`)
  px(g, 0, 0, TILE, 1, `rgba(${c},0.9)`)
  px(g, 0, TILE - 1, TILE, 1, `rgba(${c},0.5)`)
  px(g, 0, 0, 1, TILE, `rgba(${c},0.5)`)
  px(g, TILE - 1, 0, 1, TILE, `rgba(${c},0.5)`)
  strainMark(g, kind, 8, 8, `rgb(${c})`)
}

/** The mark of a strain: a falling tear (sorrow), a little sun (joy), a crescent moon (sleep). */
export function strainMark(g, kind, x, y, col) {
  g.fillStyle = col
  if (kind === 0) {
    g.fillRect(x, y - 3, 1, 1)
    g.fillRect(x - 1, y - 2, 3, 2)
    g.fillRect(x - 2, y, 5, 2)
    g.fillRect(x - 1, y + 2, 3, 1)
  } else if (kind === 1) {
    g.fillRect(x - 1, y - 1, 3, 3)
    g.fillRect(x, y - 4, 1, 2)
    g.fillRect(x, y + 3, 1, 2)
    g.fillRect(x - 4, y, 2, 1)
    g.fillRect(x + 3, y, 2, 1)
    g.fillRect(x - 3, y - 3, 1, 1)
    g.fillRect(x + 3, y - 3, 1, 1)
    g.fillRect(x - 3, y + 3, 1, 1)
    g.fillRect(x + 3, y + 3, 1, 1)
  } else {
    g.fillRect(x - 1, y - 4, 2, 1)
    g.fillRect(x - 2, y - 3, 1, 6)
    g.fillRect(x - 3, y - 2, 1, 4)
    g.fillRect(x - 1, y + 3, 2, 1)
    g.fillRect(x + 1, y + 2, 1, 1)
    g.fillRect(x + 1, y - 3, 1, 1)
  }
}

function drawSanctumSeal(g, n, rand) {
  // a door-slab of the inner sanctum: carved with the triple spiral and bound with bronze
  px(g, 0, 0, TILE, TILE, '#4a4a58')
  speckle(g, rand, 1, 0, TILE - 2, TILE, ['#3e3e4c', '#56566a'], 16)
  px(g, 0, 0, 1, TILE, '#2a2a34')
  px(g, TILE - 1, 0, 1, TILE, '#2a2a34')
  px(g, 0, 7, TILE, 2, '#a07a3a')
  px(g, 0, 7, TILE, 1, '#d0a858')
  px(g, 7, 2, 2, 2, '#2a2a34')
  px(g, 5, 11, 2, 2, '#2a2a34')
  px(g, 10, 11, 2, 2, '#2a2a34')
}

function drawBasalt(g, n, rand) {
  // the columnar basalt of the Antrim coast: dark six-sided columns, frosted where the snow lies on them
  px(g, 0, 0, TILE, TILE, '#2c2a2e')
  const off = rand() < 0.5 ? 4 : 0
  for (let x = off; x < TILE + 8; x += 8) {
    px(g, x - 8 + 1, 0, 6, TILE, '#34323a')
    px(g, x - 8 + 1, 0, 1, TILE, '#424048')
    px(g, x - 1, 0, 1, TILE, '#1a181c') // the joint between two columns
  }
  speckle(g, rand, 0, 0, TILE, TILE, ['#26242a', '#3a3840', '#2e3036'], 16)
  if ((rand() * 3) | 0) px(g, (rand() * 12) | 0, (rand() * 14) | 0, 3, 1, '#1a181c') // a cross-joint
  if (n.up !== 'a') {
    // the hexagonal tops of the columns, with snow on them
    px(g, 0, 0, TILE, 3, '#d8e2ec')
    px(g, 0, 0, TILE, 1, '#ffffff')
    for (let x = off; x < TILE; x += 8) {
      px(g, x + 1, 3, 2, 1, '#a8b4c0')
      px(g, x + 5, 3, 1, 1, '#a8b4c0')
    }
    px(g, 0, 3, TILE, 1, '#5a5c66')
  }
  if (n.left !== 'a') px(g, 0, 0, 1, TILE, '#4a4a54')
  if (n.right !== 'a') px(g, TILE - 1, 0, 1, TILE, '#141216')
}

function drawSeaIce(g, n, rand) {
  // a shelf of sea ice frozen to the rock, with a fringe of little icicles under it
  px(g, 0, 0, TILE, 6, '#b8d4e8')
  px(g, 0, 0, TILE, 1, '#ffffff')
  px(g, 0, 1, TILE, 1, '#e4f0fa')
  px(g, 0, 5, TILE, 1, '#7a9ab4')
  speckle(g, rand, 0, 2, TILE, 3, ['#a4c4dc', '#cce0f0', '#94b4cc'], 6)
  for (let x = 1; x < TILE; x += 3 + ((rand() * 2) | 0)) {
    const l = 1 + ((rand() * 4) | 0)
    px(g, x, 6, 1, l, '#a8c8e0')
    px(g, x, 6 + l, 1, 1, '#e4f0fa')
  }
}

function drawCrackedIce(g, n, rand) {
  // thin ice, already cracked: it will not bear her twice
  px(g, 0, 0, TILE, 5, '#a4c4dc')
  px(g, 0, 0, TILE, 1, '#eef6fc')
  px(g, 0, 4, TILE, 1, '#6a8aa4')
  const cracks = [
    [2, 1],
    [3, 2],
    [4, 2],
    [5, 3],
    [9, 1],
    [10, 2],
    [10, 3],
    [11, 3],
    [13, 2],
  ]
  for (const [x, y] of cracks) px(g, x, y, 1, 1, '#4a6a84')
  px(g, 6, 5, 1, 2, '#a8c8e0')
  px(g, 12, 5, 1, 3, '#a8c8e0')
}

function drawSmithyStone(g, n, rand) {
  // the smithy's walls: big sooty blocks, lit red from the forge where they face the room
  px(g, 0, 0, TILE, TILE, '#3a2a24')
  speckle(g, rand, 0, 0, TILE, TILE, ['#2e201c', '#46332a', '#241814', '#4e3a2e'], 34)
  const split = 6 + ((rand() * 4) | 0)
  px(g, 0, split, TILE, 1, '#1a100c')
  px(g, (rand() * 12) | 0, 0, 1, split, '#1a100c')
  px(g, (rand() * 12) | 0, split + 1, 1, TILE - split - 1, '#1a100c')
  if (n.up !== 'f') {
    px(g, 0, 0, TILE, 1, '#c06a3a')
    px(g, 0, 1, TILE, 1, '#7a4430')
  }
  if (n.down !== 'f') px(g, 0, TILE - 1, TILE, 1, '#140a08')
}

function drawIronCatwalk(g, n, rand) {
  // a riveted iron catwalk: a flat bar on top, a grating, a girder under it
  px(g, 0, 0, TILE, 2, '#6a6e74')
  px(g, 0, 0, TILE, 1, '#e0a070') // forge light along its edge
  for (let x = 0; x < TILE; x += 3) px(g, x, 2, 1, 3, '#4a4c52')
  px(g, 0, 5, TILE, 2, '#3c3e44')
  px(g, 0, 7, TILE, 1, '#1e1e22')
  px(g, 3, 5, 1, 1, '#8a8e96')
  px(g, 11, 5, 1, 1, '#8a8e96')
}

/** A wrought-iron gate as the editor shows it: closed, cold, its group marked. */
function drawIronGate(g, group) {
  px(g, 0, 0, TILE, TILE, 'rgba(20,12,8,0.6)')
  for (let x = 1; x < TILE; x += 4) {
    px(g, x, 0, 2, TILE, '#3a3c42')
    px(g, x, 0, 1, TILE, '#5a5e66')
  }
  px(g, 0, 2, TILE, 2, '#2a2c30')
  px(g, 0, 12, TILE, 2, '#2a2c30')
  px(g, 6, 6, 4, 4, group ? '#8a3a8a' : '#3a6a9a') // its group's mark
  px(g, 7, 7, 2, 2, group ? '#d080d0' : '#80b0e0')
}

function drawHighlandRock(g, n, rand) {
  // the grey gabbro of the island's crags, cracked and lichened, with heather and wet grass on top
  px(g, 0, 0, TILE, TILE, '#4a4c50')
  speckle(g, rand, 0, 0, TILE, TILE, ['#3e4044', '#56585e', '#44464a', '#5e6266'], 30)
  for (let i = 0; i < 2; i++) {
    const x = (rand() * 14) | 0,
      y = 3 + ((rand() * 10) | 0)
    px(g, x, y, 3, 1, '#2a2c30')
    px(g, x + 2, y + 1, 1, 2, '#2a2c30')
  }
  if (rand() < 0.4) px(g, (rand() * 12) | 0, 4 + ((rand() * 8) | 0), 2, 2, '#7a8a5a') // lichen
  if (n.up !== '&') {
    px(g, 0, 0, TILE, 3, '#3a5a2a')
    px(g, 0, 0, TILE, 1, '#6a8a4a')
    for (let x = 0; x < TILE; x += 3) px(g, x + ((rand() * 2) | 0), 3, 1, 1 + ((rand() * 2) | 0), '#3a5a2a')
    if (rand() < 0.5) px(g, 3 + ((rand() * 9) | 0), 0, 2, 1, '#9a6aa0') // heather
  }
  if (n.down !== '&') px(g, 0, TILE - 1, TILE, 1, '#24262a')
}

function drawAbyssMist(g, n, rand, anim) {
  // the mist in the bottom of the chasm, with nothing under it
  px(g, 0, 0, TILE, TILE, '#7a8088')
  for (let y = 0; y < TILE; y += 3) {
    const off = (anim * 2 + y * 3) % 16
    px(g, off - 8, y, 9, 2, 'rgba(200,206,214,0.6)')
    px(g, off + 4, y + 1, 6, 1, 'rgba(226,230,236,0.5)')
  }
  if (n.up !== '%') {
    px(g, 0, 0, TILE, 2, 'rgba(226,230,236,0.8)')
    px(g, (anim * 3) % 16, 0, 4, 1, '#ffffff')
  }
}

function drawCaveRock(g, n, rand) {
  // the wet limestone of the cave under the hill, green with moss where the light of the well reaches it
  px(g, 0, 0, TILE, TILE, '#2e3430')
  speckle(g, rand, 0, 0, TILE, TILE, ['#262c28', '#384038', '#2a302c', '#424a40'], 30)
  if (rand() < 0.5) px(g, (rand() * 12) | 0, (rand() * 12) | 0, 3, 2, '#1c221e')
  if (rand() < 0.35) px(g, (rand() * 13) | 0, (rand() * 13) | 0, 1, 3, 'rgba(160,220,200,0.35)') // a trickle of water
  if (n.up !== '@') {
    px(g, 0, 0, TILE, 2, '#3e6a3a')
    px(g, 0, 0, TILE, 1, '#6a9a5a')
    for (let x = 1; x < TILE; x += 4) px(g, x, 2, 2, 1 + ((rand() * 2) | 0), '#2e5a2a')
  }
  if (n.down !== '@') {
    px(g, 0, TILE - 1, TILE, 1, '#141a16')
    if (rand() < 0.6) px(g, 3 + ((rand() * 10) | 0), TILE - 1, 1, 1, 'rgba(180,230,220,0.6)') // a drip forming
  }
}

function drawBrambles(g, n, rand, anim) {
  // brambles under the water: black thorny coils with the water moving over them
  px(g, 0, 0, TILE, TILE, '#0c1418')
  const sway = anim % 2
  for (let i = 0; i < 4; i++) {
    const x = (i * 5 + 1 + sway) % TILE,
      y = 2 + ((i * 7) % 12)
    px(g, x, y, 6, 1, '#2a1a1e')
    px(g, x + 2, y - 1, 1, 1, '#6a3a3a')
    px(g, x + 4, y + 1, 1, 1, '#6a3a3a')
    px(g, x + 1, y + 1, 1, 2, '#2a1a1e')
  }
  if (n.up !== '$' && n.up !== '~') {
    px(g, 0, 0, TILE, 2, '#1c3a3a')
    px(g, (anim * 3) % 16, 0, 5, 1, '#3a6a6a')
  }
}

function drawMereWater(g, n, rand) {
  // the dark water of the mere, red-brown with blood near the top
  px(g, 0, 0, TILE, TILE, 'rgba(14,30,28,0.55)')
  if (rand() < 0.25) px(g, (rand() * 14) | 0, (rand() * 14) | 0, 2, 1, 'rgba(90,40,30,0.35)')
  if (n.up === '.' || n.up === undefined || n.up === ' ') {
    px(g, 0, 0, TILE, 3, 'rgba(60,30,24,0.55)')
    px(g, 0, 0, TILE, 1, 'rgba(160,140,120,0.6)')
  }
}

function drawGiantStone(g, n, rand) {
  // the hall of the giants' race under the mere: huge dressed blocks, old carving worn away
  px(g, 0, 0, TILE, TILE, '#3a3430')
  px(g, 0, 15, TILE, 1, '#221e1a')
  px(g, rand() < 0.5 ? 0 : 8, 0, 1, TILE, '#221e1a')
  speckle(g, rand, 0, 0, TILE, TILE, ['#443c36', '#2e2824', '#4a423a'], 18)
  if (rand() < 0.2) {
    px(g, 4, 5, 6, 1, '#544a40')
    px(g, 4, 9, 6, 1, '#544a40')
  }
  if (n.up !== '>') px(g, 0, 0, TILE, 2, '#5a5048')
}

function drawCaerStone(g, n, rand) {
  // the stone of Caer Siddi: blue-black, cold, finely jointed
  px(g, 0, 0, TILE, TILE, '#1c2230')
  const off = rand() < 0.5 ? 0 : 8
  for (let y = 0; y < TILE; y += 8) {
    px(g, 0, y + 7, TILE, 1, '#10141e')
    px(g, (y / 8) % 2 ? off : 8 - off, y, 1, 7, '#10141e')
  }
  speckle(g, rand, 0, 0, TILE, TILE, ['#232a3a', '#181d2a', '#2a3244'], 16)
  if (n.up !== ':') {
    px(g, 0, 0, TILE, 2, '#3a4660')
    px(g, 0, 0, TILE, 1, '#5a6a8a')
  }
}

function drawGlassWall(g, n, rand) {
  // a wall of the Fortress of Glass: pale, cold, with lights moving in it
  px(g, 0, 0, TILE, TILE, '#5a7a90')
  px(g, 1, 0, TILE - 2, TILE, '#7a9ab0')
  px(g, 3, 0, 2, TILE, '#c8e0f0')
  px(g, 10, 0, 1, TILE, '#a8c8dc')
  if (rand() < 0.4) px(g, (rand() * 12) | 0, (rand() * 12) | 0, 2, 2, '#e8f4ff')
  if (n.up !== ';') px(g, 0, 0, TILE, 1, '#e8f4ff')
}

function drawSpiritBridge(g) {
  // only the editor sees it like this; in play it shows only near a light
  px(g, 0, 2, TILE, 4, 'rgba(120,170,230,0.55)')
  px(g, 0, 2, TILE, 1, 'rgba(200,230,255,0.9)')
  for (let x = 1; x < TILE; x += 4) px(g, x, 6, 2, 2, 'rgba(120,170,230,0.35)')
}

function drawOakBark(g, n, rand) {
  // the trunk of one of the old trees: deep-furrowed bark, lichen, the grain running up
  px(g, 0, 0, TILE, TILE, '#3a2e22')
  for (let x = 1; x < TILE; x += 3 + ((rand() * 2) | 0)) px(g, x, 0, 1, TILE, '#241c14')
  speckle(g, rand, 0, 0, TILE, TILE, ['#4a3a2a', '#2e241a', '#52422e'], 20)
  if (rand() < 0.3) px(g, (rand() * 12) | 0, (rand() * 12) | 0, 3, 2, '#5a6a48') // lichen
  if (n.left !== '!') px(g, 0, 0, 2, TILE, '#1a140e')
  if (n.right !== '!') px(g, TILE - 2, 0, 2, TILE, '#4e3e2c')
  if (n.up !== '!') {
    // the broken crown of the trunk
    px(g, 0, 0, TILE, 2, '#6a5638')
    px(g, 3, 0, 2, 3, '#7a6444')
  }
}

function drawBough(g, n, rand) {
  // a thick bough, its upper side trodden smooth, with leaves hanging from it
  px(g, 0, 1, TILE, 6, '#5a4630')
  px(g, 0, 1, TILE, 1, '#8a7250')
  px(g, 0, 2, TILE, 1, '#6e5a3c')
  px(g, 0, 6, TILE, 1, '#2a2016')
  for (let x = 0; x < TILE; x += 5) px(g, x + ((rand() * 3) | 0), 3, 2, 1, '#3a2c1e')
  const leaf = ['#2e4a26', '#3a5a2e', '#24401e', '#4a6a34']
  for (let i = 0; i < 9; i++) {
    const x = (rand() * 15) | 0,
      y = 6 + ((rand() * 6) | 0)
    px(g, x, y, 2, 2, leaf[(rand() * leaf.length) | 0])
  }
  for (let i = 0; i < 4; i++) px(g, (rand() * 15) | 0, 0, 2, 1, leaf[(rand() * leaf.length) | 0])
}

function drawForestFloor(g, n, rand) {
  // the forest floor: dark loam, roots, moss and fallen leaves
  px(g, 0, 0, TILE, TILE, '#22180e')
  speckle(g, rand, 0, 0, TILE, TILE, ['#2e2214', '#1a120a', '#36281a'], 26)
  if (rand() < 0.5) {
    const y = 5 + ((rand() * 8) | 0)
    px(g, 0, y, TILE, 2, '#4a3624')
    px(g, 0, y, TILE, 1, '#5a4430')
  }
  if (n.up !== '*') {
    px(g, 0, 0, TILE, 3, '#2a4020')
    px(g, 0, 0, TILE, 1, '#3e5a2c')
    speckle(g, rand, 0, 0, TILE, 4, ['#6a4a20', '#8a5a24', '#4a5a28'], 6)
  }
}

function drawSeaWall(g, n, rand) {
  // the dressed stone of Gwyddno's sea-wall, weed and barnacles low down, wet everywhere
  px(g, 0, 0, TILE, TILE, '#5a5a52')
  const off = rand() < 0.5 ? 0 : 8
  for (let y = 0; y < TILE; y += 8) {
    px(g, 0, y + 7, TILE, 1, '#34342e')
    const o = (y / 8) % 2 ? off : 8 - off
    px(g, o, y, 1, 7, '#34342e')
  }
  speckle(g, rand, 0, 0, TILE, TILE, ['#4e4e46', '#66665c', '#52524a'], 22)
  if (rand() < 0.3) px(g, (rand() * 12) | 0, (rand() * 12) | 0, 2, 2, '#3a5a3a') // weed
  if (rand() < 0.2) px(g, (rand() * 13) | 0, (rand() * 13) | 0, 1, 1, '#c8c4b0') // a barnacle
  if (n.up !== '^') {
    px(g, 0, 0, TILE, 2, '#8a8a7e')
    px(g, 0, 0, TILE, 1, '#a8a89a')
  }
}

function drawCrumbling(g, n, rand) {
  // loose masonry, cracked through, ready to go
  px(g, 0, 0, TILE, 7, '#6a685c')
  px(g, 0, 0, TILE, 1, '#9a988a')
  px(g, 0, 6, TILE, 1, '#3a382e')
  px(g, 4, 1, 1, 3, '#2a2820')
  px(g, 5, 3, 2, 1, '#2a2820')
  px(g, 10, 2, 1, 4, '#2a2820')
  px(g, 11, 4, 2, 1, '#2a2820')
  px(g, 2, 7, 2, 2, '#5a584c')
  px(g, 12, 7, 1, 3, '#5a584c')
}

function drawAkhLight(g, n) {
  // akh: the shining spirit. A plank of pale gold light (in play it holds only inside the brazier's light)
  px(g, 0, 0, TILE, 1, '#fff2c0')
  px(g, 0, 1, TILE, 2, 'rgba(240,210,120,0.8)')
  px(g, 0, 3, TILE, 2, 'rgba(240,200,110,0.35)')
  px(g, 3, 1, 1, 1, '#ffffff')
  px(g, 11, 2, 1, 1, '#ffffff')
}

function drawLotusLedge(g, n) {
  // a painted ledge: blue and red bands over a gilded edge, a lotus at each end
  px(g, 0, 0, TILE, 2, '#d4a84a')
  px(g, 0, 2, TILE, 3, '#2a5a8a')
  for (let x = 1; x < TILE; x += 4) px(g, x, 2, 2, 3, '#a83a2a')
  px(g, 0, 5, TILE, 1, '#3a2a18')
  if (n.left !== 'Z') {
    px(g, 0, -3, 2, 3, '#4a8a6a')
    px(g, 2, -5, 1, 5, '#e8e0d0')
    px(g, 0, -5, 1, 2, '#e8e0d0')
  }
  if (n.right !== 'Z') {
    px(g, TILE - 2, -3, 2, 3, '#4a8a6a')
    px(g, TILE - 3, -5, 1, 5, '#e8e0d0')
    px(g, TILE - 1, -5, 1, 2, '#e8e0d0')
  }
}

function drawHieroPillar(g, n, rand) {
  // a carved column, its shaft covered in hieroglyphs, a papyrus capital at the top
  px(g, 3, 0, 10, TILE, '#a8864e')
  px(g, 3, 0, 1, TILE, '#c8a468')
  px(g, 12, 0, 1, TILE, '#6a5030')
  const glyph = ['#2a5a8a', '#a83a2a', '#3a2a18', '#4a8a6a']
  for (let y = 1; y < TILE; y += 4) {
    px(g, 5, y, 2, 2, glyph[(rand() * 4) | 0])
    px(g, 9, y + 1, 2, 2, glyph[(rand() * 4) | 0])
  }
  if (n.up !== 'G') {
    px(g, 0, 0, TILE, 3, '#d4a84a')
    px(g, 1, 3, 14, 1, '#4a8a6a')
    px(g, 2, 4, 12, 1, '#a8864e')
  }
  if (n.down !== 'G') {
    px(g, 1, 13, 14, 3, '#7a5a34')
  }
}

function drawBark(g, n, rand) {
  // the great apple tree's trunk: dark twisted bark with gold in its grain
  px(g, 0, 0, TILE, TILE, '#2a1c12')
  for (let k = 0; k < 4; k++) {
    const x = Math.floor(rand() * 14)
    px(g, x, 0, 2, TILE, '#3a2818')
    px(g, x, Math.floor(rand() * 12), 1, 3, '#5a4020')
  }
  px(g, Math.floor(rand() * 14), Math.floor(rand() * 14), 2, 1, '#8a6a28')
  if (n.left !== 'Q') px(g, 0, 0, 2, TILE, '#160e08')
  if (n.right !== 'Q') px(g, TILE - 2, 0, 2, TILE, '#160e08')
  if (n.up !== 'Q') {
    px(g, 0, 0, TILE, 2, '#4a3420')
    px(g, 2, 0, TILE - 4, 1, '#6a5030')
  }
}

function drawLeafyBough(g, n, rand) {
  // a thick branch with dark leaves along it
  px(g, 0, 1, TILE, 5, '#3a2818')
  px(g, 0, 1, TILE, 1, '#5a4228')
  px(g, 0, 5, TILE, 1, '#1e140c')
  for (let k = 0; k < 5; k++) {
    const x = Math.floor(rand() * 15),
      y = rand() < 0.5 ? -2 + Math.floor(rand() * 3) : 6 + Math.floor(rand() * 4)
    px(g, x, y, 2, 2, rand() < 0.5 ? '#1e3a24' : '#2a4a2c')
  }
  if (n.right !== 'J' && n.left === 'J') {
    px(g, 13, 2, 3, 3, '#1e3a24')
  }
  if (n.left !== 'J' && n.right === 'J') {
    px(g, 0, 2, 3, 3, '#1e3a24')
  }
}

/** Starlight bridges, as the editor draws them: dotted lines of stars (the game draws them lit or unlit). */
function drawStarlight(g, n, group) {
  const col = group ? '#e8d080' : '#c8d8f0'
  for (let x = 1; x < TILE; x += 4) px(g, x, 2, 2, 2, col)
  px(g, 0, 3, TILE, 1, group ? 'rgba(232,208,128,0.35)' : 'rgba(200,216,240,0.35)')
}

function drawBand(g, n) {
  // a band of woven cloth stretched tight between looms: purple weft over pale warp
  px(g, 0, 0, TILE, 5, '#3a1e3e')
  for (let x = 0; x < TILE; x += 2) {
    px(g, x, 0, 1, 5, '#6e3a72')
    px(g, x + 1, x % 4 === 0 ? 1 : 2, 1, 2, '#a86aac')
  }
  px(g, 0, 0, TILE, 1, '#c890cc')
  px(g, 0, 4, TILE, 1, '#1e0e22')
  if (n.left !== 'W') {
    px(g, 0, -2, 2, 9, '#4a3a2a')
    px(g, 0, -2, 1, 9, '#6a5640')
  }
  if (n.right !== 'W') {
    px(g, TILE - 2, -2, 2, 9, '#4a3a2a')
    px(g, TILE - 2, -2, 1, 9, '#6a5640')
  }
}

function drawTree(g, n, rand) {
  // a dead, gnarled trunk; the top tile spreads bare branches you can stand on
  px(g, 5, 0, 5, TILE, '#2a2118')
  px(g, 5, 0, 1, TILE, '#3c3024')
  px(g, 9, 0, 1, TILE, '#17110c')
  px(g, 7, 3 + Math.floor(rand() * 8), 1, 2, '#120d09') // knot
  if (n.down !== 'T') {
    px(g, 3, 13, 9, 3, '#2a2118')
    px(g, 2, 15, 12, 1, '#17110c')
  }
  if (n.up !== 'T') {
    g.strokeStyle = '#2a2118'
    g.lineCap = 'round'
    const limbs = [
      [7, 3, -10, -9, 2],
      [8, 3, 11, -8, 2],
      [7, 2, -3, -11, 1.5],
      [8, 2, 4, -11, 1.5],
      [6, 3, -11, -1, 1.5],
      [9, 3, 12, 0, 1.5],
    ]
    for (const [x, y, dx, dy, w] of limbs) {
      g.lineWidth = w
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x + dx, y + dy)
      g.stroke()
      // a crooked twig off each limb
      g.lineWidth = 1
      const tx = x + dx * 0.65,
        ty = y + dy * 0.65
      g.beginPath()
      g.moveTo(tx, ty)
      g.lineTo(tx + (dx > 0 ? 3 : -3) + (rand() - 0.5) * 2, ty - 3 - rand() * 2)
      g.stroke()
      g.beginPath()
      g.moveTo(x + dx, y + dy)
      g.lineTo(x + dx + (dx > 0 ? 2 : -2), y + dy - 2)
      g.stroke()
    }
    // the gnarled bough you stand on: uneven thickness, not a straight bar
    for (let x = -4; x < 20; x++) {
      const t = 1 + (Math.abs(x - 7) < 4 ? 1 : 0) + (rand() < 0.25 ? 1 : 0)
      px(g, x, 2 - (t > 2 ? 1 : 0), 1, t, '#2a2118')
    }
    px(g, -4, 2, 24, 1, '#3c3024')
  }
}

function drawStone(g, n, rand) {
  // old, cold masonry with moss in the joints
  px(g, 0, 0, TILE, TILE, '#4a4844')
  px(g, 0, 7, TILE, 1, '#22211f')
  px(g, 0, 15, TILE, 1, '#22211f')
  px(g, 5, 0, 1, 7, '#22211f')
  px(g, 11, 8, 1, 7, '#22211f')
  px(g, 0, 0, TILE, 1, '#5e5c56')
  px(g, 0, 8, TILE, 1, '#58564f')
  speckle(g, rand, 0, 0, TILE, TILE, ['#3e3c38', '#55524c'], 12)
  if (rand() < 0.6) px(g, Math.floor(rand() * 12), 7, 3, 1, '#2e3a24')
}

function drawMarble(g, n, rand) {
  // cold, veined marble balcony with a bronze-stained lip
  const h = ledgeHeight(n, 'M')
  px(g, 0, 0, TILE, h, '#8a8478')
  speckle(g, rand, 0, 0, TILE, h, ['#7a746a', '#9a948a'], 10)
  const vx = Math.floor(rand() * 10)
  for (let y = 0; y < h; y++) px(g, vx + Math.round(Math.sin(y / 2) * 2), y, 1, 1, '#5e5a52') // vein
  if (!(GROUNDISH.has(n.up) || n.up === 'M')) {
    px(g, 0, 0, TILE, 1, '#b4aea2')
    px(g, 0, 1, TILE, 1, '#6e5a3a')
  }
  if (h < TILE) {
    px(g, 0, h - 1, TILE, 1, '#4a4640')
    for (let x = 1; x < TILE; x += 5) px(g, x, h, 2, 1, '#4a4640') // dentils
  }
}

function drawObsidian(g, n, rand) {
  // black volcanic glass: faceted, with cold highlights
  px(g, 0, 0, TILE, TILE, '#0e0c12')
  for (let i = 0; i < 4; i++) {
    const x = Math.floor(rand() * 14),
      y = Math.floor(rand() * 14),
      l = 2 + Math.floor(rand() * 4)
    for (let k = 0; k < l; k++) px(g, x + k, y + k, 1, 1, '#1e1a26')
  }
  px(g, 1 + Math.floor(rand() * 12), 1 + Math.floor(rand() * 12), 1, 1, '#4a4660')
  px(g, 0, 15, TILE, 1, '#060508')
  if (!GROUNDISH.has(n.up)) {
    px(g, 0, 0, TILE, 1, '#2e2a3a')
    px(g, 3, 0, 4, 1, '#5a5670')
  }
}

function drawCypress(g, n, rand) {
  // the white cypress that marks the spring of forgetting (Orphic gold tablets)
  const top = n.up !== 'Y',
    bottom = n.down !== 'Y'
  const pale = '#d8dcd8',
    mid = '#a8b0aa',
    dk = '#6e7672'
  if (top) {
    for (let y = 0; y < TILE; y++) {
      const half = Math.min(5, Math.floor(y / 2) + 1)
      px(g, 8 - half, y, half * 2, 1, y % 3 === 0 ? mid : pale)
      px(g, 8 - half, y, 1, 1, dk)
    }
    px(g, 7, -3, 2, 3, pale)
  } else {
    for (let y = 0; y < TILE; y++) {
      const half = bottom && y > 10 ? 2 : 5 - (y % 4 === 0 ? 1 : 0)
      px(g, 8 - half, y, half * 2, 1, (y + Math.floor(rand() * 2)) % 3 === 0 ? mid : pale)
      px(g, 8 - half, y, 1, 1, dk)
    }
  }
  if (bottom) {
    px(g, 7, 11, 2, 5, '#4a4640')
  }
}

function drawScree(g, n, rand) {
  // loose grey scree on the path up: it slides away once you stand on it
  const h = ledgeHeight(n, 'r')
  px(g, 0, 0, TILE, h, '#3e3c3a')
  for (let i = 0; i < 9; i++) {
    const x = Math.floor(rand() * 14),
      y = Math.floor(rand() * (h - 2))
    px(g, x, y, 2 + Math.floor(rand() * 2), 2, rand() < 0.5 ? '#5a5652' : '#2c2a28')
  }
  if (!GROUNDISH.has(n.up)) {
    px(g, 0, 0, TILE, 1, '#6a6660')
    for (let x = 2; x < TILE; x += 5) px(g, x, -1, 2, 1, '#4e4a46')
  }
  raggedUnderside(g, rand, h, '#2c2a28')
}

function drawMagma(g, n, rand, anim) {
  // molten rock: bright, slowly churning, with a dark cooling crust drifting on top
  px(g, 0, 0, TILE, TILE, '#b8340c')
  for (let y = 2; y < TILE; y += 4) {
    const off = (anim * 3 + y * 2) % 16
    for (let x = -16; x < TILE; x += 16) {
      px(g, x + off, y, 6, 2, '#f07a18')
      px(g, x + off + 2, y, 2, 1, '#ffd060')
    }
  }
  if (n.up !== 'L') {
    px(g, 0, 0, TILE, 2, '#ffb030')
    for (let x = 0; x < TILE; x++) if ((x + anim * 2) % 7 < 2) px(g, x, 2, 1, 1, '#4a1a0a') // crust
    px(g, (anim * 4) % TILE, -1, 2, 1, '#ffe080')
  }
}

function drawCatwalk(g, n, rand) {
  // an iron grating walkway on riveted beams
  px(g, 0, 0, TILE, 5, '#2e2c30')
  px(g, 0, 0, TILE, 1, '#5a565e')
  for (let x = 1; x < TILE; x += 3) px(g, x, 1, 1, 3, '#16141a') // the grating
  px(g, 0, 4, TILE, 1, '#16141a')
  px(g, 2, 2, 1, 1, '#8a8690')
  px(g, 13, 2, 1, 1, '#8a8690') // rivets
  px(g, 6, 5, 4, 3, '#24222a') // beam under
}

function drawLabyrinthWall(g, n, rand) {
  // ochre limestone ashlar; some blocks carry a mason's mark, often a double axe,
  // as on the real blocks at Knossos
  px(g, 0, 0, TILE, TILE, '#5a4630')
  speckle(g, rand, 0, 0, TILE, TILE, ['#4c3a26', '#685238', '#52402a'], 16)
  const off = rand() < 0.5 ? 0 : 8
  px(g, 0, 7, TILE, 1, '#2a2016')
  px(g, 0, 15, TILE, 1, '#2a2016')
  px(g, (4 + off) % TILE, 0, 1, 7, '#2a2016')
  px(g, (12 + off) % TILE, 8, 1, 7, '#2a2016')
  px(g, 0, 0, TILE, 1, GROUNDISH.has(n.up) ? '#62503a' : '#8a7454')
  if (rand() < 0.22) {
    const x = 3 + Math.floor(rand() * 7),
      y = rand() < 0.5 ? 2 : 10
    px(g, x, y, 1, 4, '#3a2c1c') // haft
    px(g, x - 2, y, 2, 2, '#3a2c1c') // two blades
    px(g, x + 1, y, 2, 2, '#3a2c1c')
  }
}

function drawGreekColumn(g, n, rand) {
  // a fluted Doric column of weathered marble, cracked and stained by the sea
  const top = n.up !== 'P',
    bottom = n.down !== 'P'
  px(g, 4, 0, 8, TILE, '#7e7a72')
  for (let x = 5; x < 12; x += 2) px(g, x, 0, 1, TILE, '#5e5a54') // flutes
  px(g, 4, 0, 1, TILE, '#4a4642')
  px(g, 11, 0, 1, TILE, '#9a968e')
  if (rand() < 0.4) px(g, 6 + Math.floor(rand() * 4), Math.floor(rand() * 12), 1, 3, '#3a3632') // crack
  if (top) {
    px(g, 2, 0, 12, 2, '#8a867e')
    px(g, 3, 2, 10, 1, '#6a665e')
    px(g, 1, -2, 14, 2, '#7a766e')
  }
  if (bottom) {
    px(g, 3, 14, 10, 2, '#6a665e')
  }
}

function drawMinoanColumn(g, n) {
  // Minoan columns taper DOWNWARDS: wide at the top, narrow at the foot,
  // a red shaft with a black cushion capital
  const top = n.up !== 'C',
    bottom = n.down !== 'C'
  for (let y = 0; y < TILE; y++) {
    const half = 3 + Math.round((TILE - y) / 16)
    px(g, 8 - half, y, half * 2, 1, '#8a2a20')
    px(g, 8 - half, y, 1, 1, '#5a1a14')
    px(g, 8 + half - 2, y, 1, 1, '#b04a34')
  }
  if (top) {
    px(g, 2, 0, 12, 3, '#1a1414') // capital
    px(g, 3, 3, 10, 1, '#c8a050')
    px(g, 1, -2, 14, 2, '#2a2220') // abacus
  }
  if (bottom) {
    px(g, 4, 13, 8, 3, '#1a1414')
    px(g, 4, 13, 8, 1, '#c8a050')
  }
}

function disc(g, cx, cy, r, col) {
  g.fillStyle = col
  for (let y = -r; y <= r; y++) {
    const w = Math.floor(Math.sqrt(r * r - y * y))
    g.fillRect(cx - w, cy + y, w * 2 + 1, 1)
  }
}

// ------------------------------------------------------------- the Dragon's Barrow

function drawBarrowStone(g, n, rand) {
  const st = (c) => c === '1' || c === '2'
  if (!st(n.left) && !st(n.right) && !(st(n.up) && st(n.down))) {
    // a pillar of the barrow: one of the stone arches on their pillars, the work of giants
    px(g, 3, 0, 10, TILE, '#4a4238')
    px(g, 3, 0, 2, TILE, '#5e5446')
    px(g, 11, 0, 2, TILE, '#2e2822')
    speckle(g, rand, 5, 0, 6, TILE, ['#564c40', '#3c352c'], 6)
    if (!st(n.up)) {
      px(g, 1, 0, 14, 3, '#5e5446') // its capital
      px(g, 1, 3, 14, 1, '#2a241e')
    }
    if (!st(n.down)) px(g, 2, 13, 12, 3, '#3c352c')
    return
  }
  // dry-laid masonry, old and dark
  px(g, 0, 0, TILE, TILE, '#3a342c')
  const off = rand() < 0.5 ? 0 : 5
  px(g, 0, 7, TILE, 1, '#24201a')
  px(g, 0, 15, TILE, 1, '#24201a')
  px(g, 3 + off, 0, 1, 7, '#24201a')
  px(g, 9 - off, 8, 1, 7, '#24201a')
  speckle(g, rand, 0, 0, TILE, TILE, ['#443d33', '#2e2922', '#4c4438'], 16)
  if (rand() < 0.25) px(g, 2 + Math.floor(rand() * 10), 2 + Math.floor(rand() * 10), 3, 1, '#5a4a24') // a fleck of old gilt
  if (!st(n.up)) px(g, 0, 0, TILE, 2, '#5a5244')
}

function drawLooseStone(g, n, rand) {
  // a block worked loose by the dragon's shaking: cracked round its edges, ready to fall
  px(g, 0, 0, TILE, TILE, '#463e32')
  px(g, 0, 0, TILE, 1, '#151210')
  px(g, 0, 15, TILE, 1, '#151210')
  if (n.left !== '2') px(g, 0, 0, 1, TILE, '#151210')
  if (n.right !== '2') px(g, 15, 0, 1, TILE, '#151210')
  speckle(g, rand, 1, 1, 14, 14, ['#544a3c', '#3a3228', '#5c5040'], 18)
  const x = 3 + Math.floor(rand() * 8)
  px(g, x, 2, 1, 4, '#1a1612')
  px(g, x + 1, 6, 1, 3, '#1a1612')
  px(g, x + 2, 9, 3, 1, '#1a1612')
  px(g, 1, 1, 14, 1, '#6a5e4a')
}

function drawBarrowBeam(g, n, rand) {
  // an old oak beam, black with age, rotting in places
  px(g, 0, 1, TILE, 6, '#3a2a1a')
  px(g, 0, 1, TILE, 1, '#5a4430')
  px(g, 0, 6, TILE, 1, '#1a120a')
  for (let k = 0; k < 3; k++) px(g, Math.floor(rand() * 14), 2 + Math.floor(rand() * 4), 2, 1, '#2a1c10')
  if (rand() < 0.4) px(g, Math.floor(rand() * 12), 3, 4, 2, '#241a10') // rot
  if (n.left !== '3') px(g, 0, 1, 2, 7, '#2a1c10')
  if (n.right !== '3') px(g, 14, 1, 2, 7, '#2a1c10')
}

function drawHeapedGold(g, n, rand) {
  // the hoard: cups, rings and coin heaped up, tarnished with three hundred winters
  px(g, 0, 0, TILE, TILE, '#3e3212')
  speckle(g, rand, 0, 0, TILE, TILE, ['#5a4a1c', '#2e2610', '#6a5a24', '#4a4a2a', '#7a6828'], 34)
  for (let k = 0; k < 2; k++) {
    const x = Math.floor(rand() * 12),
      y = Math.floor(rand() * 12)
    px(g, x, y, 3, 2, '#a88c3c')
    px(g, x, y, 1, 1, '#d8c070')
  }
  if (n.up !== '4') {
    px(g, 0, 0, TILE, 2, '#8a7430')
    px(g, 4 + Math.floor(rand() * 6), 0, 2, 1, '#e0c878')
  }
}

// ------------------------------------------------------------- the Smithy of Wayland

function drawSmithyBoards(g, n, rand) {
  // sooty planks on a beam, scorched in places by sparks from the forge
  px(g, 0, 0, TILE, 5, '#4a3424')
  px(g, 0, 0, TILE, 1, '#6a4c34')
  px(g, 0, 5, TILE, 2, '#22160e')
  for (let x = 4 + Math.floor(rand() * 4); x < TILE; x += 8) px(g, x, 0, 1, 5, '#2a1c12')
  if (rand() < 0.35) px(g, Math.floor(rand() * 12), 2, 3, 2, '#1a120c') // a scorch
  if (rand() < 0.2) px(g, Math.floor(rand() * 14), 1, 1, 1, '#c86a30') // a live spark
  if (n.left !== '5') px(g, 0, 0, 2, 9, '#2a1c12')
  if (n.right !== '5') px(g, 14, 0, 2, 9, '#2a1c12')
}

function drawIslandStone(g, n, rand) {
  // dark, sea-wet stone of the island, blackened with forge-smoke
  px(g, 0, 0, TILE, TILE, '#2e3236')
  px(g, 0, 7, TILE, 1, '#1c1f22')
  px(g, rand() < 0.5 ? 4 : 10, 0, 1, 7, '#1c1f22')
  px(g, rand() < 0.5 ? 2 : 12, 8, 1, 8, '#1c1f22')
  speckle(g, rand, 0, 0, TILE, TILE, ['#3a3f44', '#24282c', '#41474c'], 16)
  if (!n.up || n.up === '.') px(g, 0, 0, TILE, 2, '#4a5056')
}

function drawForgeCoals(g, n, rand, anim) {
  // the forge pit: a bed of coals, glowing and flaring
  px(g, 0, 0, TILE, TILE, '#3a120a')
  for (let i = 0; i < 9; i++) {
    const x = Math.floor(rand() * 13),
      y = 2 + Math.floor(rand() * 12)
    const hot = (i + anim) % 3 === 0
    px(g, x, y, 3, 2, hot ? '#ff9a30' : '#b83a10')
    if (hot) px(g, x + 1, y, 1, 1, '#ffe090')
  }
  if (n.up !== '7') {
    px(g, 0, 0, TILE, 2, '#e8601a')
    for (let x = 0; x < TILE; x += 4) px(g, x + (anim % 2) * 2, -2 + ((x + anim) % 3), 1, 2, '#ffc060') // flames licking up
  }
}

// ------------------------------------------------------------- the Linden Leaf

function drawMountainRock(g, n, rand) {
  // the mountain's wet grey-blue rock, mossed where it meets the air, beaded with the cave's damp
  px(g, 0, 0, TILE, TILE, '#2c3238')
  speckle(g, rand, 0, 0, TILE, TILE, ['#363d44', '#232a30', '#3c444c', '#2a3a34'], 22)
  px(g, rand() < 0.5 ? 3 : 9, 2 + Math.floor(rand() * 6), 4, 1, '#1a1f24')
  if (rand() < 0.3) px(g, Math.floor(rand() * 14), Math.floor(rand() * 14), 1, 1, '#8aa0b0') // a bead of damp
  if (n.up !== '9') {
    px(g, 0, 0, TILE, 2, '#3e5a3a') // moss
    px(g, 0, 2, TILE, 1, '#2a3e2a')
    for (let x = 1; x < TILE; x += 4) px(g, x + (rand() < 0.5 ? 0 : 1), 0, 1, 1, '#5a7a4a')
  }
  if (n.down !== '9') {
    // its underside drips
    px(g, 0, 14, TILE, 2, '#1e2328')
    px(g, 3 + Math.floor(rand() * 9), 15, 2, 1, '#2c3238')
  }
}
