# v896 (Neil 12 Dec 10:50, "D all 3 is good"): the first hole's course record on the fly-over is a dark tag sitting on the hole card
# (in .fbug, as the pace tag is from hole 4), top 3 with medals and "With ...", faint dashed rules between rows; it tilts and scales
# with the hole card. Was a paper card floating over the middle of the course. REC_FLY_TAG false = as v895
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'js/gm-home.js'; s = f.read_text()
old = "rf = document.createElement('div'); rf.className = 'recFly'; rf.setAttribute('aria-hidden', 'true'); ui.appendChild(rf); }"
assert s.count(old) == 1
s = s.replace(old, "rf = document.createElement('div'); rf.className = 'recFly'; rf.setAttribute('aria-hidden', 'true'); ((REC_FLY_TAG && ui.querySelector('.fbug')) || ui).appendChild(rf); } /* REC_FLY_TAG (v896): on the hole card */")
old = "TOSS_QUIT = true, TOSS_SHEETS = true;"
assert s.count(old) == 1
s = s.replace(old, "TOSS_QUIT = true, TOSS_SHEETS = true, REC_FLY_TAG = true;")
f.write_text(s)
f = R / 'index.html'; s = f.read_text()
old = "@keyframes recFly{"
assert s.count(old) == 1
css = ("#flyUI .fbug .recFly{left:0;top:auto;bottom:calc(100% + 12px);transform:none;width:max-content;max-width:calc(100vw - 28px);background:var(--ink);color:var(--paper);border-color:var(--ink);border-radius:14px;box-shadow:3px 4px 0 rgba(0,0,0,.35)} /* REC_FLY_TAG (v896): the tag on the hole card (its tilt and scale come from the card) */\n"
       "html.uiS #app #flyUI .fbug .recFly{scale:none}\n"
       "#flyUI .fbug .recFly .rfH{background:transparent;border-bottom:0;padding:7px 12px 2px;gap:14px}#flyUI .fbug .recFly .rfH b{font-size:13px;opacity:.8}#flyUI .fbug .recFly .rfH span{font-size:13px;opacity:.6}\n"
       "#flyUI .fbug .recFly .recList{background:transparent}#flyUI .fbug .recFly .recRow{background:transparent;border:0;padding:4px 12px 4px 10px;gap:8px;grid-template-columns:20px 34px minmax(0,1fr) auto 26px}#flyUI .fbug .recFly .recRow:last-child{padding-bottom:9px}#flyUI .fbug .recFly .recRow+.recRow{border-top:1.5px dashed rgba(255,250,240,.22)}\n"
       "#flyUI .fbug .recFly .rrk{width:20px;height:20px;font-size:11px}#flyUI .fbug .recFly .nm b,#flyUI .fbug .recFly .rsc{color:var(--paper)}#flyUI .fbug .recFly .nm small{color:var(--paper);opacity:.65}\n")
s = s.replace(old, css + old)
assert "BUILD = 'v895'" in s; s = s.replace("BUILD = 'v895'", "BUILD = 'v896'")
f.write_text(s)
print('record tag on the hole card')
