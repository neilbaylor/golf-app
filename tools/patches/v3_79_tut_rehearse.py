#!/usr/bin/env python3
r"""v3.79, ?tutreh test link (off by default): the tutorial's first spotlight rehearsed for real (Neil 29 Dec 13:11, "we also
still have a small hitch on first tutorial shot sometimes as the overlay fades in the first time ... it even happens on my
super fast desktop"; 13:21 "yes"). His M4 Max ?prof log: one 217 ms gap as the fly-over lands and the spotlight comes in,
2 ms of our script in it. v3.22's rehearsal (dimWarm) draws a 3-px piece with the filter and a 4-px mask; the real step puts
the filter on the HUD's own pieces (tilted, rounded, shadowed), a full-screen masked layer, the chalk ring and the finger.
With the link: once the fly-over camera has stopped for the welcome card and the crest wipe is gone, and before the card is
shown (nothing moves then), the HUD is put in place at 1.2% opacity with the real dim(['dial']), spotlight, ring and finger
at 1.2% too, for at least TUT_REH.fr frames (a stalled chip holds the frames back, so it waits for it); then all is put
back and the card comes up. ?prof says how long it took and its longest frame. dimWarm is not run with it.
I can't measure the gain here (no graphics chip). Idempotent."""
import re, os, json
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
E = lambda code: json.dumps(code)[1:-1]
def one(s, a, b, enc=lambda x: x):
    a, b = enc(a), enc(b)
    if b in s: return s
    assert s.count(a) == 1, (s.count(a), a[:80]); return s.replace(a, b)
s = rd('js/gm-flags.js'); A = "const TUT_SPOT_EASE = "
if 'const TUT_REH' not in s:
    assert s.count(A) == 1; wr('js/gm-flags.js', s.replace(A, "const TUT_REH = /[?&]tutreh\\b/.test(location.search) ? { fr: 10, ms: 220, max: 2000, op: .012, wipe: 1800 } : null; /* ?tutreh test link (v3.79, Neil 29 Dec 13:21; tools/patches/v3_79_tut_rehearse.py): the tutorial's first spotlight drawn for real, nearly invisible, before the welcome card. fr / ms: at least this many frames and ms; max: at most ms; op: its opacity; wipe: ms it waits for the crest wipe to go */\n" + A))
t = rd('js/tut.js'); o = t
t = one(t, "  function dim(lit) { undim();", "  function dim(lit, reh) { undim();", E)
t = one(t, "requestAnimationFrame(() => { w.style.opacity = '1'; }); } /* TUT_SNAPPY: the spotlight eases in */", "requestAnimationFrame(() => { w.style.opacity = reh || '1'; }); } /* TUT_SNAPPY: the spotlight eases in (reh: TUT_REH's opacity) */", E)
t = one(t, "if (TUT_DIM_LEAN && !dimWarm.d) dimWarm();", "if (TUT_DIM_LEAN && !dimWarm.d && !(typeof TUT_REH !== 'undefined' && TUT_REH)) dimWarm();", E)
if E("function rehearse(now)") not in t:
    a = "  function card(html, wire) {"
    b = r"""  const RH = { st: 0 }; function rehearse(now) { /* TUT_REH (v3.79): true once the card may come up */
    const K = TUT_REH, op = String(K.op); if (RH.st === 9) return true;
    if (!RH.st) { if (!RH.t0) RH.t0 = now; const p = document.getElementById('ptx'); if (p && !p.hidden && now - RH.t0 < K.wipe) return false; /* (the crest wipe is still opening) */
      try { RH.st = 1; RH.t1 = RH.last = now; RH.n = RH.gap = 0; RH.put = []; for (const e of app.children) { if (!/^(top|bottom|pinMk|aimLbl|mid|ballView|coach)$/.test(e.id)) continue; const c = getComputedStyle(e); if (c.display === 'none') continue; RH.put.push([e, e.style.opacity, e.style.transform, e.style.transition, e.id === 'top' || e.id === 'bottom']); }
        for (const [e, , , , mv] of RH.put) { e.style.transition = 'none'; e.style.opacity = op; if (mv) e.style.transform = 'none'; } /* the HUD in its place, at op */
        RH.w = document.createElement('div'); RH.w.style.cssText = 'position:absolute;inset:0;pointer-events:none;opacity:' + op; root.appendChild(RH.w); void app.offsetWidth; dim(['dial'], op);
        const W = innerWidth, H = innerHeight, r = box('dial'); if (world) world.innerHTML = `<defs><mask id="tutM"><rect width="${W}" height="${H}" fill="#fff"/>${shape([W * .3, H * .3, W * .4, W * .4], 42, 0, 'fill="#000"')}</mask></defs><rect width="${W}" height="${H}" fill="rgba(24,36,22,.62)" mask="url(#tutM)"/>`;
        if (r) RH.w.innerHTML = `<svg class="tutRings" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible">${shape([r[0] + 2, r[1] + 2, r[2], r[3]], 18, 1, 'class="ring" fill="none" stroke="#1d2a1a" stroke-width="4" stroke-linecap="round"') + shape(r, 18, 1, 'class="ring" fill="none" stroke="#fffaf0" stroke-width="4" stroke-linecap="round"')}</svg><div class="note fing" style="left:${Math.round(r[0] + r[2] / 2)}px;top:${Math.round(r[1] + r[3] * .32)}px">${FINGER}</div>`; /* the chalk ring and the finger */
      } catch (e) { RH.err = String(e && e.message || e).slice(0, 90); rehOff(); RH.st = 9; return true; } return false; }
    if (RH.st === 1) { RH.n++; RH.gap = Math.max(RH.gap, now - RH.last); RH.last = now; if ((RH.n < K.fr || now - RH.t1 < K.ms) && now - RH.t1 < K.max) return false; RH.ms = now - RH.t1; rehOff(); RH.st = 2; return false; }
    if (RH.put) for (const [e, , , tr] of RH.put) e.style.transition = tr; RH.put = null; RH.st = 9; window.__tutReh = { ms: Math.round(RH.ms), wipe: Math.round(RH.t1 - RH.t0), n: RH.n, gap: Math.round(RH.gap) }; return true; }
  function rehOff() { try { undim(); if (RH.w) RH.w.remove(); RH.w = null; for (const [e, op, tf] of RH.put || []) { e.style.transition = 'none'; e.style.opacity = op; e.style.transform = tf; } void app.offsetWidth; } catch (e) { RH.err = String(e && e.message || e).slice(0, 90); } if (RH.err) window.__tutReh = { err: RH.err }; } /* (put back with no fade; their transitions a frame later) */
"""
    t = one(t, a, b + a, E)
t = one(t, "if (!tutW || !tutW.isConnected) tutW = welCard(); return; }", "if (typeof TUT_REH !== 'undefined' && TUT_REH && !tutW && !rehearse(now)) return; /* TUT_REH */ if (!tutW || !tutW.isConnected) tutW = welCard(); return; }", E)
if t != o: wr('js/tut.js', t)
s = rd('js/gm-prof.js'); a = "    try { lateLines(L); }"
if '__tutReh' not in s:
    assert s.count(a) == 1; wr('js/gm-prof.js', s.replace(a, "    if (TUT_REH) { const q = window.__tutReh; L.push(''); L.push('tutorial spotlight rehearsed (?tutreh): ' + (!q ? 'not run yet' : q.err ? 'failed: ' + q.err : `${q.ms} ms before the welcome card, ${q.n} frames, longest ${q.gap} ms, after ${q.wipe} ms of waiting for the wipe`)); } /* TUT_REH */\n" + a))
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.79: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.79'", h, count=1))
