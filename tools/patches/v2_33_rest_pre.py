#!/usr/bin/env python3
"""Neil 23 Dec 10:34 ('Do 1,2'). Idempotent.
SEA_REST: while the tour covers the home screen (html.seaOpen; nothing of it drawn since SEA_COVER) the game's loop no longer moves the fly-over, clouds, birds and flag or looks for home animations to park each refresh;
it all carries on from where it was the frame the tour goes. Hole builds, the caddie's slices and the covers' wake-ups run as before. false = as v2.32.
INT_PRE: the interview's screen is built behind the final board while you read it (in three idle steps, under the opaque board, on a copy of the tour's save), so the tap only has to show it. The copy becomes the save only if nothing changed;
otherwise (a quick tap, a rotation, reduced motion) it's built on the tap, as v2.32. null = as v2.32."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
G, C = 'src/js/gm-loop.js', 'src/js/season.js'
edit(G, "const COVER_SKIP = true;\n", """const SEA_REST = true; /* SEA_REST (Neil 23 Dec): the home fly-over and its parking checks rest while the tour covers them. false = as v2.32 */
const SRT = { n: 0, on: false }; /* SEA_REST: refreshes covered in a row; resting */
function seaRest() { if (!SEA_REST || !MENU.on || INTRO.on || BOOT_HOLD || MENU.hold || (PLAY_TX && PTX.busy) || !document.documentElement.classList.contains('seaOpen')) { SRT.n = 0; return SRT.on = false; } return SRT.on = ++SRT.n > 12; } /* (the first dozen as before: the parks settle) */
const COVER_SKIP = true;
""")
edit(G, "if (ANIM_PARK) try { animPark(); } catch (e) {} /* ANIM_PARK */ if (INTRO_TITLE_PARK)", "const _rest = seaRest(); /* SEA_REST */ if (ANIM_PARK && !_rest) try { animPark(); } catch (e) {} /* ANIM_PARK */ if (INTRO_TITLE_PARK)")
edit(G, "if (_cvr) cpPark(); else cpWake(); }", "if (_cvr) { if (!_rest || SRT.n % 60 === 0) { if (_rest) CPK.n = 0; cpPark(); } } /* SEA_REST: about once a second or two */ else cpWake(); }")
edit(G, "    homeCam(dt); HCL.update(true, t); CRITTERS.update(dt, t); if (!(COVER_AV && _cvr)) HOMEAV.update(dt); /* COVER_AV */ if (HOME_NO_READ)", "    if (!_rest) { /* SEA_REST */ homeCam(dt); HCL.update(true, t); CRITTERS.update(dt, t); } if (!(COVER_AV && _cvr)) HOMEAV.update(dt); /* COVER_AV */ if (HOME_NO_READ && !_rest)")
edit(G, "    flag.wave(t); if (HOME_BG_WARM) try { HOMESNAP.frame(now);", "    if (!_rest) flag.wave(t); if (HOME_BG_WARM) try { HOMESNAP.frame(now);")
edit(G, "if (!HOME_CULL_DRAWN) updateCull(); { const ch = Math.max(0, camera.position.y - (AUGD ? groundHeight(camera.position.x, -camera.position.z) : TERRAIN_BASE)); scene.fog.near = 240 + ch * 2.4; scene.fog.far = 1050 + ch * 3.2; if (LOOK_COURSE && TINT.fk !== 1) { scene.fog.near *= TINT.fk; scene.fog.far *= TINT.fk; } } HLOOK.set(true); /* HOME_LOOK */", "if (!HOME_CULL_DRAWN) updateCull(); if (!_rest) { const ch = Math.max(0, camera.position.y - (AUGD ? groundHeight(camera.position.x, -camera.position.z) : TERRAIN_BASE)); scene.fog.near = 240 + ch * 2.4; scene.fog.far = 1050 + ch * 3.2; if (LOOK_COURSE && TINT.fk !== 1) { scene.fog.near *= TINT.fk; scene.fog.far *= TINT.fk; } } if (!_rest) HLOOK.set(true); /* HOME_LOOK */")
# --- INT_PRE
edit(C, "function save() { if (DEMO_S) return;", "let preQ = null; /* INT_PRE: a list while the interview is made ahead on a copy (no save, the pings kept for the tap) */\nfunction save() { if (DEMO_S || preQ) return;")
edit(C, "const tpaT = (n, p) => { try {", "const tpaT = (n, p) => { if (preQ) { preQ.push([n, p]); return; } /* INT_PRE */ try {")
edit(C, "function showScr(h) { mount(); clearTimeout(talkTO);", """const INT_PRE = { wait: 900 }; /* INT_PRE (Neil 23 Dec): the interview built behind the final board, wait ms after it shows. null = as v2.32 (built on the tap) */
let intP = null, intPT = 0; /* the screen made ahead; its next step's timer */
function intDrop() { clearTimeout(intPT); const P = intP; intP = null; if (P && P.el && P.el.classList.contains('sea-pre')) P.el.remove(); }
function intPre() { /* one step at a time, each in an idle moment: the words and picture (on a copy of S), the elements, their layout */
  if (!INT_PRE || !INT_CUT || !INT_STUDIO || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const bd = root.querySelector(':scope > .sea-scr'), P = intP = { ok: false }, idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 1500 }) : f => setTimeout(f, 40);
  const step = n => { intPT = setTimeout(() => idle(() => { if (intP !== P || !root || root.hidden || !bd || !bd.isConnected) return; if (root._navEnd || document.hidden) return step(n); try { [make, put, lay][n](); if (n < 2) step(n + 1); } catch (e) { intDrop(); } }), 60); };
  const make = () => { const real = S, was = [onPop, musNext, root._qs, root._intQi]; P.key = JSON.stringify(S); P.w = innerWidth; P.h = innerHeight; preQ = []; try { S = JSON.parse(P.key); settle(); root._qs = null; P.html = scrInterview(0); P.S = S; P.qs = root._qs; P.pop = onPop; P.mus = musNext; P.ev = preQ; } finally { preQ = null; S = real; [onPop, musNext, root._qs, root._intQi] = was; } };
  const put = () => { const t = document.createElement('template'); t.innerHTML = P.html; P.el = t.content.firstElementChild; P.el.classList.add('sea-pre', 'intp'); P.el.setAttribute('aria-hidden', 'true'); root.appendChild(P.el); };
  const lay = () => { fitTtl(P.el); fitRoom(P.el); P.el.getBoundingClientRect(); P.ok = true; }; step(0); }
function intTake() { const P = intP; if (!P || !P.ok || !P.el.isConnected || P.w !== innerWidth || P.h !== innerHeight || JSON.stringify(S) !== P.key) { intDrop(); return null; } clearTimeout(intPT); intP = null; return P; } /* (anything different: built on the tap) */
function showScr(h) { mount(); const pre = h && h.el ? h : null; if (pre) h = pre.html; else { intDrop(); if (INT_PRE && typeof h === 'string' && /data-go="interview"/.test(h)) intPT = setTimeout(intPre, INT_PRE.wait); } /* INT_PRE */ clearTimeout(talkTO);""")
edit(C, "const b = e.target.closest('[data-go]'); if (!b || !root.contains(b)) return; e.preventDefault(); if (root._navEnd)", "const b = e.target.closest('[data-go]'); if (!b || !root.contains(b) || b.closest('.sea-pre')) return; /* (INT_PRE: behind the board, not on screen) */ e.preventDefault(); if (root._navEnd)")
edit(C, "const t = document.createElement('template'); t.innerHTML = h; const nw = t.content.firstElementChild; root.querySelectorAll(':scope > :not(.sea-scr)').forEach(x => x.remove()); root.appendChild(t.content);", "const t = document.createElement('template'); if (!pre) t.innerHTML = h; const nw = pre ? pre.el : t.content.firstElementChild; root.querySelectorAll(':scope > :not(.sea-scr)').forEach(x => x.remove()); root.appendChild(t.content); if (pre) { nw.removeAttribute('aria-hidden'); nw.classList.remove('sea-pre'); } /* INT_PRE */")
edit(C, "if (s2) s2.scrollTop = 0; fitTtl(nw); fitRoom(nw); lfScan(nw);", "if (s2) s2.scrollTop = 0; if (!pre) { fitTtl(nw); fitRoom(nw); } /* INT_PRE: fitted already */ lfScan(nw);")
edit(C, "interview() { settle(); S.stage = 'interview'; save(); root._qs = null; if (INT_CUT && INT_STUDIO && nav) { nav = 'studio'; root._intCut = true; } showScr(scrInterview(0)); },", "interview() { const P = nav && root._navEnd == null ? intTake() : null; if (P) { S = P.S; P.ev.forEach(x => tpaT(...x)); } else settle(); /* INT_PRE */ S.stage = 'interview'; save(); root._qs = P ? P.qs : null; if (INT_CUT && INT_STUDIO && nav) { nav = 'studio'; root._intCut = true; } if (P) { onPop = P.pop; musNext = P.mus; root._intQi = 0; showScr(P); } else showScr(scrInterview(0)); },")
edit(C, "#season .sea-int.intp .int-pop *{animation-play-state:paused!important}", "#season .sea-scr.sea-pre{z-index:-1}#season .sea-int.intp .int-pop *{animation-play-state:paused!important}")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.33'", t, count=1)
if u != t: open(p, 'w', encoding='utf-8').write(u)
print('SEA_REST, INT_PRE applied')
