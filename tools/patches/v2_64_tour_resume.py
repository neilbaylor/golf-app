#!/usr/bin/env python3
"""TOUR_RESUME (Neil 24 Dec 19:15: 'If you quit mid tour round let's save the progress and when they go to play again if there's saved progress a modal pops up and asks if you want to continue or restart
the round. If they restart show chip and fern otherwise just go to the hole. We don't need to save every shot but after each hole so you can resume on the hole if you quit or close the browser mid your
round (but back at the tee)'; 19:17: 'we would show the tptv intro thing again before chip and fern if they choose to restart'):
S.sv = the day's finished holes, kept after each hole (season.js's HOLELOAD.go hook) and through a quit or a closed tab; dropped when the day is finished or restarted, ignored for another event / day /
season. The hub's (or the board's) way into a day asks first when there is one: Continue = no reload (Neil 19:34 'No reload'): the saved hole swapped in from the home screen and started as a round's next hole is; Restart = the day from its start: the TPTV intro, the booth, hole 1."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = os.path.join(R, 'src/js/season.js'); s = open(P, encoding='utf-8').read()
def edit(a, b):
    global s
    if b in s: return
    assert s.count(a) == 1, (s.count(a), a[:90]); s = s.replace(a, b)
edit("const r = og.apply(this, arguments); if (before) setTimeout(() => ticker(before), 0); return r; };",
     "try { if (TOUR_RESUME && liveOk() && !S.live.po && Array.isArray(holes) && holes.length && !arguments[2]) { S.sv = { season: S.season, ev: S.live.ev, day: S.live.day, i: n, hn: (HOLES[n - 1] && HOLES[n - 1].n) || n, holes, at: Date.now() }; save(); } } catch (e) { console.error(e); } /* TOUR_RESUME (v2.64): the day so far, kept after each hole */ const r = og.apply(this, arguments); if (before) setTimeout(() => ticker(before), 0); return r; };")
edit("S.f.me[L.day - 1] = d; L.done = true;", "S.f.me[L.day - 1] = d; L.done = true; delete S.sv; /* TOUR_RESUME: the day is played */")
edit("function finishDay() {", """const TOUR_RESUME = true; /* TOUR_RESUME (v2.64, Neil 24 Dec): a tour day you quit (or a closed tab) is kept hole by hole (S.sv); the way back into that day asks Continue or Restart. false = a quit day starts again from hole 1, as v2.63 */
const svOk = day => !!(TOUR_RESUME && S && S.sv && S.f && S.f.ev === S.ev && S.sv.season === S.season && S.sv.ev === S.ev && S.sv.day === day && Array.isArray(S.sv.holes) && S.sv.holes.length > 0 && S.sv.holes.length < S.f.n && S.sv.i > 1);
function svGo(day) { /* TOUR_RESUME: Continue: as play() up to the course card, then the saved hole swapped in from the home screen (HOLESYS.go, as the practice hole's in-place start) and started as a round's next hole is (playHole): no reload, no booth */
  const v = S.sv, cid = ev().cid; if (inRoom() || !COURSE_DEF[cid]) { toast('That course isn\\'t ready yet'); return; }
  let nine0 = '18'; try { nine0 = NINE.get(cid); if (NINE.has(cid)) NINE.set(cid, '18'); } catch (e) {}
  S.live = { ev: S.ev, day, nine0, at: Date.now(), sv: 1 }; S.stage = 'play' + day; save(); tpaT('tour_round_resume', { season: S.season, event: cid, day, thru: v.holes.length }); try { sessionStorage.setItem('tp_season_round', String(S.live.at)); localStorage.setItem('tp_tut_done', '1'); } catch (er) {}
  try { if (G.who !== S.who && CHARS[S.who]) pickGolfer(S.who); } catch (er) { console.error(er); }
  document.documentElement.classList.add('seaRound'); hidePanel(); nav = null; musNext = null; showScr(teeing(day));
  const card = document.querySelector(`#courses .course[data-id="${cid}"]`); try { if (card) card.click(); } catch (er) { console.error(er); }
  const tq = Date.now(), begin = () => { try { BOOT.on = false; setHome(false); playHole(); const el = document.getElementById('boot'); if (el) { el.classList.add('done'); setTimeout(() => { if (!BOOT.on) el.hidden = true; }, 600); } } catch (er) { console.error(er); } };
  const go = () => { try { if (!S || !S.live) return; if (typeof PICKQ !== 'undefined') PICKQ.flush(); if (HOLESYS.busy && Date.now() - tq < 20000) return setTimeout(go, 80); HOLESYS.go(cid, v.i, v.holes.slice(), begin, { pill: true }); } catch (er) { console.error(er); } }; setTimeout(go, 60);
  const t0 = Date.now(), iv = setInterval(() => { if (!BOOT.on || Date.now() - t0 > 45000) { clearInterval(iv); if (!BOOT.on) { close(); if (S.live) { S.live.started = true; save(); } } else { endLive(false); resume(); toast('The round didn\\'t start. Try again'); } try { hudPar(); } catch (er) {} } }, 150); }
function finishDay() {""")
edit("  booth(d) { const day = +d || 1; if (!S.f || S.f.ev !== S.ev) newField();", "  booth(d) { const day = +d || 1; if (svOk(day)) return ACT.svask(day); /* TOUR_RESUME: a day in progress asks first */ if (!S.f || S.f.ev !== S.ev) newField();")
edit("  endno() { closeModal(); },", """  endno() { closeModal(); },
  svask(d) { closeModal(); const day = +d || 1, H = S.sv.holes, d0 = H.reduce((a, h) => a + h.strokes - h.par, 0); root._svDay = day; const m = document.createElement('div'); m.className = 'sea-modal'; m.innerHTML = `<div class="sea-conf qcard card" role="alertdialog" aria-modal="true" aria-labelledby="seaSvT"><b id="seaSvT">Round In Progress</b><p>Day ${day} · Thru ${H.length} · ${tp(d0)}</p><div class="qb"><button type="button" class="btn" data-go="svnew">Restart</button><button type="button" class="btn go" data-go="svgo">Continue</button></div></div>`; root.appendChild(m); m.addEventListener('click', e => { if (e.target === m) closeModal(); }); }, /* TOUR_RESUME (the End Career card's look; thrown away or tapped outside = neither) */
  svnew() { closeModal(); delete S.sv; save(); ACT.booth(root._svDay || 1); }, /* TOUR_RESUME: Restart: the day from its start (the TPTV intro, the booth) */
  svgo() { closeModal(); if (svOk(root._svDay || 1)) svGo(root._svDay || 1); },""")
open(P, 'w', encoding='utf-8').write(s)
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 2.64: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v2.64'"))
print('TOUR_RESUME applied')
