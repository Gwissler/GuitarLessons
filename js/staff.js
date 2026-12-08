/*
 * staff.js — draws notes on a treble-clef music staff (sheet music).
 *
 * Guitar music is written one octave (12 half steps) HIGHER than it sounds,
 * so the music fits on the treble clef with fewer extra lines. That's why the
 * clef has a small "8" under it. So the low E string (sounding E2) is written
 * as E3, three short extra lines ("ledger lines") below the staff.
 *
 * How a note's height is worked out:
 *   Each letter step (C to D, D to E ...) moves the note up half a line-space.
 *   The bottom line of the treble staff is E4 (written).
 *   So a note's height = how many letter steps it is above E4.
 */
(function () {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var LINE_GAP = 10;          // distance between staff lines
  var HALF = LINE_GAP / 2;    // one letter step
  var BOTTOM_Y = 132;         // y of the bottom staff line (E4)
  var E4_STEP = 4 * 7 + 2;    // E4 counted in letter steps from C0 (octave 4 × 7 letters + E)
  var FIRST_X = 78;           // where the first note goes, after the clef
  var NOTE_SPACE = 34;        // distance between notes

  function el(name, attrs, parent) {
    var e = document.createElementNS(SVG_NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  /*
   * Letter step of a note as WRITTEN for guitar.
   * midi = the pitch as it sounds (60 = middle C). Written = sounding + 12.
   * Octave number: middle C (midi 60) starts octave 4.
   */
  GL.writtenStep = function (note, midi) {
    var written = midi + 12;
    var natural = GL.pitchOf({ letter: note.letter, acc: 0 });
    var octave = Math.round((written - note.acc - natural) / 12) - 1;
    return octave * 7 + note.letter;
  };

  function accidentalGlyph(acc) {
    return { 1: '♯', '-1': '♭', 2: '𝄪', '-2': '𝄫' }[acc] || '';
  }

  /*
   * new GL.Staff(container)
   *   draw(items)     — items: [{ note, midi, isRoot }]
   *   setActive(i)    — colour note number i (or -1 to clear)
   */
  GL.Staff = function (container) {
    this.container = container;
    this.heads = [];
  };

  GL.Staff.prototype.draw = function (items) {
    var self = this;
    this.items = items || [];
    this.heads = [];
    var width = FIRST_X + Math.max(1, this.items.length) * NOTE_SPACE + 10;
    var height = 200;
    var svg = el('svg', { viewBox: '0 0 ' + width + ' ' + height, class: 'staff', role: 'img',
      'aria-label': 'Treble clef staff: ' + this.items.map(function (it) { return GL.noteName(it.note); }).join(', ') });
    svg.style.width = width + 'px';

    // The 5 staff lines (E4 G4 B4 D5 F5 from bottom to top).
    for (var i = 0; i < 5; i++) {
      var y = BOTTOM_Y - i * LINE_GAP;
      el('line', { x1: 4, y1: y, x2: width - 4, y2: y, class: 'staff-line' }, svg);
    }
    // Treble clef, with the small "8" that means "sounds an octave lower" (guitar).
    var clef = el('text', { x: 8, y: BOTTOM_Y - 2, class: 'staff-clef' }, svg);
    clef.textContent = '𝄞';
    var eight = el('text', { x: 24, y: BOTTOM_Y + 26, class: 'staff-eight' }, svg);
    eight.textContent = '8';

    this.items.forEach(function (it, idx) {
      var x = FIRST_X + idx * NOTE_SPACE + NOTE_SPACE / 2;
      var step = GL.writtenStep(it.note, it.midi);
      var rel = step - E4_STEP;                 // letter steps above the bottom line
      var ny = BOTTOM_Y - rel * HALF;
      var g = el('g', { class: 'staff-note' + (it.isRoot ? ' root' : '') }, svg);

      // Ledger lines: short extra lines for notes below or above the staff.
      for (var r = -2; r >= rel; r -= 2) {
        el('line', { x1: x - 11, x2: x + 11, y1: BOTTOM_Y - r * HALF, y2: BOTTOM_Y - r * HALF, class: 'staff-ledger' }, g);
      }
      for (r = 10; r <= rel; r += 2) {
        el('line', { x1: x - 11, x2: x + 11, y1: BOTTOM_Y - r * HALF, y2: BOTTOM_Y - r * HALF, class: 'staff-ledger' }, g);
      }
      // Note head (an oval, like a whole note).
      el('ellipse', { cx: x, cy: ny, rx: 6.4, ry: 4.6, transform: 'rotate(-20 ' + x + ' ' + ny + ')', class: 'staff-head' }, g);
      // Sharp / flat sign in front of the note.
      var acc = accidentalGlyph(it.note.acc);
      if (acc) {
        var a = el('text', { x: x - 9, y: ny + 3, class: 'staff-acc' }, g);
        a.textContent = acc;
      }
      // Note name under the staff, to help with reading.
      var label = el('text', { x: x, y: height - 8, class: 'staff-name' }, g);
      label.textContent = GL.noteName(it.note);
      self.heads.push(g);
    });

    this.container.innerHTML = '';
    this.container.appendChild(svg);
  };

  GL.Staff.prototype.setActive = function (i) {
    this.heads.forEach(function (g, k) { g.classList.toggle('active', k === i); });
    var g = this.heads[i];
    if (!g) return;
    // Keep the active note in view if the staff is wider than the screen.
    var box = this.container;
    var x = FIRST_X + i * NOTE_SPACE;
    if (x < box.scrollLeft + 20 || x > box.scrollLeft + box.clientWidth - 60) {
      box.scrollLeft = Math.max(0, x - box.clientWidth / 2);
    }
  };
})();
