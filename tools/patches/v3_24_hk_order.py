#!/usr/bin/env python3
"""v3.24 HK_ORDER (Neil's slow tablet, 26 Dec: in all ten runs the opening holes' kept numbers came back 4.4-5.5 s into loading, after
the page had worked 4-10 of them out again). The head asked for every course's record in one request (getAll), so nothing could be
used until all of them were in. Now each record is its own request in one transaction, the page's own course first (from the
link, the tab's last place, or the course picked to open on), then the others in the order loading builds them: each can be
used the moment it arrives. The same records, checked the same way (hkGet). ?prof lists when the store opened and when each
record came, so the tablet's next run shows where the time goes. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def sub(s, a, b, mark):
    if mark in s: return s
    assert s.count(a) == 1, (a[:70], s.count(a))
    return s.replace(a, b)
h = rd('index.html')
a = "    rq.onsuccess = function () { var db = rq.result; try { var g = db.transaction(['h'], 'readonly').objectStore('h').getAll(); g.onsuccess = function () { (g.result || []).forEach(function (r) { if (r && r.c) K[r.c] = r; }); K.at = T[1] = performance.now(); window.__hkS = (g.result || []).map(function (r) { return r && r.c ? [r.c, r.n, r.sig] : null; }); db.close(); }; g.onerror = function () { db.close(); }; } catch (x) { db.close(); } }; } catch (x) {} })();"
b = ("    rq.onsuccess = function () { var db = rq.result; T[2] = performance.now(); T[3] = []; /* HK_ORDER (v3.24): one request a record, the page's own course first: see tools/patches/v3_24_hk_order.py */ try { var tx = db.transaction(['h'], 'readonly'), st = tx.objectStore('h'), S = [], own = '';\n"
     "      try { var hh = location.hash || (!location.hash && sessionStorage.getItem('tp_at')) || '', mm = /^#([a-z]+)(?:-hole-\\d+)?$/.exec(hh); own = mm ? mm[1] : window.__openPick || ''; } catch (x) {}\n"
     "      var ORD = [own, 'hunt', 'augusta', 'riviera', 'pinevalley', 'countydown', 'osler'], ks = st.getAllKeys(); ks.onsuccess = function () { var keys = (ks.result || []).slice().sort(function (p, q) { var i = ORD.indexOf(p), j = ORD.indexOf(q); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); }); keys.forEach(function (k) { var g = st.get(k); g.onsuccess = function () { var r = g.result; if (r && r.c) { K[r.c] = r; S.push([r.c, r.n, r.sig]); T[3].push([r.c, Math.round(performance.now())]); } }; }); };\n"
     "      tx.oncomplete = function () { K.at = T[1] = performance.now(); window.__hkS = S; db.close(); }; tx.onerror = tx.onabort = function () { try { db.close(); } catch (x) {} }; } catch (x) { db.close(); } }; } catch (x) {} })();")
h = sub(h, a, b, "HK_ORDER (v3.24)")
m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.24: h = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.24'", h, count=1)
wr('index.html', h)
p = rd('js/gm-prof.js')
a = "', here at ' + (window.__hkT[1] ? r(window.__hkT[1]) : 'not yet') + ')'"
b = "', here at ' + (window.__hkT[1] ? r(window.__hkT[1]) : 'not yet') + (window.__hkT[3] ? '; HK_ORDER: the store opened at ' + r(window.__hkT[2]) + ', each record in at: ' + (window.__hkT[3].map(x => x[0] + ' ' + x[1]).join(', ') || 'none') : '') + ')'"
p = sub(p, a, b, "HK_ORDER: the store opened at")
wr('js/gm-prof.js', p)
print('ok')
