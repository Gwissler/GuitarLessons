/*
 * theory.js — the music-theory "brain" of the site.
 *
 * It works out, for any mode and key:
 *   - the notes of the scale, spelled correctly (each letter A–G used once),
 *   - the steps between the notes (W = whole step, H = half step),
 *   - the scale-degree numbers (1, 2, ♭3 ...),
 *   - the chords built on each note (3-note chords and 7th chords),
 *   - an easier key to suggest when a key would need double sharps/flats,
 *   - reading typed answers for the tests (note names, chord names, W/H steps).
 *
 * Nothing in this file draws on the page; the tab files call these functions.
 *
 * A note is stored as { letter, acc }:
 *   letter = 0..6 for C D E F G A B
 *   acc    = accidental: 0 natural, 1 sharp, -1 flat, 2 double sharp, -2 double flat
 *
 * Pitches are counted in half steps (semitones) from C, 0..11.
 * One half step = one fret on the guitar.
 */
var GL = window.GL || {};
window.GL = GL;

(function () {
  'use strict';

  var LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];

  // How many half steps each natural letter is above C.
  var NATURAL_PITCH = [0, 2, 4, 5, 7, 9, 11];

  // The major scale's steps in half steps: W W H W W W H.
  var MAJOR_STEPS = [2, 2, 1, 2, 2, 2, 1];

  // Distance of each major-scale note from the root: 1=0, 2=2, 3=4, 4=5, 5=7, 6=9, 7=11.
  var MAJOR_DISTANCES = [0, 2, 4, 5, 7, 9, 11];

  var ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

  // Always returns a number 0..(n-1), even for negative numbers.
  function mod(a, n) { return ((a % n) + n) % n; }

  /* ------------------------------------------------------------------
   * The 7 modes. Each mode is the major scale started from a different
   * note: Ionian starts on note 1, Dorian on note 2, and so on.
   * ------------------------------------------------------------------ */
  GL.MODES = [
    {
      name: 'Ionian', aka: 'The Major scale', family: 'major',
      sound: 'Bright, happy, settled and complete. It is the sound most people think of as "normal" music.',
      uses: 'Pop, country, rock, folk, children\'s songs, hymns and national anthems. Think "Do-Re-Mi" or "Let It Be".',
      special: 'Its natural 7th note sits just one half step below the root, so it pulls strongly back home.',
      signature: { name: 'Ionian home sound (I–IV–V–I)', degrees: [0, 3, 4, 0] }
    },
    {
      name: 'Dorian', aka: 'Minor with a bright 6th', family: 'minor',
      sound: 'Minor, but cool and hopeful rather than sad. Smooth and a little jazzy.',
      uses: 'Funk, jazz, soul, Latin rock and Celtic folk. Think "Oye Como Va", "So What" and "Scarborough Fair".',
      special: 'Its natural 6th note (instead of ♭6 in the minor scale) gives it a brighter, uplifting minor sound.',
      signature: { name: 'Dorian groove (i–IV)', degrees: [0, 3, 0, 3] }
    },
    {
      name: 'Phrygian', aka: 'Minor with a dark ♭2', family: 'minor',
      sound: 'Dark, tense and exotic, with a Spanish or Middle-Eastern flavour.',
      uses: 'Flamenco, heavy metal and film music for danger or mystery.',
      special: 'Its ♭2 note sits just one half step above the root, which creates that dark, "Spanish" tension.',
      signature: { name: 'Phrygian tension (i–♭II)', degrees: [0, 1, 0, 1] }
    },
    {
      name: 'Lydian', aka: 'Major with a dreamy ♯4', family: 'major',
      sound: 'Bright, dreamy and floating, as if it is lifting off the ground.',
      uses: 'Film and TV themes, video-game music and instrumental rock. Think "The Simpsons" theme.',
      special: 'Its ♯4 note (one half step higher than the normal 4th) gives a magical, unresolved shimmer.',
      signature: { name: 'Lydian float (I–II)', degrees: [0, 1, 0, 1] }
    },
    {
      name: 'Mixolydian', aka: 'Major with a bluesy ♭7', family: 'major',
      sound: 'Happy but relaxed and bluesy. Major, with a rock-and-roll edge.',
      uses: 'Blues, classic rock, country and Celtic music. Think "Sweet Home Alabama" and "Norwegian Wood".',
      special: 'Its ♭7 note (one half step lower than the major scale\'s 7th) takes away the strong pull home and adds a bluesy feel.',
      signature: { name: 'Mixolydian rock (I–♭VII–IV–I)', degrees: [0, 6, 3, 0] }
    },
    {
      name: 'Aeolian', aka: 'The Natural Minor scale', family: 'minor',
      sound: 'Sad, serious, emotional and dramatic.',
      uses: 'Rock ballads, metal, pop, film music and classical. Think "Stairway to Heaven" and "All Along the Watchtower".',
      special: 'Its ♭3, ♭6 and ♭7 notes give the classic minor sound; the ♭6 makes it darker than Dorian.',
      signature: { name: 'Aeolian epic (i–♭VI–♭VII–i)', degrees: [0, 5, 6, 0] }
    },
    {
      name: 'Locrian', aka: 'The unstable diminished mode', family: 'diminished',
      sound: 'Very unstable, uneasy and unresolved. It never feels "at home".',
      uses: 'Rarely used for whole songs. Heard in some metal and in jazz solos over half-diminished (m7♭5) chords.',
      special: 'Its ♭5 note makes the root chord diminished, so the scale has no stable home chord.',
      signature: { name: 'Locrian unease (i°–♭II)', degrees: [0, 1, 0, 1] }
    }
  ];

  /* ------------------------------------------------------------------
   * Note helpers
   * ------------------------------------------------------------------ */

  // Pitch of a note in half steps above C (0..11). Example: F# = 5 + 1 = 6.
  GL.pitchOf = function (note) {
    return mod(NATURAL_PITCH[note.letter] + note.acc, 12);
  };

  // Accidental symbols for display.
  function accText(acc) {
    if (acc === 1) return '♯';
    if (acc === -1) return '♭';
    if (acc === 2) return '♯♯';
    if (acc === -2) return '♭♭';
    return '';
  }

  // Note name for display, e.g. "F♯", "B♭", "C".
  GL.noteName = function (note) {
    return LETTERS[note.letter] + accText(note.acc);
  };

  // Note name in plain keyboard characters, e.g. "F#", "Bb" (used in tests).
  GL.noteNameAscii = function (note) {
    var a = note.acc;
    var s = a > 0 ? new Array(a + 1).join('#') : new Array(-a + 1).join('b');
    return LETTERS[note.letter] + s;
  };

  GL.LETTERS = LETTERS;

  /* ------------------------------------------------------------------
   * Scale building
   * ------------------------------------------------------------------ */

  // The steps (in half steps) for a mode: the major steps, rotated to start
  // at the mode's starting note. Dorian (mode 1) = 2,1,2,2,2,1,2 = W H W W W H W.
  GL.modeSteps = function (modeIndex) {
    return MAJOR_STEPS.slice(modeIndex).concat(MAJOR_STEPS.slice(0, modeIndex));
  };

  // Distance of each scale note from the root, by adding up the steps.
  // Dorian: 0, 2, 3, 5, 7, 9, 10.
  GL.modeDistances = function (modeIndex) {
    var steps = GL.modeSteps(modeIndex);
    var d = [0];
    for (var k = 0; k < 6; k++) d.push(d[k] + steps[k]);
    return d;
  };

  // Scale-degree labels: compare each distance with the major scale's.
  // One half step lower than major = "♭", one higher = "♯".
  // Dorian: 1, 2, ♭3, 4, 5, 6, ♭7.
  GL.degreeLabels = function (modeIndex) {
    var d = GL.modeDistances(modeIndex);
    return d.map(function (dist, k) {
      var diff = dist - MAJOR_DISTANCES[k];
      return accText(diff) + (k + 1);
    });
  };

  // Steps as W / H letters: 2 half steps = W (whole), 1 = H (half).
  GL.stepLetters = function (modeIndex) {
    return GL.modeSteps(modeIndex).map(function (s) { return s === 2 ? 'W' : 'H'; });
  };

  /*
   * Build the scale for a root note and mode.
   * Each scale note uses the next letter name (so every letter appears once),
   * and gets whatever sharp or flat is needed to land on the right pitch.
   * Example, D Dorian: letters D E F G A B C; pitches 2,4,5,7,9,11,0 -> all natural.
   * Returns { root, modeIndex, notes[7], steps[7], distances[7], degrees[7], hasDouble }.
   */
  GL.buildScale = function (root, modeIndex) {
    var distances = GL.modeDistances(modeIndex);
    var rootPitch = GL.pitchOf(root);
    var hasDouble = Math.abs(root.acc) > 1;
    var notes = distances.map(function (dist, k) {
      var letter = (root.letter + k) % 7;
      var target = mod(rootPitch + dist, 12);
      // How far the target pitch is from the plain letter, as -6..5.
      var acc = mod(target - NATURAL_PITCH[letter], 12);
      if (acc > 6) acc -= 12;
      if (Math.abs(acc) > 1) hasDouble = true;
      return { letter: letter, acc: acc };
    });
    return {
      root: root,
      modeIndex: modeIndex,
      mode: GL.MODES[modeIndex],
      name: GL.noteName(root) + ' ' + GL.MODES[modeIndex].name,
      notes: notes,
      steps: GL.modeSteps(modeIndex),
      stepLetters: GL.stepLetters(modeIndex),
      distances: distances,
      degrees: GL.degreeLabels(modeIndex),
      hasDouble: hasDouble
    };
  };

  /*
   * The "parent" major scale: the major scale that has the same notes.
   * A mode starting on note k of a major scale -> go back k letters and
   * back the major-scale distance. Example: D Dorian -> C major.
   */
  GL.parentMajor = function (root, modeIndex) {
    var letter = mod(root.letter - modeIndex, 7);
    var pitch = mod(GL.pitchOf(root) - MAJOR_DISTANCES[modeIndex], 12);
    var acc = mod(pitch - NATURAL_PITCH[letter], 12);
    if (acc > 6) acc -= 12;
    return { letter: letter, acc: acc };
  };

  /*
   * When a key needs double sharps or double flats (like D♯ major, which needs F𝄪),
   * look for the same-sounding key on the neighbouring letter (E♭ major)
   * that needs no doubles. Returns the easier root note, or null if none.
   */
  GL.findEasierKey = function (root, modeIndex) {
    var pitch = GL.pitchOf(root);
    var best = null;
    var bestCount = 99;
    [-1, 1].forEach(function (shift) {
      var letter = mod(root.letter + shift, 7);
      var acc = mod(pitch - NATURAL_PITCH[letter], 12);
      if (acc > 6) acc -= 12;
      if (Math.abs(acc) > 1) return;
      var cand = { letter: letter, acc: acc };
      var scale = GL.buildScale(cand, modeIndex);
      if (scale.hasDouble) return;
      // Prefer the key with the fewest sharps/flats.
      var count = scale.notes.reduce(function (n, x) { return n + Math.abs(x.acc); }, 0);
      if (count < bestCount) { best = cand; bestCount = count; }
    });
    return best;
  };

  /* ------------------------------------------------------------------
   * Chords
   *
   * A chord in a scale is built by "stacking thirds": take a scale note,
   * skip one, take the next, skip one, take the next.
   * From note 1: notes 1, 3, 5 (and 7 for a 7th chord).
   * The size of the gaps (in half steps) decides the chord type:
   *   3rd = 4 half steps (major 3rd) or 3 (minor 3rd)
   *   5th = 7 half steps (perfect 5th) or 6 (flat 5th)
   *   7th = 11 half steps (major 7th), 10 (flat 7th) or 9 (double-flat 7th)
   * ------------------------------------------------------------------ */
  GL.QUALITIES = {
    maj:   { suffix: '',     word: 'Major',              upper: true,  numeral: '',    intervals: [0, 4, 7] },
    min:   { suffix: 'm',    word: 'minor',              upper: false, numeral: '',    intervals: [0, 3, 7] },
    dim:   { suffix: 'dim',  word: 'diminished',         upper: false, numeral: '°',   intervals: [0, 3, 6] },
    aug:   { suffix: 'aug',  word: 'augmented',          upper: true,  numeral: '+',   intervals: [0, 4, 8] },
    maj7:  { suffix: 'maj7', word: 'Major 7th',          upper: true,  numeral: 'maj7', intervals: [0, 4, 7, 11] },
    dom7:  { suffix: '7',    word: 'Dominant 7th',       upper: true,  numeral: '7',   intervals: [0, 4, 7, 10] },
    min7:  { suffix: 'm7',   word: 'minor 7th',          upper: false, numeral: '7',   intervals: [0, 3, 7, 10] },
    m7b5:  { suffix: 'm7♭5', word: 'half-diminished (minor 7 flat 5)', upper: false, numeral: 'ø7', intervals: [0, 3, 6, 10] },
    mMaj7: { suffix: 'm(maj7)', word: 'minor-major 7th', upper: false, numeral: '(maj7)', intervals: [0, 3, 7, 11] },
    dim7:  { suffix: 'dim7', word: 'diminished 7th',     upper: false, numeral: '°7',  intervals: [0, 3, 6, 9] }
  };

  // Plain-keyboard suffixes for each chord type (used in tests and instructions).
  GL.QUALITY_ASCII = { maj: '', min: 'm', dim: 'dim', aug: 'aug', maj7: 'maj7', dom7: '7',
    min7: 'm7', m7b5: 'm7b5', mMaj7: 'mMaj7', dim7: 'dim7' };

  // Name of each chord note's role, by its distance (half steps) from the chord root.
  var ROLE_BY_GAP = {
    0: 'Root', 3: '♭3rd', 4: '3rd', 6: '♭5th', 7: '5th', 8: '♯5th', 9: '♭♭7th', 10: '♭7th', 11: '7th'
  };
  var SHORT_ROLE_BY_GAP = { 0: 'R', 3: '♭3', 4: '3', 6: '♭5', 7: '5', 8: '♯5', 9: '♭♭7', 10: '♭7', 11: '7' };

  // Decide the chord type from the gaps (in half steps) above the chord root.
  function qualityFromGaps(third, fifth, seventh) {
    var triad = null;
    if (third === 4 && fifth === 7) triad = 'maj';
    else if (third === 3 && fifth === 7) triad = 'min';
    else if (third === 3 && fifth === 6) triad = 'dim';
    else if (third === 4 && fifth === 8) triad = 'aug';
    if (seventh === undefined) return triad;
    if (triad === 'maj' && seventh === 11) return 'maj7';
    if (triad === 'maj' && seventh === 10) return 'dom7';
    if (triad === 'min' && seventh === 10) return 'min7';
    if (triad === 'dim' && seventh === 10) return 'm7b5';
    if (triad === 'min' && seventh === 11) return 'mMaj7';
    if (triad === 'dim' && seventh === 9) return 'dim7';
    return null;
  }

  /*
   * The 7 chords of a scale, in order from the 1 chord to the 7 chord.
   * sevenths = false -> 3-note chords (triads); true -> 4-note 7th chords.
   * Each chord: { degree, numeral, root, quality, name, nameAscii, notes[], roles[], shortRoles[], scaleDegrees[] }
   */
  GL.scaleChords = function (scale, sevenths) {
    var pitches = scale.notes.map(GL.pitchOf);
    var chords = [];
    for (var k = 0; k < 7; k++) {
      var idx = [k, (k + 2) % 7, (k + 4) % 7];
      if (sevenths) idx.push((k + 6) % 7);
      var gaps = idx.map(function (i) { return mod(pitches[i] - pitches[k], 12); });
      var qKey = qualityFromGaps(gaps[1], gaps[2], sevenths ? gaps[3] : undefined);
      var q = GL.QUALITIES[qKey];
      // Roman numeral: upper case for major-type chords, lower case for minor-type,
      // with ♭/♯ in front when the chord's root is lowered/raised compared with the major scale.
      var degLabel = scale.degrees[k];
      var prefix = degLabel.replace(/[0-9]/g, '');
      var base = q.upper ? ROMAN[k] : ROMAN[k].toLowerCase();
      var rootNote = scale.notes[k];
      chords.push({
        degree: k + 1,
        numeral: prefix + base + q.numeral,
        root: rootNote,
        quality: qKey,
        qualityWord: q.word,
        name: GL.noteName(rootNote) + q.suffix,
        nameAscii: GL.noteNameAscii(rootNote) + GL.QUALITY_ASCII[qKey],
        notes: idx.map(function (i) { return scale.notes[i]; }),
        roles: gaps.map(function (g) { return ROLE_BY_GAP[g]; }),
        shortRoles: gaps.map(function (g) { return SHORT_ROLE_BY_GAP[g]; }),
        scaleDegrees: idx.map(function (i) { return scale.degrees[i]; })
      });
    }
    return chords;
  };

  /* ------------------------------------------------------------------
   * Reading typed answers (used by the Test yourself tab)
   * ------------------------------------------------------------------ */

  // Turn typed accidentals into a number: # = +1, b = -1, x or ## = +2, bb = -2.
  function readAccidentals(text) {
    var acc = 0;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (ch === '#' || ch === '♯') acc += 1;
      else if (ch === 'b' || ch === '♭') acc -= 1;
      else if (ch === 'x' || ch === '𝄪') acc += 2;
      else if (ch === '𝄫') acc -= 2;
      else if (ch === '♮') acc += 0;
      else return null;
    }
    return Math.abs(acc) <= 2 ? acc : null;
  }

  /*
   * A typed note name -> { letter, acc }, or null if it can't be read.
   * Accepts: "F#", "f#", "Bb", "bb" (B flat), "F sharp", "B flat", "C" ...
   */
  GL.parseNote = function (text) {
    var t = String(text || '').trim().toLowerCase()
      .replace(/sharp/g, '#').replace(/flat/g, 'b').replace(/natural/g, '').replace(/[\s-]+/g, '');
    var m = /^([a-g])(.*)$/.exec(t);
    if (!m) return null;
    var acc = readAccidentals(m[2]);
    if (acc === null) return null;
    return { letter: 'cdefgab'.indexOf(m[1]), acc: acc };
  };

  // Chord-type endings, e.g. "m" -> minor. Upper-case M means major, so these are checked as typed first.
  var SUFFIX_EXACT = { 'M': 'maj', 'Maj': 'maj', 'M7': 'maj7', 'Maj7': 'maj7' };
  var SUFFIX = {
    '': 'maj', 'maj': 'maj', 'major': 'maj',
    'm': 'min', 'min': 'min', 'minor': 'min', '-': 'min',
    'dim': 'dim', '°': 'dim', 'o': 'dim', 'diminished': 'dim',
    'aug': 'aug', '+': 'aug', 'augmented': 'aug',
    'maj7': 'maj7', 'major7': 'maj7', 'δ': 'maj7', 'δ7': 'maj7', 'Δ': 'maj7', 'Δ7': 'maj7',
    '7': 'dom7', 'dom7': 'dom7', 'dominant7': 'dom7',
    'm7': 'min7', 'min7': 'min7', 'minor7': 'min7', '-7': 'min7',
    'm7b5': 'm7b5', 'm7♭5': 'm7b5', 'ø': 'm7b5', 'ø7': 'm7b5', 'min7b5': 'm7b5', '-7b5': 'm7b5', 'halfdim': 'm7b5', 'halfdiminished': 'm7b5',
    'dim7': 'dim7', '°7': 'dim7', 'o7': 'dim7',
    'mmaj7': 'mMaj7', 'm(maj7)': 'mMaj7', 'minmaj7': 'mMaj7'
  };
  function readSuffix(text, allowEmpty) {
    var t = text.replace(/\s+/g, '');
    if (!t && !allowEmpty) return null;
    if (SUFFIX_EXACT[t]) return SUFFIX_EXACT[t];
    var q = SUFFIX[t.toLowerCase()];
    return q || null;
  }

  /*
   * A typed chord name -> { root: {letter, acc}, quality }, or null.
   * Accepts: "C", "Cm", "Cdim", "C7", "Cmaj7", "Cm7", "Cm7b5", "F#m", "Bbmaj7" ...
   */
  GL.parseChordName = function (text) {
    var t = String(text || '').trim().replace(/\s+/g, '');
    var m = /^([A-Ga-g])([#♯b♭x]*)(.*)$/.exec(t);
    if (!m) return null;
    var acc = readAccidentals(m[2]);
    if (acc === null) return null;
    var quality = readSuffix(m[3], true);
    if (!quality) return null;
    return { root: { letter: 'CDEFGAB'.indexOf(m[1].toUpperCase()), acc: acc }, quality: quality };
  };

  /*
   * A typed chord type for the chord-pattern test -> quality, or null.
   * Accepts the chord endings (M, m, dim, maj7, 7, m7, m7b5), the words (major, minor ...)
   * or Roman numerals (I, ii, vii°, V7, ii7, viiø7 ...).
   */
  GL.parseQuality = function (text) {
    var t = String(text || '').trim().replace(/\s+/g, '');
    if (!t) return null;
    var q = readSuffix(t, false);
    if (q) return q;
    var m = /^[b♭#♯]?(VII|VI|V|IV|III|II|I|vii|vi|v|iv|iii|ii|i)(.*)$/.exec(t);
    if (!m) return null;
    var upper = m[1] === m[1].toUpperCase();
    var rest = m[2].toLowerCase();
    if (rest === '') return upper ? 'maj' : 'min';
    if (rest === '°' || rest === 'o' || rest === 'dim') return 'dim';
    if (rest === '+' || rest === 'aug') return 'aug';
    if (rest === '7') return upper ? 'dom7' : 'min7';
    if (rest === 'maj7' || rest === 'δ7' || rest === 'm7' && upper) return 'maj7';
    if (rest === 'ø' || rest === 'ø7' || rest === 'm7b5' || rest === 'm7♭5') return 'm7b5';
    if (rest === '°7' || rest === 'o7' || rest === 'dim7') return 'dim7';
    return null;
  };

  // A typed step -> 2 (whole) or 1 (half), or null. Accepts W, H, whole, half.
  GL.parseStep = function (text) {
    var t = String(text || '').trim().toLowerCase();
    if (t === 'w' || t === 'whole' || t === 'whole step') return 2;
    if (t === 'h' || t === 'half' || t === 'half step') return 1;
    return null;
  };

  /*
   * The chord pattern of a mode without a key (e.g. Ionian: I ii iii IV V vi vii°).
   * We build it in C-based spelling; the numerals and types don't depend on the key.
   */
  GL.modeChordPattern = function (modeIndex, sevenths) {
    var anyRoot = { letter: 0, acc: 0 };
    var scale = GL.buildScale(anyRoot, modeIndex);
    return GL.scaleChords(scale, sevenths).map(function (c) {
      return { numeral: c.numeral, quality: c.quality, qualityWord: c.qualityWord };
    });
  };
})();
