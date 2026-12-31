// Sally herself: walking, jumping, falling, climbing, and how she is drawn

import { HERO_BOX, PHYSICS, TILE, VIEW_H } from '../config.js'
import { drawAnnwnCauldron, drawBlueTorch, drawHarp, drawIngotBar, drawIronIngot, drawStave } from '../render.js'
import { drawSprite, frameAt } from '../sprites.js'
import {
  ANNWN_CAULDRON,
  DROWNING,
  MERE,
  BARROW,
  WAYLAND,
  LINDEN,
  GALE,
  GODDEU,
  GUST,
  IRON_JUMP,
  PULL,
  SANDALS_JUMP,
  SCENE,
  TORCH,
} from './constants.js'

export const heroMethods = {
  updateHero() {
    const h = this.hero
    const { w, h: hh } = HERO_BOX
    const P = PHYSICS
    const input = (this.pressed('right') ? 1 : 0) - (this.pressed('left') ? 1 : 0)
    const cc = Math.floor(h.x / TILE)
    h.t++
    h.moving = false
    h.input = input
    // with Athena's shield raised, Sally keeps her back turned and watches the reflection
    h.raised = this.has('shield') && this.pressed('shield')

    // ---- swimming in the mere
    if (this.mereOn && this.swimHero(h, input)) return

    // ---- ladders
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
        h.state = 'ground' // step off onto a floor
      } else if (dy) {
        h.moving = true
        h.y += dy * P.climbSpeed
        if (dy > 0) {
          // climbing down onto a deck or platform passing below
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
            h.y = (feetRow + 1) * TILE // reached the top rung
            h.state = 'ground'
          } else {
            h.y = feetRow * TILE // reached the bottom
            if (this.supported(h.x, h.y, w)) h.state = 'ground'
            else this.startFall()
          }
        }
        return
      } else {
        return
      }
    }

    // ---- on the ground
    if (h.state === 'ground') {
      if (this.pressed('jump')) {
        this.startJump(input)
      } else {
        const pull = this.songOn ? this.songDir() : 0
        const gust = pull ? 0 : this.gustAt(h) // Set's sandstorm, under open sky
        if (input) {
          if (!h.raised) h.dir = input
          h.moving = true
          const onSwamp = this.code(cc, h.y / TILE) === 'w'
          let speed = onSwamp ? P.swampSpeed : P.walkSpeed
          // the Sirens' song: easy to walk towards them, hard to walk away
          if (pull) speed += input === pull ? PULL.toward : -PULL.away
          const W = this.gale ? GALE : GUST // the Moyle's gale, or Set's wind
          if (gust) speed += input === gust ? W.with : -W.against
          this.moveX(h, w, hh, input * speed)
        } else if (pull) {
          this.moveX(h, w, hh, pull * PULL.idle) // stand still, and the song carries her to them
        } else if (gust) {
          this.moveX(h, w, hh, gust * (this.gale ? GALE : GUST).idle)
        }
        if (h.mover) {
          if (this.overMover(h.x, h.mover)) return
          h.mover = null
          // stepping off onto a floor at (nearly) the same height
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

    // ---- in the air (jumping or falling)
    h.vy = Math.min(h.vy + P.gravity, P.maxFall)
    // horizontal drift lasts for the arc of the jump, then you drop straight down
    h.airT++
    this.inLightFall?.(h) // a fall of golden light takes her straight down, slowly
    if (h.state === 'jump' && h.airT <= (2 * -(h.jumpV ?? P.jumpVelocity)) / P.gravity) {
      // keep pressing forward against a wall, so a jump that rises past a ledge's top steps onto it
      this.moveX(h, w, hh, h.jumpDir * P.walkSpeed)
    }
    const gustAir = this.gustAt(h)
    if (gustAir) this.moveX(h, w, hh, gustAir * (this.gale ? GALE : GUST).air)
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
          // a woven band catches her and throws her back up, however far she fell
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
  },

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
    h.jumpV =
      velocity ??
      PHYSICS.jumpVelocity *
        (this.has('sandals') ? SANDALS_JUMP : 1) *
        (this.ironCarry ? IRON_JUMP : 1) *
        (this.cauldronCarry ? ANNWN_CAULDRON.jump : 1) // iron is heavy, and so is the cauldron
    h.vy = h.jumpV
    h.jumpDir = dir
    if (dir && !h.raised) h.dir = dir
    h.peakY = h.y
    h.airT = 0
  },

  startFall() {
    const h = this.hero
    h.state = 'fall'
    h.mover = null
    h.vy = 0
    h.jumpDir = 0
    h.peakY = h.y
    h.airT = 0
  },

  crumbleUnder(h) {
    const r = h.y / TILE
    const [c0, c1] = this.span(h.x, HERO_BOX.w)
    for (let c = c0; c <= c1; c++) {
      if (this.behaviour(c, r) === 'crumble') {
        const key = `${c},${r}`
        this.crumble.set(key, (this.crumble.get(key) ?? 0) + 1 / PHYSICS.crumbleTime)
      }
    }
  },

  drawHero(ctx) {
    const h = this.hero
    const sheet = this.sprites.sally
    // in the drowning Sally stays on the wall to watch the people go, and leaves as the storm comes
    const kind = this.scene?.kind
    const gone =
      kind === 'drowning'
        ? DROWNING.gone
        : kind === 'goddeu'
          ? GODDEU.gone
          : kind === 'mere'
            ? MERE.gone
            : kind === 'barrow'
              ? BARROW.gone
              : kind === 'wayland'
                ? WAYLAND.gone
                : kind === 'linden'
                  ? LINDEN.gone
                  : SCENE.gone
    if (this.status === 'cutscene' && this.scene.t >= gone - 30) {
      ctx.globalAlpha = Math.max(0, 1 - (this.scene.t - (gone - 30)) / 30)
    }
    if (this.status === 'cutscene' && this.scene.t >= gone) {
      ctx.globalAlpha = 1
      return
    }
    if (this.status === 'stone') {
      // turned to stone: grey and still, then crumbling to dust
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
    } // stride tied to distance, no foot-sliding
    drawSprite(ctx, sheet, anim, fr, h.x, h.y, h.dir < 0)
    ctx.globalAlpha = 1
    if (this.has('shield') && h.state !== 'climb') this.drawShieldOn(ctx, h.x, h.y, h.dir, h.raised, this.frame)
    if (this.harp?.got && h.state !== 'climb' && this.status !== 'cutscene') {
      // Uaithne slung at her back, its strings shivering while she plays
      drawHarp(ctx, h.x - h.dir * 4, h.y - 9, this.frame, 0.7, this.strumT > 0 || this.harpCool > 10 ? 1 : 0)
    }
    if (this.staveCarry && this.status === 'playing') drawStave(ctx, h.x - h.dir * 4, h.y - 8, this.frame, true)
    if (this.ironCarry && this.status === 'playing') drawIronIngot(ctx, h.x + h.dir * 5, h.y - 12, this.frame, true)
    if (this.cauldronCarry && this.status === 'playing')
      drawAnnwnCauldron(ctx, h.x + h.dir * 6, h.y - 6, this.frame, 1, 0.55)
    if (this.blueTorch > 0 && this.status === 'playing')
      drawBlueTorch(ctx, h.x - h.dir * 6, h.y - 22, Math.min(1, this.blueTorch / TORCH.warn), this.frame)
    this.drawBarrowCarry(ctx)
    if (this.carrying !== null && this.status === 'playing') drawIngotBar(ctx, this.carrying, h.x + h.dir * 5, h.y - 14)
  },

  /** The bronze shield: on the arm, or raised before the face with Medusa caught in it. */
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
  },
}
