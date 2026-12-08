/*
 * chord-shapes.js — works out ways to play a chord on the guitar, and draws chord charts.
 *
 * Three kinds of chord shape:
 *   - Full chords: the classic open and barre shapes (E shape, A shape, D shape ...),
 *     moved up the neck so their root lands on the chord's root note.
 *   - Triads: just the 3 chord notes on 3 neighbouring strings, root at the bottom.
 *   - Inversions: the same 3 notes with the 3rd (1st inversion) or the 5th
 *     (2nd inversion) at the bottom instead of the root.
 * Everything stays between fret 0 and fret 15.
 *
 * A shape is a list of 6 frets, from the low E string to the high E string;
 * null means "don't play this string" (shown as x on the chart).
 */
(function () {
  'use strict';

  function mod(a, n) { return ((a % n) + n) % n; }
  var X = null;

  /*
   * Full-chord templates, by chord type.
   * "ref" = the string the root is on (0 = low E, 1 = A, 2 = D).
   * "off" = frets relative to the root's fret, low E string first.
   * Example: E-shape major [0, 2, 2, 1, 0, 0] with the root at fret 3 gives 3 5 5 4 3 3 (G major barre).
   */
  var TEMPLATES = {
    maj:  [ { name: 'E shape', ref: 0, off: [0, 2, 2, 1, 0, 0] },
            { name: 'A shape', ref: 1, off: [X, 0, 2, 2, 2, 0] },
            { name: 'C shape', ref: 1, off: [X, 0, -1, -3, -2, -3] },
            { name: 'G shape', ref: 0, off: [0, -1, -3, -3, -3, 0] },
            { name: 'D shape', ref: 2, off: [X, X, 0, 2, 3, 2] } ],
    min:  [ { name: 'Em shape', ref: 0, off: [0, 2, 2, 0, 0, 0] },
            { name: 'Am shape', ref: 1, off: [X, 0, 2, 2, 1, 0] },
            { name: 'Dm shape', ref: 2, off: [X, X, 0, 2, 3, 1] } ],
    dim:  [ { name: 'Root on A string', ref: 1, off: [X, 0, 1, 2, 1, X] },
            { name: 'Root on low E string', ref: 0, off: [0, 1, 2, 0, X, X] },
            { name: 'Root on D string', ref: 2, off: [X, X, 0, 1, 3, 1] } ],
    aug:  [ { name: 'Root on A string', ref: 1, off: [X, 0, 3, 2, 2, X] },
            { name: 'Root on low E string', ref: 0, off: [0, 3, 2, 1, X, X] } ],
    maj7: [ { name: 'E shape', ref: 0, off: [0, X, 1, 1, 0, X] },
            { name: 'A shape', ref: 1, off: [X, 0, 2, 1, 2, 0] },
            { name: 'D shape', ref: 2, off: [X, X, 0, 2, 2, 2] } ],
    dom7: [ { name: 'E shape', ref: 0, off: [0, 2, 0, 1, 0, 0] },
            { name: 'A shape', ref: 1, off: [X, 0, 2, 0, 2, 0] },
            { name: 'C shape', ref: 1, off: [X, 0, -1, 0, -2, X] },
            { name: 'D shape', ref: 2, off: [X, X, 0, 2, 1, 2] } ],
    min7: [ { name: 'Em shape', ref: 0, off: [0, 2, 0, 0, 0, 0] },
            { name: 'Am shape', ref: 1, off: [X, 0, 2, 0, 1, 0] },
            { name: 'Dm shape', ref: 2, off: [X, X, 0, 2, 1, 1] } ],
    m7b5: [ { name: 'Root on low E string', ref: 0, off: [0, X, 0, 0, -1, X] },
            { name: 'Root on A string', ref: 1, off: [X, 0, 1, 0, 1, X] },
            { name: 'Root on D string', ref: 2, off: [X, X, 0, 1, 1, 1] } ]
  };

  // Pitch numbers of the notes a shape plays (low to high).
  GL.shapeMidis = function (frets) {
    var out = [];
    frets.forEach(function (f, s) { if (f !== null) out.push(GL.TUNING[s].midi + f); });
    return out;
  };

  // The chord's notes as pitches 0–11, e.g. D minor -> [2, 5, 9].
  function chordPitches(chord) { return chord.notes.map(GL.pitchOf); }

  // Does this shape play exactly the chord's notes (each at least once), with the root at the bottom?
  function isCorrect(frets, chord, needRootBass) {
    var pcs = chordPitches(chord);
    var played = GL.shapeMidis(frets);
    if (!played.length) return false;
    var set = {};
    for (var i = 0; i < played.length; i++) {
      var pc = played[i] % 12;
      if (pcs.indexOf(pc) < 0) return false;   // a wrong note
      set[pc] = true;
    }
    for (i = 0; i < pcs.length; i++) if (!set[pcs[i]]) return false;  // a missing note
    if (needRootBass && played[0] % 12 !== pcs[0]) return false;
    return true;
  }

  function lowestFret(frets) {
    var fretted = frets.filter(function (f) { return f !== null; });
    return Math.min.apply(null, fretted);
  }

  /*
   * Full chords: try each template with its root on every possible fret (0–15),
   * keep the ones that fit on the neck and play the right notes.
   */
  GL.fullChordShapes = function (chord) {
    var list = TEMPLATES[chord.quality] || [];
    var rootPc = GL.pitchOf(chord.root);
    var out = [];
    var seen = {};
    list.forEach(function (t) {
      var first = mod(rootPc - GL.TUNING[t.ref].midi, 12);
      [first, first + 12].forEach(function (r) {
        var frets = t.off.map(function (o) { return o === null ? null : r + o; });
        var ok = frets.every(function (f) { return f === null || (f >= 0 && f <= 15); });
        if (!ok || !isCorrect(frets, chord, true)) return;
        var key = frets.join(',');
        if (seen[key]) return;
        seen[key] = true;
        out.push({ frets: frets, name: t.name, kind: 'full', low: lowestFret(frets) });
      });
    });
    out.sort(function (a, b) { return a.low - b.low; });
    return out;
  };

  /*
   * Triads and inversions on each group of 3 neighbouring strings.
   * inversion 0 = root at the bottom (root position), 1 = 3rd at the bottom, 2 = 5th at the bottom.
   * The other two notes are the next chord notes going up ("close" voicing).
   * Shapes that need a stretch of more than 4 frets are left out.
   */
  var STRING_SETS = [[0, 1, 2], [1, 2, 3], [2, 3, 4], [3, 4, 5]];
  var SET_NAMES = ['strings 6-5-4', 'strings 5-4-3', 'strings 4-3-2', 'strings 3-2-1'];
  var INVERSION_NAMES = ['Root position', '1st inversion (3rd in the bass)', '2nd inversion (5th in the bass)'];

  GL.triadShapes = function (chord, inversion) {
    var pcs = chordPitches(chord).slice(0, 3);
    var order = pcs.slice(inversion).concat(pcs.slice(0, inversion));
    var out = [];
    STRING_SETS.forEach(function (set, si) {
      for (var f0 = 0; f0 <= 15; f0++) {
        var m0 = GL.TUNING[set[0]].midi + f0;
        if (m0 % 12 !== order[0]) continue;
        var m1 = m0 + 1; while (m1 % 12 !== order[1]) m1++;
        var m2 = m1 + 1; while (m2 % 12 !== order[2]) m2++;
        var f1 = m1 - GL.TUNING[set[1]].midi;
        var f2 = m2 - GL.TUNING[set[2]].midi;
        if (f1 < 0 || f1 > 15 || f2 < 0 || f2 > 15) continue;
        var used = [f0, f1, f2];
        if (Math.max.apply(null, used) - Math.min.apply(null, used) > 4) continue;
        var frets = [null, null, null, null, null, null];
        frets[set[0]] = f0; frets[set[1]] = f1; frets[set[2]] = f2;
        out.push({ frets: frets, name: SET_NAMES[si], kind: inversion ? 'inversion' : 'triad',
                   inversionName: INVERSION_NAMES[inversion], low: lowestFret(frets), bass: set[0] });
      }
    });
    out.sort(function (a, b) { return a.low - b.low || a.bass - b.bass; });
    return out;
  };

  GL.INVERSION_NAMES = INVERSION_NAMES;

  /* ------------------------------------------------------------------
   * Chord chart drawing (SVG).
   * Strings are vertical (low E on the left), frets go down the page.
   * x above a string = don't play it; o = play it open.
   * Each dot shows the note's role in the chord: R (root), 3, ♭3, 5, ♭5, ♭7, 7.
   * ------------------------------------------------------------------ */
  var SVG_NS = 'http://www.w3.org/2000/svg';
  function el(name, attrs, parent) {
    var e = document.createElementNS(SVG_NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  GL.chordChart = function (shape, chord) {
    var pcs = chordPitches(chord);
    var fretted = shape.frets.filter(function (f) { return f !== null && f > 0; });
    var maxF = fretted.length ? Math.max.apply(null, fretted) : 0;
    var minF = fretted.length ? Math.min.apply(null, fretted) : 1;
    // Show from fret 1 (with the nut) when the shape fits in the first 5 frets.
    var start = maxF <= 5 ? 1 : minF;
    var rows = Math.max(5, maxF - start + 1);
    var SX = 30, SY = 34, CW = 18, RH = 22;
    var w = SX + CW * 5 + 14, h = SY + rows * RH + 14;
    var svg = el('svg', { viewBox: '0 0 ' + w + ' ' + h, class: 'chord-chart', role: 'img' });

    // Nut or starting-fret label.
    if (start === 1) el('rect', { x: SX - 1, y: SY - 4, width: CW * 5 + 2, height: 4, class: 'cc-nut' }, svg);
    else { var lab = el('text', { x: SX - 10, y: SY + RH * 0.65, class: 'cc-fretnum' }, svg); lab.textContent = start + 'fr'; }  // starting fret, left of the chart
    for (var r = 0; r <= rows; r++) el('line', { x1: SX, x2: SX + CW * 5, y1: SY + r * RH, y2: SY + r * RH, class: 'cc-fret' }, svg);
    for (var s = 0; s < 6; s++) el('line', { x1: SX + s * CW, x2: SX + s * CW, y1: SY, y2: SY + rows * RH, class: 'cc-string' }, svg);

    shape.frets.forEach(function (f, st) {
      var x = SX + st * CW;
      if (f === null || f === 0) {
        var t = el('text', { x: x, y: SY - 10, class: 'cc-top' }, svg);
        t.textContent = f === null ? '×' : '○';
        return;
      }
      var y = SY + (f - start + 0.5) * RH;
      var role = roleOf(st, f);
      var g = el('g', { class: 'cc-dot' + (role === 'R' ? ' root' : '') }, svg);
      el('circle', { cx: x, cy: y, r: 8 }, g);
      var tt = el('text', { x: x, y: y + 3.5 }, g);
      tt.textContent = role;
    });
    function roleOf(st, f) {
      var pc = (GL.TUNING[st].midi + f) % 12;
      return chord.shortRoles[pcs.indexOf(pc)];
    }
    svg.setAttribute('aria-label', chord.name + ' chord chart: ' + shape.frets.map(function (f) { return f === null ? 'x' : f; }).join(' '));
    return svg;
  };
})();
