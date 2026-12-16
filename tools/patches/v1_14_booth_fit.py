# v1.14 BOOTH_FIT (Neil 16 Dec: "I don't like how the desk shifts a bit when chip or fern has something long to say. Can
# it just always be at the height of the longest message that will appear?"): as the booth pops in (before the first
# line), the speech bubble's text box is sized to the tallest of all its lines (measured at the bubble's width), so the
# bubble and the desk never move between lines.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'
edit(SJ, "function speak0(lines, i) {", "function boothFit(lines) { try { const sc = root.querySelector(':scope > .sea-scr:last-of-type') || root, p = sc.querySelector('.sea-bub p'), b = sc.querySelector('.sea-bub'); if (!p || !b || p._fit === lines) return; const w = p.clientWidth; if (!(w > 0)) return; p._fit = lines; const k = p.cloneNode(false); k.style.cssText = `position:absolute;visibility:hidden;left:-9999px;top:0;width:${w}px;min-height:0`; b.appendChild(k); let h = 0; lines.forEach(x => { k.textContent = x.t; h = Math.max(h, k.offsetHeight); }); k.remove(); if (h) p.style.minHeight = h + 'px'; } catch (e) {} } /* v1.14 BOOTH_FIT: the bubble as tall as its longest line */\nfunction speak0(lines, i) {")
edit(SJ, "  if (!l || !p) return; typeLine(p, l.t); tag.textContent = l.s === 'chip' ? 'Chip Doyle' : 'Fern Birdwell';", "  if (!l || !p) return; boothFit(lines); /* v1.14 (if the pop-in couldn't measure) */ typeLine(p, l.t); tag.textContent = l.s === 'chip' ? 'Chip Doyle' : 'Fern Birdwell';")
edit(SJ, "  onPop = () => { const go = () => { if (root._lines !== lines) return; speak(lines, 0); autoLine(); };", "  onPop = () => { boothFit(lines); /* v1.14 */ const go = () => { if (root._lines !== lines) return; speak(lines, 0); autoLine(); };")
H = R / 'src/index.html'; H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.14'", H.read_text()))
print('v1_14_booth_fit: ok')
