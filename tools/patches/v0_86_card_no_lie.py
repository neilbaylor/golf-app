# v0.86 CARD_NO_LIE (Neil 15 Dec 18:42/18:44: "In the post shot modal we don't need to show where the ball is. We just
# told you a second ago anyway. Remove that title" / "bold Shot 1 · Draw · Driver and slightly increase its font"):
# the post-shot card drops its lie title (FAIRWAY!, IN THE ROUGH, hazards ... the stamp already said it); a holed shot
# keeps its score word (BIRDIE! ...). The "Shot 1 · Draw · Driver" line is bold and 2px bigger there. false = as v0.85.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SH = R / 'src/js/gm-shot.js'
edit(SH, "  $('#resWord').textContent = word;",
     "  $('#resWord').textContent = word; $('#result').classList.toggle('noWord', !!(CARD_NO_LIE && !holed && !ACE)); /* v0.86 CARD_NO_LIE */")
edit(SH, "function callLie(S, L, at) {",
     "const CARD_NO_LIE = true; /* v0.86 (Neil 15 Dec: \"we don't need to show where the ball is ... Remove that title\"): the post-shot card has no lie title (a holed shot keeps its score word); its Shot · shape · club line is bold and a touch bigger; false = as v0.85 */\nfunction callLie(S, L, at) {")
IX = R / 'src/index.html'
edit(IX, "#app.resBig #result:not(.final):not(.round) #resSub{font-size:17.5px;margin:2px 0 5px}",
     "#app.resBig #result:not(.final):not(.round) #resSub{font-size:17.5px;margin:2px 0 5px}#result.noWord #resWord{display:none}#result.noWord #resSub{font-weight:700}#app.resBig #result.noWord:not(.final):not(.round) #resSub{font-size:19.5px;margin:4px 0 6px} /* v0.86 CARD_NO_LIE */")
h = IX.read_text(); IX.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.86'", h))
print('v0_86_card_no_lie: ok')
