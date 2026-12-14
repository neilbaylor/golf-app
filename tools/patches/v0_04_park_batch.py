"""perf (13 Dec): PARK_BATCH. DIAL_PARK pauses the dial's idle animations (the boil's frames, the chevrons) when the dial goes out of sight
(the strike, the fly-over, the card) and puts them back on their own clock when it comes back. It did it one animation at a time: read the
animation's state, pause it (or set its start time), next one. In Chrome a CSS animation's playState brings the page's style up to date, and
the pause / start-time change before it had just made it stale again, so every animation cost its own style recalculation (traced at the
strike, 4x CPU: 5 forced 'UpdateLayoutTree <- park' in the frame, 4.7 ms). Now the whole group is read first (one recalculation) and then
paused / restarted: the same animations, the same start times, the same frames on screen; a group with an animation not started yet is left
running exactly as before (it was paused and at once put back on the same start time). PARK_BATCH = false: as v0.03."""
import pathlib, re, sys
R = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2]
L = R / 'src/js/gm-loop.js'; S = R / 'src/js/gm-swing.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(L, "  prune() { for (const a of [...this.m.keys()]) if (a.playState === 'idle') this.m.delete(a); } });",
 "  parkAll(els) { const L = []; for (const el of els) for (const a of el.getAnimations()) { if (a.playState !== 'running') continue; const st = a.startTime; if (st === null) return false; L.push(a, st); } /* PARK_BATCH: every state read before anything changes (one style recalculation) */\n"
 "    for (let i = 0; i < L.length; i += 2) { this.m.set(L[i], L[i + 1]); L[i].pause(); } return true; }, /* (false: one not started yet; nothing paused) */\n"
 "  wakeAll(els) { if (!PARK_WAKE_MAP) { for (const e of els) this.wake(e); return; } const E = new Set(els), W = []; for (const [a, s] of this.m) { if (!a.effect || !E.has(a.effect.target) || a.effect.pseudoElement || a.playState === 'idle') continue; W.push(a, s); } /* PARK_BATCH: wake() for the group, its reads first */\n"
 "    for (let i = 0; i < W.length; i += 2) { this.m.delete(W[i]); W[i].startTime = W[i + 1]; } },\n"
 "  prune() { for (const a of [...this.m.keys()]) if (a.playState === 'idle') this.m.delete(a); } });")
edit(S, "function dpkSet(k, els, hide) { /* DIAL_PARK: park (hide) or wake one group; a group with an animation not started yet stays awake and is tried again next frame */\n"
 "  if (!hide) { for (const e of els) PARK.wake(e); DPK[k] = false; return; }",
 "const PARK_BATCH = true; /* PARK_BATCH (perf, 13 Dec): a dial group is parked / woken with its animations' states read first and changed after (PARK.parkAll / wakeAll): one style recalculation for the group, was one per animation. The same pauses and start times. false = as v0.03 */\n"
 "function dpkSet(k, els, hide) { /* DIAL_PARK: park (hide) or wake one group; a group with an animation not started yet stays awake and is tried again next frame */\n"
 "  if (PARK_BATCH) { if (!hide) { PARK.wakeAll(els); DPK[k] = false; } else if (PARK.parkAll(els)) DPK[k] = true; else PARK.wakeAll(els); return; } /* PARK_BATCH */\n"
 "  if (!hide) { for (const e of els) PARK.wake(e); DPK[k] = false; return; }")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.04'", h))
