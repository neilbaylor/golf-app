"""v980 (Neil 13 Dec): Money List and Trophy Room titles no longer hop; on the tour hub, as the TEE PARTY hop wave ends
(its last letter lands about 1.4 s into each 2.6 s loop), the TOUR badge gives a little pop and a gold shine sweeps
across it, every loop."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, "<div class=\"sea-ttl hop\" aria-label=\"Money List\">${hopT('Money List')}</div>", "<div class=\"sea-ttl\">Money List</div>")
edit(P, "<div class=\"sea-ttl hop\" aria-label=\"Trophy Room\">${hopT('Trophy Room')}</div>", "<div class=\"sea-ttl\">Trophy Room</div>")
edit(P, "#season .sea-hub .sea-tour{margin-top:-17px}",
 "#season .sea-hub .sea-tour{margin-top:-17px}#season .sea-hub .sea-tour{position:relative;overflow:hidden;animation:tourPop 2.6s cubic-bezier(.35,0,.35,1) infinite}#season .sea-hub .sea-tour::after{content:'';position:absolute;top:-20%;bottom:-20%;left:0;width:60%;background:linear-gradient(100deg,rgba(255,226,120,0) 0%,rgba(255,236,160,.85) 45%,rgba(255,255,255,.95) 50%,rgba(255,236,160,.85) 55%,rgba(255,226,120,0) 100%);transform:translateX(-120%) skewX(-12deg);animation:tourShine 2.6s ease-in-out infinite;pointer-events:none;mix-blend-mode:screen}"
 "@keyframes tourShine{0%,48%{transform:translateX(-120%) skewX(-12deg)}74%,100%{transform:translateX(230%) skewX(-12deg)}}@keyframes tourPop{0%,46%,62%,100%{scale:1}52%{scale:1.08}}@media (prefers-reduced-motion:reduce){#season .sea-hub .sea-tour,#season .sea-hub .sea-tour::after{animation:none}#season .sea-hub .sea-tour::after{display:none}} /* v980: the TOUR badge pops and shines as the TEE PARTY hop wave ends */")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v980'", h))
