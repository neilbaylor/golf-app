// Mae avatar — expression tables for the AV module in sketchy-golf.html (same format as Neil's av-presets.js).
// Face: eyes 40.7/59.3 at y=51 (static #avEyes transform, soft slightly almond eyes, rx 3.42 ry 2.96), pale brows ~y42.6-46.6, mouth ~y64.4-73.6, chin ~y77.8; rest = her wide closed-ish smile with lips and small top teeth (avLp), happy = open grin (avGr). In game: mouse-ear headband (no hat).
// Shared by avatar.svg (no hat) and avatar-hat.svg.
//
// INTEGRATION: pass these to AV.addArt('mae', html, MOUTH, BROWS), or, to replace the active
// tables, swap them for `let MOUTH = { ... };` / `let BROWS = { ... };` inside `const AV = (() => {`.
  let MOUTH = {
    rest: ['M42.2 64.8 Q50 66.8 57.8 64.8 Q55.8 69.4 50 69.6 Q44.2 69.4 42.2 64.8Z', 'url(#avLp)'],
    closed: ['M44.0 66.2 Q50 69.0 56.0 66.2', 'none'],
    small: ['M46 66.7 Q50 71.5 54 66.7 Q50 67.7 46 66.7 Z', 'url(#avMo)'],
    wide: ['M43.3 66 Q50 76.7 56.7 66 Q50 67.9 43.3 66 Z', 'url(#avMo)'],
    o: ['M47.4 68.6 a2.6 3.3 0 1 0 5.1 0 a2.6 3.3 0 1 0 -5.1 0 Z', 'url(#avMo)'],
    ee: ['M43.6 66.2 Q50 71.8 56.4 66.2 Q50 67.5 43.6 66.2 Z', 'url(#avMo)'],
    grin: ['M41.2 64.4 Q50 67.8 58.8 64.4 Q57.2 73.2 50 73.6 Q42.8 73.2 41.2 64.4Z', 'url(#avGr)'],
    frown: ['M44.6 70 Q50 65.8 55.4 70', 'none'],
    shock: ['M46.5 69.4 a3.5 4.6 0 1 0 7 0 a3.5 4.6 0 1 0 -7 0 Z', 'url(#avMo)'],
    tight: ['M44.7 67.7 Q47.6 66.9 50 67.5 T55.3 67.2', 'none'],
    wobble: ['M43.6 67.9 q1.6 -1.7 3.2 0 t3.2 0 t3.2 0 t3.2 0', 'none']
  };
  let BROWS = {
    neutral: 'M37.0 46.0 Q41.0 44.4 45.0 45.2 M55.0 45.2 Q59.0 44.4 63.0 46.0',
    focus: 'M37.2 45.0 Q41.0 45.0 45.0 46.6 M55.0 46.6 Q59.0 45.0 62.8 45.0',
    up: 'M37.0 44.4 Q41.0 42.6 45.0 43.6 M55.0 43.6 Q59.0 42.6 63.0 44.4',
    sad: 'M37.2 46.2 Q41.0 46.0 45.0 43.8 M55.0 43.8 Q59.0 46.0 62.8 46.2',
    happy: 'M37.0 45.4 Q41.0 43.6 45.0 44.4 M55.0 44.4 Q59.0 43.6 63.0 45.4'
  };
