"""v972 (Neil 13 Dec: "harder but I was still able to do it"): the double-tap guard's window wider (500 ms, 60 px; iOS
counts a double tap well past 320 ms) and every tap now starts a new window, so a third quick tap (the second one's
pair, to Safari) is caught too."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
H = R / 'src/index.html'
s = H.read_text()
for a, b in [("var DBLTAP_GUARD = { ms: 320, px: 40 };", "var DBLTAP_GUARD = { ms: 500, px: 60 }; /* (v972: was 320 / 40) */"),
             ("lt = near ? 0 : now; lx = t.clientX;", "lt = now; lx = t.clientX; /* (v972: every tap opens a new window) */")]:
    if b not in s:
        assert s.count(a) == 1, a; s = s.replace(a, b)
s = re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v972'", s); H.write_text(s)
