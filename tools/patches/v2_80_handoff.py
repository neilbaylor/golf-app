#!/usr/bin/env python3
"""The hand-off from the opening titles to the home screen, cheaper for the browser (tablet: the late home pictures of the first second).

HAND_OFF (ON; ?nohandoff = as v2.75 for this tab): only things that leave every picture the same.
  1. `#intro.exit{cursor:default}` changed an INHERITED property on #intro, so the browser worked out the style of every one of
     the titles' ~360 elements again (the seven golfers' whole drawings) in the hand-off's first frame, for a mouse pointer that
     a touch screen never shows. Where there is no pointer to show (`hover:none`: phones, tablets) the cursor stays as it was
     and only the handful of elements that really change are restyled. With a mouse: as before.
  2. Once the titles' backdrop and the squares that don't fly have faded to nothing (0.3 s / 0.55 s), their animations (the
     rays, the hopping letters, ball, flag, squirrel, birds, crest) kept running, unseen, until the titles are removed about a
     second later: a restyle every frame for nothing. They are paused once they are fully transparent (introHush).
  3. `#intro.out{pointer-events:none}` (so taps reach the home screen while the emptied titles wait to be removed) is inherited
     too: all ~440 elements restyled again. When everything in the titles has already faded to nothing by then (the usual
     hand-off; checked at that moment, introGone), the titles' box is moved off the screen instead (a transform: not
     inherited), which lets the taps through the same way. If anything is still showing: as before.
HAND_OFF2 (OFF; ?handoff2 = on for this tab; Neil looks at the contact sheet first): cheaper, NOT the same pictures.
  1. The board's frame (dark fill, ink border, yellow ring, drop shadow) is one picture on its own layer from the start of the
     titles and fades out as a whole (opacity .4s), instead of its fill / border colour / shadows changing every frame
     (which painted the whole board area again every frame for 0.4 s).
  2. Each flying face's drawing sits on its own layer, so the corner and ring changing over the flight don't paint the drawing
     again every frame.
?prof: one line under the home screen's section (hand-off: ...)."""
import os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def edit(rel, pairs):
    p = os.path.join(R, rel); s = open(p, encoding='utf-8').read(); n = 0
    for old, new, mark in pairs:
        if mark in s: continue
        assert s.count(old) == 1, (rel, s.count(old), old[:70])
        s = s.replace(old, new); n += 1
    open(p, 'w', encoding='utf-8').write(s); print(rel, n, 'edits')


# ---- src/index.html: the two switches, the CSS
A = " if (HOME_FIX) document.documentElement.classList.add('homeFix');"
edit('src/index.html', [
    (A, A + " const HAND_OFF = !/[?&]nohandoff\\b/.test(location.search); /* HAND_OFF (v2.76, on; ?nohandoff = as v2.75 for this tab): the titles' hand-off to the home screen restyles a handful of elements, not the titles' whole ~360 (#intro.exit's cursor is inherited: left alone where no pointer is shown), and the titles' animations stop once what they move has faded to nothing (introHush). The same pictures, frame for frame */ if (HAND_OFF) document.documentElement.classList.add('handOff'); const HAND_OFF2 = /[?&]handoff2\\b/.test(location.search); /* HAND_OFF2 (v2.76, a test switch, OFF without ?handoff2; not the same pictures: Neil decides): the board's frame fades as one layer, and each flying face's drawing has its own layer */ if (HAND_OFF2) document.documentElement.classList.add('handOff2');",
     'const HAND_OFF = '),
    ("#intro.exit{cursor:default}",
     "#intro.exit{cursor:default}@media (hover:none){html.handOff #intro.exit{cursor:pointer}} /* HAND_OFF: no pointer to show, so no inherited change, so the titles' ~360 elements keep their style */",
     'html.handOff #intro.exit{cursor:pointer}'),
    ("#intro.out{opacity:0;pointer-events:none}",
     "#intro.out{opacity:0;pointer-events:none}html.handOff #intro.out.og{pointer-events:auto;transform:translate(-300vw,0)} /* HAND_OFF: the emptied titles out of the taps' way without an inherited change (.og: everything in them had already faded to nothing, introGone) */",
     'html.handOff #intro.out.og'),
    ("#intro.exit .ig{background:transparent;border-color:transparent;box-shadow:none;transition:background .4s,border-color .4s,box-shadow .4s}",
     "#intro.exit .ig{background:transparent;border-color:transparent;box-shadow:none;transition:background .4s,border-color .4s,box-shadow .4s}"
     "html.handOff2 #intro .ig{background:transparent;border-color:transparent;box-shadow:none}html.handOff2 #intro.exit .ig{transition:none}"
     "html.handOff2 #intro .ig::before{inset:-4px;border-radius:14px;z-index:auto;box-sizing:border-box;background:#0d1226;border:4px solid var(--ink);box-shadow:0 0 0 3px #ffd23f,0 14px 40px rgba(0,0,0,.5);opacity:1;animation:none;transition:opacity .4s;will-change:opacity}"
     "html.handOff2 #intro.exit .ig::before{opacity:0}"
     "html.handOff2 #intro .ig::after{content:\"\";position:absolute;inset:7px;border-radius:8px;pointer-events:none;z-index:5;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.35) 48%,transparent 60%);background-size:260% 100%;background-position:120% 0;opacity:0}"
     "html.handOff2 #intro .ig.sweep::after{animation:iSweep 1.1s ease-out forwards} /* HAND_OFF2: the board's frame is ::before (one picture, its own layer, fades as a whole); the sweep moves to ::after */",
     'html.handOff2 #intro .ig::before'),
])

# ---- src/js/gm-home.js: the pause of what has faded out; the faces' drawing layer
A = "async function runIntro() {"
B = "el.classList.add('exit');"
C = "f.classList.add('fly');"
D = "el.classList.add('out');"
edit('src/js/gm-home.js', [
    (A, "const HANDOFF_ST = { n: 0, at: 0, cur: '', tries: 0, og: 0 }; /* HAND_OFF: for ?prof */\n"
        "function introHush(el, t0, k) { /* HAND_OFF: the titles' animations whose square (or the backdrop) has faded to nothing are paused: nothing of them can be seen, and each running one costs a restyle every frame until the titles are removed */\n"
        "  try { if (!el || !el.isConnected) return; const all = [...el.querySelectorAll('.ibg, .c:not(.face)')], dead = all.filter(e => getComputedStyle(e).opacity === '0'); HANDOFF_ST.tries = k + 1; HANDOFF_ST.cur = getComputedStyle(el).cursor;\n"
        "    for (const a of el.getAnimations({ subtree: true })) { const t = a.effect && a.effect.target; if (!t || a.playState !== 'running' || (typeof CSSTransition !== 'undefined' && a instanceof CSSTransition) || a._hush) continue; if (dead.some(d => d.contains(t))) { a._hush = 1; a.pause(); HANDOFF_ST.n++; } }\n"
        "    HANDOFF_ST.at = Math.round(performance.now() - t0); if (dead.length < all.length && k < 6) setTimeout(() => introHush(el, t0, k + 1), 150); } catch (e) {} } /* (a fade still on its way, on a slow frame: looked at again) */\n"
        "function introGone(el) { /* HAND_OFF: true when nothing of the titles can be seen any more (frame, backdrop, Skip, every square and tag at zero) */\n"
        "  try { const g = el.querySelector('.ig'); if (!g || getComputedStyle(g).boxShadow !== 'none' || (HAND_OFF2 && getComputedStyle(g, '::before').opacity !== '0')) return false; for (const e of el.querySelectorAll('.ibg, .iskip, .c')) if (getComputedStyle(e).opacity !== '0') return false; HANDOFF_ST.og = 1; return true; } catch (e) { return false; } }\n"
        + A, 'function introHush('),
    (B, B + " if (HAND_OFF) { const hT = performance.now(); setTimeout(() => introHush(el, hT, 0), 600); } /* HAND_OFF */", 'introHush(el, hT, 0)'),
    (D, "if (HAND_OFF && introGone(el)) el.classList.add('og'); /* HAND_OFF */ " + D, "introGone(el)) el.classList.add('og')"),
    (C, C + " if (HAND_OFF2 && f._pw) f._pw.style.willChange = 'transform'; /* HAND_OFF2: the drawing on its own layer */", "f._pw.style.willChange = 'transform'"),
])

# ---- src/js/gm-prof.js: the report line
A = "if (Hp.worst.length) { L.push('  latest pictures:"
edit('src/js/gm-prof.js', [
    (A, "if (typeof HAND_OFF !== 'undefined' && typeof HANDOFF_ST !== 'undefined') L.push(`  hand-off (HAND_OFF ${HAND_OFF ? 'on' : 'off, ?nohandoff'}${typeof HAND_OFF2 !== 'undefined' && HAND_OFF2 ? ' + ?handoff2' : ''}): the titles' cursor at the hand-off '${HANDOFF_ST.cur || '-'}' ('pointer' on a touch screen = their ~360 elements were not restyled; 'default' = they were) · ${HANDOFF_ST.n} faded-out animations paused, last look ${HANDOFF_ST.at} ms after the hand-off began (${HANDOFF_ST.tries} look${HANDOFF_ST.tries === 1 ? '' : 's'}; 0 paused with the switch on and titles shown = it did not work) · emptied titles moved aside without a restyle: ${HANDOFF_ST.og ? 'yes' : 'no (something was still showing, or the switch is off)'}`); "
        + A, 'hand-off (HAND_OFF '),
])
print('v2_76_handoff ok')
