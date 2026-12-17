// Ryan avatar — expression tables for the AV module in sketchy-golf.html (same format as Neil's av-presets.js).
// Face: eyes 42/58 at y=51 (static #avEyes transform, a smiling squint), brows ~y44.4-48 (clear of the cap bill), mouth ~y67-73 under the moustache overlay image, beard chin ~y82.8; rest = his warm closed smile (B).
// Shared by avatar.svg (no hat) and avatar-hat.svg.
//
// INTEGRATION: pass these to AV.addArt('piggy', html, MOUTH, BROWS), or, to replace the active
// tables, swap them for `let MOUTH = { ... };` / `let BROWS = { ... };` inside `const AV = (() => {`.
  let MOUTH = {
    rest: ['M41.4 67.6 Q50 73.6 58.6 67.2', 'none'],
    closed: ['M43.2 69.4 Q50 71.6 56.8 69.0', 'none'],
    small: ['M45.5 69.7 Q50 75 54.5 69.7 Q50 70.8 45.5 69.7Z', 'url(#avMo)'],
    wide: ['M42.4 68.9 Q50 80.7 57.6 68.9 Q50 71 42.4 68.9Z', 'url(#avMo)'],
    o: ['M47.1 71.8 a2.9 3.6 0 1 0 5.8 0 a2.9 3.6 0 1 0 -5.8 0Z', 'url(#avMo)'],
    ee: ['M42.8 69.1 Q50 75.4 57.2 69.1 Q50 70.7 42.8 69.1Z', 'url(#avMo)'],
    grin: ['M39.6 67.2 Q50 69.4 60.4 66.8 Q58.8 75.0 50.0 75.4 Q41.4 75.0 39.6 67.2Z', 'url(#avGr)'],
    frown: ['M43.9 73.3 Q50 68.8 56.1 73.3', 'none'],
    shock: ['M46 72.7 a4 5.1 0 1 0 7.9 0 a4 5.1 0 1 0 -7.9 0Z', 'url(#avMo)'],
    tight: ['M44.1 70.8 Q47.3 69.9 50 70.7 T55.9 70.3', 'none'],
    wobble: ['M42.8 71 q1.8 -1.9 3.6 0 t3.6 0 t3.6 0 t3.6 0', 'none']
  };
  let BROWS = {
    neutral: 'M36.0 47.5 Q40.8 46.4 46.0 47.0 M54.0 47.0 Q59.2 46.4 64.0 47.5',
    focus: 'M36.0 47.0 Q40.8 46.4 46.0 48.0 M54.0 48.0 Q59.2 46.4 64.0 47.0',
    up: 'M36.0 45.8 Q40.8 44.4 46.0 44.9 M54.0 44.9 Q59.2 44.4 64.0 45.8',
    sad: 'M36.0 48.0 Q40.8 47.7 46.0 46.2 M54.0 46.2 Q59.2 47.7 64.0 48.0',
    happy: 'M36.0 46.8 Q40.8 45.5 46.0 46.0 M54.0 46.0 Q59.2 45.5 64.0 46.8'
  };
