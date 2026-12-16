# v1.12 TPTV_C (Neil 16 Dec: bring the TPTV updates back, picked C, the ticker): a line when the board moves in a big way
# (you take the lead / climb into the top 3 / get passed / someone else takes over), shown:
#   - only right after you tap away the card of a full shot (tee or fairway shot), when the ball isn't on or by the
#     green (40+ yds out); at most one a hole; a newer line replaces one still waiting
#   - just below the lie card (Neil: "just below the lie hud")
#   - in with a fade and a small rise, out the same way; up for 2.75 s ("only stay up for like 2.75s")
#   - toss it away (drag it sideways or up); tap it for the full leaderboard
#   - with a small sting: sting B, a soft two-note chime (SND_TPTV, follows the sound switch; Neil 16 Dec: "Sting B")
# TPTV_ON = false: none, as v1.11.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70], s.count(a)); p.write_text(s.replace(a, b))
SH = R / 'src/js/gm-shot.js'; SC = R / 'src/js/gm-scenery.js'; SJ = R / 'src/js/season.js'
edit(SH, "const SND_TICK = { v: .45, gap: 28 };", "const SND_TICK = { v: .45, gap: 28 };\nconst SND_TPTV = { v: .5 }; /* v1.12 (Neil 16 Dec: \"can we play a small sting when it appears\"): the TPTV ticker's sting (sound_v1_tptv B: a soft two-note chime); false = silent */")
edit(SC, "    tick() { if (!SND_TICK || !ac || !on || !armed || document.hidden ||",
 "    tptv() { if (!SND_TPTV || !ac || !on || document.hidden) return; go((c, o, t) => { N.tptv = (N.tptv || 0) + 1; const x = vox(c, o, SND_TPTV.v || .5, 3200, 0); [[1318.5, 0, .4], [987.8, .12, .6]].forEach(([f, d0, len]) => { const a = t + d0; [[1, .14], [2, .042]].forEach(([m, pk]) => { const s = c.createOscillator(), g = c.createGain(); s.type = 'sine'; s.frequency.value = f * m; s.connect(g); g.connect(x); g.gain.setValueAtTime(1e-4, a); g.gain.exponentialRampToValueAtTime(pk, a + .006); g.gain.exponentialRampToValueAtTime(1e-4, a + len); s.start(a); s.stop(a + len + .05); }); }); }); }, /* sound_v1_tptv B (v1.12, Neil 16 Dec: 'Sting B for the update'): a soft two-note chime, E6 then B5 */\n"
 "    tick() { if (!SND_TICK || !ac || !on || !armed || document.hidden ||")
edit(SJ, "const TPTV_ON = false; /* v961 (Neil 13 Dec: one came in as he was about to putt; \"let's just drop tptv updates for now\"). true = as v960 */",
 "const TPTV_ON = true; /* v1.12 (Neil 16 Dec: back, as the ticker, after a full shot's card only); v961 had dropped it (one came in as he was about to putt) */\n"
 "const TPTV_C = { ms: 2750, yds: 40 }; /* v1.12: up for ms; only when the ball is yds+ from the pin and off the green */\nlet tkPend = null, tkHole = '', tkObs = null;")
# the line waits for a full shot's card to go, instead of v960's calm timer
s = SJ.read_text()
m = re.search(r"  if \(!msg\) return; let n = 0; let calm = 0; const iv = setInterval\(.*?\}, 500\); \} const TK_CALM = 5, TK_JIT = 1000;", s, re.S)
if m:
    s = s.replace(m.group(0), "  if (!msg) return; tkPend = { who, msg }; tkArm(); } /* v1.12 TPTV_C: it waits for a full shot's card to be tapped away (tkArm) */ const TK_CALM = 5, TK_JIT = 1000;")
    SJ.write_text(s)
else:
    assert 'tkPend = { who, msg }; tkArm();' in s
edit(SJ, "function showTicker(who, msg) {",
 "function tkArm() { if (tkObs) return; const rs = document.getElementById('result'); if (!rs || typeof MutationObserver === 'undefined') return; let was = rs.hidden; tkObs = new MutationObserver(() => { const h = rs.hidden; if (h === was) return; was = h; if (h) tkTry(); }); tkObs.observe(rs, { attributes: true, attributeFilter: ['hidden'] }); } /* v1.12 TPTV_C: watch the shot card go */\n"
 "function tkTry() { if (!TPTV_ON || !tkPend || !liveOk() || S.live.po) return; let ok = false, key = ''; try { const sh = G.shot; key = `${S.live.k}:${HOLE_N}`; ok = sh && !sh.putt && (sh.mode || 'full') === 'full' && !sh.holed && tkHole !== key && !/green|fringe/.test(lieAt(G.ball.u, G.ball.v) || '') && Math.hypot(PIN.u - G.ball.u, PIN.v - G.ball.v) >= TPTV_C.yds; } catch (e) { ok = false; } if (!ok) return;\n"
 "  const p = tkPend; setTimeout(() => { const rs = document.getElementById('result'); if (!tkPend || tkPend !== p || !liveOk() || (rs && !rs.hidden) || (typeof G !== 'undefined' && G.view === 'flight') || document.getElementById('app')?.classList.contains('droning')) return; tkPend = null; tkHole = key; showTicker(p.who, p.msg); }, 650); } /* v1.12 TPTV_C: right after a full shot's card, off the green, once a hole */\n"
 "function showTicker(who, msg) {")
# placement, transitions, toss, tap, sting
s = SJ.read_text()
a = s.index("function showTicker(who, msg) {"); b = s.index("\nfunction mountCss()", a)
new = ("function showTicker(who, msg) { mountCss(); if (panel) panel.hidden = true; document.querySelectorAll('.seaTk').forEach(x => x.remove()); const t = document.createElement('div'); t.className = 'seaTk'; t.setAttribute('role', 'status'); t.innerHTML = `<span class=\"tv sea-dsp\">TPTV</span><span class=\"msg\"><img src=\"${face(who)}\" alt=\"\"><span>${esc(msg)}</span></span>`;\n"
 "  const lr = $('#lie')?.getBoundingClientRect(), r = $('#player')?.getBoundingClientRect(); const y = lr && lr.height ? lr.bottom + 8 : (r ? r.bottom + 24 : 100); t.style.top = Math.round(y) + 'px'; document.body.appendChild(t); /* v1.12: just below the lie card */\n"
 "  try { if (typeof SND !== 'undefined' && SND.tptv) SND.tptv(); } catch (e) {} /* v1.12: the sting */\n"
 "  let gone = false, x0 = 0, y0 = 0, dx = 0, dy = 0, t0 = 0, drag = false, moved = false; const out = (fx, fy) => { if (gone) return; gone = true; clearTimeout(to); if (fx != null) { t.style.transition = 'opacity .25s,transform .25s'; t.style.transform = `translate(${fx}px,${fy}px)`; t.style.opacity = '0'; } else { t.classList.remove('on'); t.classList.add('out'); } setTimeout(() => t.remove(), 400); };\n"
 "  const to = setTimeout(() => { if (!drag) out(); }, TPTV_C.ms); requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add('on')));\n"
 "  t.addEventListener('pointerdown', e => { if (gone) return; drag = true; moved = false; x0 = e.clientX; y0 = e.clientY; dx = dy = 0; t0 = performance.now(); t.style.transition = 'none'; try { t.setPointerCapture(e.pointerId); } catch (er) {} e.stopPropagation(); });\n"
 "  t.addEventListener('pointermove', e => { if (!drag || gone) return; dx = e.clientX - x0; dy = Math.min(0, e.clientY - y0); if (Math.abs(dx) > 6 || dy < -6) moved = true; t.style.transform = `translate(${dx}px,${dy}px)`; t.style.opacity = String(Math.max(.2, 1 - Math.max(Math.abs(dx), -dy) / 260)); e.stopPropagation(); });\n"
 "  const up = e => { if (!drag || gone) return; drag = false; e.stopPropagation(); const dt = Math.max(1, performance.now() - t0), v = Math.max(Math.abs(dx), -dy) / dt; if (!moved) { out(); try { openSheet(); } catch (er) {} return; } if (Math.abs(dx) > 70 || dy < -40 || v > .5) { const W = innerWidth; return out(Math.abs(dx) >= -dy ? Math.sign(dx || 1) * W : 0, Math.abs(dx) >= -dy ? dy : -160); } t.style.transition = 'opacity .2s,transform .2s'; t.style.transform = ''; t.style.opacity = ''; if (performance.now() - t0 > TPTV_C.ms) setTimeout(() => out(), 400); };\n"
 "  t.addEventListener('pointerup', up); t.addEventListener('pointercancel', up); t.addEventListener('click', e => e.stopPropagation()); } /* v1.12 TPTV_C: fade + rise in and out, toss it away, tap for the full leaderboard */")
s = s[:a] + new + s[b:]
SJ.write_text(s)
edit(SJ, "transform:translateY(-8px);transition:opacity .3s,transform .3s,top .25s;pointer-events:none;",
 "transform:translateY(10px);transition:opacity .35s,transform .35s;pointer-events:auto;touch-action:none;cursor:pointer;")
s = SJ.read_text()
if ".seaTk.out{" not in s:
    s = s.replace(".seaTk.on{opacity:1;transform:none}", ".seaTk.on{opacity:1;transform:none}.seaTk.out{opacity:0;transform:translateY(-10px)} /* v1.12: out the same way: a fade and a small rise */", 1)
    SJ.write_text(s)
H = R / 'src/index.html'; H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.12'", H.read_text()))
print('v1_12_tptv_ticker: ok')
# a test handle: SEASON.tk(who, msg) queues a line as a board move would
edit(SJ, "window.SEASON = { get s() { return S;", "window.SEASON = { tk: (w, m) => { tkPend = { who: w, msg: m }; tkArm(); }, /* (v1.12: test handle) */ get s() { return S;")
print('v1_12 tk handle: ok')
