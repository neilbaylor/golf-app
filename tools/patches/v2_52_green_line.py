#!/usr/bin/env python3
"""GREEN_READ + ON_PACE (Neil 24 Dec: 'when you get on the green the golfer finishes his statement ... and then his first putt advice is cut off ... lets show the putt advice only instead'; 'lets only give them those
celebration style messages when its a good situation, aka the fairway first shot on a par 4 is good, but its not good when its your third shot').
GREEN_READ: a shot that ends on the green says nothing itself (a kick-in that's picked up still does); the putt's read is the only line. The read waits for the camera to settle over the putt: on its way there the hole
passed behind the bubble, and SAY_DODGE took the line down for good after a moment.
ON_PACE: a fairway (or a pured shot) is only cheered with a par still on: par 4s off the tee, par 5s for two; a stiff one or a holed putt for par or better. Else only his face, and not a happy one."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:100]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
F, C, S, G = ('src/js/gm-%s.js' % x for x in ('flags', 'caddie', 'shot', 'scenery'))
edit(F, "const GREEN_ONE_LINE = true;", """const GREEN_READ = { wait: 3500 }; /* GREEN_READ (Neil 24 Dec: "lets show the putt advice only instead"): on the green only the putt's read is said, once the camera has settled over it (wait: ms at most). null = as v2.51 */
const ON_PACE = true; /* ON_PACE (Neil 24 Dec: "only ... when its a good situation"): fairways, stiff shots and holed putts are cheered only with par (or better) still on. false = as v2.51 */
const GREEN_ONE_LINE = true;""")
edit(C, "const holedLine = () => LINES2 && G.stroke >= HOLE.par + 2 ? '' : line('holed');", "const onPace = left => !ON_PACE || G.stroke + left <= HOLE.par; /* ON_PACE: par still on with this many more shots (a fairway: an approach and two putts) */\nconst holedLine = () => (ON_PACE ? !onPace(0) : LINES2 && G.stroke >= HOLE.par + 2) ? '' : line('holed');")
edit(S, "AV.say(holedLine(), { mood: 'happy', force: true });", "AV.say(holedLine(), { mood: onPace(0) ? 'happy' : 'neutral', force: true });")
edit(S, "hspSay(line('gimme'), { mood: 'happy', force: true });", "hspSay(line('gimme'), { mood: onPace(0) ? 'happy' : 'neutral', force: true });")
edit(S, "  else if (L === 'green') { AV.say(", "  else if (GREEN_READ && L === 'green' && !(pinD * 3 < 4.5 && onPace(1))) AV.say('', { mood: onPace(1) ? 'happy' : 'neutral' }); /* GREEN_READ: the putt's read is next */\n  else if (L === 'green') { AV.say(")
edit(S, "AV.say(line('fringe'), { mood: 'happy', force: true });", "AV.say(line('fringe'), { mood: onPace(1) ? 'happy' : 'neutral', force: true });")
edit(S, "  else if (L === 'fairway' || L === 'fringe') { let k =", "  else if (L === 'fairway' && !onPace(3)) AV.say('', { mood: 'neutral' }); /* ON_PACE */\n  else if (L === 'fairway' || L === 'fringe') { let k =")
# the read waits for the camera
edit(G, "    if (st.hold && !opts.hold && !bubble.hidden) {", "    st.park = null; if (GREEN_READ && opts.pre && G.mode === 'putt' && !opts.parked) { st.park = { text, opts: Object.assign({}, opts, { force: true, parked: true }), ball: G.ball, t: performance.now() }; if (camSettling()) return; st.park = null; opts = Object.assign({}, opts, { force: true }); } /* GREEN_READ: said once the view over the putt is still */\n    if (st.hold && !opts.hold && !bubble.hidden) {")
edit(G, "  function hushPre() { let h = false;", "  const camSettling = () => !!G.camTween || Math.abs((G.aimGoal || 0) - (G.aimT || 0)) > .02; /* GREEN_READ: the camera on its way */\n  function parked() { const P = st.park; if (P.ball !== G.ball || G.mode !== 'putt' || G.view === 'flight') { st.park = null; return; } if (camSettling() && performance.now() - P.t < GREEN_READ.wait) return; st.park = null; say(P.text, P.opts); }\n  function hushPre() { let h = !!st.park; st.park = null;")
edit(G, "  function hush() { st.hold = false;", "  function hush() { st.park = null; st.hold = false;")
edit(G, "    if (SAY_DODGE) dodge();\n", "    if (st.park) parked(); /* GREEN_READ */\n    if (SAY_DODGE) dodge();\n")
edit('src/index.html', "#app.putting #say{box-sizing:border-box;max-width:calc(50% - 26px)}", "#app.putting #say{box-sizing:border-box;max-width:calc(50% - 34px)}") # (GREEN_READ: a long read wraps before it's within SAY_DODGE's 16 px of the hole)
edit('src/index.html', "max-width:calc(50% / var(--ui) - 28px)}", "max-width:calc(50% / var(--ui) - 34px)}")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 2.52: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v2.52'"))
print('GREEN_READ + ON_PACE applied')
