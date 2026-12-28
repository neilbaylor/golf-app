#!/usr/bin/env python3
r"""v3.58 (Neil 28 Dec 15:44: "I think warming up is too thick now. Thinner like before. But maybe a touch thicker").
The loader's bar-label goes from v3.57's 20px words with 6/9px padding (40px tall) back towards the old label (17px,
1/4px: 27px tall): 18px words, 2px above and 5px below (about 30px tall). Same width, fill and colours.
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
p = os.path.join(R, 'index.html'); s = open(p, encoding='utf-8').read(); o = s
for a, b in [
    ("#boot .ldr .bcap{position:relative;overflow:hidden;font-size:20px;padding:6px 24px 9px;min-width:150px;text-align:center;margin-top:2px}",
     "#boot .ldr .bcap{position:relative;overflow:hidden;font-size:18px;padding:2px 24px 5px;min-width:150px;text-align:center;margin-top:0}"),
    ("#boot .bcf .bct{position:absolute;inset:0;padding:6px 24px 9px;", "#boot .bcf .bct{position:absolute;inset:0;padding:2px 24px 5px;"),
]:
    if b in s: continue
    assert s.count(a) == 1, (a[:60], s.count(a)); s = s.replace(a, b)
m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 3.58: s = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.58'", s, count=1)
if s != o: open(p, 'w', encoding='utf-8').write(s)
print('ok')
