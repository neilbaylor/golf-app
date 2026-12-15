# v0.43 PC_NO_GREEN (Neil 15 Dec 09:07: "When pin cam shows up and we say Dart we don't need to also say GREEN! in yellow.
# It's obviously on the green"): when the pin cam showed its sticker (Kick in! / Stuffed! / Dart!), the ball finishing on
# the green gets no big lie stamp; the caddie's line still plays. false = as v0.42.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:60]); p.write_text(s.replace(a, b))
SH = R / 'src/js/gm-shot.js'
edit(SH, "  if (L === 'green' && ['chip', 'pitch', 'flop', 'sand'].includes(G.mode)) return; /* a short-game shot that finds the green needs no stamp */\n",
     "  if (L === 'green' && ['chip', 'pitch', 'flop', 'sand'].includes(G.mode)) return; /* a short-game shot that finds the green needs no stamp */\n"
     "  if (PC_NO_GREEN && L === 'green' && S.pc && S.pc.word && S.pc.landed && !S.pc.skip) return; /* PC_NO_GREEN: the pin cam already said Dart! (or Stuffed! / Kick in!) */\n")
edit(SH, "function callLie(S, L, at) {",
     "const PC_NO_GREEN = true; /* v0.43 (Neil 15 Dec: \"When pin cam shows up and we say Dart we don't need to also say GREEN! in yellow\"): no ON THE GREEN stamp after the pin cam's sticker; false = as v0.42 */\nfunction callLie(S, L, at) {")
p = R / 'src/index.html'; h = p.read_text(); p.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.43'", h))
print('v0_43_pc_no_green: ok')
