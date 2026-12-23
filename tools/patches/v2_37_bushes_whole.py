#!/usr/bin/env python3
"""Neil 23 Dec 14:38 ('1 and 2 and yes do that test'). Idempotent.
AZ_TRIM on every hole of every course (was Peach National 12 and 13): flowering bushes in the simple dome past 45 yd (was 120), their green underlayer not drawn past 100 yd. (Shown with it and not taken: far tree crowns without their ink.)
LATER_WHOLE: a course's later-holes file (LATER_DATA) counts only when it's all there: the build writes each file's length into the page (window.__laterN), and a copy of another length is thrown away and fetched again
(the page's loader, the boot's own read, and the service worker before it keeps a page for offline)."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:100]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
S, H, B = 'src/js/gm-scenery.js', 'src/js/gm-holes.js', 'tools/build.py'
edit(S, "const AZ_TRIM = { holes: { augusta: [12, 13] }, near: 45, mound: 100 }; /* AZ_TRIM (Neil 23 Dec): 12's and 13's azaleas in", "const AZ_TRIM = { holes: null /* every hole (v2.35: { augusta: [12, 13] }) */, near: 45, mound: 100 }; /* AZ_TRIM (Neil 23 Dec): flowering bushes in")
edit(S, "const azT = AZ_TRIM && (AZ_TRIM.holes[CID] || []).includes(HOLE.n) ? AZ_TRIM : null,", "const azT = AZ_TRIM && (!AZ_TRIM.holes || (AZ_TRIM.holes[CID] || []).includes(HOLE.n)) ? AZ_TRIM : null,")
edit('src/index.html', 'hunt: "%%hunt-later%%" }; /* LATER_DATA (tools/build.py) */', 'hunt: "%%hunt-later%%" }; /* LATER_DATA (tools/build.py) */ window.__laterN = %%later-len%%; /* LATER_WHOLE: each file\'s length */')
edit(B, "    if not LATER_DATA: page = re.sub(r'%%[a-z]+-later%%', '', page)", "    if not LATER_DATA: page = re.sub(r'%%[a-z]+-later%%', '', page)\n    for k, (h, dat) in dats.items(): assert dat.isascii(), k # (a character a byte: the page checks the text's length)\n    page = page.replace('%%later-len%%', json.dumps({f'{k}.{h}.dat': len(dat) for k, (h, dat) in dats.items()}))")
edit(H, "function ltrLoad(cid) { /* LATER_DATA:", "const ltrWhole = (u, t) => { const n = window.__laterN && window.__laterN[u]; return !n || t.length === n; }; /* LATER_WHOLE (Neil 23 Dec): the file is all there (a download cut short would build a hole with ground missing) */\nfunction ltrLoad(cid) { /* LATER_DATA:")
edit(H, "if (hit) t = await hit.text();\n", "if (hit) { t = await hit.text(); if (!ltrWhole(u, t)) { LTR.log.push(cid + ' kept copy cut short'); t = null; await c.delete(u); } } /* LATER_WHOLE */\n")
edit(H, "if (!r.ok) throw new Error('HTTP ' + r.status); t = await r.text(); if (c", "if (!r.ok) throw new Error('HTTP ' + r.status); t = await r.text(); if (!ltrWhole(u, t)) { S.cut = true; if (c) await c.delete(u).catch(() => {}); throw new Error('cut short: ' + t.length); } /* LATER_WHOLE */ if (c")
edit(H, "await fetch(u, A ? { signal: A.signal } : {})", "await fetch(u, { ...(A ? { signal: A.signal } : {}), ...(S.cut ? { cache: 'reload' } : {}) /* LATER_WHOLE: not the browser's own copy of the short one */ })")
edit(H, "x.open('GET', u, false); x.send();", "x.open('GET', u, false); if (i) x.setRequestHeader('Cache-Control', 'no-cache'); x.send();")
edit('sw.js', "const r = await fetch(url, { signal: A.signal });", "const r = await fetch(url, { signal: A.signal, cache: 'reload' /* LATER_WHOLE: from the server: the browser's own copy may be one cut short */ });")
edit(H, "if (x.status === 200) { LTR.d[cid] =", "if (x.status === 200 && ltrWhole(u, x.responseText)) { LTR.d[cid] =")
edit('sw.js', "const res = await keepLater(new URL('/' + n, self.location.origin).href); if (!res.ok) return; }", "const at = new URL('/' + n, self.location.origin).href, len = text.match(new RegExp('\"' + n.replace(/\\./g, '\\\\.') + '\": (\\\\d+)')); let whole = false; for (let i = 0; i < 3 && !whole; i++) { const res = await keepLater(at); if (!res.ok) return; whole = !len || (await res.text()).length === +len[1]; if (!whole) await (await caches.open(LATC)).delete(at, IV); } if (!whole) return; /* LATER_WHOLE: nor a file cut short (fetched again) */ }")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.37'", t, count=1)
if u != t: open(p, 'w', encoding='utf-8').write(u)
print('AZ_TRIM everywhere, LATER_WHOLE applied')
