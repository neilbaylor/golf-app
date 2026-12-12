# v890 (Neil 12 Dec, "let users 'toss away' this modal. Same as hitting cancel"): the "Quit this round?" card can be thrown away like the
# other modals (fling, v874); a throw = Cancel. A short drag springs back. Its pop-in animation no longer holds its last frame (fill
# backwards, not both), so the drag's inline transform can move it. TOSS_QUIT false = as v889
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'js/gm-home.js'; s = f.read_text()
old = "const REC_ON = true, REC_MID = true, TOSS_ROUND = true;"
assert s.count(old) == 1
s = s.replace(old, "const REC_ON = true, REC_MID = true, TOSS_ROUND = true, TOSS_QUIT = true; /* TOSS_QUIT (v890): the Quit this round? card thrown away = Cancel */")
old = "  try { const mc2 = $('#mpCode .mpCodeCard'); if (mc2) fling(mc2, () => mc2, () => { const x = $('#mpCodeX'); if (x) x.click(); }); } catch (e) {}"
assert s.count(old) == 1
s = s.replace(old, old + "\n  if (TOSS_QUIT) try { const qu = $('#quitUI'), qc = qu && qu.querySelector('.qcard'); if (qc) { qu.classList.add('tossQ'); fling(qc, () => (qu.hidden ? null : qc), () => { const k = qu.querySelector('[data-q=\"stay\"]'); if (k) k.click(); }); } } catch (e) {} /* TOSS_QUIT (v890) */")
f.write_text(s)
f = R / 'index.html'; s = f.read_text()
old = ".mpCodeCard{touch-action:none}"
assert s.count(old) == 1
s = s.replace(old, old + "\n#quitUI.tossQ .qcard{touch-action:none;animation-fill-mode:backwards}")
assert "BUILD = 'v889'" in s; s = s.replace("BUILD = 'v889'", "BUILD = 'v890'")
f.write_text(s)
print('quit card can be tossed')
