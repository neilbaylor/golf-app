"""v1.47 perf (perf agent, Neil's "Do 4", 19 Dec: four ideas from the tablet perf passes, each behind its own flag; null / false = as v1.46).
- TITLE_PIN_EVT (index.html, the home title pin): the pin's position check (a getBoundingClientRect every frame, ~1 ms a frame on the
  slow tablet, nearly all of it the style recalc it forces) runs only when something can move the title: a resize / rotation /
  visualViewport change, a font load, #boot's children or html's classes changing, #boot's layout changing (its ResizeObserver),
  a scroll of #boot or the page, the tab coming back, and for burst frames after each of those (and as long as the title still
  moves, or the cover / font keeps it from being read). An idle home screen does nothing per frame. A slow safety check (safe ms)
  reads it once: anything that moved it without one of those events is put right and counted (window.__tpEv.miss).
- SCALE_STEADY.hold: 10 min -> 5 min (own stays false: Neil's 3 Dec rule, every late frame counts).
- PR_UNDER (gm-home, the crest transition): the play resolution's drawing-buffer resize (applyPendingPR, ~40 ms in a frame on the
  tablet) is done as soon as the crest covers the screen (82% of its close), in the closed crest's otherwise idle frames before
  the round is swapped in (it used to share the swap's frame with the hole start); the cover opens on frames drawn at the play
  scale, as before. If no frame lands in that window, it happens in the swap's frame as before.
- CARD_SPLIT (gm-shot): finishShot's work that doesn't change the card's first picture (the next shot's set-up slice, the camera,
  the preview, the HUD score fit, the analytics, the records placement) moves to the frames after the card shows; the card itself
  (word, sub line, lie line, stat boxes, sketch, buttons) is written and shown in the same call, at the same moment.
Run from the repo root: python3 tools/patches/v1_47_perf4.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:100], s.count(a)); f.write_text(s.replace(a, b))

# ---------- TITLE_PIN_EVT ----------
H = 'src/index.html'
a = "if (TITLE_PIN_IW) addEventListener('resize', function () { iw = innerWidth; });\n    var y0 = null,"
edit(H, a, """if (TITLE_PIN_IW) addEventListener('resize', function () { iw = innerWidth; });
    var TITLE_PIN_EVT = { burst: 30, safe: 2000 }; /* TITLE_PIN_EVT (perf agent v1.47, Neil 19 Dec "Do 4": the pin's per-frame read, ~1 ms a frame on his slow tablet, nearly all the style recalc it forced): the title is read only when something can move it: a resize, a rotation, a visualViewport change, a font load, html's or #boot's classes / styles, #boot's children (added, removed, their class / style / hidden), #boot's layout (the ResizeObserver below), a scroll of #boot or the page, the tab back; then for burst frames, and on while it still moves or the cover / font keeps it from being read. An idle home screen: nothing per frame. Every safe ms one read checks that nothing moved it unseen (put right at once and counted in __tpEv.miss). null = as v1.46 (a read every frame) */ var EV = { on: true, n: TITLE_PIN_EVT ? TITLE_PIN_EVT.burst : 0, miss: 0, safe: 0, kicks: 0 }; window.__tpEv = EV; var mk = null, ko = { attributes: true, attributeFilter: ['class', 'style', 'hidden'] };
    var kick = function () { if (!TITLE_PIN_EVT) return; EV.kicks++; EV.n = Math.max(EV.n, TITLE_PIN_EVT.burst); if (!EV.on && !rest) { EV.on = true; requestAnimationFrame(tick); } }; /* TITLE_PIN_EVT: a read for the next burst frames */
    var y0 = null,""")
a = "tick = function () { try { var W = TITLE_PIN_IW ? iw : innerWidth; /* TITLE_PIN_IW */ if (W !== w0) { w0 = W; y0 = null; off = 0; t.style.translate = ''; } /* rotated: settle again */"
edit(H, a, "tick = function () { var hot = 0, blk = 0; try { var W = TITLE_PIN_IW ? iw : innerWidth; /* TITLE_PIN_IW */ if (W !== w0) { w0 = W; y0 = null; off = 0; t.style.translate = ''; hot = 1; } /* rotated: settle again */")
a = "if (y0 === null) y0 = y; var d = Math.round((y0 - y) * 2) / 2; if (d !== off) { off = d; t.style.translate = d ? '0 ' + d + 'px' : ''; } } } catch (e) {} if (TITLE_PIN_REST && b.classList.contains('done')) { rest = true; return; } /* TITLE_PIN_REST: in a round, no frame loop */"
edit(H, a, "if (y0 === null) { y0 = y; hot = 1; } var d = Math.round((y0 - y) * 2) / 2; if (d !== off) { off = d; t.style.translate = d ? '0 ' + d + 'px' : ''; hot = 1; } } else blk = 1; } catch (e) {} if (TITLE_PIN_REST && b.classList.contains('done')) { rest = true; EV.on = false; return; } /* TITLE_PIN_REST: in a round, no frame loop */ if (TITLE_PIN_EVT) { if (hot || blk) EV.n = Math.max(EV.n, TITLE_PIN_EVT.burst); else if (--EV.n <= 0) { EV.on = false; return; } } /* TITLE_PIN_EVT: the burst runs out (it starts again while the title moves, is covered or waits for its font) */")
a = "new MutationObserver(function () { if (rest && !b.classList.contains('done')) { rest = false; requestAnimationFrame(tick); } })"
edit(H, a, "new MutationObserver(function () { if (rest && !b.classList.contains('done')) { rest = false; EV.on = true; if (TITLE_PIN_EVT) EV.n = TITLE_PIN_EVT.burst; requestAnimationFrame(tick); } else kick(); })")
a = "ro = new ResizeObserver(fix); ro.observe(b); [].forEach.call(b.children, function (k) { ro.observe(k); }); new MutationObserver(function () { [].forEach.call(b.children, function (k) { ro.observe(k); }); fix(); })"
edit(H, a, "ro = new ResizeObserver(TITLE_PIN_EVT ? function () { fix(); kick(); } : fix); ro.observe(b); [].forEach.call(b.children, function (k) { ro.observe(k); }); new MutationObserver(function () { [].forEach.call(b.children, function (k) { ro.observe(k); if (mk && k !== t) mk.observe(k, ko); }); fix(); kick(); })")
a = "/* (a layout change under it is cancelled before that frame is drawn) */ })();</script>"
edit(H, a, """/* (a layout change under it is cancelled before that frame is drawn) */
    if (TITLE_PIN_EVT) { ['resize', 'orientationchange', 'pageshow', 'scroll'].forEach(function (k) { addEventListener(k, kick, { passive: true }); }); document.addEventListener('visibilitychange', kick); b.addEventListener('scroll', kick, { passive: true }); if (window.visualViewport) visualViewport.addEventListener('resize', kick); try { if (document.fonts) { document.fonts.addEventListener('loadingdone', kick); document.fonts.ready.then(kick); } } catch (e) {} /* TITLE_PIN_EVT: what can move the title */
      if (window.MutationObserver) { mk = new MutationObserver(kick); mk.observe(H0, { attributes: true, attributeFilter: ['class', 'style'] }); mk.observe(b, { attributes: true, attributeFilter: ['style', 'hidden'] }); [].forEach.call(b.children, function (k) { if (k !== t) mk.observe(k, ko); }); } /* (html's classes and style, #boot's style, its children's class / style / hidden: the title's own letters and class are left out) */
      if (TITLE_PIN_EVT.safe) setInterval(function () { if (EV.on || rest || document.hidden) return; requestAnimationFrame(function () { setTimeout(function () { try { if (EV.on || rest || !b.classList.contains('fontOk') || b.classList.contains('done') || cov()) return; if (y0 === null || (TITLE_PIN_IW ? iw : innerWidth) !== w0) { kick(); return; } EV.safe++; var y = t.getBoundingClientRect().top - off, d = Math.round((y0 - y) * 2) / 2; if (d !== off) { off = d; t.style.translate = d ? '0 ' + d + 'px' : ''; EV.miss++; EV.mt = Math.round(performance.now()); kick(); } } catch (e) {} }, 0); }); }, TITLE_PIN_EVT.safe); } /* TITLE_PIN_EVT: the slow safety read (just after a frame: that frame's ResizeObserver has had its go) */ })();</script>""")

# ---------- SCALE_STEADY hold: 5 min ----------
L = 'src/js/gm-loop.js'
a = "const SCALE_STEADY = { skip: 20, n: 90, min: 30, k: .75, d: .04, hold: 600000, worse: .5, max: 30000, gap: 10000, cap: 600, esc: 1500, own: false };"
edit(L, a, "const SCALE_STEADY = { skip: 20, n: 90, min: 30, k: .75, d: .04, hold: 300000, worse: .5, max: 30000, gap: 10000, cap: 600, esc: 1500, own: false }; /* v1.47 (Neil 19 Dec, \"Do 4\"): hold 5 min after a no-gain step (was 10 min, 600000); own stays false (Neil 3 Dec: every late frame counts) */")

# ---------- PR_UNDER ----------
M = 'src/js/gm-home.js'
a = "__SP.PTX = () => ((() => {\n"
edit(M, a, """const PR_UNDER = true; /* PR_UNDER (perf agent v1.47, Neil 19 Dec "Do 4"): Play's crest: the play resolution's drawing-buffer resize (applyPendingPR, ~40 ms in a frame on the slow tablet, where the home view had stepped to a different render scale than play) is done as soon as the crest covers the screen (from 82% of its close, ~460 ms in: the crest at full size in the middle since 80%, the paper closed round it inside its rim), in the ~140 ms before the round is swapped in under it (600 ms), instead of in the swap's frame (with the hole start's own work). The home screen behind the crest changes nothing before that (it is covered), and the cover opens on frames drawn at the play scale (as before: two frames after the swap). The level is the one setHome(false) picks (MENU.pr, else GLMAX); setHome(false) then finds it already set. false = as v1.46 (the resize in the swap's frame) */
function prUnder() { if (!PR_UNDER || PR_FORCE || !MENU.on || !BOOT.on || !PTX.busy) return; const p = MENU.pr || GLMAX; if (!p || p === glPR) return; SC.pending = p; applyPendingPR(); SC.hist.length = 0; if (PR_REMEMBER) try { localStorage.setItem('tp_pr', String(glPR)); } catch (e) {} } /* PR_UNDER: as setHome(false) + the next frame's applyPendingPR would (the play level saved, the frame history cleared), under the closed crest */
__SP.PTX = () => ((() => {
""")
a = "{ a: -RIM, tw: 26, o: 1 }], 560); /* the paper closes round the crest, then shuts behind it */"
edit(M, a, a + " if (PR_UNDER) try { const b0 = o.querySelector('.bl'), an = b0 && b0.getAnimations()[0], chk = () => { if (!busy) return; const t = an.currentTime; if (t != null && t >= 560 * .82) { try { prUnder(); } catch (e) { console.error(e); } } else if (an.playState === 'running') requestAnimationFrame(chk); }; if (an) requestAnimationFrame(chk); } catch (e) {} /* PR_UNDER: from 82% of the close (the crest in the middle at full size since 80%, the paper round it inside its rim) nothing behind shows: the play resolution then, in the frame being drawn */")

# ---------- CARD_SPLIT ----------
S = 'src/js/gm-shot.js'
a = "function finishShot() {\n"
edit(S, a, """const CARD_SPLIT = true; /* CARD_SPLIT (perf agent v1.47, Neil 19 Dec "Do 4": finishShot ~13 ms at a time in his slow-tablet ?prof log, 12 times as a frame and 8 as a timer, a dropped frame each time; at 4x CPU here its largest parts were resFit's forced style + layout of the card just shown (13-29 ms at 4x), the next shot's set-up (cartDrop + setupShotSliced's first slice, 5-12 ms) and the camera / preview start): (1) the shot card's sub line (Shot n, the club, TITLE_CHIP's row), its lie line and their fit (resFit) are put in with CARD_SHOT's other pieces while the card is still hidden and laid out off-screen, so finishShot finds them done and reads no layout; anything different (a holed ball, a gimme, a changed size or class) and it writes and fits them as before; (2) where it still fits (holed, water), 'resulting' / 'flying' are set before the fit, so the card's styles are worked out once, not twice; (3) a plain shot card's tail (the next shot's set-up, the camera glide, the preview, the coach flag) runs as its own task just after the frame the card first shows in (requestAnimationFrame, then a 0 ms timer), in the same order; until it runs the camera holds (TUT_CAM_HOLD's hold) and the HUD stays as the flight left it (HUD_HOLD), as they do while the set-up's slices run; a tap on the card (its buttons' handler) runs it first if it hasn't run yet. Not split: holed, water / OB, putts and chips that finish on the green (no card), the tutorial, multiplayer, the pin-cam handoff. The card is the same, shown at the same moment. false = as v1.46 */
const CSP = { f: null, S: null, tok: 0, sub: null, pS: null, key: '', at: null, held: false };
const shotSub = S => `Shot ${G.stroke} · ${S.putt ? 'Putt' : (['chip', 'pitch', 'flop', 'sand'].includes(G.mode) ? '' : (S.shapeAct || S.shape) + ' · ') + club().name + (G.mode !== 'full' ? ' ' + MODES[G.mode].name : '')}` + (!LIE_LINE && S.lieLoss >= 1 ? ` · lie cost ${S.lieLoss} yds` : ''); /* CARD_SPLIT: finishShot's sub line for a shot that isn't in (the same string; if it ever differs, finishShot writes its own) */
function cspSubDom(e, txt, holed) { e.textContent = txt; e.classList.remove('rsRow'); if (TITLE_CHIP && !holed) { const m = e.textContent.match(/^Shot (\\d+) · (.*)$/); if (m) { e.textContent = ''; const n = document.createElement('span'); n.className = 'rsN'; n.textContent = 'Shot ' + m[1]; const t = document.createElement('span'); t.className = 'rsT'; t.textContent = m[2]; const z = document.createElement('i'); z.className = 'rsZ'; e.classList.add('rsRow'); e.append(n, t, z); } } } /* CARD_SPLIT: finishShot's sub line DOM (v1.19 TITLE_CHIP's row), the same nodes */
function cspKey() { const r = $('#result'), A = RECT.app; return [r.classList.contains('noWord'), r.classList.contains('final'), r.classList.contains('round'), app.classList.contains('resBig'), A ? A.width + 'x' + A.height : '', UIS.s || 1, document.documentElement.className].join('|'); } /* CARD_SPLIT: what the sub line's fit depends on (no layout read) */
function cspPre(S, r) { CSP.sub = null; CSP.pS = null; try { const e = $('#resSub'), sub = shotSub(S); r.classList.toggle('noWord', !!CARD_NO_LIE); cspSubDom(e, sub, false); const lc = $('#resLie'); if (lc) { const on = LIE_LINE && S.lieLoss >= 1; lc.hidden = !on; lc.textContent = on ? `Lie cost ${S.lieLoss} yds` : ''; } resFit(); CSP.sub = sub; CSP.pS = S; CSP.key = cspKey(); CSP.at = [e.firstChild, e.lastChild, e.style.fontSize]; } catch (er) { CSP.sub = null; console.error(er); } } /* CARD_SPLIT: the sub line, the lie line and their fit, in the hidden card laid out off-screen (CARD_SHOT's last step) */
function cspSub(S, sub, holed) { const e = $('#resSub'), a = CSP.at, ok = !holed && CSP.sub === sub && CSP.pS === S && !!a && e.firstChild === a[0] && e.lastChild === a[1] && e.style.fontSize === a[2] && CSP.key === cspKey(); CSP.sub = null; CSP.pS = null; return ok; } /* CARD_SPLIT: the sub line already there, fitted, for this card */
function cspSplit(S, holed, water, tdip, tcard, tHole, lie) { return !holed && !water && !tdip && !tcard && !tHole && !TUT_ON && !window.__mpIn && !RES_QUIET && !$('#result').hidden && !(S.putt || (lie === 'green' && ['chip', 'pitch', 'flop', 'sand'].includes(G.prev && G.prev.mode))) && !(PC_HANDOFF && S.pc && S.pc.on && !S.pc.skip); } /* CARD_SPLIT: a plain shot card on show */
function cspDefer(S, f) { const k = ++CSP.tok; CSP.f = f; CSP.S = S; requestAnimationFrame(() => setTimeout(() => { if (CSP.tok === k) cardSplitFlush(); }, 0)); } /* CARD_SPLIT: after the frame the card first shows in */
function cspRel() { if (!CSP.held) return; CSP.held = false; G.camHold = false; HUD_HOLD = Math.max(0, HUD_HOLD - 1); } /* CARD_SPLIT: the gap's holds off */
function cardSplitFlush() { const f = CSP.f; if (!f) return; CSP.f = null; if (G.shot !== CSP.S || G.view !== 'result' || MENU.on) { cspRel(); return; } try { f(); } catch (e) { cspRel(); console.error(e); } } /* CARD_SPLIT: the tail now (its own task, or first thing in a tap on the card) */
function finishShot() {
""")
a = "if (P.k === 3) { b.innerHTML = P.btns; P.at.btns = [b.firstElementChild, b.lastElementChild]; P.k = 4; } /* the button(s) */"
edit(S, a, "if (P.k === 3) { b.innerHTML = P.btns; P.at.btns = [b.firstElementChild, b.lastElementChild]; P.k = 4; if (CARD_SPLIT) cspPre(S, r); } /* the button(s) */ /* (CARD_SPLIT: and the sub line, fitted) */")
a = "$('#resSub').textContent = holed ? `${ACE ?"
edit(S, a, "const subT = holed ? `${ACE ?")
a = " : ''); $('#resSub').classList.remove('rsRow'); if (TITLE_CHIP && !holed) { const e = $('#resSub'), m = e.textContent.match("
edit(S, a, " : ''); const subPre = !!(CARD_SPLIT && cspSub(S, subT, holed)); /* CARD_SPLIT: already there and fitted */ if (!subPre) { $('#resSub').textContent = subT; $('#resSub').classList.remove('rsRow'); } if (TITLE_CHIP && !holed && !subPre) { const e = $('#resSub'), m = e.textContent.match(")
a = "lc.hidden = !on; lc.textContent = on ? `Lie cost ${S.lieLoss} yds` : ''; } } /* v0.92 LIE_LINE: its own line */"
edit(S, a, "lc.hidden = !on; const lt = on ? `Lie cost ${S.lieLoss} yds` : ''; if (!CARD_SPLIT || lc.textContent !== lt) lc.textContent = lt; } } /* v0.92 LIE_LINE: its own line */ /* (CARD_SPLIT: the same text is left as it is) */")
a = "{ $('#result').hidden = false; resFit(); /* v0.92 LIE_LINE */ app.classList.add('resulting');"
edit(S, a, "{ $('#result').hidden = false; if (CARD_SPLIT) { app.classList.add('resulting'); if (!(tcard && TUT_DIP_HUD)) app.classList.remove('flying'); } /* CARD_SPLIT: the classes first, so a fit below works the styles out once (as below, where they were set) */ if (!(CARD_SPLIT && subPre)) resFit(); /* v0.92 LIE_LINE */ /* (CARD_SPLIT: fitted already) */ app.classList.add('resulting');")
a = "  if (holed) { G.ball = { u: PIN.u, v: PIN.v }; G.lie = 'green'; }\n"
edit(S, a, "  const tail = () => { if (spl) cspRel(); /* CARD_SPLIT: the next shot's set-up, the camera, the preview (a plain shot card: after the card's first frame; until then the camera holds where the flight left it and the HUD stays as it is, as they do while the set-up runs) */\n  if (holed) { G.ball = { u: PIN.u, v: PIN.v }; G.lie = 'green'; }\n")
a = "  if (!water && !holed && lie !== 'green' && !G.aimed) { G.coachAim = true; }\n"
edit(S, a, "  if (!water && !holed && lie !== 'green' && !G.aimed) { G.coachAim = true; } };\n  if (spl) cspDefer(S, tail); else tail(); /* CARD_SPLIT */\n")
a = "if (tcard) tdip = true; /* TUT_SHOT_CARD: from here on as under the dip: the next shot isn't set up where the ball stopped, the camera holds, the HUD stays down */ G.view = 'result';"
edit(S, a, "if (tcard) tdip = true; /* TUT_SHOT_CARD: from here on as under the dip: the next shot isn't set up where the ball stopped, the camera holds, the HUD stays down */ G.view = 'result'; const spl = !!(CARD_SPLIT && cspSplit(S, holed, water, tdip, tcard, tHole, lie)); if (spl) { G.camHold = true; HUD_HOLD++; CSP.held = true; } /* CARD_SPLIT: a plain shot card: its tail after the card's first frame; till then the camera holds (TUT_CAM_HOLD's hold: no glide yet, no shot line) and the HUD stays as the flight left it (the set-up's own HUD hold) */")
a = "const a = b.dataset.a; if (TUT_SHOT_CARD && a === 'next' && tutCardGo()) return;"
edit(S, a, "const a = b.dataset.a; if (CARD_SPLIT) cardSplitFlush(); /* CARD_SPLIT: the shot's tail first, if it hasn't run */ if (TUT_SHOT_CARD && a === 'next' && tutCardGo()) return;")

# ---------- BUILD ----------
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.47'", s, count=1)
if s2 != s: f.write_text(s2)
