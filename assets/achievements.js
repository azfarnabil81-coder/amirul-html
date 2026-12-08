/* ★ Your achievements ★  Used by the Achievements page and the Gallery page.
   (1 to 5 only: anything after the 5th is ignored)
   Each one has one picture, named in  img:  (the files are in assets/achievements/). */
const ACHIEVEMENTS = [
  { t: '3rd place · Pesko Run', y: 2026, stack: 'Karnival Sukan Pesko 104 · UiTM Samarahan 1', img: 'assets/achievements/pesko-run-3rd-place.webp',
    d: 'Amirul Irfan won 3rd place in the Pesko Run, the convocation run for UiTM’s 104th convocation.', f: ['3rd place', 'Convocation run', 'Pesko 104'] },
  { t: '2nd place · Colour Run', y: 2026, stack: 'Colour Run', img: 'assets/achievements/colour-run-2nd-place.webp',
    d: 'Amirul Irfan won 2nd place in the Colour Run.', f: ['2nd place', 'Medal', 'Prize hamper'] },
  { t: 'Running, a new career', y: 2026, stack: 'Passion for running · Strava', img: 'assets/achievements/running-passion.jpg',
    d: 'This year Amirul’s passion for running grew into his new career.', f: ['Runs tracked on Strava', 'Distances up to 21.01 km', 'From passion to career'] }
].slice(0, 5);
