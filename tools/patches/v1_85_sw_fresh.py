# v1.85: SW_FRESH (Neil 21 Dec, his Android tablet: "Your screens are still letterboxed on tablet": it was on a build from before v1.43).
# A tab the browser dropped and restored (or a Back) asks for the page with its own saved copy preferred (request.cache 'force-cache'),
# and sw.js passed that on: the server was never asked and the old build came back every time, until a refresh by hand.
# Now the service worker always asks the server for the page (no-cache: a 304 when nothing changed). FAST_OFF and offline as before.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
p = R / 'sw.js'; s = p.read_text()
if 'SW_FRESH' not in s:
    a = "        const net = fetch(q).then(r => { if (r.ok) e.waitUntil(keepPage(r.clone()).catch(() => {})); return r; });\n"
    assert s.count(a) == 1
    s = s.replace(a, "        let fq = q; if (SW_FRESH) { try { fq = new Request(q, { cache: 'no-cache' }); } catch (er) {} } /* SW_FRESH */\n" + a.replace('fetch(q)', 'fetch(fq)'))
    b = "const FAST_OFF = "; assert s.count(b) == 1
    s = s.replace(b, "const SW_FRESH = true; /* SW_FRESH (v1.85, Neil 21 Dec, his tablet stuck on a days-old build): a restored tab or a Back asks for the page 'from cache first', and passing that on never reached the server; the page is now always checked with it (no-cache: a 304 when nothing changed). false = as v1.84 */\n" + b)
    p.write_text(s)
q = R / 'src/index.html'; t = q.read_text(); n = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.85'", t, count=1)
if n != t: q.write_text(n)
