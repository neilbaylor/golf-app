# v1.14b (Neil 16 Dec: "Tptv updates should be a couple of px lower and come in like 150ms later than they do now"):
# the ticker sits 10px below the lie card (was 8) and comes in 800 ms after the shot card goes (was 650).
import pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'
edit(SJ, "const y = lr && lr.height ? lr.bottom + 8 :", "const y = lr && lr.height ? lr.bottom + 10 :")
edit(SJ, "tkHole = key; showTicker(p.who, p.msg); }, 650); }", "tkHole = key; showTicker(p.who, p.msg); }, 800); } /* (v1.14b: 650 -> 800) */")
print('v1_14b_tptv_tweak: ok')
