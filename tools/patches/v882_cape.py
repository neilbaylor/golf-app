# v882 (Neil 12 Dec 00:18-00:23, option C of the practice-hole mock-ups, "Cape pond"): the tutorial hole's fairway bends out right round a pond on
# the inside of the dogleg and comes back to the green; the pond (with its fountain) moves there from in front of the green (no bridge now: nothing
# crosses it); a long bunker behind the green, one each side, and a fairway bunker on the outside of the bend; a more shaped green. The rough shot
# (TUT_SPOTS 2) moves to the right rough, ~120 yds, so no tutorial shot carries water. TUT_SCENE.cape: null = the hole as v881.
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
def sub(p, old, new, n=1):
    f = R / p; s = f.read_text(); c = s.count(old)
    assert c == n, (p, old[:90], c); f.write_text(s.replace(old, new))
sub('js/gm-flags.js', "TUT_SCENE = { push: 26, hill: 30, dogleg: 32, geeseAt: 28, green: .2,",
    "TUT_SCENE = { push: 26, hill: 30, dogleg: 32, geeseAt: 28, green: .2, cape: { bulge: 40, from: 200, peak: 285, to: 365, pc: [-30, 304], pr: [24, 34], green: .27, path: .6, bunkers: [[-9, 412, 15, 3.6, .1, 1], [-29, 384, 4, 7.5, -.2, 2], [11.5, 392, 3.8, 6.5, .3, 3], [54, 260, 9, 5, .4, 4]] }, /* cape (v882, Neil 12 Dec, option C): the fairway bulges right round a pond on the dogleg's inside (bulge yds at peak, from from to to, old-frame v); the pond's centre and radii; the green's shaping; bunkers [u, v, rx, ry, rot, seed] (old frame). null = as v881 */")
H = 'js/gm-holes.js'
sub(H, "PC = [-6, 332], PR = [24, 11.5], VC = 312;",
    "CP = S.cape || null, PC = CP ? CP.pc : [-6, 332], PR = CP ? CP.pr : [24, 11.5], VC = CP ? 1e9 : 312, bul = w => { if (!CP) return 0; return w < CP.peak ? CP.bulge * sm((w - CP.from) / (CP.peak - CP.from)) : CP.bulge * (1 - sm((w - CP.peak) / (CP.to - CP.peak))); }; /* (cape: the pond on the dogleg's inside, the fairway's bulge round it) */")
sub(H, "const FWL = h.FWL.filter(p => !S.pond || p[1] <= VC), FWR = h.FWR.filter(p => !S.pond || p[1] <= VC);",
    "const FWL = h.FWL.filter(p => !S.pond || p[1] <= VC).map(p => [p[0] + bul(p[1]), p[1]]), FWR = h.FWR.filter(p => !S.pond || p[1] <= VC).map(p => [p[0] + bul(p[1]), p[1]]);")
sub(H, "h.CL = [[0, 0], ...[0, 120, 225, 280, 330, 385].map(v => sh([clo(v), v]))];",
    "h.CL = [[0, 0], ...(CP ? [0, 120, 200, 240, 270, 300, 330, 360, 385] : [0, 120, 225, 280, 330, 385]).map(v => sh([clo(v) + bul(v), v]))];")
sub(H, "if (S.pond && S.bridge) h.BRIDGE", "if (S.pond && S.bridge && !CP) h.BRIDGE")
sub(H, "if (S.pond && S.fountain) { const q = tutSceneXY(-10, PC[1]);", "if (S.pond && S.fountain) { const q = tutSceneXY(CP ? PC[0] : -10, PC[1]);")
sub(H, "h.bunkers = h.bunkers.map(b => ({ ...b, poly: shP(b.poly) }));",
    "h.bunkers = h.bunkers.map(b => ({ ...b, poly: shP(b.poly) })); if (CP && CP.path) h.paths = h.paths.map(P => P.map(p => [p[0] + bul(p[1]) * CP.path, p[1]])); /* (cape: the cart path keeps clear of the bulge) */ if (CP) for (const q of CP.bunkers) { const o = []; for (let i = 0; i < 28; i++) { const a = i / 28 * 2 * Math.PI, r = 1 + .08 * Math.sin(3 * a + q[5]) + .05 * Math.sin(5 * a + q[5] * 1.7), x = q[2] * r * Math.cos(a), y = q[3] * r * Math.sin(a); o.push([Math.round((q[0] + x * Math.cos(q[4]) - y * Math.sin(q[4])) * 10) / 10, Math.round((q[1] + x * Math.sin(q[4]) + y * Math.cos(q[4])) * 10) / 10]); } h.bunkers.push({ deep: false, poly: shP(o) }); } /* (cape: the new bunkers) */")
sub(H, "  h.BUSHES = B;\n",
    "  h.BUSHES = B;\n"
    "  if (CP) { const inv = (u, v) => { const w = v - D; return [u - tutSceneXY(0, w)[0], w]; }, inPond = (uo, w, m) => Math.hypot((uo - PC[0]) / (PR[0] + m), (w - PC[1]) / (PR[1] + m)) < 1, nearFw = (uo, w, m) => w > 175 && w < 372 && Math.abs(uo - clo(w) - bul(w)) < 18 + m;\n"
    "    h.TREES = h.TREES.filter(t => { const [uo, w] = inv(t.u, t.v); return !inPond(uo, w, 5 + t.r) && !nearFw(uo, w, 12 + t.r); }); h.BUSHES = h.BUSHES.filter(b => { const [uo, w] = inv(b.u, b.v); return !nearFw(uo, w, 3); });\n"
    "    if (h.FESCUE) h.FESCUE = h.FESCUE.filter(P => !P.some(p => { const [uo, w] = inv(p[0], p[1]); return inPond(uo, w, 6) || nearFw(uo, w, 8); })); } /* (cape: nothing in the pond or on the new fairway) */\n")
sub(H, "let k = z(uo, w) - pad(uo, w) + hill(u, v) - dish(uo, w);",
    "let k = z(uo - bul(w), w) - pad(uo, w) + hill(u, v) - dish(uo, w); if (CP) for (const q of CP.bunkers) k -= .5 * (1 - sm((Math.hypot((uo - q[0]) / (q[2] + 1), (w - q[1]) / (q[3] + 1)) - .6) / .6)); /* (cape: the corridor's shape follows the bulge; the new bunkers' dishes) */")
# the green's shaping: cape.green in place of TUT_SCENE.green
sub(H, "gR = a => 1 + (S.green || 0) * Math.cos(2 * (a - 2.3)) + (S.green ? .05 : 0) * Math.sin(3 * a + 1);",
    "gG = S.cape && S.cape.green != null ? S.cape.green : S.green, gR = a => 1 + (gG || 0) * Math.cos(2 * (a - 2.3)) + (gG ? .05 : 0) * Math.sin(3 * a + 1) + (S.cape ? .06 * Math.cos(3 * a - .4) : 0);")
sub(H, "if (S.green) { const poly = [];", "if (gG) { const poly = [];")
sub(H, "if (S.green) { const [e, a] = gLoc(uo, w);", "if (gG) { const [e, a] = gLoc(uo, w);")
sub('js/tut.js', "TUT_ROUGH_123 ? [-22.2, 262.7, 'rough']", "TUT_ROUGH_123 ? (TUT_SCENE && TUT_SCENE.cape ? [60, 282, 'rough'] : [-22.2, 262.7, 'rough'])")
f = R / 'index.html'; s = f.read_text(); assert "BUILD = 'v881'" in s; f.write_text(s.replace("BUILD = 'v881'", "BUILD = 'v882'"))
print('cape in')
