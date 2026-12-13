"""v967 (Neil 13 Dec): Chip and Fern say "himself" / "herself" (he / she, his / her) about the player, not "themselves":
Mae is a she, every other golfer a he (PRN)."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
s = P.read_text()
if 'const PRN = ' not in s:
    a = "function chipSays(R) {"
    assert s.count(a) == 1
    s = s.replace(a, "const PRN = w => w === 'mae' ? { s: 'she', p: 'her', r: 'herself' } : { s: 'he', p: 'his', r: 'himself' }, prn = () => PRN(S.who); /* v967 (Neil 13 Dec: \"let's use himself or herself\"): the player's pronouns (Mae: she) */\n" + a)
    for a, b in [("Can they close it out?", "Can ${prn().s} close it out?"), ("Can they keep it rolling?", "Can ${prn().s} keep it rolling?"),
                 ("goes off first, on their own. ", "goes off first, on ${prn().p} own. "), ("Let's see if they hold on.", "Let's see if ${prn().s} holds on."),
                 ("give themselves a look", "give ${prn().r} a look")]:
        assert a in s, a; s = s.replace(a, b)
    P.write_text(s)
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v967'", h))
