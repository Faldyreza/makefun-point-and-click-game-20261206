// audio.js — suara prosedural WebAudio, tanpa file audio: ombak, angin badai,
// denting saat mengambil benda, desis api saat lampu menyala. Mulai setelah
// interaksi pertama (aturan autoplay browser). M untuk bisu.
(function () {
  'use strict';

  var ctx = null;
  var master = null;
  var muted = false;
  var started = false;

  function ensure() {
    if (ctx) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
    } catch (e) { ctx = null; }
  }

  function noiseBuffer(seconds) {
    var len = Math.floor(ctx.sampleRate * seconds);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0);
    var last = 0;
    for (var i = 0; i < len; i++) {
      var white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02; // brown-ish
      d[i] = last * 3.2;
    }
    return buf;
  }

  function startAmbient() {
    if (!ctx || started) return;
    started = true;
    // Ombak: noise rendah dengan LFO pelan
    var waves = ctx.createBufferSource();
    waves.buffer = noiseBuffer(4);
    waves.loop = true;
    var waveFilter = ctx.createBiquadFilter();
    waveFilter.type = 'lowpass';
    waveFilter.frequency.value = 320;
    var waveGain = ctx.createGain();
    waveGain.gain.value = 0.16;
    var lfo = ctx.createOscillator();
    lfo.frequency.value = 0.09;
    var lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.08;
    lfo.connect(lfoGain);
    lfoGain.connect(waveGain.gain);
    waves.connect(waveFilter);
    waveFilter.connect(waveGain);
    waveGain.connect(master);
    waves.start();
    lfo.start();

    // Angin: noise bandpass, tiupan berubah-ubah
    var wind = ctx.createBufferSource();
    wind.buffer = noiseBuffer(3);
    wind.loop = true;
    wind.playbackRate.value = 0.7;
    var windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 480;
    windFilter.Q.value = 0.6;
    var windGain = ctx.createGain();
    windGain.gain.value = 0.05;
    var wlfo = ctx.createOscillator();
    wlfo.frequency.value = 0.13;
    var wlfoGain = ctx.createGain();
    wlfoGain.gain.value = 0.035;
    wlfo.connect(wlfoGain);
    wlfoGain.connect(windGain.gain);
    wind.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(master);
    wind.start();
    wlfo.start();
  }

  function blip(freq, dur, type, vol, when) {
    if (!ctx || muted) return;
    var t0 = ctx.currentTime + (when || 0);
    var o = ctx.createOscillator();
    o.type = type || 'sine';
    o.frequency.value = freq;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol || 0.2, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g);
    g.connect(master);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  }

  function chime() { // benda diambil
    blip(880, 0.25, 'triangle', 0.22);
    blip(1318, 0.35, 'triangle', 0.16, 0.07);
  }
  function tick() { blip(660, 0.07, 'square', 0.08); }
  function thud() { // pintu / peti
    blip(140, 0.18, 'sine', 0.3);
    blip(90, 0.22, 'sine', 0.22, 0.03);
  }
  function unlock() {
    blip(520, 0.12, 'triangle', 0.2);
    blip(780, 0.2, 'triangle', 0.2, 0.09);
  }
  function flame() { // lampu menyala: desis + nada hangat naik
    if (!ctx || muted) return;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer(1.5);
    src.loop = true;
    var f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 1800;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.4);
    g.gain.exponentialRampToValueAtTime(0.03, ctx.currentTime + 2.5);
    src.connect(f); f.connect(g); g.connect(master);
    src.start();
    src.stop(ctx.currentTime + 2.6);
    blip(220, 0.8, 'sine', 0.14);
    blip(330, 0.9, 'sine', 0.12, 0.15);
    blip(440, 1.1, 'sine', 0.1, 0.3);
  }
  function gull() { // teriakan camar sesekali (dipanggil game.js)
    if (!ctx || muted) return;
    var t0 = ctx.currentTime;
    var o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(1400, t0);
    o.frequency.exponentialRampToValueAtTime(900, t0 + 0.18);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.06, t0 + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.2);
    o.connect(g); g.connect(master);
    o.start(t0); o.stop(t0 + 0.25);
  }

  function setMuted(m) {
    muted = m;
    if (master) master.gain.value = m ? 0 : 0.5;
  }

  window.LAMPU_AUDIO = {
    ensure: ensure, startAmbient: startAmbient,
    chime: chime, tick: tick, thud: thud, unlock: unlock,
    flame: flame, gull: gull, setMuted: setMuted,
  };
})();
