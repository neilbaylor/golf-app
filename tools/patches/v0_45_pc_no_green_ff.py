# v0.45 (Neil 15 Dec 09:16: "I thought we still show pin cam when they're holding FF"): he's right - holding fast-forward
# only drops the pin cam's slow-mo (S.pc.skip); the camera and its Dart! sticker still show. v0.43's PC_NO_GREEN wrongly
# let GREEN! through when the shot was fast-forwarded. It now keys only on the sticker having shown (S.pc.landed + word).
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
f = R / 'src/js/gm-shot.js'; s = f.read_text()
a = "if (PC_NO_GREEN && L === 'green' && S.pc && S.pc.word && S.pc.landed && !S.pc.skip) return;"
b = "if (PC_NO_GREEN && L === 'green' && S.pc && S.pc.word && S.pc.landed) return; /* (v0.45: also when fast-forwarded: the sticker still shows) */"
if b not in s:
    assert s.count(a) == 1; f.write_text(s.replace(a, b))
p = R / 'src/index.html'; h = p.read_text(); p.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.45'", h))
print('v0_45_pc_no_green_ff: ok')
