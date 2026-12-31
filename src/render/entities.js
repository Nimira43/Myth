// Drawing any level entity: the one place that maps an entity type to its drawing

import { TILE } from '../config.js'
import { drawSprite } from '../sprites.js'
import { apophisGeometry, drawApophis, drawBarque, drawBrazier, drawKnife } from './barque.js'
import { drawExit } from './exits.js'
import { drawBier, drawObelisk, drawReliquary, drawSetBeast } from './osiris.js'
import { drawCobra, drawOilJar, drawSandStair, drawSarcophagus } from './unas.js'
import { drawLiaFail, drawPlate, drawSpear, drawSword, drawWraith } from './tara.js'
import {
  drawAlderSprig,
  drawAnnwnHound,
  drawGreatAlder,
  drawLivingBranch,
  drawMark,
  drawThornCreeper,
} from './goddeu.js'
import { drawBellTower, drawBronzeLever, drawSluiceWheel } from './gwaelod.js'
import { drawGoldNut, drawHazel, drawSalmon, drawSteamHead, drawWell } from './segais.js'
import { drawLeapBridge, drawPhantom, drawScathGate, drawStave } from './leaps.js'
import { drawBellows, drawCrucible, drawGreatAnvil, drawHound, drawIronIngot, drawSwingAnvil } from './culann.js'
import { drawFeather, drawFloe, drawIcicle, drawSeal, drawSwan } from './moyle.js'
import {
  drawFrostTree,
  drawGiantSword,
  drawGrendelDead,
  drawHallFire,
  drawMereFire,
  drawMereWife,
  drawNicor,
} from './mere.js'
import {
  drawAlberich,
  drawBalmung,
  drawBloodPool,
  drawDripstone,
  drawLindenTree,
  drawNibHoard,
  drawVapour,
} from './linden.js'
import {
  drawEgil,
  drawEgilFeather,
  drawHoist,
  drawKingsGuard,
  drawNithhad,
  drawSeaSurge,
  drawTripHammer,
  drawTongs,
  drawWeland,
  drawWinch,
} from './wayland.js'
import {
  drawGoldStandard,
  drawHoardCup,
  drawHoardDish,
  drawKingsGold,
  drawOldKing,
  drawWiglaf,
  drawWyrm,
} from './barrow.js'
import { drawAnnwnCauldron, drawBlueBrazier, drawGweir, drawNineMaidens, drawPrydwen, drawWarden } from './annwn.js'
import { drawCauldron, drawHarpOnWall, drawLightFall, drawSentinel, drawStrainStone } from './dagda.js'
import { GEYSER, drawForge, drawGear, drawGeyser, drawGong, drawIngot, drawLift } from './forge.js'
import {
  STARLIGHT,
  drawApple,
  drawBramble,
  drawBreath,
  drawDial,
  drawLadon,
  drawLadonHead,
  drawPedestal,
} from './garden.js'
import { drawGift, drawMedusa, drawStatue } from './gorgons.js'
import { drawLabrys, drawTorch } from './labyrinth.js'
import { drawOar, drawRope, drawScyllaCave, drawSea, drawShipDeck, drawSiren, drawWax } from './strait.js'
import { drawLoom, drawShuttle, drawSpider, drawSpool } from './tapestry.js'
import { drawBoulder, drawFruit, drawTantalus, drawWheel } from './tartarus.js'
import { drawAmmit, drawAnubis, drawScale, drawScarab, drawScribe, scaleGeometry } from './temple.js'
import { drawCerberus, drawFerry, drawObol, drawRelic, drawSeed, drawThrones } from './underworld.js'

/** Editor/preview drawing for any entity. */
export function drawEntity(ctx, e, zone, sprites, frame, level = null) {
  const footX = e.c * TILE + TILE / 2
  const footY = (e.r + 1) * TILE
  switch (e.type) {
    case 'spawn':
      drawSprite(ctx, sprites.sally, 'idle', 0, footX, footY, false)
      break
    case 'exit':
      drawExit(ctx, e.c, e.r, zone, true, frame, e.style)
      break
    case 'relic':
      drawRelic(ctx, e.c, e.r, frame)
      break
    case 'seed':
      drawSeed(ctx, e.c, e.r, frame)
      break
    case 'obol':
      drawObol(ctx, e.c, e.r, frame)
      break
    case 'labrys':
      drawLabrys(ctx, e.c, e.r, frame)
      break
    case 'torch':
      drawTorch(ctx, e.c, e.r, frame)
      break
    case 'fruit':
      drawFruit(ctx, e.c * TILE + 8, e.r * TILE + 9, frame)
      break
    case 'tantalus':
      drawTantalus(ctx, sprites, e.c, e.r, frame)
      break
    case 'eurydice':
      ctx.globalAlpha = 0.85
      drawSprite(ctx, sprites.eurydice, 'drift', Math.floor(frame / 12) % 4, footX, footY, false)
      ctx.globalAlpha = 1
      break
    case 'sisyphus': {
      const d = (e.dir ?? -1) < 0 ? -1 : 1
      const sx = e.c * TILE + TILE
      drawSprite(ctx, sprites.sisyphus, 'push', Math.floor(frame / 15) % 4, sx - d * 4, footY, d < 0)
      drawBoulder(ctx, sx + d * 9, footY - 7, 0)
      break
    }
    case 'wheel':
      drawWheel(ctx, e.c * TILE + 2 * TILE, (e.r + 1) * TILE - 2 * TILE, frame * 0.03 * (e.dir ?? 1), frame)
      break
    case 'statue':
      drawStatue(ctx, sprites, e.c, e.r, e.variant ?? 0)
      break
    case 'sandals':
    case 'shield':
    case 'helm':
      drawGift(ctx, e.type, e.c * TILE + 8, e.r * TILE + 9 + Math.sin(frame / 12 + e.c) * 1.2, frame)
      break
    case 'medusa':
      drawMedusa(ctx, sprites, e.c * TILE + TILE, footY, (e.dir ?? -1) < 0 ? -1 : 1, 'rest', frame)
      break
    case 'ingot':
      drawIngot(ctx, e.c, e.r, e.variant ?? 0, frame)
      break
    case 'rope':
      drawRope(ctx, e.c, e.r, frame)
      break
    case 'wax':
      drawWax(ctx, e.c, e.r, frame)
      break
    case 'oar':
      drawOar(ctx, e.c, e.r, frame)
      break
    case 'spool':
      drawSpool(ctx, e.c, e.r, frame)
      break
    case 'apple':
      drawApple(ctx, e.c, e.r, frame)
      break
    case 'balmung':
      drawBalmung(ctx, e.c * TILE + 8, footY, frame)
      break
    case 'nibhoard':
      drawNibHoard(ctx, e.c * TILE + 8, footY, frame)
      break
    case 'alberich':
      drawAlberich(ctx, e.c * TILE + 8, footY, (e.dir ?? 1) < 0 ? -1 : 1, frame, false, 0.5, 30)
      ctx.strokeStyle = 'rgba(200,220,230,0.5)'
      ctx.strokeRect(e.c * TILE + 1.5, (e.r - 1) * TILE + 1.5, 13, 29)
      break
    case 'bloodpool':
      drawBloodPool(ctx, e.c * TILE, (e.c + 3) * TILE, footY, frame)
      break
    case 'lindentree':
      drawLindenTree(ctx, e.c * TILE + 8, footY, frame)
      break
    case 'lindenvent':
      drawVapour(ctx, e.c * TILE + 8, footY, 0.7, 44, frame)
      break
    case 'dripstone':
      drawDripstone(ctx, e.c * TILE + 8, e.r * TILE, frame, 1)
      ctx.fillStyle = '#9cf'
      ctx.fillText(String((e.variant ?? 0) % 3), e.c * TILE + 1, e.r * TILE + 7)
      break
    case 'weland':
      drawWeland(ctx, e.c * TILE + 8, footY, frame, 'forge')
      break
    case 'egilfeather':
      drawEgilFeather(ctx, e.c * TILE + 8, footY - 4, frame, false)
      ctx.fillStyle = '#fff'
      ctx.fillText(String((e.variant ?? 0) % 12), e.c * TILE + 1, e.r * TILE + 7)
      break
    case 'egil':
      drawEgil(ctx, e.c * TILE + 8, footY, frame, 0)
      break
    case 'nithhad':
      drawNithhad(ctx, e.c * TILE + 8, footY, frame, 0.6)
      break
    case 'winch':
      drawWinch(ctx, e.c * TILE + 8, footY, 0, frame)
      ctx.fillStyle = '#fc6'
      ctx.fillText(String((e.variant ?? 0) % 4), e.c * TILE + 1, e.r * TILE + 7)
      break
    case 'hoistcage':
    case 'hoistanvil':
      drawHoist(ctx, e.type === 'hoistcage' ? 'cage' : 'anvil', e.c * TILE, e.r * TILE, 48, frame)
      ctx.fillStyle = '#fc6'
      ctx.fillText(`${(e.variant ?? 0) % 4}${(e.variant ?? 0) >= 4 ? '\u2191' : ''}`, e.c * TILE + 2, e.r * TILE + 12)
      break
    case 'hoisttop':
      ctx.strokeStyle = 'rgba(255,200,100,0.7)'
      ctx.strokeRect(e.c * TILE + 1.5, e.r * TILE + 1.5, 13, 13)
      ctx.fillStyle = '#fc6'
      ctx.fillText(String((e.variant ?? 0) % 4), e.c * TILE + 5, e.r * TILE + 12)
      break
    case 'kingsguard':
      drawKingsGuard(ctx, e.c * TILE + 8, footY, (e.dir ?? 1) < 0 ? -1 : 1, frame, true, 58)
      break
    case 'triphammer':
      drawTripHammer(ctx, e.c * TILE, (e.r + 1) * TILE, (e.r + 1) * TILE + 6, 32, 14, frame)
      break
    case 'seasurge':
      drawSeaSurge(ctx, e.c * TILE, e.c * TILE + 16, e.r * TILE + 6, (e.r + 1) * TILE, frame)
      break
    case 'tongs':
      drawTongs(ctx, e.c * TILE + 8, e.r * TILE, 0.5, 60 + 8 * ((e.variant ?? 0) % 3), frame)
      break
    case 'kingsgold':
      drawKingsGold(ctx, e.c * TILE + 8, footY, [], frame)
      ctx.fillStyle = 'rgba(230,190,90,0.35)'
      ctx.fillRect(e.c * TILE + 1, e.r * TILE + 1, 14, 14)
      break
    case 'hoardcup':
      drawHoardCup(ctx, e.c * TILE + 8, footY, frame, e.variant ?? 0)
      break
    case 'hoarddish':
      drawHoardDish(ctx, e.c * TILE + 8, footY, frame)
      break
    case 'goldstandard':
      drawGoldStandard(ctx, e.c * TILE + 8, footY, frame)
      break
    case 'oldking':
      drawOldKing(ctx, e.c * TILE + 8, footY, 1, frame, 'shield')
      break
    case 'wiglaf':
      drawWiglaf(ctx, e.c * TILE + 8, footY, 1, frame, 'stand')
      break
    case 'wyrm':
      drawWyrm(ctx, e.c * TILE - 8, e.c * TILE - 18, (e.r + 4) * TILE, 0.15, 0, frame)
      break
    case 'firelane':
    case 'loosestone':
      ctx.fillStyle = e.type === 'firelane' ? 'rgba(255,140,40,0.6)' : 'rgba(200,180,140,0.6)'
      ctx.fillRect(e.c * TILE + 2, e.r * TILE + 2, 12, 12)
      ctx.fillStyle = '#000'
      ctx.fillText(
        String(e.type === 'firelane' ? (e.variant ?? 0) % 6 : (e.variant ?? 0) % 4),
        e.c * TILE + 5,
        e.r * TILE + 12,
      )
      break
    case 'giantsword':
      drawGiantSword(ctx, e.c * TILE + 8, e.r * TILE + 6, frame)
      break
    case 'divepoint':
      ctx.fillStyle = 'rgba(200,200,255,0.6)'
      ctx.fillRect(e.c * TILE + 2, e.r * TILE + 2, 12, 12)
      ctx.fillStyle = '#000'
      ctx.fillText(String((e.variant ?? 0) % 8), e.c * TILE + 5, e.r * TILE + 12)
      break
    case 'merewife':
      drawMereWife(ctx, e.c * TILE + 8, footY, -1, frame)
      break
    case 'nicor':
      drawNicor(ctx, e.c * TILE + 8, e.r * TILE + 8, e.dir === -1 ? -1 : 1, frame)
      break
    case 'merefire':
      drawMereFire(ctx, e.c * TILE + 8, e.r * TILE + 2, frame)
      break
    case 'grendel':
      drawGrendelDead(ctx, e.c * TILE + 32, footY)
      break
    case 'hallfire':
      drawHallFire(ctx, e.c * TILE + 8, footY, frame)
      break
    case 'frosttree':
      drawFrostTree(ctx, e.c * TILE + 16, footY, e.dir === -1 ? -1 : 1, frame)
      break
    case 'annwncauldron':
      drawNineMaidens(ctx, e.c * TILE + 16, footY, frame)
      drawAnnwnCauldron(ctx, e.c * TILE + 16, footY, frame)
      break
    case 'prydwen':
      drawPrydwen(ctx, e.c * TILE + 32, footY, frame)
      break
    case 'bluebrazier':
      drawBlueBrazier(ctx, e.c * TILE + 8, footY, (e.variant ?? 0) % 2 === 1, frame)
      break
    case 'glasswarden':
      drawWarden(ctx, e.c * TILE + 8, footY, e.dir === -1 ? -1 : 1, 0, frame)
      break
    case 'gweir':
      drawGweir(ctx, e.c * TILE + 8, footY, frame)
      break
    case 'greatalder':
      drawGreatAlder(ctx, e.c * TILE + 24, footY, frame)
      break
    case 'aldersprig':
      drawAlderSprig(ctx, e.c * TILE + 8, e.r * TILE + 8, frame)
      break
    case 'treemark':
      drawMark(ctx, e.c * TILE + 8, e.r * TILE + 8, (e.variant ?? 0) % 3, 0.6, frame)
      break
    case 'livingbranch': {
      const full = (2 + Math.floor((e.variant ?? 0) / 3)) * TILE
      ctx.globalAlpha = 0.6
      drawLivingBranch(ctx, e.c * TILE, e.r * TILE, 1, full, full, (e.variant ?? 0) % 3, frame, 1)
      ctx.globalAlpha = 1
      break
    }
    case 'annwnhound':
      drawAnnwnHound(ctx, e.c * TILE + 16, footY, e.dir === -1 ? -1 : 1, frame, false)
      break
    case 'thorncreeper':
      drawThornCreeper(ctx, e.c * TILE + 8, footY - 7, 7, frame / 20, frame)
      break
    case 'sluicewheel':
      drawSluiceWheel(ctx, e.c * TILE + TILE, e.r * TILE, 0, false, frame)
      break
    case 'bronzelever':
      drawBronzeLever(ctx, footX, footY, 0, frame)
      break
    case 'belltower':
      drawBellTower(ctx, e.c * TILE + TILE, footY, 0.15, frame)
      break
    case 'salmon':
      drawSalmon(ctx, footX, footY - 4, 0, frame)
      break
    case 'well':
      drawWell(ctx, { x: e.c * TILE + 2 * TILE, y: footY - 4, half: 2 * TILE, fallX: null }, frame)
      break
    case 'goldnut':
      drawGoldNut(ctx, footX, footY, frame)
      break
    case 'hazel':
      drawHazel(ctx, e.c * TILE + TILE, footY, (e.dir ?? 1) < 0 ? -1 : 1, frame)
      break
    case 'steamhead':
      drawSteamHead(ctx, footX, e.r * TILE + 4, 0, 0, 0, frame)
      break
    case 'scathgate':
      drawScathGate(ctx, e.c * TILE + 24, footY, 0, 0, frame)
      break
    case 'stave':
      drawStave(ctx, footX, footY, frame)
      break
    case 'leapbridge': {
      const L = (((e.variant ?? 3) % 6) + 3) * TILE
      drawLeapBridge(ctx, { pvx: (e.c + 1) * TILE, pvy: e.r * TILE, L, theta: 0 }, frame)
      break
    }
    case 'phantom':
      drawPhantom(ctx, footX, footY, (e.dir ?? 1) < 0 ? -1 : 1, 1, 0.5, 30, frame)
      break
    case 'greatanvil':
      drawGreatAnvil(ctx, e.c * TILE + TILE, footY, 0, frame)
      break
    case 'ironingot':
      drawIronIngot(ctx, footX, footY, frame)
      break
    case 'bellows':
      drawBellows(ctx, e.c * TILE + TILE, footY, (e.variant ?? 0) % 2, 0, 0, frame)
      break
    case 'swinganvil': {
      const L = (((e.variant ?? 3) % 6) + 3) * TILE
      drawSwingAnvil(ctx, footX, e.r * TILE, footX, e.r * TILE + L, frame)
      break
    }
    case 'crucible':
      drawCrucible(ctx, footX, e.r * TILE, 0, frame)
      break
    case 'hound':
      drawHound(ctx, e.c * TILE + TILE, footY, (e.dir ?? 1) < 0 ? -1 : 1, 'wait', 0, frame)
      break
    case 'carraig':
      drawSwan(ctx, e.c * TILE + 2 * TILE, footY - 2, -1, 'sit', frame, 1, 1.15)
      drawSeal(ctx, e.c * TILE + 3.5 * TILE, footY, -1, frame)
      break
    case 'feather':
      drawFeather(ctx, footX, footY, frame)
      ctx.fillStyle = '#dfe6f0'
      ctx.font = '8px monospace'
      ctx.textAlign = 'center'
      ctx.fillText('FACN'[(e.variant ?? 0) % 4], footX, footY - 14)
      break
    case 'floe': {
      const range = ((e.variant ?? 2) % 6) + 1
      drawFloe(ctx, { x: e.c * TILE, y: footY - 5, w: 2 * TILE }, frame)
      ctx.strokeStyle = 'rgba(200,220,240,0.6)'
      ctx.setLineDash([2, 3])
      ctx.strokeRect(e.c * TILE + 0.5, footY - 6.5, (range + 2) * TILE - 1, 9)
      ctx.setLineDash([])
      break
    }
    case 'icicle':
      drawIcicle(ctx, footX, e.r * TILE, 1, false, frame)
      break
    case 'cauldron':
      drawCauldron(ctx, e.c * TILE + 2 * TILE, footY, frame)
      break
    case 'harp':
      drawHarpOnWall(ctx, footX, footY, frame)
      break
    case 'strainstone':
      drawStrainStone(ctx, footX, footY, (e.variant ?? 0) % 3, 0.6, frame)
      break
    case 'lightfall': {
      const w = (e.variant ?? 0) ? 2 : 1
      drawLightFall(
        ctx,
        { x0: e.c * TILE, x1: (e.c + w) * TILE, top: e.r * TILE, bottom: (e.r + 3) * TILE, spout: true },
        frame,
      )
      break
    }
    case 'sentinel':
      drawSentinel(ctx, footX, footY, (e.dir ?? 1) < 0 ? -1 : 1, 'none', frame * 0.3, 0, frame)
      break
    case 'liafail':
      drawLiaFail(ctx, footX, footY, frame)
      break
    case 'plate':
      drawPlate(ctx, e.c, e.r, e.dir === -1 ? 2 : 1, false, frame)
      break
    case 'wraith':
      drawWraith(ctx, footX, footY, frame)
      break
    case 'spear':
      drawSpear(ctx, footX, footY - 6, frame)
      break
    case 'sword':
      drawSword(ctx, footX, footY - 8, frame)
      break
    case 'sandstair':
      drawSandStair(
        ctx,
        { c: e.c, r: e.r, dir: e.dir || 1, steps: e.steps || 4 },
        (e.steps || 4) * 0.999 + 0.001,
        frame,
      )
      break
    case 'sarcophagus':
      drawSarcophagus(ctx, e.c * TILE, (e.r + 1) * TILE, 0, 7, frame)
      break
    case 'cobra':
      drawCobra(ctx, footX, footY, 1, e.dir || 1, frame)
      break
    case 'oil':
      drawOilJar(ctx, e.c, e.r, frame)
      break
    case 'bier':
      drawBier(ctx, e.c * TILE, (e.r + 1) * TILE, 0, frame)
      break
    case 'obelisk':
      drawObelisk(ctx, footX, footY, frame)
      break
    case 'reliquary':
      drawReliquary(ctx, e.c, e.r, false, frame)
      break
    case 'setbeast':
      drawSetBeast(ctx, footX, footY, e.dir || 1, frame)
      break
    case 'barque':
      drawBarque(ctx, e.c * TILE, (e.r + 1) * TILE, 12 * TILE, frame)
      break
    case 'brazier':
      drawBrazier(ctx, footX, footY, 1, frame)
      break
    case 'apophis': {
      const G = apophisGeometry(e.c, e.r)
      drawApophis(
        ctx,
        G,
        G.humps.map((hp) => ({ ...hp, y: G.base, knives: 0 })),
        { x: G.restX, y: G.restY, open: 0, eye: 0.3 },
        frame,
      )
      break
    }
    case 'knife':
      drawKnife(ctx, e.c, e.r, frame)
      break
    case 'scarab':
      drawScarab(ctx, e.c, e.r, frame)
      break
    case 'scale':
      drawScale(ctx, scaleGeometry(e.c, e.r), 0, frame, 0)
      drawAnubis(ctx, e.c * TILE + TILE - 12, 288, frame)
      break
    case 'ammit':
      drawAmmit(ctx, e.c * TILE + 24, (e.r + 1) * TILE, 1, 0, frame)
      break
    case 'scribe': {
      const d = (e.dir ?? 1) < 0 ? -1 : 1
      drawScribe(ctx, e.c * TILE + 8, (e.r + 1) * TILE, d, 'warn', frame)
      break
    }
    case 'pedestal':
      drawPedestal(ctx, e.c, e.r, frame, 0)
      break
    case 'dial':
      drawDial(ctx, e.c, e.r, e.variant ?? 0, STARLIGHT.lit, frame)
      break
    case 'bramble': {
      const d = (e.dir ?? 1) < 0 ? -1 : 1
      drawBramble(ctx, d > 0 ? e.c * TILE : (e.c + 1) * TILE, d, (e.r + 1) * TILE, 3 * TILE, frame)
      break
    }
    case 'ladon':
      drawLadon(ctx, e.c * TILE, 4 * TILE, (e.r - 10) * TILE, (e.r + 1) * TILE, frame)
      break
    case 'breath': {
      const d = (e.dir ?? 1) < 0 ? -1 : 1
      drawLadonHead(ctx, d > 0 ? e.c * TILE : (e.c + 1) * TILE, (e.r + 1) * TILE - 12, d, 'warn', frame)
      drawBreath(ctx, d > 0 ? e.c * TILE + 10 : (e.c + 1) * TILE - 10, (e.r + 1) * TILE - 12, d, 3 * TILE, frame)
      break
    }
    case 'loom':
      drawLoom(ctx, e.c, e.r, frame, 0, 5, true)
      break
    case 'spider': {
      const x = e.c * TILE + 8,
        y = (e.r + 1) * TILE - 6
      drawSpider(ctx, x, 0, y, frame, 'hang')
      break
    }
    case 'shuttle': {
      const len = (4 + 2 * (e.variant ?? 0)) * TILE
      const minX = e.c * TILE + 8,
        maxX = minX + len - TILE
      drawShuttle(ctx, minX, (e.r + 1) * TILE - 7, 1, minX, maxX, frame)
      break
    }
    case 'siren':
      drawSiren(ctx, e.c, e.r, frame, e.dir ?? 1, true)
      break
    case 'scylla':
      drawScyllaCave(ctx, e.c, e.r, frame)
      break
    case 'head': {
      ctx.fillStyle = 'rgba(200,60,40,0.5)'
      ctx.fillRect(e.c * TILE + 4, e.r * TILE + 4, 8, 8)
      ctx.fillStyle = '#e8e4d8'
      ctx.fillRect(e.c * TILE + 5, e.r * TILE + 7, 6, 1)
      ctx.fillRect(e.c * TILE + 5, e.r * TILE + 9, 6, 1)
      break
    }
    case 'charybdis':
      drawSea(ctx, (e.r + 1) * TILE - 6, frame, [[e.c - 1, e.c + 1]], { x: e.c * TILE + 8 }, 'drain')
      break
    case 'ship':
      drawShipDeck(ctx, e.c * TILE, (e.r + 1) * TILE, 8 * TILE, frame)
      break
    case 'forge':
      drawForge(ctx, sprites, e.c, e.r, frame, [], false)
      break
    case 'gong':
      drawGong(ctx, e.c, e.r, frame, 0)
      break
    case 'geyser':
      drawGeyser(ctx, e.c, e.r, (frame + (e.variant ?? 0) * 65) % GEYSER.cycle)
      break
    case 'lift': {
      const top = (e.r + 1) * TILE - (3 + (e.variant ?? 0)) * TILE
      drawLift(ctx, e.c * TILE, (e.r + 1) * TILE, 32, top)
      break
    }
    case 'gear': {
      const R = 32 + 8 * (e.variant ?? 0),
        cx = e.c * TILE + 8,
        cy = (e.r + 1) * TILE
      const a = frame * 0.012
      const gs = [0, 1, 2, 3].map((k) => {
        const aa = a + (k * Math.PI) / 2
        const px = cx + Math.cos(aa) * R,
          py = cy + Math.sin(aa) * R
        return { pinX: px, pinY: py, x: px - 11, y: py, w: 22 }
      })
      drawGear(ctx, cx, cy, R, a, gs)
      break
    }
    case 'maiden':
      drawSprite(ctx, sprites.maiden, 'walk', Math.floor(frame / 10) % 4, e.c * TILE + TILE, footY, (e.dir ?? 1) < 0)
      break
    case 'minotaur':
      drawSprite(ctx, sprites.minotaur, 'walk', Math.floor(frame / 10) % 4, e.c * TILE + TILE, footY, (e.dir ?? 1) < 0)
      break
    case 'thrones':
      drawThrones(ctx, e.c, e.r, frame, false)
      break
    case 'ferry':
      drawFerry(ctx, e.c * TILE, footY, 1, sprites, frame, false)
      break
    case 'skeleton':
      drawSprite(ctx, sprites.skeleton, 'walk', Math.floor(frame / 8) % 4, footX, footY, e.dir < 0)
      break
    case 'shade':
      drawSprite(ctx, sprites.shade, 'drift', Math.floor(frame / 10) % 4, footX, footY, false)
      break
    case 'cerberus': {
      const cx = e.c * TILE + TILE
      drawCerberus(ctx, sprites, cx, footY, (e.dir ?? -1) < 0 ? -1 : 1, 'idle', frame, cx)
      break
    }
  }
}
