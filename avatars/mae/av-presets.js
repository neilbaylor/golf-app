// Mae avatar — expression tables for the AV module in sketchy-golf.html (same format as Neil's av-presets.js).
// Face: eyes 42/58 at y=51 (static #avEyes transform, big round eyes, rx 3.25), brows ~y42-46, mouth ~y64.8-73.6, chin ~y77.4; rest = sweet smile showing her top teeth (standard avTe), happy = open grin (avGr). In game: mouse-ear headband (no hat).
// Shared by avatar.svg (no hat) and avatar-hat.svg.
//
// INTEGRATION: pass these to AV.addArt('mae', html, MOUTH, BROWS), or, to replace the active
// tables, swap them for `let MOUTH = { ... };` / `let BROWS = { ... };` inside `const AV = (() => {`.
  let MOUTH = {
    rest: ['M41.4 64.6 Q50 68.0 58.6 64.6 C57.6 69.6 54.2 71.6 50 71.6 C45.8 71.6 42.4 69.6 41.4 64.6Z', 'url(#avTe)'],
    closed: ['M44.8 66.4 Q50 69.0 55.2 66.4', 'none'],
    small: ['M46 66.7 Q50 71.5 54 66.7 Q50 67.7 46 66.7 Z', 'url(#avMo)'],
    wide: ['M43.3 66 Q50 76.7 56.7 66 Q50 67.9 43.3 66 Z', 'url(#avMo)'],
    o: ['M47.4 68.6 a2.6 3.3 0 1 0 5.1 0 a2.6 3.3 0 1 0 -5.1 0 Z', 'url(#avMo)'],
    ee: ['M43.6 66.2 Q50 71.8 56.4 66.2 Q50 67.5 43.6 66.2 Z', 'url(#avMo)'],
    grin: ['M42.0 64.8 Q50 67.8 58.0 64.8 Q56.4 73.4 50 73.6 Q43.6 73.4 42.0 64.8Z', 'url(#avGr)'],
    frown: ['M44.6 70 Q50 65.8 55.4 70', 'none'],
    shock: ['M46.5 69.4 a3.5 4.6 0 1 0 7 0 a3.5 4.6 0 1 0 -7 0 Z', 'url(#avMo)'],
    tight: ['M44.7 67.7 Q47.6 66.9 50 67.5 T55.3 67.2', 'none'],
    wobble: ['M43.6 67.9 q1.6 -1.7 3.2 0 t3.2 0 t3.2 0 t3.2 0', 'none']
  };
  let BROWS = {
    neutral: 'M37.2 45.2 Q41.4 43.4 45.6 44.4 M54.4 44.4 Q58.6 43.4 62.8 45.2',
    focus: 'M37.4 44.2 Q41.4 44.0 45.6 45.8 M54.4 45.8 Q58.6 44.0 62.6 44.2',
    up: 'M37.2 43.8 Q41.4 41.8 45.6 42.8 M54.4 42.8 Q58.6 41.8 62.8 43.8',
    sad: 'M37.4 45.4 Q41.4 45.2 45.6 43.0 M54.4 43.0 Q58.6 45.2 62.6 45.4',
    happy: 'M37.2 44.6 Q41.4 42.6 45.6 43.6 M54.4 43.6 Q58.6 42.6 62.8 44.6'
  };
