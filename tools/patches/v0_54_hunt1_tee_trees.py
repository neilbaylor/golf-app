# v0.54 H1_TEE_TREES (Neil 15 Dec: "on the hunt first tee, we have trees just left of you, they shouldnt be there"):
# the cluster left of Hunt 1's tee is four of the hole's own data trees (HUNT_H1D.TREES, from the Ontario lidar canopy
# when hole 1 was rebuilt from data, H1_DATA): big broadleaf crowns, r 8-11 yd and 21-24 yd tall, centred 22-32 yd left
# of the tee line from beside the back tee to 29 yd out, their crowns within 7-10 yd of the tee box. Not generated
# fill and not another hole's trees. With it on they are left out of the hole's tree list, so they go
# everywhere at once: the drawing, the fly-over, the tree hits, the caddie's tree checks, the map's tree shadows.
# They are dropped in huntTreesG the way HUNT_OPEN_ED drops trees (rSkip passes their crown draws on), so every other
# tree on the hole keeps exactly the crown, and the collision shape, it had.
# H1_TEE_TREES = null: as v0.52.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70], s.count(a)); f.write_text(s.replace(a, b))
HO = 'src/js/gm-holes.js'
edit(HO, "const HUNT_OPEN = true;",
 "const H1_TEE_TREES = [[-28.6, 3.3], [-32.1, 11.6], [-22.4, 17.2], [-24.2, 29.1]]; /* v0.54 (Neil 15 Dec: \"on the hunt first tee, we have trees just left of you, they shouldnt be there\"): Hunt 1's data trees left of the tee (u, v of HUNT_H1D.TREES), taken out in huntTreesG as HUNT_OPEN_ED's drops are (their crown draws passed on: every other tree comes out exactly as before). null = as v0.52 */\n"
 "const HUNT_OPEN = true;")
edit(HO, "  if (H4_TIPS && H4_RCHUTE && HUNT_TIPS[n] && d.off)",
 "  if (H1_TEE_TREES && n === 1) for (const P of H1_TEE_TREES) { const i = TREES.findIndex(t => near(t, P)); if (i < 0) continue; const nx = TREES[i + 1]; if (nx) nx.rSkip = (nx.rSkip || 0) + (TREES[i].rSkip || 0) + 10; TREES.splice(i, 1); } /* H1_TEE_TREES (v0.54): the trees left of Hunt 1's tee out (as HUNT_OPEN_ED's drop: rSkip keeps the crown stream) */\n"
 "  if (H4_TIPS && H4_RCHUTE && HUNT_TIPS[n] && d.off)")
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.54'", s, count=1)
if s2 != s: f.write_text(s2)
