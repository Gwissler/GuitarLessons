/*
 * scale-lessons.js — Tab 2, "Scale lesson".
 *
 *  - Practice timer (20 minutes by default) with Start / Pause / Reset and a chime at the end.
 *  - Practice settings (tempo, notes per beat, metronome) shared with Tab 1.
 *  - Lesson 1: find the root note everywhere on the neck (frets 0–15).
 *  - Lesson 2: the 7 scale positions (three notes per string), with sheet music.
 *  - Lesson 3: the 5 CAGED shapes, Full scale or Pentatonic, with sheet music.
 *  - Lesson 4: connecting the 5 shapes, playing up or down the whole neck.
 *
 * The shapes themselves are worked out in positions.js.
 */
(function () {
  'use strict';

  /* ================= Practice timer ================= */

  var timer = { minutes: 20, remaining: 20 * 60, running: false, endAt: 0, tick: null };

  function fmt(sec) {
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function renderTimer(box) {
    box.innerHTML =
      '<div class="timer">' +
      '  <div><h3>Practice timer</h3><p class="small muted" style="margin:0">Set how long you want to practise, then press Start.</p></div>' +
      '  <label class="field inline"><span>Minutes</span>' +
      '    <input type="number" id="timer-min" min="1" max="120" step="1" value="' + timer.minutes + '"></label>' +
      '  <div class="timer-clock" id="timer-clock" aria-live="off">' + fmt(timer.remaining) + '</div>' +
      '  <button class="btn btn-primary" id="timer-start">Start</button>' +
      '  <button class="btn" id="timer-reset">Reset</button>' +
      '</div>' +
      '<div class="timer-done" id="timer-done" hidden role="status"></div>';

    var input = box.querySelector('#timer-min');
    var startBtn = box.querySelector('#timer-start');
    var clock = box.querySelector('#timer-clock');
    var done = box.querySelector('#timer-done');

    function show() {
      clock.textContent = fmt(timer.remaining);
      startBtn.textContent = timer.running ? 'Pause' : (timer.remaining < timer.minutes * 60 && timer.remaining > 0 ? 'Resume' : 'Start');
    }

    // Count down using the real clock, so it stays accurate even if the page is busy.
    function update() {
      timer.remaining = Math.max(0, Math.round((timer.endAt - Date.now()) / 1000));
      show();
      if (timer.remaining === 0) {
        clearInterval(timer.tick);
        timer.running = false;
        show();
        GL.Sound.chime();
        done.innerHTML = '<strong>Time\'s up!</strong> Great practice session: ' + timer.minutes +
          ' minute' + (timer.minutes === 1 ? '' : 's') + '. Take a break, or press Reset to go again.';
        done.hidden = false;
      }
    }

    input.addEventListener('change', function () {
      var v = Math.round(Number(input.value));
      if (!(v >= 1)) v = 1;
      if (v > 120) v = 120;
      input.value = v;
      timer.minutes = v;
      if (!timer.running) { timer.remaining = v * 60; show(); }
      GL.state.timerMinutes = v;
      GL.saveState();
    });

    startBtn.addEventListener('click', function () {
      GL.Sound.ensure();   // allow the chime to play later
      done.hidden = true;
      if (timer.running) {                       // Pause
        clearInterval(timer.tick);
        timer.running = false;
      } else {                                   // Start or Resume
        if (timer.remaining <= 0) timer.remaining = timer.minutes * 60;
        timer.endAt = Date.now() + timer.remaining * 1000;
        timer.running = true;
        timer.tick = setInterval(update, 250);
      }
      show();
    });

    box.querySelector('#timer-reset').addEventListener('click', function () {
      clearInterval(timer.tick);
      timer.running = false;
      timer.remaining = timer.minutes * 60;
      done.hidden = true;
      show();
    });
    show();
  }

  /* ================= Shared lesson pieces ================= */

  /*
   * Builds a lesson's fretboard, staff, "now playing" line and play buttons.
   * buttons: [{ label, sequence() }] where sequence() returns the notes to play.
   */
  function lessonPlayer(box, opts) {
    var fb = new GL.Fretboard(box.querySelector('.fb-scroll'), { maxFret: opts.maxFret || 15, onNoteClick: function (n) {
      GL.Player.stop();
      GL.Sound.note(n.midi);
      fb.setActive(n);
      if (staff && staffNotes) staff.setActive(indexOf(staffNotes, n));
      setNow(n);
    } });
    var staffBox = box.querySelector('.staff-scroll');
    var staff = staffBox ? new GL.Staff(staffBox) : null;
    var staffNotes = null;
    var nowEl = box.querySelector('.now');
    var controls = box.querySelector('.play-row');

    function indexOf(list, n) {
      for (var i = 0; i < list.length; i++) if (list[i].midi === n.midi) return i;
      return -1;
    }
    function setNow(n, extra) {
      nowEl.innerHTML = n ? (extra || '') + 'Now: <strong>' + GL.noteName(n.note) + '</strong> (scale number ' +
        n.degree + ') on the ' + GL.placeText(n) + '.' : (opts.idleText || 'Press a Play button, or click any note.');
    }

    var api = {
      fb: fb,
      staff: staff,
      setStaff: function (notes) { staffNotes = notes; if (staff) staff.draw(notes); },
      setNow: setNow,
      clear: function () { fb.setActive(null); if (staff) staff.setActive(-1); setNow(null); },
      // Replace the play buttons. Each button toggles between Play and Stop.
      setButtons: function (buttons) {
        controls.innerHTML = '';
        buttons.forEach(function (b, i) {
          var btn = document.createElement('button');
          btn.className = 'btn' + (i === 0 ? ' btn-primary' : '');
          btn.textContent = '▶ ' + b.label;
          btn.addEventListener('click', function () {
            if (btn.dataset.playing === '1') { GL.Player.stop(); return; }
            var seq = b.sequence();
            GL.Player.play(seq, {
              onStep: function (item, k) {
                var n = item.n || item;
                if (b.onStep) b.onStep(item, k);
                fb.setActive(n);
                if (staff && staffNotes) staff.setActive(indexOf(staffNotes, n));
                setNow(n, item.prefix);
              },
              onDone: function () { btn.dataset.playing = ''; btn.textContent = '▶ ' + b.label; }
            });
            btn.dataset.playing = '1';
            btn.textContent = '■ Stop';
          });
          controls.appendChild(btn);
        });
      }
    };
    setNow(null);
    return api;
  }

  function lessonHtml(num, title, intro, withStaff, extraTools) {
    return '<article class="box lesson">' +
      '<p class="lesson-num">Lesson ' + num + '</p>' +
      '<h3 class="lesson-title">' + title + '</h3>' +
      '<div class="lesson-intro">' + intro + '</div>' +
      '<div class="toolbar lesson-tools">' + (extraTools || '') + '</div>' +
      '<div class="fb-scroll"></div>' +
      (withStaff ? '<div class="staff-scroll"></div>' : '') +
      '<p class="now" aria-live="polite"></p>' +
      '<div class="toolbar play-row"></div>' +
      '</article>';
  }

  /* ================= Lesson 1: root notes ================= */

  function lesson1(box, scale) {
    var root = GL.noteName(scale.root);
    box.innerHTML = lessonHtml(1, 'Find the root: every ' + root + ' on the neck',
      '<p>The root (<strong>' + root + '</strong>) is "home" for ' + scale.name + '. Every scale shape and chord is ' +
      'built around it, so learning where it sits on each string is the first step.</p>' +
      '<p class="small muted"><strong>Tips:</strong> the same note repeats 12 frets higher (the 12th fret is the octave). ' +
      'An octave up is also 2 strings higher and 2 frets higher (from the low E or A string), ' +
      'or 2 strings higher and 3 frets higher (from the D or G string, because the B string is tuned differently).</p>',
      false);
    var p = lessonPlayer(box, { maxFret: 15, idleText: 'Press Play to hear every ' + root + ', string by string.' });
    var roots = GL.fretNotes(scale, 0, 15, [0]);
    p.fb.draw(roots);
    // Play string by string, from the low E string up, low frets first.
    p.setButtons([
      { label: 'Play every ' + root + ', string by string', sequence: function () { return roots; } }
    ]);
  }

  /* ================= Lesson 2: the 7 positions ================= */

  function lesson2(box, scale) {
    var positions = GL.scalePositions(scale);
    var maxFret = Math.max(15, Math.max.apply(null, positions.map(function (p) { return p.to; })));
    box.innerHTML = lessonHtml(2, 'Play the scale in 7 positions',
      '<p>Here the scale is played with <strong>3 notes on every string</strong>. There are 7 positions, one starting ' +
      'on each note of the scale on the low E string, working up the neck. Each position covers more than 2 octaves.</p>' +
      '<p class="small muted">Read along on the staff: each note lights up as it plays.</p>',
      true);
    var p = lessonPlayer(box, { maxFret: maxFret });
    var tools = box.querySelector('.lesson-tools');
    var current = 0;

    function show(i) {
      current = i;
      var pos = positions[i];
      p.fb.draw(pos.notes, [{ from: Math.max(pos.from, 0), to: pos.to, label: 'Position ' + (i + 1) }]);
      p.setStaff(pos.notes);
      p.clear();
    }
    tools.appendChild(GL.segmented('Position', positions.map(function (pos, i) {
      return { value: i, label: (i + 1) + ' · starts on ' + GL.noteName(scale.notes[pos.startDeg]) + ' (fret ' + pos.from + ')' };
    }), 0, function (i) { GL.Player.stop(); show(i); }));

    p.setButtons([
      { label: 'Play up', sequence: function () { return positions[current].notes; } },
      { label: 'Play down', sequence: function () { return positions[current].notes.slice().reverse(); } },
      { label: 'Play up and down', sequence: function () { return GL.upAndDown(positions[current].notes); } }
    ]);
    show(0);
  }

  /* ================= Lesson 3: CAGED shapes ================= */

  var SHAPE_CONTENT = [
    { value: 'full', label: 'Full scale' },
    { value: 'pentatonic', label: 'Pentatonic' }
  ];

  function lesson3(box, scale, content, onContent) {
    var degs = GL.viewDegrees(scale.modeIndex, content);
    var shapes = GL.cagedShapes(scale, degs);
    box.innerHTML = lessonHtml(3, 'Learn the CAGED boxes',
      '<p>The <strong>CAGED system</strong> splits the neck into 5 boxes, each about 5 frets wide. Each box is named ' +
      'after the open chord shape (<strong>C, A, G, E or D</strong>) that its root notes form. Going up the neck, ' +
      'they always come in the order C → A → G → E → D, then start again.</p>' +
      '<p class="small muted">Learn one box at a time: play it up and down until it feels natural, then move to the next.</p>',
      true);
    var p = lessonPlayer(box, { maxFret: 15 });
    var tools = box.querySelector('.lesson-tools');
    var current = 0;

    function show(i) {
      current = i;
      var sh = shapes[i];
      p.fb.draw(sh.notes, [{ from: sh.from, to: sh.to, label: sh.name }]);
      p.setStaff(sh.notes);
      p.clear();
    }
    tools.appendChild(GL.segmented('Notes', SHAPE_CONTENT, content, function (v) { GL.Player.stop(); onContent(v); }));
    tools.appendChild(GL.segmented('Box', shapes.map(function (sh, i) {
      return { value: i, label: (i + 1) + ' · ' + sh.name + ' (frets ' + sh.from + '–' + sh.to + ')' };
    }), 0, function (i) { GL.Player.stop(); show(i); }));

    p.setButtons([
      { label: 'Play up', sequence: function () { return shapes[current].notes; } },
      { label: 'Play down', sequence: function () { return shapes[current].notes.slice().reverse(); } },
      { label: 'Play up and down', sequence: function () { return GL.upAndDown(shapes[current].notes); } }
    ]);
    show(0);
  }

  /* ================= Lesson 4: connecting the boxes ================= */

  /*
   * Up the neck: box 1 going up, box 2 going down, box 3 going up ... so each box
   * flows into the next one without jumping back. Down the neck does the same in reverse.
   * A note repeated where two boxes meet is only played once.
   */
  function neckSequence(shapes, upTheNeck) {
    var order = shapes.map(function (s, i) { return i; });
    if (!upTheNeck) order.reverse();
    var seq = [];
    order.forEach(function (si, k) {
      var notes = shapes[si].notes.slice();
      var goingUp = upTheNeck ? (k % 2 === 0) : (k % 2 === 1);
      if (!goingUp) notes.reverse();
      notes.forEach(function (n) {
        var last = seq[seq.length - 1];
        if (last && last.n.midi === n.midi) return;
        seq.push({ n: n, midi: n.midi, shape: si,
          prefix: '<span class="tag">' + shapes[si].name + '</span> ' });
      });
    });
    return seq;
  }

  function lesson4(box, scale, content, onContent) {
    var degs = GL.viewDegrees(scale.modeIndex, content);
    var shapes = GL.cagedShapes(scale, degs);
    var all = GL.fretNotes(scale, 0, 15, degs);
    box.innerHTML = lessonHtml(4, 'Connect the boxes up and down the neck',
      '<p>The 5 boxes overlap and join up to cover the whole neck. Play through them in order to connect them: ' +
      'going <strong>up the neck</strong>, play the first box up, the next box down, the next up, and so on. ' +
      'Going <strong>down the neck</strong> does the same from the top.</p>' +
      '<p class="small muted">The box being played is shaded, and its notes are shown on the staff.</p>',
      true);
    var p = lessonPlayer(box, { maxFret: 15 });
    var tools = box.querySelector('.lesson-tools');
    var shown = -1;

    function drawBox(si) {
      shown = si;
      var regions = shapes.map(function (sh, i) {
        return { from: sh.from, to: sh.to, label: sh.letter, className: i === si ? 'current' : 'faint' };
      });
      p.fb.draw(all, regions);
      if (si >= 0) p.setStaff(shapes[si].notes); else p.setStaff([]);
    }
    tools.appendChild(GL.segmented('Notes', SHAPE_CONTENT, content, function (v) { GL.Player.stop(); onContent(v); }));

    function onStep(item) { if (item.shape !== shown) drawBox(item.shape); }
    p.setButtons([
      { label: 'Play up the neck', sequence: function () { return neckSequence(shapes, true); }, onStep: onStep },
      { label: 'Play down the neck', sequence: function () { return neckSequence(shapes, false); }, onStep: onStep }
    ]);
    drawBox(-1);
  }

  /* ================= The whole tab ================= */

  var shapeContent = 'full';   // Full scale or Pentatonic, shared by Lessons 3 and 4

  GL.ScaleTab = {
    init: function () {
      if (GL.state.timerMinutes >= 1 && GL.state.timerMinutes <= 120) {
        timer.minutes = GL.state.timerMinutes;
        timer.remaining = timer.minutes * 60;
      }
      var panel = document.getElementById('panel-scales');
      panel.innerHTML =
        '<h2 id="scales-title">Scale lesson</h2>' +
        '<div class="box timer-box" id="timer-box"></div>' +
        '<div id="scales-body"></div>';
      renderTimer(document.getElementById('timer-box'));
      GL.ScaleTab.render();
    },

    // Redraw the lessons for the current scale (the timer keeps running).
    render: function () {
      var s = GL.state.scale;
      var body = document.getElementById('scales-body');
      var title = document.getElementById('scales-title');
      if (!s) {
        title.textContent = 'Scale lesson';
        body.innerHTML = '<div class="placeholder" style="margin-top:16px">First choose a mode and key on <strong>Tab 1</strong>, ' +
          'then click <strong>Generate</strong>. The practice timer above works any time.</div>';
        return;
      }
      title.textContent = 'Scale lesson: ' + s.name;
      body.innerHTML =
        '<div class="box settings-box"><h3>Practice settings</h3>' +
        '<p class="small muted" style="margin:0">These apply to every Play button on the site. ' +
        'Changes apply the next time you press Play.</p><div id="scales-settings"></div></div>' +
        '<div id="lesson1"></div><div id="lesson2"></div><div id="lesson3"></div><div id="lesson4"></div>';
      var set = document.getElementById('scales-settings');
      GL.Settings.render(set);
      GL.Settings.renderLabelSwitch(set.querySelector('.settings-bar'));

      lesson1(document.getElementById('lesson1'), s);
      lesson2(document.getElementById('lesson2'), s);
      function drawShapes() {
        lesson3(document.getElementById('lesson3'), s, shapeContent, setContent);
        lesson4(document.getElementById('lesson4'), s, shapeContent, setContent);
      }
      function setContent(v) { shapeContent = v; drawShapes(); }
      drawShapes();
    }
  };
})();
