# v1.00 (Neil 15 Dec: "Let's switch t6 to pink like the score"): the in-round leaderboard badge (.seaMed, v0.98 ink)
# is the score chip's pink (#hudPar: var(--pink), white text, the same soft shadow) with a white caret.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'
edit(SJ, ".seaMed{background:#1d2a1a;color:#fffaf0}.seaMed::after{border-top-color:#fffaf0} /* v0.98: ink, was yellow */",
         ".seaMed{background:var(--pink,#ff5fa2);color:#fff;text-shadow:0 1px 0 rgba(29,42,26,.45)}.seaMed::after{border-top-color:#fff} /* v1.00: the score chip's pink (v0.98 ink, before that yellow) */")
H = R / 'src/index.html'; H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.00'", H.read_text()))
print('v1_00_rank_badge_pink: ok')
