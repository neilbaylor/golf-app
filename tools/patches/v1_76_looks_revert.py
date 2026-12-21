#!/usr/bin/env python3
"""v1.76 (Neil 21 Dec 15:07: 'Let's revert hunt and palisade to their old color schemes'): Toronto Hunt and Palisade drop out of
LOOK_COURSE, so they look as before v1.73; Peach National A and Coniferous A stay. Their v1.73 values are kept in LOOK_COURSE_OFF
(unused) in case he wants them back. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); P = lambda *a: os.path.join(R, *a)
IDX = P('src', 'index.html')
s = open(IDX, encoding='utf-8').read()
if 'const LOOK_COURSE_OFF' not in s:
    lines = s.split('\n'); i = next(k for k, l in enumerate(lines) if l.startswith('const LOOK_COURSE = {'))
    j = next(k for k in range(i, i + 20) if lines[k] == '};')
    body = lines[i + 1:j]
    keep = [l for l in body if not (l.startswith('  hunt: {') or l.startswith('  riviera: {'))]
    off = [l for l in body if l.startswith('  hunt: {') or l.startswith('  riviera: {')]
    assert len(off) == 2 and len(keep) == len(body) - 2
    off = [l.rstrip(',') + ',' if not l.rstrip().endswith(',') else l for l in off]
    lines[i + 1:j + 1] = keep + ['};', "const LOOK_COURSE_OFF = { /* v1.76 (Neil 21 Dec 15:07: 'revert hunt and palisade to their old color schemes'): their v1.73 looks, not used */"] + off + ['};']
    s = '\n'.join(lines)
s = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.76'", s, count=1)
open(IDX, 'w', encoding='utf-8').write(s)
print('v1.76 looks revert applied')
