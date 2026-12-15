# v0.69 H1_AIM (Neil 15 Dec, Hunt 1: "the caddie still aims you too far right on the first tee shot" / "just like a bit
# more left than now, should make you safe and also not in the trees on the left"): on Hunt 1's opening tee shot
# (a full swing the caddie set up; a club or shot you pick is never changed) the caddie's aim, as every other check
# leaves it (TEE_FINISH, TEE_TURN, TEE_CHUTE, HAZ_AIM), is turned H1_AIM.deg degrees further left, which centres an
# ordinary player's misses between the bluff on the right and the trees on the left. Kept only if a perfect strike
# in the shot's wind still finishes clear of the trees, the bluff and the water (else the aim stays as before); the
# calm-air tracer may clip the big tree left of the landing in a wind toward the lake (the wind brings the real
# flight back). Hunt 1's tee only: no other hole or shot changes. Deterministic. H1_AIM = null: as v0.67.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70], s.count(a)); f.write_text(s.replace(a, b))
C = 'src/js/gm-caddie.js'
edit(C, "const HUNT_TEE_PLAN = true;",
 "const H1_AIM = { deg: 1 }; /* v0.69 (Neil 15 Dec, Hunt 1: picked 1 deg after seeing 2 and 3: \"ok just move aim 1 degree left of now\"; \"just like a bit more left than now, should make you safe and also not in the trees on the left\"; \"show me 2 and 3\"): Hunt 1's opening tee shot aimed deg further left (2; 3 the alternative) than the caddie's own plan (kept if a perfect strike in the wind still finishes clear). null = as v0.67 */\n"
 "const HUNT_TEE_PLAN = true;")
edit(C, "  if (HAZ_AIM && G.lie === 'tee' && (yield* hazAimG())) { placeBall(); updateHUD(); tracerDirty = true; }",
 "  if (HAZ_AIM && G.lie === 'tee' && (yield* hazAimG())) { placeBall(); updateHUD(); tracerDirty = true; }\n"
 "  if (H1_AIM && G.lie === 'tee' && (yield* hunt1AimG())) { placeBall(); updateHUD(); tracerDirty = true; } /* H1_AIM (v0.69): Hunt 1's tee, a little further left */")
edit(C, "function* caddieFitG(atPin) {",
 "function* hunt1AimG() { /* H1_AIM: -> true when it turned Hunt 1's tee aim; G.h1a says what it did (tests) */\n"
 "  G.h1a = null; if (!H1_AIM || !H1_AIM.deg || CID !== 'hunt' || !HOLE || HOLE.n !== 1 || G.lie !== 'tee' || !G.ball || G.modeManual || G.mode !== 'full' || Math.hypot(G.ball.u, G.ball.v) > 15) return false;\n"
 "  const wv = caddieWv(), d0 = G.dir, a = Math.atan2(d0.u, d0.v) - H1_AIM.deg * Math.PI / 180; G.dir = { u: Math.sin(a), v: Math.cos(a) }; yield* psG();\n"
 "  const E = F3.slice ? yield* windEndG(wv) : windEnd(wv); if (!E || E.tree || E.wet || E.u == null) { G.dir = d0; yield* psG(); G.h1a = { kept: true }; return false; } /* (a perfect strike in the wind must still finish clear) */\n"
 "  G.h1a = { deg: -H1_AIM.deg, fin: { u: +E.u.toFixed(1), v: +E.v.toFixed(1) } }; G.caddieTree = false; return true; }\n"
 "function* caddieFitG(atPin) {")
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.69'", s, count=1)
if s2 != s: f.write_text(s2)
