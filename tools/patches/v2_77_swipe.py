#!/usr/bin/env python3
"""v2.76 swipe: a course switch on the home screen made cheaper, for the page and for the game. No BUILD bump.

What a switch costs today (Neil's tablets' ?prof reports, and Chrome traces on the test machine at 800x1106 @1.5, Android UA, 4x CPU; the test machine
has NO graphics chip, so nothing below is shown for a real one):
 - the ~265 ms 'waited' of every home swap is by design: homeTo's `hold: 260`, the sky dip's .24 s fade-in. The swap itself is 1-12 ms, the new hole's
   first frames send nothing new to the chip (no shader, no new texture or buffer: BOOT_REHEARSE covers every course), the old first hole is kept.
 - the page: the dip's fade gives #homeFade a layer, which forces .vigB and #boot::after (painted over it) into layers of their own (8 + 8 tiles
   painted), and when the fade ends #boot is painted again whole (16 tiles): 47-78 tiles and +5..10 / -5..10 layers a switch.
 - the title pin (TITLE_PIN_EVT): every class change on a child of #boot starts 30 frames of forced style + layout reads of the title. A switch has
   four (#homeFade +quick, +on, -on, -quick; #courses +-flipNow): 12-63 reads a switch (the fly-over's own seam dip, two every lap, the same), none of
   which ever finds the title moved (those classes only change an opacity, a transition and the crests' transition list).
 - the caddie's tee-shot set-up for the new hole (16-211 ms on the Mali tablet, up to 350 on the Adreno; not shown at home) starts in the swap frame
   and runs in the spare refreshes right under the dip's fade-out.

SWIPE_PIN (ON; ?noswipe = as v2.75): a class change on #homeFade that only adds or removes `on` / `quick`, or on #courses that only adds or removes
   `flipNow`, starts 2 frames of title reads instead of 30 (a read that finds the title moved starts the full burst as before; any size change under
   #boot still goes through the ResizeObserver, and the 2 s safety read is untouched). Same pixels: the title's place is whatever the same reads set.
SWIPE (?swipe, a test switch, OFF without it: it changes what the compositor keeps and when work runs):
   layers: #homeFade keeps its layer (will-change: opacity; a solid colour: no tiles), so .vigB and #boot::after keep theirs and nothing is painted
           again at a switch. Idle layers: #boot's own full-screen layer (16 tiles) gives way to the two vignette strips' (8 + 8).
   cad:    the home caddie set-up's slices wait `cad` ms after a home swap (the dip's fade-out), then run as before (same steps, same advice;
           Play or anything that needs it still finishes it at once: caddieSync; a round's frames never wait).
PROF_SWIPE (?prof): per home hole change, the 1.5 s after it: script ms (caddie's share), the page's own work, pictures, late ones, the worst gap,
   title-pin reads; and whether the kept layer and the quiet pin are on."""
import os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def patch(rel, pairs):
    p = os.path.join(R, rel); s = open(p, encoding='utf-8').read(); s0 = s
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (rel, s.count(a), a[:90]); s = s.replace(a, b)
    if s != s0: open(p, 'w', encoding='utf-8').write(s)
patch('src/index.html', [
    ("const HOME_FIX = !/[?&]nohomefix\\b/.test(location.search);",
     "const HOME_FIX = !/[?&]nohomefix\\b/.test(location.search); const SWIPE_PIN = /[?&]noswipe\\b/.test(location.search) ? null : { n: 2 }; /* SWIPE_PIN (v2.76; ?noswipe = as v2.75): the home title's pin reads the title for n frames, not a 30-frame burst, after a class change that cannot move it: #homeFade's on / quick (the sky dip: an opacity and its duration), #courses' flipNow (the crests' transition list). A read that finds it moved starts the full burst as before */ const SWIPE = /[?&]swipe\\b/.test(location.search) && !/[?&]noswipe\\b/.test(location.search) ? { cad: 300 } : null; /* SWIPE (?swipe, v2.76, a test switch, OFF without it): the sky dip's layer is kept (html.swipeL: nothing painted again at a course switch), and the home caddie set-up waits cad ms after a home swap (the dip's fade-out) */ if (SWIPE) document.documentElement.classList.add('swipeL');"),
    ("#boot .homeFade.on{opacity:1}",
     "#boot .homeFade.on{opacity:1}html.swipeL #boot .homeFade{will-change:opacity} /* SWIPE: the dip keeps its layer (a solid colour), so the vignettes over it keep theirs */"),
    ("ko = { attributes: true, attributeFilter: ['class', 'style', 'hidden'] };",
     "ko = { attributes: true, attributeFilter: ['class', 'style', 'hidden'] }; var SPQ = typeof SWIPE_PIN !== 'undefined' && SWIPE_PIN ? { homeFade: ['on', 'quick'], courses: ['flipNow'] } : null, spz = function (c, s) { return String(c || '').split(/\\s+/).filter(function (x) { return x && s.indexOf(x) < 0; }).sort().join(' '); }; if (SPQ) { ko.attributeOldValue = true; EV.quiet = 0; } /* SWIPE_PIN: the classes that cannot move the title, by element id */"),
    ("mk = new MutationObserver(kick);",
     "mk = new MutationObserver(SPQ ? function (rs) { var q = true; for (var i = 0; i < rs.length && q; i++) { var r = rs[i], g = r.target, s = g && SPQ[g.id]; q = !!s && r.attributeName === 'class' && spz(r.oldValue, s) === spz(g.className, s); } if (!q) { kick(); return; } EV.quiet++; EV.n = Math.max(EV.n, SWIPE_PIN.n); if (!EV.on && !rest) { EV.on = true; requestAnimationFrame(tick); } } /* SWIPE_PIN: only those classes changed: a short look, not a burst */ : kick);"),
])
patch('src/js/gm-loop.js', [
    ("const HCG = { k: 0 };",
     "const HCG = { k: 0 }; const SWIPE_ST = { cad: 0, n: 0, held: 0 }; /* SWIPE (?swipe): until when the home caddie set-up waits after a home swap; swaps that set it, slices held (?prof) */ function swipeHeld() { if (!SWIPE_ST.cad) return false; if (performance.now() < SWIPE_ST.cad && MENU.on) { SWIPE_ST.held++; return true; } SWIPE_ST.cad = 0; return false; }"),
    ("if (CJ.g && (!_hd || !HCG.k)) cadSlice();",
     "if (CJ.g && (!_hd || !HCG.k) && !swipeHeld()) cadSlice();"),
    ("updateHUD(); MENU.t = .35;",
     "updateHUD(); if (typeof SWIPE !== 'undefined' && SWIPE && SWIPE.cad && CJ.g) { SWIPE_ST.cad = performance.now() + SWIPE.cad; SWIPE_ST.n++; } /* SWIPE: its slices after the dip's fade-out */ MENU.t = .35;"),
])
patch('src/js/gm-prof.js', [
    ("P.swaps = []; P.sw = null;",
     "P.swi = []; P.swc = null; /* PROF_SWIPE */ P.swaps = []; P.sw = null;"),
    ("Hp.pf = now; Hp.n++;",
     "Hp.pf = now; Hp.n++; { /* PROF_SWIPE (v2.76): the 1.5 s after each hole change on the home screen */ const T = window.__tpEv || {}; let S = P.swc; if (holeAt === now && P.swAt !== now) { P.swAt = now; S = P.swc = { h: b.hole, t: now, n: 0, js: 0, pm: 0, cad: 0, pic: 0, late: 0, worst: 0, lp: 0, r0: T.reads || 0, rd: 0 }; P.swi.push(S); if (P.swi.length > 60) P.swi.shift(); } if (S) { if (now - S.t > 1500) P.swc = null; else { S.n++; S.js += js; if (now > S.t) S.pm += pm || 0; S.cad += P.s.cad; S.rd = (T.reads || 0) - S.r0; if (drew && !cov) { if (S.lp) { const d = now - S.lp; S.pic++; if (d > due + .75 * iv) S.late++; if (d > S.worst) S.worst = d; } S.lp = now; } } } }"),
    ("/* PROF_SWAP (PROF_TRUE: the build's share) */",
     "/* PROF_SWAP (PROF_TRUE: the build's share) */ if (P.swi && P.swi.length) { /* PROF_SWIPE (v2.76) */ const W = P.swi, T = window.__tpEv || {}, md = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; }; let wc = '?', sp = false, so = false, st = { n: 0, held: 0 }; try { wc = getComputedStyle(document.getElementById('homeFade')).willChange; sp = !!SWIPE_PIN; so = !!SWIPE; st = SWIPE_ST; } catch (e) {} L.push('', `home course switches (PROF_SWIPE: the 1.5 s after each hole change on the home screen; the swap frame is in it): hole / refreshes / script ms (the caddie's share) / the page's own work ms / pictures / late ones / worst picture gap ms / title-pin reads`); W.slice(-16).forEach(s => L.push(`  ${String(s.h).padEnd(14)} ${pad(s.n, 4)} ${pad(Math.round(s.js), 5)} (${Math.round(s.cad)}) ${pad(Math.round(s.pm), 5)} ${pad(s.pic, 4)} ${pad(s.late, 3)} ${pad(Math.round(s.worst), 5)} ${pad(s.rd, 4)}`)); L.push(`  ${W.length} switches: usual script ${Math.round(md(W.map(s => s.js)))} ms (caddie ${Math.round(md(W.map(s => s.cad)))}) · page's own work ${Math.round(md(W.map(s => s.pm)))} ms · late pictures ${W.reduce((a, s) => a + s.late, 0)} of ${W.reduce((a, s) => a + s.pic, 0)}, in ${W.filter(s => s.late).length} of the switches · usual worst gap ${Math.round(md(W.map(s => s.worst)))} ms · title-pin reads a switch ${md(W.map(s => s.rd))}`, `  quiet title pin (SWIPE_PIN) ${sp ? 'on' : 'off (?noswipe)'}: ${T.quiet || 0} short looks, ${T.kicks || 0} full bursts, ${T.moves || 0} moves, ${T.miss || 0} found late by the safety read · ?swipe ${so ? 'on' : 'off'}: the dip's layer ${/opacity/.test(wc) ? 'kept (will-change: opacity)' : 'made at each dip'}, caddie set-up held after ${st.n} swaps (${st.held} slices put off)`); }"),
    ("a === 'reset') { P.cats = {};",
     "a === 'reset') { P.swi = []; P.swc = null; P.cats = {};"),
])
print('v2.76 swipe applied')
