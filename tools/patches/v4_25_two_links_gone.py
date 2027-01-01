"""v4.23 (Neil 1 Jan 09:01, "Yes"): two leftover links deleted, nothing changes on screen.
?facefade (FACE_FADE, off since v2.84: a ghost of each face while it still flies): the code goes too; the faces vanish as they do today.
?six (the Clover Links preview; public since 21 Dec, CD_OPEN): with it CD_TRYING and the preview's own tour save. CD_OPEN stays (sw.js reads it).
Run again: no change."""
import os, re
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def rd(f): return open(os.path.join(R, f), encoding='utf-8').read()
def wr(f, s): open(os.path.join(R, f), 'w', encoding='utf-8').write(s)
def sub(s, a, b): assert s.count(a) == 1, (a[:80], s.count(a)); return s.replace(a, b)
def cut(s, a, b, new=''):
    """from a up to b (b stays)"""
    assert s.count(a) == 1, (a[:80], s.count(a)); i = s.index(a); return s[:i] + new + s[s.index(b, i):]
s = rd('src/index.html')
if 'FACE_FADE' in s:
    s = sub(s, "sw.js reads this line too */ var t = false; try { if (/[?&]six\\b/.test(location.search)) sessionStorage.setItem('tp_six', '1'); t = sessionStorage.getItem('tp_six') === '1'; } catch (e) {} window.__cdOpen = CD_OPEN; window.__cdPub = CD_OPEN || t; })();", "sw.js reads this line too */ window.__cdPub = CD_OPEN; })();")
    s = cut(s, "/* SIX: Clover Links is one of the courses: CD_OPEN (public) or CD_TRY", "if (CD_PUBLIC) { document.documentElement.classList.remove('csel5')", "/* SIX: Clover Links is one of the courses: CD_OPEN, set in the head script */ ")
    i = s.index("const FACE_FADE = "); j = s.index("/* FACE_FADE (v2.82", i); k = s.index("*/", j) + 2
    s = s[:i] + s[k:].lstrip(' ')
    m = re.search(r"BUILD = 'v([0-9.]+)'", s)
    if float(m.group(1)) < 4.23: s = s.replace(m.group(0), "BUILD = 'v4.23'")
    wr('src/index.html', s)
s = rd('src/js/gm-home.js')
if 'FACE_FADE' in s:
    s = cut(s, "if (FACE_FADE) { const TR = pairs.map(", "if (HANDOFF_BATCH) { let fd = 0;")
    s = sub(s, " || (CD_TRYING && c === 'countydown') /* SIX: no records from the preview */", ""); wr('src/js/gm-home.js', s)
s = rd('src/js/gm-mp.js')
if 'CD_TRYING' in s: wr('src/js/gm-mp.js', sub(s, "'?' + (CD_TRYING ? 'six&' : '') /* SIX: a friend's page has the sixth course too */ + 'room='", "'?room='"))
s = rd('src/js/season.js')
if 'CD_TRYING' in s: wr('src/js/season.js', sub(s, "const K = typeof CD_TRYING !== 'undefined' && CD_TRYING ? 'tp_season_six' /* SIX: the preview's own tour */ : 'tp_season',", "const K = 'tp_season',"))
s = rd('src/js/gm-prof.js')
if 'FACE_FADE' in s:
    i = s.index("${typeof FACE_FADE !== 'undefined' ? `"); j = s.index("` : ''}", i) + len("` : ''}"); wr('src/js/gm-prof.js', s[:i] + s[j:])
