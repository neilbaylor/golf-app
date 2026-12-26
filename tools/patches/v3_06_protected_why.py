#!/usr/bin/env python3
"""v3.06: (a) ?prof: the frames in which the next hole's build may not run ("protected": 1000-1700 of a hole's ~1900 on Neil's
tablets, v3.00 / v3.01 reports) are counted by cause: swing / finger down / just touched / fly-over settle / confetti / fly-over start,
each with the view it happened in. (b) ?quickstart (a test link, OFF without it): after a hole that was NOT built at its swap,
the next hole's script steps start 1.5 s after the swap, as after a built one, not 4 s (SWAP_SETTLE); its trip to the chip still
waits 4 s (AHEAD_GPU). Was part of ?catchup, never tried on a tablet. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def sub(s, a, b):
    if b in s: return s
    assert s.count(a) == 1, (a[:70], s.count(a))
    return s.replace(a, b)
l = rd('js/gm-loop.js')
l = sub(l, "const ORDER_NEXT = true; /* (v3.05: its link is gone) */", "const ORDER_NEXT = true; /* (v3.05: its link is gone) */ const QUICK_START = /[?&]quickstart\\b/.test(location.search); /* QUICK_START (v3.06, ?quickstart, a test link, OFF without it): see SWAP_SETTLE's line below */")
l = sub(l, "(SWAP_SETTLE && (AHEAD_DELAY.w || AHEAD_ALL) ? Math.max(SWAP_SETTLE.ms, AHEAD_DELAY.ms) : AHEAD_DELAY.ms)", "(SWAP_SETTLE && ((AHEAD_DELAY.w && !QUICK_START) /* QUICK_START */ || AHEAD_ALL) ? Math.max(SWAP_SETTLE.ms, AHEAD_DELAY.ms) : AHEAD_DELAY.ms)")
l = sub(l, "on: 0, om: 0, dn: -1 };", "on: 0, om: 0, dn: -1, pw: {} /* (v3.06: protected frames by cause and view) */ };")
l = sub(l, "on: OR.on, om: OR.om, first: !OR.t0,", "on: OR.on, om: OR.om, pw: OR.pw, first: !OR.t0,")
l = sub(l, "OR.on = OR.om = 0; return o; }", "OR.on = OR.om = 0; OR.pw = {}; return o; }")
l = sub(l, "if (!W && !cm && !hm && !bz) { ordHeld(HD, W, 2); return; }", "if (!W && !cm && !hm && !bz) { ordHeld(HD, W, 2); if (SWAPP && ordNext() === HD) try { let cf = false, fl = false; try { cf = CONFETTI.on; fl = FLY.on; } catch (e) {} const y = SW.phase !== 'idle' ? 'swing ' + SW.phase : down ? 'finger down' : now - lastPtr <= 250 ? 'just touched' : now < FLY_CALM_AT ? 'fly-over settle' : cf && now - FB.cfAt < 1500 ? 'confetti' : fl && now - FB.flyAt < 800 ? 'fly-over start' : 'other', k = y + ' (' + (fl ? 'fly-over' : G.mode === 'putt' && G.view !== 'flight' ? 'putt' : G.view) + ')'; OR.pw[k] = (OR.pw[k] || 0) + 1; } catch (e) {} /* v3.06 (?prof): why */ return; }")
wr('js/gm-loop.js', l)
p = rd('js/gm-prof.js')
p = sub(p, "held ${h[0]} fr start wait, ${h[1]} chip wait, ${h[2]} protected,", "held ${h[0]} fr start wait, ${h[1]} chip wait, ${h[2]} protected${o.pw && Object.keys(o.pw).length ? ' [' + Object.keys(o.pw).sort((a, b) => o.pw[b] - o.pw[a]).slice(0, 6).map(k => k + ' ' + o.pw[k]).join(', ') + ']' : ''},")
p = sub(p, "return `  next hole first (ORDER_NEXT) ${ORDER_NEXT ? 'on' : 'off (?noorder)'} · holes played over 6 s:", "return `  next hole first (ORDER_NEXT) on · quick start after a late hole (QUICK_START, ?quickstart) ${QUICK_START ? 'on' : 'off'} · holes played over 6 s:")
wr('js/gm-prof.js', p)
c = rd('js/gm-course.js'); c = sub(c, "|swipe|nine|lean|", "|swipe|nine|quickstart|lean|"); wr('js/gm-course.js', c)
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.06: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.06'", h, count=1))
print('ok')
