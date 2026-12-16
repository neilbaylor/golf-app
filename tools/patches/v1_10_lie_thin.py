# v1.10 LIE_THIN (Neil 15 Dec, low shots from the rough; picked option 2 "only thin strikes go low"): v0.82 LIE_APEX
# dropped the launch of any poor strike from a bad lie (up to 17%). Now only a thin one does: a quick tempo comes out low
# and running (the drop as before); a slow tempo (fat) keeps the lie's full launch, so it comes out short (its carry
# losses as before) but still high. Tracer and caddie unchanged (they plan a good strike). LIE_THIN = false: as v1.09.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
edit(R / 'src/js/gm-shot.js', "const LIE_APEX = { lies",
     "const LIE_THIN = true; /* v1.10 (Neil 15 Dec: rough shots coming out low; picked \"only thin strikes go low\"): LIE_APEX's lower launch on a poor strike only when the tempo was quick (thin); a slow (fat) one keeps the full launch: short but high. false = any poor strike, as v1.09 */\nconst LIE_APEX = { lies")
edit(R / 'src/js/gm-swing.js', "const lad = LIE_APEX ? lieApexDrop(q) : 1;",
     "const lad = LIE_APEX ? (LIE_THIN && !quick ? 1 : lieApexDrop(q)) : 1; /* (v1.10 LIE_THIN: only a thin strike) */")
H = R / 'src/index.html'; H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.10'", H.read_text()))
print('v1_10_lie_thin: ok')
