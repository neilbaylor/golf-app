# v1.01 (Neil 15 Dec, the hub's current event after Day 1: "-1 needs a bit of left padding here. Just a few px", "And we
# could put t6 too", "Or 5th etc"): the Day 1 score has 3px more room after "Day 1", and your Day 1 place follows it
# ("Day 1 -1 · T6", or "· 5th" when not tied); the played events' place reads the same way ("· 5th", ties "· T3").
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'
edit(SJ, 'sub += ` · Day 1 <b class="sea-pk">${tp(S.f.me[0])}</b>`;',
         'sub += ` · Day 1 <b class="sea-pk" style="margin-left:3px">${tp(S.f.me[0])}</b>${(() => { try { const m = board(1, S.f.n, S.f.me[0]).find(x => x.me); return m ? ` · ${plLbl(m.lbl)}` : \'\'; } catch (e) { return \'\'; } })()}`; /* v1.01: a little room, and the Day 1 place */')
edit(SJ, 'sub += ` · <b class="sea-pk">${tp(r.tot)}</b> · ${r.lbl}`;',
         'sub += ` · <b class="sea-pk">${tp(r.tot)}</b> · ${plLbl(r.lbl)}`; /* v1.01: 5th, T3 */')
edit(SJ, "const ord = n =>", "const plLbl = l => { l = String(l); return /^T/.test(l) || !/^\\d+$/.test(l) ? l : ord(+l); }; /* v1.01: a place as the hub shows it: T6 for a tie, else 5th */\nconst ord = n =>")
H = R / 'src/index.html'; H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.01'", H.read_text()))
print('v1_01_hub_day1_place: ok')
