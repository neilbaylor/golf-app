#!/usr/bin/env python3
"""MAPS_OFF (Neil 24 Dec: "Let's just make it work well without maps now ... we'll bring maps back once we get perf sorted"; "Make sure our compressor isn't running in the background"; "no maps stuff at all; but keep
our maps implementation around with tons of notes"): ready-made maps (?maps) and the on-device compressor (?astc) are off for everyone, whatever the link or the tab remembers. All of the code stays: docs/MAPS.md."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:110]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
F, G, I = 'src/js/gm-flags.js', 'src/js/gm-scenery.js', 'src/index.html'
edit(F, "const MAP_READY = (() => { try { if (/[?&]nomaps\\b/.test(location.search))", "const MAPS_OFF = true; /* MAPS_OFF (Neil 24 Dec): no ready-made maps and no compressor for anyone, whatever the link says, till loading and play are right without them. The code is all kept: docs/MAPS.md. false = ?maps / ?astc per tab, as v2.53 */\nconst MAP_READY = (() => { try { if (MAPS_OFF) { sessionStorage.removeItem('tp_maps'); sessionStorage.removeItem('tp_astc'); return false; } if (/[?&]nomaps\\b/.test(location.search))")
edit(G, "const MAP_ASTC = MAP_ASTC_ALL || (() => {", "const MAP_ASTC = !MAPS_OFF && (MAP_ASTC_ALL || (() => {")
edit(G, "} catch (e) { return false; } })() ? { thr: 200, rows: 8, lag: 2 } : null;", "} catch (e) { return false; } })()) ? { thr: 200, rows: 8, lag: 2 } : null;")
edit(I, "try { if (!window.indexedDB || !localStorage.getItem('tp_astc_k')) return; var K = window.__hkA", "try { if (true /* MAPS_OFF: docs/MAPS.md */ || !window.indexedDB || !localStorage.getItem('tp_astc_k')) return; var K = window.__hkA")
edit(I, "L = O && O.l; if (!L || !L.length || /[?&]nomaps", "L = O && O.l; if (true /* MAPS_OFF: docs/MAPS.md */ || !L || !L.length || /[?&]nomaps")
p = os.path.join(R, I); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 2.54: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v2.54'"))
print('MAPS_OFF applied')
