#!/usr/bin/env python3
r"""v4.07 (Neil 30 Dec 23:23):
1. "Faces in records and multiplayer don't use the soft background colours you picked / Do this": the course records (board and home line) and every multiplayer face
   now use the tour's soft colours (v3.85); your own golfer stays the normal blue (v3.86). One table (FACE_BGS, softFace in gm-scenery) for all three.
2. "Chip says "Plenty of golf left" when the round is nearly over / Fix this": his bogey line only asked for more than 3 holes left that day, so it came on the 5th of 9
   (14th of 18) of Day 2, and his standing lines used it to 70% of the event. "Plenty of golf / time left" now needs the first 35% of the event; "Still time." needs 3 holes left.
Idempotent."""
import os, re
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def rd(f): return open(os.path.join(H, f), encoding='utf-8').read()
def wr(f, s): open(os.path.join(H, f), 'w', encoding='utf-8').write(s)
def r(s, a, b, n=1): assert s.count(a) == n, (a[:70], s.count(a)); return s.replace(a, b)

f = 'src/js/gm-scenery.js'; s = rd(f)
if 'FACE_BGS = {' not in s:
    s = r(s, "\n__SP.AV = () => ((() => {", """
const FACE_YOU_BG = '#8fd3ff', FACE_BGS = { neil: '#cfd4da', hunter: '#f7adba', sean: '#ffe9a3', sherbo: '#8dc5c8', darren: '#ffd0a1', henry: '#a2b7ee', nyz: '#dbf0a6', marsh: '#ffcbe5', piggy: '#baf0df', mae: '#c1aded', jt: '#e6dbff', mccarthy: '#a1cfaa' }; /* v4.07 (was the tour's own, v3.85): each golfer's flat background in lists of faces: the tour, course records, multiplayer. Your own golfer: always the normal blue (v3.86). A golfer without one keeps the sky and hill; null = everyone does */
function softFace(svg, w, me) { /* a face's art with its flat background, the hill out */ const c = FACE_BGS && FACE_BGS[w] && (me ? FACE_YOU_BG : FACE_BGS[w]); return c ? svg.replace(/(<rect width="100" height="100" fill=")#8fd3ff/, '$1' + c).replace(/<path d="M0 78 Q30 66 52 74 T100 70 V100 H0Z"[^>]*?(\\/>|><\\/path>)/, '') : svg; }
__SP.AV = () => ((() => {""")
    wr(f, s)

f = 'src/js/gm-home.js'; s = rd(f)
if 'softFace(' not in s:
    s = r(s, """const face = who => { const k = ++fN, w = AV.has(who) ? who : 'neil'; return `<span class="mpFace">${AV.homeArt(w).replace(""", """const face = (who, me) => { const k = ++fN, w = AV.has(who) ? who : 'neil'; return `<span class="mpFace">${softFace(AV.homeArt(w), w, me).replace(""")
    s = r(s, "</span>${face(e.g)}<span class=\"nm\">", "</span>${face(e.g, e.you)}<span class=\"nm\">")
    s = r(s, "`${face(e.g)}<span class=\"rl\">", "`${face(e.g, e.you)}<span class=\"rl\">")
    wr(f, s)

f = 'src/js/gm-mp.js'; s = rd(f)
if 'softFace(' not in s:
    s = r(s, "function art(who) { const k = ++artN; return (AV.has(who) ? AV.homeArt(who) : AV.homeArt('neil')).replace(", "function art(who, me) { const k = ++artN, w = AV.has(who) ? who : 'neil'; return softFace(AV.homeArt(w), w, me).replace(")
    s = r(s, """const face = (who, cls = '') => `<span class="mpFace ${cls}">${art(who)}</span>`;""", """const face = (who, cls = '', me = false) => `<span class="mpFace ${cls}">${art(who, me)}</span>`, faceP = p => face(p.who, '', p.id === S.you); /* v4.07: soft backgrounds, yours blue */""")
    s = r(s, "f.innerHTML = face(m.who);", "f.innerHTML = face(m.who, '', true);")
    s = r(s, "el('mpMe').innerHTML = face(S.myWho);", "el('mpMe').innerHTML = face(S.myWho, '', true);", 2)
    s = r(s, "face(S.myWho, 'turnFace')", "face(S.myWho, 'turnFace', true)")
    s = r(s, "${face(p ? p.who : m.who)}", "${p ? faceP(p) : face(m.who)}")
    s = re.sub(r"\$\{face\((p|x)\.who\)\}", r"${faceP(\1)}", s)
    assert not re.search(r"\bface\((p|x)\.who\)", s)
    wr(f, s)

f = 'src/js/season.js'; s = rd(f)
if 'FACE_BGS' not in s:
    m = re.search(r"const FACE_YOU = '#8fd3ff' (/\* v3\.86 .*?\*/), FACE_BG = \{ neil: [^}]*\};", s); assert m
    s = s.replace(m.group(0), "const FACE_YOU = FACE_YOU_BG " + m.group(1) + ", FACE_BG = FACE_BGS;")
    a = "svg = AV.homeArt(AV.has(w) ? w : 'neil').replace(/ style=\"[^\"]*\"/g, ''); if (bg) svg = svg.replace("
    assert s.count(a) == 1
    # Chip
    s = r(s, "x => x.left > 3 ? `${x.N} drops one. Plenty of golf left.` : null", "x => x.early ? `${x.N} drops one. Plenty of golf left.` : null")
    s = r(s, "x => x.left > 3 ? `${x.N} makes ${x.wd}. Plenty of time to get it back.` : null", "x => x.early ? `${x.N} makes ${x.wd}. Plenty of time to get it back.` : null")
    s = r(s, "x => `${x.N} slips to ${chPl(x.r)}. Still time.`", "x => x.left > 2 ? `${x.N} slips to ${chPl(x.r)}. Still time.` : null")
    s = r(s, "s: me1.tot, r: me1, left, L: nm(L1.w)", "s: me1.tot, r: me1, left, early: ((day - 1) * S.f.n + T.m) / (2 * S.f.n) < .35 /* v4.07: as chipSays' first stage */, L: nm(L1.w)")
    s = r(s, "pick(stage < 2 ? ['Tied at the top. Plenty of golf left.', `${N} shares the lead. Nice and steady.`]", "pick(stage < 2 ? [stage ? 'Tied at the top. One good hole could do it.' : 'Tied at the top. Plenty of golf left.', `${N} shares the lead. Nice and steady.`]")
    s = r(s, "`${back} back${ch || '. Plenty of golf left'}.`", "`${back} back${ch || '. One good hole changes that'}.`")
    wr(f, s)

f = 'src/index.html'; s = rd(f); m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 4.07: wr(f, s.replace(m.group(0), "BUILD = 'v4.07'"))
