"""v963 (Neil 13 Dec, option 2 without ticks): the Money List header: "After n of 5" as plain
text, the five crests on the mint with no box, joined by dotted lines, the next event ringed pink."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, """<span class="sea-cr" style="${i >= done ? 'opacity:.45;' : ''}${e.major ? 'border-color:#1f6b3a' : ''}">""",
 """<span class="sea-cr${i === done && !last ? ' nx' : ''}" style="${i > done || (i === done && last) ? 'opacity:.45;' : ''}${e.major && i !== done ? 'border-color:#1f6b3a' : ''}">""")
edit(P, "#season .sea-cr img{width:80%;height:80%;object-fit:contain}",
 "#season .sea-cr img{width:80%;height:80%;object-fit:contain}"
 "#season .sea-money .sea-pill2{background:none;border:0;padding:0;font:15px var(--font-hand,'Patrick Hand',system-ui);letter-spacing:0;color:#1d2a1a;opacity:.75}#season .sea-money .sea-strip{background:none;border:0;box-shadow:none;padding:2px 0;gap:4px}#season .sea-money .sea-strip i{width:18px;height:0;background:none;border-top:3px dotted #1d2a1a;opacity:.6}#season .sea-money .sea-cr{width:40px;height:40px;border-width:3px;box-shadow:2px 3px 0 #1d2a1a}#season .sea-money .sea-cr.nx{border-color:#ff5fa2;box-shadow:0 0 0 2.5px #1d2a1a,2px 3px 0 2.5px #1d2a1a} /* v963: the Money List header, option 2 */")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v963'", h))
