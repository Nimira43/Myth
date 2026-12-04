// Myth — shared constants.
// Every level is one self-contained screen of COLS × ROWS tiles.

export const TILE = 16
export const COLS = 32
export const ROWS = 20
export const VIEW_W = COLS * TILE // 512
export const VIEW_H = ROWS * TILE // 320
export const HUD_H = 32 // status strip under the play area in game mode

// Player physics (pixels per frame at a fixed 60 fps step)
export const PHYSICS = {
  walkSpeed: 1.5,
  swampSpeed: 0.6, // walking speed on swamp tiles
  jumpVelocity: -4.6, // apex ≈ 3 tiles, range ≈ 4 tiles
  gravity: 0.2,
  maxFall: 4,
  climbSpeed: 1.25,
  fatalFallTiles: 8, // falling further than this kills (Manic Miner style). 0 = off
  crumbleTime: 30, // frames a mud tile survives while stood on
}

// Hitboxes are smaller than the 24×32 sprite frame (feet at the bottom)
export const HERO_BOX = { w: 10, h: 30 }
export const SKELETON_BOX = { w: 10, h: 30 }
export const SKELETON_SPEED = 0.6
