#!/usr/bin/env python3
"""PIN_ROT_MORE (Neil 22 Dec 14:01: "Every course except peach should move their pins"): Palisade, Coniferous and Clover Links get the Hunt's and OslerBrook's moving pins: front -> middle -> back through the round, which
third hole 1 uses random, a flat-ish spot at least 3 yd in, never steeper than PIN_SLOPE_MAX; each on its own round seed, kept over a reload, new at Play; an MP room's seed is theirs too. New for these three: never in
or within 3 yd of a bunker inside the green (Palisade 6). Peach keeps its Sunday pins. PIN_ROT_MORE = []: their data's fixed pins, as v2.11. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
H = 'src/js/gm-holes.js'
edit(H, "const pinRot = cid => (cid === 'hunt' && HUNT_PIN_ROT) || (cid === 'osler' && OSL_PIN_ROT);", "const PIN_ROT_MORE = ['riviera', 'pinevalley', 'countydown']; /* PIN_ROT_MORE (Neil 22 Dec 14:01: \"Every course except peach should move their pins\"): these move theirs as OslerBrook does, each on its own round seed. [] = their data's fixed pins, as v2.11 */\nconst pinRot = cid => (cid === 'hunt' && HUNT_PIN_ROT) || (cid === 'osler' && OSL_PIN_ROT) || PIN_ROT_MORE.includes(cid);")
edit(H, "const pinRoll = cid => cid === 'hunt' || (cid === 'osler' && OSL_PIN_ROT);", "const pinRoll = cid => cid === 'hunt' || (cid === 'osler' && OSL_PIN_ROT) || PIN_ROT_MORE.includes(cid);")
edit(H, "let oseed = null, ofresh = true; /* OSL_PIN_ROT: OslerBrook's own round seed */", "let oseed = null, ofresh = true; /* OSL_PIN_ROT: OslerBrook's own round seed */ const xs = {}, xfresh = {}; /* PIN_ROT_MORE: theirs */")
edit(H, "if (OSL_PIN_ROT && Number.isFinite(t.os)) oseed = t.os | 0; }", "if (OSL_PIN_ROT && Number.isFinite(t.os)) oseed = t.os | 0; for (const c of PIN_ROT_MORE) if (t.xs && Number.isFinite(t.xs[c])) xs[c] = t.xs[c] | 0; }")
edit(H, "JSON.stringify(OSL_PIN_ROT && oseed != null ? { seed, locked, os: oseed } : { seed, locked })", "JSON.stringify(Object.assign(OSL_PIN_ROT && oseed != null ? { seed, locked, os: oseed } : { seed, locked }, { xs }))")
edit(H, "  const sd = () => { if (OSL_PIN_ROT", "  const xroll = c => { xs[c] = (Math.random() * 2147483647) | 0; save(); return xs[c]; }, xsd = c => xs[c] == null ? xroll(c) : xs[c]; /* PIN_ROT_MORE */\n  const sd = () => { if (PIN_ROT_MORE.includes(CID)) return xsd(CID); if (OSL_PIN_ROT")
edit(H, "  function rot(i, E, f) {", """  function sandNear(E) { /* PIN_ROT_MORE: the bunkers inside (or touching) the green, as outlines */
    if (!PIN_ROT_MORE.includes(CID) || typeof BUNKERS === 'undefined') return null; const L = []; for (const b of BUNKERS) { const P = b.sm || b.poly || elPts(b, 32); if (P && P.length > 2 && P.some(p => edgeD(E.sm, p[0], p[1]) > .5)) L.push(P); } return L.length ? L : null; }
  function rot(i, E, f) {""")
edit(H, "    let C = []; for (const m of [M, 2.5, 2, 1, .3])", "    const SN = sandNear(E), clear = (u, v) => !SN || SN.every(Q => edgeD(Q, u, v) <= -M); /* PIN_ROT_MORE: at least 3 yd off a bunker in the green */\n    let C = []; for (const m of [M, 2.5, 2, 1, .3])")
edit(H, "if (edgeD(P, u, v) >= m) C.push({ u, v }); }", "if (edgeD(P, u, v) >= m && clear(u, v)) C.push({ u, v }); }")
p = os.path.join(R, H); s = open(p, encoding='utf-8').read(); a, b = "if (edgeD(P, u, v) < 2) continue;", "if (edgeD(P, u, v) < 2 || !clear(u, v)) continue;"
if b not in s: assert s.count(a) == 2; open(p, 'w', encoding='utf-8').write(s.replace(a, b))
edit(H, "function newHole() { if (keep.on) return;", "function newHole() { if (keep.on) return; if (PIN_ROT_MORE.includes(CID)) { if (!xfresh[CID]) { xfresh[CID] = 1; return; } if (HOLE_N === NINE.first(CID) && !locked) xroll(CID); return; } /* PIN_ROT_MORE: as OslerBrook's */")
edit(H, "seed(n, cid) { if (n === undefined) return OSL_PIN_ROT", "seed(n, cid) { if (n === undefined && PIN_ROT_MORE.includes(cid)) return xsd(cid); if (n !== undefined) for (const c of PIN_ROT_MORE) xs[c] = n === null ? (Math.random() * 2147483647) | 0 : n | 0; /* PIN_ROT_MORE */ if (n === undefined) return OSL_PIN_ROT")
edit(H, "HOLESYS.replay('hunt'); if (OSL_PIN_ROT) HOLESYS.replay('osler'); }", "HOLESYS.replay('hunt'); if (OSL_PIN_ROT) HOLESYS.replay('osler'); for (const c of PIN_ROT_MORE) HOLESYS.replay(c); }")
edit(H, "HOLESYS.forget('hunt'); if (OSL_PIN_ROT) HOLESYS.forget('osler'); }", "HOLESYS.forget('hunt'); if (OSL_PIN_ROT) HOLESYS.forget('osler'); for (const c of PIN_ROT_MORE) HOLESYS.forget(c); }")
edit('src/js/gm-mp.js', "(cid === 'hunt' || (cid === 'osler' && OSL_PIN_ROT)) && typeof PINS", "(cid === 'hunt' || pinRot(cid)) && typeof PINS")
edit('src/js/gm-loop.js', "!(CID === 'osler' && OSL_PIN_ROT)) need.add(keyOf(CID, NINE.first(CID)));", "!(CID === 'osler' && OSL_PIN_ROT) && !PIN_ROT_MORE.includes(CID)) need.add(keyOf(CID, NINE.first(CID)));")
print('PIN_ROT_MORE applied')
