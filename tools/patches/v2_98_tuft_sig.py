#!/usr/bin/env python3
"""v2.98 TUFT_SIG (Neil 25 Dec 22:21, "Do the safe version"). The kept tuft placements (TUFT_KEEP) were signed with the game's files, so every release that touched game code threw them all away. Now, as the
putt-read grids since v2.80 (SIG_ALL), tools/hk_sig.js works each hole's placements out at build time (kind t: the four samplings alone, no scenery, twice with different random numbers, and for the opening holes
checked against the real build's) and the page carries a fingerprint a hole; what a device keeps is signed with it, so it stays good through every release that leaves that hole's placements as they are. A hole
with no fingerprint is signed with the files as before. The link, the browser, the shapes and the ground probes still count, read on the device.
For the tool to run them alone, the rough's and the pine straw's sampling loops are now generators of their own (tuftRufG, tuftPinG): the same statements in the same order, moved, not changed."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
S, C = 'src/js/gm-scenery.js', 'src/js/gm-course.js'
def rd(f): return open(os.path.join(R, f), encoding='utf-8').read()
def wr(f, s): open(os.path.join(R, f), 'w', encoding='utf-8').write(s)
def edit(f, a, b):
    s = rd(f)
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:80]); wr(f, s.replace(a, b))
s = rd(S)
if 'function* tuftRufG()' not in s:
    a0 = "  const list = []; const RtK = TUFT_KEEP && AUGD && !pinRot(CID) ? tuftRng(21, 'ruf') : null,"; a1 = "  if (RtK && !KR) tuftKeepMade(RtK, list, 2, 0); /* TUFT_KEEP */"
    assert s.count(a0) == 1 and s.count(a1) == 1; i = s.index(a0); j = s.index(a1) + len(a1); ruf = s[i:j]; assert i < j and len(ruf) < 3000
    s = s[:i] + "  const { list, Rt } = yield* tuftRufG(); /* v2.98: the sampling, a generator of its own (the same statements; tools/hk_sig.js runs it alone) */" + s[j:]
    b0 = ", RpK = TUFT_KEEP && AUGD ? tuftRng(23, 'pin') : null, Rp = RpK ? RpK.f : rng(23), sets = [[], []];"; b1 = "    if (RpK && !KN) tuftKeepMade(RpK, sets[0].concat(sets[1]), 2, sets[0].length); /* TUFT_KEEP */"
    assert s.count(b0) == 1 and s.count(b1) == 1; i = s.index(b0); j = s.index(b1) + len(b1); pin = s[i:j]; assert i < j and len(pin) < 3000
    s = s[:i] + ", { sets, Rp } = yield* tuftPinG(); /* v2.98 (as tuftRufG) */" + s[j:]
    h = "function* buildSceneryG() {"; assert s.count(h) == 1
    s = s.replace(h, "function* tuftRufG() { /* v2.98: the rough tufts' sampling (was inline in buildSceneryG) */\n" + ruf + " return { list, Rt }; }\nfunction* tuftPinG() { /* v2.98: the pine straw's sampling (was inline in buildSceneryG) */\n    const " + pin[2:] + " return { sets, Rp }; }\n" + h)
    e = "yield* FESCUE_FX.strawG(); /* CF_MARRAM (v1.63): straw marram in the waste beds */"; assert s.count(e) == 1; s = s.replace(e, e + " hkTuft(); /* v2.98 */")
    wr(S, s)
edit(C, "function tuftKeepMade(R, list, s, k) {", """const TUFT_STOP = { stop: 1 }; /* v2.98 (tools/hk_sig.js): thrown once a sampling is noted, where only the sampling is wanted */
function hkTuft() { try { if (window.__hkP && HS && HS.ud) window.__hkP(CID, HOLE.n, 'tk', HS.ud.tk || {}); } catch (e) {} } /* v2.98: a hole's placements, all its kinds, handed to the tool */
function tuftKeepMade(R, list, s, k) {""")
edit(C, "  const K = TUFTK, S = K.st; try { if (!R || !R.on) return list; tuftTick(R); R.on = false; if (!R.sig) return list;", "  const K = TUFTK, S = K.st; if (R && R.on && window.__hkP && HS && HS.ud) { const b = new Float64Array(list.length * s); for (let i = 0; i < list.length; i++) for (let j = 0; j < s; j++) b[i * s + j] = list[i][j]; (HS.ud.tk || (HS.ud.tk = {}))[R.kind] = [b, s, k, R.n]; if (window.__hkStop) { R.on = false; throw TUFT_STOP; } } /* v2.98 (the tool only) */\n  try { if (!R || !R.on) return list; tuftTick(R); R.on = false; if (!R.sig) return list;")
edit(C, ".map(q => hkHash(q)).join('|'); return 'tk2|' + kind + '|' + K.rel + '|'", ".map(q => hkHash(q)).join('|'); const fp = sigAllOf(CID, HOLE.n, 't'); /* TUFT_SIG (v2.98): this hole's placements as the release's build made them; none: the files */ return 'tk3|' + kind + '|' + (fp ? 'r1.' + fp + K.rel.slice(K.rel.indexOf('|')) : K.rel) + '|'")
edit(C, "w = a[0] !== b[0] ? 'from before v2.96' :", "w = a[0] !== b[0] ? 'kept before v2.98' :")
# the tool
t = rd('tools/hk_sig.js'); a = "const ALL_KINDS = { r: { parts: ['rd'], check: ['rd'], inputs: CODE, steps: 'drain(READ.make());' } };"
if "t: { parts: ['tk']" not in t:
    assert t.count(a) == 1
    t = t.replace(a, "const ALL_KINDS = { r: { parts: ['rd'], check: ['rd'], inputs: CODE, steps: 'drain(READ.make());' },\n  t: { parts: ['tk'], check: ['tk'], inputs: CODE, /* TUFT_SIG (v2.98): the four tuft samplings alone, each stopped once its placements are noted (TUFT_STOP), then all of them handed over (hkTuft) */\n    steps: 'window.__hkStop = 1; try { for (const g of [() => tuftRufG(), () => PINE.length ? tuftPinG() : null, () => FESCUE ? FESCUE_FX.buildG() : null, () => CF_MARRAM && FESCUE && AUGD && AUGD.course === \"pinevalley\" ? FESCUE_FX.strawG() : null]) { try { const it = g(); if (it) drain(it); } catch (e) { if (e !== TUFT_STOP) throw e; } } } finally { window.__hkStop = 0; } hkTuft();' } };")
    wr('tools/hk_sig.js', t)
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 2.98: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v2.98'"))
print('TUFT_SIG applied')
