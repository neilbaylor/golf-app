# v0.52 (Neil 15 Dec), refinements to Fern's studio interview (v0.50 INT_STUDIO 'D') and the Georgian Bay trophy, season.js:
#  INT_ORD: the event badge under the title gives your place as an ordinal ("11th", "3rd", ties "T4"); wins keep
#   "Won by N" / "In a Playoff", and "Lost in a Playoff" stays. null = the bare number as v0.50.
#  INT_UND: the Peach Underwear on the desk (C / D) bigger: its clothesline stand's posts close in round it, the stand
#   wider and taller, the player a little to the right so it clears their face; still on the desk. null = as v0.50.
#  INT_BYE: after your last answer Fern types a closing line (by outcome: win / Peach win / top 5 / mid / tough, or now
#   and then a nod to a humble or cocky answer; never the same line twice running, as flv), her mouth moving while she
#   types (INT_TYPE); the answers drop away and one button pops in, Continue ›, which goes on to Payday / the money list
#   (after(), so the #tptv-* test link ends there as before). A tap finishes the line and brings the button at once;
#   Skip still works. null = the last answer goes straight on, as v0.50.
#  INT_HOLD: Fern waits about 1.5 s (smiling, listening) before the first question types (after the studio cut, or on a
#   resume); a tap starts it at once. Not before Q2 / Q3 or the closing line.
#  INT_SAY: the answer you tap is said: the player's live face talks (the home face's letter mouths) for about 1.2-1.6 s
#   in their own speech bubble (over Fern's, its tail up to them) while the other two answers go; then Q2 / Q3 or Fern's
#   closing line. A tap skips the beat; no second answer.
#  INT_STAY: no slide between questions: the scene stays (studio, player, Fern, trophy, title, the live faces as they
#   are); after the player's beat only the bubble (its N of M) and the answers change, Fern types the next question.
#  GB_LIGHT: the Georgian Bay Open trophy (SA.osler) is now a lighthouse (Neil's pick); everywhere SA.osler shows.
# Idempotent.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
SE = 'src/js/season.js'
def edit(p, a, b, done=None):
    f = R / p; s = f.read_text()
    if (done or b) in s: return
    assert s.count(a) == 1, (p, a[:80], s.count(a)); f.write_text(s.replace(a, b, 1))

# the flags and the new code, after INT_CUT
edit(SE, "let intTO = 0, intN = 0;",
r'''const INT_ORD = true; /* v0.52 INT_ORD (Neil 15 Dec): the badge's place as an ordinal ("11th", ties "T4"). null = the bare number as v0.50 */
const INT_UND = { w: 100, h: 96, dx: 8 }; /* v0.52 INT_UND (Neil 15 Dec: the Underwear on the desk is "a little small"): on the desk (C / D) the Underwear's stand w x h u (was 92 x 80, its posts wide of the line), the posts close in round it; the player dx u to the right to clear it. null = as v0.50 */
const INT_BYE = { /* v0.52 INT_BYE (Neil 15 Dec: Fern thanks you and ends the interview): her closing line after your last answer, by how the week went ({name} and fill()'s {club}, {pay} ...), then Continue ›. h / c: now and then (half the time) a nod to a humble / cocky last answer instead. null = the last answer goes straight on, as v0.50 */
  win: ['Congratulations, {name}. Enjoy tonight. Back to you, Chip.', '{name}, champion at {club}. Well played. Chip, back to you.', 'What a week for {name}. That\'s it from {club}. Chip?', 'Go enjoy it, {name}. You\'ve earned it. Back to the booth.'],
  peach: ['The Peach champion, everybody! Try them on, {name}. Back to you, Chip.', '{name} wins The Peach. Somebody find a belt. Chip?', 'Congratulations, {name}. The Underwear is all yours. Back to the booth.'],
  top: ['Nice week, {name}. A {pay} cheque is nothing to sneeze at. Chip?', 'Thanks, {name}. A top-5 at {club}. Back to you, Chip.', 'Good playing, {name}. One more push and that\'s a win. Chip?'],
  mid: ['Thanks for the time, {name}. On to the next one. Chip?', 'Appreciate it, {name}. Plenty of season left. Back to you.', '{name}, thanks. We\'ll see you on the range. Chip?'],
  low: ['Thanks for stopping by, {name}. Better luck next week.', 'Tough one, {name}. Thanks for talking to us. Back to you, Chip.', 'Short memory, {name}. Next week\'s a new week. Chip?'],
  h: ['Humble as ever, {name}. Thanks. Back to you, Chip.', 'Gracious words from {name}. Back to the booth.'],
  c: ['Confident! We\'ll see next week, {name}. Chip?', 'Bold words from {name}. We\'ll be watching. Back to you.'] };
const intUnd2 = () => `<svg viewBox="-2 2 108 104" width="100%" height="100%" role="img" aria-label="The Peach Underwear"><path d="M6 13 V100 M98 13 V100 M-1 100 H13 M91 100 H105" stroke="#1d2a1a" stroke-width="7.5" stroke-linecap="round" fill="none"/><path d="M6 13 V100 M98 13 V100 M-1 100 H13 M91 100 H105" stroke="#c98a4a" stroke-width="3.5" stroke-linecap="round" fill="none"/>${SA.undies.g.replace('d="M-4 16 Q52 26 108 16"', 'd="M6 16 Q52 25 98 16"')}</svg>`; /* INT_UND: the Underwear on its line, the posts close round it */
const INT_HOLD = { ms: 1500 }; /* v0.52 INT_HOLD (Neil 15 Dec: "Have fern wait maybe 1.5s before asking first question"): ms before the first question types (after the cut lands, or on a resume); a tap starts it at once. null = as v0.50 */
const INT_SAY = { min: 1200, max: 1600, base: 1000, perCh: 12 }; /* v0.52 INT_SAY (Neil 15 Dec: "after you answer have Neil's mouth move a bit before moving to the next question"): the player says the answer they tapped: their live face talks base + perCh ms a letter (min..max) in their own speech bubble, Fern listening; then on. null = straight on, as v0.50 */
const lfVis = c => /[ae]/i.test(c) ? 'wide' : /[ou]/i.test(c) ? 'o' : /[iy]/i.test(c) ? 'ee' : /[mbp\s.,!?…'’-]/i.test(c) ? 'closed' : 'small'; /* INT_SAY: a letter's mouth (gm-home's vis, the home face talking) */
function lfTalk(L, text, ms) { clearTimeout(L.tt); const t0 = performance.now(); L.talking = true; /* INT_SAY: the live face's mouth through the line (the home face's mouths, a new one every 60-110 ms), then a grin */
  const step = () => { if (!L.el.isConnected || !LF.has(L)) { L.talking = false; return; } const e = performance.now() - t0; if (e >= ms || !text) { L.talking = false; lfMouth(L, 'grin'); L.nm = performance.now() + 1400; return; } lfMouth(L, lfVis(text[Math.min(text.length - 1, Math.floor(e / ms * text.length))])); L.tt = setTimeout(step, 60 + Math.random() * 50); }; step(); }
function intSay(ai, next) { /* INT_SAY: the player says the answer they tapped, then next() */
  const sc = root.querySelector(':scope > .sea-scr:last-of-type'), I = root._int, ans = sc && sc.querySelector('.sea-ans'), b = ans && ans.children[ai], qb = sc && sc.querySelector('.sea-qb'); if (!I || !b || !qb) return next();
  I.saying = true; clearTimeout(intTO); if (INT_STAY) intFreeze(sc); const txt = (b.querySelector('span') || b).textContent, rm = matchMedia('(prefers-reduced-motion: reduce)').matches, ms = Math.max(INT_SAY.min, Math.min(INT_SAY.max, INT_SAY.base + txt.length * INT_SAY.perCh));
  ans.style.pointerEvents = 'none'; ans.style.height = ans.offsetHeight + 'px'; [...ans.children].forEach((x, j) => { if (rm || !x.animate) { x.style.visibility = 'hidden'; return; } const a = x.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: j === ai ? 'translateY(-18px) scale(.96)' : 'translateY(16px) scale(.95)' }], { duration: j === ai ? 260 : 220, easing: 'ease-in', fill: 'forwards' }); a.onfinish = () => { x.style.visibility = 'hidden'; }; }); /* (the tapped one rises into the bubble, the others drop) */
  const ya = sc.querySelector('.sea-ya'); if (ya) ya.style.visibility = 'hidden';
  const d = document.createElement('div'); d.className = 'int-say'; d.setAttribute('aria-live', 'polite'); d.innerHTML = `<svg aria-hidden="true" width="26" height="18" viewBox="0 0 26 18" class="tail"><path d="M24 17 L8 2 L4 17" fill="#fffaf0" stroke="#1d2a1a" stroke-width="3.5" stroke-linejoin="round"/><path d="M0 17.5 h26" stroke="#fffaf0" stroke-width="3"/></svg><div class="sea-dsp n"></div><p></p>`; d.querySelector('.n').textContent = S.name; d.querySelector('p').textContent = txt;
  Object.assign(d.style, { left: qb.offsetLeft + 'px', top: qb.offsetTop + 'px', width: qb.offsetWidth + 'px', minHeight: qb.offsetHeight + 'px' }); qb.parentNode.appendChild(d); /* (over Fern's bubble, the same box) */
  if (!rm && d.animate) d.animate([{ opacity: 0, transform: 'translateY(10px) scale(.94)' }, { opacity: 1, transform: 'translateY(-2px) scale(1.01)', offset: .7 }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
  const lf = sc.querySelector('.int-lf'), L = lf && lf._lf; if (L) lfTalk(L, txt, ms - 150);
  const f = sc.querySelector('.rig-fern'); if (f) f.setAttribute('class', f.getAttribute('class').replace(/tp-(always|listen)/, 'tp-listen'));
  let done = false; const fin = () => { if (done || root._int !== I) return; done = true; clearTimeout(intTO); if (L) { clearTimeout(L.tt); L.talking = false; lfMouth(L, 'rest'); } next(); }; I.tap = fin; intTO = setTimeout(fin, ms); }
const INT_STAY = true; /* v0.52 INT_STAY (Neil 15 Dec: "We also shouldn't have a slide transition between questions"): Q2 / Q3 in the same scene: only Fern's bubble and the answers change (the stage's height held, so nothing else moves; the live faces carry on). false = a new screen slides in, as v0.50 */
function intFreeze(sc) { const st = sc.querySelector('.sea-stage'), ss = sc.querySelector('.sea-s'); if (!st || !ss || st.dataset.fz) return; const h = st.getBoundingClientRect().height; st.dataset.fz = h; st.style.flex = 'none'; st.style.height = h + 'px'; } /* INT_STAY: the stage keeps its height while the words below change */
function intFit(sc) { const st = sc.querySelector('.sea-stage'), ss = sc.querySelector('.sea-s'); if (!st || !ss || !st.dataset.fz) return; st.style.marginBottom = ''; st.style.height = st.dataset.fz + 'px'; const over = ss.scrollHeight - ss.clientHeight; if (over > 0) { const m = Math.min(over, 36); st.style.marginBottom = -m + 'px'; if (over > m) st.style.height = Math.max(150, +st.dataset.fz - (over - m)) + 'px'; } } /* (new words that need more room: the bubble comes up over the desk's foot, up to 36 px, the scene still; past that the stage gives the rest) */
function intNext(qi) { /* INT_STAY: the next question in place */
  const sc = root.querySelector(':scope > .sea-scr:last-of-type'), QQ = root._qs, q = QQ && QQ[qi], p = sc && sc.querySelector('.sea-qb p'), ans = sc && sc.querySelector('.sea-ans'); if (!q || !p || !ans || !sc.classList.contains('sea-int')) return showScr(scrInterview(qi));
  const R = finalBoard(), mine = R.find(r => r.me), qt = fill(q.q, R, mine), hd = sc.querySelector('.sea-qb .sea-dsp'), ya = sc.querySelector('.sea-ya'), typed = !!(INT_TYPE && SEA_TYPE && !matchMedia('(prefers-reduced-motion: reduce)').matches);
  intFreeze(sc); root._intQi = qi; if (hd) hd.textContent = `Fern Birdwell · TPTV${QQ.length > 1 ? ` · ${qi + 1} of ${QQ.length}` : ''}`;
  if (typed) { p.innerHTML = '<span></span><span style="opacity:0"></span>'; p.lastChild.textContent = qt; } else p.textContent = qt;
  ans.innerHTML = q.a.map((a, i) => `<button type="button" class="sea-an${INT_TYPE ? ' off' : ''}" data-go="answer" data-v="${qi}:${i}"><em style="background:${TONE[i][1]};${TONE[i][2] ? 'color:' + TONE[i][2] : ''}">${TONE[i][0]}</em><span>${esc(fill(a, R, mine))}</span></button>`).join(''); ans.style.height = ''; ans.style.pointerEvents = ''; if (ya) ya.style.visibility = ''; /* (as scrInterview's) */
  sc.querySelectorAll('.int-say').forEach(x => { if (!x.animate) return x.remove(); x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' }).onfinish = () => x.remove(); });
  intFit(sc); intGo(); }
function intBye(ai) { /* INT_BYE: after the last answer: the answers away, Fern's closing line typed, then Continue › (after()) */
  const sc = root.querySelector(':scope > .sea-scr:last-of-type'), p = sc && sc.querySelector('.sea-qb p'); if (!sc || !p || !sc.classList.contains('sea-int')) return after();
  const R = finalBoard(), mine = R.find(r => r.me), k = mine.pos === 1 ? (S.f.ev === 4 ? 'peach' : 'win') : mine.pos <= 5 ? 'top' : mine.pos <= 8 ? 'mid' : 'low', tk = ai === 0 ? 'h' : ai === 2 ? 'c' : '', key = tk && Math.random() < .5 ? tk : k, L = INT_BYE[key] || INT_BYE.low;
  const m = S.flv || (S.flv = {}), mk = 'bye' + key, last = m[mk]; let i = Math.floor(Math.random() * L.length); if (L.length > 1 && i === last) i = (i + 1 + Math.floor(Math.random() * (L.length - 1))) % L.length; m[mk] = i; save(); /* (as flv: never the same line twice running) */
  const t = fill(L[i].replace(/\{name\}/g, S.name), R, mine), rm = matchMedia('(prefers-reduced-motion: reduce)').matches, f = sc.querySelector('.rig-fern'), ans = sc.querySelector('.sea-ans'), ya = sc.querySelector('.sea-ya'), hd = sc.querySelector('.sea-qb .sea-dsp');
  const set = s => { if (f && f.isConnected) f.setAttribute('class', f.getAttribute('class').replace(/tp-(always|listen)/, 'tp-' + s)); };
  clearTimeout(intTO); clearTimeout(talkTO); const I = root._int = { started: true, shown: false, anims: [], saying: true }; /* (saying: no answer counts now) */
  if (ans) { ans.style.pointerEvents = 'none'; ans.style.height = ans.offsetHeight + 'px'; [...ans.children].forEach((b, j) => { if (rm || !b.animate) { b.style.visibility = 'hidden'; return; } const a = b.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(16px) scale(.95)' }], { duration: 220, delay: j === ai ? 160 : 0, easing: 'ease-in', fill: 'forwards' }); a.onfinish = () => { b.style.visibility = 'hidden'; }; }); } /* (the answers' room kept: nothing above moves) */
  if (ya) ya.style.visibility = 'hidden'; if (hd) hd.textContent = 'Fern Birdwell · TPTV'; sc.querySelectorAll('.int-say').forEach(x => { if (rm || !x.animate) return x.remove(); x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' }).onfinish = () => x.remove(); }); /* (INT_SAY: the player's bubble gives way to Fern's) */
  const show = fast => { if (I.shown || root._int !== I) return; I.shown = true; sc.insertAdjacentHTML('beforeend', goBtn('Continue ›', 'after')); const b = sc.lastElementChild; if (rm || !b.animate) return; b.style.pointerEvents = 'none'; const a = b.animate([{ opacity: 0, transform: 'translateY(26px) scale(.9) rotate(-2deg)' }, { opacity: 1, transform: 'translateY(-5px) scale(1.02) rotate(0deg)', offset: .62 }, { opacity: 1, transform: 'rotate(-.6deg)' }], { duration: fast ? 300 : INT_TYPE ? INT_TYPE.ms : 440, easing: 'cubic-bezier(.25,.9,.4,1)', fill: 'backwards' }); I.anims.push(a); const ok = () => { b.style.pointerEvents = ''; }; a.onfinish = ok; a.oncancel = ok; }; /* (Continue › pops in as the answers do; tappable once landed) */
  I.tap = () => { if (root._int !== I) return; if (typeDone()) return; if (!I.shown) { cancelAnimationFrame(typeRAF); p.textContent = t; set('listen'); show(true); return; } I.anims.forEach(a => { try { a.finish(); } catch (e) {} }); };
  if (rm || !SEA_TYPE || !INT_TYPE) { p.textContent = t; set('always'); talkTO = setTimeout(() => set('listen'), 2600); show(false); return; }
  p.innerHTML = '<span></span><span style="opacity:0"></span>'; p.lastChild.textContent = t; if (INT_STAY) intFit(sc); /* (the line laid out unseen first, as the question) */
  intTO = setTimeout(() => { if (root._int !== I) return; set('always'); root._mouth = () => set('listen'); typeLine(p, t, tap => { set('listen'); show(!!tap); }); }, rm ? 0 : 260); }
let intTO = 0, intN = 0;''', done="const INT_ORD = ")

# INT_HOLD: the first question waits
edit(SE, "QQ = root._qs || (root._qs = pickQs(R, mine)), q = QQ[qi];", "QQ = root._qs || (root._qs = pickQs(R, mine)), q = QQ[qi]; root._intQi = qi; /* (v0.52 INT_HOLD: which question) */")
edit(SE, "const I = root._int = { started: false, shown: false, cutting: false, anims: [], pops: [], band: null };",
 "const I = root._int = { started: false, shown: false, cutting: false, anims: [], pops: [], band: null }, hold = INT_HOLD && root._intQi === 0 ? INT_HOLD.ms : 0; I.holding = !!hold; /* (v0.52 INT_HOLD: Fern listens a moment before the first question) */")
edit(SE, "intTO = setTimeout(go, W - 80 + 2 * INT_CUT.gap + INT_CUT.pop); }", "intTO = setTimeout(go, W - 80 + 2 * INT_CUT.gap + INT_CUT.pop + hold); }")
edit(SE, "else if (!INT_TYPE) go(); else intTO = setTimeout(go, slid ? INT_TYPE.slide : INT_TYPE.delay); }", "else if (!INT_TYPE) go(); else intTO = setTimeout(go, (slid ? INT_TYPE.slide : INT_TYPE.delay) + hold); }")
edit(SE, "I.tap = () => { if (root._int !== I) return; if (I.cutting) {", "I.tap = () => { if (root._int !== I) return; if (I.cutting || (I.holding && !I.started)) { /* (v0.52 INT_HOLD: a tap in the wait starts the question) */")
# INT_SAY: the live face can talk (its idle mouth waits meanwhile; its timer stops with it)
edit(SE, "if (n >= L.nm) { const P = ['rest', 'rest', 'closed', 'grin', 'small']", "if (n >= L.nm && !L.talking) { const P = ['rest', 'rest', 'closed', 'grin', 'small']")
edit(SE, "function lfStop(L) { clearTimeout(L.to);", "function lfStop(L) { clearTimeout(L.to); clearTimeout(L.tt); L.talking = false;")
edit(SE, "/* v0.50 INT_CUT: the TPTV sting */", "/* v0.50 INT_CUT: the TPTV sting */\n#season .int-say{position:absolute;z-index:4;box-sizing:border-box;background:#fffaf0;border:3.5px solid #1d2a1a;border-radius:18px;padding:9px 14px 10px;box-shadow:3px 5px 0 #1d2a1a}#season .int-say .tail{position:absolute;left:24%;top:-17px}#season .int-say .n{font-size:12px;color:#1f6b3a}#season .int-say p{margin:2px 0 0;font-size:19px;line-height:1.2}@media (max-height:720px){#season .int-say p{font-size:17px}} /* v0.52 INT_SAY: the player's own bubble, over Fern's */", done="#season .int-say{")

# 1. the badge
edit(SE, "R[0].playoff && mine.tot === R[0].tot ? 'Lost in a Playoff' : mine.lbl}`;",
 "R[0].playoff && mine.tot === R[0].tot ? 'Lost in a Playoff' : INT_ORD && !mine.lbl.startsWith('T') ? ord(mine.pos) : mine.lbl}`; /* (v0.52 INT_ORD: 11th, ties T4) */")
# 2. the Underwear on the desk
edit(SE, "const plate = `<span class=\"sea-dsp int-np\" style=\"left:${U(62 + 55 * INT_K)}\">",
 "const pdx = und && INT_UND ? INT_UND.dx : 0, plate = `<span class=\"sea-dsp int-np\" style=\"left:${U(62 + pdx + 55 * INT_K)}\">")
edit(SE, "const prop = won ? `<div class=\"int-prop int-pop\" style=\"left:${U(und ? 0 : 4)};bottom:${U(42)};width:${U(und ? 92 : 76)};height:${U(und ? 80 : 95)}\">${und ? intUnd() : intCup(e)}</div>` : '';",
 "const prop = won ? `<div class=\"int-prop int-pop\" style=\"left:${U(und ? 0 : 4)};bottom:${U(und && INT_UND ? 40 : 42)};width:${U(und ? (INT_UND ? INT_UND.w : 92) : 76)};height:${U(und ? (INT_UND ? INT_UND.h : 80) : 95)}\">${und ? (INT_UND ? intUnd2() : intUnd()) : intCup(e)}</div>` : ''; /* (v0.52 INT_UND: the Underwear bigger) */")
edit(SE, "`<div class=\"sea-win int-win\">${windowArt(e)}${intLive('sea-wlive')}</div>`}<div class=\"int-set int-lift\">${P.html.replace('class=\"int-pl int-pop\" style=\"', `class=\"int-pl int-pop\" style=\"left:${U(62)};`)}",
 "`<div class=\"sea-win int-win\">${windowArt(e)}${intLive('sea-wlive')}</div>`}<div class=\"int-set int-lift\">${P.html.replace('class=\"int-pl int-pop\" style=\"', `class=\"int-pl int-pop\" style=\"left:${U(62 + pdx)};`)}")
# 3. the last answer: Fern's closing line, then Continue ›
edit(SE, "answer(v) { const [qi, ai] = v.split(':').map(Number); S.rep[['h', 's', 'c'][ai]]++; save(); if (root._qs && qi + 1 < root._qs.length) showScr(scrInterview(qi + 1)); else { root._qs = null; after(); } },",
 "answer(v) { if (INT_SAY && root._int && root._int.saying) return; const [qi, ai] = v.split(':').map(Number); S.rep[['h', 's', 'c'][ai]]++; save(); const next = () => { if (root._qs && qi + 1 < root._qs.length) { if (INT_STAY && root._int) intNext(qi + 1); else showScr(scrInterview(qi + 1)); } else { root._qs = null; if (INT_BYE && root._int) intBye(ai); else after(); } }; if (INT_SAY && root._int) intSay(ai, next); else next(); }, /* (v0.52 INT_SAY: the player says it first, no second answer; INT_BYE: Fern signs off after the last) */")

# 4. the Georgian Bay Open trophy: a lighthouse (Neil 15 Dec, gbB), was a dish-like bowl; same vb 0 0 96 120
edit(SE, '"osler": {"vb": "0 0 96 120", "g": "<ellipse cx=\\"48\\" cy=\\"50\\" rx=\\"40\\" ry=\\"22\\" fill=\\"#1d2a1a\\"/><path d=\\"M8 50 q40 34 80 0\\" fill=\\"#fffaf0\\" stroke=\\"#1d2a1a\\" stroke-width=\\"4\\"/><path d=\\"M14 48 q34 -40 68 0 z\\" fill=\\"#fffaf0\\" stroke=\\"#1d2a1a\\" stroke-width=\\"4\\"/><path d=\\"M48 18 v34 M30 28 l8 22 M66 28 l-8 22 M22 42 h52\\" stroke=\\"#1d2a1a\\" stroke-width=\\"3\\"/><circle cx=\\"8\\" cy=\\"40\\" r=\\"6\\" fill=\\"#fffaf0\\" stroke=\\"#1d2a1a\\" stroke-width=\\"3\\"/><path d=\\"M40 70 h16 v16 h-16z\\" fill=\\"#1d2a1a\\"/><rect x=\\"20\\" y=\\"86\\" width=\\"56\\" height=\\"28\\" rx=\\"5\\" fill=\\"#fffaf0\\" stroke=\\"#1d2a1a\\" stroke-width=\\"4\\"/><rect x=\\"32\\" y=\\"94\\" width=\\"32\\" height=\\"10\\" rx=\\"2\\" fill=\\"#1d2a1a\\"/>"}',
 '"osler": {"vb": "0 0 96 120", "g": "<path d=\\"M24 86 q2 -10 12 -12 q6 -6 14 -2 q10 -4 16 4 q8 2 8 10z\\" fill=\\"#9aa39a\\" stroke=\\"#1d2a1a\\" stroke-width=\\"3.5\\" stroke-linejoin=\\"round\\"/><path d=\\"M38 76 l3 -50 h14 l3 50z\\" fill=\\"#fffaf0\\" stroke=\\"#1d2a1a\\" stroke-width=\\"4\\" stroke-linejoin=\\"round\\"/><path d=\\"M40.2 60 l0.9 -12 h13.8 l0.9 12z M38.9 76 l0.7 -8 h16.8 l0.7 8z\\" fill=\\"#d52b1e\\"/><path d=\\"M38 76 l3 -50 h14 l3 50z\\" fill=\\"none\\" stroke=\\"#1d2a1a\\" stroke-width=\\"4\\" stroke-linejoin=\\"round\\"/><path d=\\"M38 26 h20\\" stroke=\\"#1d2a1a\\" stroke-width=\\"4\\" stroke-linecap=\\"round\\"/><rect x=\\"41\\" y=\\"13\\" width=\\"14\\" height=\\"13\\" rx=\\"2\\" fill=\\"#ffd23f\\" stroke=\\"#1d2a1a\\" stroke-width=\\"3.5\\"/><path d=\\"M39 13 l9 -8 l9 8z\\" fill=\\"#d52b1e\\" stroke=\\"#1d2a1a\\" stroke-width=\\"3.5\\" stroke-linejoin=\\"round\\"/><path d=\\"M55 17 l22 -6 M55 22 l22 6\\" stroke=\\"#ffd23f\\" stroke-width=\\"3\\" stroke-linecap=\\"round\\" opacity=\\".9\\"/><path d=\\"M46 32 v12\\" stroke=\\"#fff\\" stroke-width=\\"2.5\\" stroke-linecap=\\"round\\" opacity=\\".8\\"/><rect x=\\"22\\" y=\\"88\\" width=\\"52\\" height=\\"27\\" rx=\\"5\\" fill=\\"#0b3152\\" stroke=\\"#1d2a1a\\" stroke-width=\\"4\\"/><rect x=\\"32\\" y=\\"97\\" width=\\"32\\" height=\\"10\\" rx=\\"2\\" fill=\\"#ffd23f\\" stroke=\\"#1d2a1a\\" stroke-width=\\"2\\"/>"}')

f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.52'", s, count=1)
if s2 != s: f.write_text(s2)
