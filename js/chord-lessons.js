/*
 * chord-lessons.js — Tab 3, "Chord lessons".
 *
 *  - Chord theory: how chords are built from the scale and why they are major, minor or diminished.
 *  - A switch between 3-note chords (triads) and 7th chords.
 *  - The 7 chords of the scale, in order, with their notes and each note's role. Each can be played.
 *  - Common chord progressions in this key, each with a Play button.
 *  - Chord charts for each chord: full chords, triads and inversions, up to fret 15.
 *
 * Chord shapes come from chord-shapes.js; the chords themselves from theory.js.
 */
(function () {
  'use strict';

  /*
   * Common progressions, written as scale-note numbers (0 = the 1 chord, 3 = the 4 chord ...).
   * They use the chords of the chosen scale, so the same progression sounds major in Ionian
   * and minor in Aeolian. The numerals shown come from the chosen mode.
   */
  var PROGRESSIONS = [
    { group: 'Rock & Blues', items: [
      { name: 'Three-chord rock', d: [0, 3, 4, 0] },
      { name: '12-bar blues', d: [0, 0, 0, 0, 3, 3, 0, 0, 4, 3, 0, 4] },
      { name: 'Rock turnaround', d: [0, 4, 3, 0] } ] },
    { group: 'Pop', items: [
      { name: 'The "four-chord" pop progression', d: [0, 4, 5, 3] },
      { name: 'Emotional pop (starts on the 6)', d: [5, 3, 0, 4] } ] },
    { group: 'Jazz', items: [
      { name: 'Two-five-one', d: [1, 4, 0] },
      { name: 'One-six-two-five turnaround', d: [0, 5, 1, 4] },
      { name: 'Three-six-two-five-one', d: [2, 5, 1, 4, 0] } ] },
    { group: "50's", items: [
      { name: 'Doo-wop (the "Stand By Me" pattern)', d: [0, 5, 3, 4] } ] },
    { group: 'Other common progressions', items: [
      { name: 'Canon (Pachelbel)', d: [0, 4, 5, 2, 3, 0, 3, 4] },
      { name: 'Descending (Andalusian-style)', d: [0, 6, 5, 4] },
      { name: 'Circle of chords (each step down a 5th)', d: [0, 3, 6, 2, 5, 1, 4, 0] } ] }
  ];

  // Notes to play for a chord: its first full shape, or a triad if there's no full shape.
  function chordMidis(chord) {
    var shape = GL.fullChordShapes(chord)[0] || GL.triadShapes(chord, 0)[0];
    return shape ? GL.shapeMidis(shape.frets) : [];
  }

  function $(id) { return document.getElementById(id); }

  var chosenChart = 0;   // which chord's charts are shown

  GL.ChordTab = {
    render: function () {
      var panel = $('panel-chords');
      var s = GL.state.scale;
      if (!s) {
        panel.innerHTML = '<h2>Chord lessons</h2><div class="placeholder">First choose a mode and key on ' +
          '<strong>Tab 1</strong>, then click <strong>Generate</strong>.</div>';
        return;
      }
      var sevenths = !!GL.state.sevenths;
      var chords = GL.scaleChords(s, sevenths);
      var triads = GL.scaleChords(s, false);
      var mode = s.mode;

      panel.innerHTML =
        '<h2>Chord lessons: ' + s.name + '</h2>' +
        '<article class="box" id="chord-theory"></article>' +
        '<div class="toolbar" id="chord-switch" style="margin-top:16px"></div>' +
        '<h3 style="margin-top:14px">The 7 chords of ' + s.name + ', from the 1 chord to the 7 chord</h3>' +
        '<div class="chord-grid" id="chord-cards"></div>' +
        '<article class="box" id="progressions" style="margin-top:18px"></article>' +
        '<article class="box" id="charts" style="margin-top:18px"></article>';

      /* ---- Chord theory ---- */
      var pattern = triads.map(function (c) {
        return '<span class="chip">' + c.numeral + '</span>';
      }).join(' ');
      $('chord-theory').innerHTML =
        '<h3>How chords are built (and why they work)</h3>' +
        '<p>A chord is 3 or more notes played together. To build the chords of a scale, start on any scale note, ' +
        'skip the next one, take the one after, skip again, take the next: <strong>notes 1, 3 and 5</strong>. ' +
        'This is called "stacking thirds". Add the 7th note too and you get a <strong>7th chord</strong>.</p>' +
        '<p>Because every chord uses only notes from the scale, all 7 chords belong together and sound right in this key.</p>' +
        '<table class="simple" style="max-width:640px"><thead><tr><th>Gap from root to 3rd</th><th>Gap from 3rd to 5th</th><th>Chord type</th></tr></thead><tbody>' +
        '<tr><td>4 half steps (major 3rd)</td><td>3 half steps</td><td><strong>Major</strong>: bright, happy</td></tr>' +
        '<tr><td>3 half steps (minor 3rd)</td><td>4 half steps</td><td><strong>minor</strong>: darker, sadder</td></tr>' +
        '<tr><td>3 half steps (minor 3rd)</td><td>3 half steps</td><td><strong>diminished</strong> (°): tense, unstable</td></tr>' +
        '</tbody></table>' +
        '<p style="margin-top:10px"><span class="label">' + mode.name + ' chord pattern:</span></p><div class="chips">' + pattern + '</div>' +
        '<p class="small muted">Upper-case numerals are major chords, lower-case are minor, and ° means diminished. ' +
        'A ♭ in front means the chord starts on a note one fret lower than in the major scale. ' +
        'For 7th chords: maj7 = major 7th, 7 = dominant 7th (bluesy), m7 = minor 7th, ' +
        'm7♭5 (ø) = half-diminished.</p>';

      /* ---- 3-note / 7th switch ---- */
      $('chord-switch').appendChild(GL.segmented('Show', [
        { value: false, label: '3-note chords (triads)' },
        { value: true, label: '7th chords' }
      ], sevenths, function (v) { GL.Player.stop(); GL.state.sevenths = v; GL.saveState(); GL.ChordTab.render(); }));

      /* ---- Chord cards ---- */
      var grid = $('chord-cards');
      chords.forEach(function (c, i) {
        var card = document.createElement('article');
        card.className = 'chord-card';
        var rows = c.notes.map(function (n, k) {
          return '<tr><td><strong>' + GL.noteName(n) + '</strong></td><td>' + c.roles[k] + '</td><td class="muted">scale note ' + c.scaleDegrees[k] + '</td></tr>';
        }).join('');
        card.innerHTML =
          '<p class="numeral chord-numeral">' + c.numeral + '</p>' +
          '<p class="chord-name">' + c.name + '</p>' +
          '<p class="small muted chord-type">' + c.qualityWord + '</p>' +
          '<table class="simple chord-notes"><tbody>' + rows + '</tbody></table>' +
          '<div class="chord-btns"><button class="btn btn-primary btn-small">▶ Play</button>' +
          '<button class="btn btn-small">Charts</button></div>';
        var btns = card.querySelectorAll('button');
        btns[0].addEventListener('click', function () { GL.Player.stop(); GL.Sound.strum(chordMidis(c)); });
        btns[1].addEventListener('click', function () {
          chosenChart = i;
          renderCharts();
          $('charts').scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        grid.appendChild(card);
      });

      /* ---- Progressions ---- */
      var prog = $('progressions');
      var sig = { group: 'Signature sound of ' + mode.name, items: [{ name: mode.signature.name, d: mode.signature.degrees }] };
      prog.innerHTML = '<h3>Common chord progressions in ' + s.name + '</h3>' +
        '<p class="small muted">A progression is a series of chords. These use the chords of your scale, so the same ' +
        'pattern sounds brighter in major-sounding modes and darker in minor ones. Each chord lasts 2 beats at the ' +
        'tempo set in the practice settings below.</p><div id="prog-settings"></div>';
      GL.Settings.render($('prog-settings'));
      PROGRESSIONS.concat([sig]).forEach(function (grp) {
        var h = document.createElement('h4');
        h.className = 'prog-group';
        h.textContent = grp.group;
        prog.appendChild(h);
        grp.items.forEach(function (p) {
          var row = document.createElement('div');
          row.className = 'prog-row';
          var chips = p.d.map(function (d) {
            return '<span class="prog-chord"><span class="numeral">' + chords[d].numeral + '</span>' + chords[d].name + '</span>';
          }).join('');
          row.innerHTML = '<div class="prog-name">' + p.name + '</div>' +
            '<div class="prog-chords">' + chips + '</div>' +
            '<button class="btn btn-small">▶ Play</button>';
          var btn = row.querySelector('button');
          var chipEls = row.querySelectorAll('.prog-chord');
          btn.addEventListener('click', function () {
            if (btn.dataset.playing === '1') { GL.Player.stop(); return; }
            var seq = p.d.map(function (d) { return { midis: chordMidis(chords[d]) }; });
            GL.Player.play(seq, {
              beatsPerItem: 2,
              onStep: function (item, k) {
                chipEls.forEach(function (el, j) { el.classList.toggle('active', j === k); });
              },
              onDone: function () {
                btn.dataset.playing = '';
                btn.textContent = '▶ Play';
                chipEls.forEach(function (el) { el.classList.remove('active'); });
              }
            });
            btn.dataset.playing = '1';
            btn.textContent = '■ Stop';
          });
          prog.appendChild(row);
        });
      });

      /* ---- Chord charts ---- */
      function renderCharts() {
        var c = chords[chosenChart];
        var t = triads[chosenChart];
        var box = $('charts');
        box.innerHTML =
          '<h3>Chord charts: ways to play each chord, up to the 15th fret</h3>' +
          '<p class="small muted">Read a chord chart like looking at the guitar standing up: the thick low E string is on the left. ' +
          '× = don\'t play that string, ○ = play it open. Each dot shows the note\'s role: R = root, 3 / ♭3 = the 3rd, ' +
          '5 / ♭5 = the 5th, 7 / ♭7 = the 7th. "5fr" means the chart starts at the 5th fret. Click a chart to hear it.</p>' +
          '<div class="toolbar" id="chart-pick"></div>' +
          '<h4 class="chart-group">Full chords: ' + c.name + '</h4>' +
          '<p class="small muted">The classic open and barre shapes, moved up the neck to start on ' + GL.noteName(c.root) + '.</p>' +
          '<div class="chart-grid" id="chart-full"></div>' +
          '<h4 class="chart-group">Triads: ' + t.name + ' (root position)</h4>' +
          '<p class="small muted">Just the 3 chord notes (root, 3rd, 5th) on 3 neighbouring strings, with the root at the bottom. ' +
          'Small, light shapes that are great for rhythm playing.' +
          (c.notes.length > 3 ? ' Triads use the 3 main notes of ' + c.name + ', so they are shown as ' + t.name + '.' : '') + '</p>' +
          '<div class="chart-grid" id="chart-triad"></div>' +
          '<h4 class="chart-group">Inversions: ' + t.name + '</h4>' +
          '<p class="small muted">The same 3 notes in a different order. 1st inversion puts the 3rd at the bottom; ' +
          '2nd inversion puts the 5th at the bottom. Inversions let you move between chords with very small hand movements.</p>' +
          '<div class="chart-grid" id="chart-inv"></div>';

        $('chart-pick').appendChild(GL.segmented('Chord', chords.map(function (ch, i) {
          return { value: i, label: ch.numeral + ' · ' + ch.name };
        }), chosenChart, function (i) { chosenChart = i; renderCharts(); }));

        function addCharts(target, shapes, chord, caption) {
          if (!shapes.length) {
            target.innerHTML = '<p class="small muted">No shapes of this kind fit between frets 0 and 15.</p>';
            return;
          }
          shapes.forEach(function (sh) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'chart-card';
            b.appendChild(GL.chordChart(sh, chord));
            var cap = document.createElement('span');
            cap.className = 'chart-cap';
            cap.innerHTML = caption(sh);
            b.appendChild(cap);
            b.addEventListener('click', function () { GL.Player.stop(); GL.Sound.strum(GL.shapeMidis(sh.frets)); });
            target.appendChild(b);
          });
        }
        function fretText(sh) { return sh.frets.map(function (f) { return f === null ? 'x' : f; }).join(' '); }
        addCharts($('chart-full'), GL.fullChordShapes(c), c, function (sh) {
          return '<strong>' + sh.name + '</strong><br>' + fretText(sh);
        });
        addCharts($('chart-triad'), GL.triadShapes(t, 0), t, function (sh) {
          return '<strong>' + sh.name + '</strong><br>' + fretText(sh);
        });
        var inv = GL.triadShapes(t, 1).concat(GL.triadShapes(t, 2));
        addCharts($('chart-inv'), inv, t, function (sh) {
          return '<strong>' + (sh.inversionName.indexOf('1st') === 0 ? '1st inversion' : '2nd inversion') + '</strong>, ' +
            sh.name + '<br>' + fretText(sh);
        });
      }
      if (chosenChart > 6) chosenChart = 0;
      renderCharts();
    }
  };
})();
