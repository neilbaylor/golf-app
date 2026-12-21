#!/usr/bin/env python3
"""v1.67 perf (Neil 21 Dec 00:10, the last section of the v1.65 triangle table):
BOOT_WARM1: the start-up rehearsal (BOOT_REHEARSE, gm-home bootRehearse: under the loading cover each course's first hole is swapped in, its tee
shot planned, and its home fly-over drawn at 7 points into a 1-px corner, then back to the course you start on) drew every instance of every
instanced group in each of those ~40 hidden draws: 4.8-5.9M triangles of vertex work a boot. Now each of those draws draws one instance of each
InstancedMesh (and one of each mesh in a tree batch's multi-draw), as WARM1_ALL does for the per-hole warm-up. Everything else in the rehearsal
is untouched: the hole swaps, the caddie's plan, the HUD, the camera at each of the 7 points, updateCull's whole pass for each of them (its
culling, LOD and fade state, the instance slots it writes and the ranges it marks), and three's render of the whole scene, which still lists,
sorts and culls every object, links the same programs, sets up the same VAOs and sends the same buffers and textures in the same calls (r128
sends an InstancedMesh's instanceMatrix / instanceColor by version and update range whatever its count; a tree batch's data texture is sent
whole or by tbUp in updateCull). Only the count three passes to drawElementsInstanced (and the tree batch's per-mesh counts and its triangle
note for renderer.info) is 1 for the draw, put back at once. The rehearsal's draws never reach lodTick (it runs only in a round's frame, from
that frame's own count after renderer.info.reset()). false = every instance, as v1.66.
Idempotent."""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = lambda *a: os.path.join(ROOT, *a)
def edit(p, a, b, n=1, mark=None):
    s = open(p, encoding='utf-8').read()
    if b in s or (mark and mark in s): return False
    c = s.count(a); assert c == n, f'{p}: expected {n} of {a[:80]!r}, found {c}'
    open(p, 'w', encoding='utf-8').write(s.replace(a, b)); return True
IDX = P('src', 'index.html'); HO = P('src', 'js', 'gm-home.js')

edit(IDX, "const TS_ONE = true;",
     "const BOOT_WARM1 = true; /* v1.67 (Neil 21 Dec 00:10, the boot rows of the v1.65 triangle table: the start-up rehearsal's ~40 hidden 1-px draws, 7 points of each course's home fly-over, drew every instance: 4.8-5.9M triangles a boot that nobody sees): each of those draws draws one instance of each instanced group (and of each mesh in a tree batch), as WARM1_ALL's per-hole warm-up: the same hole swaps, caddie plans, updateCull passes, programs, VAOs, buffer and texture uploads. false = every instance, as v1.66 */\n"
     "const TS_ONE = true;", mark="const BOOT_WARM1 = ")

edit(HO, "try { renderer.render(scene, camera); } finally { renderer.setScissorTest(false); } } if (DIP_STILL)",
     "try { if (BOOT_WARM1) bootW1Draw(); else renderer.render(scene, camera); } finally { renderer.setScissorTest(false); } } if (DIP_STILL)")
edit(HO, "const DIP_STILL = false;",
     "function bootW1Draw() { /* BOOT_WARM1: the rehearsal's 1-px draw of the whole scene, each instanced group at one instance (a tree batch: one of each of its meshes, and its triangle note to match), put back after */\n"
     "  const W = [], T = []; scene.traverse(o => { if (!o.isInstancedMesh) return; const L = o.tbL; if (L) { if (!L.k) return; const n = L.n.slice(0, L.k); let t = 0; for (let i = 0; i < L.k; i++) { if (L.n[i] > 1) L.n[i] = 1; t += L.n[i] * L.c[i] / 3; } T.push([L, n, L.tri]); L.tri = t; } else if (o.count > 1) { W.push([o, o.count]); o.count = 1; } });\n"
     "  try { renderer.render(scene, camera); } finally { for (const [o, c] of W) o.count = c; for (const [L, n, t] of T) { L.n.set(n); L.tri = t; } } }\n"
     "const DIP_STILL = false;", mark="function bootW1Draw()")

s = open(IDX, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.67'", s, count=1)
if s2 != s: open(IDX, 'w', encoding='utf-8').write(s2)
print('v1.67 boot_warm1 applied')
