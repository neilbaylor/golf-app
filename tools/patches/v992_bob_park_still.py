"""home perf (13 Dec): BOB_PARK_STILL. ANIM_PARK pauses the picked golfer's copies round the loop (their head bob) once they are more than a view
beyond the board's window. That check runs on every scroll the board makes, so in the middle of a swipe or a pick's glide it paused copies through
getAnimations(), which brings the page's style up to date right after the board's own writes: a forced style recalc in a moving frame (traced:
3 golfer picks, 19 'UpdateLayoutTree <- park < bob < mag' in the glides, 31 ms at 1x). Now a copy moving out of range is paused once the board is
still (the next frame's check, BOARD.park, at the top of the frame), not mid-glide. Waking a copy coming into range is unchanged (immediate).
The copies are off screen either way and wake on their own clock, so nothing on screen changes.
Usage: python3 bob_park_still.py [repo root]"""
import pathlib, sys
R = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/gm-home.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, "const BOARD_WIN = true; /* hudperf3",
 "const BOB_PARK_STILL = true; /* BOB_PARK_STILL (home perf, 13 Dec): a far copy of the pick is paused once the board is still, not mid-swipe or mid-glide (pausing reads the animations, a forced style recalc in a moving frame); waking stays immediate. Off screen either way. false = as v985 */\n"
 "const BOARD_WIN = true; /* hudperf3")
edit(P, "if (far) { if (PARK.park(s)) t._pk = true; } else { PARK.wake(s); t._pk = false; }",
 "if (far) { if (BOB_PARK_STILL && (touching || spin || gl || co)) continue; /* BOB_PARK_STILL */ if (PARK.park(s)) t._pk = true; } else { PARK.wake(s); t._pk = false; }")
