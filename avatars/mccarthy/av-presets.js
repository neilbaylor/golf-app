// McCarthy avatar — expression tables for the AV module in sketchy-golf.html (same format as Neil's av-presets.js).
// Face: eyes 42/58 at y=51 (static #avEyes transform, slightly hooded), brows ~y45-47, mouth ~y67-73 under the moustache overlay image, beard chin ~y84.4; rest = the big friendly grin.
// Shared by avatar.svg (no hat) and avatar-hat.svg.
//
// INTEGRATION: pass these to AV.addArt('mccarthy', html, MOUTH, BROWS), or, to replace the active
// tables, swap them for `let MOUTH = { ... };` / `let BROWS = { ... };` inside `const AV = (() => {`.
  let MOUTH = {
    rest: ['M40.0 67.4 Q50 69.4 60.0 67.0 Q58.4 72.8 50.0 73.2 Q41.6 72.9 40.0 67.4Z', 'url(#avTe)'],
    closed: ['M43.2 69.4 Q50 71.6 56.8 69.0', 'none'],
    small: ['M45.5 69.7 Q50 75 54.5 69.7 Q50 70.8 45.5 69.7Z', 'url(#avMo)'],
    wide: ['M42.4 68.9 Q50 80.7 57.6 68.9 Q50 71 42.4 68.9Z', 'url(#avMo)'],
    o: ['M47.1 71.8 a2.9 3.6 0 1 0 5.8 0 a2.9 3.6 0 1 0 -5.8 0Z', 'url(#avMo)'],
    ee: ['M42.8 69.1 Q50 75.4 57.2 69.1 Q50 70.7 42.8 69.1Z', 'url(#avMo)'],
    grin: ['M39.0 66.8 Q50 69.0 61.0 66.4 Q59.4 75.0 50.0 75.4 Q40.8 75.0 39.0 66.8Z', 'url(#avGr)'],
    frown: ['M43.9 73.3 Q50 68.8 56.1 73.3', 'none'],
    shock: ['M46 72.7 a4 5.1 0 1 0 7.9 0 a4 5.1 0 1 0 -7.9 0Z', 'url(#avMo)'],
    tight: ['M44.1 70.8 Q47.3 69.9 50 70.7 T55.9 70.3', 'none'],
    wobble: ['M42.8 71 q1.8 -1.9 3.6 0 t3.6 0 t3.6 0 t3.6 0', 'none']
  };
  let BROWS = {
    neutral: 'M35.8 46.8 Q40.8 45.9 46.2 46.3 M53.8 46.3 Q59.2 45.9 64.2 46.8',
    focus: 'M35.8 46.2 Q40.8 45.9 46.2 47.4 M53.8 47.4 Q59.2 45.9 64.2 46.2',
    up: 'M35.8 45.0 Q40.8 43.6 46.2 44.0 M53.8 44.0 Q59.2 43.6 64.2 45.0',
    sad: 'M35.8 47.4 Q40.8 47.2 46.2 45.4 M53.8 45.4 Q59.2 47.2 64.2 47.4',
    happy: 'M35.8 46.0 Q40.8 44.8 46.2 45.1 M53.8 45.1 Q59.2 44.8 64.2 46.0'
  };
