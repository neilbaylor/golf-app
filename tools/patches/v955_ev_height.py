"""v955 (Neil 13 Dec): the hub's course tiles on a tall phone only a touch taller than on an
iPhone SE (crest 42 not 48, padding 6 not 9; fitRoom grows the gaps, the tiles at most 1.5px)."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, "g = sp > 0 ? Math.min(10, sp * .6 / (E.length - 1))", "g = sp > 0 ? Math.min(EV_FIT.gap, sp * .8 / (E.length - 1))")
edit(P, "p = sp > 0 ? Math.min(5, rest / (2 * E.length))", "p = sp > 0 ? Math.min(EV_FIT.pad, rest / (2 * E.length))")
edit(P, "function fitRoom(sc) {", "const EV_FIT = { gap: 16, pad: 1.5 }; /* v955 (Neil 13 Dec): spare room goes to the gaps; the tiles grow at most pad px top and bottom (was 10 / 5) */\nfunction fitRoom(sc) {")
edit(P, "#season .sea-hub .sea-mp{font-size:9.5px;padding:4px 8px 2px} /* v951:",
 "#season .sea-hub{--crest:42px}#season .sea-hub .sea-ev,#season .sea-hub .sea-ev.next,#season .sea-hub .sea-ev.major:not(.played){padding-top:6px;padding-bottom:6px}@media (max-height:720px){#season .sea-hub{--crest:40px}#season .sea-hub .sea-ev,#season .sea-hub .sea-ev.next,#season .sea-hub .sea-ev.major:not(.played){padding-top:5px;padding-bottom:5px}} /* v955: the course tiles near SE height on tall phones */"
 "#season .sea-hub .sea-mp{font-size:9.5px;padding:4px 8px 2px} /* v951:")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v95[0-4]'", "BUILD = 'v955'", h))
