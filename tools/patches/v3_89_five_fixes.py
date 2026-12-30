#!/usr/bin/env python3
r"""v3.89 (Neil 29 Dec 20:16, "Yes" to five fixes out of the bug hunt; 20:17 "Make sure they're real and be careful"). Idempotent.
1. SHOT_CUT: Quit (or the tutorial's Skip / Again) in the moment between the ball stopping and its card: finishShot's timer ran on
   and put the old shot's card and stroke into the next round. The timer is now dropped with the round.
2. SW_ONE: the swing belongs to the finger that started it. A second finger on the dial restarted, moved or ended it (a stray shot).
   If that finger's touch was lost (no capture any more) the next one starts a swing, as before.
3. The prebuilt drop line (DROP_PREP) had no "where it was played from", so DROP_LINE_CAP never applied: up to 140 yds too long.
4. G.parPend (the holed hole's score, PAR_AT_CARD) stayed after a Quit on the hole card: the next round, and the tour's board,
   counted it. Cleared with the round, at a hole's start and on Play again.
5. TOUR_RESUME: a tour hole is kept as its card comes up, not at Next hole, so Quit or a reload on the card doesn't lose it (or give
   it another go). On the day's last hole the day is finished. REC.fill: the course-record log gets that hole too, only when it
   holds exactly the holes before it."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def sub(p, a, b, done):
    s = rd(p)
    if done in s: return
    assert s.count(a) == 1, (p, s.count(a), a[:90]); assert done in b, done; wr(p, s.replace(a, b))
# 1
sub('js/gm-shot.js', "S.phase = 'done'; setTimeout(finishShot, 650 +", "S.phase = 'done'; G.finTO = setTimeout(() => { G.finTO = 0; finishShot(); }, 650 +", "G.finTO = setTimeout(")
sub('js/gm-shot.js', "function finishShot() {\n", "function shotCut() { if (!G.finTO) return; clearTimeout(G.finTO); G.finTO = 0; try { cardPreEnd(); if (PIN_CAM) PC.off(); } catch (e) { console.error(e); } } /* SHOT_CUT (v3.89): the round is left between the ball stopping and its card: no card */\nfunction finishShot() {\n", "function shotCut()")
sub('js/gm-home.js', "    step(() => { clearTimeout(G.resTO); if (G.drop) DROP.close(); FLY.stop(); FLY.reset(); });", "    step(() => { shotCut(); G.parPend = null; }); /* SHOT_CUT; the holed hole's score goes with the round */\n    step(() => { clearTimeout(G.resTO); if (G.drop) DROP.close(); FLY.stop(); FLY.reset(); });", "step(() => { shotCut();")
sub('js/gm-loop.js', "    clearTimeout(G.resTO); $('#result').hidden = true; app.classList.remove('resulting'); if (CARD_TAP_FIX) { G.tutCard = null;", "    shotCut(); /* SHOT_CUT: Again */ clearTimeout(G.resTO); $('#result').hidden = true; app.classList.remove('resulting'); if (CARD_TAP_FIX) { G.tutCard = null;", "/* SHOT_CUT: Again */")
sub('js/gm-loop.js', "  G.stroke = 1; G.log = []; G.gimmeAdd = 0; HOLESYS.go(c, f, [], () => { FLY.reset(); playHole(); }, { pill: true }); }", "  shotCut(); /* SHOT_CUT: Skip */ G.stroke = 1; G.log = []; G.gimmeAdd = 0; HOLESYS.go(c, f, [], () => { FLY.reset(); playHole(); }, { pill: true }); }", "/* SHOT_CUT: Skip */")
# 1 + 4: a hole starts
sub('js/gm-loop.js', "function playHole() { tpaHole();\n", "function playHole() { tpaHole(); if (!window.__mpIn) shotCut(); /* SHOT_CUT (a room keeps its own order) */ G.parPend = null;\n", "/* SHOT_CUT (a room keeps its own order) */")
sub('js/gm-shot.js', "if (PAR_AT_CARD && (a === 'retry' || a === 'newround') && G.parPend)", "if (PAR_AT_CARD && (a === 'retry' || a === 'newround' || a === 'restart') && G.parPend)", "a === 'newround' || a === 'restart') && G.parPend")
# 2
sub('js/gm-swing.js', "__SP.$77ebc744 = () => { dial.addEventListener('pointerdown', e => {\n", "const swOther = e => (SW.phase === 'back' || SW.phase === 'down') && e.pointerId !== SW.id; /* SW_ONE (v3.89): a finger that isn't the swing's */\n__SP.$77ebc744 = () => { dial.addEventListener('pointerdown', e => {\n  if (swOther(e) && dial.hasPointerCapture(SW.id)) { e.preventDefault(); return; } /* SW_ONE (the swing's finger still down) */\n", "const swOther =")
sub('js/gm-swing.js', "  if (SW.phase !== 'back' && SW.phase !== 'down') return;\n  const ev = e.getCoalescedEvents", "  if (SW.phase !== 'back' && SW.phase !== 'down') return; if (swOther(e)) return; /* SW_ONE */\n  const ev = e.getCoalescedEvents", "if (swOther(e)) return; /* SW_ONE */\n  const ev")
sub('js/gm-swing.js', "function endSwing(e) {\n", "function endSwing(e) { if (swOther(e)) return; /* SW_ONE */\n", "function endSwing(e) { if (swOther(e))")
sub('js/gm-swing.js', "dial.addEventListener('pointercancel', () => cancelSwing());", "dial.addEventListener('pointercancel', e => { if (!swOther(e)) cancelSwing(); }); /* SW_ONE */", "if (!swOther(e)) cancelSwing()")
# 3
sub('js/gm-shot.js', "f: { u: (PIN.u - X.u) / L, v: (PIN.v - X.v) / L }, prev: null }; P0 = pre =", "f: { u: (PIN.u - X.u) / L, v: (PIN.v - X.v) / L }, prev: G.prev ? { ...G.prev } : null /* (v3.89: as open()'s: DROP_LINE_CAP needs it) */ }; P0 = pre =", "(v3.89: as open()'s")
sub('js/gm-shot.js', "const dMax = DROP_LINE_CAP && st.prev && st.prev.u != null ?", "const dMax = DROP_LINE_CAP && st.prev && st.prev.u != null && c.length /* (v3.89: no spot in the patch: the whole line, so there's always somewhere to drop) */ ?", "st.prev.u != null && c.length")
# 5
sub('js/gm-home.js', "  function hole(n, s) { if (!st ||", "  function fill(H) { const k = H.length - 1, L = H[k]; if (st && st.id && st.c === CID && k >= 0 && st.h.length === k && H.every((h, i) => i === k || (st.h[i][0] === h.n && st.h[i][1] === h.strokes))) hole(L.n, L.strokes); } /* (v3.89, the tour's Continue) the last of these holes, if the log holds exactly the ones before it */\n  function hole(n, s) { if (!st ||", "  function fill(H)")
sub('js/gm-home.js', "close, tee, hole, fly, cardHtml,", "close, tee, hole, fill, fly, cardHtml,", "tee, hole, fill, fly")
S = 'js/season.js'
sub(S, "const svOk = day => !!(TOUR_RESUME && S && S.sv && S.f && S.f.ev === S.ev && S.sv.season === S.season && S.sv.ev === S.ev && S.sv.day === day && Array.isArray(S.sv.holes) && S.sv.holes.length > 0 && S.sv.holes.length < S.f.n && S.sv.i > 1);",
"""const svHas = day => !!(TOUR_RESUME && S && S.sv && S.f && S.f.ev === S.ev && S.sv.season === S.season && S.sv.ev === S.ev && S.sv.day === day && Array.isArray(S.sv.holes) && S.sv.holes.length > 0 && S.sv.i > 1), svOk = day => svHas(day) && S.sv.holes.length < S.f.n;
const svLive = () => !!(S && S.live && !S.live.done && !S.live.po && svHas(S.live.day) && S.sv.at >= S.live.at), svFull = () => svLive() && S.sv.holes.length >= S.f.n; /* SV_CARD (v3.89): kept in this very round; svFull: its last hole is in */
function svKeep(n, holes) { S.sv = { season: S.season, ev: S.live.ev, day: S.live.day, i: n, hn: (HOLES[n - 1] && HOLES[n - 1].n) || n, holes, at: Date.now() }; save(); }
function svCard() { /* SV_CARD: the hole's card is up: the hole is kept now (Quit or a reload on the card lost it, or gave it another go) */ if (!TOUR_RESUME || !liveOk() || S.live.po || !$('#result').classList.contains('final')) return;
  const n = HOLE_N, L = S.live, H = (ROUND.holes || []).concat([holeStats(G.log)]); setTimeout(() => { try { if (S && S.live === L && liveOk() && HOLE_N === n && (ROUND.holes || []).length === H.length - 1 && H.length <= S.f.n) svKeep(n + 1, H); } catch (e) { console.error(e); } }, 250); } /* (a moment later: not in the card's own frame) */
function svBack() { /* SV_CARD: a reload on a hole's card brought that hole back: on to the next one; the day's last: the day is done, back to the tour */ if (!svLive() || !liveOk() || S.sv.holes.length <= (ROUND.holes || []).length) return;
  if (svFull()) { QUIT.home(); return; } const v = S.sv; HOLESYS.go(ev(S.live.ev).cid, v.i, v.holes.slice(), () => { REC.fill(v.holes); playHole(); }, { pill: true }); }""", "const svHas = day")
sub(S, "const tq = Date.now(), begin = () => { try { pillBack(); BOOT.on = false; setHome(false); playHole();", "const tq = Date.now(), begin = () => { try { pillBack(); BOOT.on = false; setHome(false); REC.fill(v.holes); /* SV_CARD */ playHole();", "REC.fill(v.holes); /* SV_CARD */")
sub(S, "function finishDay() { /* the round card of a season round: its score is the day's, and one button: Continue */\n  const L = S.live, H = ROUND.holes || [], n = S.f.n;", "function finishDay(H = ROUND.holes || []) { /* the round card of a season round: its score is the day's, and one button: Continue */\n  const L = S.live, n = S.f.n;", "function finishDay(H = ")
sub(S, "function endLive(done) { const L = S.live; if (!L) return; if (L.po) poOne(false);", "function endLive(done) { const L = S.live; if (!L) return; if (!done && svFull() && finishDay(S.sv.holes)) done = true; /* SV_CARD: left on the last hole's card: the day counts */ if (L.po) poOne(false);", "if (!done && svFull() && finishDay")
sub(S, "{ S.sv = { season: S.season, ev: S.live.ev, day: S.live.day, i: n, hn: (HOLES[n - 1] && HOLES[n - 1].n) || n, holes, at: Date.now() }; save(); } } catch (e) { console.error(e); } /* TOUR_RESUME (v2.64)", "svKeep(n, holes); } catch (e) { console.error(e); } /* TOUR_RESUME (v2.64)", "svKeep(n, holes); } catch")
sub(S, "  const og = HOLELOAD.go; HOLELOAD.go = function (n, holes) {", "  const ofs = window.finishShot; if (typeof ofs === 'function') window.finishShot = function () { const r = ofs.apply(this, arguments); try { svCard(); } catch (e) { console.error(e); } return r; }; /* SV_CARD */\n  const og = HOLELOAD.go; HOLELOAD.go = function (n, holes) {", "const ofs = window.finishShot")
sub(S, "{ clearInterval(iv); S.live.started = true; save(); try { hudPar(); } catch (e) {} } else if (Date.now() - t0 > 90000", "{ clearInterval(iv); S.live.started = true; save(); try { hudPar(); } catch (e) {} try { svBack(); } catch (e) { console.error(e); } /* SV_CARD */ } else if (Date.now() - t0 > 90000", "try { svBack(); }")
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.89: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.89'", h, count=1))
