"""audio_fix2 (SND_POOL): the strike, putt and landing sounds take their Web Audio nodes from a small stock made ahead, a few at a time while you
aim, instead of making them all inside the swing's release / the landing frame. The same nodes, set the same way, connected in the same order:
the sound is the same (an offline render with and without the stock matches). Making the nodes was ~85% of a sound's main-thread cost
(Chromium: 60 nodes made fresh 0.8 ms, the same nodes made ahead 0.1 ms). Nothing is made while the club is moving or the ball is in the air.
SND_POOL = null: as before.
Run from the repo root: python3 tools/patches/audio_fix2_pool.py"""
import pathlib
R = pathlib.Path(__file__).resolve().parents[2]

def edit(path, pairs):
    f = R / path; s = f.read_text(); ch = False
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (path, a[:80], s.count(a)); s = s.replace(a, b); ch = True
    if ch: f.write_text(s)

edit('src/js/gm-shot.js', [(
    "const MUSIC_PRE = { wait: 10000 };",
    "const SND_POOL = { n: { g: 32, s: 20, b: 22, o: 10, w: 3, p: 3 }, step: 8, gap: 40 }; /* audio_fix2: the strike / putt / landing sounds' nodes made ahead while you aim (n: how many of each: gains, noise sources, filters, oscillators, wave shapers, panners; step at a time, gap ms apart; never in the swing or the flight), so the release and the landing frame only connect and start them. The same nodes set the same way: the same sound. null = as v941 */\nconst MUSIC_PRE = { wait: 10000 };")])

S = 'src/js/gm-scenery.js'
edit(S, [
    ("  function env(p, t, a, at, dec) {",
     "  /* SND_POOL (audio_fix2): fresh, unused nodes made ahead for the live context (never reused: each is taken once) */\n"
     "  const PO = { c: null, g: [], s: [], b: [], o: [], w: [], p: [] }; let poT = 0;\n"
     "  function pMk(c, k) { return k === 'g' ? c.createGain() : k === 's' ? c.createBufferSource() : k === 'b' ? c.createBiquadFilter() : k === 'o' ? c.createOscillator() : k === 'w' ? c.createWaveShaper() : c.createStereoPanner(); }\n"
     "  function pTake(c, k) { if (PO.c === c && PO[k].length) { pFill(); return PO[k].pop(); } if (c === ac) pFill(); return pMk(c, k); }\n"
     "  function pStock(c, lim) { if (PO.c !== c) { PO.c = c; for (const k in SND_POOL.n) PO[k] = []; } let n = lim; while (n > 0) { let kk = null, lo = 1; for (const k in SND_POOL.n) { if (k === 'p' && !c.createStereoPanner) continue; const f = PO[k].length / SND_POOL.n[k]; if (f < lo) { lo = f; kk = k; } } if (!kk) return 1; PO[kk].push(pMk(c, kk)); n--; } return 0; } /* (the emptiest kind first; 1 back = all full) */\n"
     "  function pFill() { if (SND_POOL && !poT && ac) poT = setTimeout(pStep, SND_POOL.gap); }\n"
     "  function pStep() { poT = 0; if (!SND_POOL || !ac || !on || document.hidden) return; let busy = false; try { busy = G.view === 'flight' || SW.phase === 'back' || SW.phase === 'down'; } catch (e) {} /* (not while the club moves or the ball flies: then later) */\n"
     "    if (busy) { poT = setTimeout(pStep, 400); return; } try { if (pStock(ac, SND_POOL.step) <= 0) poT = setTimeout(pStep, SND_POOL.gap); } catch (e) {} }\n"
     "  function env(p, t, a, at, dec) {"),
    ("    const s = c.createOscillator(), g = c.createGain(); s.type = type || 'sine';",
     "    const s = SND_POOL ? pTake(c, 'o') : c.createOscillator(), g = SND_POOL ? pTake(c, 'g') : c.createGain(); s.type = type || 'sine';"),
    ("    const s = c.createBufferSource(), bq = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise(c);",
     "    const s = SND_POOL ? pTake(c, 's') : c.createBufferSource(), bq = SND_POOL ? pTake(c, 'b') : c.createBiquadFilter(), g = SND_POOL ? pTake(c, 'g') : c.createGain(); s.buffer = noise(c);"),
    ("    const g = c.createGain(); g.gain.value = gain; let tail = g;",
     "    const g = SND_POOL ? pTake(c, 'g') : c.createGain(); g.gain.value = gain; let tail = g;"),
    ("    if (lp && lp < 15000) { const f = c.createBiquadFilter(); f.type = 'lowpass';",
     "    if (lp && lp < 15000) { const f = SND_POOL ? pTake(c, 'b') : c.createBiquadFilter(); f.type = 'lowpass';"),
    ("    if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value",
     "    if (pan && c.createStereoPanner) { const p = SND_POOL ? pTake(c, 'p') : c.createStereoPanner(); p.pan.value"),
    ("    const w = c.createWaveShaper(); w.curve = cv; w.oversample = '2x'; const g = c.createGain(); g.gain.value = .78;",
     "    const w = SND_POOL ? pTake(c, 'w') : c.createWaveShaper(); w.curve = cv; w.oversample = '2x'; const g = SND_POOL ? pTake(c, 'g') : c.createGain(); g.gain.value = .78;"),
    # the stock starts filling once a round is live (the bird timer)
    ("    const live = on && !document.hidden && playing();\n    if (live && ac.state === 'running' && G.view !== 'flight') {",
     "    const live = on && !document.hidden && playing(); if (live && SND_POOL) pFill(); /* SND_POOL: stock up in a round */\n    if (live && ac.state === 'running' && G.view !== 'flight') {"),
    # render (listening / tests): seed: the same random numbers; pool: through a stock made ahead, to check it sounds the same
    ("      dvO = spec.dv || null; ivO = spec.iv || null; pvO = spec.pv || null;",
     "      if (spec.seed) sd = spec.seed >>> 0 || 1; const pk = PO.c; if (spec.pool && SND_POOL) { PO.c = null; pStock(c, 1e9); } /* SND_POOL (tests): a seed, and the stock */\n      dvO = spec.dv || null; ivO = spec.iv || null; pvO = spec.pv || null;"),
    ("      dvO = ivO = pvO = null;\n      return c.startRendering()",
     "      dvO = ivO = pvO = null; if (spec.pool && SND_POOL) { PO.c = null; if (pk) pStock(pk, 0); } /* (the live stock starts again) */\n      return c.startRendering()"),
    # test hook
    ("    get on() { return on; }, get n() {",
     "    get pool() { return PO.c === ac ? Object.fromEntries(Object.keys(SND_POOL ? SND_POOL.n : {}).map(k => [k, PO[k].length])) : null; }, /* SND_POOL (tests) */\n    get on() { return on; }, get n() {"),
])
print('audio_fix2: SND_POOL (sound nodes made ahead while aiming)')
