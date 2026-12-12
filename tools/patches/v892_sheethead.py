# v892 (Neil 12 Dec 10:01, "Let's do A stacked but subtitle font can be larger and a bit closer to the title"): the Strike and Pick a club
# cards' titles are centred, their hint ("drag the dot", "Carry ...") centred right under it (18px, tight). Was: title left, hint right
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'index.html'; s = f.read_text()
for old, new in [
  (".sheet h3{margin:0 0 8px;font:20px/1 var(--font-display);letter-spacing:.04em;display:flex;align-items:baseline;justify-content:space-between;gap:8px}",
   ".sheet h3{margin:0 0 8px;font:20px/1 var(--font-display);letter-spacing:.04em;display:block;text-align:center} /* (v892: stacked, centred) */"),
  (".sheet h3 span{font:19px var(--font-hand);letter-spacing:0}",
   ".sheet h3 span{display:block;font:18px/1.05 var(--font-hand);letter-spacing:0;margin-top:1px;opacity:.75}"),
  ("BUILD = 'v891'", "BUILD = 'v892'")]:
    assert s.count(old) == 1, old
    s = s.replace(old, new)
f.write_text(s)
print('sheet heads stacked')
