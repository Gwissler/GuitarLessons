/*
 * tabs-coming-soon.js — temporary content for Tabs 2, 3 and 4.
 *
 * Before Generate is clicked, each tab asks the student to choose a mode and key.
 * After Generate, it shows the chosen scale and says the lessons are coming
 * in a later stage. Each tab will get its own file as it is built.
 */
(function () {
  'use strict';

  var TABS = [
    { id: 'panel-scales', title: 'Scale lesson',
      text: 'The practice timer, root notes, scale positions, CAGED shapes and play-along are coming in a later stage.' },
    { id: 'panel-chords', title: 'Chord lessons',
      text: 'The chords in the key, chord charts and common progressions are coming in a later stage.' },
    { id: 'panel-test', title: 'Test yourself',
      text: 'The scale and chord tests are coming in a later stage.' }
  ];

  GL.ComingSoonTabs = {
    render: function () {
      var s = GL.state.scale;
      TABS.forEach(function (t) {
        var panel = document.getElementById(t.id);
        if (!s) {
          panel.innerHTML = '<h2>' + t.title + '</h2>' +
            '<div class="placeholder">First choose a mode and key on <strong>Tab 1</strong>, ' +
            'then click <strong>Generate</strong>.</div>';
        } else {
          panel.innerHTML = '<h2>' + t.title + ': ' + s.name + '</h2>' +
            '<div class="placeholder">' + t.text + '</div>';
        }
      });
    }
  };
})();
