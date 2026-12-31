#!/usr/bin/env python3
"""v4.16 OWN_FONTS (Neil 31 Dec 18:16, "Can we host the font ourselves?"): Luckiest Guy, Patrick Hand and Caveat from our own server (fonts/, tools/fonts/make_fonts.py), not Google's.
The @font-face rules are in the page (no style sheet to wait for from another site before the first script may run), the two fonts the loading screen shows are asked for in the head, the painter
(TEX_WORKER2) takes its faces from the same rules, and the service worker keeps the fonts with the page, so the game has its lettering offline after one visit. Same font files, same glyphs. Idempotent."""
import os, re
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def rd(f): return open(os.path.join(H, f), encoding='utf-8').read()
def wr(f, s): open(os.path.join(H, f), 'w', encoding='utf-8').write(s)
def r(s, a, b): assert s.count(a) == 1, (a[:80], s.count(a)); return s.replace(a, b)
css = rd('tools/fonts/fonts.css').strip(); main = [re.search(r'/fonts/%s-latin\.[0-9a-f]{10}\.woff2' % n, css)[0] for n in ('luckiest-guy', 'patrick-hand')]

f = 'src/index.html'; s = rd(f)
if 'id="ownFonts"' not in s:
    s = r(s, '''<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Luckiest+Guy&family=Patrick+Hand&family=Caveat:wght@700&display=swap">
''', ''.join('<link rel="preload" as="font" type="font/woff2" crossorigin href="%s">\n' % u for u in main) + '<style id="ownFonts">/* OWN_FONTS (v4.16; tools/fonts) */\n' + css + '\n</style>\n')
m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 4.16: s = s.replace(m.group(0), "BUILD = 'v4.16'")
wr(f, s)

f = 'src/js/gm-course.js'; s = rd(f)
if 'OWN_FONTS' not in s:
    s = r(s, "the page's own Google Fonts sheet (from the cache), its @font-face rules for TEX_WORKER2.fonts */", "the page's own @font-face rules (OWN_FONTS, v4.16: #ownFonts) for TEX_WORKER2.fonts */")
    s = r(s, "const ln = [...document.querySelectorAll('link[rel=\"stylesheet\"]')].find(l => /fonts\\.googleapis\\.com/.test(l.href)); if (!ln) throw new Error('no font sheet'); const css = await (await fetch(ln.href, { cache: 'force-cache' })).text(), F = [];", "const ln = document.getElementById('ownFonts'); if (!ln) throw new Error('no font rules'); const css = ln.textContent.replace(/url\\((\\/fonts\\/[^)]+)\\)/g, (m, u) => 'url(' + location.origin + u + ')'), F = []; /* (whole addresses: the worker has none of its own) */")
    wr(f, s)

f = 'server.js'; s = rd(f)
if 'FONT_RX' not in s:
    s = r(s, "const MAPS_RX = ", "const FONT_RX = /^\\/fonts\\/[a-z-]+\\.[0-9a-f]{10}\\.woff2$/; /* OWN_FONTS (v4.16): cache forever, sent as is (woff2 is compressed already) */\nif (fs.existsSync(path.join(__dirname, 'fonts'))) for (const n of fs.readdirSync(path.join(__dirname, 'fonts'))) if (FONT_RX.test('/fonts/' + n)) files['/fonts/' + n] = [fs.readFileSync(path.join(__dirname, 'fonts', n)), 'font/woff2'];\nconst MAPS_RX = ")
    s = r(s, "|| MUSIC_RX.test(url) ? 'public, max-age=31536000, immutable'", "|| MUSIC_RX.test(url) || FONT_RX.test(url) ? 'public, max-age=31536000, immutable'")
    s = r(s, "pngish = f.type === 'image/png' || f.type === 'audio/mp4';", "pngish = f.type === 'image/png' || f.type === 'audio/mp4' || f.type === 'font/woff2';")
    s = r(s, "const raw = type === 'audio/mp4';", "const raw = type === 'audio/mp4' || type === 'font/woff2';")
    wr(f, s)

f = 'sw.js'; s = rd(f)
if 'FNT' not in s:
    s = r(s, "const LAT = ", "const FNT = /^\\/fonts\\/[a-z-]+\\.[0-9a-f]{10}\\.woff2$/, FNTN = /\\/fonts\\/[a-z-]+-latin\\.[0-9a-f]{10}\\.woff2/g; /* OWN_FONTS (v4.16): the page's fonts, kept with it (the plain Latin ones ahead; the others once used) */\nconst LAT = ")
    s = r(s, "  for (const n of new Set(text.match(LATN) || [])) { if (cdHid", "  for (const n of new Set(text.match(FNTN) || [])) { try { await keepFirst(new URL(n, self.location.origin).href); } catch (er) {} } /* OWN_FONTS */\n  for (const n of new Set(text.match(LATN) || [])) { if (cdHid")
    s = r(s, "    if (LAT.test(u.pathname)) {", "    if (FNT.test(u.pathname)) { e.respondWith(keepFirst(u.origin + u.pathname)); return; } /* OWN_FONTS */\n    if (LAT.test(u.pathname)) {")
    s = r(s, "else if (MUS.test(p) && !mkeep.has(p.slice(1))) await c.delete(q); }", "else if (MUS.test(p) && !mkeep.has(p.slice(1))) await c.delete(q); else if (/^fonts\\.g/.test(new URL(q.url).hostname)) await c.delete(q); /* (OWN_FONTS: Google's copies, no longer asked for) */ }")
    wr(f, s)
