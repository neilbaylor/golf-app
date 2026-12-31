#!/usr/bin/env python3
"""v4.17 OWN_THREE (Neil 31 Dec 18:39, "yes host 3js"): Three.js r128 from our own server (src/js/three.js -> three.<hash>.js), not cdnjs: the very same file (npm three@0.128.0 build/three.min.js, md5 eb8549863a97355411c3259a3f93b8e1,
the r128 release's own), asked for in the head with the others. The service worker keeps it with the page's other scripts. Its text is not touched by the build (tools/build.py: no slimming). Idempotent."""
import os, re, hashlib
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def rd(f): return open(os.path.join(H, f), encoding='utf-8').read()
def wr(f, s): open(os.path.join(H, f), 'w', encoding='utf-8').write(s)
def r(s, a, b): assert s.count(a) == 1, (a[:80], s.count(a)); return s.replace(a, b)
assert hashlib.md5(open(os.path.join(H, 'src/js/three.js'), 'rb').read()).hexdigest() == 'eb8549863a97355411c3259a3f93b8e1', 'src/js/three.js is not r128'

f = 'tools/build.py'; s = rd(f)
if 'OWN_THREE' not in s: s = r(s, "    if not SRC_SLIM or (", "    if name == 'three.js': return data # OWN_THREE (v4.17): Three.js as released, licence line and all\n    if not SRC_SLIM or ("); wr(f, s)
f = 'src/index.html'; s = rd(f)
if '%%three%%' not in s:
    s = r(s, '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>', '<script src="%%three%%" onerror="window.__splitFail && window.__splitFail()"></script>')
    s = r(s, "  if (!LT.augusta) pre(N.aug);", "  pre('%%three%%'); /* OWN_THREE (v4.17): Three.js, ours now, first */ if (!LT.augusta) pre(N.aug);")
m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 4.17: s = s.replace(m.group(0), "BUILD = 'v4.17'")
wr(f, s)
f = 'server.js'; s = rd(f)
if '|season|three|' not in s: s = r(s, "|lab|season|gm-[a-z0-9]+)\\.[0-9a-f]{10}\\.js$", "|lab|season|three|gm-[a-z0-9]+)\\.[0-9a-f]{10}\\.js$"); wr(f, s)
f = 'sw.js'; s = rd(f)
if '|season|three|' not in s:
    assert s.count('|season|gm-[a-z0-9]+)') == 2; s = s.replace('|season|gm-[a-z0-9]+)', '|season|three|gm-[a-z0-9]+)')
    s = r(s, "else if (/^fonts\\.g/.test(new URL(q.url).hostname))", "else if (/^(fonts\\.g|cdnjs\\.)/.test(new URL(q.url).hostname))"); s = r(s, "(OWN_FONTS: Google's copies, no longer asked for)", "(OWN_FONTS, OWN_THREE: the copies from other sites, no longer asked for)"); wr(f, s)
