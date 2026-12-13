"""v958 (Neil 13 Dec): the TPTV ticker a little later: 3 s of calm on the new hole (was 1.5 s)."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, "if (busy) { calm = 0; return; } if (++calm < 3) return; clearInterval(iv); showTicker(who, msg); }, 500); }",
 "if (busy) { calm = 0; return; } if (++calm < TK_CALM) return; clearInterval(iv); showTicker(who, msg); }, 500); } const TK_CALM = 6; /* v958 (Neil 13 Dec: \"slightly delayed\"): half-second ticks of calm before it slides in (was 3) */")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v95[0-7]'", "BUILD = 'v958'", h))
edit(P, "|| $('#holeLdr')?.classList.contains('on'); if (!liveOk() || n > 80)", "|| $('#holeLdr')?.classList.contains('on') || (typeof G !== 'undefined' && G.view === 'flight'); if (!liveOk() || n > 80)")
