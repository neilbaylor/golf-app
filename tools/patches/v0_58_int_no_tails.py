# v0.58 (Neil 15 Dec 13:49: "just get rid of the speech triangles we dont need them"): no speech-bubble tails in the
# interview, Fern's or the player's (INT_TAIL = null, and the bubbles' small svg tails hidden on the interview screen).
# The booth's bubbles are unchanged.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'
edit(SJ, "const INT_TAIL = { base: 17, gap: 6, px: .64, plate: 40 };",
     "const INT_TAIL = null; /* v0.58 (Neil 15 Dec: \"just get rid of the speech triangles\"); v0.57 was { base: 17, gap: 6, px: .64, plate: 40 } */")
edit(SJ, "#season .int-say .tail{position:absolute;left:24%;top:-17px}",
     "#season .int-say .tail{position:absolute;left:24%;top:-17px}#season .sea-int .tail{display:none} /* v0.58: no tails in the interview */")
p = R / 'src/index.html'; h = p.read_text(); p.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.58'", h))
print('v0_58_int_no_tails: ok')
