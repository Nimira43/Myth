// The cutscenes: timing, and the Perseus ending

import { chime, lyrePhrase, pluck, sirenPhrase, snapThread, strike, waves } from '../audio.js'
import { TILE, VIEW_H, VIEW_W } from '../config.js'
import { drawGift, drawShip } from '../render.js'
import { ARA, GIFTS, HES, ODY, SCENE, WGH } from './constants.js'

export const scenesMethods = {
  updateScene() {
    const sc = this.scene
    sc.t++
    if (sc.kind === 'roar') {
      this.updateRoarScene(sc)
      return
    }
    if (sc.kind === 'plenty') {
      this.updatePlentyScene(sc)
      return
    }
    if (sc.kind === 'wings') {
      this.updateWingsScene(sc)
      return
    }
    if (sc.kind === 'naming') {
      this.updateNamingScene(sc)
      return
    }
    if (sc.kind === 'leap') {
      this.updateLeapScene(sc)
      return
    }
    if (sc.kind === 'mere') {
      this.updateMereScene(sc)
      return
    }
    if (sc.kind === 'barrow') {
      this.updateBarrowScene(sc)
      return
    }
    if (sc.kind === 'wayland') {
      this.updateWaylandScene(sc)
      return
    }
    if (sc.kind === 'linden') {
      this.updateLindenScene(sc)
      return
    }
    if (sc.kind === 'spoils') {
      this.updateSpoilsScene(sc)
      return
    }
    if (sc.kind === 'goddeu') {
      this.updateGoddeuScene(sc)
      return
    }
    if (sc.kind === 'drowning') {
      this.updateDrowningScene(sc)
      return
    }
    if (sc.kind === 'knowledge') {
      this.updateKnowledgeScene(sc)
      return
    }
    if (sc.kind === 'ascent') {
      this.updateAscentScene(sc)
      return
    }
    if (sc.kind === 'lament') {
      this.updateLamentScene(sc)
      return
    }
    if (sc.kind === 'ra') {
      this.updateRaScene(sc)
      return
    }
    if (sc.kind === 'weighing') {
      // the beam settles level, whatever it was doing
      if (this.scale) {
        const k = Math.min(1, Math.max(0, (sc.t - WGH.lit) / (WGH.level - WGH.lit)))
        this.scale.tilt = sc.tilt0 * (1 - k * k * (3 - 2 * k))
        this.placeScale()
      }
      if (sc.t === WGH.thoth) chime(0)
      if (sc.t === WGH.doors) lyrePhrase(0.14)
      if (sc.t >= WGH.text + 300) this.status = 'won'
      return
    }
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
  },

  /** Sally lays the gifts down; darkness; Perseus comes ashore and takes them up. */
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
    if (this.scene.kind === 'weighing') {
      this.drawWeighingScene(ctx)
      return
    }
    if (this.scene.kind === 'ra') {
      this.drawRaScene(ctx)
      return
    }
    if (this.scene.kind === 'lament') {
      this.drawLamentScene(ctx)
      return
    }
    if (this.scene.kind === 'ascent') {
      this.drawAscentScene(ctx)
      return
    }
    if (this.scene.kind === 'roar') {
      this.drawRoarScene(ctx)
      return
    }
    if (this.scene.kind === 'plenty') {
      this.drawPlentyScene(ctx)
      return
    }
    if (this.scene.kind === 'wings') {
      this.drawWingsScene(ctx)
      return
    }
    if (this.scene.kind === 'naming') {
      this.drawNamingScene(ctx)
      return
    }
    if (this.scene.kind === 'leap') {
      this.drawLeapScene(ctx)
      return
    }
    if (this.scene.kind === 'mere') {
      this.drawMereScene(ctx)
      return
    }
    if (this.scene.kind === 'barrow') {
      this.drawBarrowScene(ctx)
      return
    }
    if (this.scene.kind === 'wayland') {
      this.drawWaylandScene(ctx)
      return
    }
    if (this.scene.kind === 'linden') {
      this.drawLindenScene(ctx)
      return
    }
    if (this.scene.kind === 'spoils') {
      this.drawSpoilsScene(ctx)
      return
    }
    if (this.scene.kind === 'goddeu') {
      this.drawGoddeuScene(ctx)
      return
    }
    if (this.scene.kind === 'drowning') {
      this.drawDrowningScene(ctx)
      return
    }
    if (this.scene.kind === 'knowledge') {
      this.drawKnowledgeScene(ctx)
      return
    }
    const t = this.scene.t,
      f = this.frame,
      S = SCENE
    const ex = this.exit.c * TILE,
      ground = (this.exit.r + 1) * TILE
    const stoneX = ex + 16
    const waterY = ground + 16
    // gifts on the stone until Perseus takes each one
    const onStone = GIFTS.filter((g, i) => t < [S.sandals, S.helm, S.shield][i])
    if (t >= S.light) {
      // the shore again, without Sally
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
        } // walking backwards towards the temple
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
    // darkness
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
  },
}
