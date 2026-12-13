"""v932 sound_v1_tptv (Neil 13 Dec 08:34, "Let's go with broadcast blip"): a quiet broadcast blip (three quick rising
triangle notes, A5 D6 G6, 75 ms apart) when Season's TPTV ticker slides in. An exception to the strike / landing / birds rule,
like the goose honk and the squirrel; it follows the sound switch (SND's `on`) and the silent switch like every game sound.
SND_TPTV = false turns it off. Run from the repo root: python3 tools/patches/sound_v1_tptv.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, pairs):
    f = R / p; s = f.read_text()
    for a, b in pairs:
        if b in s and a not in s: continue
        assert s.count(a) == 1, (p, a[:80]); s = s.replace(a, b)
    f.write_text(s)
edit('src/js/gm-shot.js', [("const SND_SQUIRREL = 'b';", "const SND_TPTV = { v: .5 }; /* sound_v1_tptv (v932, Neil 13 Dec: the broadcast blip when Season's TPTV ticker slides in; v: its level; false = silent) */\nconst SND_SQUIRREL = 'b';")])
edit('src/js/gm-scenery.js', [("    sqRun(q) { if (SND_SQUIRREL && !SQ_CALL(SND_SQUIRREL) && ac) sqTry(q); },",
  "    tptv() { if (!SND_TPTV || !ac || !on || document.hidden) return; go((c, o, t) => { N.tptv = (N.tptv || 0) + 1; const x = vox(c, o, SND_TPTV.v || .5, 3200, 0); [880, 1174.7, 1568].forEach((f, i) => { const s = c.createOscillator(), g = c.createGain(), a = t + i * .075; s.type = 'triangle'; s.frequency.value = f; s.connect(g); g.connect(x); g.gain.setValueAtTime(1e-4, a); g.gain.exponentialRampToValueAtTime(.16, a + .004); g.gain.exponentialRampToValueAtTime(1e-4, a + .094); s.start(a); s.stop(a + .14); }); }); }, /* sound_v1_tptv: Season's ticker (three quick rising blips) */\n    sqRun(q) { if (SND_SQUIRREL && !SQ_CALL(SND_SQUIRREL) && ac) sqTry(q); },")])
edit('src/js/season.js', [("place(); document.body.appendChild(t); const iv = setInterval(place, 250);", "place(); document.body.appendChild(t); try { if (typeof SND !== 'undefined' && SND.tptv) SND.tptv(); } catch (e) {} /* (Neil 13 Dec: the broadcast blip, sound_v1_tptv) */ const iv = setInterval(place, 250);")])
edit('CLAUDE.md', [("at most once a hole (SND_SQUIRREL 'b').", "at most once a hole (SND_SQUIRREL 'b'). And (Neil 13 Dec, v932) a quiet broadcast blip when Season's TPTV ticker slides in (SND_TPTV, sound_v1_tptv.py).")])
f = R / 'src' / 'index.html'; s = f.read_text()
B = re.search(r"BUILD = 'v(\d+)'", s).group(1)
if int(B) < 932: s = s.replace(f"BUILD = 'v{B}'", "BUILD = 'v932'"); f.write_text(s)
print('v932: TPTV blip; BUILD v932')
