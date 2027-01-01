"""v4.21, LATER_KEPT (Neil 31 Dec 22:31, "Yes fix it"): with no signal, a page opening on a later hole (a link, or a refresh in the middle of a
round) landed on the home screen once the browser had dropped its own copy of that course's later data: the boot reads it with a synchronous
request, which never passes the service worker, so the copy kept for offline play was not seen. Now the page asks for it as a script, which
does pass the service worker: it answers from the kept copy only (never the network, so nothing can hang); none there, or no service worker:
the synchronous request, as before. Only on a page that opens past a course's first hole. Run again: no change."""
import os, re
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
rd = lambda f: open(os.path.join(R, f), encoding='utf-8').read()
def wr(f, s): open(os.path.join(R, f), 'w', encoding='utf-8').write(s)
def sub(s, a, b, why):
    assert s.count(a) == 1, (why, s.count(a)); return s.replace(a, b)
f = 'src/index.html'; s = rd(f)
if 'LATER_KEPT' not in s:
    a = "/* CD_ON: Course 6's data, only on its own link */</script>"
    s = sub(s, a, a[:-len('</script>')] + r"""
(function () { /* LATER_KEPT (v4.21): opening past a course's first hole (a link, a refresh in a round): its later data from the copy kept for offline play, through the service worker (gm-holes: ltrSync) */ try { var m = /^#(?:(osler|ob-004b22b2|augusta|riviera|pinevalley|countydown)-)?hole-(\d+)$/.exec(location.hash), c = m && (!m[1] ? 'hunt' : m[1] === 'ob-004b22b2' ? 'osler' : m[1]), u = c && +m[2] !== 1 && window.__later && window.__later[c]; if (u && navigator.serviceWorker && navigator.serviceWorker.controller) document.write('<script src="' + u + '.js"><\/script>'); } catch (e) {} })();</script>""", 'tail')
m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 4.21: s = s.replace(m.group(0), "BUILD = 'v4.21'")
wr(f, s)
f = 'src/js/gm-holes.js'; s = rd(f)
if 'LATER_KEPT' not in s:
    s = sub(s, "if (ltrHas(cid, n)) return; const u = ltrOf(cid); for (let i = 0;", "if (ltrHas(cid, n)) return; const u = ltrOf(cid); { const T = window.__laterT; window.__laterT = null; if (T && T.u === u && typeof T.t === 'string' && ltrWhole(u, T.t)) { LTR.d[cid] = T.t.split('\\n'); LTR.log.push(cid + ' from the kept copy, with the page'); } } /* LATER_KEPT */ for (let i = 0;", 'sync'); wr(f, s)
f = 'sw.js'; s = rd(f)
if 'LATER_KEPT' not in s:
    s = sub(s, "    if (LAT.test(u.pathname)) {", """    if (LATJ.test(u.pathname)) { e.respondWith((async () => { let t = null; const n = u.pathname.slice(1, -3); try { const h = await (await caches.open(LATC)).match(u.origin + '/' + n, IV); if (h) t = await h.text(); } catch (er) {} return new Response(t === null ? '' : 'window.__laterT = { u: ' + JSON.stringify(n) + ', t: ' + JSON.stringify(t) + ' };', { headers: { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-store' } }); })()); return; } /* LATER_KEPT (v4.21): the kept copy as a script, for a page that opens on a later hole; never the network */
    if (LAT.test(u.pathname)) {""", 'route')
    s = sub(s, "LATC = 'later-1';", "LATC = 'later-1', LATJ = /^\\/[a-z]+-later\\.[0-9a-f]{10}\\.dat\\.js$/;", 'rx'); wr(f, s)
