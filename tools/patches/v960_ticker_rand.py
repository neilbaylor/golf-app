"""v960 (Neil 13 Dec): the TPTV ticker slides in after a random 2.5-3.5 s of calm."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, "if (++calm < TK_CALM) return; clearInterval(iv); showTicker(who, msg); }, 500); } const TK_CALM = 6; /* v958 (Neil 13 Dec: \"slightly delayed\"): half-second ticks of calm before it slides in (was 3) */",
 "if (++calm < TK_CALM) return; clearInterval(iv); const go = () => { if (!liveOk()) return; if (typeof G !== 'undefined' && G.view === 'flight') return setTimeout(go, 500); showTicker(who, msg); }; setTimeout(go, Math.random() * TK_JIT); }, 500); } const TK_CALM = 5, TK_JIT = 1000; /* v958/v960 (Neil 13 Dec): 2.5 s of calm (half-second ticks), then a random 0-1 s more: 2.5-3.5 s */")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9(5\d)'", "BUILD = 'v960'", h))
