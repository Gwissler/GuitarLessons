# Guitar Lessons: Product Plan

## 1. Product brief

**What it is:** a free website that teaches guitar scales and chord theory for
any key in any of the 7 musical modes (such as Major, Dorian and Minor).

**Who it is for:** guitar students who know a few chords and want to understand
*why* scales and chords work. It also helps students who want to learn to read
sheet music.

**What it does:**
- Explains the theory behind the chosen mode: how it sounds, its formula and its
  chord pattern.
- Shows the scale on a guitar fretboard and on a treble clef staff.
- Lets the student play along at a chosen speed, with a metronome.
- Shows the chords in the key, with chord charts and common chord progressions.
- Tests the student's knowledge and shows a score.

**What success looks like:** a student picks a mode and key, practises for 20
minutes with the timer, and can then pass the tests for that key.

## 2. User flow

1. **Open the site.** The student lands on Tab 1. The other tabs ask them to
   choose a mode and key first.
2. **Choose a mode (Tab 1).** The student clicks one of 7 mode buttons. A
   description box shows:
   - how the mode sounds, where it is used, and its special note;
   - its scale formula, as steps (W W H…) and as numbers (1 2 ♭3…);
   - its chord pattern.
3. **Choose a key (Tab 1).** The student picks a Key Letter (A–G) and an
   Accidental (Natural, Sharp or Flat), then clicks **Generate**.
   - If the key would need double sharps or double flats, a friendly note offers
     an easier key that sounds the same (for example, Eb instead of D#).
4. **See the results (Tab 1).** A box shows:
   - the scale name;
   - its notes and the steps between them;
   - a fretboard up to fret 12 (Full, Triad or Pentatonic notes);
   - a "walk the scale" player that shows each note on the treble clef.

   The button now reads **Regenerate**.
5. **Practise the scale (Tab 2).**
   - The student sets the timer (20 minutes by default) and starts it.
   - They work through the 4 lessons:
     1. find the root notes;
     2. the 7 scale positions;
     3. the 5 CAGED shapes;
     4. connecting the shapes.
   - They choose the tempo, notes per beat, and metronome on or off.
6. **Learn the chords (Tab 3).** The student:
   - reads the chord theory;
   - switches between 3-note and 7th chords;
   - plays each chord and each common progression;
   - studies the chord charts.
7. **Test yourself (Tab 4).**
   - The student takes the 3 tests:
     1. formulas;
     2. scale notes;
     3. chords.
   - Wrong boxes turn red, and the student chooses **Try again** or **Next**.
   - After Test 3, a summary shows their scores and the correct answers.
8. **Change key and repeat.** The student goes back to Tab 1, changes the mode
   or key, and clicks **Regenerate**. All tabs update.

## 3. Scope for version 1

### In scope

**Tab 1 – Choose your mode and key**
- **Mode picker:** 7 mode buttons, each tagged as major-sounding,
  minor-sounding or diminished (Locrian).
- **Mode description:**
  - how the mode sounds, where it is used, and its special note;
  - its parent major scale.
- **Formula box:** steps and numbers.
- **Chord pattern box:** for the selected key.
- **Key choice:**
  - Key Letter dropdown (A–G);
  - Accidental dropdown (default: Natural);
  - Generate / Regenerate button.
- **Awkward keys:** a friendly note offering the easier key.
- **Results box:**
  - scale name, notes and steps;
  - fretboard to fret 12 (Full, Triad or Pentatonic);
  - "walk the scale" player with treble clef.

**Tab 2 – Scale Lesson**
- **Practice timer:** 20 minutes by default and you can change it. Start, Pause
  and Reset buttons, with a chime and a message when time is up.
- **Practice settings:**
  - tempo: 60–140 BPM in steps of 20 (default 80);
  - notes per beat:
    - 1 – quarter notes (default);
    - 2 – eighth notes;
    - 3 – triplets;
    - 4 – sixteenth notes;
  - metronome: on or off, with a one-bar count-in.
- **Lesson 1 – Find the root:** every root note on every string, up to fret 15.
- **Lesson 2 – Scale positions:** the scale in 7 positions, each shown on the
  treble clef.
- **Lesson 3 – CAGED shapes:**
  - the 5 shapes, lowest to highest;
  - Full scale or Pentatonic;
  - play up, down, or up and down.
- **Lesson 4 – Connecting the boxes:**
  - all 5 shapes on one fretboard;
  - play up the neck or down the neck.

**Tab 3 – Chord Scale Lessons**
- **Theory recap:** chord theory at the top.
- **Chord switch:** 3-note chords or 7th chords.
- **Chord cards:** 7 cards in order (I to vii°). Each card shows:
  - the chord name and its type;
  - each note and its role (Root, 3rd, ♭3rd, 5th, ♭7th…);
  - a Play button that strums the chord.
- **Common progressions:** each with a Play button:
  - Rock & Blues, including the 12-bar blues;
  - Pop;
  - Jazz;
  - 50s;
  - Canon;
  - one signature progression for the mode.
- **Chord charts:** for each chord, up to fret 15:
  - Full chords;
  - Triads;
  - Inversions.

  Click a chart to hear it.

**Tab 4 – Test Yourself**
- Headed with the scale name, for example "Scale: D Dorian".
- **"Include 7th chords" checkbox:** off by default.
- **Test 1:** scale steps (with the scale numbers as hints) and the chord
  pattern.
- **Test 2:** the scale's notes in order.
- **Test 3:** each chord's name and its notes.
- **Typing instructions on every test:**
  - notes: `#` for sharp, `b` for flat;
  - chords: `C` (major), `Cm` (minor), `Cdim` (diminished), and `C7`, `Cmaj7`,
    `Cm7`, `Cm7b5` for 7th chords.
- **Marking:** wrong boxes turn red, and the student can choose Try again or
  Next.
- **Right sound, wrong letter:** a hint when a note sounds right but uses the
  wrong letter name (D# where the key needs Eb).
- **Summary after Test 3:** the score on each test, plus the correct answers for
  anything missed.

**Across the site**
- **Label notes by:** note name (D, E, F…) or scale number (1, 2, ♭3…).
- **Click any note on a fretboard** to hear it and see it on the staff.
- **Saved choices:** the last mode, key and settings are saved on the student's
  device.
- **Phones:** works on phones and tablets. Wide fretboards scroll sideways.

### Out of scope for version 1

- **Other tunings and left-handed fretboards:** standard tuning only, right-handed
  only.
- **Real recorded guitar sounds:** the browser makes a guitar-like sound instead.
- **Listening to the student play:** the site does not use a microphone or mark
  the student's playing.
- **Accounts and progress tracking:** no logins, and no progress history across
  devices.
- **Other scales:** harmonic minor, melodic minor, blues scale and exotic scales.
- **Other chord types:** sus, add9 and extended chords such as 9ths and 13ths.
- **Other notation:** guitar tablature and rhythm notation (the staff shows note
  pitches only).
- **Printing and downloads:** no printable worksheets or PDF downloads.
- **Languages:** English only.

## 4. Technical choices, in plain English

| Choice | What it means | Why |
|---|---|---|
| **A "static" website** | The site is just a few files: HTML (the page layout), CSS (the colours and styling) and JavaScript (the part that makes it interactive). There is no server or database. | It's free to host, has nothing that can break behind the scenes, and nothing needs updating or paying for. |
| **Hosted on GitHub Pages** | GitHub's free service turns files in the repo into a public website. | It costs nothing and updates automatically when changes are approved. GitHub Pages needs the repo to be **public**. |
| **No "build step"** | The files run exactly as written. There is no extra tool that converts them first. | Simpler to maintain, and anyone can open the files and read them. |
| **Sound made by the browser** | Web browsers have a built-in sound engine. The site uses a well-known method (called "Karplus-Strong") that imitates a plucked string. | No sound files to record or download, and every note on the neck is available. |
| **Drawings made in code** | The fretboards, chord charts and staff are drawn by the page itself as sharp, scalable pictures (called "SVG"). | They stay crisp at any size and update instantly for any key. |
| **One free music font** | A free Google font (Noto Music) draws the treble clef symbol. | It looks like real sheet music without needing image files. |
| **Music theory worked out by code** | The page works out every scale, chord and fretboard position from the mode formula, instead of using pre-written lists. | Every key and mode is always correct and consistent. Each calculation is checked against keys worked out by hand. |
| **Saving on the device** | The browser's own small storage area remembers the last choices. | No accounts or servers needed. The trade-off is that choices don't follow the student to another device. |
| **Small, well-commented files** | Each part (theory, sound, fretboard, staff, each tab) lives in its own file, with notes explaining what it does. | Easier to fix or change one part without breaking the others. |

## 5. Build plan: small stages

Each stage is built on its own branch and sent to the owner as a pull request (a
proposed change to review and approve). Each stage ends with something the owner
can open and check.

| Stage | What gets built | How the owner checks it |
|---|---|---|
| **0. Set up** | A README, this plan, an empty page with the 4 tabs, colours and fonts. Turn on GitHub Pages. | The site opens, and clicking each tab switches pages. |
| **1. Theory engine** | The hidden "brain": builds the scale notes, steps, numbers and chords for any mode and key, including the friendly note for awkward keys. Checked against keys worked out by hand. | A short report listing several keys next to their hand-checked answers. |
| **2. Tab 1 – Mode and key** | Mode buttons, description, formula and chord pattern boxes, key dropdowns, Generate / Regenerate, and the results box (scale name, notes, steps). | Pick D Dorian: the notes read D E F G A B C. Change to Eb Major and click Regenerate. |
| **3. Fretboard and staff** | The fretboard drawing (Full / Triad / Pentatonic), the treble clef staff, and the "walk the scale" display on Tab 1. | The notes appear on the right frets, and the staff matches. |
| **4. Sound and player** | The guitar-like sound, the metronome, and the tempo and notes-per-beat settings. "Walk the scale" can now play. | Press Play and hear the scale in time with the clicks at 60, 80 and 140 BPM. |
| **5. Tab 2 – Timer and Lessons 1–2** | Practice timer, Lesson 1 (root notes) and Lesson 2 (7 positions with staff). | The timer counts down and chimes. Roots and positions are correct and play. |
| **6. Tab 2 – Lessons 3–4** | The 5 CAGED shapes (Full or Pentatonic) and Connecting the boxes (up or down the neck). | Each shape plays, and the whole neck plays up and down. |
| **7. Tab 3 – Chords** | Theory recap, 3-note / 7th switch, the 7 chord cards with Play, and the common progressions. | The chords for C Major read C Dm Em F G Am Bdim and sound right. |
| **8. Tab 3 – Chord charts** | Full chords, triads and inversions for each chord, up to fret 15. Click a chart to hear it. | Spot-check a few charts against a chord book. |
| **9. Tab 4 – Tests** | Tests 1–3, red marking, Try again / Next, the 7th-chord option, and the summary. | Take each test with some deliberate mistakes, and check the red boxes and the summary. |
| **10. Polish** | Phone layout, saved choices, final checks in several browsers, and fixes. | Use it on your phone, and reload the page to see your choices remembered. |

## 6. Decisions made

- **No Tonic dropdown:** the mode decides whether the scale sounds major or
  minor.
- **Key choice:** the Key Letter is a dropdown (A–G). Keys that need double
  sharps or double flats get a friendly note offering the easier key.
- **Sound:** a guitar-like sound made by the browser, with a metronome that can
  be turned on and off.
- **Notes per beat:**
  - 1 – quarter notes;
  - 2 – eighth notes;
  - 3 – triplets;
  - 4 – sixteenth notes.
- **CAGED shapes:** all 5 shapes (C, A, G, E, D).
- **Chords:** Tab 3 can switch between 3-note chords and 7th chords. The tests
  use 3-note chords by default, with an option to include 7th chords.
- **Test 1:** asks for the steps (W and H), and shows the scale numbers as a
  hint. A summary appears after Test 3.
- **Where it lives:** the GuitarLessons repo. This plan, the README and the
  rules file were added directly to `main` to start the repo. Every later change
  goes through a pull request.
- **Visibility:** the repo is public, so it can be hosted free on GitHub Pages.
