"""v998 (Neil 13 Dec: the hub's song into the booth's bed "needs to blend nicer", very different tempos): one menu track to
another no longer overlaps at full: the old one fades out over 2.2 s, the new one waits 1.5 s silent and then fades in over
2.4 s, so the two beats barely meet (the old is under a third of its level by the time the new is heard). Into and out of
a round (fadeGolf / fadeIn) unchanged. MUSIC.xfade = null: as v997."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
SC = R / 'src/js/gm-scenery.js'; SH = R / 'src/js/gm-shot.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(SH, "const MUSIC = { v: .3, fade: 1.4,", "const MUSIC = { xfade: { out: 2.2, gap: 1.5, in: 2.4 } /* v998: menu track to menu track: out, the new one's silent wait, its fade in (s) */, v: .3, fade: 1.4,")
s = SC.read_text()
new = "  let musDl = 0; /* v998: the next track's silent wait (s), read when it starts */\n  function musRamp(g, to, sec, del = 0) { const t = ac.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); if (del > 0) g.gain.setValueAtTime(g.gain.value, t + del); g.gain.linearRampToValueAtTime(to, t + del + sec); } /* (v998: del, a hold first) */"
if 'let musDl = 0;' not in s:
    i = s.index("  function musRamp(g, to, sec) {"); j = s.index("\n", i); old = s[i:j]
    assert old.endswith("g.gain.linearRampToValueAtTime(to, t + sec); }"), old; s = s.replace(old, new); SC.write_text(s)
edit(SC, "  function musLoop(n, T, fin) { const g = ac.createGain();", "  function musLoop(n, T, fin) { const dl = musDl; const g = ac.createGain();")
edit(SC, "musRamp(g, T.v, fin || .8); });", "musRamp(g, T.v, fin || .8, dl); }); /* (v998: dl) */")
edit(SC, "else if (fin || back) { g.gain.value = 0; musRamp(g, T.v, fin || MUSIC.fadeBack || 1.5); }", "else if (fin || back) { g.gain.value = 0; musRamp(g, T.v, fin || MUSIC.fadeBack || 1.5, musDl); } /* (v998: musDl) */")
edit(SC, "const golf = !want && on && armed && !document.hidden; musDrop(musCur, false, golf ? MUSIC.fadeGolf : 0);",
 "const golf = !want && on && armed && !document.hidden, xf = MUSIC.xfade && cur && want ? MUSIC.xfade : null; musDrop(musCur, false, golf ? MUSIC.fadeGolf : xf ? xf.out : 0); /* (v998 xf: menu track to menu track, the long fade out) */")
edit(SC, "const T = want && MUSIC.T[want]; if (!T) return; const fin = musGolf ? MUSIC.fadeIn : 0;", "const T = want && MUSIC.T[want]; if (!T) return; const fin = musGolf ? MUSIC.fadeIn : xf ? xf.in : 0; musDl = !musGolf && xf ? xf.gap : 0; /* (v998: the new one waits, then fades in) */")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v998'", h))
