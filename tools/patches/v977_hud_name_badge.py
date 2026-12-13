"""v977 (Neil 13 Dec): in a tour round the HUD's name tag says the tour name (S.name), back to the golfer's own name when
the round ends; the place badge keeps its yellow (no pink when leading), and shows 1st / 2nd / 3rd ... when not tied
(T2 when tied), as a pill that grows to fit."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, "const r = R.find(x => x.me); if (med._t !== r.lbl) { med._t = r.lbl; med.textContent = r.lbl; med.classList.toggle('lead', r.pos === 1); } }",
 "const r = R.find(x => x.me), tie = r.lbl.startsWith('T'), k = tie ? r.lbl : ord(r.pos); if (med._t !== k) { med._t = k; if (tie) med.textContent = k; else med.innerHTML = `${r.pos}<small>${k.slice(String(r.pos).length)}</small>`; med.classList.toggle('ord', !tie); } /* (v977: no pink when leading; 1st / 2nd ... when not tied) */\n"
 "  const nt = p.querySelector('.nametag'); if (nt && S && S.name && nt.textContent !== S.name) { if (!nt._own) nt._own = nt.textContent; nt.textContent = S.name; } } /* v977: the tour name on the HUD in a tour round */\n"
 "function nameBack() { const nt = document.querySelector('#player .nametag'); if (!nt) return; try { nt.textContent = CHARS[G.who] ? CHARS[G.who].name : (nt._own || nt.textContent); } catch (e) {} nt._own = null; } /* v977: the golfer's own name again after a tour round */")
edit(P, "save(); document.documentElement.classList.remove('seaRound'); hidePanel();", "save(); document.documentElement.classList.remove('seaRound'); nameBack(); hidePanel();")
edit(P, ".seaMed.lead{background:#ff5fa2;color:#fff}", ".seaMed.ord{width:auto;min-width:30px;padding:0 6px;border-radius:15px}.seaMed small{font-size:.72em;margin-left:1px;align-self:flex-start;margin-top:2px} /* v977: 1st / 2nd ... as a pill; always yellow (was pink when leading) */")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v977'", h))
