# v890 (Neil 12 Dec 09:03, "Do A and B but very subtle"): full-swing shots (full, power, punch) hole out a little more often. A: the flagstick:
# a ball that hits the pin dead-centre (landing within .3 of the cup's radius, rolling in within .25 of it, or dropping onto the stick under a yard
# up) at modest pace dies and drops. B: a ball landing on the cup's lip at a crawl drops (land .75 -> .8 of the radius, landV 3.2 -> 3.6).
# Measured (15,000 simulated approaches, 60-210 yds): hole-outs x1.23. Chips, pitches, bunker shots and putts unchanged. HOLE_OUT null = as v889
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'js/gm-holes.js'; s = f.read_text()
old = "__SP.CUP_SHOT = () => (CHIP_EASIER ?"
assert s.count(old) == 1
s = s.replace(old, "const HOLE_OUT = { land: .8, landV: 3.6, stick: .3, stickV: 4, air: .15, airH: 1, airV: 2.5, roll: .25, rollV: 3.5 }; /* HOLE_OUT (v890, Neil 12 Dec: \"Do A and B but very subtle\"): full-swing shots only (hoSw). A, the flagstick: dead-centre at modest pace drops (stick: landing within .3 of the radius under stickV yd/s; roll: rolling in within .25 of it under rollV; air: dropping onto the stick within .15, under airH yd up, under airV). B: landing on the lip at a crawl drops (land, landV: the chip-in cup's .75 / 3.2 widened). Simulated: full-shot hole-outs x1.23. null = as v889 */\nconst hoSw = () => !!HOLE_OUT && (G.mode === 'full' || G.mode === 'power' || G.mode === 'punch');\n" + old)
old = "  const edge = off && b > RR * CUP_SHOT.core && s > CUP_SHOT.crawl; /* off the green: clipping the edge with any pace lips out */"
assert s.count(old) == 1
s = s.replace(old, old + "\n  if (off && hoSw() && b < RR * HOLE_OUT.roll && s < HOLE_OUT.rollV) return 'holed'; /* HOLE_OUT: rolled into the flagstick */")
f.write_text(s)
f = R / 'js/gm-course.js'; s = f.read_text()
old = "          if (CUP_OFF ? dcb < CUP.R * CUP_SHOT.land && hsb < CUP_SHOT.landV : dcb < CUP.R && hsb < 4) {"
assert s.count(old) == 1
s = s.replace(old, "          if (CUP_OFF ? (dcb < CUP.R * CUP_SHOT.land && hsb < CUP_SHOT.landV) || (hoSw() && ((dcb < CUP.R * HOLE_OUT.land && hsb < HOLE_OUT.landV) || (dcb < CUP.R * HOLE_OUT.stick && hsb < HOLE_OUT.stickV))) : dcb < CUP.R && hsb < 4) { /* (HOLE_OUT: the lip, the flagstick) */")
old = "        if (air) { vy -= GR * dt; x += vx * dt; y += vy * dt; z += vz * dt;"
assert s.count(old) == 1
s = s.replace(old, old + " if (cup && hoSw()) { const da = Math.hypot(x / YD - PIN.u, -z / YD - PIN.v); if (da < CUP.R * HOLE_OUT.air && y - gh < HOLE_OUT.airH * YD && Math.hypot(vx, vz) / YD < HOLE_OUT.airV) { holed = true; t += dt; out.push({ t, x: x / YD, y: y / YD, z: z / YD }); events.push({ t, type: 'holed' }); out.push(...cupDrop(t, x / YD, -z / YD, Math.hypot(vx, vz) / YD)); break; } } /* HOLE_OUT: down onto the flagstick */")
f.write_text(s)
print('hole-outs a touch kinder')
