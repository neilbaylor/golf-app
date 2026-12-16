# v0.95 PP_WORD (Neil 15 Dec: "Should we also say pull or push in post shot modal. I had one that said straight but it
# was pushed in the trees"; picked A, "if it all fits"): the shot card's title names what the ball actually did, not the
# shot you set up. The curve is the set-up curve plus what the swipe added (the same tilt the flight used), and a start
# line off by PP_WORD.deg or more (a slow tempo pushes, a quick one pulls, an overswing scatters, fescue) adds Push /
# Pull: "Push", "Pull Hook", "Push Fade", "High Draw"... (with a push or pull the height word is left off). The title
# still never wraps (v0.92 resFit). PP_WORD = null: the set-up shape, as v0.94.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
CA = R / 'src/js/gm-caddie.js'; SW = R / 'src/js/gm-swing.js'; SH = R / 'src/js/gm-shot.js'
edit(CA, "const H1_AIM = {",
     "const PP_WORD = { deg: 1.5 }; /* v0.95 (Neil 15 Dec: \"Should we also say pull or push in post shot modal. I had one that said straight but it was pushed in the trees\"; picked A): the shot card's title says what the ball did: the curve with the swipe's share in, and Push / Pull when the start line was off by deg or more; null = the set-up shape */\n"
     "function actShape(th, smk, sd, hs) { const w = shapeName(totalCurve() - th * smk * 1.6 / TILT_PER_CURVE, G.height); if (!(Math.abs(sd) >= PP_WORD.deg)) return w; const cw = w.replace(/^(High|Low|Stinger)\\s*/, ''); return (sd * hs > 0 ? 'Push' : 'Pull') + (cw && cw !== 'Straight' ? ' ' + cw : ''); } /* PP_WORD: (the launch's tilt is the set-up tilt minus th*smk*1.6; a righty's positive start line is right = a push) */\n"
     "const H1_AIM = {")
edit(SW, "q, shape: shapeName(), lieLoss:", "q, shape: shapeName(), shapeAct: PP_WORD ? actShape(th, smk, startDeg, hs) : null, /* v0.95 PP_WORD */ lieLoss:")
edit(SH, "S.shape + ' · ')", "(S.shapeAct || S.shape) + ' · ')")
H = R / 'src/index.html'; H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.95'", H.read_text()))
print('v0_95_push_pull: ok')
