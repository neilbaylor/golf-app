# v1.40: INT_STING (Neil 17 Dec, on v1.39: "The TPTV intro before the interview still doesn't look as nice as the one when Chip and Fern come in. There's like a small hitch.")
# Filmed on a fixed clock (390x844, dsf 2) and in real time (CPU x4, clip-path on the main thread as Safari): the band's path itself had the hitch.
# INT_CUT's band ran on two keyframes: in on cubic-bezier(.55,0,.25,1) to translateX(0), then out on (.5,0,.9,.6). The first ends at speed 0 and the second
# starts at speed 0, and translateX(0) puts the band's middle on the screen's left edge, so the logo came to a dead stop half off the left of the screen
# (~200 ms creeping 51 -> 26 px) and then pulled away. It also started half on screen at the right edge, almost still for ~100 ms. The booth's intro
# (its slide on (.2,.8,.2,1), the bar and the logo popping) never stops mid-move.
# Now the band crosses in one move, from just off the right to just off the left, on one curve whose speed never drops to 0 on screen
# (17 to 30 px a frame at 60 fps on a phone, still 20 as it leaves), and the wipe's edge (INT_WIPE_TX's two transforms) is the same curve held to the screen, so the edge stays
# under the band the whole way and the studio is all in at about 450 ms (was 430); the pops, Fern's wait and her question keep their times.
# Same band, logo, colours, wipe and pops: only the path. INT_STING = null: as v1.39.
import re
def edit(p, a, b):
    s = open(p).read()
    if b in s: return
    assert s.count(a) == 1, (p, a[:60])
    open(p, 'w').write(s.replace(a, b))
J = 'src/js/season.js'
H = 'src/index.html'
# the flag and its path, beside INT_CUT
edit(J, "const INT_CUT = { wipe: 430, pop: 320, gap: 90 };",
     "const INT_STING = { ms: 600, ease: 'cubic-bezier(.3,.45,.65,.65)', off: 97 }; /* v1.40 INT_STING (Neil 17 Dec: the TPTV intro before the interview \"doesn't look as nice as the one when Chip and Fern come in. There's like a small hitch\"): INT_CUT's band crosses in one move, from off the right (its middle off px plus its 9deg slant over its 112% height past the edge) to off the left, over ms on ease, which never slows to a stop on screen; the wipe's edge is the same move held to the screen (with INT_WIPE_TX), so it stays under the band and the studio is all in at about INT_CUT.wipe ms. It was two moves that stopped dead with the logo half off the left edge, then pulled away. null = as v1.39 */\n"
     "function stingP(G) { const o = INT_STING.off + .0887 * innerHeight, X0 = G.vw - G.l + o, X1 = -G.l - o; return { X0, X1, p1: (X0 - G.sl - G.w) / (X0 - X1), p2: (X0 - G.sl) / (X0 - X1) }; } /* INT_STING: the band's middle from X0 to X1 px (#season's own px: off the window on both sides, also where the tour is a column on a tablet, G.l its left); the edge (the screen's px, G.sl its left in #season, G.w wide) waits at the right to p1, the band's middle at its right, and is home at p2, its middle at its left */\n"
     "function stingKF(G, s) { const tx = x => ({ transform: 'translateX(' + s * x + 'px)' }); if (!INT_STING) return [tx(G.w), { transform: 'none' }]; const P = stingP(G); return [tx(G.w), { ...tx(G.w), offset: P.p1 }, { transform: 'none', offset: P.p2 }, { transform: 'none' }]; } /* INT_WIPE_TX's two halves (s 1: the screen, -1: its contents) on INT_STING's move */\n"
     "const INT_CUT = { wipe: 430, pop: 320, gap: 90 };")
# the wipe: INT_STING's time, curve and keyframes
edit(J, "cut = dir === 'studio' && !!INT_CUT, E = cut ? 'cubic-bezier(.55,0,.25,1)' : 'cubic-bezier(.2,.8,.2,1)', D = cut ? INT_CUT.wipe : 380,",
     "cut = dir === 'studio' && !!INT_CUT, stg = cut && !!INT_STING && !!INT_WIPE_TX, E = stg ? INT_STING.ease : cut ? 'cubic-bezier(.55,0,.25,1)' : 'cubic-bezier(.2,.8,.2,1)', D = stg ? INT_STING.ms : cut ? INT_CUT.wipe : 380, /* (v1.40 INT_STING) */")
edit(J, "if (cw) top._cw = [...top.children].map(c => c.animate([{ transform: 'translateX(' + -cw + 'px)' }, { transform: 'none' }], { duration: D, easing: E, fill: 'forwards' }));",
     "if (cw) { const rr = root.getBoundingClientRect(), G = top._cwG = { w: cw, sl: top.getBoundingClientRect().left - rr.left, l: rr.left, vw: innerWidth }; top._cw = [...top.children].map(c => c.animate(stingKF(G, -1), { duration: D, easing: E, fill: 'forwards' })); }")
edit(J, "top.animate(cw ? [{ transform: 'translateX(' + cw + 'px)' }, { transform: 'none' }] : cut ?",
     "top.animate(cw ? stingKF(top._cwG, 1) : cut ?")
# the band: one move on the same curve
edit(J, "const a = band.animate([{ transform: 'translateX(100%)', easing: 'cubic-bezier(.55,0,.25,1)' }, { transform: 'translateX(0)', offset: W / T, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'translateX(-70%)' }], { duration: T });",
     "const P = INT_STING && sc._cwG ? stingP(sc._cwG) : null, a = P ? band.animate([{ transform: 'translateX(' + P.X0 + 'px)' }, { transform: 'translateX(' + P.X1 + 'px)' }], { duration: INT_STING.ms, easing: INT_STING.ease }) /* (v1.40 INT_STING: with the wipe's edge, one move) */ : band.animate([{ transform: 'translateX(100%)', easing: 'cubic-bezier(.55,0,.25,1)' }, { transform: 'translateX(0)', offset: W / T, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'translateX(-70%)' }], { duration: T });")
s = open(H).read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.40'", s, count=1)
if s2 != s: open(H, 'w').write(s2)
