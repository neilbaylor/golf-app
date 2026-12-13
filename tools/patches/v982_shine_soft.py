"""v982 (Neil 13 Dec): the TOUR badge's shine more subtle: a softer, narrower band at about half the brightness, and a smaller pop (4%)."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, "width:60%;background:linear-gradient(100deg,rgba(255,226,120,0) 0%,rgba(255,236,160,.85) 45%,rgba(255,255,255,.95) 50%,rgba(255,236,160,.85) 55%,rgba(255,226,120,0) 100%);",
 "width:45%;background:linear-gradient(100deg,rgba(255,226,120,0) 0%,rgba(255,236,160,.28) 42%,rgba(255,250,225,.45) 50%,rgba(255,236,160,.28) 58%,rgba(255,226,120,0) 100%);")
edit(P, "@keyframes tourPop{0%,34%,50%,100%{scale:1}40%{scale:1.08}}", "@keyframes tourPop{0%,34%,50%,100%{scale:1}40%{scale:1.04}}")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v982'", h))
