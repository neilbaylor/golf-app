#!/usr/bin/env python3
"""v3.07 (Neil 25 Dec "Yup" to the two loading items, done 26 Dec):
 (a) TUFT_EARLY: the opening holes' kept grass spots are read from the page's head (the keys the last visit asked for first,
     kept in localStorage 'tp_tuft_open'), so they are there when the page's own hole is built straight through: it was always
     "not back in time" (2-5 kinds a visit on Neil's tablets). The same records, checked the same way before use.
 (b) ?pumpearly (a test link, OFF without it): the other courses' builds get their first slice straight after the page's own
     hole is built, before its first set-up and first draw (they waited 0.4-1.7 s behind those; all of it is under the loading
     screen). Could behave differently on a real chip, so by link until a tablet report. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def sub(s, a, b, mark=None):
    if (mark or b) in s: return s
    assert s.count(a) == 1, (a[:70], s.count(a))
    return s.replace(a, b)
h = rd('index.html')
a = "  ;(function () { /* TILE_KEEP (v2.96): the kept pine needle"
head = ("  ;(function () { /* TUFT_EARLY (v3.07): the opening holes' kept grass spots, read now (gm-course: tuftKeepAsk). The keys are the ones the last visit asked for first */ try { if (!window.indexedDB) return; var L = JSON.parse(localStorage.getItem('tp_tuft_open') || '[]'); if (!L || !L.length || L.length > 8) return; var P = window.__tuft = { v: {}, n: L.length, t0: performance.now(), t1: 0 }, rq = indexedDB.open('tp-tuft', 1); rq.onupgradeneeded = function () { try { rq.transaction.abort(); } catch (e) {} }; /* (no store yet: none made here) */ rq.onerror = rq.onblocked = function () { P.t1 = performance.now(); P.bad = 1; };\n"
        "    rq.onsuccess = function () { var db = rq.result; try { var tx = db.transaction(['d'], 'readonly'), st = tx.objectStore('d'); L.forEach(function (k) { var g = st.get(String(k)); g.onsuccess = function () { P.v[k] = g.result || null; }; }); tx.oncomplete = function () { P.t1 = performance.now(); try { db.close(); } catch (e) {} }; tx.onerror = tx.onabort = function () { P.t1 = performance.now(); P.bad = 1; try { db.close(); } catch (e) {} }; } catch (e) { P.t1 = performance.now(); P.bad = 1; try { db.close(); } catch (x) {} } }; } catch (e) {} })();\n")
h = sub(h, a, head + a, "/* TUFT_EARLY (v3.07)")
m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.07: h = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.07'", h, count=1)
wr('index.html', h)
c = rd('js/gm-course.js')
c = sub(c, "K.st.ask++;\n    tuftKeepDb(db => {", "K.st.ask++;\n    try { if (!K.ek) K.ek = []; if (K.ek.length < 8 && !K.ek.includes(key)) { K.ek.push(key); localStorage.setItem('tp_tuft_open', JSON.stringify(K.ek)); } } catch (x) {} /* TUFT_EARLY (v3.07): this visit's first keys, for the next visit's early read */\n    { const E = window.__tuft; if (E && performance.now() - E.t0 > 30000) window.__tuft = null; else if (E && !E.bad && E.t1 && E.v[key] !== undefined) { const r = E.v[key], w = K.w.get(key), v = Object.assign({}, r && r.v, w); if ((r && r.v) || w) { e.rec = { v }; e.st = 1; } else e.st = 2; K.st.early = (K.st.early || 0) + 1; return; } } /* TUFT_EARLY: read from the page's head and back already */\n    tuftKeepDb(db => {", "/* TUFT_EARLY: read from the page's head and back already */")
c = sub(c, "· holes asked for ${S.ask}${rd.length ? `, read in ${rd[0]}-${rd[rd.length - 1]} ms` : ''}", "· holes asked for ${S.ask}${rd.length ? `, read in ${rd[0]}-${rd[rd.length - 1]} ms` : ''}${window.__tuft || S.early ? ` · read early from the page's head (TUFT_EARLY): ${S.early || 0} used${window.__tuft ? ', ' + window.__tuft.n + ' asked for, back ' + (window.__tuft.t1 ? 'at ' + Math.round(window.__tuft.t1) + ' ms' : 'not yet') + (window.__tuft.bad ? ' (failed)' : '') : ''}` : ''}")
c = sub(c, "|swipe|nine|quickstart|lean|", "|swipe|nine|quickstart|pumpearly|lean|")
wr('js/gm-course.js', c)
l = rd('js/gm-loop.js')
l = sub(l, "const QUICK_START = /[?&]quickstart\\b/.test(location.search);", "const QUICK_START = /[?&]quickstart\\b/.test(location.search); const PUMP_EARLY = /[?&]pumpearly\\b/.test(location.search); /* PUMP_EARLY (v3.07, ?pumpearly, a test link, OFF without it): the loading pump's first slice straight after the page's own hole is built (boot's end), not after its first draw */")
l = sub(l, "BOOT_HOLD = true; setTimeout(bootPump, 0); }", "BOOT_HOLD = true; BA.tm = setTimeout(bootPump, 0); }")
l = sub(l, "if (TILE_WORKER) { const ask = () => {", "if (PUMP_EARLY && BA.p && BA.tm) { clearTimeout(BA.tm); BA.tm = 0; BA.early = performance.now(); bootPump(); } /* PUMP_EARLY (its own errors are caught in bootPump) */ if (TILE_WORKER) { const ask = () => {", "/* PUMP_EARLY (its own errors are caught in bootPump) */")
l = sub(l, "bootPump, bootWait", "bootPump, bootWait") if False else l
wr('js/gm-loop.js', l)
p = rd('js/gm-prof.js')
p = sub(p, "L.push('  the other courses\\' builds: asked", "L.push('  ?pumpearly ' + (PUMP_EARLY ? 'on' : 'off') + ' · the other courses\\' builds: asked", "'  ?pumpearly ' + (PUMP_EARLY ? 'on' : 'off')")
wr('js/gm-prof.js', p)
print('ok')
