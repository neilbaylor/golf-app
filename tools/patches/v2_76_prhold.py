#!/usr/bin/env python3
"""PR_HOLD (Neil 25 Dec, "4": the picture may sharpen later; the levels, the floor and the graphics stand). ON; ?noprhold = exactly as v2.75.
His Adreno tablet's ?prof reports: 15 step-ups of the render scale in 7 visits, 9 of them back down within 20 s, each after a burst of late frames (a step down needs a quarter of the last 90 frames late).
The waits there were (SCALE_BACKOFF's doubling wait, SCALE_CEIL's two failures a course) start again on every new round, course and visit.
1. A step up that fails (comes back down within SCALE_BACKOFF.fail) puts that level on hold on this device: 3 min, doubling with each failure there (6, 12, 24, 30 min at most), kept across rounds, courses and
   visits (localStorage 'tp_prh'), forgotten once the level has been held 60 s of play or 12 h after its last failure. A step up that holds is never touched: same decisions as before.
2. The level saved for the next visit ('tp_pr') was written at every change in play, so a visit that ended (or was switched away from) just after a drop started the next one low, and the home screen
   never steps up past it (HOME_PR_PLAY). Now it is the level the device held in play: a step up once it has held 20 s; a step down once the device has stayed below for 60 s of play, or at once when
   a quarter of the frames were late even without our own work (a hole build) in them, or the step was measured to help from 20%+ late frames (SCALE_KEPT's test).
3. A step down decided in the 3 s before the page is hidden (app switch) is taken back on return; the frames kept from before are dropped and the first 1.5 s back, and after arriving on the home screen, aren't counted.
?prof: a 'render scale holds (PR_HOLD)' line under 'render scale changes'. Harness: tools/perf/prhold_sim.js."""
import os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:110]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
L, H, P = ('src/js/gm-%s.js' % x for x in ('loop', 'home', 'prof'))
NEW = r"""const PR_HOLD = /[?&]noprhold\b/.test(location.search) ? null : { base: 180000, max: 1800000, forget: 43200000, up: 20000, down: 60000, ok: 60000, lf: .2, vis: 3000, back: 1500, gap: 38000 }; /* PR_HOLD (v2.76, Neil 25 Dec "4": when the picture sharpens may change; the levels, the floor and the graphics stand; ?noprhold = as v2.75). His Adreno tablet: 15 step-ups in 7 ?prof visits, 9 back down within 20 s, each after a burst of late frames; the waits there were start again on every round, course and visit. (1) a step up that fails puts that level on hold on this device for base ms, doubling with each failure there (max at most), across rounds, courses and visits ('tp_prh'); forgotten once the level has been held ok ms of play, or forget ms after its last failure. A step up that holds is untouched. (2) the level saved for the next visit ('tp_pr', was written at every change in play, a passing low too) is the one the device held: a step up after up ms; a step down after down ms of play below the saved level, or at once when a quarter of the frames were late with our own work's left out (the chip, not a passing hole build) or it was measured to help from lf of the frames late. (3) a step down decided within vis ms before the page is hidden is taken back on return; the frames kept from before are dropped, and the first back ms after coming back or arriving on the home screen aren't counted. gap: 'held off' in ?prof counts once per gap ms (about how often it would have tried) */
const PRH = { on: false, f: {}, lv: 0, at: 0, low: 0, S: 0, sT: 0, sAt: 0, sWhy: '', q: 0, real: 0, menu: null, dn: null, lf: null, undo: null, offAt: -1e9, n: { up: 0, fail: 0, off: 0, ok: 0, undo: 0 } }; /* PR_HOLD: f = failures by level ('h' + level on the home screen): { n, t (Date.now of the last) }; S = the level saved for the next visit */
function prhInit() { const P = PRH; P.on = true; P.S = PR_SAVED ? Math.min(GLMAX, Math.max(.75, PR_SAVED)) : GLMAX;
  try { const o = JSON.parse(localStorage.getItem('tp_prh') || 'null'); if (o && o.f) for (const k in o.f) { const r = o.f[k]; if (r && r[0] > 0 && Date.now() - r[1] < PR_HOLD.forget) P.f[k] = { n: r[0], t: r[1] }; } if (o && o.s && o.s[0] === P.S) { P.sT = o.s[1] || 0; P.sWhy = o.s[2] || ''; } } catch (e) {}
  try { document.addEventListener('visibilitychange', () => { try { prhVis(); } catch (e) {} }); } catch (e) {} }
function prhPut() { try { const P = PRH, f = {}; for (const k in P.f) f[k] = [P.f[k].n, P.f[k].t]; localStorage.setItem('tp_prh', JSON.stringify({ f, s: [P.S, P.sT, P.sWhy] })); } catch (e) {} }
function prhSave(lv, why) { const P = PRH; if (!PR_REMEMBER || P.S === lv) return; P.S = lv; P.sT = Date.now(); P.sAt = performance.now(); P.sWhy = why; try { localStorage.setItem('tp_pr', String(lv)); } catch (e) {} prhPut(); } /* PR_HOLD: the play level the next visit starts at */
function prhClear() { SC.hist.length = 0; if (SC.ownH) SC.ownH.length = 0; if (SC.vH) SC.vH.length = 0; }
function prhTick(now, ft) { const P = PRH, K = PR_HOLD; if (!P.on) prhInit(); /* PR_HOLD: once a counted frame, before it is kept; true = not counted */
  const home = !!MENU.on; if (home !== P.menu) { P.menu = home; P.lv = 0; if (home) { prhClear(); P.q = now + K.back; } } /* arriving on the home screen: its first frames aren't counted, nor the round's last ones against it */
  if (now < P.q) return true; if (home) return false;
  if (!P.lv) { P.lv = glPR; P.at = 0; } else if (glPR !== P.lv) { if (glPR < P.lv) { P.dn = { from: P.lv, to: glPR, at: now, S: P.S, fl: P.lf && now - P.lf.at < 2000 ? P.lf : null }; if (P.real === glPR && glPR < P.S) prhSave(glPR, 'stepped down, a quarter of the frames late without our own work'); } P.real = 0; P.lv = glPR; P.at = 0; } else P.at += ft; /* (at: play ms at this level) */
  if (glPR < P.S) P.low += ft; else P.low = 0;
  if (glPR > P.S ? P.at >= K.up : glPR < P.S && P.low >= K.down && P.at >= K.up) prhSave(glPR, glPR > P.S ? 'held ' + Math.round(K.up / 1000) + ' s' : 'stayed down ' + Math.round(K.down / 1000) + ' s');
  if (P.f[glPR] && P.at >= K.ok) { delete P.f[glPR]; P.n.ok++; prhPut(); } /* held: its failures are forgotten */
  return false; }
function prhNo(now) { const P = PRH, K = PR_HOLD; if (!P.on) prhInit(); /* PR_HOLD: asked last, when a step up would go ahead: true = that level is on hold */
  const to = Math.min(HOME_PR_CAP && MENU.on ? Math.min(GLMAX, HOME_PR, HOME_PR_PLAY && MENU.pr ? MENU.pr : 1e9) : GLMAX, glPR + .25), k = (MENU.on ? 'h' : '') + to, r = P.f[k];
  if (r) { const d = Date.now() - r.t; if (d > K.forget || d < 0) delete P.f[k]; else if (d < Math.min(K.max, K.base * Math.pow(2, r.n - 1))) { if (now - P.offAt > K.gap) { P.n.off++; P.offAt = now; } return true; } }
  P.n.up++; return false; }
function prhFail(now) { const P = PRH; if (!P.on) prhInit(); const k = (MENU.on ? 'h' : '') + glPR, r = P.f[k]; P.lf = { k, o: r ? { n: r.n, t: r.t } : null, at: now, bw: SC.bw }; P.f[k] = { n: (r ? r.n : 0) + 1, t: Date.now() }; P.n.fail++; prhPut(); } /* PR_HOLD: this level (glPR, about to step down) failed */
function prhDown() { const H = SC.hist, O = SC.ownH || [], d = O.length - H.length, lim = SC.budget * 1.3; let l = 0; for (let i = 0; i < H.length; i++) if (H[i] > lim && !O[i + d]) l++; /* (the two lists matched from their newest end: SC.hist is emptied when a round starts, SC.ownH is not) */ PRH.real = l / Math.max(1, H.length) > (PR_SOONER || .5) ? SC.pending : 0; } /* PR_HOLD: a step down just decided: real = a quarter of the frames were late even with our own work's (a hole build, the caddie) left out, so it is the chip, not a passing build: that level is saved as soon as it is in place */
function prhKept(lfB, gv) { const P = PRH; if (!P.on || MENU.on || !(glPR < P.S)) return; if (lfB >= PR_HOLD.lf || (gv && gv[0] >= PR_HOLD.lf)) prhSave(glPR, 'the step down helped'); } /* PR_HOLD: a step down measured to help from lf of the frames late: saved at once */
function prhVis() { const P = PRH, K = PR_HOLD, now = performance.now(); if (document.hidden) { const d = P.dn; P.undo = d && !MENU.on && now - d.at < K.vis && glPR === d.to ? d : null; if (P.undo && P.S !== d.S) prhSave(d.S, 'as before the page was hidden'); return; } /* hidden: a step down just before it was the switch-away's own late frames */
  prhClear(); P.q = now + K.back; const d = P.undo; P.undo = null; if (!d || MENU.on || glPR !== d.to || SC.pending || PR_FORCE) return;
  SC.pending = d.from; SC.cool = 4000; SC.smooth = 0; P.n.undo++; if (d.fl) { if (d.fl.o) P.f[d.fl.k] = d.fl.o; else delete P.f[d.fl.k]; P.n.fail--; if (d.fl.bw) SC.bw = d.fl.bw; try { const c = SC.ceil && SC.ceil[CID + ':' + d.from]; if (c && c.n > 0) c.n--; } catch (e) {} prhPut(); }
  try { (SC.log || (SC.log = [])).push([Math.round(now / 1000), glPR, d.from, 'stepped down as the page was hidden: taken back']); } catch (e) {} }
function prhLine() { if (!PR_HOLD) return 'render scale holds (PR_HOLD): off (?noprhold): as v2.75'; const P = PRH, K = PR_HOLD, m = x => x < 90000 ? Math.round(x / 1000) + ' s' : Math.round(x / 60000) + ' min', H = []; if (!P.on) prhInit();
  for (const k in P.f) { const r = P.f[k], left = Math.min(K.max, K.base * Math.pow(2, r.n - 1)) - (Date.now() - r.t); H.push((k[0] === 'h' ? 'home ' + k.slice(1) : k) + ' failed ' + r.n + 'x, ' + (left > 0 ? 'on hold ' + m(left) + ' more' : 'hold over') + ' (last ' + m(Date.now() - r.t) + ' ago)'); }
  return 'render scale holds (PR_HOLD): step-ups tried ' + P.n.up + ' · failed ' + P.n.fail + ' · held off ' + P.n.off + ' · failures forgotten (level then held) ' + P.n.ok + ' · step-downs at a page hide taken back ' + P.n.undo + ' · levels: ' + (H.join(', ') || 'none failed') + ' · next visit starts at ' + P.S + (P.sAt ? ' (saved ' + Math.round(P.sAt / 1000) + ' s into this visit: ' + P.sWhy + ')' : P.sT ? ' (saved ' + m(Date.now() - P.sT) + ' ago, an earlier visit: ' + P.sWhy + ')' : ' (as this visit started; nothing new saved)') + ' · now ' + (MENU.on ? 'home at ' + glPR + ', play ' + (MENU.pr || glPR) : glPR); } /* PR_HOLD: the ?prof line */
"""
edit(L, "const SC = { prev: 0,", NEW + "const SC = { prev: 0,")
edit(L, "  SC.hist.push(ft); if (SC.hist.length > 90) SC.hist.shift();", "  if (PR_HOLD && prhTick(now, ft)) return; /* PR_HOLD: (just back from hidden, just arrived on the home screen: not counted) */\n  SC.hist.push(ft); if (SC.hist.length > 90) SC.hist.shift();")
edit(L, "/* SCALE_CEIL: this scale failed here */", "/* SCALE_CEIL: this scale failed here */ if (PR_HOLD) prhFail(now); /* PR_HOLD */")
edit(L, "&& !(SCALE_CEIL && scCeil(now))", "&& !(SCALE_CEIL && scCeil(now)) && !(PR_HOLD && prhNo(now))")
edit(L, "/* (SCALE_GAIN: not below a held no-gain scale; each step down checked) */", "/* (SCALE_GAIN: not below a held no-gain scale; each step down checked) */ if (PR_HOLD) prhDown(); /* PR_HOLD */")
edit(L, "/* SCALE_KEPT */ note(", "/* SCALE_KEPT */ if (PR_HOLD) prhKept(lfB, gv); /* PR_HOLD */ note(")
edit(L, "if (PR_REMEMBER && !MENU.on", "if (PR_REMEMBER && !PR_HOLD /* PR_HOLD: saved by prhTick, once held */ && !MENU.on")
edit(H, "if (PR_REMEMBER) try { localStorage.setItem('tp_pr'", "if (PR_REMEMBER && !PR_HOLD) try { localStorage.setItem('tp_pr'")
edit(P, "(PR_SAVED || 'full') + ')')); } catch (e) {}", "(PR_SAVED || 'full') + ')')); } catch (e) {} try { L.push(prhLine()); } catch (e) {} /* PR_HOLD */")
print('PR_HOLD applied')
