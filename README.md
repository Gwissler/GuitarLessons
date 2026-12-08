# Guitar Scale and Chord Lessons

A free website that teaches guitar scales and chord theory for any key in any of
the 7 musical modes. It shows each scale:

- on the fretboard;
- on sheet music (treble clef);
- in the 5 CAGED shapes.

It also lets students play along with a metronome, learn the chords in the key,
and test themselves.

**Status:** version 1 is complete (all 5 stages, A–E). The full plan is in
[PLAN.md](PLAN.md).

## What's in it

1. **Choose mode & key:** pick one of the 7 modes and a key. Learn how the mode
   sounds and see:
   - its formula;
   - its chord pattern;
   - the scale on the fretboard and on sheet music.
2. **Scale lesson:**
   - a practice timer;
   - root notes;
   - 7 scale positions;
   - the 5 CAGED boxes;
   - connecting the boxes, with play-along and metronome.
3. **Chord lessons:**
   - the 7 chords of the scale;
   - common progressions to play;
   - chord charts (full chords, triads, inversions).
4. **Test yourself:**
   - three tests (formula, notes, chords);
   - wrong answers marked in red;
   - a summary at the end.

## Try it on your computer

1. Download the files (green **Code** button, then **Download ZIP**).
2. Unzip them.
3. Double-click `index.html`.

You need an internet connection for the treble-clef symbol (a free Google
font).

## Put it online (free, with GitHub Pages)

1. Make the repository public: **Settings** → scroll to **Danger Zone** →
   **Change visibility** → **Public**.
2. In **Settings**, click **Pages** in the left menu.
3. Under **Build and deployment**:
   1. Set **Source** to **Deploy from a branch**.
   2. Choose branch **main** and folder **/ (root)**.
   3. Click **Save**.
4. Wait a minute or two. The site appears at
   `https://gwissler.github.io/GuitarLessons/`.

## Checking the music theory

Open `checks/theory-check.html` in a browser. It compares the site's answers
against answers worked out by hand. These cover:
- scales and chords;
- fretboard positions and sheet-music pitches;
- the CAGED boxes;
- chord shapes;
- how test answers are read.
