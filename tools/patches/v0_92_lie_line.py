# v0.92 LIE_LINE (Neil 15 Dec: "We don't want the post shot modal title to ever wrap ... it did I guess with a long club
# name"; repro: the lie cost on the end, e.g. "Shot 2 · Low Draw · Pitching W · lie cost 12 yds", took it to two lines;
# "Maybe lie cost should be on second line by itself in a secondary text"; picked it from the mock): the lie cost moves
# out of the shot card's title onto its own small line under it ("Lie cost 12 yds", #resLie), and the title never wraps:
# nowrap, and if it is ever still too wide it shrinks to fit (resFit, down to 13px). LIE_LINE = false: as v0.91.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
H = R / 'src/index.html'; SH = R / 'src/js/gm-shot.js'; HM = R / 'src/js/gm-home.js'; FL = R / 'src/js/gm-flags.js'

edit(H, '<div id="resSub">Shot 1 · 247 yds</div>', '<div id="resSub">Shot 1 · 247 yds</div><div id="resLie" hidden></div>')
edit(H, "#result.noWord #resWord{display:none}",
        "#result #resSub{white-space:nowrap}#resLie{text-align:center;font:14px/1 var(--font-hand);opacity:.7;margin:-4px 0 4px}#result.final #resLie,#result.round #resLie{display:none} /* v0.92 LIE_LINE */#result.noWord #resWord{display:none}")
edit(FL, "const TUT_SHOT_CARD = true;",
     "const LIE_LINE = true; /* v0.92 (Neil 15 Dec: the shot card's title must never wrap; \"lie cost should be on second line by itself in a secondary text\"): the lie cost on its own small line under the title (#resLie), the title nowrap and shrunk to fit if ever too wide (resFit); false = as v0.91 */\nfunction resFit() { const e = document.getElementById('resSub'); if (!e) return; e.style.fontSize = ''; if (!LIE_LINE || !e.clientWidth) return; let f = parseFloat(getComputedStyle(e).fontSize) || 16; while (e.scrollWidth > e.clientWidth + .5 && f > 13) { f -= .5; e.style.fontSize = f + 'px'; } } /* LIE_LINE: one line, always */\nconst TUT_SHOT_CARD = true;")
edit(SH, "+ (S.lieLoss >= 1 ? ` · lie cost ${S.lieLoss} yds` : '');",
         "+ (!LIE_LINE && S.lieLoss >= 1 ? ` · lie cost ${S.lieLoss} yds` : ''); { const lc = $('#resLie'); if (lc) { const on = LIE_LINE && !holed && S.lieLoss >= 1; lc.hidden = !on; lc.textContent = on ? `Lie cost ${S.lieLoss} yds` : ''; } } /* v0.92 LIE_LINE: its own line */")
edit(SH, "if (!tdip && !tHole) { $('#result').hidden = false; app.classList.add('resulting');",
         "if (!tdip && !tHole) { $('#result').hidden = false; resFit(); /* v0.92 LIE_LINE */ app.classList.add('resulting');")
edit(HM, "$('#resWord').textContent = ''; $('#resSub').textContent = '';",
         "$('#resWord').textContent = ''; $('#resSub').textContent = ''; { const lc = $('#resLie'); if (lc) { lc.hidden = true; lc.textContent = ''; } } /* v0.92 LIE_LINE */")
h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.92'", h))
assert H.read_text().count('<style>') == H.read_text().count('</style>')
print('v0_92_lie_line: ok')
