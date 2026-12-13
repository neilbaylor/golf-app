"""v935 sound_v1_tick (Neil 13 Dec 09:55, "Use wheel clicker sound but a bit quieter"): a little prize-wheel tick each time
a golfer passes the middle of the home screen's picker while it's being dragged or is spinning (not when it's set from code).
The clicker: a 3.2 kHz band of noise (18 ms) with a 1.85 kHz triangle (25 ms), pitch nudged +-3% each time, at most one per
28 ms; quieter than on the audition page (SND_TICK.v). An exception to the strike / landing / birds rule like the TPTV blip;
follows the sound switch. SND_TICK = false: silent. Run from the repo root: python3 tools/patches/sound_v1_tick.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, pairs):
    f = R / p; s = f.read_text()
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (p, a[:90], s.count(a)); s = s.replace(a, b)
    f.write_text(s)
edit('src/js/gm-shot.js', [("const SND_TPTV = { v: .5 };", "const SND_TICK = { v: .45, gap: 28 }; /* sound_v1_tick (v935, Neil 13 Dec: the wheel clicker on the golfer picker, a bit quieter than the audition page; v its level, gap the fewest ms between ticks; false = silent) */\nconst SND_TPTV = { v: .5 };")])
edit('src/js/gm-scenery.js', [("    tptv() { if (!SND_TPTV",
"""    tick() { if (!SND_TICK || !ac || !on || !armed || document.hidden || ac.state !== 'running') return; const now = performance.now(); if (now - tkLast < SND_TICK.gap) return; tkLast = now; /* sound_v1_tick: the golfer picker's clicker */
      try { const c = ac, t = c.currentTime + .004, j = 1 + (R() - .5) * .06, v = SND_TICK.v, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), o = c.createOscillator(), g2 = c.createGain();
        s.buffer = noise(c); f.type = 'bandpass'; f.frequency.value = 3200 * j; f.Q.value = 2.5; s.connect(f); f.connect(g); g.connect(bus); g.gain.setValueAtTime(1e-4, t); g.gain.exponentialRampToValueAtTime(.35 * v, t + .0015); g.gain.exponentialRampToValueAtTime(1e-4, t + .0195); s.start(t, R() * 1.5); s.stop(t + .05);
        o.type = 'triangle'; o.frequency.value = 1850 * j; o.connect(g2); g2.connect(bus); g2.gain.setValueAtTime(1e-4, t); g2.gain.exponentialRampToValueAtTime(.12 * v, t + .0015); g2.gain.exponentialRampToValueAtTime(1e-4, t + .0265); o.start(t); o.stop(t + .06);
        s.onended = () => { try { g.disconnect(); g2.disconnect(); } catch (e) {} }; N.tick = (N.tick || 0) + 1; } catch (e) {} },
    tptv() { if (!SND_TPTV"""),
("  let musG = null, musCur = null,", "  let tkLast = 0; /* sound_v1_tick */\n  let musG = null, musCur = null,")])
edit('src/js/gm-home.js', [("  function mag(force) { if (!BOARD_DOCK || !n) return; const b = bd(); if (!b) return; const x = rsl(b); bob(x); if (x === mgX && !force) return; mgX = x; const C = centres(); if (!C.length || !cw || !P) return;",
"  let tkWho = null; /* sound_v1_tick: who was in the middle */\n  function mag(force) { if (!BOARD_DOCK || !n) return; const b = bd(); if (!b) return; const x = rsl(b); bob(x); if (x === mgX && !force) return; mgX = x; const C = centres(); if (!C.length || !cw || !P) return;\n    if (SND_TICK) { const tw = C[nearest(x)][1].dataset.who; if (tw !== tkWho) { if (tkWho && (touching || spin || co || gl)) try { SND.tick(); } catch (e) {} tkWho = tw; } } /* sound_v1_tick: a golfer passed the pointer while the wheel is moving (laps jump to the same golfer, so no tick) */")])
edit('CLAUDE.md', [("(SND_TPTV, sound_v1_tptv.py).", "(SND_TPTV, sound_v1_tptv.py). And (Neil 13 Dec, v935) a quiet prize-wheel tick as each golfer passes the picker's pointer while it moves (SND_TICK, sound_v1_tick.py).")])
f = R / 'src' / 'index.html'; s = f.read_text(); B = re.search(r"BUILD = 'v(\d+)'", s).group(1)
if int(B) < 935: s = s.replace(f"BUILD = 'v{B}'", "BUILD = 'v935'"); f.write_text(s)
print('v935: picker tick; BUILD v935')
