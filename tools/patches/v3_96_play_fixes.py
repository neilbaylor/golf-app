#!/usr/bin/env python3
r"""v3.96 (Neil 29 Dec 23:20: yes to the normal-play list; "be very careful when fixing"). Each reproduced on v3.95 first.
1. CARD_HOLD: a quick second tap on Finish Round landed on the round card's Play again on a small phone. The round card's buttons take a tap only once it has been up 450 ms.
2. DROP_ROOM: where the water or stakes bend round the spot the ball went in, 'two club lengths and no nearer the hole' could be almost nothing (some under a square yard, the pink patch then too small to draw). The patch grows, still no nearer the hole, until there are 5 square yards to pick from. A drop with room is exactly as before.
3. OBC_WEAK: GRAIN_IN's shader wrappers kept every hole's sign, cloud and flag pictures for good (a plain Map): held weakly now.
4. LIE_NEAR (Neil: "don't show that line on pitches but could still mention the bad lie"): 'Won't go far from here' and 'Just get it back in play' only when the green is out of reach; a pitch, or a shot at the green, just hears about the lie. Idempotent."""
import os, re
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def edit(f, tag, reps):
    P = os.path.join(H, f); s = open(P, encoding='utf-8').read()
    if tag in s: return
    for a, b, n in reps:
        assert s.count(a) == n, (f, s.count(a), a[:100]); s = s.replace(a, b)
    open(P, 'w', encoding='utf-8').write(s)
edit('src/js/gm-shot.js', 'DROP_ROOM', [
    ("const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a; if (CARD_SPLIT)", "const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a; if (performance.now() - (G.rcAt || -1e9) < 450 && $('#result').classList.contains('round')) return; /* CARD_HOLD: the second half of a double tap on Finish Round */ if (CARD_SPLIT)", 1),
    ("TPH.r = 0; } catch (e) {} showRoundCard(); return; }", "TPH.r = 0; } catch (e) {} G.rcAt = performance.now(); /* CARD_HOLD */ showRoundCard(); return; }", 1),
    ("    // the two-club-length patch: fine grid cells that are dry and no nearer the hole\n    const c = [], z = [], s = .08, N = Math.ceil(CL / s),",
     "    let R = CL; for (const r of [CL, 5.5, 7.5, 10, 13]) { let n = 0; for (let a = -r; a <= r; a += .4) for (let b = -r; b <= r; b += .4) if (a * a + b * b <= r * r && legal(X.u + a, X.v + b)) n++; if (n) R = r; if (n >= 32) break; yield; } st.R = R; /* DROP_ROOM: hemmed in by the hazard: a wider patch, till it has 5 square yards */\n    // the two-club-length patch: fine grid cells that are dry and no nearer the hole\n    const c = [], z = [], s = .08 * R / CL, N = Math.ceil(CL / .08),", 1),
    ("Math.hypot(a, b) <= CL && legal(", "Math.hypot(a, b) <= R && legal(", 1),
    ("const cu = st.X.u - st.f.u * CL * .55, cv = st.X.v - st.f.v * CL * .55;", "const cu = st.X.u - st.f.u * (st.R || CL) * .55, cv = st.X.v - st.f.v * (st.R || CL) * .55;", 1),
    ("$('#dropUI .dg').innerHTML = st.d1 != null", "$('#dLblZ').textContent = (st.R || CL) > CL ? 'Drop area' : '2 club lengths'; $('#dropUI .dg').innerHTML = st.d1 != null", 1),
    ("if (!c.some(q => q.k === 'l' && q.d > CL))", "if (!c.some(q => q.k === 'l' && q.d > R))", 1),
])
edit('src/js/gm-flags.js', 'OBC_WEAK', [("base = P.onBeforeCompile, W = new Map(),", "base = P.onBeforeCompile, W = new WeakMap() /* OBC_WEAK: a dropped hole's materials can go */,", 1)])
edit('src/js/gm-caddie.js', 'LIE_NEAR', [
    ("  wShort: [['Water short.", "  deepN: [['It\\'s sitting down in there.', 'Buried in there.'], ['It\\'s really stuck in there.']], fescueN: [['Deep in the hay.'], ['I can hardly see it!']], /* LIE_NEAR: a pitch, or the green in reach: the lie alone */\n  wShort: [['Water short.", 1),
    ("  if (G.lie === 'deep') return say2('deep'); if (G.lie === 'fescue') return say2('fescue'); if (G.mode", "  if (G.lie === 'deep' || G.lie === 'fescue') { const t = targetUV(), far = ['full', 'power', 'punch'].includes(G.mode) && Math.hypot(t.u - PIN.u, t.v - PIN.v) >= 15; return say2(G.lie + (far ? '' : 'N')); } /* LIE_NEAR */ if (G.mode", 1),
])
P = os.path.join(H, 'src/index.html'); s = open(P, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 3.96: open(P, 'w', encoding='utf-8').write(s.replace(m.group(0), "BUILD = 'v3.96'"))
