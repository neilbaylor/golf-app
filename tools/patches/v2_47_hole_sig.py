#!/usr/bin/env python3
"""HOLE_SIG (Neil 23 Dec: 'Yes' to devices keeping their own numbers when a release doesn't change them): what a device keeps for the opening holes (HOLE_KEEP: heights, relief weights, reading grid, the blossom picture; the remembered keys of the painted maps; the hole lists) was signed with the build's
name and every script's hash, so every release threw all of it away. Now each release carries a fingerprint of what those things come out as (window.__hks, made by tools/hk_sig.js from the built game in headless Chrome, for holes 1 and 10 of every course) and the device's copy is signed with that: the same
results, the same signature. A fingerprint is never compared with the device's own numbers (engines may differ in a last digit), only with the one it was saved under; the row checks stay. If the sources changed since the fingerprints were made, tools/build.py leaves them out and everything is signed by the build, as v2.46. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b, n=1):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == n, (f, s.count(a), a[:100]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
F, C, H = 'src/js/gm-flags.js', 'src/js/gm-course.js', 'src/js/gm-holes.js'
edit(F, "function hkGet(cid, n, k) { if (!HOLE_KEEP) return null; const r = window.__hk && window.__hk[cid]; return r && r.n === n && r.sig === hkSig() ? r[k] || null : null; }",
"""const HOLE_SIG = true; /* HOLE_SIG (Neil 23 Dec): what the device keeps for the opening holes is signed with this release's fingerprint of the same results (window.__hks, tools/hk_sig.js), so a release that doesn't change them keeps them. No fingerprints on the page, or false: signed by the build, as v2.46 */
const hkSigOf = (cid, n, k) => { const s = HOLE_SIG && window.__hks && window.__hks[cid + '-' + n]; return s && s[k] ? 'r1.' + s[k] : hkSig(); }; /* (k: h the hole's numbers, m its painted map, l the course's list of holes) */
function hkGet(cid, n, k) { if (!HOLE_KEEP) return null; const r = window.__hk && window.__hk[cid]; return r && r.n === n && r.sig === hkSigOf(cid, n, 'h') ? r[k] || null : null; }""")
edit(F, "if (!HOLE_KEEP || typeof indexedDB === 'undefined' || cid === 'tut' || cid === 'lab') return; HK.st", "if (window.__hkP) window.__hkP(cid, n, k, v); /* (tools/hk_sig.js) */ if (!HOLE_KEEP || typeof indexedDB === 'undefined' || cid === 'tut' || cid === 'lab') return; HK.st")
edit(F, "Object.assign({ c: cid, n: w.n, sig: hkSig() }, w.v)", "Object.assign({ c: cid, n: w.n, sig: hkSigOf(cid, w.n, 'h') }, w.v)")
edit(C, "const mapcQSig = (W, H) => hkHash(hkSig() + '|'", "const mapcQSig = (W, H) => hkHash(hkSigOf(CID, HOLE_N, 'm') + '|'")
edit(C, "/* MAPB_QUICK */ if (direct) { const ph =", "/* MAPB_QUICK */ if (window.__hkP && !po) window.__hkP(CID, HOLE_N, 'map', j.key || j.pk || ''); /* (tools/hk_sig.js) */ if (direct) { const ph =")
edit(H, "const sg = hkHash(hkSig() + '|' + k + '|' + location.hash);", "const sg = hkHash(hkSigOf(c.id, 0, 'l') + '|' + k + '|' + location.hash); /* (HOLE_SIG) */")
edit(H, "const L = c.holes(); try { const t = JSON.stringify(L);", "const L = c.holes(); try { const t = JSON.stringify(L); if (window.__hkP) window.__hkP(c.id, 0, 'list', t); /* (tools/hk_sig.js) */")
edit('src/index.html', "(function () { /* HOLE_KEEP: the first holes' kept numbers, read while the scripts load */", "window.__hks = %%hk-sig%%; /* HOLE_SIG: this release's fingerprints of the opening holes' numbers, maps and lists (tools/hk_sig.js; null: the sources changed since they were made) */\n(function () { /* HOLE_KEEP: the first holes' kept numbers, read while the scripts load */")
B = 'tools/build.py'
edit(B, "def build(check=False):\n    page = open(os.path.join(SRC, 'index.html'), encoding='utf-8').read()\n",
'''def hk_src():
    """HOLE_SIG: the hash of every source the game is made of (the BUILD label aside)"""
    h = hashlib.sha256(re.sub(r"BUILD = 'v[0-9.]+'", '', open(os.path.join(SRC, 'index.html'), encoding='utf-8').read()).encode('utf-8'))
    for fn in sorted(os.listdir(os.path.join(SRC, 'js'))):
        if fn.endswith('.js'): h.update(fn.encode()); h.update(hashlib.sha256(open(os.path.join(SRC, 'js', fn), 'rb').read()).digest())
    return h.hexdigest()[:20]

def hk_sig():
    """HOLE_SIG: tools/hk_sig.json's fingerprints, if they were made from these very sources; else null (the game signs by the build)"""
    p = os.path.join(ROOT, 'tools', 'hk_sig.json')
    if os.path.exists(p):
        j = json.load(open(p))
        if j.get('src') == hk_src(): return json.dumps(j['sig'], separators=(',', ':'), sort_keys=True)
    print('HOLE_SIG: the sources changed since tools/hk_sig.json: node tools/hk_sig.js, then build again (without it devices work the opening holes out again after this release)'); return 'null'

def build(check=False):
    page = open(os.path.join(SRC, 'index.html'), encoding='utf-8').read(); page = page.replace('%%hk-sig%%', hk_sig())
''')
edit(B, "if __name__ == '__main__':\n    build(", "if __name__ == '__main__':\n    if '--hk-src' in sys.argv: print(hk_src()); sys.exit()\n    build(")
p = os.path.join(R, 'src/index.html'); s = open(p, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.47'", s, count=1)
if s2 != s: open(p, 'w', encoding='utf-8').write(s2)
print('HOLE_SIG applied')
