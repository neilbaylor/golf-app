# v0.25 (Neil 14 Dec 19:32), the booth (announcers):
# - the back button says "‹ Tour" (was a bare ‹);
# - the LIVE badge sits on the TV, top left, not next to the back button;
# - (19:32) the Season button's slide comes up from the bottom, and Home drops it back down (SEA_SLIDE, was from the top);
# - (19:34) the tour is called Tour, not Season: New Tour (was New Season), Start Tour, and the home button reads Tour;
# - the TV is cleaned up: no window-cross lines, and the clouds sit lower so a wide TV doesn't cut one off at the top edge.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70], s.count(a)); f.write_text(s.replace(a, b))
P = 'src/js/season.js'
edit(P, '<span class="sea-hl"><button type="button" class="sea-pill" data-go="hub" data-nav="pop" aria-label="Back to the tour">‹</button><span class="sea-dsp sea-live"><i></i>Live</span></span>',
        '<span class="sea-hl"><button type="button" class="sea-pill" data-go="hub" data-nav="pop" aria-label="Back to the tour">‹ Tour</button></span>')
edit(P, '<div class="sea-win">${windowArt(e)}</div>',
        '<div class="sea-win">${windowArt(e)}<span class="sea-dsp sea-live sea-wlive"><i></i>Live</span></div>')
f = R / P; t = f.read_text(); X = '<path d="M173 0 v250 M0 120 h346" stroke="#1d2a1a" stroke-width="3" opacity=".2"/>' 
if X in t: assert t.count(X) == 1; f.write_text(t.replace(X, '')) # (the window cross; an explicit remove, since its replacement text is everywhere)
edit(P, '<g fill="#fff" stroke="#1d2a1a" stroke-width="2.5"><path d="M60 128 q10-20 30-14',
        '<g fill="#fff" stroke="#1d2a1a" stroke-width="2.5" transform="translate(0 38)"><path d="M60 128 q10-20 30-14')
edit(P, "#season .sea-hl{display:flex;align-items:center;gap:8px}",
        "#season .sea-hl{display:flex;align-items:center;gap:8px}#season .sea-win .sea-wlive{position:absolute;left:12px;top:12px;z-index:2} /* BOOTH_TV (v0.25) */")
edit(P, "root.animate([{ transform: 'translateY(-100%)' }, { transform: 'none' }], { duration: SEA_SLIDE.inMs", "root.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: SEA_SLIDE.inMs")
edit(P, "root.animate([{ transform: 'none' }, { transform: 'translateY(-100%)' }], { duration: SEA_SLIDE.outMs", "root.animate([{ transform: 'none' }, { transform: 'translateY(100%)' }], { duration: SEA_SLIDE.outMs")
edit(P, "the Season button's open slides down from the top, Home slides it back up;", "the Season button's open slides up from the bottom (v0.25, Neil: was from the top), Home drops it back down;")
edit(P, '<div class="sea-tc"><div class="sea-ttl">New Season</div></div>', '<div class="sea-tc"><div class="sea-ttl">New Tour</div></div>')
edit(P, "${goBtn('Start Season', 'begin')}", "${goBtn('Start Tour', 'begin')}")
edit(P, '</svg>Season`; mp.after(b);', '</svg>Tour`; mp.after(b);')
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.25'", s, count=1)
if s2 != s: f.write_text(s2)
