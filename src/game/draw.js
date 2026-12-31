// Drawing a frame: the world in layers, the title card and the HUD

import { HUD_H, ROWS, TILE, VIEW_H, VIEW_W } from '../config.js'
import {
  ATLAS,
  GEYSER,
  METALS,
  SEA,
  drawAaruDoors,
  drawBroth,
  drawGoldNut,
  drawHazel,
  drawPoolLight,
  drawSteamHead,
  drawWell,
  drawSluiceWheel,
  drawMark,
  drawLivingBranch,
  drawAnnwnHound,
  drawThornCreeper,
  drawAlderSprig,
  drawGoddeuMotes,
  drawFrostTree,
  drawGiantSword,
  drawGrendelDead,
  drawHallFire,
  drawMereFire,
  drawMereWife,
  drawNicor,
  drawMereWaterOver,
  drawAirPocket,
  drawBubbles,
  drawBlueBrazier,
  drawWarden,
  drawWardenBeam,
  drawWardenAim,
  drawSpiritBridgeTile,
  drawSpiritBridgeHint,
  drawBronzeLever,
  drawGwaelodRain,
  drawLeapBridge,
  drawLeapsMist,
  drawPhantom,
  drawStave,
  drawBellows,
  drawCrucible,
  drawIronGateTile,
  drawIronIngot,
  drawSlag,
  drawSwingAnvil,
  drawCrackedIceTile,
  drawFeather,
  drawFloe,
  drawIcicle,
  drawIcicleShards,
  drawMoyleSea,
  drawMoyleSnow,
  drawSeal,
  drawHarpOnWall,
  drawLightFall,
  drawSealTile,
  drawSentinel,
  drawStrainStone,
  drawStrainTile,
  drawAkhTile,
  drawBankRun,
  drawBeamStone,
  drawMoonbeamTile,
  drawPlate,
  drawSpear,
  drawSword,
  drawWraith,
  drawCobra,
  drawOilJar,
  drawOilJarAt,
  drawSandStair,
  drawSarcophagus,
  drawGust,
  drawObelisk,
  drawPortcullisRun,
  drawReliquary,
  drawSetBeast,
  drawAmmit,
  drawApophis,
  drawBarque,
  drawBrazier,
  drawKnife,
  drawKnifeAt,
  drawLightEdge,
  drawLightStream,
  drawStrikeMark,
  drawAnubis,
  drawApple,
  drawAppleAt,
  drawBackdrop,
  drawBandRun,
  drawBoulder,
  drawBramble,
  drawBreath,
  drawCerberus,
  drawDarkness,
  drawDial,
  drawExit,
  drawFerry,
  drawForge,
  drawFruit,
  drawGaze,
  drawGear,
  drawGeyser,
  drawGift,
  drawGong,
  drawIngot,
  drawInkBeam,
  drawLabrys,
  drawLadon,
  drawLift,
  drawLoom,
  drawLoomWindowFlash,
  drawMedusa,
  drawOar,
  drawOarCarried,
  drawOarOnDeck,
  drawObol,
  drawPedestal,
  drawRelic,
  drawRope,
  drawRopeCoil,
  drawScale,
  drawScarab,
  drawScarabAt,
  drawScribe,
  drawScyllaCave,
  drawScyllaHead,
  drawSea,
  drawSeed,
  drawShipDeck,
  drawShuttle,
  drawSiren,
  drawSpider,
  drawSpool,
  drawSpoolAt,
  drawStarlightRun,
  drawStatue,
  drawTantalus,
  drawThrones,
  drawTiles,
  drawTorch,
  drawTreeCrown,
  drawWax,
  drawWeatherBack,
  drawWeatherFront,
  drawWheel,
  seaPhase,
} from '../render.js'
import { drawSprite, frameAt } from '../sprites.js'
import {
  ARA,
  BEAM,
  LIGHT_RA,
  ROAR,
  STRAINS,
  ICE,
  HEAT,
  PHANTOM,
  BOULDER,
  BREATH_LEN,
  GIFTS,
  HES,
  LIGHT,
  MAIDEN,
  MEDUSA,
  ODY,
  RA,
  WGH,
  MARK,
  THORN,
  GODDEU,
  WARDEN,
  BREATH,
} from './constants.js'
import { wrap, banner } from './ui.js'

export const drawMethods = {
  // ------------------------------------------------------------ draw
  draw(ctx) {
    const f = this.frame
    const at = this.tick % ATLAS.every
    const atlasShake = this.setting === 'garden' && at >= ATLAS.every - ATLAS.shake && this.status === 'playing'
    // the Lia Fáil's roar shakes the whole hill
    const rt = this.scene?.kind === 'roar' ? this.scene.t - ROAR.roar : -1
    const roarShake = rt >= 0 && rt < 120
    const barrowShake = this.barrowOn ? this.barrowShake() : 0
    const shaking = atlasShake || roarShake || barrowShake > 0
    if (shaking) {
      const k = atlasShake
        ? Math.sin(((at - (ATLAS.every - ATLAS.shake)) / ATLAS.shake) * Math.PI)
        : barrowShake > 0
          ? barrowShake
          : 2.2 * (1 - rt / 120)
      ctx.save()
      ctx.translate(Math.round((Math.random() - 0.5) * 3 * k), Math.round((Math.random() - 0.5) * 3 * k))
    }
    drawBackdrop(ctx, this.zone, this.setting)
    if (this.scene && this.scene.kind === 'weighing' && this.scene.t >= WGH.doors)
      drawAaruDoors(ctx, Math.min(1, (this.scene.t - WGH.doors) / 90), f)
    drawWeatherBack(ctx, this.weather)
    for (const lf of this.lightfalls) drawLightFall(ctx, lf, f)
    if (this.setting === 'loom') drawLoomWindowFlash(ctx, this.weather.flash)
    if (this.ladon)
      drawTreeCrown(ctx, this.ladon.x, this.ladon.w, this.ladon.yTop, this.ladon.yBase, (ROWS - 2) * TILE, f)
    drawTiles(ctx, { tiles: this.tilesNoBands }, f, this.crumble)
    for (const b of this.bands) drawBandRun(ctx, b.c0, b.c1, b.r, b.hits, b.snapT, f)
    for (const sr of this.starRuns) drawStarlightRun(ctx, sr.c0, sr.c1, sr.r, sr.group, this.starLit[sr.group], f)
    if (this.thrones) drawThrones(ctx, this.thrones.c, this.thrones.r, f, this.offered)
    if (this.exit) drawExit(ctx, this.exit.c, this.exit.r, this.zone, this.exitOpen, f, this.exit.style)
    for (const t of this.torches) drawTorch(ctx, t.c, t.r, f)
    const raScene = this.scene && this.scene.kind === 'ra'
    const raS = this.raSceneState()
    const drawRaBarque = () => {
      if (this.barque) {
        const d = this.barque.deck
        drawBarque(ctx, d.x + raS.sail, d.y - raS.rise * 0.6, d.w, f, {
          isisCast: raS.cast,
          oarDip: raS.sail > 0 ? Math.sin(f / 12) * 2 : 0,
        })
      }
      if (this.brazier)
        drawBrazier(
          ctx,
          this.brazier.x + raS.sail,
          this.brazier.base - raS.rise * 0.6,
          this.brazier.fuel,
          f,
          this.brazier.kindleT / 24,
        )
    }
    if (!raS.sail) drawRaBarque()
    if (this.apophis) {
      const A = this.apophis
      drawApophis(ctx, A.G, A.humps, A.head, f, {
        bound: raScene ? Math.min(1, Math.max(0, (this.scene.t - RA.bind) / 40)) : 0,
      })
    }
    if (raS.sail) drawRaBarque() // sailing on, over the bound serpent
    if (raS.rise > 0) {
      // the river given back: dark water rising over the sandbank
      const wy = 272 - raS.rise
      ctx.fillStyle = 'rgba(20,40,70,0.9)'
      ctx.fillRect(0, wy, VIEW_W, VIEW_H - wy)
      ctx.fillStyle = 'rgba(120,160,210,0.5)'
      for (let x = 0; x < VIEW_W; x += 8) ctx.fillRect(x + ((f >> 2) % 8), wy + (x % 3), 4, 1)
    }
    for (const kn of this.knives) if (!kn.got) drawKnife(ctx, kn.c, kn.r, f)
    for (const run of this.gateRuns) drawPortcullisRun(ctx, run, run.code === 'F' ? this.gateK : 1 - this.gateK, f)
    for (const ob of this.obelisks) drawObelisk(ctx, ob.x, ob.base, f, ob.flare)
    for (const rq of this.reliquaries) drawReliquary(ctx, rq.c, rq.r, rq.taken, f)
    this.drawBierNow(ctx)
    for (const sb of this.setBeasts) drawSetBeast(ctx, sb.x, sb.y, sb.dir, sb.t)
    for (const st of this.stairs) drawSandStair(ctx, st, st.fill, f, { pouring: st.pouring, draining: st.draining })
    if (this.sarcophagus) {
      const S = this.sarcophagus
      const t = this.scene?.kind === 'ascent' ? this.scene.t : -1
      drawSarcophagus(ctx, S.x, S.base, S.laid, this.oils.length, f, t > 0 ? Math.min(1, t / 200) : 0)
    }
    for (const o of this.oils) if (!o.got) drawOilJar(ctx, o.c, o.r, f)
    for (const cb of this.cobras) drawCobra(ctx, cb.x, cb.y, cb.k, cb.dir, f, cb.lunge)
    for (const run of this.bankRuns) drawBankRun(ctx, run, f)
    for (const run of this.beamRuns) {
      const t = this.beamT[run.group - 1]
      const state = t <= 0 ? 'dark' : t < BEAM.warn ? 'warn' : 'lit'
      for (let c = run.c0; c <= run.c1; c++) drawMoonbeamTile(ctx, c, run.r, run.group, state, f)
      const glow = t > 0 ? (t < BEAM.warn ? 0.5 + 0.5 * Math.sin(f / 3) : 1) : 0
      drawBeamStone(ctx, run.c0 * TILE - 4, this.beamStoneBase(run.c0 - 1, run.r), run.group, glow, f)
      drawBeamStone(ctx, (run.c1 + 1) * TILE + 4, this.beamStoneBase(run.c1 + 1, run.r), run.group, glow, f)
    }
    for (const p of this.plates) drawPlate(ctx, p.c, p.r, p.group, this.beamT[p.group - 1] > 0, f)
    for (const tr of this.treasures) {
      if (tr.got) continue
      if (tr.kind === 'spear') drawSpear(ctx, tr.c * TILE + 8, (tr.r + 1) * TILE - 6, f)
      else drawSword(ctx, tr.c * TILE + 8, (tr.r + 1) * TILE - 8, f)
    }
    this.drawLiaFailNow(ctx)
    // the wraiths melt away when the stone roars
    const wraithFade = rt >= 0 ? Math.max(0, 1 - rt / 50) : 1
    if (wraithFade > 0) {
      ctx.save()
      ctx.globalAlpha *= wraithFade
      for (const w of this.wraiths) drawWraith(ctx, w.x, w.y - (1 - wraithFade) * 20, f)
      ctx.restore()
    }
    this.drawBarrowBack(ctx, f)
    this.drawWaylandBack(ctx, f)
    this.drawLindenBack(ctx, f)
    // the Haunted Mere
    if (this.mereOn) {
      for (const t of this.frostTrees) drawFrostTree(ctx, t.x, t.base, t.dir, f)
      for (const hf of this.hallFires) drawHallFire(ctx, hf.x, hf.base, f)
      if (this.grendel) drawGrendelDead(ctx, this.grendel.x, this.grendel.feet)
      const sc = this.scene?.kind === 'mere'
      if (this.giantSword && !this.giantSword.taken) drawGiantSword(ctx, this.giantSword.x, this.giantSword.y, f)
      for (const n of this.nicors) drawNicor(ctx, n.x, n.r * TILE + 8, n.dir, f)
      const m = this.mereWife
      if (m && !sc) drawMereWife(ctx, m.x, m.feet, m.dir, f, m.wind, m.swing, !m.wind && !m.swing)
    }
    // the Spoils of Annwn
    if (this.annwnOn) {
      for (const s of this.spiritCells) {
        if (s.k > 0.02) drawSpiritBridgeTile(ctx, s.c, s.r, s.k, f)
        else drawSpiritBridgeHint(ctx, s.c, s.r, f)
      }
      this.drawAnnwnBack(ctx)
      for (const b of this.blueBraziers) drawBlueBrazier(ctx, b.x, b.base, b.lit, f)
      for (const s of this.wardens) {
        drawWarden(ctx, s.x, s.base, s.dir, s.charge ? s.k : s.firing ? 1 : 0, f)
        if (s.firing && this.status !== 'won') drawWardenBeam(ctx, s.x + s.dir * 6, s.x1, s.base - WARDEN.eye, f)
        else if (s.charge && this.status === 'playing')
          drawWardenAim(ctx, s.x + s.dir * 6, s.x1, s.base - WARDEN.eye, s.k, f)
      }
    }
    // the Battle of the Trees
    if (this.goddeu) {
      this.drawGoddeuBack(ctx)
      for (const m of this.marks) {
        const k = m.lit <= 0 ? 0 : m.lit < MARK.warn && Math.floor(f / 6) % 2 ? 0.3 : 1
        drawMark(ctx, m.x, m.y, m.colour, k, f)
      }
      for (const b of this.branches) {
        const lit = this.marks.some((m) => m.colour === b.colour && m.lit > 0) ? 1 : 0
        drawLivingBranch(ctx, b.x0, b.y, b.dir, b.len, b.full, b.colour, f, lit)
      }
      for (const s of this.sprigs) if (!s.got) drawAlderSprig(ctx, s.x, s.y, f)
      // as the trees rise, Arawn's creatures fade from the wood
      const st = this.scene?.kind === 'goddeu' ? this.scene.t - GODDEU.wake : -1
      ctx.globalAlpha = st < 0 ? 1 : Math.max(0, 1 - st / 60)
      for (const t of this.thorns) drawThornCreeper(ctx, t.x, (t.row + 1) * TILE - THORN.r, THORN.r, t.angle, f)
      for (const d of this.annwn) drawAnnwnHound(ctx, d.x, d.y, d.dir, f, !!d.leap, d.wait > 0)
      ctx.globalAlpha = 1
    }
    // Cantre'r Gwaelod
    if (this.flood) {
      this.drawGwaelodBack(ctx)
      for (const w of this.sluices) drawSluiceWheel(ctx, w.x, w.y, w.turn, w.shut, f)
      for (const lv of this.levers) drawBronzeLever(ctx, lv.x, lv.base, lv.pulled, f)
    }
    // the Well of Segais
    if (this.segais) {
      if (this.well) drawWell(ctx, this.well, f)
      if (this.salmon) drawPoolLight(ctx, this.salmon.y0 - 4, 64, 448, f, 0.3)
      for (const t of this.hazels) drawHazel(ctx, t.x, t.base, t.dir, f)
      for (const n of this.goldNuts) if (!n.got) drawGoldNut(ctx, n.x, n.y, f)
      this.drawSegaisActors(ctx)
      for (const hd of this.heads) drawSteamHead(ctx, hd.x, hd.y, hd.warn, hd.jet, hd.len, f)
    }
    // the Bridge of the Leaps
    if (this.leapsOn) {
      for (const b of this.bridges) drawLeapBridge(ctx, b, f)
      for (const s of this.staves) if (!s.got) drawStave(ctx, s.x, s.y, f)
      this.drawLeapsActors(ctx)
      for (const p of this.phantoms) drawPhantom(ctx, p.x, p.y, p.dir, p.k, p.thrust, PHANTOM.reach, f)
    }
    // the Forge of Culann
    if (this.culann) {
      for (const gt of this.gates)
        drawIronGateTile(
          ctx,
          gt.c,
          gt.r,
          gt.group,
          gt.open,
          Math.min(1, this.heat[gt.group] / 60),
          this.heat[gt.group] > 0 && this.heat[gt.group] < HEAT.warn,
          f,
        )
      for (const sw of this.swings) drawSwingAnvil(ctx, sw.pvx, sw.pvy, sw.ax, sw.ay, f)
      for (const b of this.bellows) drawBellows(ctx, b.x, b.base, b.group, b.squash, this.heat[b.group], f)
      for (const ig of this.irons) if (!ig.got) drawIronIngot(ctx, ig.x, ig.y, f)
      for (const cr of this.crucibles) {
        drawCrucible(ctx, cr.x, cr.y, cr.tip, f)
        if (cr.slag) drawSlag(ctx, cr.slag.x, cr.slag.y, cr.slag.splash)
      }
      this.drawCulannActors(ctx)
    }
    // the Sea of Moyle
    if (this.gale) {
      for (const run of this.iceRuns)
        for (let c = run.c0; c <= run.c1; c++) {
          const k = run.state === 'shatter' ? run.t / ICE.shatter : run.state === 'refreeze' ? run.t / ICE.grow : 1
          drawCrackedIceTile(ctx, c, run.r, run.state, k, f)
        }
      for (const ic of this.icicles) {
        if (ic.state === 'burst') drawIcicleShards(ctx, ic.x, ic.by, ic.t)
        else drawIcicle(ctx, ic.x, ic.y, ic.k, ic.state === 'shake', f)
      }
      if (this.seaTop !== null) drawMoyleSea(ctx, this.seaTop, f, this.galeK, this.galeDir)
      for (const fl of this.floes) drawFloe(ctx, fl, f)
      if (this.carraig) {
        drawSeal(ctx, this.carraig.x + 26, this.carraig.base, -1, f, 0)
        drawSeal(ctx, this.carraig.x - 42, this.carraig.base + 32, 1, f, 2)
      }
      for (const fe of this.feathers) if (!fe.got) drawFeather(ctx, fe.x, fe.y, f, this.galeK, this.galeDir)
      this.drawSwans(ctx)
    }
    // the Great Hall of the Dagda
    for (const sc of this.strainCells)
      drawStrainTile(ctx, sc.c, sc.r, sc.kind, this.blockK[sc.kind], this.strainNext === sc.kind, f)
    for (const sc of this.sealCells) drawSealTile(ctx, sc.c, sc.r, this.sealK, f)
    for (const g of this.grates) drawBroth(ctx, this.scene?.kind === 'plenty' ? { ...g, height: 0, warn: 0 } : g, f)
    for (const s of this.stones) {
      const listening = this.strain === s.strain && !s.awake ? 1 : 0
      drawStrainStone(ctx, s.x, s.base, s.strain, s.awake ? 0.3 + 0.7 * s.wakeK : 0, f, listening)
    }
    if (this.harp && !this.harp.got) drawHarpOnWall(ctx, this.harp.x, this.harp.y, f)
    this.drawCauldronNow(ctx)
    const plenty = this.scene?.kind === 'plenty'
    for (const s of this.sentinels) {
      const mode = plenty ? 'sleep' : this.strain < 0 ? 'none' : STRAINS[this.strain]
      drawSentinel(ctx, s.x, s.y, s.dir, mode, s.gait, plenty ? 1 : s.sleepK, f)
    }
    const odyScene = this.scene && this.scene.kind === 'odysseus'
    const araScene = this.scene && this.scene.kind === 'arachne'
    const hesScene = this.scene && this.scene.kind === 'hesperides'
    const wghScene = this.scene && this.scene.kind === 'weighing'
    if (this.scale) {
      drawScale(ctx, this.scale.G, this.scale.tilt, f, this.scarabLaid, (ROWS - 2) * TILE)
      drawAnubis(ctx, this.scale.G.px - 16, (ROWS - 2) * TILE, f)
    }
    for (const sb of this.scarabs) if (!sb.got) drawScarab(ctx, sb.c, sb.r, f)
    for (const sc of this.scribes) {
      drawScribe(ctx, sc.x, sc.base, sc.dir, wghScene ? 'idle' : sc.state, f)
      if (sc.state === 'fire' && !wghScene) drawInkBeam(ctx, sc.x0, sc.x1, sc.y, f)
    }
    if (this.ammit) {
      const fade = wghScene ? Math.max(0, 1 - Math.max(0, this.scene.t - WGH.slink) / 60) : 1
      if (fade > 0) {
        ctx.save()
        ctx.globalAlpha = fade
        drawAmmit(
          ctx,
          this.ammit.x + (wghScene ? -Math.max(0, this.scene.t - WGH.slink) * 0.6 : 0),
          this.ammit.y,
          wghScene && this.scene.t > WGH.slink ? -1 : this.ammit.dir,
          this.ammit.lunge,
          f,
        )
        ctx.restore()
      }
    }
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
    if (this.treasuresCarried.length && this.status === 'playing') {
      for (const tr of this.treasuresCarried) {
        if (tr.kind === 'spear')
          drawSpear(ctx, this.hero.x - this.hero.dir * 6, this.hero.y - 12, f, this.hero.dir * -0.5)
        else drawSword(ctx, this.hero.x + this.hero.dir * 2, this.hero.y - 12, f, this.hero.dir * 0.6)
      }
    }
    if (this.oilsCarried && this.status === 'playing') {
      for (let k = 0; k < Math.min(this.oilsCarried, 7); k++)
        drawOilJarAt(ctx, this.hero.x - this.hero.dir * 4 + (k % 3) * 3 - 3, this.hero.y - 12 - (k >> 1) * 3)
    }
    if (this.piecesCarried && this.status === 'playing') {
      // the pieces, wrapped in linen, carried in her arms
      for (let k = 0; k < Math.min(this.piecesCarried, 6); k++) {
        ctx.fillStyle = k % 2 ? '#d8ccb0' : '#e8e0cc'
        ctx.fillRect(Math.round(this.hero.x) - 4 + (k % 3) * 3, Math.round(this.hero.y) - 16 - (k >> 1) * 3, 4, 3)
      }
    }
    if (this.knifeCarried && this.status === 'playing') {
      for (let k = 0; k < Math.min(this.knifeCarried, 6); k++)
        drawKnifeAt(
          ctx,
          this.hero.x - this.hero.dir * (5 + (k % 3) * 2),
          this.hero.y - 10 - (k >> 1) * 2,
          this.hero.dir * (0.5 + k * 0.12),
        )
    }
    if (this.scarabCarried && this.status === 'playing') {
      for (let k = 0; k < this.scarabCarried; k++)
        drawScarabAt(ctx, this.hero.x - this.hero.dir * 5 + k * 4 - 4, this.hero.y - 13 - (k % 2) * 3)
    }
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
      // the song, drawn as threads of light pulling Sally towards the nearest Siren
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
    if (this.setting === 'duat') this.drawDuatLight(ctx)
    if (this.gusty && this.gustK > 0.02) drawGust(ctx, this.gustDir, this.gustK, f, this.skyLine())
    if (this.gale) drawMoyleSnow(ctx, f, this.galeK, this.galeDir)
    if (this.leapsOn) drawLeapsMist(ctx, f)
    if (this.goddeu) drawGoddeuMotes(ctx, f)
    if (this.mereOn) {
      for (const fl of this.mereFires) drawMereFire(ctx, fl.x, fl.r * TILE + 2, f)
      drawMereWaterOver(ctx, this.waterCells, f)
      drawAirPocket(ctx, this.airPockets, f)
      const h = this.hero
      if (this.status === 'playing' && this.isWater(h.x, h.y - 26)) drawBubbles(ctx, h.x + h.dir * 3, h.y - 26, f, 1)
    }
    this.drawBarrowFront(ctx, f)
    this.drawWaylandFront(ctx, f)
    this.drawLindenFront(ctx, f)
    if (this.annwnOn) {
      // Caer Siddi is dark but for its lights; once the cauldron is taken, darker still
      const h = this.hero
      const lights = [{ x: h.x, y: h.y - 14, r: 40 }]
      for (const b of this.blueBraziers) if (b.lit) lights.push({ x: b.x, y: b.base - 14, r: 86 })
      if (this.blueTorch > 0) lights.push({ x: h.x, y: h.y - 16, r: 96 })
      if (this.cauldronCarry) lights.push({ x: h.x, y: h.y - 12, r: 92 })
      const C = this.annwnCauldron
      if (C && !C.taken) lights.push({ x: C.x, y: C.base - 10, r: 70 })
      if (this.gweir) lights.push({ x: this.gweir.x, y: this.gweir.base - 10, r: 30 })
      if (this.prydwen && this.cauldronCarry) lights.push({ x: this.prydwen.x, y: this.prydwen.base - 20, r: 44 })
      for (const s of this.wardens) if (s.charge || s.firing) lights.push({ x: s.x, y: s.base - WARDEN.eye, r: 30 })
      drawDarkness(ctx, lights, this.cauldronCarry || this.scene?.kind === 'spoils' ? 0.86 : 0.7)
      for (const s of this.wardens)
        if (s.firing && this.status !== 'won') drawWardenBeam(ctx, s.x + s.dir * 6, s.x1, s.base - WARDEN.eye, f)
        else if (s.charge && this.status === 'playing')
          drawWardenAim(ctx, s.x + s.dir * 6, s.x1, s.base - WARDEN.eye, s.k, f)
      for (const c of this.spiritCells) {
        if (c.k > 0.02) drawSpiritBridgeTile(ctx, c.c, c.r, c.k * 0.6, f)
        else drawSpiritBridgeHint(ctx, c.c, c.r, f) // a faint shimmer, even in the dark, so the way can be found
      }
    }
    if (this.flood) {
      this.drawGwaelodFront(ctx)
      drawGwaelodRain(ctx, f)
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
      // after an ending the last words stay readable: the banner sits low and nothing is darkened
      if (!this.scene) {
        ctx.fillStyle = 'rgba(0,0,0,0.45)'
        ctx.fillRect(0, 0, VIEW_W, VIEW_H)
      }
      banner(
        ctx,
        'The tale is remembered',
        this.zone.accent,
        'ENTER TO PLAY AGAIN  ·  ESC FOR THE EDITOR',
        this.scene ? VIEW_H - 60 : undefined,
      )
    }
  },

  /** Where the open sky ends: the usual height of the first solid tile from the top, column by column. */
  skyLine() {
    if (this._skyLine !== undefined && this._skyLineFor === this.tiles) return this._skyLine
    const rows = []
    for (let c = 0; c < (this.tiles[0] || '').length; c++) {
      let r = 0
      while (r < this.tiles.length && !this.isSolid(c, r)) r++
      rows.push(r)
    }
    rows.sort((a, b) => a - b)
    this._skyLine = (rows[rows.length >> 1] || 0) * TILE
    this._skyLineFor = this.tiles
    return this._skyLine
  },

  /** The Duat is dark but for Ra's brazier, Sally's own small light, the glint of the knives and the serpent's eye. */
  drawDuatLight(ctx) {
    const f = this.frame,
      B = this.brazier,
      A = this.apophis
    const raS = this.raSceneState()
    const lights = []
    if (B) lights.push({ x: B.lx + raS.sail, y: B.ly - raS.rise * 0.6, r: this.lightR, warm: true })
    if (this.status !== 'cutscene') lights.push({ x: this.hero.x, y: this.hero.y - 16, r: LIGHT.sally })
    for (const kn of this.knives) if (!kn.got) lights.push({ x: kn.c * TILE + 8, y: kn.r * TILE + 10, r: 20 })
    if (A) lights.push({ x: A.head.x, y: A.head.y + 4, r: 30 + A.head.eye * 26 })
    if (this.scene?.kind === 'ra' && this.scene.t > RA.serqet && A)
      lights.push({ x: A.G.neckX - 6, y: A.G.base - 14, r: 40 })
    drawDarkness(ctx, lights, 0.94)
    // the akh-light: solid inside the light, flickering at its edge, a ghost of dots beyond it
    for (const t of this.akhTiles) {
      const d = this.akhDepth(t.c, t.r)
      drawAkhTile(ctx, t.c, t.r, d < 0 ? 'dark' : d < LIGHT_RA.edge ? 'warn' : 'lit', f)
    }
    if (B && this.status === 'playing') {
      drawLightEdge(ctx, B.lx, B.ly, this.lightR, f, A?.drinking)
      if (A && A.drinking) drawLightStream(ctx, B.lx, B.ly, this.lightR, A.head.x - 12, A.head.y + 6, 1, f)
    }
    if (A && A.state === 'aim' && this.status === 'playing') {
      drawStrikeMark(ctx, A.tx, this.apophisSurface(A.tx), Math.min(1, A.t / 20), f, A.head.x - 6, A.head.y)
    }
  },

  /** Title card: zone, level name and the Keeper's note, in Almendra. */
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
  },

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
    if (this.scarabs.length) {
      counters.push(`SCARABS ${this.scarabLaid}/${this.scarabs.length}`)
      if (this.scarabCarried) counters.push(`CARRYING ${this.scarabCarried}`)
    }
    if (this.apples.length) {
      counters.push(`APPLES ${this.appleLaid}/${this.apples.length}`)
      if (this.appleCarried) counters.push(`CARRYING ${this.appleCarried}`)
      if (this.starLit[0] > 0) counters.push(`SILVER ${Math.ceil(this.starLit[0] / 60)}s`)
      if (this.starLit[1] > 0) counters.push(`GOLD ${Math.ceil(this.starLit[1] / 60)}s`)
    }
    if (this.liaFail) {
      counters.push(`TREASURES ${this.treasures.filter((t) => t.laid).length}/${this.treasures.length}`)
      for (let g = 0; g < 2; g++)
        if (this.beamT[g] > 0) counters.push(`MOONBEAM ${g ? 'II' : 'I'} ${Math.ceil(this.beamT[g] / 60)}`)
    }
    if (this.segais && this.goldNuts.length) {
      counters.push(`NUTS ${this.goldNuts.filter((n) => n.got).length}/${this.goldNuts.length}`)
      if (this.salmon?.since !== null && this.salmon && this.status === 'playing') counters.push('THE SALMON LEAPS')
    }
    if (this.mereOn && this.breath < BREATH.max) {
      const k = this.breath / BREATH.max
      counters.push(`BREATH ${'|'.repeat(Math.ceil(k * 10))}`)
    }
    if (this.annwnOn) {
      if (this.cauldronCarry) counters.push('CAULDRON')
      else if (this.blueTorch > 0) counters.push(`TORCH ${Math.ceil(this.blueTorch / 60)}`)
    }
    if (this.goddeu && this.sprigs.length)
      counters.push(`ALDER ${this.sprigs.filter((s) => s.got).length}/${this.sprigs.length}`)
    if (this.flood && this.sluices.length) {
      counters.push(`SLUICES ${this.sluices.filter((w) => w.shut).length}/${this.sluices.length}`)
      const lev = this.levers.filter((l) => !l.used).length
      if (lev) counters.push(`LEVERS ${lev}`)
    }
    if (this.leapsOn && this.staves.length)
      counters.push(`STAVES ${this.stavesIn}/${this.staves.length}${this.staveCarry ? ' +1' : ''}`)
    if (this.culann && this.irons.length) {
      counters.push(`INGOTS ${this.ironsIn}/${this.irons.length}${this.ironCarry ? ' +1' : ''}`)
      const hot = ['I', 'II'].filter((n, g) => this.heat[g] > 0 && this.status === 'playing')
      for (const n of hot) counters.push(`GATES ${n} ${Math.ceil(this.heat[n === 'I' ? 0 : 1] / 60)}`)
    }
    if (this.gale && this.feathers.length) {
      counters.push(`FEATHERS ${this.feathers.filter((fe) => fe.got).length}/${this.feathers.length}`)
      if (this.status === 'cutscene') {
        // no gale warnings over the ending
      } else if (this.galeOn) counters.push(this.galeDir > 0 ? 'GALE \u2192' : '\u2190 GALE')
      else if (this.galeWarn) counters.push('GALE RISING')
    }
    if (this.stones.length) {
      counters.push(`STONES ${this.stones.filter((s) => s.awake).length}/${this.stones.length}`)
      if (this.harp && !this.harp.got) counters.push('NO HARP')
      else if (this.strumT > 0) counters.push(`\u266a ${STRAINS[this.strainNext].toUpperCase()}\u2026`)
      else if (this.strain >= 0) counters.push(`\u266a ${STRAINS[this.strain].toUpperCase()}`)
      else counters.push('\u266a SILENT')
    }
    if (this.sarcophagus) {
      counters.push(`OILS ${this.sarcophagus.laid}/${this.oils.length}`)
      if (this.oilsCarried) counters.push(`CARRYING ${this.oilsCarried}`)
    }
    if (this.bier) {
      counters.push(`PIECES ${this.bier.laid}/${this.reliquaries.length}`)
      if (this.piecesCarried) counters.push(`CARRYING ${this.piecesCarried}`)
      if (this.gustOn) counters.push(this.gustDir > 0 ? 'SET\u2019S WIND \u2192' : '\u2190 SET\u2019S WIND')
    }
    if (this.apophis) {
      counters.push(`KNIVES ${this.knifePlanted}/6`)
      if (this.knifeCarried) counters.push(`CARRYING ${this.knifeCarried}`)
    }
    if (this.brazier) {
      if (this.apophis?.drinking) counters.push('APOPHIS DRINKS THE LIGHT')
      else counters.push(`LIGHT ${Math.round(this.brazier.fuel * 100)}%`)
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
    this.hudBarrow(counters)
    this.hudWayland(counters)
    this.hudLinden(counters)
    if (this.ferries.length || this.items.some((i) => i.type === 'obol')) counters.push(`OBOLS ${this.obols}`)
    ctx.textAlign = 'right'
    ctx.fillStyle = '#cfc6b2'
    ctx.fillText(counters.join('   '), VIEW_W - 6, y + 2)
    ctx.fillStyle = '#9a5a4e'
    ctx.fillText(`DEATHS ${this.deaths}`, VIEW_W - 6, y + 16)

    // messages from the world appear in a strip at the top of the screen
    if (this.msg) {
      const fade = Math.min(1, this.msg.t / 30, (this.msg.max - this.msg.t + 1) / 10)
      ctx.font = 'italic 14px Almendra, serif'
      // a long message wraps onto a second line rather than running off the screen
      const lines = []
      let line = ''
      for (const word of this.msg.text.split(' ')) {
        const next = line ? line + ' ' + word : word
        if (line && ctx.measureText(next).width > VIEW_W - 40) {
          lines.push(line)
          line = word
        } else line = next
      }
      lines.push(line)
      const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 24
      const h = 20 + (lines.length - 1) * 16
      ctx.globalAlpha = fade
      ctx.fillStyle = 'rgba(4,3,6,0.78)'
      ctx.fillRect(VIEW_W / 2 - w / 2, 22, w, h)
      ctx.fillStyle = this.zone.accent
      ctx.fillRect(VIEW_W / 2 - w / 2, 22, w, 1)
      ctx.fillRect(VIEW_W / 2 - w / 2, 21 + h, w, 1)
      ctx.textAlign = 'center'
      ctx.fillStyle = '#e0d4b8'
      lines.forEach((l, i) => ctx.fillText(l, VIEW_W / 2, 25 + i * 16))
      ctx.globalAlpha = 1
    }
  },
}
