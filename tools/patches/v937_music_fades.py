"""v937 (Neil 13 Dec 10:05, "Can the fade out of the music last a lot longer and the fade in (to and from golf)"):
going into a round the music fades out over 4 s (MUSIC.fadeGolf, was 1.4), and coming back from one it fades in over 4 s
(MUSIC.fadeIn, was 1.5; songs where they left off, loops too). Changes between menu tracks keep the short 1.4 s crossfade,
and a song back from sound-off / the app being hidden fades in over 1.5 s (MUSIC.fadeBack).
Run from the repo root: python3 tools/patches/v937_music_fades.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, pairs):
    f = R / p; s = f.read_text()
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (p, a[:90], s.count(a)); s = s.replace(a, b)
    f.write_text(s)
edit('src/js/gm-shot.js', [("const MUSIC = { v: .3, fade: 1.4, fadeIn: 1.5, duck: .3, rate: 32000,", "const MUSIC = { v: .3, fade: 1.4, fadeGolf: 4, fadeIn: 4, fadeBack: 1.5, duck: .3, rate: 32000, /* (v937, Neil 13 Dec: fadeGolf s out into a round, fadeIn s back from one; fadeBack s for a song back from sound-off or the app hidden) */")])
edit('src/js/gm-scenery.js', [
("  function musDrop(m, now) { if (!m || m.dead) return; m.dead = true; clearTimeout(m.to); const f = now ? .05 : MUSIC.fade;",
 "  function musDrop(m, now, sec) { if (!m || m.dead) return; m.dead = true; clearTimeout(m.to); const f = now ? .05 : sec || MUSIC.fade;"),
("  function musSong(n, T) {", "  function musSong(n, T, fin) {"),
("    if (back) { g.gain.value = 0; musRamp(g, T.v, MUSIC.fadeIn || 1.5); }", "    if (fin || back) { g.gain.value = 0; musRamp(g, T.v, fin || MUSIC.fadeBack || 1.5); } /* (v937: fin = back from a round) */"),
("  function musLoop(n, T) {", "  function musLoop(n, T, fin) {"),
("m.src = s; musRamp(g, T.v, .8); }", "m.src = s; musRamp(g, T.v, fin || .8); }"),
("    musDrop(musCur); musCur = null; if (!want || MUSIC.T[want].k === 'song')",
 "    const golf = !want && on && armed && !document.hidden; musDrop(musCur, false, golf ? MUSIC.fadeGolf : 0); if (golf) musGolf = true; /* v937: into a round, the long fade out */\n    musCur = null; if (!want || MUSIC.T[want].k === 'song')"),
("    const T = want && MUSIC.T[want]; if (!T) return; musCur = T.k === 'song' ? musSong(want, T) : musLoop(want, T);",
 "    const T = want && MUSIC.T[want]; if (!T) return; const fin = musGolf ? MUSIC.fadeIn : 0; musGolf = false; musCur = T.k === 'song' ? musSong(want, T, fin) : musLoop(want, T, fin); /* (v937: back from a round, the long fade in) */"),
("  let tkLast = 0; /* sound_v1_tick */", "  let tkLast = 0, musGolf = false; /* sound_v1_tick; v937: the music went out for a round */"),
])
f = R / 'src' / 'index.html'; s = f.read_text(); B = re.search(r"BUILD = 'v(\d+)'", s).group(1)
if int(B) < 937: s = s.replace(f"BUILD = 'v{B}'", "BUILD = 'v937'"); f.write_text(s)
print('v937: 4 s fades to and from golf; BUILD v937')
