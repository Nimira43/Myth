// Synthesised thunder: filtered noise with a slow, rolling decay.
// Browsers only allow audio after a key press or click, so the context is
// created lazily and resumed on the first input.

let ctx = null

export function unlockAudio() {
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)()
    if (ctx.state === 'suspended') ctx.resume()
  } catch {
    ctx = null
  }
}

export function thunder(volume = 0.6) {
  if (!ctx || ctx.state !== 'running') return
  const dur = 3 + Math.random() * 2
  const len = Math.floor(ctx.sampleRate * dur)
  const buf = ctx.createBuffer(1, len, ctx.sampleRate)
  const data = buf.getChannelData(0)
  // brown-ish noise with a few rumbling swells
  let last = 0
  const swells = [0, 0.3 + Math.random() * 0.4, 1 + Math.random()]
  for (let i = 0; i < len; i++) {
    const t = i / ctx.sampleRate
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02
    let env = 0
    for (const s of swells) env += t > s ? Math.exp(-(t - s) * 1.6) * (t - s < 0.05 ? (t - s) / 0.05 : 1) : 0
    data[i] = last * env * 3.5
  }
  const src = ctx.createBufferSource()
  src.buffer = buf
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 300 + Math.random() * 300
  const gain = ctx.createGain()
  gain.gain.value = volume
  src.connect(lp).connect(gain).connect(ctx.destination)
  src.start()
}

// ------------------------------------------------------------------ lyre
// A plucked string (Karplus–Strong): a burst of noise fed round a short,
// slowly damped delay line. Notes come from the Dorian mode on D.
const DORIAN = [146.83, 164.81, 174.61, 196.0, 220.0, 246.94, 261.63, 293.66, 329.63, 349.23]

export function pluck(freq, volume = 0.18) {
  if (!ctx || ctx.state !== 'running') return
  const rate = ctx.sampleRate
  const len = Math.floor(rate * 2.2)
  const buf = ctx.createBuffer(1, len, rate)
  const data = buf.getChannelData(0)
  const period = Math.max(2, Math.round(rate / freq))
  const line = new Float32Array(period)
  for (let i = 0; i < period; i++) line[i] = Math.random() * 2 - 1
  let idx = 0
  for (let i = 0; i < len; i++) {
    const next = (idx + 1) % period
    const v = (line[idx] + line[next]) * 0.4985
    data[i] = line[idx]
    line[idx] = v
    idx = next
  }
  const src = ctx.createBufferSource()
  src.buffer = buf
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 2400
  const gain = ctx.createGain()
  gain.gain.value = volume
  src.connect(lp).connect(gain).connect(ctx.destination)
  src.start()
}

/** A few slow notes, rising: Orpheus's music lingering on the path. */
export function lyrePhrase(volume = 0.16) {
  if (!ctx || ctx.state !== 'running') return
  const start = Math.floor(Math.random() * 4)
  const steps = [0, 2, 4, Math.random() < 0.5 ? 3 : 5]
  steps.forEach((s, i) =>
    setTimeout(() => pluck(DORIAN[Math.min(DORIAN.length - 1, start + s)], volume * (1 - i * 0.12)), i * 420),
  )
}

/** Falling notes when Eurydice is lost. */
export function lyreLament(volume = 0.2) {
  if (!ctx || ctx.state !== 'running') return
  ;[7, 5, 4, 2, 0].forEach((n, i) => setTimeout(() => pluck(DORIAN[n], volume), i * 300))
}

// ------------------------------------------------------------------ the isle
function noiseBurst({ dur, type = 'lowpass', freq = 800, q = 1, volume = 0.3, attack = 0.01, shape = 3 }) {
  if (!ctx || ctx.state !== 'running') return
  const len = Math.floor(ctx.sampleRate * dur)
  const buf = ctx.createBuffer(1, len, ctx.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) {
    const t = i / len
    const env = Math.min(1, i / ctx.sampleRate / attack) * Math.pow(1 - t, shape)
    d[i] = (Math.random() * 2 - 1) * env
  }
  const src = ctx.createBufferSource()
  src.buffer = buf
  const f = ctx.createBiquadFilter()
  f.type = type
  f.frequency.value = freq
  f.Q.value = q
  const g = ctx.createGain()
  g.gain.value = volume
  src.connect(f).connect(g).connect(ctx.destination)
  src.start()
}

/** Medusa's serpents hissing as she wakes. */
export function hiss() {
  noiseBurst({ dur: 0.9, type: 'highpass', freq: 3500, volume: 0.12, attack: 0.15, shape: 1.5 })
}

/** Flesh turning to stone: a dry, grinding crack. */
export function stoneCrack() {
  noiseBurst({ dur: 0.5, type: 'lowpass', freq: 500, volume: 0.5, attack: 0.005, shape: 4 })
  setTimeout(() => noiseBurst({ dur: 0.7, type: 'bandpass', freq: 1200, q: 2, volume: 0.25, shape: 2 }), 120)
}

/** Slow waves on a dark shore. */
export function waves(seconds = 3) {
  for (let i = 0; i < seconds / 1.5; i++) {
    setTimeout(
      () => noiseBurst({ dur: 1.8, type: 'lowpass', freq: 650, volume: 0.22, attack: 0.6, shape: 1.2 }),
      i * 1500,
    )
  }
}

// ------------------------------------------------------------------ the forge
function tone(freqs, { dur = 2, volume = 0.2, type = 'sine' } = {}) {
  if (!ctx || ctx.state !== 'running') return
  const now = ctx.currentTime
  const out = ctx.createGain()
  out.gain.setValueAtTime(volume, now)
  out.gain.exponentialRampToValueAtTime(0.0001, now + dur)
  out.connect(ctx.destination)
  freqs.forEach(([f, v]) => {
    const o = ctx.createOscillator()
    o.type = type
    o.frequency.value = f
    const g = ctx.createGain()
    g.gain.value = v
    o.connect(g).connect(out)
    o.start(now)
    o.stop(now + dur)
  })
}

/** A bronze gong: inharmonic partials, long decay. */
export function gong() {
  tone(
    [
      [110, 1],
      [174, 0.6],
      [231, 0.45],
      [308, 0.3],
      [415, 0.2],
    ],
    { dur: 3.5, volume: 0.22 },
  )
}

/** Hephaestus's hammer on the anvil. */
export function clang(volume = 0.05) {
  tone(
    [
      [880, 1],
      [1320, 0.5],
      [2093, 0.3],
    ],
    { dur: 0.35, volume },
  )
}

/** Lava bursting from a grate. */
export function whoosh() {
  noiseBurst({ dur: 0.8, type: 'lowpass', freq: 400, volume: 0.25, attack: 0.04, shape: 2 })
}

// ------------------------------------------------------------------ the strait
/** Two voices, close together and impossibly sweet, in a slow descending phrase. */
export function sirenPhrase(volume = 0.15) {
  if (!ctx || ctx.state !== 'running') return
  const now = ctx.currentTime
  const scale = [587.33, 523.25, 466.16, 440, 392, 349.23] // D C B♭ A G F
  const start = Math.floor(Math.random() * 2)
  const notes = [scale[start], scale[start + 1], scale[start + 3], scale[start + 2]]
  notes.forEach((f, i) => {
    const t0 = now + i * 0.55,
      dur = i === notes.length - 1 ? 1.6 : 0.7
    for (const [mul, detune, vol] of [
      [1, 0, 1],
      [1.5, 4, 0.45],
    ]) {
      const o = ctx.createOscillator()
      o.type = 'sine'
      o.frequency.value = f * mul
      o.detune.value = detune
      const vib = ctx.createOscillator(),
        vg = ctx.createGain()
      vib.frequency.value = 5.2
      vg.gain.value = f * mul * 0.012
      vib.connect(vg).connect(o.frequency)
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.0001, t0)
      g.gain.linearRampToValueAtTime(volume * vol, t0 + 0.18)
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
      o.connect(g).connect(ctx.destination)
      o.start(t0)
      vib.start(t0)
      o.stop(t0 + dur + 0.05)
      vib.stop(t0 + dur + 0.05)
    }
  })
}

/** Scylla's voice is no louder than a newborn puppy's, says Homer: a thin, horrible yelp. */
export function yelp() {
  if (!ctx || ctx.state !== 'running') return
  const now = ctx.currentTime
  const o = ctx.createOscillator(),
    g = ctx.createGain()
  o.type = 'triangle'
  o.frequency.setValueAtTime(1400, now)
  o.frequency.exponentialRampToValueAtTime(700, now + 0.18)
  g.gain.setValueAtTime(0.0001, now)
  g.gain.linearRampToValueAtTime(0.05, now + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22)
  o.connect(g).connect(ctx.destination)
  o.start(now)
  o.stop(now + 0.25)
}

/** Charybdis throws the sea back up. */
export function roar() {
  noiseBurst({ dur: 2.2, type: 'lowpass', freq: 300, volume: 0.35, attack: 0.3, shape: 1.5 })
}

/** Charybdis drinks the sea down. */
export function gurgle() {
  noiseBurst({ dur: 2.5, type: 'bandpass', freq: 180, volume: 0.25, attack: 0.6, shape: 1 })
}

// ------------------------------------------------------------------ the Tapestry Hall
/** A woven band thrumming as Sally springs off it; looser (lower) the more it has stretched. */
export function twang(hits = 1) {
  if (!ctx || ctx.state !== 'running') return
  const now = ctx.currentTime
  const f0 = 196 / (1 + hits * 0.18)
  const o = ctx.createOscillator(),
    g = ctx.createGain()
  o.type = 'triangle'
  o.frequency.setValueAtTime(f0 * 0.8, now)
  o.frequency.exponentialRampToValueAtTime(f0 * 1.5, now + 0.12)
  o.frequency.exponentialRampToValueAtTime(f0, now + 0.5)
  g.gain.setValueAtTime(0.0001, now)
  g.gain.linearRampToValueAtTime(0.16, now + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.6)
  o.connect(g).connect(ctx.destination)
  o.start(now)
  o.stop(now + 0.65)
}

/** A thread snapping. */
export function snapThread() {
  noiseBurst({ dur: 0.12, type: 'highpass', freq: 2500, volume: 0.3, attack: 0.002, shape: 3 })
  pluck(880, 0.08)
}

/** A spider letting go of the rafters: a dry little scratch. */
export function skitter() {
  noiseBurst({ dur: 0.18, type: 'bandpass', freq: 3800, volume: 0.06, attack: 0.01, shape: 2 })
}

/** The boxwood shuttle striking. */
export function strike() {
  noiseBurst({ dur: 0.25, type: 'lowpass', freq: 600, volume: 0.35, attack: 0.002, shape: 3 })
  pluck(110, 0.12)
}

// ------------------------------------------------------------------ the garden
/** The moon dial turning: a soft bright chime (silver higher, gold lower). */
export function chime(group = 0) {
  const base = group ? 659.25 : 880
  ;[1, 1.5, 2].forEach((m, i) => setTimeout(() => pluck(base * m, 0.07), i * 70))
}

/** Ladon drawing breath, then the hiss of it. */
export function hissBreath() {
  noiseBurst({ dur: 1.4, type: 'bandpass', freq: 1800, volume: 0.12, attack: 0.08, shape: 1.2 })
}

/** Atlas straining under the sky: a long low tremor. */
export function rumble() {
  noiseBurst({ dur: 1.8, type: 'lowpass', freq: 90, volume: 0.4, attack: 0.3, shape: 1.3 })
}

// ------------------------------------------------------------------ the Hall of Two Truths
/** The great beam creaking on its pivot. */
export function creak() {
  noiseBurst({ dur: 0.35, type: 'bandpass', freq: 420, volume: 0.06, attack: 0.05, shape: 2 })
}

/** Ammit's jaws: a growl and a snap. */
export function devour() {
  noiseBurst({ dur: 0.6, type: 'lowpass', freq: 160, volume: 0.3, attack: 0.05, shape: 1.5 })
  setTimeout(() => noiseBurst({ dur: 0.08, type: 'highpass', freq: 1800, volume: 0.25, attack: 0.002, shape: 3 }), 380)
}

/** A scribe's beam of ink-light. */
export function inkZap() {
  pluck(1046, 0.05)
  noiseBurst({ dur: 0.5, type: 'bandpass', freq: 2600, volume: 0.06, attack: 0.02, shape: 1.5 })
}

// ------------------------------------------------------------------ the Night Barque of Ra
/** Apophis drinking the light: a long, low, sucking breath. */
export function drinkLight() {
  noiseBurst({ dur: 2.8, type: 'bandpass', freq: 240, q: 1.2, volume: 0.3, attack: 1.4, shape: 1.1 })
  noiseBurst({ dur: 2.4, type: 'lowpass', freq: 110, volume: 0.25, attack: 1.0, shape: 1.2 })
}

/** The brazier taking fire again: a soft roar of flame and a bright note. */
export function kindle() {
  noiseBurst({ dur: 0.7, type: 'lowpass', freq: 900, volume: 0.22, attack: 0.05, shape: 1.6 })
  ;[523.25, 783.99].forEach((f, i) => setTimeout(() => pluck(f, 0.06), 60 + i * 90))
}

/** Picking up a knife: a thin ring of stone and copper. */
export function knifeShing() {
  noiseBurst({ dur: 0.18, type: 'highpass', freq: 4200, volume: 0.08, attack: 0.002, shape: 2 })
  pluck(1567.98, 0.06)
}

/** A knife driven into the serpent: a thud, and his hiss. */
export function stab() {
  noiseBurst({ dur: 0.18, type: 'lowpass', freq: 260, volume: 0.4, attack: 0.002, shape: 3 })
  setTimeout(() => noiseBurst({ dur: 0.8, type: 'highpass', freq: 3000, volume: 0.1, attack: 0.05, shape: 1.6 }), 90)
}

// ------------------------------------------------------------------ the Tomb of Osiris
/** Set's wind rising off the desert and blowing through. */
export function sandGust() {
  noiseBurst({ dur: 4.2, type: 'bandpass', freq: 700, q: 0.8, volume: 0.22, attack: 1.3, shape: 1.0 })
  noiseBurst({ dur: 3.8, type: 'highpass', freq: 2600, volume: 0.06, attack: 1.4, shape: 1.2 })
}

/** A granite portcullis grinding in its grooves and settling. */
export function gateSlam() {
  noiseBurst({ dur: 0.9, type: 'lowpass', freq: 180, volume: 0.35, attack: 0.3, shape: 1.4 })
  setTimeout(() => noiseBurst({ dur: 0.25, type: 'lowpass', freq: 120, volume: 0.45, attack: 0.002, shape: 3 }), 650)
}

/** Lifting a piece of the god from its shrine: a soft, low note. */
export function relicTake() {
  pluck(392.0, 0.07)
  setTimeout(() => pluck(587.33, 0.05), 120)
}

/** The lament of Isis and Nephthys: two voices falling together in a minor key. */
export function lament() {
  const a = [440, 415.3, 392, 349.23, 329.63, 293.66],
    b = [293.66, 277.18, 261.63, 233.08, 220, 196]
  a.forEach((f, i) => setTimeout(() => pluck(f, 0.07), i * 420))
  b.forEach((f, i) => setTimeout(() => pluck(f, 0.06), i * 420 + 200))
}

// ------------------------------------------------------------------ the Pyramid of Unas
/** Sand beginning to pour from a slot in the ceiling: a soft, dry hiss. */
export function sandPour() {
  noiseBurst({ dur: 1.4, type: 'highpass', freq: 3800, volume: 0.05, attack: 0.3, shape: 1.3 })
}

/** Lifting a jar of sacred oil: two clear notes. */
export function oilTake() {
  pluck(659.25, 0.06)
  setTimeout(() => pluck(987.77, 0.05), 110)
}

// ------------------------------------------------------------------ the Hill of Tara
/** A plate trodden: stone grinding on stone, then a high clear note as the moonlight lies down across the ditch. */
export function beamLight(group = 1) {
  noiseBurst({ dur: 0.3, type: 'lowpass', freq: 300, volume: 0.25, attack: 0.01, shape: 2 })
  setTimeout(() => pluck(group === 1 ? 1046.5 : 1174.66, 0.06), 120)
  setTimeout(() => pluck(group === 1 ? 1567.98 : 1760, 0.04), 260)
}

/** An earthen bank collapsing into its ditch. */
export function bankFall() {
  noiseBurst({ dur: 0.7, type: 'lowpass', freq: 220, volume: 0.4, attack: 0.01, shape: 1.6 })
  setTimeout(() => noiseBurst({ dur: 0.3, type: 'bandpass', freq: 900, volume: 0.12, attack: 0.01, shape: 2 }), 180)
}

/** Taking up one of the Four Treasures. */
export function treasureTake(kind) {
  const n = kind === 'spear' ? [392, 587.33, 783.99] : [440, 659.25, 880]
  n.forEach((f, i) => setTimeout(() => pluck(f, 0.06), i * 110))
}

// ------------------------------------------------------------------ the Great Hall of the Dagda
/**
 * One of the Dagda's three strains on the harp: Goltraí, falling and minor (sorrow); Geantraí, quick and rising (joy);
 * Suantraí, slow and low (sleep).
 */
export function harpStrain(kind, volume = 0.12) {
  if (!ctx || ctx.state !== 'running') return
  const A = 220
  const tune = [
    [
      [12, 0],
      [10, 260],
      [8, 520],
      [7, 780],
      [3, 1100],
    ],
    [
      [7, 0],
      [11, 110],
      [14, 220],
      [19, 330],
      [16, 440],
      [19, 550],
    ],
    [
      [0, 0],
      [7, 520],
      [4, 1040],
      [0, 1560],
    ],
  ][kind]
  for (const [semi, at] of tune)
    setTimeout(() => pluck(A * Math.pow(2, semi / 12), volume * (kind === 2 ? 0.8 : 1)), at)
}

/** Taking the harp down from its peg: a soft run up the strings. */
export function harpTake() {
  ;[0, 4, 7, 12, 16].forEach((s, i) => setTimeout(() => pluck(330 * Math.pow(2, s / 12), 0.06), i * 70))
}

/** A standing stone answering its strain: a deep hum and a bright note. */
export function stoneWake(kind) {
  noiseBurst({ dur: 0.6, type: 'lowpass', freq: 140, volume: 0.25, attack: 0.05, shape: 1.6 })
  setTimeout(() => pluck([523.25, 659.25, 392][kind], 0.08), 150)
}

/** Broth boiling up through a grate. */
export function brothBoil() {
  noiseBurst({ dur: 0.5, type: 'bandpass', freq: 500, volume: 0.07, attack: 0.03, shape: 1.8 })
}

// ------------------------------------------------------------------ the Sea of Moyle
/** The gale coming down the strait: a long low howl with a whistle over it. */
export function galeHowl() {
  noiseBurst({ dur: 4.6, type: 'bandpass', freq: 380, q: 1.2, volume: 0.24, attack: 1.2, shape: 1.0 })
  noiseBurst({ dur: 4.0, type: 'bandpass', freq: 1800, q: 6, volume: 0.05, attack: 1.5, shape: 1.2 })
}

/** Thin ice giving way. */
export function iceCrack() {
  noiseBurst({ dur: 0.18, type: 'highpass', freq: 2500, volume: 0.16, attack: 0.002, shape: 3 })
  setTimeout(() => noiseBurst({ dur: 0.35, type: 'bandpass', freq: 1200, volume: 0.1, attack: 0.01, shape: 2.5 }), 60)
}

/** An icicle snapping off, or bursting on the rock. */
export function icicleSnap() {
  noiseBurst({ dur: 0.12, type: 'highpass', freq: 4000, volume: 0.12, attack: 0.001, shape: 3 })
  pluck(1760, 0.03)
}

/** A silver feather taken up: a cold bright run of notes. */
export function featherTake() {
  ;[0, 3, 7, 10].forEach((s, i) => setTimeout(() => pluck(880 * Math.pow(2, s / 12), 0.05), i * 80))
}

/** A whooper swan's call: two soft bugled notes. */
export function swanCall() {
  if (!ctx || ctx.state !== 'running') return
  const now = ctx.currentTime
  ;[
    [587.33, 0],
    [698.46, 0.32],
  ].forEach(([f, at]) => {
    const o = ctx.createOscillator()
    o.type = 'triangle'
    o.frequency.setValueAtTime(f * 0.94, now + at)
    o.frequency.linearRampToValueAtTime(f, now + at + 0.08)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, now + at)
    g.gain.linearRampToValueAtTime(0.06, now + at + 0.04)
    g.gain.exponentialRampToValueAtTime(0.0001, now + at + 0.3)
    o.connect(g).connect(ctx.destination)
    o.start(now + at)
    o.stop(now + at + 0.35)
  })
}

/** The children of Lir singing in the storm: four voices, slow and sad, in a minor key. */
export function swanSong(volume = 0.07) {
  if (!ctx || ctx.state !== 'running') return
  const now = ctx.currentTime
  const line = [
    [440, 0, 1.2],
    [392, 1.2, 0.8],
    [349.23, 2.0, 1.2],
    [329.63, 3.2, 0.8],
    [293.66, 4.0, 2.4],
  ]
  for (const [mul, delay] of [
    [1, 0],
    [0.75, 0.02],
    [0.5, 0.04],
    [1.5, 0.03],
  ]) {
    for (const [f, at, dur] of line) {
      const t0 = now + at + delay
      const o = ctx.createOscillator()
      o.type = 'sine'
      o.frequency.value = f * mul
      const vib = ctx.createOscillator(),
        vg = ctx.createGain()
      vib.frequency.value = 4.6
      vg.gain.value = f * mul * 0.01
      vib.connect(vg).connect(o.frequency)
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.0001, t0)
      g.gain.linearRampToValueAtTime(volume * (mul === 1 ? 1 : 0.5), t0 + 0.25)
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 0.3)
      o.connect(g).connect(ctx.destination)
      o.start(t0)
      vib.start(t0)
      o.stop(t0 + dur + 0.35)
      vib.stop(t0 + dur + 0.35)
    }
  }
}

// ------------------------------------------------------------------ the Forge of Culann
/** The bellows pumped: a great breath of air and the fire roaring up. */
export function bellowsPump() {
  noiseBurst({ dur: 0.7, type: 'lowpass', freq: 500, volume: 0.22, attack: 0.05, shape: 1.6 })
  setTimeout(
    () => noiseBurst({ dur: 1.2, type: 'bandpass', freq: 220, q: 0.8, volume: 0.16, attack: 0.2, shape: 1.4 }),
    150,
  )
}

/** Molten slag striking stone or iron. */
export function slagHiss() {
  noiseBurst({ dur: 0.35, type: 'highpass', freq: 3000, volume: 0.06, attack: 0.005, shape: 2.2 })
}

/** The hound's growl as it crouches, and its bay as it lunges. */
export function houndGrowl() {
  noiseBurst({ dur: 0.5, type: 'bandpass', freq: 120, q: 3, volume: 0.22, attack: 0.05, shape: 1.3 })
}
export function houndBay() {
  if (!ctx || ctx.state !== 'running') return
  const now = ctx.currentTime
  const o = ctx.createOscillator()
  o.type = 'sawtooth'
  o.frequency.setValueAtTime(180, now)
  o.frequency.linearRampToValueAtTime(260, now + 0.08)
  o.frequency.exponentialRampToValueAtTime(140, now + 0.4)
  const f = ctx.createBiquadFilter()
  f.type = 'lowpass'
  f.frequency.value = 900
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, now)
  g.gain.linearRampToValueAtTime(0.08, now + 0.04)
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.45)
  o.connect(f).connect(g).connect(ctx.destination)
  o.start(now)
  o.stop(now + 0.5)
}

/** Iron laid on the anvil, or the smith's hammer on it. */
export function anvilRing(volume = 0.1) {
  clang(volume)
  setTimeout(() => pluck(1318.5, 0.03), 20)
}
