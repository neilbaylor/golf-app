# v890 (Neil 12 Dec 09:03, "Make driver carry 233/241/250"): a perfect full driver carries 233 / 241 / 250 for Average / Good / Great power
# (was 236 / 246 / 256). Only the driver: every other club as before. The driver's listed carry is read per golfer (DRIVE_LV / their power
# factor), so every caller's CLUBS[0].full x att('pow') comes out exact. DRIVE_LV null = as v889
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'js/gm-holes.js'; s = f.read_text()
old = "__SP.$ff4ef81a = () => { if (CARRY_K) for (const c of CLUBS) { c.full = Math.round(c.full * CARRY_K); if (c.min) c.min = Math.round(c.min * CARRY_K); }"
assert s.count(old) == 1
s = s.replace(old, old + "\n  if (DRIVE_LV) try { Object.defineProperty(CLUBS[0], 'full', { configurable: true, enumerable: true, get() { try { return DRIVE_LV[ME().pow] / att('pow'); } catch (e) { return DRIVE_LV[1]; } } }); } catch (e) { console.error(e); } /* DRIVE_LV */")
old = "const CARRY_K = 246 / 250;"
assert s.count(old) == 1
s = s.replace(old, "const DRIVE_LV = [233, 241, 250]; /* DRIVE_LV (v890, Neil 12 Dec 09:03, \"Make driver carry 233/241/250\"): a perfect full driver's carry for Average / Good / Great power; the other clubs unchanged. null = 236 / 246 / 256 as v889 */\n" + old)
f.write_text(s)
print('driver 233/241/250')
