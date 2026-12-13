"""v959 (Neil 13 Dec, picked H3 + M3): the tour hub on club green (diagonal mown stripes),
the Money List on soft mint with faint $ signs."""
import pathlib, re, urllib.parse
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
svg = ('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64">'
       '<text x="14" y="28" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="20" fill="#1f6b3a" fill-opacity=".09" transform="rotate(-14 20 20)">$</text>'
       '<text x="44" y="60" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="20" fill="#1f6b3a" fill-opacity=".09" transform="rotate(10 50 50)">$</text></svg>')
uri = "url(\\\"data:image/svg+xml," + urllib.parse.quote(svg, safe='') + "\\\")"
edit(P, "#season .sea-bgsky{position:absolute;inset:0;background:linear-gradient(#8fd0f5 0,#bfe6ff 46%,#6cbf4a 46%,#5cb043 100%)}",
 "#season .sea-bgsky{position:absolute;inset:0;background:repeating-linear-gradient(135deg,#246f3e 0 26px,#20663a 26px 52px)} /* v959 (Neil 13 Dec, H3): club green, mown stripes (was sky over grass) */")
edit(P, "#season .sea-money{background:linear-gradient(#bfe6ff 0,#bfe6ff 80%,#5cb043 80%)}",
 "#season .sea-money{background:" + uri + " 0 0/64px 64px,linear-gradient(#d9f0d0,#bfe3b3)} /* v959 (Neil 13 Dec, M3): mint with faint $ signs */")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v95[0-8]'", "BUILD = 'v959'", h))
