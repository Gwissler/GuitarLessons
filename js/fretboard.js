/*
 * fretboard.js — draws a guitar fretboard and puts scale notes on it.
 *
 * The drawing is an SVG picture (a sharp, scalable drawing made by code).
 * Strings run left to right; the thin high E string is at the top and the
 * thick low E string at the bottom, the same way guitar tab is written.
 * Fret 0 means an open string (played without pressing a fret).
 *
 * Also here: GL.fretNotes(), which works out where each scale note is on the neck.
 */
(function () {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';

  // Standard tuning, from the thick low E string (index 0) to the thin high E (index 5).
  // "midi" is the note's pitch number: 40 = low E, and each fret adds 1 (one half step).
  GL.TUNING = [
    { name: 'E', midi: 40, label: 'low E (6th)' },
    { name: 'A', midi: 45, label: 'A (5th)' },
    { name: 'D', midi: 50, label: 'D (4th)' },
    { name: 'G', midi: 55, label: 'G (3rd)' },
    { name: 'B', midi: 59, label: 'B (2nd)' },
    { name: 'e', midi: 64, label: 'high E (1st)' }
  ];

  /*
   * Which scale notes to show for each view (counting the scale's notes 0..6):
   *   Full scale: all 7 notes.
   *   Triad:      notes 1, 3 and 5 (the scale's home chord).
   *   Pentatonic: 5 notes. Major-sounding modes use 1 2 3 5 6 (major pentatonic);
   *               minor-sounding modes use 1 3 4 5 7 of the scale (minor pentatonic).
   */
  GL.viewDegrees = function (modeIndex, view) {
    if (view === 'triad') return [0, 2, 4];
    if (view === 'pentatonic') {
      return GL.MODES[modeIndex].family === 'major' ? [0, 1, 2, 4, 5] : [0, 2, 3, 4, 6];
    }
    return [0, 1, 2, 3, 4, 5, 6];
  };

  /*
   * Every place a scale note can be played between two frets.
   * For each string and fret: pitch = open-string pitch + fret number.
   * If that pitch is one of the scale's notes (and in the chosen view), it's included.
   * Returns a list of { string, fret, midi, note, deg, degree, isRoot }.
   */
  GL.fretNotes = function (scale, fromFret, toFret, degreesToShow) {
    var pitches = scale.notes.map(GL.pitchOf);
    var show = degreesToShow || [0, 1, 2, 3, 4, 5, 6];
    var out = [];
    GL.TUNING.forEach(function (str, s) {
      for (var f = fromFret; f <= toFret; f++) {
        var midi = str.midi + f;
        var deg = pitches.indexOf(midi % 12);
        if (deg >= 0 && show.indexOf(deg) >= 0) {
          out.push({ string: s, fret: f, midi: midi, note: scale.notes[deg], deg: deg,
                     degree: scale.degrees[deg], isRoot: deg === 0 });
        }
      }
    });
    return out;
  };

  // Where a note is, in words: "D string, 3rd fret" or "A string, open".
  GL.placeText = function (n) {
    var str = GL.TUNING[n.string].label + ' string';
    return n.fret === 0 ? str + ', open' : str + ', fret ' + n.fret;
  };

  function el(name, attrs, parent) {
    var e = document.createElementNS(SVG_NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  // Sizes of the drawing (in drawing units; the picture scales to fit the screen).
  var LEFT = 30;       // room for string names
  var OPEN_W = 36;     // column for open-string notes, left of the nut
  var FRET_W = 58;     // width of each fret
  var TOP = 40;        // room above the strings for box labels
  var GAP = 30;        // distance between strings
  var MARKERS = [3, 5, 7, 9, 15, 17];

  /*
   * new GL.Fretboard(container, { maxFret, onNoteClick })
   *   draw(notes, regions) — notes from GL.fretNotes; regions = shaded fret ranges [{from, to, label}]
   *   setActive(note)     — highlight one note (or null to clear)
   */
  GL.Fretboard = function (container, opts) {
    this.container = container;
    this.maxFret = opts.maxFret || 12;
    this.onNoteClick = opts.onNoteClick || null;
    this.notes = [];
    this.regions = [];
    this.nodes = {};
    this.active = null;
    GL.Fretboard.all.push(this);
  };
  GL.Fretboard.all = [];

  // Redraw every fretboard (used when "label notes by" changes).
  GL.Fretboard.redrawAll = function () {
    GL.Fretboard.all.forEach(function (fb) {
      if (fb.container.isConnected) fb.draw(fb.notes, fb.regions);
    });
    GL.Fretboard.all = GL.Fretboard.all.filter(function (fb) { return fb.container.isConnected; });
  };

  // x position (centre) of a fret's note.
  GL.Fretboard.prototype.fretX = function (f) {
    return f === 0 ? LEFT + OPEN_W / 2 : LEFT + OPEN_W + (f - 0.5) * FRET_W;
  };
  function stringY(s) { return TOP + (5 - s) * GAP; }

  GL.Fretboard.prototype.draw = function (notes, regions) {
    var self = this;
    this.notes = notes || [];
    this.regions = regions || [];
    this.nodes = {};
    var maxFret = this.maxFret;
    var width = LEFT + OPEN_W + maxFret * FRET_W + 12;
    var height = TOP + 5 * GAP + 34;

    var svg = el('svg', { viewBox: '0 0 ' + width + ' ' + height, class: 'fretboard',
      role: 'img', 'aria-label': 'Guitar fretboard showing scale notes' });
    svg.style.minWidth = Math.round(width * 0.8) + 'px';

    // Shaded regions (e.g. a CAGED shape or the current position).
    this.regions.forEach(function (r) {
      var x1 = r.from === 0 ? LEFT : LEFT + OPEN_W + (r.from - 1) * FRET_W;
      var x2 = LEFT + OPEN_W + r.to * FRET_W;
      el('rect', { x: x1, y: TOP - 32, width: x2 - x1, height: 5 * GAP + 48, rx: 8,
        class: 'fb-region' + (r.className ? ' ' + r.className : '') }, svg);
      if (r.label) {
        var t = el('text', { x: (x1 + x2) / 2, y: TOP - 18, class: 'fb-region-label' }, svg);
        t.textContent = r.label;
      }
    });

    // Fretboard wood.
    el('rect', { x: LEFT + OPEN_W, y: TOP - 6, width: maxFret * FRET_W, height: 5 * GAP + 12, class: 'fb-wood' }, svg);

    // Position dots between the strings.
    MARKERS.concat([12]).forEach(function (f) {
      if (f > maxFret) return;
      var x = self.fretX(f);
      if (f === 12) {
        el('circle', { cx: x, cy: TOP + 1.5 * GAP, r: 5, class: 'fb-marker' }, svg);
        el('circle', { cx: x, cy: TOP + 3.5 * GAP, r: 5, class: 'fb-marker' }, svg);
      } else {
        el('circle', { cx: x, cy: TOP + 2.5 * GAP, r: 5, class: 'fb-marker' }, svg);
      }
    });

    // Nut (thick bar at fret 0) and fret wires.
    el('rect', { x: LEFT + OPEN_W - 3, y: TOP - 6, width: 6, height: 5 * GAP + 12, class: 'fb-nut' }, svg);
    for (var f = 1; f <= maxFret; f++) {
      var fx = LEFT + OPEN_W + f * FRET_W;
      el('line', { x1: fx, y1: TOP - 6, x2: fx, y2: TOP + 5 * GAP + 6, class: 'fb-fret' }, svg);
    }

    // Strings (thicker for the low strings) and their names.
    for (var s = 0; s < 6; s++) {
      var y = stringY(s);
      el('line', { x1: LEFT + 2, y1: y, x2: width - 8, y2: y, class: 'fb-string',
        'stroke-width': (2.4 - s * 0.3).toFixed(1) }, svg);
      var name = el('text', { x: 10, y: y + 4, class: 'fb-string-name' }, svg);
      name.textContent = GL.TUNING[s].name;
    }

    // Fret numbers along the bottom.
    for (f = 0; f <= maxFret; f++) {
      var num = el('text', { x: this.fretX(f), y: TOP + 5 * GAP + 26, class: 'fb-fret-num' + (MARKERS.indexOf(f) >= 0 || f === 12 ? ' strong' : '') }, svg);
      num.textContent = f;
    }

    // The notes.
    var byDegree = GL.state.labels === 'degree';
    this.notes.forEach(function (n) {
      var g = el('g', { class: 'fb-note' + (n.isRoot ? ' root' : '') + (n.dim ? ' dim' : ''),
        transform: 'translate(' + self.fretX(n.fret) + ',' + stringY(n.string) + ')', tabindex: '0',
        role: 'button', 'aria-label': GL.noteName(n.note) + ' (' + n.degree + '), ' + GL.placeText(n) }, svg);
      el('circle', { r: 12 }, g);
      var t = el('text', { y: 4 }, g);
      t.textContent = byDegree ? n.degree : GL.noteName(n.note);
      if (t.textContent.length > 2) t.setAttribute('class', 'long');
      var key = n.string + '-' + n.fret;
      self.nodes[key] = g;
      function choose() { if (self.onNoteClick) self.onNoteClick(n); }
      g.addEventListener('click', choose);
      g.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(); }
      });
    });

    this.container.innerHTML = '';
    this.container.appendChild(svg);
    if (this.active) this.setActive(this.active);
  };

  // Highlight one note (or pass null to clear).
  GL.Fretboard.prototype.setActive = function (n) {
    var prev = this.container.querySelector('.fb-note.active');
    if (prev) prev.classList.remove('active');
    this.active = n;
    if (!n) return;
    var g = this.nodes[n.string + '-' + n.fret];
    if (g) {
      g.classList.add('active');
      g.parentNode.appendChild(g); // bring to the front
      // Scroll sideways so the note is visible on small screens.
      var box = this.container;
      var svg = box.querySelector('svg');
      if (svg && box.scrollWidth > box.clientWidth) {
        var scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
        var x = this.fretX(n.fret) * scale;
        if (x < box.scrollLeft + 40 || x > box.scrollLeft + box.clientWidth - 40) {
          box.scrollLeft = Math.max(0, x - box.clientWidth / 2);
        }
      }
    }
  };
})();
