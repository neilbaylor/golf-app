# v877 hat logos (Neil 11 Dec 22:07 / 23:02): Darren wears the Peach National peach with its flag, no words (tools/art/peach_hat.svg, v2, a touch lower);
# Piggy wears an iced strawberry drink (tools/art/piggy_drink.svg, option A, a touch higher). Both 240x294 webp.
# Swaps the hat-logo <image> in avatars/<who>/avatar-hat.svg and the same image inside src/js/crew.js (the embedded crew art).
import re, base64
from pathlib import Path
R = Path(__file__).resolve().parents[2]
AR = 240 / 294
ART = {'darren': ('peach_hat.webp', 1.22, 0.35), 'piggy': ('piggy_drink.webp', 1.10, -0.9)}  # art, height vs the old logo's box, nudge down (+) / up (-) in avatar units (of 100)
crew = (R / 'src/js/crew.js').read_text()
for who, (art, k, dy) in ART.items():
    NEW = base64.b64encode((R / 'tools/art' / art).read_bytes()).decode()
    p = R / f'avatars/{who}/avatar-hat.svg'; s = p.read_text()
    tags = re.findall(r'<image href="data:image/\w+;base64,[^"]+"[^>]*/>', s); old = tags[1]
    x, y, w, h = (float(re.search(f' {a}="([\\d.]+)"', old).group(1)) for a in ('x', 'y', 'width', 'height'))
    nh = h * k; nw = nh * AR; nx = x + (w - nw) / 2; ny = y + (h - nh) / 2 + dy
    new = f'<image href="data:image/webp;base64,{NEW}" x="{nx:.2f}" y="{ny:.2f}" width="{nw:.2f}" height="{nh:.2f}" preserveAspectRatio="xMidYMid meet"/>'
    assert s.count(old) == 1; p.write_text(s.replace(old, new))
    oj = old.replace('"', '\\"'); nj = new.replace('"', '\\"')
    assert crew.count(oj) == 1, (who, crew.count(oj)); crew = crew.replace(oj, nj)
(R / 'src/js/crew.js').write_text(crew)
print('hat logos in')
