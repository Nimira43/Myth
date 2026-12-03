import { COLS, HERO_BOX, ROWS, TILE } from '../config.js'
import { EMPTY, TILE_BY_CODE } from '../tiles.js'
import { FERRY_W, GEAR, LIFT } from './constants.js'

export const worldMethods = {
  code(c, r) {
    r = Math.floor(r)
    if (r < 0 || r >= ROWS) return EMPTY
    if (c < 0 || c >= COLS) return '#'
    const ch = this.tiles[r][c]
    if (TILE_BY_CODE[ch]?.behaviour === 'crumble' && (this.crumble.get(`${c},${r}`) ?? 0) >= 1) return EMPTY
    if (ch === 'W' && this.bandAt?.get(`${c},${r}`)?.snapT > 0) return EMPTY
    if ((ch === 'U' || ch === 'V') && !(this.starLit?.[ch === 'V' ? 1 : 0] > 0)) return EMPTY
    return ch
  },

  behaviour(c, r) {
    return TILE_BY_CODE[this.code(c, r)]?.behaviour ?? null
  },

  isSolid(c, r) {
    return this.behaviour(c, r) === 'solid'
  },

  isStandable(c, r) {
    const b = this.behaviour(c, r)
    if (b === 'solid' || b === 'platform' || b === 'crumble' || b === 'slow') return true
    if (b === 'ladder') return this.behaviour(c, r - 1) !== 'ladder' // top rung
    if (b === 'tree') return this.code(c, r - 1) !== 'T' // canopy
    return false
  },

  span(x, w) {
    return [Math.floor((x - w / 2) / TILE), Math.floor((x + w / 2 - 1) / TILE)]
  },

  rowRange(c, r) {
    const solid = (cc) => cc < 0 || cc >= COLS || TILE_BY_CODE[this.tiles[r][cc]]?.behaviour === 'solid'
    let a = c,
      b = c
    while (!solid(a - 1)) a--
    while (!solid(b + 1)) b++
    return [a * TILE + 5, (b + 1) * TILE - 5]
  },

  ferryAt(x, y, w) {
    for (const f of this.ferries) {
      if (y === f.deckY && x + w / 2 > f.x + 2 && x - w / 2 < f.x + FERRY_W - 2) return f
    }
    return null
  },

  walkRange(c, r) {
    const ok = (cc) => cc >= 0 && cc < COLS && this.isStandable(cc, r) && !this.isSolid(cc, r - 1)
    let a = c,
      b = c
    while (ok(a - 1)) a--
    while (ok(b + 1)) b++
    return [a * TILE + 8, (b + 1) * TILE - 8]
  },

  overMover(x, m) {
    return x + HERO_BOX.w / 2 > m.x + 1 && x - HERO_BOX.w / 2 < m.x + m.w - 1
  },

  moverAt(x, y, tol = 1.5) {
    return this.movers.find((m) => Math.abs(m.y - y) <= tol && this.overMover(x, m)) ?? null
  },

  supported(x, y, w) {
    if (y % TILE !== 0) return false
    if (this.ferryAt(x, y, w)) return true
    const r = y / TILE
    const [c0, c1] = this.span(x, w)
    for (let c = c0; c <= c1; c++) if (this.isStandable(c, r)) return true
    return false
  },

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
  },

  updateMovers() {
    this.updateScale()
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
  },
}
