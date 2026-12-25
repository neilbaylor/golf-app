#!/usr/bin/env python3
"""NINE_EARLY (ON; ?nonine = as v2.85 for this tab): the other nine's first hole is started when the nine is chosen on the
home screen, not when Play is pressed.

What was so (v2.85): the F9 / B9 / 18 chips on the home card are always visible (no "open" step). Choosing a nine only saves
it (NINE_BG_STAY, Neil 16 Nov: the fly-over behind stays put), so the nine's first hole (10 on the back 9) was first asked
for by Play: built from nothing under the pill and the sky dip ('countydown:10 NOT built 616 ... not started' on the iPhone).

Now: the choice itself starts that hole's build behind the home screen, with the home screen's own background budget and
rules (nothing while a finger is down or in the 0.4 s after a touch; at most 6 ms a frame and never over the frame's room),
so Play usually finds it built or well on its way. It is the same build, of the same hole, with the nine already saved
(same pins deal, same kept painting, same kept read grid and tufts): only earlier. It is not NINE_PRE (Neil 5 Dec: no hole
10 in the background as a matter of course): nothing is built until the player picks a nine whose first hole isn't the one
behind the home screen.
  - Picked back to a nine that starts on the hole on screen: the early build is dropped (HOLESYS.drop: its buffers and
    textures freed as any abandoned build's) and the course's pin seed put back to what it was (PINS.nineSeed), so the
    round then plays exactly the pins it would have without the touch.
  - Another course picked: the hole is that course's first hole of its saved nine, which the home screen builds anyway.
  - Never in a room (the room's nine), the tour's playoff hole, the practice hole, the intro, or while a hole is waited for.
  - LEAN_ROUND: untouched (it parks other courses' first holes only; this one is the course's own).
The chip's press (pointerdown, before the click) does one harmless thing: if the course's later-holes file isn't on the
page yet it is asked for then (ltrLoad: the same file, once). The build itself can't usefully start on the press: the home
screen builds nothing for 0.4 s after a touch, and a hole built before the nine is saved is not the same hole (the pins
deal and the kept painting both look at the saved nine).
?prof: a 'nine switches (NINE_EARLY ...)' section."""
import os, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def edit(rel, pairs):
    p = os.path.join(R, rel); s = open(p, encoding='utf-8').read(); n = 0
    for old, new, mark in pairs:
        if mark in s: continue
        assert s.count(old) == 1, (rel, s.count(old), old[:70])
        s = s.replace(old, new); n += 1
    if n: open(p, 'w', encoding='utf-8').write(s)
    print(rel, n, 'edit(s)')


if 'const NINE_EARLY = ' in open(os.path.join(R, 'src/js/gm-holes.js'), encoding='utf-8').read():
    print('v2_86_nine: already applied'); sys.exit(0)

FLAG = r"""const NINE_EARLY = /[?&]nonine\b/.test(location.search) ? null : { ltr: true }; /* NINE_EARLY (v2.86, Neil 25 Dec: start the other nine's first hole at the earliest moment the player shows intent; ?nonine = as v2.85): choosing a nine on the home card whose first hole isn't the one behind the home screen starts that hole's build then (HOLESYS.nineHint: the home screen's own background budget and quiet rules), not at Play. The same build with the nine already saved, only earlier; picked back, it is dropped and the course's pin seed put back (PINS.nineSeed). Not NINE_PRE: nothing is built until a nine is picked. ltr: the chip's press (before its click) asks for the course's later-holes file if it isn't here yet */
const NE_ST = { pr: null, log: [], n: 0, drop: 0, back: 0 }; /* NINE_EARLY, for ?prof: pr the last chip press { c, k, at, ltr }; log one entry per early build { k, lead, ltr, at, t1, tr, go, rdy, n, sw, end } (ms on the page's clock) */
"""

NEPRESS = r"""function nePress(e, box) { /* NINE_EARLY: a nine chip pressed on the home card (before its click): the time, for ?prof; the course's later-holes file asked for if the pressed nine needs it and it isn't here */
  try { if (!NINE_EARLY || box.id !== 'courses') return; const k = e.target.closest('[data-k]'), b = box.querySelector('.course.sel'), ci = box.querySelector('.cinfo'); if (!k || !b || !ci || !ci._pick) return; const id = b.dataset.id, f = NINE.span(id, k.dataset.k)[0]; if (k.dataset.k === NINE.get(id)) return;
    NE_ST.pr = { c: id, k: k.dataset.k, at: performance.now(), ltr: false }; if (NINE_EARLY.ltr && !ltrHas(id, f)) { ltrLoad(id); NE_ST.pr.ltr = true; } } catch (er) {} }
"""

HOLESYS_FN = r"""  let NE = null; /* NINE_EARLY: the early build in hand { c, i, k, J, s (the course's pin seed before it), d (the seed it dealt), cur (the hole on screen then), e (its ?prof entry) } */
  function nineOff(why) { /* NINE_EARLY: the early build let go (the nine picked back, a room, the tour): dropped as any abandoned build, and the pin seed its start may have dealt put back */
    const h = NE; NE = null; if (!h) return; const J = jobs.get(h.k); if (J && J === h.J && J !== cur && !(want && want.HD === J)) { drop(J); NE_ST.drop++; try { if (h.d !== undefined && cur === h.cur && PINS.nineSeed(h.c) === h.d) { PINS.nineSeed(h.c, h.s); NE_ST.back++; } } catch (e) {} } /* (only its own deal, and only while the hole it found on screen is still there: a seed dealt or set by anything else since is left alone) */ if (h.e && !h.e.end) { h.e.end = why || 'dropped'; h.e.sw = performance.now(); } }
  function nineKeep(home, need) { /* NINE_EARLY (in ahead): the early build stays wanted while the home screen shows its course on another hole */
    const h = NE; if (!h) return; if (h.c !== CID || !cur || cur.i === h.i) { NE = null; if (h.e && !h.e.end) { h.e.end = h.c !== CID ? 'another course picked (kept as its first hole)' : 'swapped in'; h.e.sw = performance.now(); } return; } /* (now the hole on screen, or its course's first hole behind another course: the usual rules) */
    let ok = false; try { ok = home && MENU.on && !INTRO.on && NINE.first(CID) === h.i && !NINE.mp && !NINE.one && !window.__mpRoom && !window.__mpIn; } catch (e) {} if (ok) need.add(h.k); else nineOff('left the home screen'); }
  function nineHint(cid) { /* NINE_EARLY: a nine was just chosen (and saved) on the home card */
    if (!NINE_EARLY) return; let f = 0, ok = false; try { f = NINE.first(cid); if (NE && (NE.c !== cid || NE.i !== f)) nineOff('nine picked back'); if (NE) return;
      ok = MENU.on && !INTRO.on && !!cur && cid === CID && CID !== 'tut' && f !== cur.i && !want && !NINE.mp && !NINE.one && !window.__mpRoom && !window.__mpIn && !(GL_RESTORE && (GLR.lost || GLR.busy)); } catch (e) { ok = false; } if (!ok) return;
    const k = keyOf(cid, f), now = performance.now(), p = NE_ST.pr, s = PINS.nineSeed(cid); let J = jobs.get(k); if (!J || J.err) { if (J) drop(J); J = start(cid, f); }
    const e = { k, lead: p && p.c === cid && now - p.at < 3000 ? now - p.at : -1, ltr: !!(p && p.c === cid && p.ltr), at: now, t1: 0, tr: J.ready ? now : 0, go: 0, rdy: false, n: 0, sw: 0, end: '' }; NE_ST.n++; NE_ST.log.push(e); if (NE_ST.log.length > 24) NE_ST.log.shift(); NE = { c: cid, i: f, k, J, s, d: undefined, cur, e }; }
  function nineMark(HD) { const e = NE.e; if (NE.d === undefined) { let x; try { x = PINS.nineSeed(NE.c); } catch (er) {} if (x !== NE.s) NE.d = x; } /* (the seed this build's start dealt, seen right after the step that dealt it) */ if (!e.t1) e.t1 = STEP_T0; if (HD.ready && !e.tr) e.tr = performance.now(); } /* (?prof: its first slice, and when it was built) */
"""

PROF_FN = r"""function neProf(L) { /* NINE_EARLY's ?prof section */
  const on = !!NINE_EARLY, S = NE_ST, r = x => Math.round(x); if (!on && !S.pr) { L.push('', 'nine switches: NINE_EARLY off (?nonine): the other nine\'s first hole is built when Play asks for it, as v2.85'); return; }
  L.push('', `nine switches (NINE_EARLY ${on ? 'on' : 'off'}: a nine chosen on the home card starts its first hole's build then, not at Play): ${S.n} early builds, ${S.drop} dropped unused (pin seed put back ${S.back} times)` + (S.n ? '' : S.pr ? ' · a chip was pressed but no build was needed (the nine starts on the hole on screen)' : ' · no nine was changed this visit'));
  for (const e of S.log) { const built = e.tr ? r(e.tr - e.at) : -1, used = e.go ? r(e.go - e.at) : -1;
    L.push(`  ${String(e.k).padEnd(14)} started at the choice` + (e.lead >= 0 ? ` (the chip's press came ${r(e.lead)} ms before it${e.ltr ? ' and asked for the later-holes file' : ''})` : '') + `: first slice ${e.t1 ? r(e.t1 - e.at) + ' ms' : 'never'} after the choice, built ${built >= 0 ? built + ' ms after it' : 'not yet'}` + (e.go ? ` · asked for (Play / a switch) ${used} ms after the choice, i.e. the build started ${used} ms before it was asked for: ${e.rdy ? 'already built' : 'still building (step ' + e.n + ')'}, on screen ${e.sw ? r(e.sw - e.go) + ' ms later (the sky dip alone is 260)' : 'not yet'}` : '') + (e.end ? ` · ${e.end}` : ' · still held')); } }
"""

edit('src/js/gm-holes.js', [
    ("const NINE_BG_STAY = true;", FLAG + "const NINE_BG_STAY = true;", 'const NINE_EARLY = '),
    ("return { pick, newHole, late, keep, seed(n, cid) {",
     "return { pick, newHole, late, keep, nineSeed(c, v) { /* NINE_EARLY: a course's own round seed read (v undefined), or put back */ const o = OSL_PIN_ROT && c === 'osler', x = PIN_ROT_MORE.includes(c); if (v === undefined) return o ? oseed : x ? xs[c] : null; if (o) oseed = v; else if (x) { if (v == null) delete xs[c]; else xs[c] = v; } else return; save(); }, seed(n, cid) {",
     'nineSeed(c, v)'),
])
edit('src/js/gm-home.js', [
    ("const NINEUI = { pickHome: null,", NEPRESS + "const NINEUI = { pickHome: null,", 'function nePress('),
    ("ci.addEventListener('click', tap);", "ci.addEventListener('click', tap); if (NINE_EARLY) ci.addEventListener('pointerdown', e => nePress(e, box)); /* NINE_EARLY */", 'e => nePress(e, box)'),
])
edit('src/js/gm-loop.js', [
    ("  let homeSwapAt = -1e9; /* (HOME_SWAP_SETTLE) */", HOLESYS_FN + "  let homeSwapAt = -1e9; /* (HOME_SWAP_SETTLE) */", 'function nineHint(cid)'),
    ("    if (want) need.add(want.HD.key); for (const HD of", "    if (NINE_EARLY && NE) nineKeep(home, need); /* NINE_EARLY */\n    if (want) need.add(want.HD.key); for (const HD of", 'nineKeep(home, need);'),
    ("BOOT_JOB = false; const dt = performance.now() - t0;", "if (NE && NE.J === HD) nineMark(HD); /* NINE_EARLY (?prof) */ BOOT_JOB = false; const dt = performance.now() - t0;", 'nineMark(HD);'),
    ("    if (SWAPP) SWAPP.go(keyOf(cid, i), !!HD.ready", "    if (NE && NE.J === HD && !NE.e.go) { NE.e.go = performance.now(); NE.e.rdy = !!HD.ready; NE.e.n = HD.n; } /* NINE_EARLY (?prof) */\n    if (SWAPP) SWAPP.go(keyOf(cid, i), !!HD.ready", 'NE.e.go = performance.now()'),
    ("return { tutPre, showPill,", "return { nineHint, get nine() { return NE ? { k: NE.k, ready: !!NE.J.ready, n: NE.J.n } : null; }, /* NINE_EARLY */ tutPre, showPill,", 'return { nineHint,'),
    ("NINE.set(cid, v);", "NINE.set(cid, v); if (NINE_EARLY) try { HOLESYS.nineHint(cid); } catch (e) { console.error(e); } /* NINE_EARLY */", 'HOLESYS.nineHint(cid)'),
])
edit('src/js/gm-prof.js', [
    ("const PROF_MEM = true;", PROF_FN + "const PROF_MEM = true;", 'function neProf(L)'),
    ("if (P.swi && P.swi.length) { /* PROF_SWIPE (v2.76) */", "try { neProf(L); } catch (e) {} /* NINE_EARLY */ if (P.swi && P.swi.length) { /* PROF_SWIPE (v2.76) */", 'neProf(L); }'),
])
