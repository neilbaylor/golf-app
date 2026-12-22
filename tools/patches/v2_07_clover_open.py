#!/usr/bin/env python3
"""CD_OPEN (Neil 22 Dec 10:44: "Let's turn on clover links for Everyone"): Clover Links is public: the sixth crest, rooms, records, the fresh-load pick (a sixth each), its data preloaded and in every boot;
new tour seasons get six events (a season under way keeps its five). Also the early pick at the top of the page, which never picked it. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
p = os.path.join(R, 'src/index.html'); s = open(p, encoding='utf-8').read()
def ed(a, b):
    global s
    if b in s: return
    assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
ed("var CD_OPEN = false;", "var CD_OPEN = true;")
ed("var r = Math.random(); window.__openPick = r < .2 ?", "var r = Math.random(); window.__openPick = window.__cdPub ? ['augusta', 'osler', 'riviera', 'pinevalley', 'countydown', 'hunt'][Math.min(5, Math.floor(r * 6))] /* SIX */ : r < .2 ?")
s = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.07'", s, count=1); open(p, 'w', encoding='utf-8').write(s)
q = os.path.join(R, 'CLAUDE.md'); t = open(q, encoding='utf-8').read()
t = re.sub(r"\(Course 6: all 18 holes in since v1\.94, still hidden behind #countydown.*?with its own tour save and no records\)", "(Course 6, public since v2.07, Neil 22 Dec 10:44: `var CD_OPEN = true` in the first script of src/index.html, which sw.js looks for; false hides it again)", t, flags=re.S)
open(q, 'w', encoding='utf-8').write(t); print('CD_OPEN on')
