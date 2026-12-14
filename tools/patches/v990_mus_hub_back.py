"""v990 (Neil 13 Dec: quitting a tour round back to the tour hub, no music): v964's crest Tee Off skips the Teeing Off card,
and that card's showScr was what used up play()'s musNext = null; so the null waited and the next screen (the hub after a
quit) took it: no track. Now the crest path hands it over at once (seaMus(): the booth's music fades with the crest, and
musNext is back to the home song for the next screen)."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, "root.querySelector('.sea-booth .sea-chm img'); if (!fromEl) showScr(teeing(day));", "root.querySelector('.sea-booth .sea-chm img'); if (!fromEl) showScr(teeing(day)); else seaMus(); /* (v990: the crest path takes musNext's null itself, so it doesn't wait for the next screen) */")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v990'", h))
