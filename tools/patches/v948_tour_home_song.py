"""v948 (Neil 13 Dec 12:45: "I don't like the tour hub song. Let's just use our main screen song there same as we do in multiplayer.
Remove the tour hub song from our preload too"): the tour's screens play Tournament Swing (the home song carries straight on from
the home screen into the tour and back, no restart); Soft Groove / Spring Major under the booth and interview and the stings stay.
Season Underway (tour.m4a) is gone: not in the page's track list, not downloaded in the background, not in src/music.
Run from the repo root: python3 tools/patches/v948_tour_home_song.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def sub(p, a, b):
    f = R / p; s = f.read_text()
    if b in s and a not in s: return
    assert s.count(a) == 1, (p, a[:80], s.count(a)); f.write_text(s.replace(a, b))
sub('src/js/season.js', "let musNext = 'tour', musSt = null;", "let musNext = 'home', musSt = null; /* (v948: the tour plays the home song) */")
sub('src/js/season.js', "musSt = null; musNext = 'tour'; }", "musSt = null; musNext = 'home'; }")
sub('src/js/gm-scenery.js', "    if (want === 'tour') for (const k in MUSIC.S) musGet(k); }", "    if (document.documentElement.classList.contains('seaOpen')) for (const k in MUSIC.S) musGet(k); } /* (v948: with the tour open) */")
sub('src/js/gm-scenery.js', "const L = ['home'].concat(sea ? ['tour', 'bed', 'peach',", "const L = ['home'].concat(sea ? ['bed', 'peach',")
sub('src/index.html', "tour: '%%music/tour%%', ", "")
s = (R / 'src/js/gm-shot.js').read_text(); s2 = re.sub(r"tour: \{ k: 'loop', pre: \.5, L: [0-9.]+, v: 1 \}, ", "", s)
if s2 != s: (R / 'src/js/gm-shot.js').write_text(s2)
t = R / 'src' / 'music' / 'tour.m4a'
if t.exists(): t.unlink()
f = R / 'src' / 'index.html'; s = f.read_text(); B = re.search(r"BUILD = 'v(\d+)'", s).group(1)
if int(B) < 948: s = s.replace(f"BUILD = 'v{B}'", "BUILD = 'v948'"); f.write_text(s)
print('v948: tour plays the home song; Season Underway removed; BUILD v948')
