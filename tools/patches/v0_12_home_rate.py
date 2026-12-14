"""home perf (14 Dec): HOME_RATE. On the home screen (MENU) the game's frame loop asked for a frame on every screen refresh, but the fly-over
is drawn at HOME_FPS (30): at 60 Hz every other refresh, at 90 two of three, at 120 three of four ran the loop (and, with it, a whole
main-thread frame: style, pre-paint, layerize and commit for the page) only to draw nothing. Under the Season screens and the MP lobby
(covered: nothing is drawn at all) every refresh was such a frame. TITLE_PIN's own loop woke the main thread on every refresh as well.
Now, at home, a frame that won't need the next refresh doesn't ask for it. Uncovered, the loop sleeps until the refresh before the one
hfpsOK draws on (due = its last draw + 1000 / HOME_FPS - 2, in refreshes measured from back-to-back frames): a timer asks for that
refresh, and that frame asks for the drawing one with requestAnimationFrame exactly as before, so the fly-over is drawn on the same
refreshes (a timer can't pick its frame exactly: it asks half a refresh ahead, so a late timer still lands on time and an early
frame just costs one more). At 120 Hz the main thread runs 2 of every 4 refreshes
instead of 4, at 90 Hz 2 of 3, at 60 Hz all of them as before. Covered (Season, the lobby, the seam's sky dip), nothing is drawn, so
the loop looks at the cover about 30 times a second at any refresh rate (each timer frame is a look). Every refresh still runs, as before, while anything needs it:
- the picked golfer's face is moving (HOMEAV: a blink, the eyes easing to a new look, a line being typed): smooth at the full rate;
- the sky dip at the fly-over's seam would come or go before the next wake (it toggles on the same refresh as before);
- a hole or the caddie is being built (HOLESYS not idle, CJ.g), the Play transition runs (PTX.busy), MENU.hold;
- covered, while the cover itself fades (the lobby's or #boot's own transitions): it is uncovered on the same refresh as before.
Anything that can end a wait wakes the loop at once (the next refresh): the Season screens closing or opening (html class), #boot,
#mpLobby and #homeFade changing (class / hidden / style), a tap or key, a resize, the tab coming back. TITLE_PIN's loop rides on the
game loop's frames at home (window.__hrPin), asked for just before it, so it still runs first in each frame; RO / MO fix() as before.
CSS animations (the face bob, the title hop) run on the compositor and need no frame from here.
HOLESYS.skip(): the wait isn't counted as a late frame by BUILD_ADAPT. HOMEAV.busy, HOLESYS.idle: read-only.
Chromium only ('blink', navigator.userAgentData, as HOP_GATE): WebKit (iPhone Low Power Mode was hurt by earlier frame-rate changes) and
Gecko keep the loop as it was.
SHIPPED SPLIT (coordinator, 14 Dec): HOME_RATE = { covered: true, home: false }. Only the covered part is on: the open home screen keeps a
frame every refresh exactly as v0.11 (its half-refresh timer is in, off: { home: true } to try it). TITLE_PIN's tick rides on the game
loop's frames only under Season or the lobby (where it skips its box read: cov()); on the open home screen and under the sky dip it
asks for its own frames as before. Both false (or null) = as v0.11.
Usage: python3 v0_12_home_rate.py [repo root]"""
import pathlib, re, sys
R = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2]
LOOP = R / 'src/js/gm-loop.js'
HOME = R / 'src/js/gm-home.js'
PAGE = R / 'src/index.html'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))

# 1. HOLESYS: idle (no hole being built or waited for, nothing left to free) and skip() (the next frame's gap isn't a late frame)
edit(LOOP, "get busy() { return !!want; }, get prog()",
 "get busy() { return !!want; }, get idle() { if (want || (DISPOSE_LATER && disQ.length)) return false; for (const j of jobs.values()) if (!j.ready && !j.err && !j.idle) return false; return true; }, skip() { FB.prev = 0; }, /* HOME_RATE: nothing to build (a job waiting on its data is left to wait); a wait isn't a late frame */ get prog()")

# 2. HOMEAV: busy while the face moves (a line typing, a blink, the eyes on their way to a new look); soon(s): one of its timers runs out within s seconds
edit(HOME, "  return { bind, say, update, line: homeLine, track, retile, hush() {",
 "  return { get busy() { if (!f || !T || INTRO.on || performance.now() < (INTRO.calm || 0)) return false; return (!!talk && talk.n < talk.text.length) || blinkT >= 0 || Math.abs(lookT.x - look.x) * 2.2 > .01 || Math.abs(lookT.y - look.y) * 1.8 > .01; }, /* HOME_RATE: the face is moving (typing, a blink, the eyes easing): every refresh */\n"
 "    soon(s) { if (!f || !T || INTRO.on) return false; const n = performance.now(); if (n < (INTRO.calm || 0)) return n + s * 1000 >= INTRO.calm; if (nextLook <= s || (blinkT < 0 && nextBlink <= s)) return true; if (talk) return talk.n >= talk.text.length && talk.hold + s > 2.8 + talk.text.length * .06; return nextTalk <= s || idleT <= s; }, /* HOME_RATE: a look, a blink, a line, the mouth's idle change or a line's end is due within s seconds: the refreshes up to it run, so it starts on the refresh it always did */\n"
 "    bind, say, update, line: homeLine, track, retile, hush() {")

# 3. the gate (gm-loop.js, before frame())
A3 = "function frame(now) {\n  if (FPS_CAP) SC.f0 = performance.now(); /* FPS_CAP: the frame's own work starts */\n"
edit(LOOP, A3,
 "const HOME_RATE = { covered: true, home: false }; /* HOME_RATE (home perf, 14 Dec), Chromium only (navigator.userAgentData, as HOP_GATE): covered = under Season, the MP lobby or the seam's sky dip (nothing drawn) the loop looks at the cover ~30 times a second instead of every refresh (every refresh while the dip or a lobby/dip cover is about to change); home = on the open home screen a timer asks for the refresh before each HOME_FPS draw (off: in a 90/120 Hz emulation more draws landed a refresh late). Both false (or null) = as v0.11 (every refresh) */\n"
 "const HR = { on: null, iv: 0, d: [], pv: 0, slept: true, sleep: false, tm: 0, own: false, pin: null, hook: false, V: 0, chk: false, tf: false, cw: 0, n: { ok: 0, early: 0, late: 0 } }; /* HOME_RATE: the refresh interval (from back-to-back frames), asleep (a timer pending), the title pin's tick riding along */\n"
 "function hrIv(now) { /* HOME_RATE: the display's refresh interval: the quick end of the last 15 back-to-back frames */ if (HR.chk) { HR.chk = false; HR.tf = true; const iv = HR.iv, d = now - HR.V; if (d < -.5 * iv) HR.n.early++; else if (d > .5 * iv) HR.n.late++; else HR.n.ok++; } /* (a count: the timer's frame was the one it asked for, the one before or the one after) */ if (HR.pv && !HR.slept) { const d = now - HR.pv; if (d > 3 && d < 50) { HR.d.push(d); if (HR.d.length > 15) HR.d.shift(); if (HR.d.length >= 5) { const s = HR.d.slice().sort((a, b) => a - b); HR.iv = s[Math.floor(s.length * .3)]; } } } HR.pv = now; HR.slept = false; }\n"
 "function hrReq() { HR.sleep = false; if (HR.pin) { const p = HR.pin; HR.pin = null; requestAnimationFrame(p); } requestAnimationFrame(frame); } /* HOME_RATE: the next refresh (the title pin's tick first, as before) */\n"
 "function hrRaf() { HR.own = false; hrReq(); } /* HOME_RATE: away from home: every refresh, the pin on its own again */\n"
 "function hrTime() { HR.tm = 0; HR.chk = true; hrWake(); } /* HOME_RATE: the timer: its frame is checked against the one it wanted */\n"
 "function hrWake() { if (!HR.sleep) return; clearTimeout(HR.tm); HR.tm = 0; try { HOLESYS.skip(); } catch (e) {} hrReq(); } /* HOME_RATE: the wait is over (its timer, or something changed) */\n"
 "function hrHook() { HR.hook = true; window.__hrPin = f => { if (!HR.own || !HR.on) return false; HR.pin = f; return true; }; /* TITLE_PIN's tick: at home it is asked for with the game loop's frames */\n"
 "  const w = () => { if (HR.sleep) hrWake(); }; try { const mo = new MutationObserver(w), o = { attributes: true, attributeFilter: ['class', 'hidden', 'style'] }; mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); for (const id of ['boot', 'mpLobby', 'homeFade']) { const e = document.getElementById(id); if (e) mo.observe(e, o); } } catch (e) {}\n"
 "  for (const k of ['pointerdown', 'pointerup', 'keydown', 'wheel', 'resize', 'visibilitychange', 'pageshow', 'focus']) addEventListener(k, w, { capture: true, passive: true }); } /* HOME_RATE: a tap, a key, a resize, the tab back, Season / the lobby / the dip / #boot changing: the next refresh, at once */\n"
 "function hrBusy(cvr) { const av = !(COVER_AV && cvr); /* (covered: HOMEAV waits, COVER_AV) */ if (MENU.hold || CJ.g || document.hidden || (PLAY_TX && PTX.busy) || !HOLESYS.idle || (av && HOMEAV.busy)) return true; /* HOME_RATE: work or a moving face: every refresh */\n"
 "  if (cvr && !document.documentElement.classList.contains('seaOpen')) { const B = _cov.b, L = _cov.l, F = _cov.f; for (const e of [B, L && !L.hidden ? L : null, F && F.classList.contains('on') ? F : null]) if (e) for (const a of e.getAnimations()) if (a.playState === 'running') return true; } return false; } /* (covered by the lobby or the dip: the cover or #boot fading is watched every refresh, so it uncovers on the same refresh; Season covers by its class alone, SEA_COVER) */\n"
 "function hrFade(dt) { if (!homePath) return true; const D = homePath.dur, k = ((MENU.t + dt * (RM ? .5 : 1)) % D) / D; return (MENU.hold || k > .986 || k < .008) !== MENU.fade; } /* HOME_RATE: would homeCam's sky dip at the seam come or go within dt s */\n"
 "function hrNext(now, cvr) { /* HOME_RATE: the end of a home frame: the next refresh, or a timer for the one that draws */\n"
 "  if (HR.on === null) HR.on = !!(HOME_RATE && (HOME_RATE.covered || HOME_RATE.home) && navigator.userAgentData); if (!HR.on) { requestAnimationFrame(frame); return; } if (!HR.hook) hrHook(); const gate = !!(cvr ? HOME_RATE.covered : HOME_RATE.home); HR.own = gate && (!cvr || document.documentElement.classList.contains('seaOpen') || !!(_cov.l && !_cov.l.hidden)); /* (the title pin rides along only where this part of the gate is on and, covered, only under Season or the lobby, where TITLE_PIN skips its read anyway (its cov()); under the sky dip the title shows, so it runs on its own, as before) */\n"
 "  const iv = HR.iv; let j = 1; if (gate && iv && HOME_FPS && !hrBusy(cvr)) { if (!cvr) HR.cw = 0; else if (!HR.cw || HR.tf || now - HR.cw > 1000 / HOME_FPS - 2.5) HR.cw = now; /* (covered: the timer's frame is the look, whichever refresh it came on: nothing is drawn) */ const due = (cvr ? HR.cw : hfpsOK.t) + 1000 / HOME_FPS - 2; j = Math.max(1, Math.min(Math.ceil((1000 / HOME_FPS) / iv) + 1, Math.ceil((due - now - .5) / iv))); if (j > 1 && (hrFade(j * iv / 1000) || (!(COVER_AV && cvr) && HOMEAV.soon((j * iv + 4) / 1000)))) j = 1; if (!cvr) j--; } /* due: the first frame time hfpsOK draws at (covered: a look at the cover as often, from the last look, HR.cw); uncovered, it wakes on the refresh before the drawing one, which asks for that one as before (a timer can't pick its frame exactly: the draws stay on their refreshes) */\n"
 "  HR.tf = false; if (j <= 1) { hrReq(); return; } HR.sleep = true; HR.slept = true; HR.V = now + j * iv; HR.tm = setTimeout(hrTime, Math.max(0, HR.V - (cvr ? 0 : .5 * iv) - performance.now())); } /* the frame it wants (HR.V) asked for half a refresh before its time (covered: at its time; nothing is drawn, so any frame near it will do) */\n"
 + A3 + "  if (HOME_RATE) hrIv(now); /* HOME_RATE */\n")

# 4. the loop's three requests: home goes through the gate, the others take the pin back
edit(LOOP, "  if (INTRO.on || BOOT_HOLD) { HOLESYS.fend(); requestAnimationFrame(frame); return; }",
 "  if (INTRO.on || BOOT_HOLD) { HOLESYS.fend(); if (HOME_RATE) hrRaf(); else requestAnimationFrame(frame); return; }")
edit(LOOP, "    HOLESYS.fend(); requestAnimationFrame(frame); return; } /* (BUILD_ADAPT: the frame's own work) */",
 "    HOLESYS.fend(); if (HOME_RATE) hrNext(now, _cvr); else requestAnimationFrame(frame); return; } /* (BUILD_ADAPT: the frame's own work) */ /* HOME_RATE */")
s = LOOP.read_text()
A4 = "fpsAcc = fpsN = perfT = 0; }\n  requestAnimationFrame(frame);\n}\n"
B4 = "fpsAcc = fpsN = perfT = 0; }\n  if (HOME_RATE) hrRaf(); else requestAnimationFrame(frame); /* HOME_RATE */\n}\n"
if B4 not in s:
    assert s.count(A4) == 1, s.count(A4); LOOP.write_text(s.replace(A4, B4))

# 5. TITLE_PIN: at home its tick is asked for with the game loop's frames
edit(PAGE, "if (TITLE_PIN_REST && b.classList.contains('done')) { rest = true; return; } /* TITLE_PIN_REST: in a round, no frame loop */ requestAnimationFrame(tick); };",
 "if (TITLE_PIN_REST && b.classList.contains('done')) { rest = true; return; } /* TITLE_PIN_REST: in a round, no frame loop */ if (window.__hrPin && window.__hrPin(tick)) return; /* HOME_RATE: at home it comes with the game loop's frames */ requestAnimationFrame(tick); };")

# 6. the build label
h = PAGE.read_text(); PAGE.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.12'", h))
