# v0.78 (patch v0_73) LIE_APEX (Neil 15 Dec: "the ball comes out very low from rough and fairway bunkers sometimes", "a higher apex
# from the rough and fairway bunker", "less force ... i wouldnt mess with spin"; "a bad swing from the rough can launch
# lower"; picked option C: launch higher, ball slower). Full and power swings from the rough, pine straw, a fairway
# bunker, deep rough and fescue launch at the fairway shot's angle for the club x k (LIE_APEX.k, per lie and club, in
# place of lieLaunch, LIE_UP and APEX_LIE's lie rows), tuned so a good strike (typical lie draw) peaks at about 80% of
# the same strike's fairway apex from the rough and pine straw (pine reads the rough row, PINE_ROUGH), 77% from a
# fairway bunker, 63% from deep rough and 60% from fescue, every club alike (3 wood .. LW; fescue from the 4 hybrid).
# The carry tables, the plan, the aim tracer and every caddie flight read the same launch (shotSpec), and the carry is
# solved for through ball speed, so the lie's distances (LIES f, the shown top of the range and the lieRoll draw) hold:
# the ball goes up higher and comes down sooner. A flush strike keeps the k launch; a worse one launches lower, by up
# to 17% (drop x ((1 - q) / span) ^ pow), in place of the lie's random +-4..14% launch wobble; launch()'s speed secant
# flies that lower launch (once more when it dropped), so the carry holds. Spin cuts as before. Tee, fairway, fringe,
# punch, pitch, chip, flop, splash and putts: unchanged. LIE_APEX = null: as v0.74.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70], s.count(a)); f.write_text(s.replace(a, b))
S = 'src/js/gm-shot.js'
W = 'src/js/gm-swing.js'
edit(S, "const APEX_UP = { a: 1.073, b: .0011 };",
 "const LIE_APEX = { lies: ['rough', 'pine', 'deep', 'fescue', 'sand'], k: { rough: { '3w': 1.354, '5w': 1.339, '4h': 1.356, '5i': 1.365, '6i': 1.359, '7i': 1.333, '8i': 1.288, '9i': 1.246, PW: 1.206, GW: 1.163, SW: 1.124, LW: 1.105 }, sand: { '3w': 1.688, '5w': 1.669, '4h': 1.693, '5i': 1.739, '6i': 1.725, '7i': 1.662, '8i': 1.590, '9i': 1.522, PW: 1.430, GW: 1.366, SW: 1.272, LW: 1.216 }, deep: { '3w': 1.503, '5w': 1.486, '4h': 1.519, '5i': 1.528, '6i': 1.524, '7i': 1.471, '8i': 1.424, '9i': 1.353, PW: 1.282, GW: 1.211, SW: 1.154, LW: 1.120 }, fescue: { '4h': 1.943, '5i': 1.982, '6i': 1.959, '7i': 1.878, '8i': 1.772, '9i': 1.683, PW: 1.560, GW: 1.448, SW: 1.322, LW: 1.258 } }, drop: .17, span: .4, pow: 1.5 }; /* v0.78 LIE_APEX (Neil 15 Dec: \"the ball comes out very low from rough and fairway bunkers sometimes\", \"a higher apex from the rough and fairway bunker\", \"i wouldnt mess with spin\", \"a bad swing from the rough can launch lower\"; option C): full and power swings from these lies launch at the fairway shot's angle for the club x k (per lie and club; pine reads rough), not the lie's own (lieLaunch, LIE_UP, APEX_LIE's lie rows). k is tuned so a good strike (typical lie draw) peaks at ~80% of the same strike's fairway apex from the rough and pine, 77% from a fairway bunker, 63% deep rough, 60% fescue. Carry tables, plan, tracer and caddie fly the same launch; carries are solved through ball speed, so the lie's distances hold. A worse strike launches lower, by drop x ((1 - q) / span) ^ pow (at most 17%), in place of the lie's random launch wobble; the strike's speed secant flies the dropped launch, so the carry holds. Spin cuts as before. null = as v0.74 */\n"
 "function lieApexOn(m = G.mode, lie = G.lie) { return !!LIE_APEX && (m === 'full' || m === 'power') && LIE_APEX.lies.includes(lie); } /* LIE_APEX: this shot's launch is the fairway's */\n"
 "function lieApexK(lie = G.lie, id = club().id) { const k = LIE_APEX.k, r = typeof k === 'number' || !k ? k : k[PINE_ROUGH && lie === 'pine' ? 'rough' : lie]; const v = typeof r === 'number' ? r : r ? r[id] : null; return typeof v === 'number' ? v : 1; } /* LIE_APEX: k as one number, per lie, or per lie and club (pine straw reads the rough's, PINE_ROUGH) */\n"
 "function lieApexDrop(q) { if (!lieApexOn()) return 1; const L = LIE_APEX; return 1 - L.drop * Math.pow(clamp((1 - q) / L.span, 0, 1), L.pow); } /* LIE_APEX: the strike's launch factor (1 on a flush strike) */\n"
 "const APEX_UP = { a: 1.073, b: .0011 };")
edit(S, "if (m !== 'putt' && m !== 'sand') { o.launch *= lieLaunch(cl.loft); o.spin *=",
 "if (m !== 'putt' && m !== 'sand') { if (!lieApexOn(m)) o.launch *= lieLaunch(cl.loft); /* LIE_APEX */ o.spin *=")
edit(S, "if (LIE_UP && LIE_UP.on && (m === 'full' || m === 'power') && (G.lie === 'rough'",
 "if (LIE_UP && LIE_UP.on && !lieApexOn(m) && (m === 'full' || m === 'power') && (G.lie === 'rough'")
edit(S, "const t = APEX_LIE[G.lie === 'fringe' ? 'fairway' :",
 "const t = APEX_LIE[lieApexOn(m) || G.lie === 'fringe' ? 'fairway' :")
edit(S, "if (t && t[cl.id]) o.launch *= t[cl.id]; } /* APEX_LIE */",
 "if (t && t[cl.id]) o.launch *= t[cl.id]; } /* APEX_LIE */ if (lieApexOn(m)) { const k = lieApexK(G.lie, cl.id); if (k !== 1) o.launch *= k; } /* LIE_APEX */")
edit(W, "  if ((LIES[G.lie].f || 1) < 1 && G.mode !== 'putt') { // off a less-than-perfect lie",
 "  const lad = LIE_APEX ? lieApexDrop(q) : 1; if (lad !== 1) launchA *= lad; /* LIE_APEX: a worse strike from a bad lie launches lower */\n"
 "  if ((LIES[G.lie].f || 1) < 1 && G.mode !== 'putt' && !(LIE_APEX && lieApexOn())) { // off a less-than-perfect lie")
edit(W, "launch: plan.launch, spin: plan.spin, tilt: plan.tilt, speed: speedA }, f0 = calmF = PHYS.fly(o, plan.gP || groundHW, 1 / 120), L0 = f0.pts[f0.pts.length - 1], c0 = Math.hypot(L0.x - startP.x, L0.z - startP.z); if (c0 > 1) speedA *= Math.pow(carry / c0, .85); }",
 "launch: plan.launch * lad, spin: plan.spin, tilt: plan.tilt, speed: speedA }, f0 = calmF = PHYS.fly(o, plan.gP || groundHW, 1 / 120), L0 = f0.pts[f0.pts.length - 1], c0 = Math.hypot(L0.x - startP.x, L0.z - startP.z); if (c0 > 1) speedA *= Math.pow(carry / c0, .85);\n"
 "    if (lad !== 1) { o.speed = speedA; const f1 = calmF = PHYS.fly(o, plan.gP || groundHW, 1 / 120), L1 = f1.pts[f1.pts.length - 1], c1 = Math.hypot(L1.x - startP.x, L1.z - startP.z); if (c1 > 1) speedA *= Math.pow(carry / c1, .85); } } /* LIE_APEX: a dropped launch's speed fitted once more, so the carry holds */")
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.82'", s, count=1)
if s2 != s: f.write_text(s2)
