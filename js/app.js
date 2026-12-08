/*
 * app.js — starts the page.
 *
 * - Holds the shared "state": the chosen mode, key and the generated scale.
 * - Saves the student's choices in this browser, so they are remembered next visit.
 * - Switches between the 4 tabs.
 * - Tells every tab to update when Generate / Regenerate is clicked.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'guitarLessons.v1';

  // Shared state. "scale" stays empty until Generate is clicked.
  GL.state = { modeIndex: 0, letter: 0, acc: 0, wasGenerated: false, scale: null };

  // Load saved choices from this browser (if any).
  function loadState() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!saved) return;
      if (saved.modeIndex >= 0 && saved.modeIndex <= 6) GL.state.modeIndex = saved.modeIndex;
      if (saved.letter >= 0 && saved.letter <= 6) GL.state.letter = saved.letter;
      if (saved.acc >= -1 && saved.acc <= 1) GL.state.acc = saved.acc;
      GL.state.wasGenerated = !!saved.wasGenerated;
    } catch (e) { /* Saving is optional; ignore problems. */ }
  }

  // Save choices in this browser only (nothing is sent anywhere).
  GL.saveState = function () {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        modeIndex: GL.state.modeIndex,
        letter: GL.state.letter,
        acc: GL.state.acc,
        wasGenerated: !!GL.state.scale
      }));
    } catch (e) { /* Private browsing can block saving; that's fine. */ }
  };

  // Called after Generate / Regenerate: every tab redraws for the new scale.
  GL.onScaleChanged = function () {
    GL.ComingSoonTabs.render();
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
    GL.ComingSoonTabs.render();
    GL.ChooseTab.init();
  });
})();
