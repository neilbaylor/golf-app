# v0.65 PC_GIMME_WAIT (Neil 15 Dec 15:15: "When pin cam plays. Let's wait 150ms longer before we show post hole modal
# (when next one is a gimmie)"): when the pin cam played and the ball finishes inside gimme range (so the hole ends and its
# card comes up), finishShot waits 150 ms more. 0 / null = as v0.63.
# Also (15:16: "Let's just say Done on the leaderboard screen but it will take you to tour hub"): the Day 1 board's
# button (v0.63 DAY1_HUB) reads "Done"; and (15:18) the final board's "Interview ›" reads "Next" (no chevron).
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SH = R / 'src/js/gm-shot.js'
edit(SH, "S.phase = 'done'; setTimeout(finishShot, 650 + (PIN_CAM && PIN_CAM2 && S.pc && S.pc.on && !S.pc.skip ? (S.pc.nv ? S.pc.nv.hold : PIN_CAM2.hold + (PIN_CAM_ORBIT && S.pc.ob ? PIN_CAM_ORBIT.hold : 0)) : 0)); }",
     "S.phase = 'done'; setTimeout(finishShot, 650 + (PIN_CAM && PIN_CAM2 && S.pc && S.pc.on && !S.pc.skip ? (S.pc.nv ? S.pc.nv.hold : PIN_CAM2.hold + (PIN_CAM_ORBIT && S.pc.ob ? PIN_CAM_ORBIT.hold : 0)) : 0) + (PC_GIMME_WAIT && S.pc && S.pc.on && pcGimmeEnd(S) ? PC_GIMME_WAIT : 0)); } /* (v0.65 PC_GIMME_WAIT) */")
edit(SH, "function callLie(S, L, at) {",
     "const PC_GIMME_WAIT = 150; /* v0.65 (Neil 15 Dec: \"When pin cam plays. Let's wait 150ms longer before we show post hole modal (when next one is a gimmie)\"): ms more before the hole card after a pin cam shot that leaves a gimme; 0 = as v0.63 */\n"
     "const pcGimmeEnd = S => !!(S && S.end && !S.holed && S.endLie === 'green' && Math.hypot(PIN.u - S.end.u, PIN.v - S.end.v) * 3 < 4.5); /* (finishShot's own gimme test: reads 4 ft or less on the green) */\n"
     "function callLie(S, L, at) {")
edit(R / 'src/js/season.js', "DAY1_HUB ? goBtn('Tour Hub ›', 'hub')", "DAY1_HUB ? goBtn('Done', 'hub')")
edit(R / 'src/js/season.js', "fin ? goBtn('Interview ›', 'interview')", "fin ? goBtn('Next', 'interview')")
p = R / 'src/index.html'; h = p.read_text(); p.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.65'", h))
print('v0_65_pc_gimme_wait: ok')
