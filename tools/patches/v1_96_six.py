#!/usr/bin/env python3
"""SIX (Neil 21 Dec 23:31: "Yes" to building the six-course picker and tour now, hidden until he says public). Everything behind CD_OPEN (src/index.html):
false (now) = players see five courses and the five-event tour, exactly as before; a tab opened once with ?six shows it all (CD_TRY, for that tab only, its tour saved
apart as tp_season_six, no course records). true = public: Clover Links (id countydown) on the picker as a sixth crest in the same row (option A, his pick), in the
fresh-load pick, in rooms, with records, its data in every boot and its first hole built under the loading screen like the others; the tour gets six events for every season
that starts from then on (a season under way keeps its five: S.six), the UK Championship third (Clover Links, the second major, $1M, the Euro Jug), The Peach last; the
booth and interview there play Coastal Links (Neil's track, src/music/coastal.m4a). Idempotent."""
import os, re, shutil
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); F = {}
def rd(f):
    if f not in F: F[f] = open(os.path.join(R, f), encoding='utf-8').read()
    return F[f]
def edit(f, a, b, n=1):
    s = rd(f)
    if b in s: return
    assert s.count(a) == n, (f, s.count(a), a[:110]); F[f] = s.replace(a, b)
I, H, G, L, P, O, M, S, C, X = 'src/index.html', 'src/js/gm-holes.js', 'src/js/gm-flags.js', 'src/js/gm-loop.js', 'src/js/gm-prof.js', 'src/js/gm-home.js', 'src/js/gm-mp.js', 'src/js/season.js', 'src/js/gm-scenery.js', 'src/js/gm-shot.js'
# --- the switch
edit(I, "const CD_PUBLIC = false; /* (the picker, rooms and records: later, once Neil is happy) */",
 "const CD_PUBLIC = CD_ON && !!window.__cdPub; /* SIX: Clover Links is one of the courses: CD_OPEN (public) or CD_TRY (?six in this tab), both set in the head script */ const CD_TRYING = CD_PUBLIC && !window.__cdOpen; /* (the preview: its own tour save, no records) */ if (CD_PUBLIC) { document.documentElement.classList.remove('csel5'); document.documentElement.classList.add('csel6'); } /* (the picker's six-in-a-row sizes) */")
edit(I, "<script>/* SPLIT loader:", "<script>(function () { var CD_OPEN = false; /* SIX (Neil 21 Dec): true = Clover Links public (picker, rooms, records, the six-event tour); sw.js reads this line too */ var t = false; try { if (/[?&]six\\b/.test(location.search)) sessionStorage.setItem('tp_six', '1'); t = sessionStorage.getItem('tp_six') === '1'; } catch (e) {} window.__cdOpen = CD_OPEN; window.__cdPub = CD_OPEN || t; })();</script>\n<script>/* SPLIT loader:")
edit(I, "pre(N.pinevalley); var spv", "pre(N.pinevalley); if (window.__cdPub) pre(N.countydown); /* SIX */ var spv")
edit(I, "if (/^#countydown(?:-hole-\\d+)?$/.test(h || at)) { window.__cdBoot = true;", "if (window.__cdPub /* SIX: in every boot, like the others */ || /^#countydown(?:-hole-\\d+)?$/.test(h || at)) { window.__cdBoot = true;")
edit(I, "ids = ['hunt', 'augusta', 'osler', 'riviera', 'pinevalley'], cur", "ids = ['hunt', 'augusta', 'osler', 'riviera', 'pinevalley'].concat(window.__cdPub ? ['countydown'] : []) /* SIX */, cur")
c5 = "/* PV_PUBLIC (Neil 7 Dec 07:47, option A): five crests in one row"
edit(I, c5, "html.csel6 #boot .courses.cs2{column-gap:clamp(4px,1.6vw,8px)!important}html.csel6 #boot .courses.cs2 .course{width:clamp(37px,11.7vw,47px)!important;height:clamp(37px,11.7vw,47px)!important}html.csel6 #boot .courses.cs2 .course.sel{width:clamp(47px,14.8vw,59px)!important;height:clamp(47px,14.8vw,59px)!important}html.csel6 #boot #mpLobby .courses.cs2{column-gap:clamp(4px,1.5vw,8px)!important}html.csel6 #boot #mpLobby .courses.cs2 .course{width:clamp(35px,11vw,45px)!important;height:clamp(35px,11vw,45px)!important}html.csel6 #boot #mpLobby .courses.cs2 .course.sel{width:clamp(44px,14vw,57px)!important;height:clamp(44px,14vw,57px)!important} /* SIX (Neil 21 Dec, option A): six in a row, a size down again (47 / 59 px on a 390 px phone) */ " + c5)
edit(I, "peach: '%%music/peach%%',", "peach: '%%music/peach%%', coastal: '%%music/coastal%%', /* SIX: Coastal Links */")
# --- the course
edit(H, "if (CD_ON && CD_M) { const CL =", "if (CD_ON && (CD_M || CD_PUBLIC)) { const CL =")
edit(H, "osler: 1, ...(PV_CREST ? { pinevalley: 285 / 320 } : {}) });", "osler: 1, countydown: 720 / 600, /* SIX */ ...(PV_CREST ? { pinevalley: 285 / 320 } : {}) });")
edit(G, "(r => PV_PUBLIC && OPEN4", "(r => CD_PUBLIC && PV_PUBLIC && OPEN4 && OPEN3 && OSLER_DEV && OSLER_PUBLIC && RIV_LIVE ? ['augusta', 'osler', 'riviera', 'pinevalley', 'countydown', 'hunt'][Math.min(5, Math.floor(r * 6))] /* SIX: a sixth each */ : PV_PUBLIC && OPEN4")
edit(G, "const CD_M = CD_ON ? CD_RX.exec(location.hash) : null;", "const CD_M = CD_ON ? CD_RX.exec(location.hash) || (CD_PUBLIC && !location.hash && __SP.OPEN_PICK() === 'countydown' ? ['#countydown', undefined] : null) /* SIX: a fresh load that picked Clover Links opens on it (the pick is kept in __openPick, so OPEN_PICK gets the same) */ : null;")
s = rd(L); a = "!(id === 'pinevalley' && typeof PV_HOLES === 'undefined')"; b = a + " && !(id === 'countydown' && typeof CD_HOLES === 'undefined')"
if b not in s: assert s.count(a) == 2, s.count(a); F[L] = s.replace(a, b)
edit(P, "logo: COURSE_DEF.pinevalley.logo }] : [])]);", "logo: COURSE_DEF.pinevalley.logo }] : []), ...(CD_PUBLIC && COURSE_DEF.countydown ? [{ id: 'countydown', name: CD_NAME, sub: `${CD_CARD.length} holes · Par ${CD_CARD.reduce((a, h) => a + h.par, 0)}`, logo: COURSE_DEF.countydown.logo }] : []) /* SIX */]);")
edit(O, "const C = ['hunt', 'augusta', 'osler', 'riviera', 'pinevalley'], MED", "const C = ['hunt', 'augusta', 'osler', 'riviera', 'pinevalley', ...(CD_PUBLIC ? ['countydown'] : [])] /* SIX */, MED")
edit(O, "if (!REC_ON || mp() || !on(c) || NINE.one)", "if (!REC_ON || mp() || !on(c) || NINE.one || (CD_TRYING && c === 'countydown') /* SIX: no records from the preview */)")
# --- the tour
svg = "\"<path d=\\\"M55 27 C70 21 84 28 80 42 C77 52 71 55 68 60\\\" fill=\\\"none\\\" stroke=\\\"#1d2a1a\\\" stroke-width=\\\"9\\\" stroke-linecap=\\\"round\\\"/>\""
jug = open(os.path.join(R, 'tools', 'art', 'euro_jug.svg'), encoding='utf-8').read(); g = re.search(r'<svg[^>]*>(.*)</svg>', jug, re.S).group(1).strip()
assert "'" not in g and '\n' not in g
edit(S, "const SA_CHIP = () =>", "SA.countydown = { vb: '0 0 96 120', g: '" + g + "' }; /* SIX: the Euro Jug (tools/art/euro_jug.svg) */\nconst SA_CHIP = () =>")
s = rd(S)
if 'const EV5 = [' not in s:
    assert s.count("const EV = [\n") == 1; s = s.replace("const EV = [\n", "const EV5 = [\n")
    a = "flag: '#ffd23f', major: true, short: 'The Peach' }];"; assert s.count(a) == 1
    s = s.replace(a, """flag: '#ffd23f', major: true, short: 'The Peach', tro: 'Peach' }];
const EV_UK = { cid: 'countydown', name: 'UK Championship', club: 'Clover Links', col: '#0e224e', base: -5, flag: '#c62a36', major: true, short: 'UK', tro: 'Euro Jug' }; /* SIX (Neil 21 Dec): the third event, the second major */
const EV6 = [EV5[0], EV5[1], EV_UK, EV5[2], EV5[3], EV5[4]], EV = [], SIX = typeof CD_PUBLIC !== 'undefined' && CD_PUBLIC; /* EV: this season's events (evSet) */
const evSet = () => { const L = (S ? !!S.six : SIX) && COURSE_DEF.countydown ? EV6 : EV5; EV.splice(0, EV.length, ...L); }; /* SIX: a season keeps the schedule it started with */
const evOf = cid => EV6.find(e => e.cid === cid), lastEv = i => i === EV.length - 1; /* (The Peach is always last) */""")
    F[S] = s
edit(S, "const K = 'tp_season', NAME_K", "const K = typeof CD_TRYING !== 'undefined' && CD_TRYING ? 'tp_season_six' /* SIX: the preview's own tour */ : 'tp_season', NAME_K")
edit(S, "defending: null, rep: { h: 0, s: 0, c: 0 }, asked: [], live: null, career: 0 });", "defending: null, rep: { h: 0, s: 0, c: 0 }, asked: [], live: null, career: 0, six: SIX });")
edit(S, "\nS = load();\n", "\nS = load(); evSet();\n")
edit(S, "S = fresh(); S.name = n; S.who = w; save();", "S = fresh(); evSet(); S.name = n; S.who = w; save();")
edit(S, "S.season++; S.ev = 0; S.money = {};", "S.season++; S.six = SIX; evSet(); /* SIX: the new season's schedule */ S.ev = 0; S.money = {};")
edit(S, "const d = DEMO_S; DEMO_S = null; S = d.real; }", "const d = DEMO_S; DEMO_S = null; S = d.real; evSet(); }")
edit(S, "S.ev = C[0]; newField();", "evSet(); S.ev = C[0] === 4 ? EV.length - 1 : C[0]; newField();")
edit(S, "e = EV[4];", "e = EV[EV.length - 1];")
s = rd(S); n = s.count("S.f.ev === 4"); 
if n: F[S] = s = s.replace("S.f.ev === 4", "lastEv(S.f.ev)"); print('last-event checks', n)
edit(S, "last = done >= 5;", "last = done >= EV.length;")
edit(S, "`After ${done} of 5`", "`After ${done} of ${EV.length}`")
edit(S, "const tWins = S.wins[tw] || 0, tUnd = S.res[4] && S.res[4].winner === tw;", "const tWins = S.wins[tw] || 0, tUnd = S.res[EV.length - 1] && S.res[EV.length - 1].winner === tw;")
edit(S, "if (day === 1 && S.ev === 4 && !root._peach)", "if (day === 1 && lastEv(S.ev) && !root._peach)")
s = rd(S); a = "e.short === 'The Peach' ? 'Peach' : e.short"
if a in s: assert s.count(a) == 2; F[S] = s.replace(a, "e.tro || e.short")
edit(S, "const e = EV.find(x => x.cid === cid); items.push", "const e = evOf(cid); items.push")
edit(S, "e.major ? ' for The Peach, the year\\'s only major' : ''", "e.major ? (EV.length > 5 ? (e.cid === 'augusta' ? ' for The Peach, the last major of the year' : ` for ${theEv(e)}, the first major of the year`) : ' for The Peach, the year\\'s only major') : '' /* SIX */")
edit(S, "'The only major on tour. You can feel it in the air'", "() => EV.length > 5 ? 'The last major of the year. You can feel it in the air' : 'The only major on tour. You can feel it in the air' /* SIX */")
edit(S, "m[key] = i; return A[i]; };", "m[key] = i; return typeof A[i] === 'function' ? A[i]() : A[i]; };")
edit(S, "    augusta: ['Azaleas, towering pines,", "    countydown: ['Dunes, gorse, and the wind straight off the sea', 'The bunkers here have beards. You don\\'t want to be in one', 'Blind shots, big bounces, and mountains right behind it', 'The wind makes the rules here. You just try to keep up'], /* SIX */\n    augusta: ['Azaleas, towering pines,")
edit(S, "  const CLOSER = { hunt:", "  const CLOSER = { countydown: ['Whoever handles the wind lifts the Euro Jug.', 'Keep it out of the gorse and you\\'ve got a chance.'], /* SIX */ hunt:")
edit(S, "const musTalkAt = h => {", "const musOf = e => e.cid === 'countydown' ? 'coastal' : e.major ? 'peach' : 'bed'; /* SIX: Coastal Links under the UK Championship's booth and interview */\nconst musTalkAt = h => {")
edit(S, "return ev(fe ? S.f.ev : S.ev).major ? 'peach' : 'bed'; }", "return musOf(ev(fe ? S.f.ev : S.ev)); }")
edit(S, "return ev(S.f ? S.f.ev : S.ev).major ? 'peach' : 'bed'; }", "return musOf(ev(S.f ? S.f.ev : S.ev)); }")
edit(S, "const FLAG_COL = { riviera:", "const FLAG_COL = { countydown: '#c62a36', /* SIX */ riviera:")
edit(S, "id === 'pinevalley' ? (FLAG_COL.pinevalley || '#8a1c33') : '#ffd23f', nc =", "id === 'pinevalley' ? (FLAG_COL.pinevalley || '#8a1c33') : id === 'countydown' ? FLAG_COL.countydown /* SIX */ : '#ffd23f', nc =")
edit(S, "id === 'pinevalley' ? '#fbfaf3' : id === 'augusta' ? '#0b5a2a' : '#0a3255', pc = id === 'riviera' || id === 'pinevalley' ?", "id === 'pinevalley' || id === 'countydown' ? '#fbfaf3' : id === 'augusta' ? '#0b5a2a' : '#0a3255', pc = id === 'riviera' || id === 'pinevalley' || id === 'countydown' ?")
edit(S, "oval = id === 'hunt';", "oval = id === 'hunt' || id === 'countydown';")
edit(S, "${id === 'pinevalley' ? '<path d=\"M200 243 V258\" stroke=\"#6a1626\" stroke-width=\"1.5\"/>' : ''}`", "${id === 'pinevalley' ? '<path d=\"M200 243 V258\" stroke=\"#6a1626\" stroke-width=\"1.5\"/>' : id === 'countydown' ? '<path d=\"M200 241 V263\" stroke=\"#0e224e\" stroke-width=\"1.5\"/>' : ''}`")
# the booth window: the mountains over the sea, dunes with gorse
edit(S, "function windowArt(e) { const trees = e.pines ?", "function windowArt(e) { const trees = e.cid === 'countydown' ? '<g fill=\"#d9c07a\" stroke=\"#1d2a1a\" stroke-width=\"2.5\"><path d=\"M18 262 q34 -46 74 -22 q26 14 34 26z\"/><path d=\"M268 254 q40 -44 78 -20 q30 14 44 26z\"/></g><g fill=\"#4d5a22\" stroke=\"#1d2a1a\" stroke-width=\"2.2\"><ellipse cx=\"56\" cy=\"246\" rx=\"19\" ry=\"11\"/><ellipse cx=\"84\" cy=\"251\" rx=\"14\" ry=\"8\"/><ellipse cx=\"316\" cy=\"242\" rx=\"21\" ry=\"12\"/><ellipse cx=\"346\" cy=\"248\" rx=\"14\" ry=\"8\"/></g><g fill=\"#ffd23f\" stroke=\"#1d2a1a\" stroke-width=\"1.2\"><circle cx=\"50\" cy=\"241\" r=\"3\"/><circle cx=\"64\" cy=\"246\" r=\"3\"/><circle cx=\"308\" cy=\"237\" r=\"3\"/><circle cx=\"324\" cy=\"243\" r=\"3\"/><circle cx=\"344\" cy=\"246\" r=\"2.6\"/></g>' /* SIX */ : e.pines ?")
edit(S, ": e.cid === 'riviera' ? '<path d=\"M0 214 h400 v14 h-400z\" fill=\"#4aa3df\" opacity=\".85\"/>' : '';", ": e.cid === 'riviera' ? '<path d=\"M0 214 h400 v14 h-400z\" fill=\"#4aa3df\" opacity=\".85\"/>' : e.cid === 'countydown' ? '<path d=\"M120 216 L168 176 L196 190 L236 150 L276 178 L306 160 L352 196 L400 186 V218 H120z\" fill=\"#7f9a96\" stroke=\"#1d2a1a\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/><path d=\"M0 214 h400 v34 h-400z\" fill=\"#4aa3df\"/><path d=\"M0 214 h400\" stroke=\"#1d2a1a\" stroke-width=\"2\"/>' /* SIX: the mountains over the bay */ : '';")
edit(S, '<div class="sea-scr sea-hub"><div', '<div class="sea-scr sea-hub${EV.length > 5 ? \' six\' : \'\'}"><div')
edit(S, "#season .sea-ev.major.later{opacity:.75;", "@media (max-height:720px){#season .sea-hub.six{--crest:36px}#season .sea-hub.six .sea-me{padding-top:5px}#season .sea-hub.six .sea-tour{font-size:16px}} /* SIX: six rows on a short phone (the gaps stay 10 px) */\n#season .sea-ev.major.later{opacity:.75;")
edit(M, "'?room=' + encodeURIComponent(S.code)", "'?' + (CD_TRYING ? 'six&' : '') /* SIX: a friend's page has the sixth course too */ + 'room=' + encodeURIComponent(S.code)")
# --- the music
edit(X, "bed: { k: 'loop', pre: .5, L: 34.180396, v: .6 } },", "bed: { k: 'loop', pre: .5, L: 34.180396, v: .6 }, coastal: { k: 'loop', pre: .5, L: 49.606083, v: .6 } /* SIX: Coastal Links (Neil's Suno track, 21 Dec) */ },")
edit(C, "sea ? ['bed', 'peach', 'payday',", "sea ? ['bed', 'peach', ...(typeof CD_PUBLIC !== 'undefined' && CD_PUBLIC ? ['coastal'] : []) /* SIX */, 'payday',")
# --- the server and the offline copy
edit('server.js', "pinevalley: { f9: 35, b9: 35, '18': 70 } };", "pinevalley: { f9: 35, b9: 35, '18': 70 }, countydown: { f9: 35, b9: 36, '18': 71 } /* SIX */ };")
edit('server.js', "riviera: 18, pinevalley: 18 };", "riviera: 18, pinevalley: 18, countydown: 18 };")
edit('server.js', "pinevalley: 'Coniferous Club' };", "pinevalley: 'Coniferous Club', countydown: 'Clover Links' /* SIX */ };")
edit('server.js', "REC_B[c][f] = seed ? [p - 1, p, p + 1].map(s => recSeedRow(s, d)) : [];", "REC_B[c][f] = seed || (c === 'countydown' && (REC_ADD = true)) /* SIX: a new course starts with the same three random golfers, saved once */ ? [p - 1, p, p + 1].map(s => recSeedRow(s, d)) : [];")
edit('server.js', "let REC_V = 1; try {", "let REC_ADD = false; /* SIX */ let REC_V = 1; try {")
edit('server.js', "if (seed) recSave();", "if (seed || REC_ADD) recSave();")
s = rd(I); F[I] = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.96'", s, count=1)
for f, s in F.items(): open(os.path.join(R, f), 'w', encoding='utf-8').write(s)
print('SIX applied')
