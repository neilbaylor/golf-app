# v895 (Neil 12 Dec 10:33, "Change Carry to Carry Distance"): the Pick a club hint reads "Carry Distance" (with the lie: "Carry Distance · rough 85%")
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'js/gm-swing.js'; s = f.read_text()
for old, new in [
  ("  return (L.f || 1) < 1 ? `Carry · ${lie} ${$('#liePct').textContent}` : 'Carry'; }", "  return (L.f || 1) < 1 ? `Carry Distance · ${lie} ${$('#liePct').textContent}` : 'Carry Distance'; } /* (v895: Carry -> Carry Distance) */"),
  ("return (SAND_TOTAL ? 'Total' : 'Carry') +", "return (SAND_TOTAL ? 'Total' : 'Carry Distance') +")]:
    assert s.count(old) == 1, old
    s = s.replace(old, new)
f.write_text(s)
f = R / 'index.html'; s = f.read_text(); assert "BUILD = 'v894'" in s; f.write_text(s.replace("BUILD = 'v894'", "BUILD = 'v895'"))
print('Carry Distance')
