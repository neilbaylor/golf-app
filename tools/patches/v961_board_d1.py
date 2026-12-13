"""v961 (Neil 13 Dec): the in-round leaderboard panel says just "Day 1" (no "Thru n"); its Full
Leaderboard button sits left; the full leaderboard shows the D1 column on day 2 only."""
import pathlib
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, "<span class=\"sea-dsp\">Day ${S.live.day} · Thru ${t.m}</span>", "<span class=\"sea-dsp\">Day ${S.live.day}</span>")
edit(P, "#seaPanel .sp-full{display:flex;align-items:center;justify-content:center;width:100%;",
 "#seaPanel .sp-full{display:flex;align-items:center;justify-content:flex-start;padding-left:10px!important;width:100%;")
edit(P, "sheet.innerHTML = `<div class=\"ss-b\" role=\"dialog\"", "sheet.innerHTML = `<div class=\"ss-b${day === 2 ? '' : ' d1'}\" role=\"dialog\"")
edit(P, "<span>Golfer</span><span style=\"text-align:center\">D1</span><span style=\"text-align:center\">Today</span>",
 "<span>Golfer</span>${day === 2 ? '<span style=\"text-align:center\">D1</span>' : ''}<span style=\"text-align:center\">Today</span>")
edit(P, "<b>${esc(nm(r.w))}</b><span class=\"n\" style=\"opacity:.6\">${day === 2 ? tp(r.d1) : '–'}</span>",
 "<b>${esc(nm(r.w))}</b>${day === 2 ? `<span class=\"n\" style=\"opacity:.6\">${tp(r.d1)}</span>` : ''}")
edit(P, ".sea-fl.hd{height:26px;", "#seaSheet .ss-b.d1 .sea-fl{grid-template-columns:28px 28px minmax(0,1fr) 40px 32px 34px} /* v961: day 1, no D1 column */\n.sea-fl.hd{height:26px;")
