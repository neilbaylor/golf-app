# v1.43: SEA_TAB_FILL (Neil 18 Dec, Android tablet 800x1106 portrait: "On my tablet the TPTV and other tour screens aren't filling the screen.
# They have the same letterboxing as my desktop. It should fill there like the Home Screen does." and "the full leaderboard overlay during tour
# gameplay has a similar issue on the tablet. It's only in the middle part of the screen.")
# What limited it: v0.57 SEA_TAB_BOX, a media query (min-width:600px and min-height:600px, not DESK_BOX) that put #season and #seaSheet in a
# min(100vw, max(430px, min(560px, 46vh))) column on the game's backdrop (509 px of the tablet's 800).
# Now the tour does what the home screen does (TABLET_FILL): wider than a phone and not letterboxed, it fills the window; where the home screen's
# stickers grow (html.uiS: a tablet-sized screen, --ui = min(w / 430, h / 932)), #season and #seaSheet are laid out as a screen of
# (window / --ui) and grown by --ui from the top-left corner, like #boot: the backdrops (stripes, booth, studio, payday green) cover the whole
# screen, the type and cards grow with the home screen's, and the tour's title and yellow button land where TEE PARTY and PLAY are. Inside that
# tablet layout the content keeps a column (--seaCW: 560 px of layout, centred) so boards and cards are wider than a phone's without being
# stretched across the screen; the yellow button is PLAY's width (the home's --playW rule). The in-round panel under the golfer's badge grows
# with the HUD too, and the hub's event board (the HUB_BOARD modal) is as wide as the in-round full board. Where home is letterboxed (DESK_BOX: desktop, a tablet on its side) the tour keeps the same letterbox (as v0.17), scaled
# the same as home inside it; during a desktop round (DESK_FULL) the full leaderboard keeps v0.57's column. Phones (under 600 px) never match
# any of it: pixel-identical. The few places that turn screen px into the tour's px (fitRoom, fitBtn, fitTtl, the interview's wipe and
# freeze, the board's swipe-down) divide by the scale in force (1 everywhere but a scaled tablet).
# SEA_TAB_FILL = null: as v1.43.
import re
def edit(p, a, b):
    s = open(p).read()
    if b in s: return
    assert s.count(a) == 1, (p, s.count(a), a[:80])
    open(p, 'w').write(s.replace(a, b))
E = 'src/js/season.js'
H = 'src/index.html'

edit(E, "const SEA_SLIDE = {",
     "const SEA_TAB_FILL = true; if (SEA_TAB_FILL) document.documentElement.classList.add('seaTF'); /* v1.43 SEA_TAB_FILL (Neil 18 Dec, his tablet: \"It should fill there like the Home Screen does\"): wider than a phone and not letterboxed, the tour and its full leaderboard fill the window as the home screen does; on a tablet-sized screen (html.uiS) laid out at window / --ui and grown by --ui like #boot, the content in a centred column (560 px of layout, --seaCW in the CSS) with the yellow button PLAY's width. Letterboxed windows (DESK_BOX) as before; phones untouched. null = v0.57's tablet column */\n"
     "const tfK = () => { const c = document.documentElement.classList; return SEA_TAB_FILL && c.contains('seaTF') && c.contains('uiS') && !c.contains('dfull') && typeof UIS !== 'undefined' ? UIS.s || 1 : 1; }; /* SEA_TAB_FILL: screen px per tour px (1 unless the tour is grown) */\n"
     "const SEA_SLIDE = {")

# screen px -> the tour's px where it is grown (k = 1 everywhere else: the same numbers as before)
edit(E, "lim = Math.min(sb.bottom, innerHeight) - (parseFloat(getComputedStyle(s).paddingBottom) || 0) - 2, end = () => lim - s.lastElementChild.getBoundingClientRect().bottom;",
     "k = tfK(), lim = Math.min(sb.bottom, innerHeight) / k - (parseFloat(getComputedStyle(s).paddingBottom) || 0) - 2, end = () => lim - s.lastElementChild.getBoundingClientRect().bottom / k;")
edit(E, "|| rows[0].getBoundingClientRect().height;", "|| rows[0].getBoundingClientRect().height / k;")
edit(E, "b = innerHeight - (cy + h / 2) - ib;", "k = tfK(), b = (innerHeight - (cy + h * k / 2)) / k - ib; /* (SEA_TAB_FILL: h is the home's own px, grown by the same k) */")
edit(E, "const dy = br.top - t.getBoundingClientRect().top;", "const dy = (br.top - t.getBoundingClientRect().top) / tfK();")
edit(E, "const rr = root.getBoundingClientRect(), G = top._cwG = { w: cw, sl: top.getBoundingClientRect().left - rr.left, l: rr.left, vw: innerWidth };",
     "const rr = root.getBoundingClientRect(), k = tfK(), G = top._cwG = { w: cw / k, sl: (top.getBoundingClientRect().left - rr.left) / k, l: rr.left / k, vw: innerWidth / k, ih: innerHeight / k }; /* (SEA_TAB_FILL: in #season's own px) */")
edit(E, "const o = INT_STING.off + .0887 * innerHeight,", "const o = INT_STING.off + .0887 * (G.ih || innerHeight),")
edit(E, "const h = st.getBoundingClientRect().height; st.dataset.fz = h;", "const h = st.getBoundingClientRect().height / tfK(); st.dataset.fz = h;")
edit(E, "room = np ? Math.max(0, st.getBoundingClientRect().bottom - np.getBoundingClientRect().bottom - INT_PLATE.gap) : 36",
     "room = np ? Math.max(0, (st.getBoundingClientRect().bottom - np.getBoundingClientRect().bottom) / tfK() - INT_PLATE.gap) : 36")
edit(E, "b.style.transform = `translateY(${dy}px)`;", "b.style.transform = `translateY(${dy / tfK()}px)`;")
edit(E, "panel.style.left = Math.max(8, r.left - 6) + 'px'; panel.style.top = (r.bottom + 22) + 'px';",
     "const pk = tfK(); panel.style.left = Math.max(8, r.left - 6 * pk) + 'px'; panel.style.top = (r.bottom + 22 * pk) + 'px'; /* (SEA_TAB_FILL: the gap under the badge grows with it) */")

# v0.57 SEA_TAB_BOX: only without SEA_TAB_FILL, and in a desktop round (DESK_FULL)
edit(E, "html:not(.dbox) #season,html:not(.dbox) #seaSheet{--seaTW",
     "html:not(.dbox):not(.seaTF) #season,html:not(.dbox):not(.seaTF) #seaSheet,html.seaTF.dfull #season,html.seaTF.dfull #seaSheet{--seaTW")
edit(E, "html:not(.dbox) #season{box-shadow", "html:not(.dbox):not(.seaTF) #season,html.seaTF.dfull #season{box-shadow")
edit(E, "html:not(.dbox) #season::before{", "html:not(.dbox):not(.seaTF) #season::before,html.seaTF.dfull #season::before{")

TF = "html.seaTF.uiS:not(.dfull)"
CSS = (
 "/* v1.43 SEA_TAB_FILL: a tablet-sized screen (html.uiS, never a phone): the tour and its full leaderboard as the home screen, a screen of (window / --ui) grown by --ui; the content in a centred column (--seaCW); the yellow button PLAY's width */\n"
 f"{TF} #season,{TF} #seaSheet{{right:auto;bottom:auto;width:calc(100% / var(--ui));height:calc(100% / var(--ui));transform-origin:0 0;scale:var(--ui)}}html.seaTF.uiS.dbox #season,html.seaTF.uiS.dbox #seaSheet{{width:calc(var(--boxW) / var(--ui))}}\n"
 f"{TF} #season{{--seaCW:min(100%,560px);--ttlTop:calc(max(calc(4vh / var(--ui)),calc(max(env(safe-area-inset-top,0px),var(--sat0,0px)) + 30px),58px) - max(14px,calc(env(safe-area-inset-top,0px) + 6px)) + 3px)}}\n"
 f"{TF} #season .sea-s{{padding-left:max(var(--side),env(safe-area-inset-left,0px),calc((100% - var(--seaCW)) / 2 + var(--side)));padding-right:max(var(--side),env(safe-area-inset-right,0px),calc((100% - var(--seaCW)) / 2 + var(--side)))}}\n"
 f"{TF} #season .sea-go{{left:max(var(--side),calc(50% - min(348px,100% - 32px) / 2));right:max(var(--side),calc(50% - min(348px,100% - 32px) / 2))}}\n"
 f"{TF} #seaSheet .ss-b{{top:max(120px,calc(26vh / var(--ui)))}}\n"
 f"{TF} #season .sea-win{{left:max(18px,calc((100% - var(--seaCW)) / 2 + 18px));right:max(18px,calc((100% - var(--seaCW)) / 2 + 18px))}}{TF} #season .sea-anc.l{{left:max(4px,calc((100% - var(--seaCW)) / 2 + 4px))}}{TF} #season .sea-anc.r{{right:max(4px,calc((100% - var(--seaCW)) / 2 + 4px))}} /* the booth: the window and Chip and Fern in the column, the wall, desk and chyron across the screen */\n"
 f"{TF} #season .sea-talk{{padding-left:max(var(--side),env(safe-area-inset-left,0px),calc((100% - var(--seaCW)) / 2 + var(--side)));padding-right:max(var(--side),env(safe-area-inset-right,0px),calc((100% - var(--seaCW)) / 2 + var(--side)))}}\n"
 f"{TF} #seaPanel{{transform-origin:0 0;scale:var(--ui)}}\n"
 f"{TF} #season .sea-lbm{{width:100%}}{TF} #season .sea-lbm .sea-lb:not(.lbgap):not(.hd){{height:36px}} /* the hub's event board (HUB_BOARD modal): as wide as the in-round full board, rows a touch taller */\n"
)
edit(E, "vertical-align:1px}\n`;", "vertical-align:1px}\n" + CSS + "`;")

s = open(H).read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.43'", s, count=1)
if s2 != s: open(H, 'w').write(s2)

# TAG_UIS (Neil 18 Dec, his tablet's home screen: the "HITS IT STRAIGHT · RIGHTY" pill looked doubled, a bigger bubble with a tail behind it):
# STATS_BELT's place() finds the picked golfer's tile by comparing its screen-px centre with the band's left (screen px) plus half its
# offsetWidth (the home screen's own px, which TABLET_FILL grows by --ui), within 40 px. On a tablet that sum misses the middle by
# offsetWidth * (--ui - 1) / 2 (55 px on his 800 x ~1080 window), no tile matched, the pill never got its top and sat on the golfer's speech
# bubble (or under the ratings pill), and the ratings pill missed its TAG_GAP push. Now both are in one unit (screen px / --ui), so the pill sits
# 4 px under the picked tile with the ratings pill TAG_GAP under it, as on a phone. --ui is 1 on phones: the same numbers. false = as v1.43.
L = 'src/js/gm-loop.js'
F = 'src/js/gm-flags.js'
edit(F, "const TAG_GAP = 7;", "const TAG_UIS = true; /* v1.43 TAG_UIS (Neil 18 Dec, tablet home screen: the shape pill doubled up on the speech bubble): STATS_BELT's place() reads the band in one unit where the home screen is grown (--ui), so it finds the picked tile and the pill sits under it as on a phone. false = as v1.43 */\nconst TAG_GAP = 7;")
edit(L, "for (const e of W.querySelectorAll('.face')) { const r = e.getBoundingClientRect(); if (Math.abs(r.left + r.width / 2 - (W.getBoundingClientRect().left + W.offsetWidth / 2)) < 40 && (!best || r.width > best.width)) best = r; } if (best) { const tt = Math.round(best.bottom - W.getBoundingClientRect().top + 4);",
     "const k = TAG_UIS && document.documentElement.classList.contains('uiS') ? UIS.s || 1 : 1; /* TAG_UIS: screen px per home px */ for (const e of W.querySelectorAll('.face')) { const r = e.getBoundingClientRect(); if (Math.abs(r.left + r.width / 2 - (W.getBoundingClientRect().left + W.offsetWidth * k / 2)) < 40 * k && (!best || r.width > best.width)) best = r; } if (best) { const tt = Math.round((best.bottom - W.getBoundingClientRect().top) / k + 4);")
