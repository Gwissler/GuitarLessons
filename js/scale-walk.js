/*
 * scale-walk.js — the Tab 1 fretboard and "walk the scale" with sheet music.
 *
 * Shows the scale on a fretboard up to the 12th fret, as the Full scale,
 * the Triad (notes 1, 3, 5) or the Pentatonic (5-note) scale.
 *
 * "Walk the scale" goes up the neck one position at a time:
 *   First position = frets 0–4, then frets 5–8, then frets 9–12.
 * In each position the notes are played from the lowest to the highest
 * pitch, and each note is shown on the treble-clef staff as it plays.
 */
(function () {
  'use strict';

  var POSITIONS = [
    { from: 0, to: 4, label: 'First position (frets 0–4)' },
    { from: 5, to: 8, label: 'Middle position (frets 5–8)' },
    { from: 9, to: 12, label: 'Upper position (frets 9–12)' }
  ];

  var VIEWS = [
    { value: 'full', label: 'Full scale' },
    { value: 'triad', label: 'Triad' },
    { value: 'pentatonic', label: 'Pentatonic' }
  ];

  /*
   * The notes of one position in the order you'd play them: lowest pitch first.
   * If the same pitch appears on two strings (this happens on the G and B strings),
   * keep only the one on the thicker string.
   */
  function positionSequence(allNotes, pos) {
    var inPos = allNotes.filter(function (n) { return n.fret >= pos.from && n.fret <= pos.to; });
    inPos.sort(function (a, b) { return a.midi - b.midi || a.string - b.string; });
    var seq = [];
    inPos.forEach(function (n) {
      if (!seq.length || seq[seq.length - 1].midi !== n.midi) seq.push(n);
    });
    return seq;
  }

  GL.ScaleWalk = {
    // Build the whole section inside "container" for the current scale.
    render: function (container) {
      var scale = GL.state.scale;
      var view = 'full';
      var posIndex = 0;
      var stepIndex = -1;
      var allNotes = [];
      var seq = [];

      container.innerHTML =
        '<h3 style="margin-top:22px">On the fretboard (up to the 12th fret)</h3>' +
        '<div class="toolbar" id="walk-tools"></div>' +
        '<div class="fb-scroll" id="walk-fb"></div>' +
        '<p class="small muted legend"><span class="dot root"></span> Root (' + GL.noteName(scale.root) +
        ') <span class="dot"></span> Other scale notes. Click any note to hear it and see it on the staff.</p>' +
        '<h3 style="margin-top:22px">Walk the scale with sheet music</h3>' +
        '<p class="small muted">Start in the first position and work up the neck. Each note is shown on the ' +
        'treble clef as it plays. Guitar music is written one octave higher than it sounds, which is what ' +
        'the small 8 under the clef means.</p>' +
        '<div class="toolbar" id="walk-pos"></div>' +
        '<div class="staff-scroll" id="walk-staff"></div>' +
        '<p class="now" id="walk-now" aria-live="polite"></p>' +
        '<div class="toolbar" id="walk-controls">' +
        '  <button class="btn" id="walk-prev">◀ Previous note</button>' +
        '  <button class="btn btn-primary" id="walk-play">▶ Play this position</button>' +
        '  <button class="btn" id="walk-all">▶ Play frets 0–12</button>' +
        '  <button class="btn" id="walk-next">Next note ▶</button>' +
        '</div>' +
        '<div id="walk-settings"></div>';

      var fb = new GL.Fretboard(container.querySelector('#walk-fb'), { maxFret: 12, onNoteClick: onNoteClick });
      var staff = new GL.Staff(container.querySelector('#walk-staff'));
      var tools = container.querySelector('#walk-tools');
      tools.appendChild(GL.segmented('Show', VIEWS, view, function (v) { view = v; GL.Player.stop(); rebuild(); }));
      GL.Settings.renderLabelSwitch(tools);
      GL.Settings.render(container.querySelector('#walk-settings'));

      var posBox = container.querySelector('#walk-pos');
      posBox.appendChild(GL.segmented('Position', POSITIONS.map(function (p, i) {
        return { value: i, label: p.label };
      }), posIndex, function (i) { GL.Player.stop(); showPosition(i); }));

      // Work out the notes for the chosen view and redraw.
      function rebuild() {
        allNotes = GL.fretNotes(scale, 0, 12, GL.viewDegrees(scale.modeIndex, view));
        showPosition(posIndex);
      }

      // Show one position: shade it on the fretboard and put its notes on the staff.
      function showPosition(i, keepStep) {
        posIndex = i;
        var pos = POSITIONS[i];
        seq = positionSequence(allNotes, pos);
        posBox.querySelectorAll('button').forEach(function (b, k) {
          b.setAttribute('aria-pressed', k === i ? 'true' : 'false');
        });
        fb.active = null;
        fb.draw(allNotes, [{ from: pos.from, to: pos.to, label: '' }]);
        staff.draw(seq);
        setStep(keepStep === undefined ? -1 : keepStep);
      }

      // Highlight note number k of the current position, on the fretboard and the staff.
      function setStep(k) {
        stepIndex = k;
        var n = seq[k];
        fb.setActive(n || null);
        staff.setActive(n ? k : -1);
        container.querySelector('#walk-now').innerHTML = n
          ? 'Now: <strong>' + GL.noteName(n.note) + '</strong> (scale number ' + n.degree + ') on the ' + GL.placeText(n) + '.'
          : 'Press <strong>Play</strong>, or step through with <strong>Next note</strong>.';
      }

      function onNoteClick(n) {
        GL.Player.stop();
        GL.Sound.note(n.midi);
        // Find this note's position; if it's in several, prefer the one already shown.
        var order = [posIndex, 0, 1, 2];
        for (var j = 0; j < order.length; j++) {
          var p = POSITIONS[order[j]];
          if (n.fret >= p.from && n.fret <= p.to) {
            if (order[j] !== posIndex) showPosition(order[j]);
            var k = -1;
            seq.forEach(function (x, idx) { if (x.midi === n.midi) k = idx; });
            setStep(k);
            fb.setActive(n);
            return;
          }
        }
      }

      function step(d) {
        GL.Player.stop();
        var k = stepIndex + d;
        if (k >= seq.length && posIndex < POSITIONS.length - 1) { showPosition(posIndex + 1); k = 0; }
        else if (k < 0 && stepIndex <= 0 && posIndex > 0 && d < 0) { showPosition(posIndex - 1); k = seq.length - 1; }
        k = Math.max(0, Math.min(seq.length - 1, k));
        setStep(k);
        if (seq[k]) GL.Sound.note(seq[k].midi);
      }

      var playBtn = container.querySelector('#walk-play');
      var allBtn = container.querySelector('#walk-all');
      function resetButtons() {
        playBtn.textContent = '▶ Play this position';
        allBtn.textContent = '▶ Play frets 0–12';
      }

      playBtn.addEventListener('click', function () {
        if (GL.Player.isPlaying() && playBtn.textContent.indexOf('Stop') >= 0) { GL.Player.stop(); return; }
        GL.Player.play(seq, {
          onStep: function (item, i) { setStep(i); },
          onDone: resetButtons
        });
        playBtn.textContent = '■ Stop';
      });

      // Play every position in turn, switching the staff as it moves up the neck.
      allBtn.addEventListener('click', function () {
        if (GL.Player.isPlaying() && allBtn.textContent.indexOf('Stop') >= 0) { GL.Player.stop(); return; }
        var full = [];
        POSITIONS.forEach(function (p, pi) {
          positionSequence(allNotes, p).forEach(function (n, k) { full.push({ midi: n.midi, n: n, pos: pi, k: k }); });
        });
        GL.Player.play(full, {
          onStep: function (item) {
            if (item.pos !== posIndex) showPosition(item.pos);
            setStep(item.k);
          },
          onDone: resetButtons
        });
        allBtn.textContent = '■ Stop';
      });

      container.querySelector('#walk-prev').addEventListener('click', function () { step(-1); });
      container.querySelector('#walk-next').addEventListener('click', function () { step(1); });

      rebuild();
    }
  };
})();
