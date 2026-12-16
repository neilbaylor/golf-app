# v1.08 PLAYOFF_REAL (Neil 15 Dec, his mocks po.png / po2.png, then "the booth only once" the same day): tied for first after
# Day 2, you play it off for real instead of the coin flip drawn when the event started. The TPTV booth once (Playoff on the
# chyron, "Sudden death · the 18th", the tied golfers' faces with their score on the hole, Chip says what you need), then the
# course's last hole (the 18th; the Hunt's 9th) as a one-hole round: NINE.one (gm-holes) makes the round's span that one hole,
# and REC.tee (gm-home) starts no course-record round for it. The badge reads Playoff, its panel the hole (scores on it, playoff
# holes played; Birdie wins it), the caddie says the target at the tee. Holed: beat them all and you've won (final board, payday, Fern's playoff question);
# level with the best and the rest are out: the card says so and "Playoff · Hole 2 ›" is the game's own Play again (the same
# hole, straight back on the tee: no booth, no fly-over, no loader), new draws; worse and you're out (the others settled at
# once, the card says who won and on which extra hole; "Final Board ›"). Quitting is a loss. Losers tie for 2nd (the usual split).
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))

GH = R / 'src/js/gm-holes.js'
edit(GH, r'''const NINE = { mp: null, /* NINES_PICK:''',
         r'''const NINE = { mp: null, one: null, /* PLAYOFF_REAL (v1.08, season.js): { c, h } while the tour's playoff is on: the round is that one hole (h, the place in the course's list) of course c; null = none */ /* NINES_PICK:''')
edit(GH, r'''  span(cid, v) { const n = NINE.list(cid).length; if (!NINE.has(cid)) return [1, n];''',
         r'''  span(cid, v) { if (!v && NINE.one && NINE.one.c === cid) return [NINE.one.h, NINE.one.h]; /* (PLAYOFF_REAL: a one-hole round) */ const n = NINE.list(cid).length; if (!NINE.has(cid)) return [1, n];''')

GHM = R / 'src/js/gm-home.js'
edit(GHM, r'''const c = CID; if (!REC_ON || mp() || !on(c)) { if (st) { st = null; save(); } return; }''',
          r'''const c = CID; if (!REC_ON || mp() || !on(c) || NINE.one) { if (st) { st = null; save(); } return; } /* (v1.08 PLAYOFF_REAL: the tour's one-hole playoff is never a record round) */''')

SJ = R / 'src/js/season.js'
# the winner of a tie for first: the playoff's, when it was played
edit(SJ, r'''win = me && S.f.po ? me : lead.find(r => !r.me);''',
         r'''pw = PLAYOFF_REAL && S.f.pl && S.f.pl.done && lead.find(r => r.w === S.f.pl.done.win), win = pw || (me && S.f.po ? me : lead.find(r => !r.me)); /* (v1.08 PLAYOFF_REAL: the one who won it) */''')
# the playoff's state and words
edit(SJ, r'''/* ---------- the round: started from the hub, read back from the round card ---------- */''',
         r'''/* ---------- PLAYOFF_REAL: a real sudden-death playoff when you're tied for first after Day 2 ---------- */
const PLAYOFF_REAL = { max: 40 }; /* v1.08 PLAYOFF_REAL (Neil 15 Dec, his mocks po.png / po2.png; "the booth only once", the same day): tied for first after Day 2, you play it off. The booth once (Playoff on the chyron, Sudden death · the 18th, the tied golfers' faces with their score on the hole, drawn up front from the field's own hole model; Chip says what you need), then the course's last hole (the 18th; the Hunt's 9th) as a one-hole round (NINE.one: no course records, the 2-day total untouched). The badge reads Playoff, its panel the hole (Neil, on the mock: no place column; each golfer's score on the hole, yours – till you're in; Thru = playoff holes finished; Birdie wins it under it), the caddie says the target at the tee. Holed: beat them all and you've won (the final board, payday, Fern's playoff question as before); level with the best and the rest are out: the card says so, and Playoff · Hole 2 › (the game's own Play again) puts you straight back on the tee (no booth, no fly-over), new draws; worse and you're out (the others settled at once; the card says who won and on which extra hole). Quitting is a loss. Losers tie for 2nd (the usual split). Saved in S.f.pl ({ h, all, alive, out, draw, res, done, last }); a reload mid-hole comes back on the tee (as a tour day does), the same draws. max: extra holes drawn at most to settle the others. null = the coin flip drawn when the event started, as v1.05 */
const PO_W = { '-3': ['Albatross', 'Alb', 'an albatross', 'made albatross', 'made albatross'], '-2': ['Eagle', 'Eag', 'an eagle', 'made eagle', 'eagled'], '-1': ['Birdie', 'Bir', 'a birdie', 'made birdie', 'birdied'], 0: ['Par', 'Par', 'a par', 'made par', 'parred'], 1: ['Bogey', 'Bog', 'a bogey', 'made bogey', 'bogeyed'], 2: ['Double', 'Dbl', 'a double', 'made double', 'made double'], 3: ['Triple', 'Tri', 'a triple', 'made triple', 'made triple'] };
const poW = (d, k) => PO_W[Math.max(-3, Math.min(3, d))][k]; /* PLAYOFF_REAL: a hole's score to par as a word (0), short (1), with its article (2), "made par" (3), "parred" (4) */
const poOn = () => !!(PLAYOFF_REAL && S && S.f && S.f.pl);
const poLast = () => { const H = holesOf(ev(S.f.ev).cid), h = H[H.length - 1]; return { n: h ? h.n : S.f.n, par: h ? h.par : 4 }; }; /* the course's last hole: its number and par */
const poThe = () => 'the ' + ord(poLast().n);
const poNames = ws => { const A = ws.map(nm); return A.length < 2 ? A.join('') : A.slice(0, -1).join(', ') + ' and ' + A[A.length - 1]; };
function poDraw(w) { const o = S.f.g[w], n = S.f.n; let d = holeSplit(o.s[rnd(0, 1)], n)[n - 1]; if (poLast().par < 5 && d < -1) d = -1; return d; } /* PLAYOFF_REAL: an opponent's score on the last hole: a day for them drawn as the field's are (holeSplit of one of their own two days), its last hole (an eagle only on a par 5: the model's -2 on a par 3 or 4 made the booth say "needs an eagle to stay alive" too often) */
function poDeal() { const P = S.f.pl; P.draw = {}; P.alive.forEach(w => { P.draw[w] = poDraw(w); }); }
const poBest = () => { const P = S.f.pl; return Math.min(...P.alive.map(w => P.draw[w])); };
function poTied() { const R = board(2, S.f.n, S.f.me[1]), top = R.filter(r => r.tot === R[0].tot); return top.length > 1 && top.some(r => r.me) ? top.filter(r => !r.me).map(r => r.w) : null; } /* the golfers you're tied with for first, or null */
function poStart(ws) { S.f.pl = { h: 1, all: ws.slice(), alive: ws.slice(), out: [], draw: {}, res: [], done: null, last: null }; poDeal(); S.stage = 'po'; }
const poMade = (ws, k) => { const P = S.f.pl, D = {}; ws.forEach(w => { (D[P.draw[w]] = D[P.draw[w]] || []).push(w); }); return Object.keys(D).map(Number).sort((a, b) => a - b).map(d => `${poNames(D[d])}${D[d].length === 2 ? ' both' : D[d].length > 2 ? ' all' : ''} ${poW(d, k)}`).join(' and '); }; /* "Sherbo and JT both made par", "Sherbo birdied and JT parred" */
const poNeed = () => { const b = poBest(); return `${S.name} needs ${poW(b, 2)} to stay alive, ${poW(b - 1, 2)} to win it.`; };
const poTarget = () => { const b = poBest(); return `${poW(b, 0)} keeps you alive. ${poW(b - 1, 0)} wins it.`; }; /* the caddie's line at the tee */
const poKey = () => S.f.pl.h + '|' + S.f.pl.alive.join();
const poLive = () => liveOk() && !!S.live.po && poOn() && !S.f.pl.done;
function poOne(on) { try { NINE.one = on ? { c: ev(S.f.ev).cid, h: S.f.n } : null; } catch (e) {} } /* the game's round is the last hole alone (gm-holes NINE.span) */
function poPlayed(d, quit) { /* PLAYOFF_REAL: you're in with d on playoff hole h (quit: you walked off): who's out, who's won, what the card says */
  const P = S.f.pl, h = P.h, dr = { ...P.draw }, best = poBest(), o = { k: S.live ? S.live.k : 0, kind: '', txt: '' };
  P.res.push({ h, me: quit ? null : d, o: dr });
  if (!quit && d < best) { P.out.push(...P.alive.map(w => [w, h])); P.alive = []; P.done = { win: S.who, h }; o.kind = 'win'; o.txt = `Your ${poW(d, 0).toLowerCase()} wins ${h > 1 ? `it on the ${ord(h)} extra hole` : 'the playoff'}!`; }
  else if (!quit && d === best) { const gone = P.alive.filter(w => dr[w] > best); P.out.push(...gone.map(w => [w, h])); P.alive = P.alive.filter(w => dr[w] === best); P.h++; poDeal();
    o.kind = 'tie'; o.txt = `Still level!${gone.length ? ` ${poNames(gone)}${gone.length > 1 ? ' are' : '\'s'} out.` : ''} ${poMade(P.alive, 4)} ${poThe()} again: you need ${poW(poBest(), 2)}.`; }
  else { const gone = P.alive.filter(w => dr[w] > best); P.out.push(...gone.map(w => [w, h])); let A = P.alive.filter(w => dr[w] === best), hh = h; P.meOut = h;
    while (A.length > 1 && hh - h < (PLAYOFF_REAL.max || 40)) { hh++; const D = {}; A.forEach(w => { D[w] = poDraw(w); }); const b = Math.min(...A.map(w => D[w])); P.res.push({ h: hh, o: D }); P.out.push(...A.filter(w => D[w] > b).map(w => [w, hh])); A = A.filter(w => D[w] === b); } /* the others settled at once, a hole at a time */
    if (A.length > 1) A = [A[rnd(0, A.length - 1)]]; /* (past max: a draw) */
    P.alive = []; P.done = { win: A[0], h: hh, me: h }; o.kind = 'lose'; o.txt = `${quit ? '' : 'You\'re out. '}${hh === h ? `${nm(A[0])}'s ${poW(dr[A[0]], 0).toLowerCase()} wins it.` : `${nm(A[0])} wins it on the ${ord(hh)} extra hole.`}`; }
  if (P.done) { if (S.live) S.live.done = true; S.stage = 'final'; tpaT('tour_round_end', { season: S.season, event: ev(S.f.ev).cid, day: 'po', score: quit ? null : d, won: P.done.win === S.who }); }
  P.last = o; save(); return o; }
function poLines() { /* the booth's line: once, as the playoff starts (again only when you come back to it from the hub) */
  const P = S.f.pl, h = P.h, n = P.all.length + 1, W = ['', '', 'A playoff', 'A three-way playoff', 'A four-way playoff', 'A five-way playoff', 'A six-way playoff'];
  if (h === 1) return [{ s: 'chip', t: `${W[n] || `A ${n}-way playoff`}! ${poMade(P.alive, 3)}. ${poNeed()}` }];
  const lo = P.out.filter(x => x[1] === h - 1).map(x => x[0]);
  return [{ s: 'chip', t: `Still level after ${h - 1} extra hole${h > 2 ? 's' : ''}!${lo.length ? ` ${poNames(lo)} ${lo.length > 1 ? 'are' : 'is'} out.` : ''} Back to ${poThe()}, and ${poMade(P.alive, 3)}. ${poNeed()}` }]; }
function poStrip() { const P = S.f.pl, par = poLast().par, out = new Set(P.out.map(x => x[0])), f = (w, b, cls) => `<div class="sea-pof${cls}"><span class="fw"><img src="${face(w)}" alt=""><b class="sea-dsp">${b}</b></span><span class="sea-dsp nm">${esc(nm(w))}</span></div>`; /* the tied golfers under the chyron: their score on the hole, yours to come, the ones out greyed */
  return `<div class="sea-pos" aria-label="The playoff">${P.all.map(w => out.has(w) ? f(w, 'Out', ' out') : f(w, par + P.draw[w], '')).join('')}${f(S.who, '?', ' me')}</div>`; }
function poRows(cls) { const P = S.f.pl, par = poLast().par, A = P.alive.slice().sort((a, b) => P.draw[a] - P.draw[b]); /* the panel's and the fly-over card's rows (Neil 15 Dec, on the mock: no place column; the score on this hole, yours – till you're in; thru = playoff holes finished, an eliminated golfer's before going out, the row dimmed) */
  const row = (w, t, th, x) => `<div class="${cls} po${x}"><img src="${face(w)}" alt=""><b>${esc(nm(w))}${x === ' me' ? ' <small>You</small>' : ''}</b><span class="t">${t}</span><span class="h">${th}</span></div>`;
  return A.map(w => row(w, par + P.draw[w], P.h, '')).join('') + row(S.who, '–', P.h - 1 || '–', ' me') + P.out.slice().reverse().map(x => row(x[0], '', x[1], ' out')).join(''); }
function poPanel() { const P = S.f.pl, b = poBest(); panel._k = poKey(); panel.innerHTML = `<div class="sp-h" style="background:${ev(S.live.ev).col}"><span class="sea-dsp">Playoff · ${P.h === 1 ? ord(poLast().n) : 'Hole ' + P.h}</span></div>${poRows('sea-fr')}<button type="button" class="sea-dsp sp-full">${poW(b - 1, 0)} Wins It</button>`; } /* (Neil 15 Dec: the header just the hole, on one line; the target is the footer's, the caddie's and the booth's) */
function poFly(fu) { mountCss(); const P = S.f.pl, e = ev(S.live.ev), fb = fu.querySelector('.fbug') || fu; let c = fu.querySelector('.seaFly'); fu.querySelectorAll('.seaChip').forEach(x => x.remove()); if (!c) { c = document.createElement('div'); c.className = 'seaFly'; } if (c.parentNode !== fb) fb.appendChild(c); /* the fly-over's card: the playoff, Chip saying what you need */
  const fh = `<div class="sf-h" style="background:${e.col}"><img src="${crest(e.cid)}" alt=""><span class="sea-dsp" style="flex:1;font-size:14px;padding-top:3px">Playoff</span><span class="sea-dsp sf-d">${P.h === 1 ? ord(poLast().n) : 'Hole ' + P.h}</span></div><div class="sea-fr po hd sea-dsp"><span></span><span>Golfer</span><span style="text-align:right">Score</span><span style="text-align:right">Thru</span></div>${poRows('sea-fr')}<div class="sf-chip"><div class="sf-cf">${rig('chip', 38, 'always', { head: true })}</div><div class="sf-ct"><div class="sea-dsp sf-cn">Chip · TPTV</div><div class="sf-cl"></div></div></div>`;
  const fk = 'po|' + HOLE_N + '|' + fh; if (c._fk === fk) return; c._fk = fk; c.innerHTML = fh; c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; flyType(c, `Sudden death at ${poThe()}. ${poNeed()}`, FLY_IN_MS); }
let poQuiet = false; /* (a moment where the game's own Play again line is dropped: the caddie says the playoff's instead) */
function poSay() { if (!poLive()) return; try { AV.say(poTarget(), { mood: 'neutral', force: true }); } catch (e) {} }
function poGreet() { try { if (typeof BOOT === 'undefined' || !BOOT.greet || BOOT.greet._po) return; const og = BOOT.greet, g = function () { if (poLive()) return setTimeout(poSay, 350); return og.apply(this, arguments); }; g._po = 1; BOOT.greet = g; } catch (e) {} } /* at the playoff's first tee the caddie says what you need instead of the usual greeting */
function poCard(rs) { /* the end-of-hole card on the playoff hole: what happened, and the one way on */
  const B = rs.querySelector('#resBtns'), el0 = rs.querySelector('.seaPoL'); if (rs.hidden) { if (el0) el0.remove(); return; }
  if (!(PLAYOFF_REAL && S && S.live && S.live.po && poOn()) || rs.classList.contains('round') || !B || HOLE_N !== S.f.n) { if (el0) el0.remove(); return; }
  if (B.querySelector('[data-po]')) return; const P = S.f.pl; let o = P.last && P.last.k === S.live.k ? P.last : null; /* (already counted: shown again as it was) */
  if (!o) { if (P.done || !liveOk() || !B.querySelector('[data-a="restart"],[data-a="finish"],[data-a="nexthole"]')) { if (el0) el0.remove(); return; } o = poPlayed(G.stroke - HOLE.par); } /* (only a holed ball's card has those) */
  const el = el0 || document.createElement('div'); el.className = 'seaPoL'; el.innerHTML = `<b class="sea-dsp">Playoff</b>${esc(o.txt)}`; B.before(el);
  B.innerHTML = o.kind === 'tie' ? `<button class="btn quit" data-a="quit" data-po="1">Quit</button><button class="btn go" data-a="restart" data-po="1">Playoff · Hole ${P.h} ›</button>` : `<button class="btn go" data-a="finish" data-po="1">Final Board ›</button>`; }
function poEnd() { if (!(S && S.live && S.live.po && poOn() && S.f.pl.done) || typeof QUIT === 'undefined') return false; try { poOne(false); $('#result').classList.add('round'); QUIT.home(); return true; } catch (e) { console.error(e); return false; } } /* Final Board ›: no one-hole round card, home (the tour comes back on the final board) */
function poHook() { if (!PLAYOFF_REAL) return; poGreet();
  try { const os = AV.say; AV.say = function () { if (poQuiet) return; return os.apply(this, arguments); }; } catch (e) {}
  const rb = $('#resBtns'); if (rb) rb.addEventListener('click', e => { const b = e.target.closest('button[data-po]'); if (!b || b.dataset.a !== 'restart' || !poLive()) return; S.live.k = (S.live.k || 0) + 1; save(); G.parPend = null; poQuiet = true; setTimeout(() => { poQuiet = false; poSay(); try { hudPar(); } catch (er) {} }, 0); }, true); /* Playoff · Hole 2 ›: the game's Play again (the same hole, its tee); the caddie's line is the target */
  const qq = e => { if (e.target.closest && e.target.closest('#quitUI [data-q="quit"]') && S && S.live && S.live.po) poOne(false); }; addEventListener('pointerup', qq, true); addEventListener('click', qq, true); } /* (quitting: hole 1 builds behind the home screen, as after any round) */

/* ---------- the round: started from the hub, read back from the round card ---------- */''')
# play(): the playoff's one-hole round
edit(SJ, r'''function play(day) {
  const e = ev(), cid = e.cid;''',
         r'''function play(day) { const po = day === 'po'; /* (v1.08 PLAYOFF_REAL) */
  const e = ev(), cid = e.cid;''')
edit(SJ, r'''S.live = { ev: S.ev, day, nine0, at: Date.now() }; S.stage = 'play' + day; save();''',
         r'''S.live = { ev: S.ev, day: po ? 2 : day, nine0, at: Date.now() }; if (po) { S.live.po = 1; S.live.k = 1; poOne(true); poGreet(); } S.stage = po ? 'po' : 'play' + day; save();''')
edit(SJ, r'''const L = S.live, H = ROUND.holes || [], n = S.f.n; if (H.length < n) return false;''',
         r'''const L = S.live, H = ROUND.holes || [], n = S.f.n; if (L.po || H.length < n) return false;''')
edit(SJ, r'''S.stage = L.day === 1 ? 'board' : 'final'; save(); return true; }''',
         r'''S.stage = L.day === 1 ? 'board' : 'final'; if (L.day === 2 && PLAYOFF_REAL && !DEMO_S && !S.f.pl) { const ws = poTied(); if (ws) poStart(ws); } /* (v1.08 PLAYOFF_REAL: tied for first: the playoff's booth next) */ save(); return true; }''')
edit(SJ, r'''function endLive(done) { const L = S.live; if (!L) return;''',
         r'''function endLive(done) { const L = S.live; if (!L) return; if (L.po) poOne(false);''')
# the booth, as the playoff's
edit(SJ, r'''function scrBooth(day) { musNext = musTalk();
  const e = ev(), se = innerHeight < 720, anc = se ? 150 : 190, lines = boothLines(day);''',
         r'''function scrBooth(day) { musNext = musTalk(); const po = day === 'po'; /* (v1.08 PLAYOFF_REAL: 'po', the playoff's booth) */
  const e = ev(), se = innerHeight < 720, anc = se ? 150 : 190, lines = po ? poLines() : boothLines(day);''')
edit(SJ, r'''<span class="sea-dsp tvd">${esc(e.name)} · Day ${day}</span>''',
         r'''<span class="sea-dsp tvd">${esc(e.name)} · ${po ? 'Playoff' : 'Day ' + day}</span>''')
edit(SJ, r'''<div class="sea-chy"><div class="sea-dsp sea-chd">Day ${day}</div>''',
         r'''<div class="sea-chy"><div class="sea-dsp sea-chd">${po ? 'Playoff' : 'Day ' + day}</div>''')
edit(SJ, r'''<div class="sea-chs">${esc(e.club)} · Purse ${e.major ? '$1,000,000' : '$500,000'}</div></div></div></div>''',
         r'''<div class="sea-chs">${po ? (S.f.pl.h === 1 ? `Sudden death · ${poThe()}` : `Hole ${S.f.pl.h} · back to ${poThe()}`) : `${esc(e.club)} · Purse ${e.major ? '$1,000,000' : '$500,000'}`}</div></div></div></div>${po ? poStrip() : ''}''')
edit(SJ, r'''${goBtn(`Tee Off · Day ${day}`, 'tee').replace('class="sea-go"', 'class="sea-go sea-wait"')}</div>`; }''',
         r'''${goBtn(po ? 'Tee Off · Playoff' : `Tee Off · Day ${day}`, 'tee').replace(po ? / style="[^"]*"/ : /^$/, '').replace('class="sea-go"', 'class="sea-go sea-wait"')}</div>`; }''')
edit(SJ, r'''<div style="color:#fffaf0;font-size:18px">Day ${day} · Teeing off…</div>''',
         r'''<div style="color:#fffaf0;font-size:18px">${day === 'po' ? 'Playoff' : 'Day ' + day} · Teeing off…</div>''')
# the final board's line
edit(SJ, r'''const sub = fin ? `Final · You ${mine.pos === 1 ? 'Won' : 'Finished ' + (mine.lbl.startsWith('T') ? 'T' + mine.pos : ord(mine.pos))} · Chip Said ${tp(S.f.guess)}` : `After Day 1 of 2 · Chip Thinks ${tp(S.f.guess)} Wins`;''',
         r'''const plo = fin && S.f.pl && S.f.pl.done && lead.playoff, sub = fin ? (plo ? `Final · ${mine.pos === 1 ? 'Won in a Playoff' : 'Lost in a Playoff · ' + (mine.lbl.startsWith('T') ? 'T' + mine.pos : ord(mine.pos))} · Chip Said ${tp(S.f.guess)}` /* (v1.08 PLAYOFF_REAL) */ : `Final · You ${mine.pos === 1 ? 'Won' : 'Finished ' + (mine.lbl.startsWith('T') ? 'T' + mine.pos : ord(mine.pos))} · Chip Said ${tp(S.f.guess)}`) : `After Day 1 of 2 · Chip Thinks ${tp(S.f.guess)} Wins`;''')
# the hub and the stage: the playoff is pending until it's played
edit(SJ, r'''  const btn = S.ev >= EV.length ? goBtn('Season Final ›', 'finale') : goBtn(`Tee Off · Day ${day2 ? 2 : 1}`, 'booth', day2 ? 2 : 1);''',
         r'''  const btn = S.stage === 'po' && poOn() && !S.f.pl.done ? goBtn('Tee Off · Playoff', 'pobooth').replace(/ style="[^"]*"/, '') /* (v1.08 PLAYOFF_REAL) */ : S.ev >= EV.length ? goBtn('Season Final ›', 'finale') : goBtn(`Tee Off · Day ${day2 ? 2 : 1}`, 'booth', day2 ? 2 : 1);''')
edit(SJ, r'''  if (st === 'board' && S.f) return showScr(scrBoard());''',
         r'''  if (st === 'po' && S.f) { if (poOn() && !S.f.pl.done) return showScr(scrBooth('po')); S.stage = 'final'; save(); return showScr(scrBoard(true)); } /* (v1.08 PLAYOFF_REAL: the playoff's booth until it's played) */
  if (st === 'board' && S.f) return showScr(scrBoard());''')
edit(SJ, r'''  hub() { S.stage = 'hub'; root._peach = false;''',
         r'''  hub() { if (S.stage !== 'po') S.stage = 'hub'; root._peach = false;''')
edit(SJ, r'''ACT.payday = () => showScr(scrPayday());''',
         r'''ACT.payday = () => showScr(scrPayday());
ACT.pobooth = () => showScr(scrBooth('po')); /* v1.08 PLAYOFF_REAL: from the hub */''')
# in the round
edit(SJ, r'''const r = R.find(x => x.me), k = r.lbl; if (med._t !== k)''',
         r'''const k = txt || R.find(x => x.me).lbl; if (med._t !== k)''')
edit(SJ, r'''function medal(R) {''', r'''function medal(R, txt) {''')
edit(SJ, r'''function parText() { if (!liveOk()) return null; const t = myToday(), R = liveRows();''',
         r'''function parText() { if (!liveOk()) return null; if (S.live.po) { try { medal(null, 'Playoff'); } catch (e) {} if (panel && !panel.hidden && poOn() && panel._k !== poKey()) fillPanel(); return tp(S.f.me[0] + S.f.me[1]); } /* (v1.08 PLAYOFF_REAL: the badge reads Playoff; the box keeps the 2-day total) */ const t = myToday(), R = liveRows();''')
edit(SJ, r'''function fillPanel() { const R = liveRows(), t = myToday();''',
         r'''function fillPanel() { panel.classList.toggle('po', !!(S.live && S.live.po)); if (S.live && S.live.po && poOn()) return poPanel(); /* (v1.08 PLAYOFF_REAL) */ const R = liveRows(), t = myToday();''')
edit(SJ, r'''function openSheet() { if (!liveOk()) return;''',
         r'''function openSheet() { if (!liveOk() || S.live.po) return; /* (v1.08: no full board in the playoff) */''')
edit(SJ, r'''function flyCard(fu) {
  mountCss(); const R = liveRows(),''',
         r'''function flyCard(fu) { if (S.live.po && poOn()) return poFly(fu); /* (v1.08 PLAYOFF_REAL) */
  mountCss(); const R = liveRows(),''')
edit(SJ, r'''window.showRoundCard = function () { hidePanel(); const r = osr.apply(this, arguments);''',
         r'''window.showRoundCard = function () { hidePanel(); if (poEnd()) return; /* (v1.08 PLAYOFF_REAL: Final Board ›) */ const r = osr.apply(this, arguments);''')
edit(SJ, r'''try { if (liveOk()) { const t = myToday(), last''',
         r'''try { if (liveOk() && !S.live.po) { const t = myToday(), last''')
edit(SJ, r'''const done = !!S.live.done; endLive(done);''',
         r'''const done = !!S.live.done; if (!done && S.live.po && poOn() && !S.f.pl.done) poPlayed(99, true); /* (v1.08 PLAYOFF_REAL: quitting the playoff is a loss) */ endLive(done);''')
edit(SJ, r'''new MutationObserver(() => { if (!rs.hidden && panel) panel.hidden = true; })''',
         r'''new MutationObserver(() => { if (!rs.hidden && panel) panel.hidden = true; try { poCard(rs); } catch (e) { console.error(e); } })''')
edit(SJ, r'''  addHomeBtn(); }
function rowsHtml''',
         r'''  poHook(); addHomeBtn(); }
function rowsHtml''')
# a reload
edit(SJ, r'''if (S && S.live && !S.live.done) { let tok = null;''',
         r'''if (S && S.live && S.live.po && S.live.done) endLive(true); /* (v1.08 PLAYOFF_REAL: a reload on the playoff's last card: it's settled) */ if (S && S.live && !S.live.done) { let tok = null;''')
edit(SJ, r'''else { S.live.started = false; document.documentElement.classList.add('seaRound');''',
         r'''else { if (S.live.po) { S.live.k = (S.live.k || 0) + 1; poOne(true); } /* (v1.08 PLAYOFF_REAL: the playoff hole again, from its tee) */ S.live.started = false; document.documentElement.classList.add('seaRound');''')
# the look
edit(SJ, r'''
`;

/* start: a stale round flag''',
         r'''
#season .sea-pos{flex:none;display:flex;flex-wrap:wrap;justify-content:center;gap:8px 16px;padding:10px 12px 0} /* v1.08 PLAYOFF_REAL: the tied golfers under the chyron */
#season .sea-pof{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0}
#season .sea-pof .fw{position:relative;display:block}
#season .sea-pof img{display:block;width:54px;height:54px;border-radius:50%;border:3px solid #1d2a1a;background:#9fd3ff;box-shadow:2px 3px 0 #000;box-sizing:border-box}
#season .sea-pof.me img{border-color:#ff5fa2}
#season .sea-pof .fw b{position:absolute;right:-8px;bottom:-4px;min-width:22px;height:22px;box-sizing:border-box;padding:4px 5px 0;border-radius:11px;border:2px solid #1d2a1a;background:#fffaf0;color:#1d2a1a;font-size:13px;line-height:1;text-align:center;white-space:nowrap}
#season .sea-pof.me .fw b{background:#ff5fa2;color:#fff}
#season .sea-pof.out img{filter:grayscale(1);opacity:.5}
#season .sea-pof.out .fw b{background:#3a3a3a;color:#fffaf0;font-size:11px;padding-top:5px}
#season .sea-pof .nm{font-size:13px;color:#fffaf0;max-width:80px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-shadow:0 1.5px 0 #000}
#season .sea-pof.out .nm{opacity:.5}
@media (max-height:720px){#season .sea-pos{padding-top:7px;gap:6px 12px}#season .sea-pof img{width:44px;height:44px}#season .sea-pof .fw b{min-width:20px;height:20px;font-size:12px;padding-top:3px}}
#seaPanel.po .sp-h>.sea-dsp{white-space:nowrap}
.sea-fr.po{grid-template-columns:24px minmax(0,1fr) 32px 26px}
.sea-fr.po.out{opacity:.45}.sea-fr.po.out img{filter:grayscale(1)}
#result .seaPoL{margin:10px 0 2px;padding:7px 11px 6px;background:#1d2a1a;color:#fffaf0;border-radius:12px;font:17px/1.2 var(--font-hand,'Patrick Hand',system-ui);text-align:left}
#result .seaPoL b{display:inline-block;font-size:11px;font-weight:400;background:#ff5fa2;color:#fff;border:2px solid #fffaf0;border-radius:7px;padding:3px 6px 0;margin-right:7px;vertical-align:1px}
`;

/* start: a stale round flag''')

edit(SJ, r"""window.SEASON = { get s() { return S; }, open: resume,""",
         r"""window.SEASON = { get s() { return S; }, po: { start() { const ws = poTied(); if (ws) { poStart(ws); save(); } return ws; } } /* (v1.08 tests: the playoff as Day 2's end starts it) */, open: resume,""")

H = R / 'src/index.html'; H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.08'", H.read_text()))
print('v1_08_playoff: ok')
