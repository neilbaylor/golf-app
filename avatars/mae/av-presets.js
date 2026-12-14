// Mae avatar — expression tables for the AV module (same format as Neil's av-presets.js). v2 likeness pass, 13 Dec (tools/avatar/mae.py).
// Face: eyes 40.8/59.2 at y=50.6 (static #avEyes transform, blue-grey eyes, rx 2.9 ry 2.9 scaled 1.15/1.02), light brows ~y42.2-45.8 just under her puffy bangs (edge ~y40-42.5),
// mouth ~y64-74.4, chin ~y77.7; rest = her smile with lips and small top teeth (avLp), happy = big open grin (avGr). In game: mouse-ear headband (no hat).
// Shared by avatar.svg (no hat) and avatar-hat.svg.
//
// INTEGRATION: pass these to AV.addArt('mae', html, MOUTH, BROWS), or, to replace the active
// tables, swap them for `let MOUTH = { ... };` / `let BROWS = { ... };` inside `const AV = (() => {`.
  let MOUTH = {
    rest: ['M43.6 65.0 Q50 67.0 56.4 65.0 Q55.0 69.6 50 69.8 Q45.0 69.6 43.6 65.0Z', 'url(#avLp)'],
    closed: ['M44.0 66.0 Q50 69.0 56.0 66.0', 'none'],
    small: ['M46 66.6 Q50 71.6 54 66.6 Q50 67.6 46 66.6Z', 'url(#avMo)'],
    wide: ['M43.3 65.8 Q50 76.8 56.7 65.8 Q50 67.8 43.3 65.8Z', 'url(#avMo)'],
    o: ['M47.4 68.6 a2.6 3.3 0 1 0 5.1 0 a2.6 3.3 0 1 0 -5.1 0Z', 'url(#avMo)'],
    ee: ['M43.6 66.0 Q50 71.8 56.4 66.0 Q50 67.4 43.6 66.0Z', 'url(#avMo)'],
    grin: ['M40.8 64.0 Q50 67.8 59.2 64.0 Q57.6 74.0 50 74.4 Q42.4 74.0 40.8 64.0Z', 'url(#avGr)'],
    frown: ['M44.6 70.0 Q50 65.8 55.4 70.0', 'none'],
    shock: ['M46.5 69.4 a3.5 4.6 0 1 0 7 0 a3.5 4.6 0 1 0 -7 0Z', 'url(#avMo)'],
    tight: ['M44.7 67.6 Q47.6 66.8 50 67.4 T55.3 67.1', 'none'],
    wobble: ['M43.6 67.8 q1.6 -1.7 3.2 0 t3.2 0 t3.2 0 t3.2 0', 'none']
  };
  let BROWS = {
    neutral: 'M36.8 45.0 Q40.8 43.6 44.8 44.4 M55.2 44.4 Q59.2 43.6 63.2 45.0',
    focus: 'M37.0 44.2 Q40.8 44.4 44.8 45.8 M55.2 45.8 Q59.2 44.4 63.0 44.2',
    up: 'M36.8 43.6 Q40.8 42.2 44.8 43.0 M55.2 43.0 Q59.2 42.2 63.2 43.6',
    sad: 'M37.0 45.4 Q40.8 45.2 44.8 43.2 M55.2 43.2 Q59.2 45.2 63.0 45.4',
    happy: 'M36.8 44.6 Q40.8 43.0 44.8 43.8 M55.2 43.8 Q59.2 43.0 63.2 44.6'
  };
