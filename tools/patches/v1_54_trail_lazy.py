"""v1.54 trail lazy, sized ahead (perf agent; coordinator 19 Dec on v1.53: "size the backing when the swing becomes possible, not at touch-down").
TRAIL_LAZY on again (v1.53 shipped it off), with the backing's two moments moved:

- made ahead (TRAIL_ARM): once the swing is possible and calm (in play, the dial shown: view aim/swing, the swing idle, no flight, no fly-over,
  no hole loading, not home) for TRAIL_ARM.calm s, the canvas is sized and its backing made (a 1 px clear), in an idle callback where the
  browser has one (timeout TRAIL_ARM.ric ms), else in that frame. Touch-down (trailReset) then finds it ready: nothing to make. The old
  touch-down sizing stays only as a safety net (a swing within the calm time of the dial appearing).
- let go only when it won't be needed soon: the trail faded and cleared, the finger off the dial, and the ball in flight (or its card up)
  after a long shot (full / power / punch), or a fly-over / hole loading / home or the menus. Never in the short game's back-and-forth
  (chip, pitch, flop, sand, putt) nor after a swing let go without a shot: it stays for the next swing.
Same canvas size while it draws, the same strokes. TRAIL_LAZY = false: as v1.52 (always sized).
Run from the repo root: python3 tools/patches/v1_54_trail_lazy.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:100], s.count(a)); f.write_text(s.replace(a, b))

SW, HM, H = 'src/js/gm-swing.js', 'src/js/gm-home.js', 'src/index.html'

# ---------- the switch on, and the arm / free helpers ----------
edit(SW, "const TRAIL_LAZY = false; /* v1.53", "const TRAIL_LAZY = true; /* v1.54: on, the backing made ahead (TRAIL_ARM), not at touch-down. v1.53")
a = "function trailReset() {"
edit(SW, a, "const TRAIL_ARM = { calm: .3, ric: 300 }; /* v1.54 TRAIL_LAZY: the backing is made once the swing has been possible and calm for calm s (in an idle callback, at most ric ms later), not at touch-down */\n"
     "const TRAIL_LONG = { full: 1, power: 1, punch: 1 }; /* v1.54 TRAIL_LAZY: after these shots the backing goes while the ball flies (the next swing is a walk away); the short game keeps it */\n"
     "function trailCan() { return !BOOT.on && !!G.ball && (G.view === 'swing' || G.view === 'aim') && SW.phase === 'idle' && !HOLESYS.busy && !app.classList.contains('flying') && !app.classList.contains('droning') && !app.classList.contains('atHome'); } /* TRAIL_LAZY: a swing is possible now */\n"
     "function trailGone() { return BOOT.on || HOLESYS.busy || app.classList.contains('droning') || app.classList.contains('atHome') || ((G.view === 'flight' || G.view === 'result') && !!TRAIL_LONG[G.mode]); } /* TRAIL_LAZY: no swing soon */\n"
     "function trailArm() { if (!TRAIL_LAZY || trail._on) return; trail._on = true; sizeTrail(); tctx.clearRect(0, 0, 1, 1); } /* TRAIL_LAZY: size the canvas and make its backing (the clear makes it now) */\n"
     "function trailFree() { if (!TRAIL_LAZY) return; trail._calm = 0; if (!trail._on) return; trail._on = false; sizeTrail(); } /* TRAIL_LAZY: 0 x 0 */\n"
     "function trailWatch(dt) { /* TRAIL_LAZY, each play frame with no trail on screen: arm once calm, free once not needed soon */\n"
     "  if (trail._on) { if (SW.phase !== 'back' && SW.phase !== 'down' && trailGone()) trailFree(); return; }\n"
     "  if (!trailCan()) { trail._calm = 0; return; } trail._calm = (trail._calm || 0) + dt; if (trail._calm < TRAIL_ARM.calm || trail._ric) return;\n"
     "  if (typeof requestIdleCallback === 'function') { trail._ric = 1; requestIdleCallback(() => { trail._ric = 0; if (!trail._on && trailCan()) trailArm(); }, { timeout: TRAIL_ARM.ric }); } else trailArm(); }\n" + a)
edit(SW, "function trailReset() { if (TRAIL_LAZY && !trail._on) { trail._on = true; sizeTrail(); tctx.clearRect(0, 0, 1, 1); } /* TRAIL_LAZY: the backing for this swing, made here as the finger goes down (the clear makes it now, not in the first frame that draws the trail) */",
     "function trailReset() { if (TRAIL_LAZY && !trail._on) { trail._on = true; sizeTrail(); tctx.clearRect(0, 0, 1, 1); trail._late = (trail._late || 0) + 1; } /* TRAIL_LAZY: a safety net only since v1.54 (TRAIL_ARM made it already); trail._late counts these */")
edit(SW, "  if (!trailDirty && !live) { if (TRAIL_LAZY && trail._on && trailFading) { trail._on = false; sizeTrail(); } /* TRAIL_LAZY: faded and cleared: the backing goes */ return; }",
     "  if (!trailDirty && !live) { if (TRAIL_LAZY) trailWatch(dt); /* TRAIL_LAZY (v1.54): made ahead when calm, let go when not needed soon */ return; }")

# ---------- home / menus: nothing held ----------
a = "tracer.visible = tracerInk.visible = trShadow.visible = rings.visible = !on; if (on) { straightRef.visible = false;"
edit(HM, a, a + " if (TRAIL_LAZY) trailFree(); /* v1.54 TRAIL_LAZY: no trail canvas on home */")

# ---------- the build label ----------
s = (R / H).read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.54'", s, count=1)
if s2 != s: (R / H).write_text(s2)
print('v1.54 trail lazy (made ahead): ok')
