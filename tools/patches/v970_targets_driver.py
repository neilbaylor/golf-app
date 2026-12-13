"""v970 (Neil 13 Dec): Season 1 targets another shot easier (-6 / -3 / -3 / -5 / -7), and a perfect full driver
carries 5 yds more for everyone: DRIVE_LV 238 / 246 / 255 for Average / Good / Great power (was 233 / 241 / 250).
Power swings stay 5% on top. Other clubs unchanged."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'; HL = R / 'src/js/gm-holes.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, "base: -7, half: true, /* (Neil 13 Dec: -8 over its two 9-hole days, was -6; v969: -7) */", "base: -6, half: true, /* (Neil 13 Dec: -8 over its two 9-hole days, was -6; v969: -7; v970: -6) */")
edit(P, "base: -4, /* (Neil 12 Dec: -5 like Coniferous; v969: -4) */", "base: -3, /* (Neil 12 Dec: -5 like Coniferous; v969: -4; v970: -3) */")
edit(P, "base: -4, /* (v969: was -5) */ flag: '#8a1c33'", "base: -3, /* (v969: was -5; v970: -3) */ flag: '#8a1c33'")
edit(P, "base: -6, /* (v969: was -7) */ flag: '#fffaf0'", "base: -5, /* (v969: was -7; v970: -5) */ flag: '#fffaf0'")
edit(P, "base: -8, /* (v969: was -9) */ flag: '#ffd23f', major: true", "base: -7, /* (v969: was -9; v970: -7) */ flag: '#ffd23f', major: true")
edit(HL, "const DRIVE_LV = [233, 241, 250];", "const DRIVE_LV = [238, 246, 255]; /* v970 (Neil 13 Dec: \"add 5 more yards to every users carry distance with driver\"; was 233 / 241 / 250) */")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v970'", h))
