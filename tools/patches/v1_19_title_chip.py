# v1.19 TITLE_CHIP (Neil 16 Dec: the post-shot card's title "needs a bit more padding and maybe could be a bit more bold
# (maybe even a diff font)"; picked D from the mocks, "and give lie cost a touch more bottom margin"): the shot number is
# a small dark pill in the display font ("SHOT 2"), then the shot in bold handwriting ("Pull Draw · 7 Iron"); a little
# more room above and below; the lie cost line under it gets more room below. TITLE_CHIP = false: as v1.18.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
edit(R / 'src/js/gm-flags.js', "const LIE_LINE = true;", "const TITLE_CHIP = true; /* v1.19 (Neil 16 Dec, picked D): the post-shot card's title: \"Shot N\" in a small dark pill, then the shot in bold handwriting; false = plain text, as v1.18 */\nconst LIE_LINE = true;")
edit(R / 'src/js/gm-shot.js', "+ (!LIE_LINE && S.lieLoss >= 1 ? ` · lie cost ${S.lieLoss} yds` : '');",
 "+ (!LIE_LINE && S.lieLoss >= 1 ? ` · lie cost ${S.lieLoss} yds` : ''); if (TITLE_CHIP && !holed) { const e = $('#resSub'), m = e.textContent.match(/^Shot (\\d+) · (.*)$/); if (m) { e.textContent = ''; const n = document.createElement('span'); n.className = 'rsN'; n.textContent = 'Shot ' + m[1]; e.append(n, m[2]); } } /* v1.19 TITLE_CHIP */")
H = R / 'src/index.html'
edit(H, "#result.noWord:not(.final):not(.round) #resSub{font-size:19.5px;margin:4px 0 6px}",
 "#result.noWord:not(.final):not(.round) #resSub{font-size:19.5px;margin:4px 0 6px}#result.noWord:not(.final):not(.round) #resSub{margin:7px 0 9px}#resSub .rsN{display:inline-block;font-family:var(--font-display);font-weight:400;letter-spacing:.04em;font-size:13px;line-height:1;background:var(--ink);color:#fffaf0;border-radius:8px;padding:4px 7px 1px;margin-right:6px;vertical-align:2px} /* v1.19 TITLE_CHIP */")
edit(H, "#resLie{text-align:center;font:14px/1 var(--font-hand);opacity:.7;margin:-4px 0 4px}", "#resLie{text-align:center;font:14px/1 var(--font-hand);opacity:.7;margin:-4px 0 12px} /* (v1.19: more room below, was 4px) */")
H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.19'", H.read_text()))
assert H.read_text().count('<style>') == H.read_text().count('</style>')
print('v1_19_title_chip: ok')
