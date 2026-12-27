#!/usr/bin/env python3
"""v3.30 (Neil 27 Dec: 'I like the crest top left for post hole mod ... 5% smaller though and Palisade should say Palisade
CC there'): the after-hole card carries its course's crest in its top-left corner (53 px tall; a ::after on
#result.final:not(.round), its picture the --rcrest property set by resCrest() when a hole is finished; the round card and
the shot cards have none; a score word long enough to reach the corner (HOLE IN ONE!, ALBATROSS!, DOUBLE BOGEY,
TRIPLE BOGEY: class wideW) is set smaller and to the crest's right: Neil 'make sure our crest fits ... with longest possible copy'), and that card's line names Palisade as 'Palisade CC' (hcName(); the selector, home card and
the rest keep 'Palisade Country Club'). Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def sub(path, pairs):
    p = os.path.join(R, path); s = open(p, encoding='utf-8').read(); o = s
    for a, b, n in pairs:
        if b in s: continue
        assert s.count(a) == n, (a[:60], s.count(a)); s = s.replace(a, b)
    if s != o: open(p, 'w', encoding='utf-8').write(s)
sub('js/gm-shot.js', [
 ("const hspSubT = st => {", "function resCrest() { /* v3.30: the after-hole card's crest (its course's, set when it changes) */ try { const c = COURSES.find(c => c.id === MENU.course), r = $('#result'); if (resCrest.id === (c && c.id)) return; resCrest.id = c && c.id; r.style.setProperty('--rcrest', c && c.logo ? 'url(\"' + c.logo + '\")' : 'none'); } catch (e) {} }\nfunction hcName() { return PAL_PUBLIC && MENU.course === 'riviera' ? 'Palisade CC' : COURSES.find(c => c.id === MENU.course)?.name; } /* v3.30 (Neil 27 Dec): the after-hole card's course name */\nconst hspSubT = st => {", 1),
 ("COURSES.find(c => c.id === MENU.course)?.name || ((OSLER_DEV", "hcName() || ((OSLER_DEV", 2),
 ("$('#result').classList.toggle('final', holed); $('#result').classList.remove('round');", "if (holed) resCrest(); $('#result').classList.toggle('wideW', !!holed && String(word).length > 7); /* v3.30 (wideW: HOLE IN ONE!, ALBATROSS!, DOUBLE / TRIPLE BOGEY would reach the crest: set smaller, to its right) */ $('#result').classList.toggle('final', holed); $('#result').classList.remove('round');", 1),
 ("if (P.k === 1) { r.classList.add('pre'); r.classList.add('final'); r.classList.remove('round');", "if (P.k === 1) { resCrest(); /* v3.30 */ r.classList.add('pre'); r.classList.add('final'); r.classList.remove('round');", 1)])
sub('index.html', [("#resSub{text-align:center;font-size:12px;margin:2px 0 5px}", "#resSub{text-align:center;font-size:12px;margin:2px 0 5px}\n#result.final:not(.round)::after{content:\"\";position:absolute;left:12px;top:10px;width:70px;height:53px;background:var(--rcrest,none) left top/contain no-repeat;pointer-events:none}\n#result.final.wideW #resWord{font-size:31px;padding-left:62px;margin:9px 0 6px;white-space:nowrap}#result.final.wideW #resSub{padding-left:50px} /* v3.30 (Neil 27 Dec): the course's crest, top left of the after-hole card */", 1)])
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.30: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.30'", h, count=1))
print('ok')
