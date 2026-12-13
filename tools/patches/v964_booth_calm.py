"""v964 (Neil 13 Dec): the booth
- Chip and Fern move less and out of step: a smaller, slower head bob, each on its own beat; brows and mic calmer.
- the flag in the window is the game's own pin flag: the course's flag colour, its crest, the hole number (1),
  the course's pin colour (yellow; Palisade white; Coniferous white with a burgundy band).
- Tee Off: no Teeing Off card. The course crest grows out of the booth's event bar and runs the game's own crest
  transition into the fly-over (PTX), over the booth. (A hole still building after 1.5 s: the old card.)
SEA_CREST = false: the Teeing Off card, as v963."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'; HM = R / 'src/js/gm-home.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
# 1. calmer, out-of-step announcers (booth only: the fly-over's Chip keeps his own)
edit(P, "#season .sea-chm img{height:34px;",
 "#season .sea-booth .tp-live .hd{animation:seaBob 2.9s ease-in-out infinite alternate}#season .sea-booth .rig-fern .hd{animation-duration:3.4s;animation-delay:-1.7s}#season .sea-booth .tp-listen .hd{animation-name:seaBobL}"
 "#season .sea-booth .tp-live .br{animation:seaBrow 4.6s ease-in-out infinite}#season .sea-booth .rig-fern .br{animation-delay:-2.3s;animation-duration:5.3s}#season .sea-booth .tp-live .mic{animation:seaMic 2.4s ease-in-out infinite alternate}"
 "@keyframes seaBob{from{transform:rotate(-.9deg)}to{transform:rotate(.9deg) translateY(-.5px)}}@keyframes seaBobL{from{transform:rotate(-.5deg)}to{transform:rotate(.5deg)}}@keyframes seaBrow{0%,62%,100%{transform:translateY(0)}70%,82%{transform:translateY(-2px)}}@keyframes seaMic{from{transform:rotate(-1.2deg)}to{transform:rotate(1.2deg) translateY(-.6px)}} /* v964: the booth calmer, Chip and Fern out of step */"
 "#season .sea-chm img{height:34px;")
# 2. the game's own flag
s = P.read_text()
m = re.search(r"function flagArt\(e\) \{.*?\n  return .*?\n", s)
NEW = ("function flagArt(e) { /* v964 (Neil 13 Dec): the game's own pin flag, hole 1: the course's flag colour, crest (Hunt's on its white oval) and number, on the course's pin */\n"
 "  const id = e.cid, fc = id === 'riviera' ? '#fbfaf3' : id === 'pinevalley' ? (FLAG_COL.pinevalley || '#8a1c33') : '#ffd23f', nc = id === 'riviera' ? '#006649' : id === 'pinevalley' ? '#fbfaf3' : id === 'augusta' ? '#0b5a2a' : '#0a3255', pc = id === 'riviera' || id === 'pinevalley' ? '#ffffff' : '#ffd23f', cr = crest(id), oval = id === 'hunt';\n"
 "  return `<path d=\"M200 264 V192\" stroke=\"#1d2a1a\" stroke-width=\"4\" stroke-linecap=\"round\"/><path d=\"M200 263 V193\" stroke=\"${pc}\" stroke-width=\"1.8\"/>${id === 'pinevalley' ? '<path d=\"M200 232 V255\" stroke=\"#6a1626\" stroke-width=\"1.8\"/>' : ''}`\n"
 "    + `<g transform=\"translate(201 193)\"><path d=\"M.8 1 Q25 .3 49.1 1.1 Q49.7 15.5 49 30.1 Q25 30.7 .8 30.2Z\" fill=\"${fc}\" stroke=\"#1d2a1a\" stroke-width=\"1.7\" stroke-linejoin=\"round\"/><path d=\"M1.5 3.6 H48.4\" stroke=\"#fff\" stroke-opacity=\".4\" stroke-width=\"1.5\"/>`\n"
 "    + `${oval ? '<ellipse cx=\"23\" cy=\"15.7\" rx=\"9.6\" ry=\"7.8\" fill=\"#fffaf0\" stroke=\"#1d2a1a\" stroke-width=\".9\"/>' : ''}${cr ? `<image href=\"${cr}\" x=\"${oval ? 15 : 14.5}\" y=\"${oval ? 9.7 : 8.2}\" width=\"${oval ? 16 : 17}\" height=\"${oval ? 12 : 15}\" preserveAspectRatio=\"xMidYMid meet\"/>` : ''}`\n"
 "    + `<g font-family=\"'Luckiest Guy',Impact,sans-serif\" font-size=\"9.4\" text-anchor=\"middle\" dominant-baseline=\"central\"><text x=\"44.2\" y=\"8.6\" stroke=\"#1d2a1a\" stroke-width=\"2\" stroke-linejoin=\"round\" fill=\"#1d2a1a\">1</text><text x=\"44.2\" y=\"8.6\" stroke=\"#fffaf0\" stroke-width=\".9\" stroke-linejoin=\"round\" fill=\"${nc}\" paint-order=\"stroke\">1</text></g></g>`; }\n")
if m and 'v964 (Neil 13 Dec): the game\'s own pin flag' not in s:
    s = s.replace(m.group(0), NEW); P.write_text(s)
assert "the game's own pin flag, hole 1" in P.read_text()
# 3. Tee Off: the crest grows out of the event bar (PTX), no Teeing Off card
edit(P, "  nav = null; musNext = null; showScr(teeing(day)); /* the cover stays up until the hole is on screen (no slide: it's the way into golf) */\n  const card = document.querySelector(`#courses .course[data-id=\"${cid}\"]`); try { if (card) card.click(); } catch (er) { console.error(er); }\n  setTimeout(() => { try { seaPlay = true; $('#playBtn').click(); } catch (er) { console.error(er); } finally { seaPlay = false; } }, 60); /* (v944: seaPlay = this Play is Season's own) */",
 "  nav = null; musNext = null; const fromEl = SEA_CREST && typeof PTX !== 'undefined' && root.querySelector('.sea-booth .sea-chm img'); if (!fromEl) showScr(teeing(day)); /* the cover stays up until the hole is on screen (no slide: it's the way into golf) */ /* (v964 SEA_CREST: from the booth, the crest transition instead) */\n  const card = document.querySelector(`#courses .course[data-id=\"${cid}\"]`); try { if (card) card.click(); } catch (er) { console.error(er); }\n"
 "  const tq = performance.now(), go = () => { if (fromEl) { const busy = typeof HOLESYS !== 'undefined' && HOLESYS.busy; if (busy && performance.now() - tq < 1500) return setTimeout(go, 80); if (busy) showScr(teeing(day)); else { root._teeOff = true; window.__ptxFrom = { el: fromEl, id: cid }; } }\n"
 "    try { seaPlay = true; $('#playBtn').click(); } catch (er) { console.error(er); } finally { seaPlay = false; window.__ptxFrom = null; }\n"
 "    }; /* (v964: the booth goes as the hole takes over, under the closed iris: the poll below) */\n"
 "  setTimeout(go, 60); /* (v944: seaPlay = this Play is Season's own) */")
edit(P, "const teeing = day =>", "const SEA_CREST = true; /* v964 (Neil 13 Dec): Tee Off in the booth: the crest grows out of the event bar into the game's crest transition, no Teeing Off card. false = as v963 */\nconst teeing = day =>")
edit(P, "if (root && !root.hidden && root.querySelector('.sea-teeing')) { close();", "if (root && !root.hidden && (root.querySelector('.sea-teeing') || root._teeOff)) { root._teeOff = false; close();")
edit(P, "function close() { if (!root) return; clearTimeout(talkTO);", "function close() { if (!root) return; root._teeOff = false; clearTimeout(talkTO);")
# gm-home PTX: start the crest from a given element (Season's booth), over everything
edit(HM, "function crest(g, el) { const o = layer(el), W = o.clientWidth, H = o.clientHeight, sel = document.querySelector('#courses .course.sel'), im = sel && sel.querySelector('img'), r = sel ? rel(im || sel, o) : { cx: W / 2, cy: H * .8, w: 60 }, c = { cx: W / 2, cy: H * .45 };",
 "function crest(g, el) { const FR = window.__ptxFrom || null; window.__ptxFrom = null; const o = layer(el); if (FR) { if (o.parentNode !== document.body) document.body.appendChild(o); o.classList.add('win'); o.style.zIndex = '2147483001'; } else o.style.zIndex = ''; /* (v964 SEA_CREST: from Season's booth: its crest, over the tour's screens) */\n"
 "    const W = o.clientWidth, H = o.clientHeight, sel = FR ? null : document.querySelector('#courses .course.sel'), im = FR ? FR.el : sel && sel.querySelector('img'), r = FR ? rel(FR.el, o) : sel ? rel(im || sel, o) : { cx: W / 2, cy: H * .8, w: 60 }, c = { cx: W / 2, cy: H * .45 };")
edit(HM, "[(PTX_COL && sel && PTX_COL[sel.dataset.id]) || '#fffaf0', RIM]", "[(PTX_COL && PTX_COL[FR ? FR.id : sel && sel.dataset.id]) || '#fffaf0', RIM]")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v964'", h))
