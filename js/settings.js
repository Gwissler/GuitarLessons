/*
 * settings.js — the practice settings bar: tempo, notes per beat, metronome on/off.
 *
 * The same settings are shared by every "Play" button on the site. A bar can
 * appear in more than one place; changing one updates the others.
 */
(function () {
  'use strict';

  var TEMPOS = [60, 80, 100, 120, 140];   // beats per minute, in steps of 20
  var PER_BEAT = [
    { value: 1, label: '1 – Quarter notes' },
    { value: 2, label: '2 – Eighth notes' },
    { value: 3, label: '3 – Triplets' },
    { value: 4, label: '4 – Sixteenth notes' }
  ];

  // Put the current settings into every bar on the page.
  function syncAll() {
    document.querySelectorAll('.settings-bar').forEach(function (bar) {
      bar.querySelector('.set-tempo').value = String(GL.state.tempo);
      bar.querySelector('.set-perbeat').value = String(GL.state.notesPerBeat);
      bar.querySelector('.set-metronome').checked = !!GL.state.metronome;
    });
  }

  GL.Settings = {
    // Add a settings bar inside "container".
    render: function (container) {
      var bar = document.createElement('div');
      bar.className = 'settings-bar';
      bar.innerHTML =
        '<label class="field inline"><span>Tempo</span><select class="set-tempo">' +
        TEMPOS.map(function (t) { return '<option value="' + t + '">' + t + ' BPM</option>'; }).join('') +
        '</select></label>' +
        '<label class="field inline"><span>Notes per beat</span><select class="set-perbeat">' +
        PER_BEAT.map(function (p) { return '<option value="' + p.value + '">' + p.label + '</option>'; }).join('') +
        '</select></label>' +
        '<label class="check"><input type="checkbox" class="set-metronome"> Metronome</label>';
      container.appendChild(bar);

      bar.querySelector('.set-tempo').addEventListener('change', function (e) {
        GL.state.tempo = parseInt(e.target.value, 10); syncAll(); GL.saveState();
      });
      bar.querySelector('.set-perbeat').addEventListener('change', function (e) {
        GL.state.notesPerBeat = parseInt(e.target.value, 10); syncAll(); GL.saveState();
      });
      bar.querySelector('.set-metronome').addEventListener('change', function (e) {
        GL.state.metronome = e.target.checked; syncAll(); GL.saveState();
      });
      syncAll();
      return bar;
    },

    // "Label notes by: Note names / Scale numbers" switch.
    renderLabelSwitch: function (container) {
      var wrap = document.createElement('div');
      wrap.className = 'seg';
      wrap.setAttribute('role', 'group');
      wrap.setAttribute('aria-label', 'Label notes by');
      wrap.innerHTML = '<span class="seg-title">Label notes by</span>' +
        '<button type="button" data-v="name">Note names</button>' +
        '<button type="button" data-v="degree">Scale numbers</button>';
      function refresh() {
        document.querySelectorAll('.seg[aria-label="Label notes by"] button').forEach(function (b) {
          b.setAttribute('aria-pressed', b.dataset.v === GL.state.labels ? 'true' : 'false');
        });
      }
      wrap.querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () {
          GL.state.labels = b.dataset.v;
          refresh();
          GL.saveState();
          GL.Fretboard.redrawAll();
        });
      });
      container.appendChild(wrap);
      refresh();
      return wrap;
    },

    TEMPOS: TEMPOS,
    PER_BEAT: PER_BEAT
  };

  // A row of buttons where one is chosen at a time (used for Full / Triad / Pentatonic etc.).
  // options: [{ value, label }]; onChange(value)
  GL.segmented = function (title, options, value, onChange) {
    var wrap = document.createElement('div');
    wrap.className = 'seg';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', title);
    wrap.innerHTML = '<span class="seg-title">' + title + '</span>';
    options.forEach(function (o) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = o.label;
      b.setAttribute('aria-pressed', o.value === value ? 'true' : 'false');
      b.addEventListener('click', function () {
        wrap.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        onChange(o.value);
      });
      wrap.appendChild(b);
    });
    return wrap;
  };
})();
