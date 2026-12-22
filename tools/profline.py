#!/usr/bin/env python3
"""What a ?prof entry points at: python3 tools/profline.py mskUMW:241 "(anon):75"
The served files have src/js's line numbers (tools/slim.js), but ?prof doesn't name the file: prints that line of every script that could be it, the ones defining the name first."""
import os, re, sys
J = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src', 'js')
for q in sys.argv[1:]:
    nm, ln = q.rsplit(':', 1); ln = int(ln); anon = nm == '(anon)'; hits = []; print('==', q)
    for f in sorted(os.listdir(J)):
        L = open(os.path.join(J, f), encoding='utf-8').read().split('\n')
        if len(L) < ln or len(L[ln - 1]) > 200000: continue
        t = L[ln - 1]; i = t.find(nm)
        if (anon and 'function' not in t and '=>' not in t) or (not anon and i < 0): continue
        hits.append((0 if re.search(r'(function\*? ?' + re.escape(nm) + r'\b|\b' + re.escape(nm) + r' = )', t) else 1, f, t[max(0, i - 20):max(0, i - 20) + 170].strip()))
    for _, f, t in sorted(hits): print('  ' + f + ':' + str(ln) + '  ' + t)
