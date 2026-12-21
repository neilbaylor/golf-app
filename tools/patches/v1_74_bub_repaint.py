#!/usr/bin/env python3
"""v1.74 BUB_RENEW (Neil 21 Dec 14:49: 'We seem to have lost the type while talking for Chip and Fern'): v1.53 BUBBLE_FIXED hides a
bubble's untyped letters with a CSS highlight and types by moving the start of that highlight's Range. Safari doesn't repaint a highlight
when a Range already in it is moved, so on iPhone the line didn't type (it stayed hidden, then showed all at once when the highlight let go).
Now each step swaps in a new Range (delete the old, add the new), which every engine repaints. BUB_RENEW = false: as v1.73. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); P = lambda *a: os.path.join(R, *a)
def edit(p, a, b):
    s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
FL, IDX = P('src', 'js', 'gm-flags.js'), P('src', 'index.html')
edit(FL, "const BUBT = { h: null,", "const BUB_RENEW = true; /* v1.74 (Neil 21 Dec 14:49, the booth's lines no longer typed on his phone): BUBT.show swaps in a new Range each step instead of moving the one in the highlight (Safari doesn't repaint a moved Range). false = as v1.73 */\nconst BUBT = { h: null,")
edit(FL, "if (r.startOffset !== k) r.setStart(n, Math.max(0, k)); },",
     "if (r.startOffset !== k) { if (BUB_RENEW) { const q = new Range(); q.setStart(n, Math.max(0, k)); q.setEnd(n, r.endOffset); this.h.delete(r); this.h.add(q); el._bt = q; } else r.setStart(n, Math.max(0, k)); } },")
s = open(IDX, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.74'", s, count=1)
if s2 != s: open(IDX, 'w', encoding='utf-8').write(s2)
print('v1.74 BUB_RENEW applied')
