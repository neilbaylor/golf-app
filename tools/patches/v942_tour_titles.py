"""v942 (Neil 13 Dec 11:47-11:50): the tour's screens line up with the home screen.
- Every tour title (New Career, Tee Party, Money List, Trophy Room, the interview's, Payday!, Money Leader! / Season Over) is the home
  screen's TEE PARTY size (clamp(48px,15.5vw,62px); 44-52px on short screens) and sits where it does (the home screen's top padding);
  a title too wide for the screen at that size (Trophy Room, Money Leader!) steps down just enough to fit.
- The little buttons above a title sit where the home screen's top buttons do (top-left / top-right, same insets).
- Money List and Trophy Room: a "‹ Tour" back button top left (the "‹ Home" pill's look) instead of the big yellow button
  (the money list after The Peach keeps its "Season Final ›"; the final list from the finale goes "‹ Back" to it).
- The hub: End Career and Trophy Room are small buttons inside the You tile (the top row keeps only "‹ Home").
- Trophy Room: no name in its subtitle. New Career: no subtitle; the golfer grid's last row is centred.
- End Career's confirm: "End Your Career?" / "A new career starts from Season 1." with Cancel and End Career, in the quit-round
  dialog's card, fonts and button colours.
Run from the repo root: python3 tools/patches/v942_tour_titles.py"""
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
# titles: no inline size (the class sets it)
('<div class="sea-ttl" style="font-size:var(--tt)">New Career</div><div class="sea-sub2">The Tee Party Tour · 5 Events · 1 Major</div>', '<div class="sea-ttl">New Career</div>'),
('<div class="sea-ttl" style="font-size:var(--tt)">Tee Party</div>', '<div class="sea-ttl">Tee Party</div>'),
('<div class="sea-ttl" style="font-size:var(--tt)">${title}</div>', '<div class="sea-ttl">${title}</div>'),
('<div class="sea-ttl" style="font-size:var(--tt);text-align:center">Payday!</div>', '<div class="sea-tc"><div class="sea-ttl">Payday!</div></div>'),
('<div class="sea-ttl" style="font-size:var(--tt);text-align:center">${mine ? \'Money Leader!\' : \'Season Over\'}</div>', '<div class="sea-tc"><div class="sea-ttl">${mine ? \'Money Leader!\' : \'Season Over\'}</div></div>'),
('<div class="sea-tc" style="gap:4px"><div class="sea-ttl" style="font-size:var(--tt)">Trophy Room</div>', '<div class="sea-tc" style="gap:4px"><div class="sea-ttl">Trophy Room</div>'),
# New Career: the back pill in the home row's place
('<div class="sea-head"><button type="button" class="sea-pill" data-go="home">‹ Home</button></div>', '<div class="sea-head"><button type="button" class="sea-pill" data-go="home">‹ Home</button></div>'),
# hub: only "‹ Home" up top; End Career + Trophy Room inside the You tile
('''    <div class="sea-head"><span class="sea-hl"><button type="button" class="sea-pill" data-go="home" aria-label="Back to the home screen">‹</button><button type="button" class="sea-pill sea-endb" data-go="endask">End Career</button></span>
      <button type="button" class="sea-pill sea-tro" data-go="trophies">${cupIco()}Trophy Room</button></div>''',
 '''    <div class="sea-head"><button type="button" class="sea-pill" data-go="home" aria-label="Back to the home screen">‹ Home</button></div>'''),
('''    <button type="button" class="sea-me" data-go="money" data-v="hub" aria-label="${esc(S.name)}, ${ord(me.pos)} on the money list with ${usd(me.m)}. Open the money list">''',
 '''    <div class="sea-me"><button type="button" class="sea-meb" data-go="money" data-v="hub" aria-label="${esc(S.name)}, ${ord(me.pos)} on the money list with ${usd(me.m)}. Open the money list">'''),
('''      <span class="sea-dsp sea-you">You</span>${def ? '<span class="sea-dsp sea-def">Defending Champ</span>' : ''}</button>''',
 '''      </button><div class="sea-mep"><button type="button" class="sea-pill sea-mp" data-go="trophies">${cupIco()}Trophy Room</button><button type="button" class="sea-pill sea-mp" data-go="endask">End Career</button></div>
      ${def ? '<span class="sea-dsp sea-def">Defending Champ</span>' : ''}</div>'''),
# money list: back up top, title centred, its "After N of 5" under it, no big button (but Season Final after The Peach)
("  const btn = from === 'after' ? (last ? goBtn('Season Final ›', 'finale') : goBtn(`Next: ${EV[S.ev].short}`, 'hub')) : from === 'final' ? goBtn('Back', 'finale', null, 1) : goBtn('Back', 'hub', null, 1);",
 "  const btn = from === 'after' && last ? goBtn('Season Final ›', 'finale') : '', back = from === 'final' ? '<button type=\"button\" class=\"sea-pill\" data-go=\"finale\" data-nav=\"pop\">‹ Back</button>' : '<button type=\"button\" class=\"sea-pill\" data-go=\"hub\" data-nav=\"pop\">‹ Tour</button>'; /* (v942: a back button top left instead of the big yellow one) */"),
('''  return `<div class="sea-scr sea-money"><div class="sea-s">
    <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:8px"><div class="sea-ttl" style="font-size:var(--tt)">Money List</div><div class="sea-dsp sea-pill2">${last ? 'Final' : `After ${done} of 5`}</div></div>''',
 '''  return `<div class="sea-scr sea-money${btn ? '' : ' nob'}"><div class="sea-s">
    <div class="sea-head">${back}</div>
    <div class="sea-tc"><div class="sea-ttl">Money List</div><div class="sea-dsp sea-pill2">${last ? 'Final' : `After ${done} of 5`}</div></div>'''),
# trophy room
('''  return `<div class="sea-scr sea-tro3"><div class="sea-s">''', '''  return `<div class="sea-scr sea-tro3 nob"><div class="sea-s">
    <div class="sea-head"><button type="button" class="sea-pill" data-go="hub" data-nav="pop">‹ Tour</button></div>'''),
("shelf(h, false)).join('')}\n  </div>${goBtn('Back to the Tour', 'hub', null, 1)}</div>`; }", "shelf(h, false)).join('')}\n  </div></div>`; }"),
# End Career confirm: the quit dialog's look
('''m.innerHTML = `<div class="sea-conf" role="alertdialog" aria-modal="true" aria-labelledby="seaEndT"><div class="sea-dsp" id="seaEndT" style="font-size:22px">End Your Career?</div><div style="font-size:17px;line-height:1.2">Your seasons, money and trophies are cleared for good. A new career starts from Season 1.</div><div class="sea-cb"><button type="button" class="sea-pill" data-go="endno">Cancel</button><button type="button" class="sea-pill red" data-go="endcareer">End Career</button></div></div>`;''',
 '''m.innerHTML = `<div class="sea-conf qcard card" role="alertdialog" aria-modal="true" aria-labelledby="seaEndT"><b id="seaEndT">End Your Career?</b><p>A new career starts from Season 1.</p><div class="qb"><button type="button" class="btn" data-go="endno">Cancel</button><button type="button" class="btn quit" data-go="endcareer">End Career</button></div></div>`; /* (v942, Neil 13 Dec: one line, and the quit-round dialog's look) */'''),
# Trophy Room subtitle without the name (Neil 11:54)
('<div style="font-size:17px;opacity:.9">${esc(S.name)} · Season ${S.season} · ', '<div style="font-size:17px;opacity:.9">Season ${S.season} · '),
# CSS
(".sea-head{display:flex;justify-content:space-between;align-items:center;gap:8px;flex:none}",
 ".sea-head{display:flex;justify-content:space-between;align-items:center;gap:8px;flex:none;position:absolute;z-index:3;top:max(6px,calc(max(env(safe-area-inset-top,0px),var(--sat0,0px)) - 10px));left:max(10px,env(safe-area-inset-left,0px));right:max(10px,env(safe-area-inset-right,0px))} /* v942: where the home screen's top buttons are */"
 "#season .sea-scr.nob .sea-s{padding-bottom:calc(22px + env(safe-area-inset-bottom,0px))}"
 "#season .sea-me{flex-direction:column;align-items:stretch;gap:8px}#season .sea-meb{display:flex;align-items:center;gap:12px;background:none;border:0;padding:0;margin:0;color:inherit;font:inherit;text-align:left;cursor:pointer;width:100%}"
 "#season .sea-mep{display:flex;gap:8px;justify-content:flex-end}#season .sea-mp{font-size:11px;padding:6px 10px 3px;border-width:2.5px;box-shadow:2px 2px 0 #000}#season .sea-mp svg{width:12px;height:14px}"
 "#season .sea-grid{display:flex!important;flex-wrap:wrap;justify-content:center}#season .sea-grid>.sea-g{width:calc((100% - 30px) / 6);box-sizing:border-box}"
 "#season .sea-modal .qcard{width:min(320px,100%);box-sizing:border-box;padding:14px 14px 15px;text-align:center;transform:rotate(-1deg);color:var(--ink,#1d2a1a)}#season .sea-modal .qcard b{display:block;font:24px/1.05 var(--font-display,'Luckiest Guy',system-ui);margin-top:2px}#season .sea-modal .qcard p{margin:6px 0 0;font-size:15px;opacity:.75}#season .sea-modal .qb{display:flex;gap:10px;margin-top:16px}#season .sea-modal .btn{font-size:15px;white-space:nowrap;padding-left:6px;padding-right:6px;flex:1 1 0}"),
(".sea-ttl{font-family:var(--font-display,'Luckiest Guy',system-ui);color:#ffd23f;line-height:1;",
 ".sea-ttl{font-size:clamp(48px,15.5vw,62px);white-space:nowrap;font-family:var(--font-display,'Luckiest Guy',system-ui);color:#ffd23f;line-height:1;"),
])
s = (R / P).read_text()
# the title's place: the home screen's top padding (title screens = a .sea-ttl as the first thing under the head)
if 'sea-ttlTop' not in s:
    a = "#season .sea-ttl{font-size:clamp(48px,15.5vw,62px);"
    assert s.count(a) == 1
    s = s.replace(a, "@media (max-height:700px){html.hshort #season .sea-ttl{font-size:clamp(44px,13.5vw,52px)}}#season .sea-s>.sea-tc:first-of-type,#season .sea-s>.sea-head+.sea-tc{margin-top:var(--ttlTop)}#season{--ttlTop:calc(max(4vh,calc(max(env(safe-area-inset-top,0px),var(--sat0,0px)) + 30px),58px) - max(14px,calc(env(safe-area-inset-top,0px) + 6px)) + 3px)} /* sea-ttlTop (v942): the title's top where the home screen's TEE PARTY is */" + a, 1)
    (R / P).write_text(s)
edit(P, [
("root.innerHTML = h; root.hidden = false; root.scrollTop = 0; document.documentElement.classList.add('seaOpen'); const s = root.querySelector('.sea-s'); if (s) s.scrollTop = 0;",
 "root.innerHTML = h; root.hidden = false; root.scrollTop = 0; document.documentElement.classList.add('seaOpen'); const s = root.querySelector('.sea-s'); if (s) s.scrollTop = 0; fitTtl(root); fitRoom(root);"),
("function showScr(h) { mount(); clearTimeout(talkTO); seaMus();",
 "function fitRoom(sc) { const L = sc.classList.contains('sea-scr') ? [sc] : [...sc.querySelectorAll(':scope > .sea-scr')]; /* v942 (Neil 11:57-11:58): rows as tall, and the hub's events as roomy, as the screen leaves room for */\n  for (const x of L) { const s = x.querySelector('.sea-s'); if (!s || !s.lastElementChild) continue; const go = x.querySelector(':scope > .sea-go'), lim = (go ? go.getBoundingClientRect().top : x.getBoundingClientRect().bottom) - 14, end = () => lim - s.lastElementChild.getBoundingClientRect().bottom;\n    const tab = s.querySelector('.sea-tab'), rows = tab ? tab.querySelectorAll('.sea-mr:not(.hd),.sea-lb:not(.hd)') : []; if (rows.length) { x.style.removeProperty('--row'); const sp = end(); if (sp > 4) x.style.setProperty('--row', Math.min(46, Math.floor(rows[0].getBoundingClientRect().height + sp / rows.length)) + 'px'); }\n    const evs = s.querySelector('.sea-evs'); if (evs) { const E = [...evs.querySelectorAll('.sea-ev')]; evs.style.gap = ''; E.forEach(e => { e.style.paddingTop = e.style.paddingBottom = ''; }); const sp = end(); if (sp > 4 && E.length > 1) { const g = Math.min(10, sp * .6 / (E.length - 1)), g0 = parseFloat(getComputedStyle(evs).rowGap) || 0; evs.style.gap = (g0 + g) + 'px'; const p = Math.min(5, (sp - g * (E.length - 1)) / (2 * E.length)); if (p > .5) E.forEach(e => { const cs = getComputedStyle(e); e.style.paddingTop = parseFloat(cs.paddingTop) + p + 'px'; e.style.paddingBottom = parseFloat(cs.paddingBottom) + p + 'px'; }); } } } }\nfunction fitTtl(sc) { const bt = document.getElementById('bootTitle'), br = bt && bt.getBoundingClientRect(), hfs = br && br.height > 10 ? parseFloat(getComputedStyle(bt).fontSize) : 0; /* the home screen's TEE PARTY, under the tour: its size and its top, read off it */\n  sc.querySelectorAll('.sea-ttl').forEach((t, i) => { t.style.fontSize = hfs ? hfs + 'px' : ''; const w = (t.parentElement || t).clientWidth - 8; if (w > 0 && t.scrollWidth > w) t.style.fontSize = Math.floor(parseFloat(getComputedStyle(t).fontSize) * w / t.scrollWidth) + 'px';\n    const tc = t.closest('.sea-tc'); if (!i && hfs && tc && tc.parentElement && tc.parentElement.classList.contains('sea-s')) { tc.style.marginTop = ''; const dy = br.top - t.getBoundingClientRect().top; if (Math.abs(dy) > .5) tc.style.marginTop = Math.max(0, parseFloat(getComputedStyle(tc).marginTop) + dy) + 'px'; } }); } /* v942: the title the home title's size and height (one too wide steps down just enough) */\nfunction showScr(h) { mount(); clearTimeout(talkTO); seaMus();"),
])
s = (R / P).read_text()
a = "const s2 = nw.querySelector('.sea-s'); if (s2) s2.scrollTop = 0;"
if a in s and 'fitTtl(nw)' not in s: s = s.replace(a, a + " fitTtl(nw); fitRoom(nw);", 1); (R / P).write_text(s)
# --- v942 part 2 (Neil 11:57-12:01): the title matches the home screen's exactly (read off it), taller rows on taller phones, roomier hub, no You badge, analytics pings
edit(P, [
# analytics (Neil 11:58: "a few pings to let us track if it's being used")
("function play(day) {", "const tpaT = (n, p) => { try { if (typeof tpa === 'function') tpa(n, p); } catch (e) {} }; /* v942 ANALYTICS: a few tour pings (tour_open, tour_career_start, tour_round_start / _end, tour_event_end, tour_season_end, tour_career_end) */\nfunction play(day) {"),
("  S.live = { ev: S.ev, day, nine0, at: Date.now() }; S.stage = 'play' + day; save();", "  S.live = { ev: S.ev, day, nine0, at: Date.now() }; S.stage = 'play' + day; save(); tpaT('tour_round_start', { season: S.season, event: ev().cid, day });"),
("  const d = H.reduce((a, h) => a + h.strokes - h.par, 0); S.f.me[L.day - 1] = d; L.done = true;", "  const d = H.reduce((a, h) => a + h.strokes - h.par, 0); S.f.me[L.day - 1] = d; L.done = true; tpaT('tour_round_end', { season: S.season, event: ev(S.f.ev).cid, day: L.day, score: d });"),
("  if (S.f.paid) return; S.f.mpos0 = myMoneyPos(); const R = finalBoard(), mine = R.find(r => r.me);", "  if (S.f.paid) return; S.f.mpos0 = myMoneyPos(); const R = finalBoard(), mine = R.find(r => r.me); tpaT('tour_event_end', { season: S.season, event: EV[S.f.ev].cid, pos: mine.pos, total: mine.tot, won: mine.pos === 1 && mine === R[0] });"),
("  if (S.closed === S.season) return; const M = moneyRows(), me = M.find(r => r.me);", "  if (S.closed === S.season) return; const M = moneyRows(), me = M.find(r => r.me); tpaT('tour_season_end', { season: S.season, pos: me.pos, money_title: !!M[0].me });"),
("function resume() { mount(); if (!S) return showScr(scrStart());", "function resume() { mount(); if (!resume.pinged) { resume.pinged = 1; tpaT('tour_open', { has_career: !!S, season: S ? S.season : 0, event: S ? S.ev : 0 }); } if (!S) return showScr(scrStart());"),
("  endcareer() { closeModal(); S = null;", "  endcareer() { closeModal(); tpaT('tour_career_end', { season: S ? S.season : 0 }); S = null;"),
])
s = (R / P).read_text()
a = "  begin() { const i = root.querySelector('#seaNm'),"
if "tpaT('tour_career_start'" not in s:
    i = s.index(a); j = s.index("save();", i) + len("save();")
    s = s[:j] + " tpaT('tour_career_start', { golfer: w });" + s[j:]; (R / P).write_text(s)
# Chip talks about the player, not to him (Neil 12:05: "Give yourself a look")
edit(P, [
("par === 3 ? '. Hit the green and give yourself a look' :", "par === 3 ? `. ${S.name} needs to find the green and give themselves a look` :"),
("return `${S.name} leads by ${R[1].tot - me.tot}. Keep it rolling.`;", "return `${S.name} leads by ${R[1].tot - me.tot}. Can they keep it rolling?`;"),
("'The tour plays tougher every year, so go low.'", "`The tour plays tougher every year, so ${S.name} will need to go low.`"),
])
f = R / 'src' / 'index.html'; s = f.read_text(); B = re.search(r"BUILD = 'v(\d+)'", s).group(1)
if int(B) < 942: s = s.replace(f"BUILD = 'v{B}'", "BUILD = 'v942'"); f.write_text(s)
print('v942: tour titles + buttons; BUILD v942')
