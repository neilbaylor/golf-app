# v0.62 (Neil 15 Dec 14:56: "the text in this box isnt vertically centered properly"): the tour's event badge
# (.sea-evb: "The Peach [-8] Won by 1") sat its text ~0.5-1.5 px high and its pink score box ~1 px low. Measured fix:
# one more px of top padding on the badge, and the pink box nudged up 2 px with its text a px lower inside it.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'
edit(SJ, "#season .sea-evb{display:flex;align-items:center;font-size:15px;color:#fffaf0;border:3px solid #1d2a1a;border-radius:999px;padding:4px 14px 2px;",
     "#season .sea-evb{display:flex;align-items:center;font-size:15px;color:#fffaf0;border:3px solid #1d2a1a;border-radius:999px;padding:5px 14px 1px;")
edit(SJ, "#season .sea-pkb{background:#ff5fa2;color:#fff;border:2.5px solid #1d2a1a;border-radius:8px;padding:3px 7px 0;margin:0 4px}",
     "#season .sea-pkb{background:#ff5fa2;color:#fff;border:2.5px solid #1d2a1a;border-radius:8px;padding:4px 7px 0;margin:0 4px;position:relative;top:-2px} /* (v0.62: centred in the badge) */")
p = R / 'src/index.html'; h = p.read_text(); p.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.62'", h))
print('v0_62_evb_centre: ok')
