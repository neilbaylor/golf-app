#!/usr/bin/env python3
"""SHELF_UND (Neil 22 Dec 08:03, six events in the trophy room: "I don't like how the shelf wraps with 6. Is it easier to eliminate the peach trophy and just have the underwear ?"):
with six courses out (SIX) The Peach is won as the Peach Underwear alone, so a season's shelf is six prizes in one row. Five courses: as today.
And the UK Championship's winning-score guide goes with v2.02's harder Clover Links (EV_UK base -5 -> -4). Idempotent."""
import os
p = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'src', 'js', 'season.js')
s = open(p, encoding='utf-8').read()
def ed(a, b):
    global s
    if b in s: return
    assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
ed("if (cur) { EV.forEach(e => items.push(", "const UO = c => SIX && c === 'augusta'; /* SHELF_UND (Neil 22 Dec): with six courses The Peach is the Underwear alone, so six prizes fit one row */\n  if (cur) { EV.forEach(e => UO(e.cid) || items.push(")
ed("const e = evOf(cid); items.push(tr(art(SA[cid], 'var(--tw)'", "const e = evOf(cid); if (!UO(cid)) items.push(tr(art(SA[cid], 'var(--tw)'")
ed("col: '#0e224e', base: -5,", "col: '#0e224e', base: -4,")
ed("#season .sea-tr{display:flex;flex-direction:column;align-items:center;gap:2px;position:relative}\n", "#season .sea-tr{display:flex;flex-direction:column;align-items:center;gap:2px;position:relative}\n@media (max-width:399px){#season .sea-shelf .sea-trs{gap:8px 4px;padding:0 0 4px;--tw:38px}#season .sea-shelf .sea-trl{font-size:11.5px;letter-spacing:-.01em}}\n@media (max-width:349px){#season .sea-shelf .sea-trs{gap:8px 2px;--tw:34px}#season .sea-shelf .sea-trl{font-size:10.5px}} /* SHELF_UND: six in one row on narrow phones too */\n")
open(p, 'w', encoding='utf-8').write(s); print('SHELF_UND applied')
