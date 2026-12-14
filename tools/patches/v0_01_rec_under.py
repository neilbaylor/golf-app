"""v0.01 (Neil 13 Dec: a friend's -11 on Toronto Hunt's 9 (24) broke the record on screen but didn't save): the server's
'implausible' floor refused anything more than 10 under par on 9 holes (18 under on 18). With the longer driver and the
easier game that's reachable now. REC_UNDER: 9 holes may be up to 16 under, 18 holes up to 30 under (the token, the
per-hole timings and the signature still guard against forged scores)."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
S = R / 'server.js'
s = S.read_text()
pairs = [("if (tot < REC_PAR[c][f] - (need === 18 ? 18 : 10)) return { err: 'implausible' };", "if (tot < REC_PAR[c][f] - (need === 18 ? REC_UNDER[18] : REC_UNDER[9])) return { err: 'implausible' };"),
         ("const P = REC_PAR[c][f]; if (tot < P - (need === 18 ? 18 : 10)) return no('implausible');", "const P = REC_PAR[c][f]; if (tot < P - (need === 18 ? REC_UNDER[18] : REC_UNDER[9])) return no('implausible');")]
for a, b in pairs:
    if b not in s:
        assert s.count(a) == 1, a; s = s.replace(a, b)
if 'const REC_UNDER' not in s:
    i = s.index('\n', s.index("const REC_PAR")) + 1 if "const REC_PAR" in s else None
    assert i, 'REC_PAR'
    s = s[:i] + "const REC_UNDER = { 9: 16, 18: 30 }; /* v0.01 (Neil 13 Dec): the most under par a score may be (9 holes / 18); was 10 / 18, which refused a real -11 on Toronto Hunt */\n" + s[i:]
S.write_text(s)
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.01'", h))
