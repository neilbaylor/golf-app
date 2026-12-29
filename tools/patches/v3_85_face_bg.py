#!/usr/bin/env python3
r"""v3.85: each golfer has their own soft background colour in the tour's lists (Neil 29 Dec 15:20: "In tour money list and
leaderboard modal every players avatar has a blue bg and it makes it hard to differentiate"; 15:40, of four mocks, "I like
soft"). FACE_BG: the face's sky takes the golfer's colour and the hill goes, on the money list and every tour
leaderboard (15:41 "as well as leaderboard modal within a tour game"): the finished event's modal, the board after a day,
the in-round panel, its full sheet and the fly-over's board. Every other face is as it was. FACE_BG = null = as v3.84. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
s = rd('js/season.js')
if 'const FACE_BG' not in s:
    A = "const FACE = {}; function face(w) { if (FACE[w]) return FACE[w]; let svg = ''; try { svg = AV.homeArt(AV.has(w) ? w : 'neil').replace(/ style=\"[^\"]*\"/g, ''); } catch (e) {}"
    B = ("const FACE_BG = { neil: '#b2e2ff', hunter: '#f7adba', sean: '#ffe9a3', sherbo: '#8dc5c8', darren: '#ffd0a1', henry: '#a2b7ee', nyz: '#dbf0a6', marsh: '#ffcbe5', piggy: '#baf0df', mae: '#c1aded', jt: '#e6dbff', mccarthy: '#a1cfaa' }; /* v3.85 (Neil 29 Dec 15:40, \"I like soft\"; tools/patches/v3_85_face_bg.py): each golfer's own flat background in the money list and the leaderboards (listFace), in place of the sky and hill they all share. A new golfer without one keeps the sky. null = as v3.84 */\n"
     "const listFace = w => FACE_BG && FACE_BG[w] ? face(w, FACE_BG[w]) : face(w);\n"
     "const FACE = {}; function face(w, bg) { const K = bg ? w + '|' + bg : w; if (FACE[K]) return FACE[K]; let svg = ''; try { svg = AV.homeArt(AV.has(w) ? w : 'neil').replace(/ style=\"[^\"]*\"/g, ''); if (bg) svg = svg.replace(/(<rect width=\"100\" height=\"100\" fill=\")#8fd3ff/, '$1' + bg).replace(/<path d=\"M0 78 Q30 66 52 74 T100 70 V100 H0Z\"[^>]*?(\\/>|><\\/path>)/, ''); } catch (e) {}")
    assert s.count(A) == 1; s = s.replace(A, B)
    A = "return (FACE[w] = u || "; assert s.count(A) == 1; s = s.replace(A, "return (FACE[K] = u || ")
    for A in ['<span class="p">${r.lbl}</span><img src="${face(r.w)}" alt="">']:
        assert s.count(A) == 4, s.count(A); s = s.replace(A, A.replace('face(', 'listFace('))
    A = " : '–'}</span><img src=\"${face(r.w)}\" alt=\"\">"; assert s.count(A) == 1; s = s.replace(A, A.replace('face(', 'listFace('))
    A = "if (!w) return; face(w); idle(step"; assert s.count(A) == 1; s = s.replace(A, "if (!w) return; face(w); listFace(w); idle(step") # made ahead, one golfer an idle moment, as before
    wr('js/season.js', s)
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.85: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.85'", h, count=1))
