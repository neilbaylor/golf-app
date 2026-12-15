# v0.61 (Neil 15 Dec 14:47: "our character talks about 100ms too long now in the interview and fern about 200ms too short"):
# the player's answer beat is 100 ms shorter (INT_SAY), and Fern's mouth keeps going 200 ms after her line has finished
# typing (INT_FERN_TAIL; a tap that finishes the line still stops her at once). The answers come in as before.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'
edit(SJ, "const INT_SAY = { min: 1900, max: 2800, base: 1400, perCh: 24 };",
     "const INT_SAY = { min: 1800, max: 2700, base: 1300, perCh: 24 }; /* (v0.61: 100 ms shorter) */")
edit(SJ, "set('always'); root._mouth = () => set('listen'); typeLine(p, t, tap => { set('listen'); show(!!tap); }); };",
     "set('always'); root._mouth = () => set('listen'); typeLine(p, t, tap => { if (INT_FERN_TAIL && !tap) { clearTimeout(talkTO); talkTO = setTimeout(() => { if (root._int === I) set('listen'); }, INT_FERN_TAIL.ms); } else set('listen'); show(!!tap); }); }; /* (v0.61 INT_FERN_TAIL) */")
edit(SJ, "function intGo() {",
     "const INT_FERN_TAIL = { ms: 200 }; /* v0.61 (Neil 15 Dec: \"fern about 200ms too short\"): Fern's mouth runs on this long after her line has typed out; null = stops with the last letter (v0.60) */\nfunction intGo() {")
p = R / 'src/index.html'; h = p.read_text(); p.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.61'", h))
print('v0_61_int_talk_time: ok')
