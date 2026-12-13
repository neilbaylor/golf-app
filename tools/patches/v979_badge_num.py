"""v979 (Neil 13 Dec): the HUD place badge back to plain numbers (1, 2, T2: no 1st / 2nd); a single digit in a bigger font
so it fills the circle (two characters stay as they were)."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, "const r = R.find(x => x.me), tie = r.lbl.startsWith('T'), k = tie ? r.lbl : ord(r.pos); if (med._t !== k) { med._t = k; if (tie) med.textContent = k; else med.innerHTML = `${r.pos}<small>${k.slice(String(r.pos).length)}</small>`; med.classList.toggle('ord', !tie); } /* (v977: no pink when leading; 1st / 2nd ... when not tied) */",
 "const r = R.find(x => x.me), k = r.lbl; if (med._t !== k) { med._t = k; med.textContent = k; med.classList.toggle('one', k.length === 1); } /* (v977: no pink when leading) (v979: plain numbers again; one digit bigger) */")
edit(P, ".seaMed.ord{width:auto;min-width:30px;padding:0 6px;border-radius:15px}.seaMed small{font-size:.72em;margin-left:1px;align-self:flex-start;margin-top:2px} /* v977: 1st / 2nd ... as a pill; always yellow (was pink when leading) */",
 ".seaMed.one{font-size:16px} /* v979: a single digit fills the circle */ /* (v977: always yellow, was pink when leading) */")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v979'", h))
