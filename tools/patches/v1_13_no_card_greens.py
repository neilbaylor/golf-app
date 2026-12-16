# v1.13 (Neil 16 Dec, the post-shot card's green highlights (Carry on the power mark, Roll spun back, To pin on the
# green, the tempo bar's ring): "Let's just do no color highlight in post shot modal except in the pure smooth part"):
# the post-shot card's stat tiles and tempo bar never highlight; the swing tag (Pure · Smooth) keeps its green. The
# end-of-hole card's Score / Putts / Fairway / GIR tiles are unchanged.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
H = R / 'src/index.html'
edit(H, "#resGrid .st.good b{background:rgba(95,224,181,.5)}", "#result.final #resGrid .st.good b{background:rgba(95,224,181,.5)} /* v1.13: none on the post-shot card */")
edit(H, "#resGrid .st.wide.good .tbar{box-shadow:0 0 0 2px var(--mint)}", "#result.final #resGrid .st.wide.good .tbar{box-shadow:0 0 0 2px var(--mint)} /* v1.13: none on the post-shot card */")
H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.13'", H.read_text()))
assert H.read_text().count('<style>') == H.read_text().count('</style>')
print('v1_13_no_card_greens: ok')
