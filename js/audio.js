/*
 * audio.js — all the sounds: the guitar-like notes, the metronome click,
 * the timer chime, and the "player" that plays a list of notes in time.
 *
 * No sound files are used. The browser's built-in sound engine (Web Audio)
 * makes every sound on the spot.
 *
 * The guitar sound uses the "Karplus-Strong" method, a classic trick:
 *   1. Start with a tiny burst of random noise (like the pick hitting the string).
 *   2. Repeat that burst over and over, each time averaging neighbouring
 *      samples and making it a little quieter.
 *   The repeating makes a pitch, and the averaging makes it mellow and fade,
 *   just like a real plucked string.
 */
(function () {
  'use strict';

  var ctx = null;          // the browser's sound engine (created on first use)
  var master = null;       // overall volume
  var cache = {};          // ready-made note sounds, by pitch

  // Browsers only allow sound after the user clicks something, so this is
  // called from button clicks.
  function ensure() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.8;
      var tone = ctx.createBiquadFilter();   // soften the very top end
      tone.type = 'lowpass';
      tone.frequency.value = 5000;
      master.connect(tone);
      tone.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // Frequency in Hz of a pitch number (midi 69 = A at 440 Hz; each +1 = one half step).
  function freqOf(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }

  /*
   * Make (once) the sound of a plucked string at this pitch, using Karplus-Strong.
   * Returns { buffer, rate }. "rate" is a tiny speed correction so the pitch is exact,
   * because the repeat length has to be a whole number of samples.
   */
  function pluckSound(midi) {
    if (cache[midi]) return cache[midi];
    var sr = ctx.sampleRate;
    var freq = freqOf(midi);
    var period = Math.max(2, Math.round(sr / freq));       // samples per repeat
    var length = Math.floor(sr * 2.4);                     // 2.4 seconds of sound
    var buffer = ctx.createBuffer(1, length, sr);
    var d = buffer.getChannelData(0);

    // 1. The pick: a short burst of slightly smoothed noise.
    var prev = 0;
    for (var i = 0; i < period; i++) {
      var noise = Math.random() * 2 - 1;
      prev = prev * 0.4 + noise * 0.6;
      d[i] = prev;
    }
    // 2. The string: repeat, averaging two neighbouring samples and fading slightly.
    var keep = 0.996;
    for (i = period; i < length; i++) {
      var before = i - period - 1 >= 0 ? d[i - period - 1] : 0;
      d[i] = keep * 0.5 * (d[i - period] + before);
    }
    // Remove any constant offset, then make all notes a similar loudness.
    var mean = 0, peak = 0;
    for (i = 0; i < length; i++) mean += d[i];
    mean /= length;
    for (i = 0; i < length; i++) { d[i] -= mean; peak = Math.max(peak, Math.abs(d[i])); }
    for (i = 0; i < length; i++) d[i] = d[i] / (peak || 1) * 0.6;

    // The averaging step adds half a sample to the repeat length; correct the pitch.
    var actualFreq = sr / (period + 0.5);
    cache[midi] = { buffer: buffer, rate: freq / actualFreq };
    return cache[midi];
  }

  var live = [];   // sounds currently scheduled, so Stop can silence them

  /*
   * Play one guitar note.
   * midi = pitch, when = start time (in the sound engine's clock), ring = seconds to let it ring.
   */
  function pluck(midi, when, ring, volume) {
    if (!ensure()) return;
    var s = pluckSound(midi);
    var src = ctx.createBufferSource();
    src.buffer = s.buffer;
    src.playbackRate.value = s.rate;
    var g = ctx.createGain();
    var t = Math.max(when || 0, ctx.currentTime);
    var r = ring || 1.6;
    g.gain.setValueAtTime(volume || 0.9, t);
    g.gain.setValueAtTime(volume || 0.9, t + r * 0.6);
    g.gain.exponentialRampToValueAtTime(0.001, t + r);
    src.connect(g);
    g.connect(master);
    src.start(t);
    src.stop(t + r + 0.05);
    live.push(src);
    src.onended = function () { live = live.filter(function (x) { return x !== src; }); };
  }

  // Metronome click: a short "tick". The first beat of each bar is higher.
  function click(when, accent) {
    if (!ensure()) return;
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.frequency.value = accent ? 1600 : 1100;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(accent ? 0.5 : 0.32, when + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.05);
    osc.connect(g);
    g.connect(master);
    osc.start(when);
    osc.stop(when + 0.06);
    live.push(osc);
    osc.onended = function () { live = live.filter(function (x) { return x !== osc; }); };
  }

  GL.Sound = {
    ensure: ensure,

    // Play one note right now (used when a note on a fretboard is clicked).
    note: function (midi) {
      if (!ensure()) return;
      pluck(midi, ctx.currentTime + 0.01, 1.6);
    },

    // Strum several notes, low to high, a few milliseconds apart (for chords).
    strum: function (midis, when) {
      if (!ensure()) return;
      var t = when || ctx.currentTime + 0.02;
      midis.slice().sort(function (a, b) { return a - b; }).forEach(function (m, i) {
        pluck(m, t + i * 0.03, 2.0, 0.6);
      });
    },

    // A gentle three-note chime (used when the practice timer finishes).
    chime: function () {
      if (!ensure()) return;
      var t = ctx.currentTime + 0.05;
      [76, 79, 84].forEach(function (m, i) { pluck(m, t + i * 0.25, 2.2, 0.8); });
    },

    stopAll: function () {
      live.forEach(function (s) { try { s.stop(); } catch (e) { /* already stopped */ } });
      live = [];
    },

    now: function () { return ctx ? ctx.currentTime : 0; },
    click: click,
    pluck: pluck
  };

  /*
   * GL.Player — plays a list of notes in time, at the chosen tempo and
   * notes per beat, with an optional metronome.
   *
   * Time per note = 60 seconds ÷ tempo (beats per minute) ÷ notes per beat.
   *   Example: 80 BPM, 2 notes per beat -> 60 ÷ 80 ÷ 2 = 0.375 seconds per note.
   * With the metronome on, one bar (4 clicks) counts you in before the first note.
   *
   * Only one thing plays at a time: starting a new one stops the old one.
   */
  var current = null;

  GL.Player = {
    // seq: list of items with a "midi" pitch, or "midis" (several pitches) for a strummed chord.
    // hooks: { onStep(item, index), onDone(), beatsPerItem }
    //   beatsPerItem (optional): how many beats each item lasts, e.g. 2 for chords.
    //   Without it, each item lasts one note (1 ÷ notes per beat).
    play: function (seq, hooks) {
      GL.Player.stop();
      if (!ensure() || !seq.length) return;
      hooks = hooks || {};
      var bpm = GL.state.tempo;
      var perBeat = GL.state.notesPerBeat;
      var beat = 60 / bpm;
      var noteLen = hooks.beatsPerItem ? beat * hooks.beatsPerItem : beat / perBeat;
      var useClick = GL.state.metronome;
      var countIn = useClick ? 4 : 0;
      var start = ctx.currentTime + 0.15;
      var first = start + countIn * beat;
      var timers = [];
      var me = { timers: timers, hooks: hooks };
      current = me;

      // Count-in clicks, then a click on every beat while the notes play.
      if (useClick) {
        var beats = countIn + Math.ceil(seq.length * noteLen / beat);
        for (var b = 0; b < beats; b++) click(start + b * beat, b % 4 === 0);
      }
      // Each note: schedule its sound now, and a timer to light it up on screen.
      var ring = Math.max(0.35, Math.min(1.6, noteLen * 2.2));
      seq.forEach(function (item, i) {
        var t = first + i * noteLen;
        if (item.midis) GL.Sound.strum(item.midis, t);
        else pluck(item.midi, t, ring);
        timers.push(setTimeout(function () {
          if (current === me && hooks.onStep) hooks.onStep(item, i);
        }, Math.max(0, (t - ctx.currentTime) * 1000)));
      });
      var end = first + seq.length * noteLen + 0.2;
      timers.push(setTimeout(function () {
        if (current === me) { current = null; if (hooks.onDone) hooks.onDone(); }
      }, (end - ctx.currentTime) * 1000));
    },

    stop: function () {
      if (!current) return;
      var was = current;
      current = null;
      was.timers.forEach(clearTimeout);
      GL.Sound.stopAll();
      if (was.hooks.onDone) was.hooks.onDone();
    },

    isPlaying: function () { return !!current; }
  };
})();
