# v874 (Neil 11 Dec): the seeded records are random golfers each playing as themselves ("JT · With JT"), not Neil on every board.
# A one-time migration swaps the v873 seed lines (Neil / neil at par -1, E, +1, dated 2026-12-08) for random golfers; real scores stay.
P = 'server.js'; s = open(P, encoding='utf-8').read()
a = "{ const seed = !REC_B, d = recToday(); REC_B = REC_B || {}; for (const c in REC_PAR) { REC_B[c] = REC_B[c] || {}; for (const f in REC_PAR[c]) if (!Array.isArray(REC_B[c][f])) { const p = REC_PAR[c][f]; REC_B[c][f] = seed ? [p - 1, p, p + 1].map(s => ({ n: 'Neil', g: 'neil', s, d })) : []; } }"
assert s.count(a) == 1
b = """const REC_CREW = [['neil', 'Neil'], ['hunter', 'Hunter'], ['sean', 'Sean'], ['sherbo', 'Sherbo'], ['darren', 'Darren'], ['henry', 'Henry'], ['nyz', 'Nyz'], ['marsh', 'Marsh'], ['piggy', 'Piggy'], ['mae', 'Mae'], ['jt', 'JT']]; /* v874 (Neil 11 Dec): the seeded records are random golfers, each playing as themselves */
const recSeedRow = (s, d) => { const [g, n] = REC_CREW[crypto.randomInt(REC_CREW.length)]; return { n, g, s, d }; };
let REC_V = 1; try { REC_V = JSON.parse(fs.readFileSync(REC_FILE, 'utf8')).v || 1; } catch (e) {}
{ const seed = !REC_B, d = recToday(); REC_B = REC_B || {}; for (const c in REC_PAR) { REC_B[c] = REC_B[c] || {}; for (const f in REC_PAR[c]) if (!Array.isArray(REC_B[c][f])) { const p = REC_PAR[c][f]; REC_B[c][f] = seed ? [p - 1, p, p + 1].map(s => recSeedRow(s, d)) : []; } }
  if (!seed && REC_V < 2) { let n = 0; for (const c in REC_PAR) for (const f in REC_PAR[c]) { const p = REC_PAR[c][f]; REC_B[c][f] = REC_B[c][f].map(e => e && e.n === 'Neil' && e.g === 'neil' && e.d === '2026-12-08' && Math.abs(e.s - p) <= 1 ? (n++, recSeedRow(e.s, e.d)) : e); } console.log('[rec] v2: seeded lines swapped for random golfers:', n); REC_V = 2; recSave(); }"""
s = s.replace(a, b)
s = s.replace("fs.writeFileSync(tmp, JSON.stringify({ v: 1, b: REC_B }));", "fs.writeFileSync(tmp, JSON.stringify({ v: 2, b: REC_B }));")
assert "v: 2, b: REC_B" in s
open(P, 'w', encoding='utf-8').write(s); print('v874 server ok')
