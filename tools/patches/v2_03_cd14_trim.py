#!/usr/bin/env python3
"""CD14_TRIM (Neil 22 Dec 08:33, "I prefer trimmed"): Clover Links 14's gorse beside and just ahead of the tee on the right goes (25 clumps and 2 low shrubs, all within 9.5 yd of the line; it covered the right of the view), as in the picture he picked.
In the packed data (src/js/countydown.js: hole 14's LAB.islands.isl, seven strings); tools/countydown/build_cd.py has the same rule for the next full build. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def dec(t):
    o, i = [], 0; d = lambda c: ord(c) - (1 if ord(c) > 92 else 0)
    while i < len(t):
        if t[i] == '!': a, b, c = (d(x) - 35 for x in t[i + 1:i + 4]); o.append(a * 8100 + b * 90 + c - 300000); i += 4
        else: o.append(d(t[i]) - 80); i += 1
    return o
def ch(v):
    f = lambda c: chr(c if c < 92 else c + 1)
    if -44 <= v <= 45: return f(v + 80)
    u = v + 300000; return '!' + f(35 + u // 8100 % 90) + f(35 + u // 90 % 90) + f(35 + u % 90)
cum = lambda a: [sum(a[:i + 1]) for i in range(len(a))]
p = os.path.join(R, 'src/js/countydown.js'); s = open(p, encoding='utf-8').read()
i = s.index('"14":{"HOLE":{"n":14'); j = s.index('"isl":[', i); m = re.compile(r'"([^"]*)",' * 6 + r'"([^"]*)"').match(s, j + 7); k = m.end(); assert s[k] == ']'
S = m.groups(); D = [dec(x) for x in S]
assert [''.join(map(ch, d)) for d in D] == list(S), 'codec'
u, v = cum(D[0]), cum(D[1]); n = len(u); assert all(len(d) == n for d in D), [len(d) for d in D]
out = lambda q: (D[6][q] + 20) / 10 > .6 and u[q] > 0 and -200 < v[q] < 450 and (u[q] - (D[2][q] + 30)) / 10 < 9.5
keep = [q for q in range(n) if not out(q)]; gone = n - len(keep); assert gone in (0, 27), gone
if gone:
    df = lambda a: [x - (a[t - 1] if t else 0) for t, x in enumerate(a)]
    N = [df([u[q] for q in keep]), df([v[q] for q in keep])] + [[d[q] for q in keep] for d in D[2:]]
    s = s[:j + 7] + ','.join('"' + ''.join(map(ch, d)) + '"' for d in N) + s[k:]
    c = s.index('"counts"', i); s = s[:c] + re.sub(r'"isl":%d\b' % n, '"isl":%d' % len(keep), s[c:c + 200]) + s[c + 200:]; open(p, 'w', encoding='utf-8').write(s)
b = os.path.join(R, 'tools/countydown/build_cd.py'); t = open(b, encoding='utf-8').read(); A = "        isl = g7 + o7 + hedge_ "
if 'CD14_TRIM' not in t: assert t.count(A) == 1; open(b, 'w', encoding='utf-8').write(t.replace(A, "        if n == 14: far = lambda x: not (x[6] > .6 and x[0] > 0 and -20 < x[1] < 45 and x[0] - x[2] < 9.5); g7 = [x for x in g7 if far(x)]; o7 = [x for x in o7 if far(x)]   # (CD14_TRIM, Neil 22 Dec 'I prefer trimmed': the gorse just ahead on the right of 14's tee)\n" + A))
print('CD14_TRIM applied,', gone, 'removed of', n)
