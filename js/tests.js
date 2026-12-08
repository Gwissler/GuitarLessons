/*
 * tests.js — Tab 4, "Test yourself".
 *
 *  Test 1: the scale formula (the W / H steps) and the chord pattern (major, minor, diminished ...).
 *  Test 2: the notes of the scale, in order.
 *  Test 3: the chords of the scale: each chord's name and its notes.
 *  Then:   a summary of how the student did, with the right answers for anything missed.
 *
 * Wrong boxes turn red. The student can choose "Try again" (clears the red boxes)
 * or "Next". The score for each test is taken from the first time they press "Check".
 * Typed answers are read by GL.parseNote / parseChordName / parseQuality / parseStep (theory.js).
 */
(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }

  var TEST_NAMES = ['Test 1: Scale and chord formula', 'Test 2: Scale notes', 'Test 3: Chords in the scale'];

  // Where the student is: 0, 1, 2 = tests, 3 = summary. results[i] = { score, total, tries, perfect }.
  var progress = { step: 0, results: [], key: '' };

  function sameNote(a, b) { return a && b && a.letter === b.letter && a.acc === b.acc; }
  function samePitch(a, b) { return a && b && GL.pitchOf(a) === GL.pitchOf(b); }

  function input(id, label, width) {
    return '<input type="text" class="answer" id="' + id + '" aria-label="' + label + '" autocomplete="off" ' +
      'autocapitalize="off" spellcheck="false" style="width:' + (width || 4.5) + 'em">';
  }

  /* ---------------- Instructions ---------------- */

  var HOW_NOTES =
    '<details class="howto" open><summary>How to type notes</summary><ul>' +
    '<li><strong>Natural</strong> notes: just the letter, e.g. <code>C</code>, <code>D</code>, <code>E</code>.</li>' +
    '<li><strong>Sharp</strong> notes: the letter then <code>#</code>, e.g. <code>F#</code>.</li>' +
    '<li><strong>Flat</strong> notes: the letter then a small <code>b</code>, e.g. <code>Bb</code> or <code>Eb</code>.</li>' +
    '<li>Rare double sharps / flats: <code>x</code> or <code>##</code> for double sharp (<code>Fx</code>), <code>bb</code> for double flat (<code>Bbb</code>).</li>' +
    '<li>Upper or lower case both work. Each letter A–G is used exactly once in a scale.</li>' +
    '</ul></details>';

  function howChords(sevenths) {
    return '<details class="howto" open><summary>How to type chords</summary><ul>' +
      '<li><strong>Major</strong>: just the root, e.g. <code>C</code> (or <code>CM</code>).</li>' +
      '<li><strong>Minor</strong>: add a small <code>m</code>, e.g. <code>Dm</code>.</li>' +
      '<li><strong>Diminished</strong>: add <code>dim</code>, e.g. <code>Bdim</code>.</li>' +
      (sevenths ?
        '<li><strong>7th chords</strong>: <code>Cmaj7</code> (major 7th), <code>G7</code> (dominant 7th), ' +
        '<code>Dm7</code> (minor 7th), <code>Bm7b5</code> (half-diminished, minor 7 flat 5).</li>' : '') +
      '<li>Sharps and flats in the root work like notes: <code>F#m</code>, <code>Bb</code>.</li>' +
      '</ul></details>';
  }

  function howPattern(sevenths) {
    return '<details class="howto" open><summary>How to type the chord pattern</summary><ul>' +
      '<li>Type each chord\'s type: <code>M</code> = Major, <code>m</code> = minor, <code>dim</code> = diminished.</li>' +
      (sevenths ? '<li>7th chords: <code>maj7</code> = major 7th, <code>7</code> = dominant 7th, ' +
        '<code>m7</code> = minor 7th, <code>m7b5</code> = half-diminished.</li>' : '') +
      '<li>Roman numerals work too, e.g. <code>I</code>, <code>ii</code>, <code>vii°</code>' +
      (sevenths ? ', <code>V7</code>, <code>ii7</code>' : '') + '.</li>' +
      '</ul></details>';
  }

  /* ---------------- Building each test ---------------- */

  // Each test returns { html, check() -> { right, total }, answers (for the summary) }.
  function buildTest(i, scale, sevenths) {
    var chords = GL.scaleChords(scale, sevenths);
    if (i === 0) {
      // Test 1: steps between the scale numbers, then the chord pattern.
      var html = '<p>Fill in the step (W or H) between each pair of scale notes. The scale numbers are shown as a hint.</p>' +
        '<details class="howto" open><summary>How to type steps</summary><ul>' +
        '<li><code>W</code> = whole step (2 frets), <code>H</code> = half step (1 fret).</li></ul></details>' +
        '<div class="formula-row">';
      var degs = scale.degrees.concat(['8']);
      degs.forEach(function (d, k) {
        html += '<span class="chip">' + d + '</span>';
        if (k < 7) html += input('t1s' + k, 'Step from ' + d + ' to ' + degs[k + 1], 2.6);
      });
      html += '</div><h4 class="test-sub">Chord pattern</h4><p>What type is each chord, from the 1 chord to the 7 chord?</p>' +
        howPattern(sevenths) + '<div class="pattern-row">';
      chords.forEach(function (c, k) {
        html += '<label class="pattern-cell"><span>Chord ' + (k + 1) + '</span>' + input('t1c' + k, 'Type of chord ' + (k + 1), 4.5) + '</label>';
      });
      html += '</div>';
      return {
        html: html,
        check: function () {
          var right = 0;
          for (var k = 0; k < 7; k++) {
            if (mark('t1s' + k, GL.parseStep(val('t1s' + k)) === scale.steps[k])) right++;
            if (mark('t1c' + k, GL.parseQuality(val('t1c' + k)) === chords[k].quality)) right++;
          }
          return { right: right, total: 14 };
        },
        answers: 'Steps: ' + scale.stepLetters.join(' – ') + '<br>Chord pattern: ' +
          chords.map(function (c) { return c.numeral + ' (' + c.qualityWord + ')'; }).join(', ')
      };
    }

    if (i === 1) {
      // Test 2: the 7 notes in order.
      var h2 = '<p>Type the notes of <strong>' + scale.name + '</strong> in order, starting from the root.</p>' + HOW_NOTES +
        '<div class="pattern-row">';
      for (var k = 0; k < 7; k++) {
        h2 += '<label class="pattern-cell"><span>Note ' + (k + 1) + (k === 0 ? ' (root)' : '') + '</span>' +
          input('t2n' + k, 'Note ' + (k + 1), 4) + '</label>';
      }
      h2 += '</div><p class="hint-line" id="t2hint" aria-live="polite"></p>';
      return {
        html: h2,
        check: function () {
          var right = 0, spelling = false;
          scale.notes.forEach(function (n, k) {
            var typed = GL.parseNote(val('t2n' + k));
            var ok = sameNote(typed, n);
            if (!ok && samePitch(typed, n)) spelling = true;
            if (mark('t2n' + k, ok)) right++;
          });
          $('t2hint').textContent = spelling ? 'Some red notes are the right sound but the wrong letter name. ' +
            'Remember: each letter A–G is used exactly once, in order.' : '';
          return { right: right, total: 7 };
        },
        answers: 'Notes: ' + scale.notes.map(GL.noteName).join(' – ')
      };
    }

    // Test 3: chord names and the notes in each chord.
    var size = sevenths ? 4 : 3;
    var roles = sevenths ? ['Root', '3rd', '5th', '7th'] : ['Root', '3rd', '5th'];
    var h3 = '<p>For each chord, from the 1 chord to the 7 chord, type the <strong>chord name</strong> and the ' +
      '<strong>notes in the chord</strong> in order (root, 3rd, 5th' + (sevenths ? ', 7th' : '') + ').</p>' +
      howChords(sevenths) + HOW_NOTES + '<div class="chord-test">' +
      '<div class="ct-head"><span>#</span><span>Chord name</span>' + roles.map(function (r) { return '<span>' + r + '</span>'; }).join('') + '</div>';
    chords.forEach(function (c, k) {
      h3 += '<div class="ct-row"><span class="ct-num">' + (k + 1) + '</span>' + input('t3c' + k, 'Chord ' + (k + 1) + ' name', 5.5);
      for (var j = 0; j < size; j++) h3 += input('t3c' + k + 'n' + j, 'Chord ' + (k + 1) + ' ' + roles[j], 3.6);
      h3 += '</div>';
    });
    h3 += '</div>';
    return {
      html: h3,
      check: function () {
        var right = 0;
        chords.forEach(function (c, k) {
          var typed = GL.parseChordName(val('t3c' + k));
          if (mark('t3c' + k, typed && sameNote(typed.root, c.root) && typed.quality === c.quality)) right++;
          c.notes.forEach(function (n, j) {
            if (mark('t3c' + k + 'n' + j, sameNote(GL.parseNote(val('t3c' + k + 'n' + j)), n))) right++;
          });
        });
        return { right: right, total: 7 * (size + 1) };
      },
      answers: chords.map(function (c) {
        return '<strong>' + c.name + '</strong>: ' + c.notes.map(GL.noteName).join(' ');
      }).join('<br>')
    };
  }

  function val(id) { return $(id).value; }

  // Colour a box green (right) or red (wrong). Returns whether it was right.
  function mark(id, ok) {
    var el = $(id);
    el.classList.toggle('wrong', !ok);
    el.classList.toggle('right', !!ok);
    el.setAttribute('aria-invalid', ok ? 'false' : 'true');
    return !!ok;
  }

  /* ---------------- Running the tests ---------------- */

  function renderStep() {
    var s = GL.state.scale;
    var sevenths = !!GL.state.testSevenths;
    var body = $('test-body');
    var stepper = TEST_NAMES.map(function (n, i) {
      var cls = i === progress.step ? 'current' : (progress.results[i] ? 'done' : '');
      return '<li class="' + cls + '">' + n.split(':')[0] + '</li>';
    }).join('') + '<li class="' + (progress.step === 3 ? 'current' : '') + '">Summary</li>';
    $('test-steps').innerHTML = stepper;

    if (progress.step === 3) { renderSummary(); return; }

    var test = buildTest(progress.step, s, sevenths);
    body.innerHTML = '<article class="box test-box"><h3>' + TEST_NAMES[progress.step] + '</h3>' + test.html +
      '<p class="test-msg" id="test-msg" role="status"></p>' +
      '<div class="toolbar" id="test-btns"><button class="btn btn-primary" id="test-check">Check my answers</button></div></article>';

    var checked = false;
    function doCheck() {
      var r = test.check();
      var res = progress.results[progress.step] || { score: r.right, total: r.total, tries: 0 };
      res.tries++;
      if (!checked) { res.score = r.right; res.total = r.total; }   // score from the first check
      res.perfect = r.right === r.total;
      res.answers = test.answers;
      progress.results[progress.step] = res;
      checked = true;

      var msg = $('test-msg');
      var btns = $('test-btns');
      if (r.right === r.total) {
        msg.className = 'test-msg good';
        msg.textContent = 'All ' + r.total + ' correct. Well done!';
        btns.innerHTML = '<button class="btn btn-primary" id="test-next">' + (progress.step === 2 ? 'Next: see your summary' : 'Next') + '</button>';
      } else {
        msg.className = 'test-msg bad';
        msg.textContent = r.right + ' of ' + r.total + ' correct. The boxes in red need another look.';
        btns.innerHTML = '<button class="btn btn-primary" id="test-retry">Try again</button>' +
          '<button class="btn" id="test-next">' + (progress.step === 2 ? 'Next: see your summary' : 'Next') + '</button>';
        $('test-retry').addEventListener('click', tryAgain);
      }
      $('test-next').addEventListener('click', function () { progress.step++; renderStep(); window.scrollTo(0, $('panel-test').offsetTop); });
    }

    // Clear the red boxes so the student can have another go.
    function tryAgain() {
      var wrong = body.querySelectorAll('input.wrong');
      wrong.forEach(function (el) { el.value = ''; el.classList.remove('wrong'); el.removeAttribute('aria-invalid'); });
      $('test-msg').textContent = '';
      $('test-btns').innerHTML = '<button class="btn btn-primary" id="test-check">Check my answers</button>';
      $('test-check').addEventListener('click', doCheck);
      if (wrong[0]) wrong[0].focus();
    }

    $('test-check').addEventListener('click', doCheck);
    // Pressing Enter in any box checks the answers.
    body.querySelectorAll('input.answer').forEach(function (el) {
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && $('test-check')) { e.preventDefault(); doCheck(); }
      });
      el.addEventListener('input', function () { el.classList.remove('wrong', 'right'); });
    });
    var first = body.querySelector('input.answer');
    if (first && document.activeElement && document.activeElement.closest && document.activeElement.closest('#panel-test')) first.focus();
  }

  function renderSummary() {
    var body = $('test-body');
    var totalRight = 0, totalAll = 0;
    var rows = TEST_NAMES.map(function (n, i) {
      var r = progress.results[i];
      if (!r) return '<tr><td>' + n + '</td><td colspan="3" class="muted">Skipped</td></tr>';
      totalRight += r.score; totalAll += r.total;
      var pct = Math.round(100 * r.score / r.total);
      return '<tr><td>' + n + '</td><td><strong>' + r.score + ' / ' + r.total + '</strong> (' + pct + '%)</td><td>' +
        r.tries + '</td><td>' + (r.perfect ? '<span class="good">All correct</span>' : '<span class="bad">Some left to fix</span>') + '</td></tr>';
    }).join('');
    var overall = totalAll ? Math.round(100 * totalRight / totalAll) : 0;
    var verdict = overall === 100 ? 'Perfect score! You know ' + GL.state.scale.name + ' inside out.' :
      overall >= 80 ? 'Great work. Review the answers below, then try another key.' :
      overall >= 50 ? 'Good progress. Look over the answers below and have another go.' :
      'Keep practising: revisit Tabs 1 and 3, then try again.';

    var answers = TEST_NAMES.map(function (n, i) {
      var r = progress.results[i];
      if (r && r.perfect) return '';
      var a = buildTest(i, GL.state.scale, !!GL.state.testSevenths).answers;
      return '<h4 class="test-sub">' + n + '</h4><p>' + a + '</p>';
    }).join('');

    body.innerHTML = '<article class="box test-box"><h3>Your summary: ' + GL.state.scale.name + '</h3>' +
      '<p class="summary-score">' + totalRight + ' / ' + totalAll + ' <span>(' + overall + '%, first try)</span></p>' +
      '<p>' + verdict + '</p>' +
      '<table class="simple"><thead><tr><th>Test</th><th>Score (first try)</th><th>Tries</th><th>Result</th></tr></thead><tbody>' +
      rows + '</tbody></table>' +
      (answers ? '<h3 style="margin-top:20px">Correct answers for the tests you missed</h3>' + answers : '') +
      '<div class="toolbar" style="margin-top:16px"><button class="btn btn-primary" id="test-restart">Start the tests again</button>' +
      '<button class="btn" id="test-newkey">Choose a new key (Tab 1)</button></div></article>';
    $('test-restart').addEventListener('click', function () { reset(); renderStep(); });
    $('test-newkey').addEventListener('click', function () { $('tab-choose').click(); window.scrollTo(0, 0); });
  }

  function reset() { progress = { step: 0, results: [], key: GL.state.scale ? GL.state.scale.name : '' }; }

  GL.TestTab = {
    render: function () {
      var panel = $('panel-test');
      var s = GL.state.scale;
      if (!s) {
        panel.innerHTML = '<h2>Test yourself</h2><div class="placeholder">First choose a mode and key on ' +
          '<strong>Tab 1</strong>, then click <strong>Generate</strong>.</div>';
        return;
      }
      if (progress.key !== s.name) reset();   // a new key starts the tests again
      panel.innerHTML =
        '<h2>Test yourself</h2>' +
        '<p class="test-scale">Scale: <strong>' + s.name + '</strong></p>' +
        '<div class="toolbar"><label class="check"><input type="checkbox" id="test-7ths"' + (GL.state.testSevenths ? ' checked' : '') +
        '> Include 7th chords</label><span class="small muted">Changing this starts the tests again.</span></div>' +
        '<ol class="test-steps" id="test-steps"></ol>' +
        '<div id="test-body"></div>';
      $('test-7ths').addEventListener('change', function (e) {
        GL.state.testSevenths = e.target.checked;
        GL.saveState();
        reset();
        renderStep();
      });
      renderStep();
    }
  };
})();
