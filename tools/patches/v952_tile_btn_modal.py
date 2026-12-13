"""v952 (Neil 13 Dec): the You tile shorter (End Career sits over the photo's foot, no empty
band under the text); the tour's yellow button at the home PLAY button's height and size
(read off #playBtn); End Career modal: no full stop, less space above the line.
Also removes v951's CSS block if it was put in twice."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'; H = R / 'src/index.html'

def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))

s = P.read_text()
blk = re.search(r'#season \.sea-ttl\.hop span\{.*?/\* v951: hopping titles[^*]*\*/', s)
if blk and s.count(blk.group(0)) > 1:
    s = s.replace(blk.group(0), '', 1); P.write_text(s)

edit(P, '<p>A new career starts from Season 1.</p>', '<p>A new career starts from Season 1</p>')

edit(P, "function fitTtl(sc) { const bt = document.getElementById('bootTitle')",
 "let btnFit = null; /* v952: the home PLAY button's bottom gap and height, kept from the last time it was on screen */\n"
 "function fitBtn() { const pb = document.getElementById('playBtn'); if (pb && pb.offsetHeight > 20) { const r = pb.getBoundingClientRect(), h = pb.offsetHeight, cy = (r.top + r.bottom) / 2, pr = document.createElement('div'); pr.style.cssText = 'position:fixed;visibility:hidden;height:env(safe-area-inset-bottom,0px)'; document.body.appendChild(pr); const ib = pr.offsetHeight; pr.remove(); const b = innerHeight - (cy + h / 2) - ib; if (b >= 0 && b < 160 && h < 120) btnFit = { b: Math.round(b), h: Math.round(h) }; }\n"
 "  if (root) { root.style.setProperty('--btnB', btnFit ? btnFit.b + 'px' : ''); root.style.setProperty('--btnH', btnFit ? btnFit.h + 'px' : ''); if (!btnFit) { root.style.removeProperty('--btnB'); root.style.removeProperty('--btnH'); } } } /* v952 (Neil 13 Dec): the tour's yellow button where PLAY is on the home screen */\n"
 "function fitTtl(sc) { fitBtn(); const bt = document.getElementById('bootTitle')")

edit(P, "#season .sea-hub .sea-mp{font-size:9.5px;padding:4px 8px 2px} /* v951: hopping titles; a smaller You tile, higher, the Tour badge up to the title */",
 "#season .sea-hub .sea-mp{font-size:9.5px;padding:4px 8px 2px} /* v951: hopping titles; a smaller You tile, higher, the Tour badge up to the title */"
 "#season .sea-hub .sea-me{padding:7px 12px 7px 10px}#season .sea-hub .sea-meb{padding-bottom:11px;min-height:0}#season .sea-hub .sea-mep{bottom:3px}#season .sea-hub .sea-mp{box-shadow:0 0 0 2px #1d2a1a;padding:3px 7px 1px} /* v952: End Career over the photo's foot, the tile no taller than its row */"
 "#season .sea-modal .qcard p{margin-top:-4px} /* v952: the modal's line closer to its title */")

s = P.read_text(); s = re.sub(r"BUILD = 'v\d+'", "BUILD = 'v952'", s) if "BUILD = 'v" in s else s; P.write_text(s)
h = H.read_text(); h2 = re.sub(r"BUILD='v\d+'|BUILD = 'v\d+'", lambda m: m.group(0).split("'")[0] + "'v952'", h, count=1); H.write_text(h2)
