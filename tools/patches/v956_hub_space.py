"""v956 (Neil 13 Dec): on a tall phone more room under the You tile, less between the course tiles
(fitRoom gives the events' top margin up to EV_FIT.top first, the gaps at most EV_FIT.gap)."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, "const EV_FIT = { gap: 16, pad: 1.5 };", "const EV_FIT = { gap: 7, pad: 1.5, top: 40 }; /* v956: top = the most the events move down from the You tile, taken first */")
edit(P, "const sp = end(); if (E.length > 1 && Math.abs(sp) > 2) { const g0 = parseFloat(getComputedStyle(evs).rowGap)",
 "if (EV_FIT.top) { evs.style.marginTop = ''; const s0 = end(); if (s0 > 2) evs.style.marginTop = (parseFloat(getComputedStyle(evs).marginTop) || 0) + Math.min(EV_FIT.top, s0 * .5) + 'px'; } /* v956 */ const sp = end(); if (E.length > 1 && Math.abs(sp) > 2) { const g0 = parseFloat(getComputedStyle(evs).rowGap)")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v95[0-5]'", "BUILD = 'v956'", h))
# v956 (Neil 13 Dec, option E2): the You tile black, a big round photo hanging off its left edge,
# the money in a yellow chip, End Career a tab on the top-right corner (Defending Champ moves left)
edit(P, "#season .sea-modal .qcard p{margin-top:-4px} /* v952: the modal's line closer to its title */",
 "#season .sea-modal .qcard p{margin-top:-4px} /* v952: the modal's line closer to its title */"
 "#season .sea-hub .sea-me{background:#1d2a1a;color:#fffaf0;box-shadow:3px 5px 0 rgba(29,42,26,.5);padding:10px 14px 10px 68px}#season .sea-hub .sea-me img{position:absolute;left:-14px;top:50%;margin-top:-37px;width:74px;height:74px;border-radius:50%;border:3.5px solid #ffd23f;box-shadow:2px 3px 0 #1d2a1a;background:#bfe6ff}#season .sea-hub .sea-meb{padding-bottom:0}#season .sea-hub .sea-me .sea-big{background:#ffd23f;color:#1d2a1a;padding:5px 10px 1px;border-radius:10px;display:inline-block;box-shadow:0 0 0 2px #1d2a1a}#season .sea-hub .sea-mer{text-align:right}#season .sea-hub .sea-mep{left:auto;right:16px;top:-13px;bottom:auto;transform:rotate(2deg)}#season .sea-hub .sea-def{right:auto;left:70px}"
 "@media (max-height:720px){#season .sea-hub .sea-me{padding:8px 12px 8px 58px}#season .sea-hub .sea-me img{left:-12px;width:64px;height:64px;margin-top:-32px}#season .sea-hub .sea-def{left:60px}} /* v956: the You tile, option E2 */")
# v956 (Neil 13 Dec): Tee Off's words centred in the button (Luckiest Guy sits high: about .25em more on top)
edit(P, "letter-spacing:.04em;padding:4px 10px 0;white-space:nowrap;transform:rotate(-.6deg);cursor:pointer;z-index:2}",
 "letter-spacing:.04em;padding:calc(4px + .25em) 10px 0;white-space:nowrap;transform:rotate(-.6deg);cursor:pointer;z-index:2}")
