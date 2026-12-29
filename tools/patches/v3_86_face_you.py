#!/usr/bin/env python3
r"""v3.86: in the tour's lists the player's own golfer always has the normal blue behind him (Neil 29 Dec 16:13: "Let's make sure
your player always has the normal blue as their background"). FACE_YOU: the sky's own blue, flat like the others' colours; Neil
(pale blue in v3.85) gets a soft stone grey for when he's somebody else's opponent, so there's only one light blue. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
s = rd('js/season.js')
if 'FACE_YOU' not in s:
    A = "FACE_BG = { neil: '#b2e2ff',"; assert s.count(A) == 1; s = s.replace(A, "FACE_YOU = '#8fd3ff' /* v3.86 (Neil 29 Dec 16:13; tools/patches/v3_86_face_you.py): your own golfer: always the normal blue */, FACE_BG = { neil: '#cfd4da',")
    A = "const listFace = w => FACE_BG && FACE_BG[w] ? face(w, FACE_BG[w]) : face(w);"; assert s.count(A) == 1
    s = s.replace(A, "const listFace = (w, me) => FACE_BG && FACE_BG[w] ? face(w, me ? FACE_YOU : FACE_BG[w]) : face(w);")
    assert s.count("listFace(r.w)") == 5; s = s.replace("listFace(r.w)", "listFace(r.w, r.me)")
    A = "face(w); listFace(w); idle(step"; assert s.count(A) == 1; s = s.replace(A, "face(w); listFace(w, !!S && w === S.who); idle(step")
    wr('js/season.js', s)
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.86: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.86'", h, count=1))
