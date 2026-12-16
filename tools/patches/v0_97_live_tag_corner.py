# v0.97 (Neil 15 Dec: "Move the in progress badge so it's like half off the card (on the top) on the top left"): the hub
# card's In Progress badge (v0.91) sits on the card's top-left edge, half off it, instead of in the course line.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'
edit(SJ, """`<span class="sea-tag">${S.f && S.f.ev === i && S.f.me[0] != null ? 'In Progress' : 'Up Next'}</span>`""",
         """(S.f && S.f.ev === i && S.f.me[0] != null ? '<span class="sea-tag live">In Progress</span>' : '<span class="sea-tag">Up Next</span>')""")
_t = SJ.read_text(); _a = re.search(r"#season \.sea-ev \.sea-tag,#season \.sea-ev \.sea-tag\[class\]\{[^}]*\}", _t).group(0)
edit(SJ, _a, _a + "\n#season .sea-ev .sea-tag.live{position:absolute;left:14px;top:-12px;margin:0;z-index:2} /* v0.97: In Progress half off the card's top-left edge */")
s = SJ.read_text(); i = s.index("#season .sea-ev .sea-tag.live"); j = s.index("#season .sea-ev .sea-tag,#season .sea-ev .sea-tag[class]")
assert i > j, 'live rule must come after the inline-tag rule'
H = R / 'src/index.html'; H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.97'", H.read_text()))
print('v0_97_live_tag_corner: ok')
