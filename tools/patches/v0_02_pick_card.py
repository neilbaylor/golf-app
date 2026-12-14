"""v0.02 (Neil 13 Dec, option A4): the New Career picker shows the picked golfer on a dark card under the faces: a round photo
over its left edge, the name, shot shape and hand, and their four ratings (Power, Accuracy, Short game, Putting: 1-3 bars
from CHARS' 0-2). Replaces the one-line caption; updates as you pick."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, "<div class=\"sea-who sea-dsp\">${whoLine(cur)}</div></div>", "<div class=\"sea-pc\">${pickCard(cur, S && S.name ? S.name : sharedName() || cname(G.who || 'neil'))}</div></div>")
edit(P, "function whoLine(w) {",
 "function pickCard(w, nm) { const c = CHARS[w] || {}, own = cleanName(nm || '') || cname(w), diff = own !== cname(w), bars = v => `<i class=\"pp\" aria-hidden=\"true\">${[0, 1, 2].map(j => `<b${j <= (v || 0) ? ' class=\"f\"' : ''}></b>`).join('')}</i>`, S = [['Power', c.pow], ['Accuracy', c.acc], ['Short game', c.sg], ['Putting', c.putt]], L = ['average', 'good', 'great'];\n"
 "  return `<img src=\"${face(w)}\" alt=\"\"><div class=\"t\"><span class=\"sea-dsp nm\">${esc(own)}</span><span class=\"sea-dsp sh\">${diff ? esc(cname(w)) + ' · ' : ''}${c.shape === 'draw' ? 'Draws It' : c.shape === 'fade' ? 'Fades It' : 'Hits It Straight'} · ${c.lefty ? 'Lefty' : 'Righty'}</span></div><div class=\"g\">${S.map(s => `<div class=\"r\" aria-label=\"${s[0]}: ${L[s[1] || 0]}\"><span>${s[0]}</span>${bars(s[1])}</div>`).join('')}</div>`; } /* v0.02 (Neil 13 Dec, A4): the picked golfer's card */\n"
 "function whoLine(w) {")
edit(P, "const l = root.querySelector('.sea-who'); if (l) l.textContent = whoLine(w);", "const l = root.querySelector('.sea-who'); if (l) l.textContent = whoLine(w); const pc = root.querySelector('.sea-pc'), nmi = root.querySelector('#seaNm'); if (pc) pc.innerHTML = pickCard(w, nmi && nmi.value); /* (v0.02) */")
edit(P, "#season .sea-chm img{height:34px;",
 "#season .sea-pc{position:relative;margin:12px 2px 0;background:#1d2a1a;color:#fffaf0;border-radius:14px;padding:8px 12px 8px 82px;min-height:64px;box-sizing:border-box}#season .sea-pc img{position:absolute;left:-6px;top:50%;margin-top:-40px;width:80px;height:80px;border-radius:50%;border:3.5px solid #ffd23f;background:#bfe6ff;box-shadow:2px 3px 0 #1d2a1a;box-sizing:border-box}#season .sea-pc .t{display:flex;align-items:baseline;gap:8px;margin-bottom:5px;min-width:0}#season .sea-pc .nm{font-size:20px;line-height:1;white-space:nowrap}#season .sea-pc .sh{font-size:11px;letter-spacing:.03em;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#season .sea-pc .g{display:grid;grid-template-columns:1fr 1fr;gap:3px 14px}#season .sea-pc .r{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:12.5px;line-height:1;white-space:nowrap}#season .sea-pc .pp{display:inline-flex;gap:2px;flex:none}#season .sea-pc .pp b{display:block;width:13px;height:7px;border-radius:3px;border:1.5px solid #fffaf0;box-sizing:border-box}#season .sea-pc .pp b.f{background:#ffd23f;border-color:#ffd23f} /* v0.02: the picked golfer's card */"
 "#season .sea-chm img{height:34px;")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.02'", h))
# v0.02 (Neil 13 Dec: "when you change your name in the text box the card updates?"): the card's big name is the name in the
# box (the golfer's name when it's empty); the golfer moves into the line under it when the two differ; typing updates it
edit(P, "  const st = document.createElement('style'); st.textContent = CSS + SA_RIGCSS; document.head.appendChild(st);",
 "  const st = document.createElement('style'); st.textContent = CSS + SA_RIGCSS; document.head.appendChild(st);\n  root.addEventListener('input', e => { const t = e.target; if (!t || t.id !== 'seaNm') return; const pc = root.querySelector('.sea-pc'); if (pc) pc.innerHTML = pickCard(root._who, t.value); }); /* v0.02: the card follows the name box */")
