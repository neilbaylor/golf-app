# v1.06 (Neil 15 Dec, on v1.04's TYPE_PAUSE: "No meant the typing should pause", "For chip and fern"): the pause after a
# sentence is longer (320 -> 500 ms) and the speaker's mouth stops for it too, so it reads as a breath: the booth (Chip
# and Fern) and Chip's fly-over line. (The interview's mouths keep their own timing.)
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70], s.count(a)); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'
edit(SJ, "const TYPE_PAUSE = { ms: 320 };", "const TYPE_PAUSE = { ms: 500, mouth: true }; /* (v1.06: 320 -> 500, the mouth stops for it) */")
# a clock that also says whether it's in a pause
edit(SJ, "const typeClock = t => {", "const typePaused = (t, el) => { if (!TYPE_PAUSE) return false; const cps = SEA_TYPE.cps, pm = TYPE_PAUSE.ms; let e = el; for (const s of typeStops(t)) { const ts = s * 1000 / cps; if (e < ts) return false; if (e < ts + pm) return true; e -= pm; } return false; }; /* v1.06: inside a sentence's pause? */\nconst typeClock = t => {")
# booth: the speaker's mouth on/off hook
edit(SJ, "root._mouth = () => { clearTimeout(talkTO); set(c, 'listen'); set(f, 'listen'); };",
         "root._mouth = () => { clearTimeout(talkTO); root._mOn = null; set(c, 'listen'); set(f, 'listen'); }; root._mOn = on => { const el = l.s === 'chip' ? c : f; set(el, on ? 'always' : 'listen'); }; /* v1.06: the pause hook */")
edit(SJ, "const step = now => { if (!root._typing || root._typing.p !== p) return; const k = typeClk(now - t0);",
         "const step = now => { if (!root._typing || root._typing.p !== p) return; const k = typeClk(now - t0); if (TYPE_PAUSE && TYPE_PAUSE.mouth && root._mOn) { const pz = typePaused(t, now - t0); if (pz !== step.pz) { step.pz = pz; root._mOn(!pz); } } /* v1.06: the mouth rests in a pause */")
edit(SJ, "const step = now => { if (!p.isConnected) return; const k = typeClk(now - t0);",
         "const step = now => { if (!p.isConnected) return; const k = typeClk(now - t0); if (TYPE_PAUSE && TYPE_PAUSE.mouth) { const pz = typePaused(t, now - t0); if (pz !== step.pz) { step.pz = pz; talk(!pz); } } /* v1.06 */")
H = R / 'src/index.html'; H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.06'", H.read_text()))
print('v1_06_type_pause_mouth: ok')
