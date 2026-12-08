/*
 * tab-choose.js — Tab 1, "Choose mode & key".
 *
 * Step 1: the 7 mode buttons, and three boxes that explain the chosen mode
 *         (about the mode, its scale formula, its chord pattern).
 * Step 2: the Key Letter and Accidental dropdowns and the Generate button.
 * Then:   a results box with the scale name, its notes and the steps between them,
 *         plus the fretboard and "walk the scale" with sheet music (scale-walk.js).
 *
 * The theory itself (which notes, which chords) comes from theory.js.
 */
(function () {
  'use strict';

  var ORDINALS = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th'];
  var FAMILY_TEXT = { major: 'Major-sounding', minor: 'Minor-sounding', diminished: 'Diminished' };

  function $(id) { return document.getElementById(id); }

  // The root note currently chosen in the dropdowns (may not be generated yet).
  function selectedRoot() {
    return {
      letter: parseInt($('key-letter').value, 10),
      acc: parseInt($('key-accidental').value, 10)
    };
  }

  // A row of "chips": items with W / H markers between them.
  // items = labels; steps = half steps between neighbours (2 = W, 1 = H).
  function chipsHtml(items, steps, rootFirst) {
    var html = '<div class="chips">';
    items.forEach(function (item, i) {
      var isRoot = rootFirst && (i === 0 || i === items.length - 1);
      html += '<span class="chip' + (isRoot ? ' root' : '') + '">' + item + '</span>';
      if (i < items.length - 1) {
        var w = steps[i] === 2;
        html += '<span class="gap' + (w ? '' : ' half') + '" title="' +
          (w ? 'Whole step: 2 frets' : 'Half step: 1 fret') + '">' + (w ? 'W' : 'H') + '</span>';
      }
    });
    return html + '</div>';
  }

  /* ---------------- Step 1: mode buttons ---------------- */

  function buildModeButtons() {
    var grid = $('mode-grid');
    grid.innerHTML = '';
    GL.MODES.forEach(function (mode, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'mode-btn';
      b.setAttribute('role', 'radio');
      b.dataset.index = i;
      b.innerHTML = '<span class="mode-name">' + mode.name + '</span>' +
        '<span class="mode-aka">' + mode.aka + '</span>' +
        '<span class="tag">' + FAMILY_TEXT[mode.family] + '</span>';
      b.addEventListener('click', function () { selectMode(i); });
      grid.appendChild(b);
    });
    // Arrow keys move between modes, as in a normal radio group.
    grid.addEventListener('keydown', function (e) {
      var d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 :
              (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      var next = (GL.state.modeIndex + d + 7) % 7;
      selectMode(next);
      grid.children[next].focus();
    });
  }

  function selectMode(i) {
    GL.state.modeIndex = i;
    var buttons = $('mode-grid').children;
    for (var k = 0; k < buttons.length; k++) {
      var on = k === i;
      buttons[k].setAttribute('aria-checked', on ? 'true' : 'false');
      buttons[k].tabIndex = on ? 0 : -1;
    }
    renderModeBoxes();
    GL.saveState();
  }

  /* ---------------- Step 1: the three explanation boxes ---------------- */

  function renderModeBoxes() {
    var m = GL.state.modeIndex;
    var mode = GL.MODES[m];
    var root = selectedRoot();
    var scale = GL.buildScale(root, m);
    var keyName = GL.noteName(root) + ' ' + mode.name;
    var parent = GL.parentMajor(root, m);

    // Box 1: about the mode
    var parentText = m === 0
      ? 'Ionian <em>is</em> the major scale, so ' + keyName + ' is simply ' + GL.noteName(root) + ' major.'
      : mode.name + ' is the major scale started from its <strong>' + ORDINALS[m] + ' note</strong>. ' +
        'So ' + keyName + ' uses exactly the same notes as <strong>' + GL.noteName(parent) +
        ' major</strong>, but treats ' + GL.noteName(root) + ' as home.';
    $('mode-about').innerHTML =
      '<h3>About ' + mode.name + '</h3>' +
      '<p><span class="tag">' + FAMILY_TEXT[mode.family] + '</span> <span class="muted small">' + mode.aka + '</span></p>' +
      '<p><span class="label">How it sounds:</span> ' + mode.sound + '</p>' +
      '<p><span class="label">Where it\'s used:</span> ' + mode.uses + '</p>' +
      '<p><span class="label">What makes it special:</span> ' + mode.special + '</p>' +
      '<p><span class="label">Where it comes from:</span> ' + parentText + '</p>';

    // Box 2: scale formula (steps and degree numbers)
    var degreesWithOctave = scale.degrees.concat(['8']);
    var majorNote = m === 0 ? '' :
      '<p class="small muted">The ♭ and ♯ signs show which notes are one fret lower (♭) or higher (♯) ' +
      'than in the major scale. Those notes give ' + mode.name + ' its sound.</p>';
    $('mode-formula').innerHTML =
      '<h3>' + mode.name + ' scale formula</h3>' +
      '<p class="small"><span class="label">Steps between the notes</span></p>' +
      chipsHtml(degreesWithOctave, scale.steps, true) +
      '<p class="small"><span class="label">Step pattern:</span> ' + scale.stepLetters.join(' – ') + '</p>' +
      '<p class="small muted"><strong>W</strong> = whole step = 2 frets. <strong>H</strong> = half step = 1 fret. ' +
      'The 7 steps always add up to 12 frets, which brings you back to the root one octave higher (8).</p>' +
      majorNote;

    // Box 3: chord pattern, for the key chosen in Step 2
    var triads = GL.scaleChords(scale, false);
    var sevenths = GL.scaleChords(scale, true);
    var rows = triads.map(function (c, i) {
      return '<tr><td class="numeral">' + c.numeral + '</td><td><strong>' + c.name + '</strong></td>' +
        '<td>' + c.qualityWord + '</td><td>' + sevenths[i].name + '</td></tr>';
    }).join('');
    $('mode-chords').innerHTML =
      '<h3>' + mode.name + ' chord pattern in ' + GL.noteName(root) + '</h3>' +
      '<table class="simple"><thead><tr><th>#</th><th>Chord</th><th>Type</th><th>7th chord</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table>' +
      '<p class="small muted" style="margin-top:10px">Each chord is built by stacking every other note of the scale ' +
      '(notes 1, 3, 5, and 7 for a 7th chord). Upper-case numerals are major chords, lower-case are minor, ' +
      'and ° means diminished. The pattern is the same in every key; only the letter names change.</p>' +
      (scale.hasDouble ? '<p class="small muted">This key needs double sharps or flats; see the note after Generate.</p>' : '');
  }

  /* ---------------- Step 2: Generate ---------------- */

  // Called by the Generate / Regenerate button.
  // If the key needs double sharps/flats, show a friendly note first.
  function onGenerate() {
    var root = selectedRoot();
    var m = GL.state.modeIndex;
    var scale = GL.buildScale(root, m);
    var warn = $('key-warning');
    if (scale.hasDouble) {
      var easier = GL.findEasierKey(root, m);
      showKeyWarning(scale, easier);
      return;
    }
    warn.hidden = true;
    generate(root);
  }

  function showKeyWarning(scale, easier) {
    var warn = $('key-warning');
    var doubles = scale.notes.filter(function (n) { return Math.abs(n.acc) > 1; }).map(GL.noteName);
    var html = '<p><strong>Heads up:</strong> ' + scale.name + ' needs double ' +
      (doubles[0] && doubles[0].indexOf('♯') >= 0 ? 'sharps' : 'flats') + ' (' + doubles.join(', ') +
      '), which are hard to read.</p>';
    if (easier) {
      var easyName = GL.noteName(easier) + ' ' + GL.MODES[scale.modeIndex].name;
      html += '<p><strong>' + easyName + '</strong> sounds exactly the same and is much easier to read. ' +
        'Guitarists almost always use it instead.</p>' +
        '<button class="btn btn-primary" id="use-easier">Use ' + easyName + '</button>' +
        '<button class="btn" id="keep-hard">Keep ' + scale.name + ' anyway</button>';
    } else {
      html += '<button class="btn" id="keep-hard">Continue with ' + scale.name + '</button>';
    }
    warn.innerHTML = html;
    warn.hidden = false;
    if (easier) {
      $('use-easier').addEventListener('click', function () {
        $('key-letter').value = String(easier.letter);
        $('key-accidental').value = String(easier.acc);
        warn.hidden = true;
        renderModeBoxes();
        generate(easier);
      });
    }
    $('keep-hard').addEventListener('click', function () {
      warn.hidden = true;
      generate(scale.root);
    });
  }

  // Build the scale for real, show the results, and tell the other tabs.
  function generate(root) {
    GL.state.letter = root.letter;
    GL.state.acc = root.acc;
    GL.state.scale = GL.buildScale(root, GL.state.modeIndex);
    $('generate-btn').textContent = 'Regenerate';
    renderResults();
    GL.saveState();
    GL.onScaleChanged();
  }

  /* ---------------- Results box ---------------- */

  function renderResults() {
    var s = GL.state.scale;
    var names = s.notes.map(GL.noteName);
    var withOctave = names.concat([names[0]]);
    var rows = s.notes.map(function (n, i) {
      return '<tr><td><strong>' + s.degrees[i] + '</strong></td><td>' + names[i] + '</td><td>' +
        (s.steps[i] === 2 ? 'W (whole step, 2 frets)' : 'H (half step, 1 fret)') +
        ' to ' + (i === 6 ? names[0] + ' (8)' : names[i + 1]) + '</td></tr>';
    }).join('');

    $('results').innerHTML =
      '<div class="box results">' +
      '<p class="muted small" style="margin:0">Your scale</p>' +
      '<p class="scale-title">' + s.name + '</p>' +
      '<p><span class="label">Notes in the scale:</span> ' + names.join(' – ') + '</p>' +
      chipsHtml(withOctave, s.steps, true) +
      '<h3 style="margin-top:18px">How the notes are separated, by scale degree</h3>' +
      '<table class="simple"><thead><tr><th>Degree</th><th>Note</th><th>Step to the next note</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table>' +
      '<div id="scale-walk"></div>' +
      '</div>';
    // The fretboard and "walk the scale" section (see scale-walk.js).
    GL.ScaleWalk.render($('scale-walk'));
  }

  /* ---------------- Start-up ---------------- */

  GL.ChooseTab = {
    init: function () {
      buildModeButtons();
      $('key-letter').value = String(GL.state.letter);
      $('key-accidental').value = String(GL.state.acc);
      // Changing the dropdowns updates the explanation boxes straight away;
      // the results only change when Generate / Regenerate is clicked.
      $('key-letter').addEventListener('change', function () { $('key-warning').hidden = true; renderModeBoxes(); });
      $('key-accidental').addEventListener('change', function () { $('key-warning').hidden = true; renderModeBoxes(); });
      $('generate-btn').addEventListener('click', onGenerate);
      selectMode(GL.state.modeIndex);
      if (GL.state.wasGenerated) generate({ letter: GL.state.letter, acc: GL.state.acc });
    }
  };
})();
