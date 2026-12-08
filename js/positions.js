/*
 * positions.js — works out the scale shapes used in the Tab 2 lessons.
 * (Only calculations here; scale-lessons.js draws them.)
 *
 *  - GL.scalePositions(): the 7 "three notes per string" positions.
 *    Each one starts on a different note of the scale on the low E string,
 *    and plays exactly 3 scale notes on every string, going up in pitch.
 *
 *  - GL.cagedShapes(): the 5 CAGED shapes. Each shape is a 5-fret "box"
 *    named after the open chord shape (C, A, G, E or D) that the scale's root
 *    sits in. In order up the neck they always follow C → A → G → E → D → C ...
 *
 * Every note returned has { string, fret, midi, note, deg, degree, isRoot },
 * the same as GL.fretNotes() in fretboard.js.
 */
(function () {
  'use strict';

  function mod(a, n) { return ((a % n) + n) % n; }
  var LOW_E = 40;           // pitch number of the open low E string
  var LOW_E_CLASS = 4;      // E is 4 half steps above C

  // Make a note object for a pitch on a string.
  function makeNote(scale, pitches, string, midi) {
    var deg = pitches.indexOf(midi % 12);
    return { string: string, fret: midi - GL.TUNING[string].midi, midi: midi, note: scale.notes[deg],
             deg: deg, degree: scale.degrees[deg], isRoot: deg === 0 };
  }

  // The next scale note above a pitch (one step up the scale).
  function nextScalePitch(pitches, midi) {
    var m = midi + 1;
    while (pitches.indexOf(m % 12) < 0) m++;
    return m;
  }

  /*
   * The 7 positions, three notes per string.
   * For the scale note that starts the position, find its fret on the low E string
   * (0–11, or 12 higher if needed). Then walk up the scale, putting 3 notes on each
   * string before moving to the next string.
   * We use the lower fret when the whole position fits between frets 0 and 15.
   * Returned in order from the lowest fret to the highest.
   */
  GL.scalePositions = function (scale) {
    var pitches = scale.notes.map(GL.pitchOf);
    var list = [];
    for (var d = 0; d < 7; d++) {
      var firstFret = mod(pitches[d] - LOW_E_CLASS, 12);
      var choice = null;
      [firstFret, firstFret + 12].forEach(function (start) {
        if (choice && choice.fits) return;
        var notes = [];
        var midi = LOW_E + start;
        for (var s = 0; s < 6; s++) {
          for (var k = 0; k < 3; k++) {
            if (notes.length) midi = nextScalePitch(pitches, midi);
            notes.push(makeNote(scale, pitches, s, midi));
          }
        }
        var frets = notes.map(function (n) { return n.fret; });
        var lo = Math.min.apply(null, frets), hi = Math.max.apply(null, frets);
        var cand = { notes: notes, from: lo, to: hi, startDeg: d, fits: lo >= 0 && hi <= 15 };
        if (lo < 0) return;                         // can't play below the nut
        if (!choice || cand.fits || cand.to < choice.to) choice = cand;
      });
      list.push(choice);
    }
    list.sort(function (a, b) { return a.from - b.from; });
    return list;
  };

  /*
   * The 5 CAGED shapes.
   * "rootFret" = where the root is on the low E string (0–11).
   * Each shape's box starts this many frets from rootFret (counted on a C major scale:
   * C shape frets 0–4, A shape 2–6, G shape 4–8, E shape 7–11, D shape 9–13):
   *   E shape: 1 fret below the root on the low E string
   *   D shape: 1 fret above it
   *   C shape: 4 frets above it
   *   A shape: 6 frets above it
   *   G shape: 8 frets above it
   * Box starts are wrapped into 0–11 so every box fits by fret 15.
   * A pitch found on two strings in the same box (G and B strings) is kept on the thicker string.
   */
  var CAGED = [
    { name: 'C', offset: 4 },
    { name: 'A', offset: 6 },
    { name: 'G', offset: 8 },
    { name: 'E', offset: -1 },
    { name: 'D', offset: 1 }
  ];

  GL.cagedShapes = function (scale, degreesToShow) {
    var pitches = scale.notes.map(GL.pitchOf);
    var rootFret = mod(pitches[0] - LOW_E_CLASS, 12);
    var shapes = CAGED.map(function (c) {
      var from = mod(rootFret + c.offset, 12);
      var to = from + 4;
      var inBox = GL.fretNotes(scale, from, to, degreesToShow);
      inBox.sort(function (a, b) { return a.midi - b.midi || a.string - b.string; });
      var notes = [];
      inBox.forEach(function (n) {
        if (!notes.length || notes[notes.length - 1].midi !== n.midi) notes.push(n);
      });
      return { name: c.name + ' shape', letter: c.name, from: from, to: to, notes: notes };
    });
    shapes.sort(function (a, b) { return a.from - b.from; });
    return shapes;
  };

  // A list of notes played up then back down, without repeating the top note.
  GL.upAndDown = function (notes) {
    return notes.concat(notes.slice(0, -1).reverse());
  };
})();
