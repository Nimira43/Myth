// The tile layer and the editor grid

import { COLS, ROWS, TILE, VIEW_H, VIEW_W } from '../config.js'
import { EMPTY, TILE_BY_CODE, drawTile, neighbours } from '../tiles.js'

/**
 * Draw the whole tile layer. `crumble` (optional) maps "c,r" → 0..1 of how
 * far a mud tile has crumbled; fully crumbled tiles are skipped.
 */
export function drawTiles(ctx, level, frame = 0, crumble = null) {
  const grid = level.tiles
  // trees first so canopies sit behind ground and ladders
  for (let pass = 0; pass < 2; pass++) {
    for (let r = 0; r < ROWS; r++) {
      const row = grid[r]
      for (let c = 0; c < COLS; c++) {
        const code = row[c]
        if (code === EMPTY) continue
        if ((code === 'T' || code === 'Y' || code === 'C' || code === 'P') !== (pass === 0)) continue
        let amount = 0
        if (crumble && TILE_BY_CODE[code]?.behaviour === 'crumble') {
          amount = crumble.get(`${c},${r}`) ?? 0
          if (amount >= 1) continue
        }
        const x = c * TILE,
          y = r * TILE
        if (amount > 0) {
          // crumbling mud sinks and loses its top edge
          const cut = Math.ceil(amount * 8)
          ctx.save()
          ctx.beginPath()
          ctx.rect(x, y + cut, TILE, TILE)
          ctx.clip()
          drawTile(ctx, code, x, y + cut, neighbours(grid, c, r), c, r, frame)
          ctx.restore()
        } else {
          drawTile(ctx, code, x, y, neighbours(grid, c, r), c, r, frame)
        }
      }
    }
  }
}

export function drawGrid(ctx) {
  ctx.fillStyle = 'rgba(201,164,90,0.10)'
  for (let c = 1; c < COLS; c++) ctx.fillRect(c * TILE, 0, 1, VIEW_H)
  for (let r = 1; r < ROWS; r++) ctx.fillRect(0, r * TILE, VIEW_W, 1)
}
