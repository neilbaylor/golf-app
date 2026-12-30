#!/usr/bin/env python3
r"""v3.97 CADDIE_FAR (Neil 29 Dec 23:20: "Yes if we can but I don't want to make it worse or make perf worse"): the caddie's two rare bad aims (bug hunt, 29 Dec: 4001 set-ups on all six courses).
1. Its line hits a tree, but the tree isn't beside the ball (TREE_FIT only looked within 20 yds of a crown), so nothing moved the aim: 5 of the fairway set-ups (Fox Nine 1, Peach 7, Coniferous 3 and 14 ...).
2. A lay-up more than 55 degrees off the pin's line that gets hardly any nearer (Turtle Bay 6, 12, 18 from far off line).
Then, and only then, TREE_FIT's own search runs (its aims, punches and checks: a clear line that stays clear across the strike's spread and 3 degrees either way, never wet),
and its pick is taken only if it's predicted to finish clearly better: 25 yds for a blocked line, 40 for a sideways one; never with water or stakes within 12 yds of its finish, never one that a slightly lighter strike would leave 35 yds further back, never onto another hole's fairway (CADDIE_OWN_FWY). Every other set-up costs one look at the plan it already has.
CADDIE_FAR = null: as v3.96. Idempotent."""
import os, re
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
P = os.path.join(H, 'src/js/gm-caddie.js'); s = open(P, encoding='utf-8').read()
def rep(a, b, n=1):
    global s; assert s.count(a) == n, (s.count(a), a[:100]); s = s.replace(a, b)
if 'CADDIE_FAR' not in s:
    rep("function* treeFitG() { if (!G.ball", """const CADDIE_FAR = { deg: 55, red: 25, side: 40, pd: 60 }; /* v3.97 CADDIE_FAR (Neil 29 Dec): a line still blocked by a tree further out, or a lay-up more than deg off the pin's line: TREE_FIT's search, its pick taken only if it's predicted red / side yds better. null = as v3.96 */
function* caddieFarG() { /* -> true when it changed the plan; G.farT says what it did (tests) */
  G.farT = null; if (!CADDIE_FAR || !G.ball || !HOLE || G.modeManual || G.lie === 'tee' || G.lie === 'green' || !['full', 'power', 'punch'].includes(G.mode)) return false; const b = G.ball, pd = pinDist(); if (pd < CADDIE_FAR.pd) return false;
  yield* ptG(); const red = !!planShot().tree || !!G.caddieTree, cs = (G.dir.u * (PIN.u - b.u) + G.dir.v * (PIN.v - b.v)) / pd, side = cs < Math.cos(CADDIE_FAR.deg * Math.PI / 180); if (!red && !side) return false; /* the usual case: one look */
  const L = LIES[G.lie] || {}, rr = L.r ? L.r / L.f : 0, e = yield* caddieEndG(1 - rr / 2, 1, false); yield; const s0 = Math.hypot(PIN.u - e.u, PIN.v - e.v) + (e.lie === 'water' || e.lie === 'ob' ? 60 : TF.PEN[e.lie] ?? 10) + (e.tree || underCrown(e.u, e.v) ? 30 : 0), t = { red, side, s0: Math.round(s0) }; if (side && !red && pd - Math.hypot(PIN.u - e.u, PIN.v - e.v) > G.D * .6) return false; /* (it does get on) */
  const ok = yield* treeFitG({ s: s0 - (red ? CADDIE_FAR.red : CADDIE_FAR.side) }); G.farT = { ...t, ok, s: treeFitG.s }; return ok; }
function* treeFitG(far) { /* (far: CADDIE_FAR's look: from anywhere, and only a finish scored far.s or better) */ treeFitG.s = null; if (!G.ball""")
    rep("  const b = G.ball; if (!TREES.some(t => Math.abs(t.u - b.u) < treeExt(t) + TF.NEAR", "  const b = G.ball; if (!far && !TREES.some(t => Math.abs(t.u - b.u) < treeExt(t) + TF.NEAR")
    rep("  if (!G.caddieTree && (yield* clear())) return false; /* the usual case: the line and its spread are clear */", "  if (!far && !G.caddieTree && (yield* clear())) return false; /* the usual case: the line and its spread are clear */")
    rep("G.Feff = F0; G.autoPunch = ap0; if (!G.caddieTree && (yield* clear())) { G.mode = m0;", "G.Feff = F0; G.autoPunch = ap0; if (!far && !G.caddieTree && (yield* clear())) { G.mode = m0;")
    rep("if (e.tree || e.lie === 'water' || e.lie === 'ob') continue;\n      if (wv) { const Z", "if (e.tree || e.lie === 'water' || e.lie === 'ob') continue; if (far && e.lie === 'fairway' && !taGood(e.u, e.v, false)) continue; if (far && [6, 12].some(r => [0, 1, 2, 3, 4, 5, 6, 7].some(k => { const l = lieAt(e.u + Math.sin(k * .7854) * r, e.v + Math.cos(k * .7854) * r); return l === 'water' || l === 'ob'; }))) continue; /* (never another hole's fairway; never a hazard within 12 yds of the finish) */ if (far) { let bad = false; for (const cf of [1, 1 - rr, 1 - rr - .04]) { const x = yield* caddieEndG(cf, 1, false); yield; if (x.tree || x.lie === 'water' || x.lie === 'ob' || Math.hypot(PIN.u - x.u, PIN.v - x.v) > Math.hypot(PIN.u - e.u, PIN.v - e.v) + 35) { bad = true; break; } } if (bad) continue; } /* (nor one that a little less or more would leave far back: a slope it runs back down) */\n      if (wv) { const Z")
    rep("  if (held.length) { const w = held.reduce((x, y) => y.s < x.s ? y : x); put(", "  if (held.length) treeFitG.s = Math.min(...held.map(x => x.s));\n  if (held.length && (!far || treeFitG.s <= far.s)) { const w = held.reduce((x, y) => y.s < x.s ? y : x); put(")
    rep("if (CADDIE_OWN_FWY && (yield* ownFwyG())) placeBall();", "if (CADDIE_OWN_FWY && (yield* ownFwyG())) placeBall(); if (CADDIE_FAR && (yield* caddieFarG())) placeBall(); /* CADDIE_FAR */")
    open(P, 'w', encoding='utf-8').write(s)
P = os.path.join(H, 'src/index.html'); s = open(P, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 3.97: open(P, 'w', encoding='utf-8').write(s.replace(m.group(0), "BUILD = 'v3.97'"))
