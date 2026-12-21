#!/usr/bin/env python3
"""v1.75 BUB_WK_OLD (Neil 21 Dec 15:03, after v1.74: 'Typing is not fixed'): on Safari/WebKit (every iPhone browser) speech bubbles
type the way they did before v1.53: the typed part and the untyped part in two spans (the untyped one transparent), updated each letter.
v1.53's CSS-highlight method stays on Chromium, where it works. BUB_WK_OLD = false: as v1.74. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); P = lambda *a: os.path.join(R, *a)
def edit(p, a, b):
    s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
FL, IDX = P('src', 'js', 'gm-flags.js'), P('src', 'index.html')
edit(FL, "const BUBT = { h: null,", "const BUB_WK_OLD = true; /* v1.75 (Neil 21 Dec 15:03: still no typing on his iPhone after v1.74): on WebKit (Safari, every iPhone browser) BUBT is off, so bubbles type the pre-v1.53 way (two spans per line); Chromium keeps the highlight. false = as v1.74 */\nconst BUB_WK = (() => { try { const u = navigator.userAgent || ''; return /AppleWebKit/.test(u) && !/Chrome\\/|Chromium\\/|Edg\\//.test(u); } catch (e) { return false; } })();\nconst BUBT = { h: null,")
edit(FL, "if (BUBBLE_FIXED && typeof Highlight === 'function'", "if (BUBBLE_FIXED && !(BUB_WK_OLD && BUB_WK) && typeof Highlight === 'function'")
s = open(IDX, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.75'", s, count=1)
if s2 != s: open(IDX, 'w', encoding='utf-8').write(s2)
print('v1.75 BUB_WK_OLD applied')
