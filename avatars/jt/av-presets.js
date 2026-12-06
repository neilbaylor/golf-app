// JT avatar — expression tables for the AV module in sketchy-golf.html (same format as Neil's av-presets.js).
// Face: eyes 42/58 at y=51 (static #avEyes transform, open eyes), brows ~y45-47, mouth ~y66-76 tucked under the moustache overlay image, beard chin ~y79.4; rest = his warm, slightly crooked smile (the corner on his left a touch higher).
// Shared by avatar.svg (no hat) and avatar-hat.svg.
//
// INTEGRATION: pass these to AV.addArt('jt', html, MOUTH, BROWS), or, to replace the active
// tables, swap them for `let MOUTH = { ... };` / `let BROWS = { ... };` inside `const AV = (() => {`.
  let MOUTH = {
    rest: ['M39.8 67.6 Q50 69.2 60.2 66.6 Q58.8 72.2 50.2 72.6 Q41.4 72.4 39.8 67.6 Z', 'url(#avTe)'],
    closed: ['M43.4 69.4 Q50 71.4 57 68.6', 'none'],
    small: ['M45.5 69.7 Q50 75 54.5 69.7 Q50 70.8 45.5 69.7 Z', 'url(#avMo)'],
    wide: ['M42.4 68.9 Q50 80.7 57.6 68.9 Q50 71 42.4 68.9 Z', 'url(#avMo)'],
    o: ['M47.1 71.8 a2.9 3.6 0 1 0 5.8 0 a2.9 3.6 0 1 0 -5.8 0 Z', 'url(#avMo)'],
    ee: ['M42.8 69.1 Q50 75.4 57.2 69.1 Q50 70.7 42.8 69.1 Z', 'url(#avMo)'],
    grin: ['M39.2 67 Q50 68.6 60.8 66 Q59.2 74.2 50.2 74.6 Q41.2 74.2 39.2 67 Z', 'url(#avGr)'],
    frown: ['M43.9 73.3 Q50 68.8 56.1 73.3', 'none'],
    shock: ['M46 72.7 a4 5.1 0 1 0 7.9 0 a4 5.1 0 1 0 -7.9 0 Z', 'url(#avMo)'],
    tight: ['M44.1 70.8 Q47.3 69.9 50 70.7 T55.9 70.3', 'none'],
    wobble: ['M42.8 71 q1.8 -1.9 3.6 0 t3.6 0 t3.6 0 t3.6 0', 'none']
  };
  let BROWS = {
    neutral: 'M36.0 47.6 Q40.8 46.4 46.0 46.3 M54.0 46.3 Q59.2 46.4 64.0 47.6',
    focus: 'M36.0 47.2 Q40.8 46.4 46.0 47.0 M54.0 47.0 Q59.2 46.4 64.0 47.2',
    up: 'M36.0 45.6 Q40.8 43.8 46.0 43.8 M54.0 43.8 Q59.2 43.8 64.0 45.6',
    sad: 'M36.0 48.0 Q40.8 47.4 46.0 45.4 M54.0 45.4 Q59.2 47.4 64.0 48.0',
    happy: 'M36.0 46.4 Q40.8 44.8 46.0 44.8 M54.0 44.8 Q59.2 44.8 64.0 46.4'
  };
