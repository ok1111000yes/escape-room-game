// The Tideglass Room — synthesized sound, WebAudio only, no assets.
// Rain and sea are filtered noise; UI sounds are short oscillator blips.
(function (root) {
  'use strict';

  var ctx = null;
  var master = null;
  var rainNodes = null;
  var muted = false;

  function ensureContext() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    var AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.9;
    master.connect(ctx.destination);
    return ctx;
  }

  function noiseBuffer(seconds) {
    var length = Math.floor(ctx.sampleRate * seconds);
    var buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    var data = buffer.getChannelData(0);
    var last = 0;
    for (var i = 0; i < length; i += 1) {
      var white = Math.random() * 2 - 1;
      // Slight brown tilt so the rain sounds soft, not hissy.
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    return buffer;
  }

  function startRain() {
    if (!ensureContext() || rainNodes) return;
    var source = ctx.createBufferSource();
    source.buffer = noiseBuffer(4);
    source.loop = true;
    var filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    var gain = ctx.createGain();
    gain.gain.value = 0.0;
    gain.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 2.5);
    // Slow swell, like waves under the tower.
    var lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    var lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.05;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start();
    lfo.start();
    rainNodes = { source: source, gain: gain, lfo: lfo };
  }

  function tone(freq, duration, type, volume, delay, slideTo) {
    if (!ensureContext()) return;
    var start = ctx.currentTime + (delay || 0);
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume || 0.18, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  }

  function noiseBurst(duration, filterFreq, volume, delay) {
    if (!ensureContext()) return;
    var start = ctx.currentTime + (delay || 0);
    var source = ctx.createBufferSource();
    source.buffer = noiseBuffer(Math.max(0.1, duration));
    var filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    var gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(start);
    source.stop(start + duration + 0.05);
  }

  var sounds = {
    click: function () { tone(660, 0.07, 'triangle', 0.12); },
    key: function (digit) { tone(520 + Number(digit) * 40, 0.09, 'square', 0.05); },
    buzz: function () { tone(140, 0.28, 'sawtooth', 0.12, 0, 110); },
    unlock: function () {
      noiseBurst(0.08, 2400, 0.25);
      tone(880, 0.16, 'triangle', 0.16, 0.06);
      tone(1320, 0.22, 'triangle', 0.14, 0.16);
    },
    clunk: function () {
      tone(90, 0.22, 'sine', 0.4, 0, 55);
      noiseBurst(0.12, 500, 0.2);
    },
    ring: function (index) { tone(440 + index * 110, 0.14, 'sine', 0.16); noiseBurst(0.05, 3000, 0.1); },
    pickup: function () { tone(740, 0.1, 'triangle', 0.14); tone(1100, 0.14, 'triangle', 0.12, 0.07); },
    thunder: function () { noiseBurst(1.6, 120, 0.5); noiseBurst(0.9, 300, 0.25, 0.15); },
    flare: function () {
      tone(523, 0.5, 'sine', 0.16);
      tone(784, 0.6, 'sine', 0.16, 0.12);
      tone(1046, 0.9, 'sine', 0.18, 0.24);
    },
    door: function () {
      noiseBurst(0.5, 700, 0.2);
      tone(196, 0.7, 'triangle', 0.2, 0.1, 262);
      tone(392, 0.9, 'triangle', 0.16, 0.35);
    }
  };

  function play(name, arg) {
    if (sounds[name]) sounds[name](arg);
  }

  function toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.9;
    return muted;
  }

  root.TGAudio = {
    startRain: startRain,
    play: play,
    toggleMute: toggleMute,
    isMuted: function () { return muted; }
  };
})(typeof self !== 'undefined' ? self : this);
