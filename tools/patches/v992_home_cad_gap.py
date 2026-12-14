"""home perf (13 Dec): HOME_CAD_GAP. On the home screen the caddie's tee-shot plan for a newly shown course (a course switch, a quit home)
runs in slices of up to 6 ms a refresh, while the new course's fly-over is already fading back in: on a 90/120 Hz phone the refreshes that also
draw the fly-over (HOME_FPS 30: every 3rd / 4th refresh) went over budget (A/B, the first switch to Coniferous: 61-74 ms of caddie work landed on
8-9 drawing refreshes, the worst drawing refresh 15-21 ms of JS; with this 0 ms, the worst 3 ms; the plan finished no later).
Now, on the home screen, the caddie's slice is taken in the home branch of the frame, once it is known whether this refresh draws the fly-over:
a refresh that draws skips it while the screen has spare refreshes between draws (one of the last 4 home refreshes drew nothing), and the
refreshes that draw nothing (spare ones, or under the sky dip / a covering screen) run it, 6 ms each as before. A screen where every refresh
draws (30 Hz, Low Power Mode) runs it every refresh as before. Same plan, same steps (caddieSync still finishes it at once), only which
refreshes run them. Nothing on screen changes.
Usage: python3 home_cad_gap.py [repo root]  (default: the repo this file sits in, tools/patches/..)"""
import pathlib, sys
R = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/gm-loop.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, "const HOME_CULL_DRAWN = true; /* HOME_CULL_DRAWN",
 "const HOME_CAD_GAP = true; /* HOME_CAD_GAP (home perf, 13 Dec): on the home screen the caddie's slice runs in the home branch, once it is known whether this refresh draws the fly-over: a drawing refresh skips it while one of the last 4 home refreshes drew nothing (90/120 Hz: the spare refreshes between HOME_FPS draws run it, 6 ms as before); covered refreshes and a screen where every refresh draws (30 Hz) run it as before. Same plan, same steps; caddieSync still finishes it at once. false = as v989 */\n"
 "const HCG = { k: 0 }; /* HOME_CAD_GAP: > 0 while one of the last 4 home refreshes drew no fly-over */\n"
 "const hcgHome = () => MENU.on && !INTRO.on && !BOOT_HOLD; /* HOME_CAD_GAP: this frame takes the home branch (its slice is taken there) */\n"
 "function cadSlice() { if (CADDIE_FREE) { const t = performance.now(); caddieStep(CADDIE_BG_SLICE && FLY.on ? 2.5 : 6, cadFree()); HOLESYS.cadMs(performance.now() - t); } else caddieStep(CADDIE_BG_SLICE && FLY.on ? 2.5 : 6); } /* HOME_CAD_GAP: the frame's caddie slice, as frame() takes it */\n"
 "const HOME_CULL_DRAWN = true; /* HOME_CULL_DRAWN")
edit(P, "/* TUT_PLAY */ if (CJ.g) { if (CADDIE_FREE) {",
 "/* TUT_PLAY */ if (CJ.g && !(HOME_CAD_GAP && hcgHome())) { /* (HOME_CAD_GAP: at home, taken below) */ if (CADDIE_FREE) {")
edit(P, "const _hd = !_cvr && hfpsOK(now);",
 "const _hd = !_cvr && hfpsOK(now); if (HOME_CAD_GAP) { if (CJ.g && (!_hd || !HCG.k)) cadSlice(); HCG.k = _hd ? Math.max(0, HCG.k - 1) : 4; } /* HOME_CAD_GAP */")
