# v0.67 (Neil 15 Dec 15:52: "do it again font size should be the same size as hit the course"): the tutorial end card's
# Do it again button is 19px like Hit the Course (was 16px); its padding is unchanged.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
f = R / 'src/js/tut.js'; s = f.read_text()
a = '#tutO .btnT.again{margin-top:9px;font-size:16px;padding:9px 16px 6px}'
b = '#tutO .btnT.again{margin-top:9px;font-size:19px;padding:9px 16px 6px}'
if b not in s:
    assert s.count(a) == 1; f.write_text(s.replace(a, b))
p = R / 'src/index.html'; h = p.read_text(); p.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.67'", h))
print('v0_67_tut_again_font: ok')
