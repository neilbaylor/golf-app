#!/usr/bin/env python3
r"""v3.99 (Neil 30 Dec 07:57: "Yes Darren should talk about peach"): Darren's good-round lines name the game's own major and prize, not the real ones. Idempotent."""
import os, re
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
P = os.path.join(H, 'src/js/gm-caddie.js'); s = open(P, encoding='utf-8').read()
a = "roundGood: ['Long and straight. Green jacket stuff.', 'That\\'s a Masters round.']"; b = "roundGood: ['Long and straight. Peach Underwear stuff.', 'Play like that and I win The Peach.']"
if b not in s:
    assert s.count(a) == 1; open(P, 'w', encoding='utf-8').write(s.replace(a, b))
P = os.path.join(H, 'src/index.html'); s = open(P, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 3.99: open(P, 'w', encoding='utf-8').write(s.replace(m.group(0), "BUILD = 'v3.99'"))
