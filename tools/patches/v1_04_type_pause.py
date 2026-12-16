# v1.04 TYPE_PAUSE (Neil 15 Dec: "When chip and fern talk (sentences being typed out) take a small break after a period
# or exclamation mark. Right now it just keeps going"): the typed lines (booth, interview, Chip's fly-over line) stop for
# TYPE_PAUSE.ms after a sentence's . ! or ? (one followed by a space, so not mid "..." or at the line's end), then go on.
# A line's typing time (the mouth, the booth's auto-advance) includes the pauses. TYPE_PAUSE = null: as v1.03.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b, n=1):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == n, (p.name, a[:70], s.count(a)); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'
edit(SJ, "const typeMs = l => SEA_TYPE ? l.t.length / SEA_TYPE.cps * 1000 :",
         "const TYPE_PAUSE = { ms: 320 }; /* v1.04 (Neil 15 Dec: \"take a small break after a period or exclamation mark\"): a typed line stops ms after each sentence's . ! ? (followed by a space); null = no pauses */\n"
         "const typeStops = t => { const o = []; if (TYPE_PAUSE) for (let i = 0; i < t.length - 1; i++) if ('.!?'.includes(t[i]) && /[\\s]/.test(t[i + 1])) o.push(i + 1); return o; }; /* (TYPE_PAUSE: the letter counts after which it stops) */\n"
         "const typeClock = t => { const st = typeStops(t), cps = SEA_TYPE.cps, pm = TYPE_PAUSE ? TYPE_PAUSE.ms : 0; return el => { let k = 0, e = el; for (const s of st) { const ts = s * 1000 / cps; if (e < ts) break; k = s; if (e < ts + pm) return Math.min(t.length, s); e -= pm; } return Math.min(t.length, Math.floor(e * cps / 1000)); }; }; /* TYPE_PAUSE: letters shown after el ms, with the stops */\n"
         "const typeMs = l => SEA_TYPE ? l.t.length / SEA_TYPE.cps * 1000 + typeStops(l.t).length * (TYPE_PAUSE ? TYPE_PAUSE.ms : 0) :")
edit(SJ, "const k = Math.min(t.length, Math.floor((now - t0) * SEA_TYPE.cps / 1000));",
         "const k = typeClk(now - t0); /* v1.04 TYPE_PAUSE */", n=2)
edit(SJ, "b.textContent = t; const t0 = performance.now(); let n = 0; root._typing = { p, t, done };",
         "b.textContent = t; const t0 = performance.now(), typeClk = typeClock(t); let n = 0; root._typing = { p, t, done };")
edit(SJ, "b.textContent = t; talk(true); const t0 = performance.now(); let n = 0;",
         "b.textContent = t; talk(true); const t0 = performance.now(), typeClk = typeClock(t); let n = 0;")
H = R / 'src/index.html'; H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.04'", H.read_text()))
print('v1_04_type_pause: ok')
