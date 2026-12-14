"""v995 (Neil 13 Dec, from the gameplay agent's list): the shot card's lie row fits its wording with far fewer page
measurements. Same answer as before: the first wording (in order) that fits at some size, at the largest size that fits
(CSS size, then 10.5 down to 8.5 in .5 steps); text width only shrinks as the size does, so instead of trying every size
from the top it starts from the size the measured width points to and steps from there (usually 2 measurements, was up
to 6 per wording); and the same wordings in the same width aren't measured again. FIT_LIE_FAST = false: as v994."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/gm-swing.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, "if (!(max > 0)) { el.innerHTML = A[0]; _elevShown = null; return; } for (let i = 0; i < A.length; i++) {",
 "if (!(max > 0)) { el.innerHTML = A[0]; _elevShown = null; return; } if (FIT_LIE_FAST) return fitLieFast(el, A, max); for (let i = 0; i < A.length; i++) {")
edit(P, "function fitLieRow() {",
 "const FIT_LIE_FAST = true; /* v995: fitLieRow with fewer layout reads, same pick (see fitLieFast). false = as v994 */\n"
 "function fitLieFast(el, A, max) { const key = A.join('\\u0001') + '|' + max; if (el._fk === key && el._fh === el.innerHTML) return; /* (the same wordings in the same width: already fitted) */\n"
 "  const fits = f => { el.style.fontSize = f ? f + 'px' : ''; return el.scrollWidth <= max; }; let pick = null;\n"
 "  for (let i = 0; i < A.length && !pick; i++) { el.innerHTML = A[i]; if (fits(0)) { pick = [i, 0]; break; } const w = el.scrollWidth, cs = parseFloat(getComputedStyle(el).fontSize) || 11;\n"
 "    let f = Math.min(10.5, Math.max(8.5, Math.floor(cs * max / w * 2) / 2)); /* (where the width points: the grid's .5 steps, 10.5 to 8.5) */\n"
 "    if (fits(f)) { while (f < 10.5 && fits(f + .5)) f += .5; pick = [i, f]; } else { while (f > 8.5) { f -= .5; if (fits(f)) { pick = [i, f]; break; } } if (!pick && i === A.length - 1) pick = [i, 8.5]; } } /* (largest grid size that fits: up from a fit, down from a miss; the last wording at 8.5 if nothing fits, as before) */\n"
 "  if (!pick) pick = [A.length - 1, 8.5]; if (el.innerHTML !== A[pick[0]]) el.innerHTML = A[pick[0]]; el.style.fontSize = pick[1] ? pick[1] + 'px' : ''; el._fk = key; el._fh = el.innerHTML; }\n"
 "function fitLieRow() {")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v995'", h))
