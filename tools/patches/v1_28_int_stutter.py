# v1.28: INT_WIPE_TX (Neil 16 Dec: "Before the interview with Fern I think there's a small like stutter in the TPTV intro that you don't see when it's Chip and Fern"):
# the studio cut's wipe (INT_CUT, final board -> Fern's interview) was an animated clip-path on the whole studio screen. Safari (and Chrome without composited
# clip-path) moves a clip-path on the main thread, every frame, while the TPTV band beside it is a transform the compositor moves on its own; the studio's
# first paint lands in those 430 ms, so the edge stopped while the band ran on and the board showed beside the band, then the edge jumped to catch up.
# Measured (headless Chromium, clip-path animated on the main thread as Safari does, CPU x4): the edge stalled up to ~180 ms, up to 1148 px of the board
# left showing beside the band (7 sampled rows). The booth's intro is transforms and opacity only (all on the compositor), so it never showed.
# Now the same wipe is two transforms: the screen slides in from the right and its contents slide back by the same amount, so the studio stands still and
# only the edge moves (the screen clips its contents: same edge, same 430 ms, same easing as before). Nothing drawn differently; false = as v1.27.
import re
def edit(p, a, b):
    s = open(p).read()
    if b in s: return
    assert s.count(a) == 1, (p, a[:60])
    open(p, 'w').write(s.replace(a, b))
J = 'src/js/season.js'
H = 'src/index.html'
# the flag, beside INT_CUT
edit(J, "const INT_CUT = { wipe: 430, pop: 320, gap: 90 };",
     "const INT_WIPE_TX = true; /* v1.28 INT_WIPE_TX (Neil 16 Dec: \"a small like stutter in the TPTV intro\" before Fern's interview, not before Chip and Fern): INT_CUT's wipe as two transforms (the screen slides in from the right, its contents slide back as far, so they stand still and only the edge moves: the same edge, timing and easing) instead of an animated clip-path, which Safari moves on the main thread: the edge stopped while the studio first painted and the TPTV band (a transform, on the compositor) ran on, the board showing beside it. Transforms run on the compositor, as the booth's intro does. false = as v1.27 (the clip-path wipe) */\nconst INT_CUT = { wipe: 430, pop: 320, gap: 90 };")
# the wipe: the screen and its contents, two transforms
edit(J, "root.classList.add('nav'); top.animate(cut ? [{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0)' }] : push ?",
     "root.classList.add('nav'); const cw = cut && INT_WIPE_TX ? top.getBoundingClientRect().width || innerWidth : 0; if (cw) top._cw = [...top.children].map(c => c.animate([{ transform: 'translateX(' + -cw + 'px)' }, { transform: 'none' }], { duration: D, easing: E, fill: 'forwards' })); /* (v1.28 INT_WIPE_TX: the contents held still while the screen (overflow hidden) slides in over the board: the wipe's edge on the compositor) */ top.animate(cw ? [{ transform: 'translateX(' + cw + 'px)' }, { transform: 'none' }] : cut ? [{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0)' }] : push ?")
# the slide's end (its timer, a tap, the next screen) stops the contents' half too
edit(J, "old.remove(); nw.getAnimations().forEach(a => a.cancel());",
     "old.remove(); nw.getAnimations().forEach(a => a.cancel()); if (nw._cw) { nw._cw.forEach(a => a.cancel()); nw._cw = null; } /* (v1.28 INT_WIPE_TX) */")
s = open(H).read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.28'", s, count=1)
if s2 != s: open(H, 'w').write(s2)
