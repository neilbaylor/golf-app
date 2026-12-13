"""v949 (Neil 13 Dec 12:51-12:52):
- The hub's You tile: End Career sits under the photo (no row of its own, so the tile is shorter), and the Tour badge no longer
  touches the tile (the tile moves down a little).
- The hub and the money list fit the screen again without scrolling: rows and gaps grow when there's room (as v942) and now also
  shrink a little when there isn't (event rows' padding and gaps, leaderboard / money rows down to 28 px), measured against the
  space the screen really leaves (above its own bottom padding, so a fitted screen never scrolls by a few px).
- The fps meter is never shown.
Run from the repo root: python3 tools/patches/v949_hub_fit.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
P = 'src/js/season.js'
s = (R / P).read_text()
i = s.index("function fitRoom(sc) {"); j = s.index("function fitTtl(sc) {", i)
NEW = r"""function fitRoom(sc) { const L = sc.classList.contains('sea-scr') ? [sc] : [...sc.querySelectorAll(':scope > .sea-scr')]; /* v942/v949 (Neil): rows as tall, and the hub's events as roomy, as the screen leaves room for; a little tighter when it doesn't, so it fits without scrolling */
  for (const x of L) { const s = x.querySelector('.sea-s'); if (!s || !s.lastElementChild) continue; const sb = s.getBoundingClientRect(), lim = Math.min(sb.bottom, innerHeight) - (parseFloat(getComputedStyle(s).paddingBottom) || 0) - 2, end = () => lim - s.lastElementChild.getBoundingClientRect().bottom;
    const tab = s.querySelector('.sea-tab'), rows = tab ? tab.querySelectorAll('.sea-mr:not(.hd),.sea-lb:not(.hd)') : []; if (rows.length) { x.style.removeProperty('--row'); const sp = end(); if (Math.abs(sp) > 2) { const r0 = parseFloat(getComputedStyle(x).getPropertyValue('--row')) || rows[0].getBoundingClientRect().height; x.style.setProperty('--row', Math.max(28, Math.min(46, Math.floor(r0 + sp / rows.length))) + 'px'); } }
    const evs = s.querySelector('.sea-evs'); if (evs) { const E = [...evs.querySelectorAll('.sea-ev')]; evs.style.gap = ''; E.forEach(e => { e.style.paddingTop = e.style.paddingBottom = ''; }); const sp = end(); if (E.length > 1 && Math.abs(sp) > 2) { const g0 = parseFloat(getComputedStyle(evs).rowGap) || 0, g = sp > 0 ? Math.min(10, sp * .6 / (E.length - 1)) : Math.max(3 - g0, sp * .5 / (E.length - 1)); evs.style.gap = (g0 + g) + 'px'; const rest = sp - g * (E.length - 1), p = sp > 0 ? Math.min(5, rest / (2 * E.length)) : Math.max(-5, rest / (2 * E.length)); if (Math.abs(p) > .5) E.forEach(e => { const cs = getComputedStyle(e); e.style.paddingTop = Math.max(2, parseFloat(cs.paddingTop) + p) + 'px'; e.style.paddingBottom = Math.max(2, parseFloat(cs.paddingBottom) + p) + 'px'; }); } } } }
"""
if 'v942/v949 (Neil)' not in s: s = s[:i] + NEW + s[j:]
reps = [
("#season .sea-hub .sea-tour{margin-top:-12px}#season .sea-hub .sea-me{margin-top:-8px}#season .sea-hub .sea-evs{margin-top:20px}",
 "#season .sea-hub .sea-tour{margin-top:-8px}#season .sea-hub .sea-me{margin-top:4px}#season .sea-hub .sea-evs{margin-top:8px}#season .sea-hub .sea-me{display:block;padding-bottom:12px}#season .sea-hub .sea-meb{padding-bottom:30px}#season .sea-hub .sea-mep{position:absolute;left:calc(12px + 31px);bottom:12px;transform:translateX(-50%);justify-content:center}#season .sea-hub .sea-mp{font-size:10px;padding:5px 9px 3px} /* v949: End Career under the photo; the tile clear of the Tour badge */"),
]
for a, b in reps:
    if b in s: continue
    assert s.count(a) == 1, a[:60]; s = s.replace(a, b)
(R / P).write_text(s)
f = R / 'src' / 'index.html'; h = f.read_text()
a = "#perf{pointer-events:auto;cursor:pointer;touch-action:manipulation}"
if '#perf{display:none!important}' not in h: assert h.count(a) == 1; h = h.replace(a, a + "#perf{display:none!important} /* v949 (Neil 13 Dec): the fps meter is never shown */")
B = re.search(r"BUILD = 'v(\d+)'", h).group(1)
if int(B) < 949: h = h.replace(f"BUILD = 'v{B}'", "BUILD = 'v949'")
f.write_text(h); print('v949: hub tile + fit, fps meter hidden; BUILD v949')
