# v893 (Neil 12 Dec 10:06, "drag should be capital D and a few more px margin bottom under subtitle"): "Drag the dot"; the card heads'
# bottom margin 8 -> 12px
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'index.html'; s = f.read_text()
for old, new in [
  ("<h3>Strike <span>drag the dot</span></h3>", "<h3>Strike <span>Drag the dot</span></h3>"),
  (".sheet h3{margin:0 0 8px;font:20px/1 var(--font-display);letter-spacing:.04em;display:block;text-align:center}", ".sheet h3{margin:0 0 12px;font:20px/1 var(--font-display);letter-spacing:.04em;display:block;text-align:center}"),
  ("BUILD = 'v892'", "BUILD = 'v893'")]:
    assert s.count(old) == 1, old
    s = s.replace(old, new)
f.write_text(s)
print('Drag the dot, +4px')
