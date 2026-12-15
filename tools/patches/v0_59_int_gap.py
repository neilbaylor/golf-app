# v0.59 INT_GAP (Neil 15 Dec 13:53: "make sure there is a small delay between user answer and fern's next Q"): once the
# player has finished saying their answer, a quiet beat (mouths shut, Fern listening) before her next question or her
# closing line starts. A tap in the beat goes on at once. null = as v0.58 (straight on).
# Also (13:54: "i think you could talk for a touch longer too"): the player's answer beat is longer, 1.9-2.8 s (was 1.2-1.6).
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'
edit(SJ, "if (L) { clearTimeout(L.tt); L.talking = false; lfMouth(L, 'rest'); } next(); }; I.tap = fin; intTO = setTimeout(fin, ms); }",
     "if (L) { clearTimeout(L.tt); L.talking = false; lfMouth(L, 'rest'); } if (INT_GAP && !rm) { let g = false; const go = () => { if (g || root._int !== I) return; g = true; clearTimeout(intTO); next(); }; I.tap = go; intTO = setTimeout(go, INT_GAP.ms); } else next(); }; I.tap = fin; intTO = setTimeout(fin, ms); } /* (v0.59 INT_GAP: a beat before Fern goes on) */")
edit(SJ, "function intSay(ai, next) {",
     "const INT_GAP = { ms: 750 }; /* v0.59 (Neil 15 Dec: \"make sure there is a small delay between user answer and fern's next Q\"): ms of quiet after the player's answer before Fern's next line; null = straight on (v0.58) */\nfunction intSay(ai, next) {")
edit(SJ, "const INT_SAY = { min: 1200, max: 1600, base: 1000, perCh: 12 };",
     "const INT_SAY = { min: 1900, max: 2800, base: 1400, perCh: 24 }; /* (v0.59, Neil: \"you could talk for a touch longer too\"; v0.52 was { min: 1200, max: 1600, base: 1000, perCh: 12 }) */")
p = R / 'src/index.html'; h = p.read_text(); p.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.59'", h))
print('v0_59_int_gap: ok')
