/*
 * app.js — starts the page.
 *
 * - Holds the shared "state": the chosen mode, key, the generated scale and
 *   the practice settings (tempo, notes per beat, metronome, note labels).
 * - Saves the student's choices in this browser, so they are remembered next visit.
 * - Switches between the 4 tabs.
 * - Tells every tab to update when Generate / Regenerate is clicked.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'guitarLessons.v1';

  // Shared state. "scale" stays empty until Generate is clicked.
  // tempo = beats per minute; notesPerBeat = 1, 2, 3 or 4; labels = 'name' or 'degree'.
  GL.state = { modeIndex: 0, letter: 0, acc: 0, wasGenerated: false, scale: null,
               tempo: 80, notesPerBeat: 1, metronome: true, labels: 'name', timerMinutes: 20, sevenths: false, testSevenths: false };

  // Load saved choices from this browser (if any).
  function loadState() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!saved) return;
      if (saved.modeIndex >= 0 && saved.modeIndex <= 6) GL.state.modeIndex = saved.modeIndex;
      if (saved.letter >= 0 && saved.letter <= 6) GL.state.letter = saved.letter;
      if (saved.acc >= -1 && saved.acc <= 1) GL.state.acc = saved.acc;
      GL.state.wasGenerated = !!saved.wasGenerated;
      if (GL.Settings.TEMPOS.indexOf(saved.tempo) >= 0) GL.state.tempo = saved.tempo;
      if ([1, 2, 3, 4].indexOf(saved.notesPerBeat) >= 0) GL.state.notesPerBeat = saved.notesPerBeat;
      if (typeof saved.metronome === 'boolean') GL.state.metronome = saved.metronome;
      if (saved.labels === 'name' || saved.labels === 'degree') GL.state.labels = saved.labels;
      if (typeof saved.sevenths === 'boolean') GL.state.sevenths = saved.sevenths;
      if (typeof saved.testSevenths === 'boolean') GL.state.testSevenths = saved.testSevenths;
      if (saved.timerMinutes >= 1 && saved.timerMinutes <= 120) GL.state.timerMinutes = saved.timerMinutes;
    } catch (e) { /* Saving is optional; ignore problems. */ }
  }

  // Save choices in this browser only (nothing is sent anywhere).
  GL.saveState = function () {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        modeIndex: GL.state.modeIndex,
        letter: GL.state.letter,
        acc: GL.state.acc,
        wasGenerated: !!GL.state.scale,
        tempo: GL.state.tempo,
        notesPerBeat: GL.state.notesPerBeat,
        metronome: GL.state.metronome,
        labels: GL.state.labels,
        timerMinutes: GL.state.timerMinutes,
        sevenths: GL.state.sevenths,
        testSevenths: GL.state.testSevenths
      }));
    } catch (e) { /* Private browsing can block saving; that's fine. */ }
  };

  // Called after Generate / Regenerate: every tab redraws for the new scale.
  GL.onScaleChanged = function () {
    GL.Player.stop();
    GL.ScaleTab.render();
    GL.ChordTab.render();
    GL.TestTab.render();
  };

  /* ---------------- Tabs ---------------- */

  function setupTabs() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
    function show(tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { show(tab); });
      // Left/Right arrow keys move between tabs.
      tab.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        var next = tabs[(i + d + tabs.length) % tabs.length];
        show(next);
        next.focus();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    loadState();
    setupTabs();
    GL.ScaleTab.init();
    GL.ChordTab.render();
    GL.TestTab.render();
    GL.ChooseTab.init();
  });
})();
