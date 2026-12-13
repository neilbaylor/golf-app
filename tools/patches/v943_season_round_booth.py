"""v943 (Neil 13 Dec 12:06-12:10), Season:
- In a season round a tap anywhere on the golfer's HUD (photo, name tag, pink box, medal) opens the leaderboard panel; it no longer
  switches hands there (a normal round still does).
- The full leaderboard sheet can be swiped down to close it (from anywhere on it; from its list once the list is scrolled to the top).
- No "Round not finished" toast after quitting a season round (the day still starts again from hole 1).
- The booth: no Next button; Chip and Fern's lines move on by themselves (each held about as long as it takes to read), a tap on the
  speech bubble moves on sooner, and the Tee Off button fades in once they're done talking (Skip stays up top).
- The booth window's flag is the course's own: its colour (yellow, Palisade's white, Coniferous Club's burgundy) and its crest.
- End Career's confirm: its line bigger with less space around it, and it pops in like the quit dialog.
- The hub: Money List and Trophy Room are buttons up top (the You tile still opens the money list; End Career stays in it).
- The hub: the Tour badge sits closer under the title and the You tile moves up with it; the events stay where they were.
Run from the repo root: python3 tools/patches/v943_season_round_booth.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, pairs):
    f = R / p; s = f.read_text()
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (p, a[:100], s.count(a)); s = s.replace(a, b)
    f.write_text(s)
P = 'src/js/season.js'
edit(P, [
# the whole HUD opens the panel, no hand switch
("const pl = $('#player'); if (pl) pl.addEventListener('click', e => { if (!liveOk() || !e.target.closest('.nametag, #hudPar')) return; e.stopImmediatePropagation(); e.preventDefault(); togglePanel(); }, true);",
 "const pl = $('#player'); if (pl) pl.addEventListener('click', e => { if (!liveOk()) return; e.stopImmediatePropagation(); e.preventDefault(); togglePanel(); }, true); /* (v943, Neil 13 Dec: a tap anywhere on the golfer's HUD opens the leaderboard; no hand switch in a season round) */"),
("addEventListener('pointerdown', e => { if (panel && !panel.hidden && !panel.contains(e.target) && !e.target.closest('#player .nametag, #hudPar')) panel.hidden = true; }, true);",
 "addEventListener('pointerdown', e => { if (panel && !panel.hidden && !panel.contains(e.target) && !e.target.closest('#player, #hudPar')) panel.hidden = true; }, true);"),
# swipe the sheet down
("function openSheet() { if (!liveOk()) return; mountCss(); if (!sheet) { sheet = document.createElement('div'); sheet.id = 'seaSheet'; document.body.appendChild(sheet); sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('.ss-x')) sheet.hidden = true; }); }",
 "function openSheet() { if (!liveOk()) return; mountCss(); if (!sheet) { sheet = document.createElement('div'); sheet.id = 'seaSheet'; document.body.appendChild(sheet); sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('.ss-x')) sheet.hidden = true; }); sheetSwipe(sheet); }"),
("function chipSays(R) {",
 "function sheetSwipe(sh) { /* v943 (Neil 13 Dec): the full leaderboard swipes down to close (from its list only once the list is at the top) */\n  let y0 = null, t0 = 0, dy = 0, on = false, b = null;\n  const start = (y, t, tg) => { b = sh.querySelector('.ss-b'); if (!b || !b.contains(tg)) return; y0 = y; t0 = t; dy = 0; on = false; };\n  const move = (y, e) => { if (y0 == null) return; const d = y - y0; if (!on) { if (d < 7) { if (d < -7) y0 = null; return; } const l = e.target.closest && e.target.closest('.ss-l'); if (l && l.scrollTop > 0) { y0 = null; return; } on = true; b.style.transition = 'none'; } dy = Math.max(0, d); b.style.transform = `translateY(${dy}px)`; if (e.cancelable) e.preventDefault(); };\n  const end = t => { if (y0 == null) return; y0 = null; if (!on) return; const v = dy / Math.max(1, t - t0); b.style.transition = 'transform .2s ease-out'; if (dy > 90 || v > .6) { b.style.transform = 'translateY(105%)'; const bb = b; setTimeout(() => { sh.hidden = true; bb.style.transform = bb.style.transition = ''; }, 200); } else b.style.transform = ''; };\n  sh.addEventListener('touchstart', e => start(e.touches[0].clientY, e.timeStamp, e.target), { passive: true }); sh.addEventListener('touchmove', e => move(e.touches[0].clientY, e), { passive: false }); sh.addEventListener('touchend', e => end(e.timeStamp)); sh.addEventListener('touchcancel', e => end(e.timeStamp));\n  sh.addEventListener('mousedown', e => start(e.clientY, e.timeStamp, e.target)); addEventListener('mousemove', e => { if (y0 != null) move(e.clientY, e); }); addEventListener('mouseup', e => end(e.timeStamp)); }\nfunction chipSays(R) {"),
# no toast after quitting
("if (!done) toast('Round not finished: that day starts again from hole 1');", "/* (v943, Neil 13 Dec: no 'Round not finished' toast after quitting; the day still starts again from hole 1) */"),
# booth: lines move on by themselves; Tee Off fades in at the end
("  onPop = () => speak(lines, 0); root._lines = lines; root._li = 0; root._day = day;",
 "  onPop = () => { speak(lines, 0); autoLine(); }; root._lines = lines; root._li = 0; root._day = day;"),
("    <div class=\"sea-talk\"><span class=\"sea-dsp sea-who2\">Chip Doyle</span><div class=\"sea-bub\"><p></p></div></div>\n    ${goBtn('Next ›', 'line')}</div>`; }",
 "    <div class=\"sea-talk\" data-go=\"line\"><span class=\"sea-dsp sea-who2\">Chip Doyle</span><div class=\"sea-bub\"><p></p></div></div>\n    ${goBtn(`Tee Off · Day ${day}`, 'tee').replace('class=\"sea-go\"', 'class=\"sea-go sea-wait\"')}</div>`; }\nlet lineTO = 0; /* v943 (Neil 13 Dec): the booth's lines move on by themselves; Tee Off fades in when they're done */\nconst lineMs = l => Math.min(4200, 700 + l.t.length * 42) + 900;\nfunction autoLine() { clearTimeout(lineTO); const L = root._lines, i = root._li, l = L && L[i]; if (!l) return; lineTO = setTimeout(() => { if (root._lines !== L || root._li !== i) return; if (i + 1 < L.length) { root._li = i + 1; speak(L, i + 1); autoLine(); } else teeIn(); }, lineMs(l)); }\nfunction teeIn() { const b = root.querySelector(':scope > .sea-scr:last-of-type .sea-go.sea-wait'); if (b) b.classList.add('in'); }"),
("  line() { const L = root._lines || []; root._li++; if (root._li < L.length) { speak(L, root._li); if (root._li === L.length - 1) { const b = root.querySelector('.sea-go'); b.textContent = `Tee Off · Day ${root._day}`; b.dataset.go = 'tee'; } } else ACT.tee(); },",
 "  line() { const L = root._lines || []; if (root._li + 1 < L.length) { root._li++; speak(L, root._li); autoLine(); } else { clearTimeout(lineTO); teeIn(); } }, /* (v943: a tap on the bubble moves on sooner) */"),
("function showScr(h) { mount(); clearTimeout(talkTO);", "function showScr(h) { mount(); clearTimeout(talkTO); clearTimeout(lineTO);"),
# the course's own flag in the booth window
("<ellipse cx=\"196\" cy=\"262\" rx=\"44\" ry=\"9\" fill=\"#7fd05c\" stroke=\"#1d2a1a\" stroke-width=\"2.5\"/><path d=\"M200 262 v-46\" stroke=\"#1d2a1a\" stroke-width=\"3\"/><path d=\"M200 216 l24 7 -24 8z\" fill=\"${e.flag}\" stroke=\"#1d2a1a\" stroke-width=\"2.5\"/>",
 "<ellipse cx=\"196\" cy=\"262\" rx=\"44\" ry=\"9\" fill=\"#7fd05c\" stroke=\"#1d2a1a\" stroke-width=\"2.5\"/>${flagArt(e)}"),
("function windowArt(e) {",
 "const FLAG_COL = { riviera: '#fffaf0', pinevalley: '#8a1c33' }; /* v943: the course's own pin flag (as the game paints it: yellow, Palisade white, Coniferous burgundy) */\nfunction flagArt(e) { const c = FLAG_COL[e.cid] || '#ffcf2e', cr = crest(e.cid), oval = e.cid === 'hunt';\n  return `<path d=\"M200 263 v-70\" stroke=\"#1d2a1a\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><path d=\"M201 194 q22 -4 44 1 q-3 12 0 24 q-22 -5 -44 -1z\" fill=\"${c}\" stroke=\"#1d2a1a\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/>${oval ? '<ellipse cx=\"223\" cy=\"206.5\" rx=\"10.5\" ry=\"8.5\" fill=\"#fffaf0\" stroke=\"#1d2a1a\" stroke-width=\"1.5\"/>' : ''}${cr ? `<image href=\"${cr}\" x=\"${oval ? 214 : 213}\" y=\"${oval ? 199 : 197.5}\" width=\"${oval ? 18 : 20}\" height=\"${oval ? 15 : 18}\" preserveAspectRatio=\"xMidYMid meet\"/>` : ''}`; }\nfunction windowArt(e) {"),
])
s = (R / P).read_text()
a = "#seaSheet .ss-b{position:absolute;left:0;right:0;bottom:0;top:max(120px,26vh);"
if '#season .sea-go.sea-wait{' not in s:
    assert s.count(a) == 1
    s = s.replace(a, "#season .sea-go.sea-wait{opacity:0;pointer-events:none;transform:translateY(8px);transition:opacity .45s ease-out,transform .45s ease-out}#season .sea-go.sea-wait.in{opacity:1;pointer-events:auto;transform:none} /* v943: Tee Off fades in when the booth's done */\n" + a, 1)
    (R / P).write_text(s)
s = (R / P).read_text()
a = "#season .sea-go.sea-wait{opacity:0;"
if '#season .sea-hub .sea-tour{margin-top:' not in s:
    s = s.replace(a, "#season .sea-hub .sea-tour{margin-top:-12px}#season .sea-hub .sea-me{margin-top:-8px}#season .sea-hub .sea-evs{margin-top:20px} /* v943 (Neil 12:10): the Tour badge and the You tile up, the events where they were */" + a, 1); (R / P).write_text(s)
s = (R / P).read_text()
a = "#season .sea-modal .qcard p{margin:6px 0 0;font-size:15px;opacity:.75}#season .sea-modal .qb{display:flex;gap:10px;margin-top:16px}"
b = "#season .sea-modal .qcard p{margin:5px 0 0;font-size:18px;line-height:1.2;opacity:.8}#season .sea-modal .qb{display:flex;gap:10px;margin-top:12px}#season .sea-modal .qcard{animation:qIn .22s cubic-bezier(.3,1.3,.5,1) both}#season .sea-modal{animation:seaFade .18s ease-out both}@keyframes seaFade{from{opacity:0}to{opacity:1}} /* v943 (Neil 12:11-12:12): a bigger line, less space, and the quit dialog's pop-in */"
if b not in s: assert s.count(a) == 1; s = s.replace(a, b); (R / P).write_text(s)
edit(P, [ # Neil 12:16: Money List and Trophy Room up top on the hub; the tile still opens the money list; End Career stays in it
('    <div class="sea-head"><button type="button" class="sea-pill" data-go="home" aria-label="Back to the home screen">‹ Home</button></div>',
 '    <div class="sea-head"><button type="button" class="sea-pill" data-go="home" aria-label="Back to the home screen">‹ Home</button><span class="sea-hl"><button type="button" class="sea-pill" data-go="money" data-v="hub">Money List</button><button type="button" class="sea-pill" data-go="trophies">${cupIco()}Trophy Room</button></span></div>'),
('<div class="sea-mep"><button type="button" class="sea-pill sea-mp" data-go="trophies">${cupIco()}Trophy Room</button><button type="button" class="sea-pill sea-mp" data-go="endask">End Career</button></div>',
 '<div class="sea-mep"><button type="button" class="sea-pill sea-mp" data-go="endask">End Career</button></div>'),
])
s = (R / P).read_text(); a = '<span class="sea-dsp sea-mlink">Money List ›</span>'
if a in s: assert s.count(a) == 1; s = s.replace(a, ''); (R / P).write_text(s) # (the tile's own Money List pill: the button's up top now)
f = R / 'src' / 'index.html'; s = f.read_text(); B = re.search(r"BUILD = 'v(\d+)'", s).group(1)
if int(B) < 943: s = s.replace(f"BUILD = 'v{B}'", "BUILD = 'v943'"); f.write_text(s)
print('v943: season HUD tap, sheet swipe, no quit toast, booth auto lines + course flag; BUILD v943')
