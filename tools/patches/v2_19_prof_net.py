#!/usr/bin/env python3
"""PROF_NET (Neil's v2.18 iPhone log, 22 Dec 17:00: the page itself came after 14.4 s, the game's scripts after 21 s, and 2 MB maps took 5-12 s; v2.16: maps 5-10 s with the page in after 0.1 s): only in the ?prof
report: for the page, the scripts and each map: how long till the server's first byte and how fast the bytes then came, and over which protocol. Nothing else changes. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
p = os.path.join(R, 'src/js/gm-prof.js'); s = open(p, encoding='utf-8').read()
a = "try { if (MAP_READY) L.push('', `ready-made maps:"
b = """try { /* PROF_NET */ const D = performance.getEntriesByType('navigation').concat(performance.getEntriesByType('resource')), one = e => { const w = Math.max(0, e.responseStart - (e.requestStart || e.startTime)), t = Math.max(1, e.responseEnd - e.responseStart), z = e.encodedBodySize || 0; return `${(e.name.split(/[?#]/)[0].split('/').pop() || 'page').replace(/\\.[0-9a-f]{10}/, '')} start ${Math.round(e.startTime)} set-up ${Math.round(Math.max(0, (e.requestStart || e.startTime) - e.startTime))} first byte ${Math.round(w)} body ${Math.round(t)} ms ${(z / 1e6).toFixed(2)} MB${z ? ' ' + (z * 8 / 1000 / t).toFixed(1) + ' Mbps' : ''}${e.nextHopProtocol ? ' ' + e.nextHopProtocol : ''}`; };
      const M = D.filter(e => /\\/maps\\//.test(e.name)), S = D.filter(e => e.entryType === 'navigation' || /\\.js$/.test(e.name.split('?')[0])).sort((x, y) => (y.responseEnd - y.startTime) - (x.responseEnd - x.startTime)).slice(0, 5); L.push('', 'downloads (the 5 slowest of the page and its scripts, then the maps):'); for (const e of S.concat(M.slice(-10))) L.push('  ' + one(e)); if (navigator.connection && navigator.connection.effectiveType) L.push('  connection: ' + navigator.connection.effectiveType + ' ' + (navigator.connection.downlink || '?') + ' Mbps'); } catch (e) {}
    try { if (MAP_READY) L.push('', `ready-made maps:"""
if 'PROF_NET' not in s: assert s.count(a) == 1; open(p, 'w', encoding='utf-8').write(s.replace(a, b))
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.19'", t, count=1)
if u != t: open(p, 'w', encoding='utf-8').write(u)
print('PROF_NET applied')
