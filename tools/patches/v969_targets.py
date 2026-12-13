"""v969 (Neil 13 Dec): Season 1's target scores a shot easier: Canada -7, Georgian Bay -4, North East -4,
California -6, The Peach -8 (each season after still a shot harder, to Season 5)."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, "base: -8, half: true, /* (Neil 13 Dec: -8 over its two 9-hole days; was -6) */", "base: -7, half: true, /* (Neil 13 Dec: -8 over its two 9-hole days, was -6; v969: -7) */")
edit(P, "base: -5, /* (Neil 12 Dec: -5 like Coniferous) */", "base: -4, /* (Neil 12 Dec: -5 like Coniferous; v969: -4) */")
edit(P, "base: -5, flag: '#8a1c33'", "base: -4, /* (v969: was -5) */ flag: '#8a1c33'")
edit(P, "base: -7, flag: '#fffaf0'", "base: -6, /* (v969: was -7) */ flag: '#fffaf0'")
edit(P, "base: -9, flag: '#ffd23f', major: true", "base: -8, /* (v969: was -9) */ flag: '#ffd23f', major: true")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v969'", h))
