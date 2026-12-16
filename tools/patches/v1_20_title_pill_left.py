# v1.20 (Neil 16 Dec: "What if shot 1 was left aligned above pure smooth and draw driver was centered", picked the pill
# on the title's line, "make sure shot 1 is baseline aligned with draw driver"): the post-shot title is a 3-column row:
# the SHOT N pill at the left (in line with the Pure · Smooth tag), the shot centred on the card, and an empty column the
# same as the pill's so the shot stays centred; the columns are baseline-aligned, so the pill's text sits on the title's
# baseline.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
edit(R / 'src/js/gm-shot.js', "n.className = 'rsN'; n.textContent = 'Shot ' + m[1]; e.append(n, m[2]); } } /* v1.19 TITLE_CHIP */",
 "n.className = 'rsN'; n.textContent = 'Shot ' + m[1]; const t = document.createElement('span'); t.className = 'rsT'; t.textContent = m[2]; const z = document.createElement('i'); z.className = 'rsZ'; e.classList.add('rsRow'); e.append(n, t, z); } } /* v1.19 TITLE_CHIP (v1.20: pill left, shot centred, baselines lined up) */")
edit(R / 'src/js/gm-home.js', "$('#resWord').textContent = ''; $('#resSub').textContent = '';", "$('#resWord').textContent = ''; $('#resSub').textContent = ''; $('#resSub').classList.remove('rsRow'); /* (v1.20) */")
H = R / 'src/index.html'
edit(H, "#resSub .rsN{display:inline-block;", "#resSub.rsRow{display:grid;grid-template-columns:1fr auto 1fr;align-items:baseline;column-gap:8px}#resSub.rsRow .rsN{justify-self:start;margin-right:0}#resSub.rsRow .rsT{min-width:0}#resSub.rsRow .rsZ{display:block} /* v1.20: pill left, shot centred, one baseline */#resSub .rsN{display:inline-block;")
H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.20'", H.read_text()))
assert H.read_text().count('<style>') == H.read_text().count('</style>')
print('v1_20_title_pill_left: ok')
# the row class only while the pill is on: every title set clears it first
edit(R / 'src/js/gm-shot.js', "if (TITLE_CHIP && !holed) { const e = $('#resSub'),", "$('#resSub').classList.remove('rsRow'); if (TITLE_CHIP && !holed) { const e = $('#resSub'),")
print('v1_20 clear: ok')
# measured at 2x on the tilted card: the pill's letters sat 1.5px above the title's baseline (the display font's own
# baseline), so the pill drops 1.5px
edit(H, "#resSub.rsRow .rsN{justify-self:start;margin-right:0}", "#resSub.rsRow .rsN{justify-self:start;margin-right:0;position:relative;top:1.5px}")
print('v1_20 baseline nudge: ok')
