#!/usr/bin/env python3
"""HOME_FIX test switch (OFF without ?homefix) and PROF_HOME_WHEN (?prof only). Neil's slow tablet (Adreno 619, 800x1106 @1.5): 21-31% of the home
screen's pictures come late, tagged 'browser 30-140 ms' (the page's own work, not our script), in the seconds after the titles hand over and at course
switches. Traced on the test machine (no GPU: it cannot show the chip's cost) at the tablet's size, 4x CPU:
(1) TITLE_PIN never settles on tablet-sized screens. #boot is drawn larger there (html.uiS: scale var(--ui), 1.187 at 800 px), the pin measures the
    title on screen and corrects it with a translate inside #boot, which the scale multiplies: the correction overshoots, the next read undoes half a
    pixel of it, and the title's translate flips between two values (0 -18px / 0 -18.5px) on every refresh, for as long as the home screen is up. Each
    flip is a style write, keeps the pin's own read (a forced layout) going every refresh (TITLE_PIN_EVT's 'an idle home screen: nothing per frame' is
    lost), and marks HOME_BAND_CULL's band as moved, so hbcRead re-reads it strictly (getAnimations of all of #boot, two getComputedStyle, two rects)
    on every drawn picture: 70 forced style recalcs in 4.3 s of idle home, 93 ms of 4x-CPU time. With ?homefix the pin divides by #boot's drawn scale
    (its rect's width over its layout width): one correction, then still. On phones (scale 1) the arithmetic is the same numbers either way.
    SEEN: with ?homefix the title stops shifting by 0.6 px every refresh and rests at one of the two places it flips between now.
(2) The titles' backdrop (#intro .ibg, full screen, with its 1120 px ray wheel) is painted into #intro's own layer until the hand-off, where its fade
    (opacity .55 s) gives it a layer of its own: both are painted again, whole (45 tiles: the backdrop 20, the rays 25), in the hand-off's first frame.
    With ?homefix the backdrop has its layer from the start (will-change: opacity): nothing of it is painted at the hand-off. The same pixels.
PROF_HOME_WHEN (?prof): the home pictures and the late ones by how long the home screen had been up (first second / 1-3 s / 3-6 s / later), the late
ones just after a course change, the page's own work before a picture in each, and the title pin's reads and moves."""
import os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def patch(rel, pairs):
    p = os.path.join(R, rel); s = open(p, encoding='utf-8').read(); s0 = s
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (rel, s.count(a), a[:90]); s = s.replace(a, b)
    if s != s0: open(p, 'w', encoding='utf-8').write(s)
patch('src/index.html', [
    ("const INTRO_RAYS_GPU = true; if (INTRO_RAYS_GPU) document.documentElement.classList.add('raysGpu');",
     "const INTRO_RAYS_GPU = true; if (INTRO_RAYS_GPU) document.documentElement.classList.add('raysGpu'); const HOME_FIX = /[?&]homefix\\b/.test(location.search); /* HOME_FIX (v2.73, a test switch, OFF without ?homefix): the home title's pin allows for #boot's drawn scale on tablets (it flipped the title by half a pixel every refresh), and the titles' backdrop has its own layer from the start (nothing of it painted again at the hand-off) */ if (HOME_FIX) document.documentElement.classList.add('homeFix');"),
    ("@keyframes iSpinT{to{transform:translate(-50%,-50%) rotate(360deg)}} /* INTRO_RAYS_GPU */",
     "@keyframes iSpinT{to{transform:translate(-50%,-50%) rotate(360deg)}} /* INTRO_RAYS_GPU */html.homeFix #intro .ibg{will-change:opacity} /* HOME_FIX: its own layer before its fade at the hand-off, not from it */"),
    ("var EV = { on: true, n: TITLE_PIN_EVT ? TITLE_PIN_EVT.burst : 0, miss: 0, safe: 0, kicks: 0 };",
     "var EV = { on: true, n: TITLE_PIN_EVT ? TITLE_PIN_EVT.burst : 0, miss: 0, safe: 0, kicks: 0, reads: 0, moves: 0 }; /* (reads, moves: PROF_HOME_WHEN) */"),
    ("var y0 = null, off = 0, w0 = innerWidth, H0 = document.documentElement, lob = null, cov = function",
     "var TPK = typeof HOME_FIX !== 'undefined' && HOME_FIX, sk = function () { if (!TPK) return 1; var w = b.offsetWidth, r = w ? b.getBoundingClientRect().width / w : 1; return r > 0 ? r : 1; }; /* HOME_FIX: #boot's drawn scale (html.uiS: var(--ui)); the title's translate is inside it, its rect is on screen. 1 without ?homefix: the same numbers as before */ var y0 = null, off = 0, w0 = innerWidth, H0 = document.documentElement, lob = null, cov = function"),
    ("var y = t.getBoundingClientRect().top - off; if (y0 === null) { y0 = y; hot = 1; } var d = Math.round((y0 - y) * 2) / 2; if (d !== off) { off = d; t.style.translate = d ? '0 ' + d + 'px' : ''; hot = 1; } } else blk = 1;",
     "var k = sk(), y = t.getBoundingClientRect().top - off * k; EV.reads++; if (y0 === null) { y0 = y; hot = 1; } var d = Math.round((y0 - y) / k * 2) / 2; if (d !== off) { off = d; t.style.translate = d ? '0 ' + d + 'px' : ''; hot = 1; EV.moves++; } } else blk = 1;"),
    ("var y = t.getBoundingClientRect().top - off, d = Math.round((y0 - y) * 2) / 2; if (d !== off) { off = d; t.style.translate = d ? '0 ' + d + 'px' : ''; } } } catch (e) {} }, ro = new ResizeObserver",
     "var k = sk(), y = t.getBoundingClientRect().top - off * k, d = Math.round((y0 - y) / k * 2) / 2; if (d !== off) { off = d; t.style.translate = d ? '0 ' + d + 'px' : ''; EV.moves++; } } } catch (e) {} }, ro = new ResizeObserver"),
    ("EV.safe++; var y = t.getBoundingClientRect().top - off, d = Math.round((y0 - y) * 2) / 2; if (d !== off) {",
     "EV.safe++; var k = sk(), y = t.getBoundingClientRect().top - off * k, d = Math.round((y0 - y) / k * 2) / 2; if (d !== off) { EV.moves++;"),
])
patch('src/js/gm-prof.js', [
    ("if (Hp.pf !== P.last) Hp.ld = 0; /* (the frame before wasn't a home one) */",
     "if (Hp.pf !== P.last) { Hp.ld = 0; Hp.st = now; /* PROF_HOME_WHEN: the home screen came up */ } /* (the frame before wasn't a home one) */"),
    ("if (Hp.ld) { const d = now - Hp.ld; Hp.dd.push(d);",
     "if (Hp.ld) { const d = now - Hp.ld; Hp.dd.push(d); { /* PROF_HOME_WHEN (v2.73) */ const ag = now - (Hp.st || now), wi = ag < 1000 ? 0 : ag < 3000 ? 1 : ag < 6000 ? 2 : 3, W = Hp.w || (Hp.w = { n: [0, 0, 0, 0], l: [0, 0, 0, 0], pm: [0, 0, 0, 0], sw: 0 }); W.n[wi]++; W.pm[wi] += pm || 0; if (d > due + .75 * iv) { W.l[wi]++; if (wi && now - holeAt < 1500) W.sw++; } }"),
    (" · a spare one avg ${f1(av(Hp.jsS))} p95 ${f1(pct(Hp.jsS, .95))}`); if (Hp.worst.length)",
     " · a spare one avg ${f1(av(Hp.jsS))} p95 ${f1(pct(Hp.jsS, .95))}`); if (Hp.w) { const W = Hp.w, T = window.__tpEv || {}, wl = i => `${W.l[i]} of ${W.n[i]}`, wp = i => W.n[i] ? f1(W.pm[i] / W.n[i]) : '-'; let hb = '?', hf = false; try { hb = HBW.n.reads; hf = !!HOME_FIX; } catch (e) {} /* PROF_HOME_WHEN (v2.73) */ L.push(`  when (PROF_HOME_WHEN: late pictures by how long the home screen had been up): first second ${wl(0)} · 1-3 s ${wl(1)} · 3-6 s ${wl(2)} · later ${wl(3)} · of the late ones after the first second, ${W.sw} came within 1.5 s of a course change · the page's own work before a picture, avg ms, same split: ${wp(0)} · ${wp(1)} · ${wp(2)} · ${wp(3)}`, `  title pin: ${T.reads || 0} reads, ${T.moves || 0} moves this visit, ${Hp.n} home refreshes (a still title moves a handful of times; moves in the hundreds = it flips every refresh and never settles) · band re-read ${hb} times · ?homefix ${hf ? 'on' : 'off'}`); } if (Hp.worst.length)"),
])
print('HOME_FIX + PROF_HOME_WHEN applied')
