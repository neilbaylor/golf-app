"""v4.19, two loading changes that only do less (31 Dec; "anything free forsure"):
COMPILE_HINT (tools/build.py): Chrome compiled some 3,100 of our functions one at a time on the page's own thread on every visit. A first-line comment
  in the files the loading uses has it compile them on another thread while they download. Safari and older Chromes read it as a comment.
  Not on gm-mp, season, gm-prof: the loading runs few of their functions. COMPILE_HINT = () turns it off.
SW_LEAN (sw.js): every open read and re-saved everything kept for offline play (8.8 MB of later holes' data among it) though the page was the one
  already kept. The same ETag now means nothing to keep: a page is only ever kept once all it names is here. And the page is asked for at once, not
  after the look-up of the kept one. Run again: no change."""
import os, re
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
rd = lambda f: open(os.path.join(R, f), encoding='utf-8').read()
def wr(f, s): open(os.path.join(R, f), 'w', encoding='utf-8').write(s)
def sub(s, a, b, why):
    assert s.count(a) == 1, (why, s.count(a)); return s.replace(a, b)
f = 'tools/build.py'; s = rd(f)
if 'COMPILE_HINT' not in s:
    s = sub(s, "def three_cut():\n", '''COMPILE_HINT = ('three', 'game', 'gm-flags', 'gm-holes', 'gm-cdat', 'gm-course', 'gm-scenery', 'gm-caddie', 'gm-swing', 'gm-shot', 'gm-loop', 'gm-home') # COMPILE_HINT (v4.19): Chrome compiles these files' functions off the page's thread, while they download. () = as before
def hint(name, data):
    """the hint as the file's first line; the game's files keep their line count ('use strict' moves to the front of the second line)"""
    if name not in COMPILE_HINT: return data
    if name == 'three': return b"//# allFunctionsCalledOnLoad\\n" + data
    a, b = data.split(b'\\n', 1); assert a.strip() == b"'use strict';", (name, a[:40])
    return b"//# allFunctionsCalledOnLoad\\n'use strict'; " + b

def three_cut():
''', 'hint')
    s = sub(s, "'rb').read(); data = slim(fn, raw)\n", "'rb').read(); data = hint(name, slim(fn, raw))\n", 'use'); wr(f, s)
f = 'sw.js'; s = rd(f)
if 'SW_LEAN' not in s:
    s = sub(s, "async function keepPage(r) {", "const kept = (r, k) => { try { const a = r.headers.get('etag'), b = k && k.headers.get('etag'); return !!a && a === b; } catch (e) { return false; } }; /* SW_LEAN (v4.19) */\nasync function keepPage(r) {", 'kept')
    s = sub(s, "e.respondWith((async () => { const hit = await caches.match('/', IV); if (FAST_OFF && hit && self.navigator && self.navigator.onLine === false) return hit; /* FAST_OFF: known offline: the kept page at once */",
      "e.respondWith((async () => { const off = !!(FAST_OFF && self.navigator && self.navigator.onLine === false), hitP = caches.match('/', IV).catch(() => undefined); if (off) { const h = await hitP; if (h) return h; } /* FAST_OFF: known offline: the kept page at once */ /* SW_LEAN: else the network at once, beside the look-up of the kept page */", 'off')
    s = sub(s, "const net = fetch(fq).then(r => { if (r.ok) e.waitUntil(keepPage(r.clone()).catch(() => {})); return r; });\n",
      "const net = fetch(fq).then(async r => { if (!r.ok || kept(r, await hitP)) return r; /* SW_LEAN: the very page kept here (only ever kept once everything it names was here): nothing to keep, and its body goes straight through */ e.waitUntil(keepPage(r.clone()).catch(() => {})); return r; }); net.catch(() => {});\n        const hit = await hitP;\n", 'net'); wr(f, s)
f = 'src/index.html'; s = rd(f); m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 4.19: wr(f, s.replace(m.group(0), "BUILD = 'v4.19'"))
