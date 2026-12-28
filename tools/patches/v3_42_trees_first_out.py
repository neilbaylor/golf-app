#!/usr/bin/env python3
"""v3.42: the ?treesfirst test link (v3.32) is deleted (Neil 25 Dec: every test switch gets tested and turned on, or
deleted). His slow tablet (Adreno 619, 0.75x, Clover 10-14, v3.41, 27 Dec 22:2x) ran ?prof&probe with and without it:
whole-frame cost at the five tee stands 13.6 12.4 14.4 13.9 15.8 ms without, 14.9 12.9 15.8 14.3 14.8 ms with (medians
of all stands 12.4 and 12.3): no gain, and the picture was not pixel-identical. Do not re-run v3_32_trees_first.py.
Removes TREES_FIRST, treesFirst(), its call before the play draw and its ?prof line. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def drop(path, starts):
    p = os.path.join(R, path); L = open(p, encoding='utf-8').read().split('\n'); K = [l for l in L if not any(l.startswith(s) for s in starts)]
    assert len(L) - len(K) in (0, len(starts)), (path, len(L) - len(K))
    if len(K) != len(L): open(p, 'w', encoding='utf-8').write('\n'.join(K))
drop('js/gm-course.js', ["const TREES_FIRST = /[?&]treesfirst", "function treesFirst() { const T = TREES_FIRST;"])
drop('js/gm-loop.js', ["  if (TREES_FIRST) treesFirst(); /* v3.32 ?treesfirst */"])
drop('js/gm-prof.js', ["    try { if (typeof TREES_FIRST !== 'undefined' && TREES_FIRST) L.push('', `trees first (?treesfirst)"])
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.42: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.42'", h, count=1))
print('ok')
