# Guitar Scale and Chord Lessons: rules for Claude

Guitar Scale and Chord Lessons is a free website that teaches guitar scales and chord theory for
any key in any of the 7 musical modes. The product plan, scope and build stages
are in `PLAN.md`. Follow the plan and build one stage at a time.

## Standing rules

1. **The owner is not a developer.** When you finish any piece of work, explain
   every change in plain English:
   - what changed, why, and how to check it;
   - define or avoid technical terms;
   - give step-by-step instructions for anything the owner has to do themselves.
2. **Keep it a static site.** Use only HTML, CSS and JavaScript files that GitHub
   Pages can serve as they are. That means:
   - no server, database or backend code;
   - no build step;
   - nothing that costs money to run.

   Free fonts loaded in the browser (such as Noto Music) are fine.
3. **Keep files simple and well commented.**
   - Prefer plain, readable code over clever code.
   - Give each file a short comment at the top saying what it does.
   - Comment any music-theory calculation so a non-developer could follow the
     logic.
4. **Music theory must be correct.** Check any change to scales, chords, note
   spelling or fretboard positions against keys worked out by hand before
   opening the pull request.
5. **Never change `main` directly.**
   - Do all work on a new branch named `claude/<short-description>`.
   - Push the branch and open a pull request for the owner to review.
   - Never merge the pull request yourself.
   - In the pull request description, include the same plain-English summary of
     the changes.
6. **Ask before coding.** If a requirement is unclear, ask the owner before
   writing code.

## Project facts

- **Hosting:** GitHub Pages, published from `main`, at
  `https://gwissler.github.io/GuitarLessons/`.
- **Guitar:** standard tuning (E A D G B E), right-handed fretboard, frets 0–15.
- **Modes:** Ionian, Dorian, Phrygian, Lydian, Mixolydian, Aeolian, Locrian.
  There is no separate Major/minor (Tonic) choice.
- **Keys:**
  - Key Letter A–G, plus an Accidental (Natural, Sharp or Flat).
  - If a key needs double sharps or double flats, offer the easier key that
    sounds the same.
- **Notes per beat:**
  - 1 – quarter notes (default);
  - 2 – eighth notes;
  - 3 – triplets;
  - 4 – sixteenth notes.
- **Tempo:** 60–140 BPM in steps of 20 (default 80).
- **Practice timer:** 20 minutes by default.
- **Sound:** made by the browser (a plucked-string method called Karplus-Strong).
  Use no sound files.
- **Sheet music:** treble clef. Guitar music is written one octave higher than it
  sounds.
- **Saving:** choices are saved only in the user's browser on their device.
- **Look:** lean and minimalist:
  - warm wood tones for the header and headings;
  - a warm off-white page with white cards;
  - orange for root notes;
  - amber only for friendly warnings.
- **Stages:** the build is split into 5 stages (A–E), listed in `PLAN.md`.
- **Theory check:** run the hand-worked key checks in `checks/theory-check.html`
  after any change to `js/theory.js`, `js/fretboard.js`, `js/staff.js`, `js/positions.js` or `js/chord-shapes.js`.
