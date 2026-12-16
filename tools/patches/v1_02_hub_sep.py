# v1.02 (Neil 15 Dec: "Can we put a vertical separator before the score"; picked B from the mock): on the hub's event
# cards a thin vertical bar follows the course name, in place of its dot: "Toronto Hunt | -5 · T2", and for the event
# in progress "Coniferous Club | Day 1 +1 · T9".
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'
edit(SJ, 'sub += ` · <b class="sea-pk">${tp(r.tot)}</b> · ${plLbl(r.lbl)}`;',
         'sub += `<i class="sea-vs" aria-hidden="true"></i><b class="sea-pk">${tp(r.tot)}</b> · ${plLbl(r.lbl)}`; /* v1.02: a bar after the course */')
edit(SJ, 'sub += ` · Day 1 <b class="sea-pk" style="margin-left:3px">',
         'sub += `<i class="sea-vs" aria-hidden="true"></i>Day 1 <b class="sea-pk" style="margin-left:3px">')
edit(SJ, "#season .sea-ev .sea-tag.live{",
         "#season .sea-vs{display:inline-block;width:2px;height:15px;background:#1d2a1a;opacity:.3;border-radius:1px;margin:0 7px 0 6px;vertical-align:-2px} /* v1.02 */\n#season .sea-ev .sea-tag.live{")
H = R / 'src/index.html'; H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.02'", H.read_text()))
print('v1_02_hub_sep: ok')
