# v0.57 (Neil 15 Dec), tour polish, season.js:
#  SEA_TAB_BOX: on a tablet held upright (wider than any phone, at least 600 px tall, not already in DESK_BOX's desktop
#   letterbox) the tour's screens (hub, booth, boards, interview, payday, money list, finale, trophy room) and its
#   leaderboard sheet keep a phone-like column (430-560 px, 46% of the height), centred on the game's own dark backdrop,
#   as DESK_BOX does on desktop and on a tablet on its side. The game's round card is already a phone-sized card (272 px x
#   --ui) and is left as it is. CSS only: without the rule, full width as v0.52.
#  BOOTH_BEAT: in the booth, when the other speaker's line is next, a beat first (ms): the bubble turns to the new
#   speaker, empty, nobody's mouth moving; then the line types. A tap in the beat starts the line at once; the taps that
#   finish a line or move on work as before. null = as v0.52.
#  BOOTH_HOLD: once the booth is up, Chip and Fern sit idle for ms before Chip's first line (as the interview's
#   INT_HOLD); a tap starts it at once. null = as v0.52.
#  INT_MIC: Fern's mic moves: at her side through the hold, up at her own mouth while she types (questions, closing
#   line), across to the player's chin while they answer; a 0.3 s swing of her arm and mic with a little overshoot.
#   Reduced motion: the end positions only. null = held out to the player throughout, as v0.52.
#  INT_TAIL: the bubbles' tails reach their speaker: Fern's from her bubble up over the desk to her collar, the
#   player's answer bubble's to the player (drawn to where they are on screen). null = the short tails, as v0.52.
#  SEA_OPEN_GUARD: the test link (#tptv-*) and #season-n31l's auto-open wait while the crest transition runs, and give up
#   if Play was pressed or a round has begun: never the tour over a round. null = as v0.52.
# Idempotent.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
SE = 'src/js/season.js'
def edit(p, a, b, done=None):
    f = R / p; s = f.read_text()
    if (done or b) in s: return
    assert s.count(a) == 1, (p, a[:80], s.count(a)); f.write_text(s.replace(a, b, 1))

# BOOTH_BEAT
edit(SE, "function speak(lines, i) { /* the booth: one line at a time, the speaker's mouth moving while it reads */",
r'''const BOOTH_BEAT = { ms: 600 }; /* v0.57 BOOTH_BEAT (Neil 15 Dec: "when chip and fern are talking to eachother, there should be a small pause between when one talks and then the next"): a beat of ms before the other speaker's line, the bubble theirs but empty, no mouth moving. null = as v0.52 */
const BOOTH_HOLD = { ms: 1300 }; /* v0.57 BOOTH_HOLD (Neil 15 Dec: "when chip and fern are up, have a delay before chip starts talking"): ms the two sit, idle, once the booth is up (after the TPTV intro) before Chip's first line; a tap starts it at once. null = as v0.52 */
let beatTO = 0; const beatOf = (L, i) => !L[i] ? 0 : i === 0 ? (BOOTH_HOLD ? BOOTH_HOLD.ms : 0) : BOOTH_BEAT && L[i - 1] && L[i].s !== L[i - 1].s ? BOOTH_BEAT.ms : 0; /* (the first line: the hold; the other speaker next: the beat) */
function speak(lines, i) { clearTimeout(beatTO); root._beatGo = null; const d = beatOf(lines, i); if (!d) return speak0(lines, i); /* BOOTH_BEAT: the other speaker next: the beat first */
  const sc = root.querySelector(':scope > .sea-scr:last-of-type') || root, l = lines[i], p = sc.querySelector('.sea-bub p'), b = sc.querySelector('.sea-bub'), tag = sc.querySelector('.sea-who2'); if (!l || !p) return;
  cancelAnimationFrame(typeRAF); root._typing = null; clearTimeout(talkTO); ['chip', 'fern'].forEach(w => { const el = sc.querySelector('.rig-' + w); if (el) el.setAttribute('class', `tpr tp-live tp-listen rig-${w}`); });
  p.textContent = ''; if (tag) { tag.textContent = l.s === 'chip' ? 'Chip Doyle' : 'Fern Birdwell'; tag.style.background = l.s === 'chip' ? '#2a4a7a' : '#c45a2a'; } if (b) b.classList.toggle('fern', l.s === 'fern');
  const go = () => { clearTimeout(beatTO); if (root._beatGo !== go) return; root._beatGo = null; if (root._lines === lines) speak0(lines, i); }; root._beatGo = go; beatTO = setTimeout(go, d); }
function speak0(lines, i) { /* the booth: one line at a time, the speaker's mouth moving while it reads */''')
edit(SE, "else teeIn(); }, ms || lineMs(l)); }", "else teeIn(); }, ms || lineMs(l) + beatOf(L, i)); } /* (v0.57 BOOTH_BEAT: and the beat before it) */")
edit(SE, "line() { const L = root._lines || []; if (typeDone())", "line() { const L = root._lines || []; if (root._beatGo) { root._beatGo(); autoLine(); return; } /* (v0.57 BOOTH_BEAT: a tap in the beat starts the line) */ if (typeDone())")
edit(SE, "clearTimeout(intTO); cancelAnimationFrame(typeRAF); root._typing = null; root._int = null; /* (v0.50", "clearTimeout(intTO); clearTimeout(beatTO); root._beatGo = null; cancelAnimationFrame(typeRAF); root._typing = null; root._int = null; /* (v0.50")
edit(SE, "if (!root) return; root._teeOff = false; clearTimeout(talkTO); clearTimeout(intTO);", "if (!root) return; root._teeOff = false; clearTimeout(talkTO); clearTimeout(intTO); clearTimeout(beatTO); root._beatGo = null;")

# SEA_TAB_BOX (CSS only)
edit(SE, "@media (prefers-reduced-motion:reduce){#season .sea-lf svg.avHeadL{animation:none}}",
"@media (prefers-reduced-motion:reduce){#season .sea-lf svg.avHeadL{animation:none}}\n"
"@media (min-width:600px) and (min-height:600px){html:not(.dbox) #season,html:not(.dbox) #seaSheet{--seaTW:min(100vw,max(430px,min(560px,46vh)));left:calc(50% - var(--seaTW) / 2);right:auto;width:var(--seaTW)}html:not(.dbox) #season{box-shadow:0 0 0 3px #1d2a1a,0 0 60px rgba(0,0,0,.45)}html:not(.dbox) #season::before{content:'';position:fixed;inset:0;z-index:-1;background:var(--night,#1d2a1a);background-image:radial-gradient(circle at 20% 20%,rgba(255,255,255,.05) 0 2px,transparent 3px),radial-gradient(circle at 70% 60%,rgba(255,255,255,.04) 0 2px,transparent 3px);background-size:38px 38px,53px 53px}} /* v0.57 SEA_TAB_BOX (Neil 15 Dec: \"the scorecard and interview screens need the tablet max width css we normally use on desktop\"): a tablet held upright (DESK_BOX letterboxes desktop and a tablet on its side) gets the tour in a phone-like column on the game's backdrop, which also takes the taps beside it. No rule = full width, as v0.52 */",
done="v0.57 SEA_TAB_BOX")

# INT_MIC: Fern's mic, her side / her mouth / the player
edit(SE, "function intFern() {", r"""const INT_MIC = { ms: 300 }; /* v0.57 INT_MIC (Neil 15 Dec: "when fern is talking can the mic be at her mouth and then she moves it to you for when you talk"): her arm and mic swing (ms, a little overshoot) between rest (her side, the hold), self (at her mouth, while she types) and player (to the player's chin, while they answer). null = held out to the player throughout, as v0.52 */
const FERN_POSE = { player: { ex: -80, ey: 106, hx: -98, hy: 70, mx: -100, my: 62, r: -24 }, self: { ex: -70, ey: 110, hx: -51, hy: 80, mx: -53, my: 74, r: 55 }, rest: { ex: -72, ey: 110, hx: -62, hy: 102, mx: -63, my: 95, r: -8 } }; /* INT_MIC: elbow, hand (the arm's end), the mic's grip and tilt, in her rig's units (the shoulder stays at -46, 76) */
const fernArm = P => `M-46 76 L${P.ex.toFixed(1)} ${P.ey.toFixed(1)} L${P.hx.toFixed(1)} ${P.hy.toFixed(1)}`, fernCuff = P => `M${(P.hx + (P.ex - P.hx) * .24).toFixed(1)} ${(P.hy + (P.ey - P.hy) * .24).toFixed(1)} L${(P.hx + (P.ex - P.hx) * .02).toFixed(1)} ${(P.hy + (P.ey - P.hy) * .02).toFixed(1)}`;
function fernPose(f, name, anim) { const T = INT_MIC && f && FERN_POSE[name], M = T && f.querySelector('.fm'); if (!M) return; const A = f.querySelectorAll('.fa'), C = f.querySelectorAll('.fc'), O = f.querySelector('.mic'), P0 = f._pv || FERN_POSE[f.dataset.pose] || FERN_POSE.player; cancelAnimationFrame(f._raf); f.dataset.pose = name; /* INT_MIC: to a pose, swung (rAF, ms) or at once */
  const put = P => { f._pv = P; const a = fernArm(P), c = fernCuff(P); A.forEach(e => e.setAttribute('d', a)); C.forEach(e => e.setAttribute('d', c)); M.setAttribute('transform', `translate(${P.mx.toFixed(1)} ${P.my.toFixed(1)}) rotate(${P.r.toFixed(1)})`); if (O) O.style.transformOrigin = `${P.mx.toFixed(1)}px ${(P.my + 2).toFixed(1)}px`; };
  if (!anim || matchMedia('(prefers-reduced-motion: reduce)').matches) return put(T);
  const t0 = performance.now(), k = 1.5, ease = x => 1 + (k + 1) * Math.pow(x - 1, 3) + k * Math.pow(x - 1, 2), step = n => { if (!f.isConnected) return; const x = Math.min(1, (n - t0) / INT_MIC.ms), e = ease(x), P = {}; for (const q in T) P[q] = P0[q] + (T[q] - P0[q]) * e; put(P); if (x < 1) f._raf = requestAnimationFrame(step); }; f._raf = requestAnimationFrame(step); }
function intFern(pose) {""")
edit(SE, "a = 'M-46 76 L-80 106 L-98 70', c = 'M-94.5 78.5 L-98.8 69.5';", "pn = INT_MIC && FERN_POSE[pose] ? pose : 'player', P0 = FERN_POSE[pn], a = fernArm(P0), c = fernCuff(P0); /* (v0.57 INT_MIC: the pose it starts in) */")
edit(SE, '<path d="${a}" fill="none" stroke="${I}" stroke-width="21"', '<path class="fa" d="${a}" fill="none" stroke="${I}" stroke-width="21"')
edit(SE, '<path d="${a}" fill="none" stroke="#ff9a6b" stroke-width="14.5"', '<path class="fa" d="${a}" fill="none" stroke="#ff9a6b" stroke-width="14.5"')
edit(SE, '<path d="${c}" stroke="${I}" stroke-width="19"', '<path class="fc" d="${c}" stroke="${I}" stroke-width="19"')
edit(SE, '<path d="${c}" stroke="#fffaf0" stroke-width="12.5"', '<path class="fc" d="${c}" stroke="#fffaf0" stroke-width="12.5"')
edit(SE, '<g class="mic" style="transform-origin:-100px 64px"><g transform="translate(-100 62) rotate(-24)">', '<g class="mic" style="transform-origin:${P0.mx}px ${P0.my + 2}px"><g class="fm" transform="translate(${P0.mx} ${P0.my}) rotate(${P0.r})">')
edit(SE, 'class="tpr tp-live tp-listen rig-fern" style="display:block;overflow:visible;width:100%;height:100%">', 'class="tpr tp-live tp-listen rig-fern" data-pose="${pn}" style="display:block;overflow:visible;width:100%;height:100%">')
edit(SE, '${intFern()}', "${intFern('rest')}")
# INT_TAIL: the tails to their speakers
edit(SE, "function intFreeze(sc) {", r"""const INT_TAIL = { base: 17, gap: 6, px: .64, plate: 40 }; /* v0.57 INT_TAIL (Neil 15 Dec: "the chat bubble triangle part doesnt seem connected to fern at all really"): a bubble's tail drawn from its top edge (base px each side) up to its speaker on screen, over the desk: Fern's collar, the player's chin (px of the way across their face, toward Fern); its tip gap px above the desk's edge when they're behind it; the player's name card plate units left of their middle so the tail clears it. null = the short tails, as v0.52 */
function intTail(sc, bub, who) { if (!INT_TAIL || !sc || !bub || !bub.isConnected) return; const tg = who === 'player' ? sc.querySelector('.int-pl .int-lf') : sc.querySelector('.int-fern svg'); if (!tg) return; /* INT_TAIL */
  const B = 3.5, br = bub.getBoundingClientRect(), r = tg.getBoundingClientRect(), dk = sc.querySelector('.int-desk'), dr = dk && dk.getBoundingClientRect(); if (!br.width || !r.width) return;
  const ax = who === 'player' ? r.left + r.width * INT_TAIL.px : r.left + r.width * 140 / 216; let ay = who === 'player' ? r.top + r.height * .9 : r.top + r.height * 140 / 200; /* (the player's chin and collar; Fern's collar, in her rig's units) */
  if (dr && dr.height) ay = Math.min(ay, dr.top - INT_TAIL.gap); ay = Math.min(ay, br.top - 14); const H = br.top - ay, bw = INT_TAIL.base, x0 = Math.max(bw + 22, Math.min(br.width - bw - 22, ax - br.left)), x1 = ax - br.left, yb = H + B / 2;
  let t = bub.querySelector(':scope > svg.int-tl'); if (!t) { t = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); t.setAttribute('class', 'int-tl'); t.setAttribute('aria-hidden', 'true'); bub.appendChild(t); } const o = bub.querySelector(':scope > svg.tail'); if (o) o.style.display = 'none';
  t.style.cssText = `position:absolute;left:${-B}px;top:${-(H + B)}px;width:${br.width}px;height:${H + B + 4}px;overflow:visible;pointer-events:none`;
  t.innerHTML = `<path d="M${(x0 - bw).toFixed(1)} ${yb.toFixed(1)} Q${((x0 + x1) / 2 - 4).toFixed(1)} ${(H * .5).toFixed(1)} ${x1.toFixed(1)} 0 Q${((x0 + x1) / 2 + 6).toFixed(1)} ${(H * .55).toFixed(1)} ${(x0 + bw).toFixed(1)} ${yb.toFixed(1)}" fill="#fffaf0" stroke="#1d2a1a" stroke-width="3.5" stroke-linejoin="round"/><path d="M${(x0 - bw + 2.5).toFixed(1)} ${(yb + .6).toFixed(1)} H${(x0 + bw - 2.5).toFixed(1)}" stroke="#fffaf0" stroke-width="5"/>`;
  if (!intTail.rz) { intTail.rz = true; addEventListener('resize', () => { const s = root && root.querySelector(':scope > .sea-scr.sea-int:last-of-type'); if (!s || root.hidden) return; intTail(s, s.querySelector('.sea-qb'), 'fern'); s.querySelectorAll('.int-say').forEach(d => intTail(s, d, 'player')); }); } } /* (and again when the window changes size) */
function intFreeze(sc) {""")
# hook the mic and the tails in
edit(SE, "const go = () => { if (root._int !== I || I.started) return; I.started = true; I.cutting = false; clearTimeout(intTO); if (!p) return show(false);",
 "const go = () => { if (root._int !== I || I.started) return; I.started = true; I.cutting = false; clearTimeout(intTO); fernPose(f, 'self', true); intTail(sc, sc.querySelector('.sea-qb'), 'fern'); /* (v0.57 INT_MIC / INT_TAIL) */ if (!p) return show(false);")
edit(SE, "I.holding = !!hold;", "I.holding = !!hold; if (!cut) intTail(sc, sc.querySelector('.sea-qb'), 'fern'); /* (v0.57 INT_TAIL; after a cut, once the set has popped in) */")
edit(SE, "const f = sc.querySelector('.rig-fern'); if (f) f.setAttribute('class', f.getAttribute('class').replace(/tp-(always|listen)/, 'tp-listen'));",
 "const f = sc.querySelector('.rig-fern'); if (f) f.setAttribute('class', f.getAttribute('class').replace(/tp-(always|listen)/, 'tp-listen')); fernPose(f, 'player', true); /* (v0.57 INT_MIC: the mic to the player) */")
edit(SE, "qb.parentNode.appendChild(d);", "qb.parentNode.appendChild(d); intTail(sc, d, 'player'); /* (v0.57 INT_TAIL) */")
edit(SE, "intTO = setTimeout(() => { if (root._int !== I) return; set('always');", "intTO = setTimeout(() => { if (root._int !== I) return; set('always'); fernPose(f, 'self', true);")
edit(SE, "if (rm || !SEA_TYPE || !INT_TYPE) { p.textContent = t; set('always'); talkTO", "if (rm || !SEA_TYPE || !INT_TYPE) { p.textContent = t; set('always'); fernPose(f, 'self', false); talkTO")
edit(SE, "if (INT_STAY) intFit(sc); /* (the line laid out unseen first, as the question) */", "if (INT_STAY) intFit(sc); intTail(sc, sc.querySelector('.sea-qb'), 'fern'); /* (the line laid out unseen first, as the question) */")

edit(SE, "const pdx = und && INT_UND ? INT_UND.dx : 0, plate = `<span class=\"sea-dsp int-np\" style=\"left:${U(62 + pdx + 55 * INT_K)}\">",
 "const pdx = und && INT_UND ? INT_UND.dx : 0, plate = `<span class=\"sea-dsp int-np\" style=\"left:${U(62 + pdx + (INT_TAIL ? INT_TAIL.plate : 55) * INT_K)}\">") # (v0.57 INT_TAIL: the name card a little left, clear of the player's tail)
edit(SE, "W - 80 + 2 * INT_CUT.gap + INT_CUT.pop + hold); }", "W - 80 + 2 * INT_CUT.gap + INT_CUT.pop + hold); setTimeout(() => { if (root._int === I) intTail(sc, sc.querySelector('.sea-qb'), 'fern'); }, W - 80 + 2 * INT_CUT.gap + INT_CUT.pop + 20); }")

# SEA_OPEN_GUARD: the two openers
edit(SE, "try { const dk = INT_DEMO && sessionStorage.getItem('tp_int_demo');", r"""const SEA_OPEN_GUARD = true; /* v0.57 SEA_OPEN_GUARD (sound QA, 15 Dec: a Play tap as the intro fades started the crest transition, whose go() ran after the test link had opened the board: a hole went live under the tour): the link openers wait while the crest transition runs, and give up for good once Play has been pressed or a round has begun. false = as v0.52 */
const homeSettled = () => { const b = $('#boot'); if (!(BOOT.on && MENU.on && b && !b.hidden && b.classList.contains('home') && !document.getElementById('intro'))) return false; if (!SEA_OPEN_GUARD) return true; try { if (typeof PTX !== 'undefined' && PTX && PTX.busy) return false; } catch (e) {} return true; };
const openGone = () => !!SEA_OPEN_GUARD && (window.__playAt != null || (typeof BOOT !== 'undefined' && !BOOT.on)); /* SEA_OPEN_GUARD: Play pressed (startHole stamps __playAt) or a round under way */
try { const dk = INT_DEMO && sessionStorage.getItem('tp_int_demo');""")
edit(SE, "if (Date.now() - t0 > 90000) return clearInterval(iv); if (BOOT.on && MENU.on && b && !b.hidden && b.classList.contains('home') && !document.getElementById('intro')) { clearInterval(iv); intDemo(dk); }",
 "if (Date.now() - t0 > 90000 || openGone()) return clearInterval(iv); if (b && homeSettled()) { clearInterval(iv); intDemo(dk); } /* (v0.57 SEA_OPEN_GUARD) */")
edit(SE, "if (Date.now() - t0 > 90000) return clearInterval(iv); if (BOOT.on && MENU.on && b && !b.hidden && b.classList.contains('home') && !document.getElementById('intro')) { clearInterval(iv); resume(); }",
 "if (Date.now() - t0 > 90000 || openGone()) return clearInterval(iv); if (b && homeSettled()) { clearInterval(iv); resume(); } /* (v0.57 SEA_OPEN_GUARD) */")

f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.57'", s, count=1)
if s2 != s: f.write_text(s2)
