#!/usr/bin/env python3
r"""ts_02: ?tutsoft test link, OFF by default (TUT_LIFT_SOFT): the tutorial's spotlight comes off at the start of the
downswing without tearing its layers down in that frame.

WHY (Neil 1 Jan 23:56, "I still have a mini stutter before first shot sometimes"): the one thing the tutorial does between the
first touch and the strike that a normal round doesn't: the frame in which the downswing begins (50-150 ms before the ball is
hit) the tutorial's step ends, so the full-screen spotlight layer is removed and the dark filter taken off every dimmed HUD
piece (46 at the first shot, 11 of them drawn) in one go. Measured here (Chromium, CPU time from a trace, both ways into the
tutorial): that frame's main-thread work is 16.4 / 16.6 ms against 8-10 ms for its neighbours and 11.5 ms for the same frame
of a normal round (script +2, style 2.2-2.5 against 0.3-0.5, paint and layout up too). What the graphics chip then does
(dropping a full-screen masked layer and about a dozen filtered layers, drawing those pieces again unfiltered) can't be
measured here: no graphics chip.

WHAT (only with ?tutsoft): at a shot, the same pixels change in the same frame, but nothing is torn down:
  - the spotlight layer stays in the page at opacity 0 (set at once, no fade: as the removal looked);
  - each dimmed piece gets the filter brightness(1) saturate(1) (the same picture as no filter) at once, its own transition
    put back as before; its marker class changes from tutDim to tutLift (tutDim carries a filter fade in the stylesheet);
  - the real clean-up (layer out, filters and classes off) runs where the full one always ran next: at the next step's
    show() under the blue "n of 4" card, or when the tutorial stops. Without the link: the code path is the old one.
Not proven equal on a phone: an identity filter can draw text a hair differently on some chips, and the pieces keep their
layers through the first flight. That is why it is off, and why Neil's look decides.

TEST (Neil, iPhone first, then the Adreno tablet), each twice, first as it is, then with the link:
   teeparty.fun/?prof#tutorial-hole          and   teeparty.fun/?prof&tutsoft#tutorial-hole
  Play, Show me, hit the drive as usual, then tap the PROF chip, Copy, send. (A first-time device: the same links without
  #tutorial-hole after teeparty.fun/#reset-tutorial.) In the report read "first shots" (ts_01): the line "tut 1 shot 1 ...
  spotlight off -NN" and the late frames under it. If late frames sit at or just after "spotlight off" without the link and not
  with it, this is the stutter and the link can go on for everyone. If there are none either way, or they sit elsewhere
  (finger down, strike), it is not this.

PROOF here: ts_work/STATUS.md (runs without the link: unchanged; with it: the downswing frame's numbers, the pieces' computed
filters and the layer's state a frame later, errors none).
UNDO: delete TUT_LIFT_SOFT from gm-flags.js and 'tutsoft|' from gm-course.js; in tut.js put undim() / end() back (the three
replacements below, reversed). Idempotent."""
import os, json
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
E = lambda c: json.dumps(c)[1:-1]   # the tutorial's source is a JSON string inside tut.js
def one(s, a, b, enc=lambda x: x):
    a, b = enc(a), enc(b)
    if b in s: return s
    assert s.count(a) == 1, (s.count(a), a[:80]); return s.replace(a, b)
f = rd('js/gm-flags.js'); A = "const TUT_SPOT_EASE = "
if 'const TUT_LIFT_SOFT' not in f:
    assert f.count(A) == 1
    wr('js/gm-flags.js', f.replace(A, "const TUT_LIFT_SOFT = /[?&]tutsoft\\b/.test(location.search); /* ?tutsoft test link, off (tools/patches/ts_02_tut_lift_soft.py; Neil 1 Jan 23:56, a mini stutter before the tutorial's first shot): when a shot ends a tutorial step (the downswing begins), the spotlight layer goes to opacity 0 and the dimmed pieces to an identity filter at once, and the layers are only taken down at the next step (under the blue card). false = everything taken down in the downswing's frame */\n" + A))
t = rd('js/tut.js')
t = one(t, "  function undim() { document.querySelectorAll('.tutDim').forEach(e => { e.style.filter = ''; e.classList.remove('tutDim'); if (e.dataset.tdT != null) { e.style.transition = e.dataset.tdT; delete e.dataset.tdT; } }); if (world) { world.remove(); world = null; } }",
           "  let softW = null; /* TUT_LIFT_SOFT: the spotlight layer kept at opacity 0 */\n"
           "  function undim(soft) { if (soft && typeof TUT_LIFT_SOFT !== 'undefined' && TUT_LIFT_SOFT) { document.querySelectorAll('.tutDim').forEach(e => { if (e.style.filter) e.style.filter = 'brightness(1) saturate(1)'; e.classList.remove('tutDim'); e.classList.add('tutLift'); if (e.dataset.tdT != null) { e.style.transition = e.dataset.tdT; delete e.dataset.tdT; } }); if (world) { if (softW) softW.remove(); softW = world; world = null; softW.style.transition = 'none'; softW.style.opacity = '0'; } return; } /* (the same pixels as the full one, nothing taken down) */\n"
           "    document.querySelectorAll(softW || (typeof TUT_LIFT_SOFT !== 'undefined' && TUT_LIFT_SOFT) ? '.tutDim, .tutLift' : '.tutDim').forEach(e => { e.style.filter = ''; e.classList.remove('tutDim', 'tutLift'); if (e.dataset.tdT != null) { e.style.transition = e.dataset.tdT; delete e.dataset.tdT; } }); if (softW) { softW.remove(); softW = null; } if (world) { world.remove(); world = null; } }", E)
t = one(t, "  function clear() { st = null; undim(); top.innerHTML = ''; ui.innerHTML = ''; dodge(); }",
           "  function clear(soft) { st = null; undim(soft); top.innerHTML = ''; ui.innerHTML = ''; dodge(); }", E)
t = one(t, "  function end() { if (!st) return; const id = st.id; clear(); AV.hush(); }",
           "  function end(soft) { if (!st) return; const id = st.id; clear(soft); AV.hush(); }", E)
t = one(t, "if (shot && id !== 'pick2') end();", "if (shot && id !== 'pick2') end(true); /* (TUT_LIFT_SOFT: soft) */", E)
wr('js/tut.js', t)
c = rd('js/gm-course.js'); c = one(c, "!/^(prof|black|noflickfix|tutdimall|", "!/^(prof|black|noflickfix|tutsoft|tutdimall|"); wr('js/gm-course.js', c)
print('ts_02 ok')
