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

export function lyrePhrase(volume = 0.16) {
  if (!ctx || ctx.state !== 'running') return
  const start = Math.floor(Math.random() * 4)
  const steps = [0, 2, 4, Math.random() < 0.5 ? 3 : 5]
  steps.forEach((s, i) =>
    setTimeout(() => pluck(DORIAN[Math.min(DORIAN.length - 1, start + s)], volume * (1 - i * 0.12)), i * 420),
  )
}

export function lyreLament(volume = 0.2) {
  if (!ctx || ctx.state !== 'running') return
  ;[7, 5, 4, 2, 0].forEach((n, i) => setTimeout(() => pluck(DORIAN[n], volume), i * 300))
}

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

export function hiss() {
  noiseBurst({ dur: 0.9, type: 'highpass', freq: 3500, volume: 0.12, attack: 0.15, shape: 1.5 })
}

export function stoneCrack() {
  noiseBurst({ dur: 0.5, type: 'lowpass', freq: 500, volume: 0.5, attack: 0.005, shape: 4 })
  setTimeout(() => noiseBurst({ dur: 0.7, type: 'bandpass', freq: 1200, q: 2, volume: 0.25, shape: 2 }), 120)
}

export function waves(seconds = 3) {
  for (let i = 0; i < seconds / 1.5; i++) {
    setTimeout(
      () => noiseBurst({ dur: 1.8, type: 'lowpass', freq: 650, volume: 0.22, attack: 0.6, shape: 1.2 }),
      i * 1500,
    )
  }
}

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

export function whoosh() {
  noiseBurst({ dur: 0.8, type: 'lowpass', freq: 400, volume: 0.25, attack: 0.04, shape: 2 })
}

export function sirenPhrase(volume = 0.15) {
  if (!ctx || ctx.state !== 'running') return
  const now = ctx.currentTime
  const scale = [587.33, 523.25, 466.16, 440, 392, 349.23]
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

export function roar() {
  noiseBurst({ dur: 2.2, type: 'lowpass', freq: 300, volume: 0.35, attack: 0.3, shape: 1.5 })
}

export function gurgle() {
  noiseBurst({ dur: 2.5, type: 'bandpass', freq: 180, volume: 0.25, attack: 0.6, shape: 1 })
}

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

export function snapThread() {
  noiseBurst({ dur: 0.12, type: 'highpass', freq: 2500, volume: 0.3, attack: 0.002, shape: 3 })
  pluck(880, 0.08)
}

export function skitter() {
  noiseBurst({ dur: 0.18, type: 'bandpass', freq: 3800, volume: 0.06, attack: 0.01, shape: 2 })
}

export function strike() {
  noiseBurst({ dur: 0.25, type: 'lowpass', freq: 600, volume: 0.35, attack: 0.002, shape: 3 })
  pluck(110, 0.12)
}

export function chime(group = 0) {
  const base = group ? 659.25 : 880
  ;[1, 1.5, 2].forEach((m, i) => setTimeout(() => pluck(base * m, 0.07), i * 70))
}

export function hissBreath() {
  noiseBurst({ dur: 1.4, type: 'bandpass', freq: 1800, volume: 0.12, attack: 0.08, shape: 1.2 })
}

export function rumble() {
  noiseBurst({ dur: 1.8, type: 'lowpass', freq: 90, volume: 0.4, attack: 0.3, shape: 1.3 })
}

export function creak() {
  noiseBurst({ dur: 0.35, type: 'bandpass', freq: 420, volume: 0.06, attack: 0.05, shape: 2 })
}

export function devour() {
  noiseBurst({ dur: 0.6, type: 'lowpass', freq: 160, volume: 0.3, attack: 0.05, shape: 1.5 })
  setTimeout(() => noiseBurst({ dur: 0.08, type: 'highpass', freq: 1800, volume: 0.25, attack: 0.002, shape: 3 }), 380)
}

export function inkZap() {
  pluck(1046, 0.05)
  noiseBurst({ dur: 0.5, type: 'bandpass', freq: 2600, volume: 0.06, attack: 0.02, shape: 1.5 })
}
