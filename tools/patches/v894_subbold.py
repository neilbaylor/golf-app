# v894 (Neil 12 Dec 10:24, "Just keep original [no divider]. Maybe subtitle is semi bold"): the Strike / Pick a club hint is semi-bold.
# Patrick Hand ships one weight, so a thin ink stroke (.45px) thickens it instead of the browser's faux bold; a touch darker (.75 -> .82)
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'index.html'; s = f.read_text()
for old, new in [
  (".sheet h3 span{display:block;font:18px/1.05 var(--font-hand);letter-spacing:0;margin-top:1px;opacity:.75}",
   ".sheet h3 span{display:block;font:18px/1.05 var(--font-hand);letter-spacing:0;margin-top:1px;opacity:.82;-webkit-text-stroke:.45px currentColor} /* (v894: semi-bold) */"),
  ("BUILD = 'v893'", "BUILD = 'v894'")]:
    assert s.count(old) == 1, old
    s = s.replace(old, new)
f.write_text(s)
print('hint semi-bold')
