"""v951 (Neil 13 Dec 13:10-13:11):
- The tour hub's TEE PARTY, MONEY LIST and TROPHY ROOM titles hop letter by letter like the home screen's TEE PARTY (its own
  letterHop keyframes, timing and stagger).
- The hub's Money List button gets a $ coin icon, like the Trophy Room button's cup.
- The hub's You tile is smaller (a 50 px photo, tighter padding) and moves up, and the Tour badge moves up to (almost) touch the
  title.
Run from the repo root: python3 tools/patches/v951_hub_title_hop.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
P = 'src/js/season.js'
def sub(a, b):
    f = R / P; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (a[:90], s.count(a)); f.write_text(s.replace(a, b))
sub("const cupIco = (w = 16, h = 18) =>", "const dolIco = (w = 16, h = 16) => `<svg width=\"${w}\" height=\"${h}\" viewBox=\"0 0 16 16\" aria-hidden=\"true\"><circle cx=\"8\" cy=\"8\" r=\"6.8\" fill=\"#7fd05c\" stroke=\"#1d2a1a\" stroke-width=\"1.5\"/><path d=\"M10.2 5.6q-.8-1-2.3-1-1.9 0-1.9 1.4 0 1.2 2 1.6t2 1.7q0 1.4-2 1.4-1.5 0-2.4-1.1M8 3.4v9.2\" fill=\"none\" stroke=\"#1d2a1a\" stroke-width=\"1.4\" stroke-linecap=\"round\"/></svg>`; /* v951: the Money List button's $ coin */\nconst hopT = t => t.split('').map((ch, k) => ch === ' ' ? '<span class=\"gap\"></span>' : `<span style=\"--i:${k}\">${esc(ch)}</span>`).join(''); /* v951: a title's letters, each its own hop (the home title's) */\nconst cupIco = (w = 16, h = 18) =>")
sub('<button type="button" class="sea-pill" data-go="money" data-v="hub">Money List</button>', '<button type="button" class="sea-pill" data-go="money" data-v="hub">${dolIco()}Money List</button>')
sub('<div class="sea-ttl">Tee Party</div>', '<div class="sea-ttl hop" aria-label="Tee Party">${hopT(\'Tee Party\')}</div>')
sub('<div class="sea-tc"><div class="sea-ttl">Money List</div>', '<div class="sea-tc"><div class="sea-ttl hop" aria-label="Money List">${hopT(\'Money List\')}</div>')
sub('<div class="sea-tc" style="gap:4px"><div class="sea-ttl">Trophy Room</div>', '<div class="sea-tc" style="gap:4px"><div class="sea-ttl hop" aria-label="Trophy Room">${hopT(\'Trophy Room\')}</div>')
a = "#season .sea-hub .sea-mp{font-size:10px;padding:5px 9px 3px} /* v949: End Career under the photo; the tile clear of the Tour badge */"
sub(a, a + "#season .sea-ttl.hop span{display:inline-block;transform-origin:50% 90%;animation:letterHop 2.6s cubic-bezier(.35,0,.35,1) infinite;animation-delay:calc(var(--i) * .085s)}#season .sea-ttl.hop .gap{display:inline-block;width:.28em;animation:none}@media (prefers-reduced-motion:reduce){#season .sea-ttl.hop span{animation:none}}#season .sea-hub .sea-tour{margin-top:-17px}#season .sea-hub .sea-me{margin-top:-4px;padding:8px 12px 8px 10px}#season .sea-hub .sea-me img{width:50px;height:50px;border-radius:12px}#season .sea-hub .sea-meb{padding-bottom:24px;gap:10px}#season .sea-hub .sea-mep{left:calc(10px + 25px);bottom:8px}#season .sea-hub .sea-mp{font-size:9.5px;padding:4px 8px 2px} /* v951: hopping titles; a smaller You tile, higher, the Tour badge up to the title */")
f = R / 'src' / 'index.html'; h = f.read_text(); B = re.search(r"BUILD = 'v(\d+)'", h).group(1)
if int(B) < 951: h = h.replace(f"BUILD = 'v{B}'", "BUILD = 'v951'"); f.write_text(h)
print('v951: hopping titles, $ icon, smaller/higher You tile; BUILD v951')
