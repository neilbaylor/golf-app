"""v941 TEE_CHUTE (Neil 13 Dec 10:19, Osler 4, a righty who draws it: "I hit it right in to a tree off the tee ... Bad initial aim. Too
risky"): the caddie's driver line there starts 10 deg right of the pin for the draw and passes the tree 24 yds off the tee on the right:
a start line just 2 deg right (1 deg for a ball that doesn't draw) clips it, so an ordinary push or block is in the tree.
TREE_MARGIN (built for this hole on 24 Nov) stays off: it gives up whenever the default's own finish isn't safe, which is the case here.
TEE_CHUTE: once the tee shot is set up (a club or shot type you pick is never changed), the caddie flies the perfect strike in the
shown wind started 3 deg left and right of its line, with its curve and with none (a block / a pull that doesn't turn); if one side
clips a crown in the first 70 yds (a tree by the tee or along the chute) and the other doesn't, it turns the aim away from it in
0.5 deg steps (at most 8) and takes the first line where that side is clear, as long as the perfect strike still finishes no worse
than before (or in the rough) with a white tracer. Narrow both sides: nothing a turn fixes, left as it is.
And TEE_FINISH's check (taCheckG) counts such a blocked side like a crown clipped by the launch scatter, so off the tee the caddie
looks for another line or a shorter club with room and takes it only if its whole check is clear. TEE_CHUTE = null: as v940.
Run from the repo root: python3 tools/patches/v941_tee_chute.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, pairs):
    f = R / p; s = f.read_text()
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (p, a[:90], s.count(a)); s = s.replace(a, b)
    f.write_text(s)
CODE = r"""
const TEE_CHUTE = { deg: 3, near: 70, step: .5, max: 8 }; /* v941 (Neil 13 Dec, Osler 4 with a righty who draws it: a 2 deg push off the tee was in the tree 24 yds out): room for an ordinary push or pull off the tee (see tools/patches/v941_tee_chute.py); null = as v940 */
function* chuteHitG(wv, dy, tk) { /* TEE_CHUTE: the perfect strike in wind wv started dy rad off its line, with tk of its curve: does it clip a crown in the first near yds? */
  const pl = planShot(); perfectFlight(pl, wv); yield; const spin = shotSpec(club(), G.mode, G.height, 1, G.D, G.Feff).spin * (pl.spinMul || 1), ws = pl.pfWs ?? 1, fl = PHYS.fly({ p: pl.p, yaw: pl.yaw + pl.yawc + dy, launch: pl.launchL, spin, tilt: pl.tiltL * tk, speed: pl.pfSp * (pl.speedMul || 1), ...(wv ? { wind: { x: wv.x * ws, z: wv.z * ws } } : {}) }, groundHW); yield;
  const b = G.ball, nr = TEE_CHUTE.near, pts = fl.pts.filter(q => Math.hypot(q.x - b.u, -q.z - b.v) <= nr + 2); liftPts(pts); return pts.length > 1 && !!(yield* fthG(pts)); }
function* teeChuteG() { /* TEE_CHUTE: -> true when it turned the caddie's tee aim */
  const R = TEE_CHUTE; G.chT = null; if (!R || G.lie !== 'tee' || !G.ball || G.modeManual || G.mode !== 'full' || !HOLE || (HUNT2_WIND_RIGHT && G.h2w)) return false;
  const wv = caddieWv(), rad = R.deg * Math.PI / 180, p3 = HOLE.par === 3;
  const sides = function* () { let l = false, r = false; for (const tk of [1, 0]) { if (!r && (yield* chuteHitG(wv, rad, tk))) r = true; if (!l && (yield* chuteHitG(wv, -rad, tk))) l = true; } return { l, r }; }; /* (r: a start line further along +yaw) */
  const s0 = yield* sides(); if (s0.l === s0.r) return false; /* (both clear: nothing to do; both blocked: a turn can't fix it) */
  const base = r => r.chute ? (r.s === 1.5 ? 0 : r.s - 2) : r.s, r0 = yield* taCheckG(wv, p3, false), lim = Math.max(base(r0), 3); const d0 = G.dir, /* (the finish compared without the chute's own penalty; it may go as far as the rough's edge, sand or fescue: never trees or water) */ a0 = Math.atan2(d0.u, d0.v), y0 = planShot().yaw; let ys = 1;
  { G.dir = { u: Math.sin(a0 + .01), v: Math.cos(a0 + .01) }; yield* psG(); ys = Math.sign(planShot().yaw - y0) || 1; G.dir = d0; yield* psG(); } /* (which way the aim turns the launch) */
  const sg = (s0.r ? -1 : 1) * ys; /* away from the blocked side */
  for (let k = 1; k * R.step <= R.max; k++) { const a = a0 + sg * k * R.step * Math.PI / 180; G.dir = { u: Math.sin(a), v: Math.cos(a) }; yield* psG(); const r = yield* taCheckG(wv, p3, false); if (r.red || base(r) > lim) break; /* (the finish got worse than allowed, or the line red: no further) */
    const s = yield* sides(); if (s0.r ? !s.r && !s.l : !s.l && !s.r) { G.chT = { deg: +(sg * k * R.step).toFixed(1), s0: r0.s, s: r.s }; G.caddieTree = false; return true; } }
  G.dir = d0; yield* psG(); return false; }
"""
edit('src/js/gm-caddie.js', [
("function* treeMarginG() { /* TREE_MARGIN: -> true when it turned the caddie's tee aim */", CODE.strip() + "\nfunction* treeMarginG() { /* TREE_MARGIN: -> true when it turned the caddie's tee aim */"),
("  if (TREE_MARGIN && G.lie === 'tee' && (yield* treeMarginG())) { placeBall(); updateHUD(); tracerDirty = true; }",
 "  if (TREE_MARGIN && G.lie === 'tee' && (yield* treeMarginG())) { placeBall(); updateHUD(); tracerDirty = true; }\n  if (TEE_CHUTE && G.lie === 'tee' && (yield* teeChuteG())) { placeBall(); updateHUD(); tracerDirty = true; } /* TEE_CHUTE (v941): room for an ordinary push or pull past the trees by the tee */"),
])
edit('src/js/gm-caddie.js', [
("  if (hit) s = s ? s + 2 : 1.5; return { s, E, red, hit }; }",
 "  if (hit) s = s ? s + 2 : 1.5;\n  if (TEE_CHUTE && G.lie === 'tee' && G.mode === 'full' && !hit && s < 3) { let ch = false; try { const rad = TEE_CHUTE.deg * Math.PI / 180; for (const tk of [1, 0]) { for (const dy of [rad, -rad]) if (yield* chuteHitG(wv, dy, tk)) { ch = true; break; } if (ch) break; } } catch (e) {} if (ch) { s = s ? s + 2 : 1.5; hit = true; } return { s, E, red, hit, chute: ch }; } /* TEE_CHUTE (v941): a push or pull of 3 deg (curving or not) into a crown in the first 70 yds counts like a crown clipped by the launch scatter, so TEE_FINISH looks for a line or club with room (and takes one only if it's clear) */\n  return { s, E, red, hit }; }"),
])
f = R / 'src' / 'index.html'; s = f.read_text(); B = re.search(r"BUILD = 'v(\d+)'", s).group(1)
if int(B) < 941: s = s.replace(f"BUILD = 'v{B}'", "BUILD = 'v941'"); f.write_text(s)
print('v941: TEE_CHUTE; BUILD v941')
