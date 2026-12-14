"""v996 (Neil 13 Dec: "Remove tip 1, 2, 3 but keep 4 and 5"): no "Pull down, then flick up!" before the first swing, no
"Tap the course to aim" after a shot, no aim-view tip ("Aim and apply curve..."). Kept: "Hold anywhere to fast-forward"
and the swing-cancel messages ("Flick back up to hit!" / "Swing reset"). TIPS_OFF = false: as v995."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
LP = R / 'src/js/gm-loop.js'; SH = R / 'src/js/gm-shot.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(LP, "__SP.$a8405009 = () => { if (!G.firstSwing) $('#coach').classList.add('off');", "__SP.$a8405009 = () => { if (!G.firstSwing || TIPS_OFF) $('#coach').classList.add('off'); /* (v996 TIPS_OFF: no first-swing tip) */")
edit(SH, "  if (G.coachAim && a === 'next') {", "  if (TIPS_OFF) G.coachAim = false; /* (v996: no 'Tap the course to aim') */\n  if (G.coachAim && a === 'next') {")
edit(SH, "OV.tip.classList.toggle('on', on && !G.aimUsed);", "OV.tip.classList.toggle('on', on && !G.aimUsed && !TIPS_OFF); /* (v996: no aim-view tip) */")
edit(SH, "const PIN_CAM = {", "const TIPS_OFF = true; /* v996 (Neil 13 Dec): tips 1-3 off (first-swing, tap-to-aim, aim view); fast-forward and swing-cancel messages kept. false = as v995 */\nconst PIN_CAM = {")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v996'", h))
