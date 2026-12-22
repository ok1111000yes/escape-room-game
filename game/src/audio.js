// audio.js — every sound is synthesised with WebAudio: rain, ticks, locks, one cat.
// No audio files, nothing loaded over the network. Two primitives do all the
// work: tone() for pitched blips with a soft attack, noiseBurst() for filtered
// noise (rattles, dials, thunder). The rain loop is pinkish noise through a
// lowpass, swelling on a slow LFO so the room never sounds quite the same twice.

let ctx = null;
let master = null;
let rainNodes = null;
let muted = false;

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.9;
}
export const isMuted = () => muted;

function ensureContext() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, { type = 'sine', dur = 0.15, gain = 0.16, slideTo = null, delay = 0 } = {}) {
  const ac = ensureContext(); if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(master);
  osc.start(t); osc.stop(t + dur + 0.05);
}

function noiseBurst({ dur = 0.12, gain = 0.14, filterFreq = 1800, type = 'bandpass', delay = 0 } = {}) {
  const ac = ensureContext(); if (!ac) return;
  const t = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buffer;
  const filter = ac.createBiquadFilter(); filter.type = type; filter.frequency.value = filterFreq;
  const g = ac.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t);
}

/** Looping rain: filtered noise with a slow swell, started on the first user gesture. */
export function startRain() {
  const ac = ensureContext(); if (!ac || rainNodes) return;
  const len = ac.sampleRate * 3;
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {           // pinkish noise, softened
    const white = Math.random() * 2 - 1;
    last = last * 0.72 + white * 0.28;
    data[i] = last * 1.6;
  }
  const src = ac.createBufferSource(); src.buffer = buffer; src.loop = true;
  const filter = ac.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 1400;
  const g = ac.createGain(); g.gain.value = 0.055;
  const lfo = ac.createOscillator(); lfo.frequency.value = 0.07;
  const lfoGain = ac.createGain(); lfoGain.gain.value = 0.018;
  lfo.connect(lfoGain).connect(g.gain);
  src.connect(filter).connect(g).connect(master);
  src.start(); lfo.start();
  rainNodes = { src, g };
}

const SOUNDS = {
  click:  () => tone(620, { type: 'triangle', dur: 0.06, gain: 0.08 }),
  beep:   () => tone(1180, { type: 'square', dur: 0.07, gain: 0.045 }),
  dial:   () => { noiseBurst({ dur: 0.05, gain: 0.1, filterFreq: 2600 }); tone(340, { type: 'triangle', dur: 0.05, gain: 0.05 }); },
  tick:   () => { noiseBurst({ dur: 0.03, gain: 0.07, filterFreq: 3400 }); noiseBurst({ dur: 0.03, gain: 0.05, filterFreq: 3000, delay: 0.16 }); },
  pickup: () => { tone(880, { type: 'triangle', dur: 0.12, gain: 0.1 }); tone(1318, { type: 'triangle', dur: 0.18, gain: 0.09, delay: 0.08 }); },
  rattle: () => { noiseBurst({ dur: 0.09, gain: 0.16, filterFreq: 900 }); noiseBurst({ dur: 0.07, gain: 0.12, filterFreq: 700, delay: 0.11 }); },
  creak:  () => tone(140, { type: 'sawtooth', dur: 0.4, gain: 0.035, slideTo: 96 }),
  buzz:   () => tone(150, { type: 'square', dur: 0.32, gain: 0.07 }),
  clunk:  () => { tone(82, { type: 'sine', dur: 0.34, gain: 0.3, slideTo: 52 }); noiseBurst({ dur: 0.1, gain: 0.14, filterFreq: 500, type: 'lowpass' }); },
  unlock: () => {
    noiseBurst({ dur: 0.06, gain: 0.12, filterFreq: 2200 });
    tone(660, { type: 'triangle', dur: 0.14, gain: 0.11, delay: 0.07 });
    tone(990, { type: 'triangle', dur: 0.22, gain: 0.11, delay: 0.16 });
  },
  meow:   () => tone(720, { type: 'sawtooth', dur: 0.42, gain: 0.045, slideTo: 980 }),
  purr:   () => { for (let i = 0; i < 7; i++) tone(58, { type: 'sine', dur: 0.09, gain: 0.12, delay: i * 0.11 }); },
  rain:   () => noiseBurst({ dur: 0.7, gain: 0.05, filterFreq: 1100, type: 'lowpass' }),
  thunder:() => noiseBurst({ dur: 1.6, gain: 0.16, filterFreq: 160, type: 'lowpass' }),
  win:    () => {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.5, gain: 0.12, delay: i * 0.14 }));
    noiseBurst({ dur: 0.8, gain: 0.05, filterFreq: 900, type: 'lowpass', delay: 0.1 });
  },
};

export function playSound(name) {
  if (muted) return;
  const fn = SOUNDS[name];
  if (fn) { try { fn(); } catch { /* audio is garnish, never a blocker */ } }
}
