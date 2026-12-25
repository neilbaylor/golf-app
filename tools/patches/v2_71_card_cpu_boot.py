#!/usr/bin/env python3
"""?cardcpu test switch (Neil's Adreno tablet, v2.70, 24 Dec 22:44: a 13.5 s load with Clover Links 10 as the page's own hole; the new boot marks put 6.0 s of it between 'first set-up' and 'first draw',
the one hidden draw of the opening hole; the Mali tablet's Clover-first load had 2.25 s there, its Osler-first load 0.67 s). CARD_CPU paints Clover's farmland and mountain cards in ordinary memory only
in a background build (ck); the page's own hole paints them on a GPU-backed canvas, which Android Chrome rasterises all at once when the first draw uploads it (CANVAS_WRF's note). ?cardcpu: in ordinary
memory at the boot too. OFF by default: nothing changes without the switch. Confirms: boot timeline 'first draw' minus 'first set-up' falls from ~6 s to well under 1 s on a Clover-first load. Kills: no change."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
p = os.path.join(R, 'src/js/gm-flags.js'); s = open(p, encoding='utf-8').read()
a = "const CARD_CPU = true;"; b = "const CARD_CPU_BOOT = /[?&]cardcpu\\b/.test(location.search); /* (?cardcpu, v2.71, a test switch, OFF without it: the cards of the page's own hole in ordinary memory too: the Adreno tablet's 6 s first draw) */\nconst CARD_CPU = true;"
if b not in s: assert s.count(a) == 1; s = s.replace(a, b); open(p, 'w', encoding='utf-8').write(s)
p = os.path.join(R, 'src/js/gm-scenery.js'); s = open(p, encoding='utf-8').read()
a = "c.getContext('2d', ck && CARD_CPU ? { willReadFrequently: true } : undefined)"; b = "c.getContext('2d', (ck || CARD_CPU_BOOT) && CARD_CPU ? { willReadFrequently: true } : undefined)"
if b not in s: assert s.count(a) == 2, s.count(a); s = s.replace(a, b); open(p, 'w', encoding='utf-8').write(s)
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 2.71: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v2.71'"))
print('CARD_CPU_BOOT applied')
