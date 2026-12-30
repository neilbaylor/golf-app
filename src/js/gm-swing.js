'use strict'; /* Tee Party: game code, part 'swing' (SPLIT_MORE: definitions only; game.<hash>.js runs them) */
function updateHUD() { if (!HUD_FAST2 || (CADDIE_FAST2 && HUD_HOLD)) return updateHUD0(); try { HUDW = 1; return updateHUD0(); } finally { HUDW = null; } } /* HUD_FAST2: HUDW holds the cards' widths only inside a refresh */
function updateHUD0() { if (CADDIE_FAST2 && HUD_HOLD) return; if (hudDefer('hud')) return; HUDQ.hud = false; HUDQ.n.real++; if (HUDQ.ui && !HUDQ.run) hudFlush('now'); /* SWIPE2: hidden on the home screen: later (a refresh that can't wait runs the waiting TV card first) */
  if (HUD_PAR) hudPar(); /* HUD_PAR hook */ if (HUDW === 1) { const d = $('#dist'), l = $('#lie'); HUDW = d && l ? { d, dw: d.clientWidth, l, lw: l.clientWidth } : null; } /* HUD_FAST2: both widths now, before this refresh writes anything (after the score box, which sits in the face) */
  if (G.view !== 'flight') { setDist(hudDist(), _bic); $('#distNum').classList.remove('live'); setDistLbl(G.mode === 'putt' ? 'Feet · Putter' : `Yards · ${club().name}`, HUD_LATER); const dm = $('#distMode'), mt = G.mode === 'full' || (G.mode === 'putt' && (!MODE_ON_DIAL || (PUTT_TAB_OFF && G.lie === 'green'))) ? '' : MODES[G.mode].name; /* PUTT_TAB_OFF: PUTT only shows when putting from off the green */ /* (MODE_ON_DIAL: the putter gets its PUTT tab too) */ dm.hidden = !mt; app.classList.toggle('hasMode', !!mt && !MODE_ON_DIAL); /* (MODE_ON_DIAL: the bubble never moves for it) */ if (dm.textContent !== mt) dm.textContent = mt; }
  setIH($('#lieIcon'), G.lie === 'sand' && WSAND() ? lieIcons.sand.replace(/#f5dc93/g, '#f8f7f2').replace(/#c9a24e/g, '#a3abb8') : lieIcons[G.lie] || lieIcons.rough); /* (AUG_SAND_BRIGHT: the white sand's icon) */ try { setDialLie(G.lie); } catch (e) {}
  setTx($('#lieName'), LIES[G.lie].name);
  const spl = SPLASH_PCT && G.mode === 'sand' && G.lie === 'sand' && LIES.sand.r, pct = spl ? 100 : Math.round((LIES[G.lie].f || 1) * 100), lo = spl ? Math.round((1 - LIES.sand.r / LIES.sand.f) * 100) : Math.round(((LIES[G.lie].f || 1) - (LIES[G.lie].r || 0)) * 100), lp = $('#liePct'); setTx(lp, lo < pct ? `${lo}–${LIE_RANGE_99 ? Math.min(pct, 99) : pct}%` : pct + '%'); /* LIE_RANGE_99 */ lp.classList.toggle('warn', pct < 100 || !!spl); /* SPLASH_PCT (Neil 11-22): with the bunker shot picked, its own range (it lands 74-100% of its number: the 'as short as' label), not a full swing's 52-70% */ if (!HUD_FAST || lp.hidden !== (G.lie === 'green')) lp.hidden = G.lie === 'green';
  const putt = G.mode === 'putt'; setTx($('#clubBadge'), putt ? 'P' : club().id); setTx($('#clubName'), putt ? 'Putter' : club().name); setTx($('#clubMode'), MODES[G.mode].name);
  app.classList.toggle('putting', putt); app.classList.toggle('onGreen', G.lie === 'green'); app.classList.toggle('shortgame', shortGame()); app.classList.toggle('nocurve', noCurve());
  setTx($('#holeTag'), `Hole ${labNo()} · Par ${HOLE.par} · Shot ${G.stroke}`);
  if (G.mode === 'putt') { const dh = (groundHeight(PIN.u, PIN.v) - groundHeight(G.ball.u, G.ball.v)) * 36, ad = Math.abs(dh); // inches to the hole (putts play off a perfect lie)
    setTx($('#lieSlope'), ad < 2 ? 'flat to the hole' : ad < 12 ? `${Math.round(ad)}" ${dh > 0 ? 'uphill' : 'downhill'} to hole` : `${(ad / 12).toFixed(1).replace(/\.0$/, '')} ft ${dh > 0 ? 'uphill' : 'downhill'} to hole`); }
  else { const ls = G.lie === 'tee' ? null : lieSlope(G.ball.u, G.ball.v, G.dir), parts = [];
    if (ls && Math.abs(ls.up) >= 1) parts.push(`${Math.round(Math.abs(ls.up))}° ${ls.up > 0 ? (LIE_ROW_B ? 'up' : 'uphill') : (LIE_ROW_B ? 'down' : 'downhill')}`);
    if (ls && Math.abs(ls.side) >= 1) { const above = G.lefty ? ls.side < 0 : ls.side > 0; parts.push(`${Math.round(Math.abs(ls.side))}° ${above ? 'above' : 'below'}${LIE_ROW_B ? '' : ' feet'}`); }
    if (ELEV_ALL && ELEV_LIE_ROW) { LIE_PARTS = parts; _elevShown = null; } else setTx($('#lieSlope'), parts.join(' · ')); } /* ELEV_LIE_ROW: updateElev2 writes the line (below, from updateShape) */
  fitLieSlope();
  setHand(false);
  setIH($('#windNum'), `${Math.round(G.wind.mph)}<small>mph</small>`);
  updateShape();
}
let _shapeCache = '';
/* PAR_FIT_PRE (perfaudit 11-30): PAR_AT_CARD calls hudPar() inside finishShot, right after the card's markup is written, and hudPar's fit of the "YARDS · CLUB" line reads
   widths (offsetWidth, getBoundingClientRect, scrollWidth): a forced layout of the whole page in the middle of the card's build (13 ms of the hole-out card at 4x CPU), then
   laid out again when the frame is drawn. There the score's text is still set at once, and the fit is made at the start of the next frame (before anything is written, where
   the layout is already clean): the same reads and writes on the same layout, one frame later (the card has just covered the screen). false = as v726 */
const PAR_FIT_PRE = false;
let _parFitQ = false; /* (off: measured, it only moves the forced layout to the next frame's start when finishShot runs from a timer) */
function hudPar(noFit) { /* HUD_PAR: the round's score to par for whoever's face is top left (multiplayer: that golfer's; single player: yours) */
  const el = document.getElementById('hudPar'); if (!el || !HUD_PAR) return; let t = null;
  try { t = MPX && MPX.parText ? MPX.parText() : null; if (t == null) { const P = PAR_AT_CARD && G.parPend, d = (ROUND.holes || []).reduce((a, h) => a + h.strokes - h.par, 0) + (P && P.n === HOLE_N && P.len === (ROUND.holes || []).length ? P.d : 0); /* PAR_AT_CARD */ t = d > 0 ? '+' + d : d < 0 ? '−' + -d : 'E'; } } catch (e) { return; }
  if (el._t !== t) { el._t = t; el.textContent = t; el.hidden = false; }
  if (noFit) { _parFitQ = true; return; } /* PAR_FIT_PRE: the fit at the next frame's start */
  const tag = el.parentNode.querySelector('.nametag'), nm = tag ? tag.textContent : ''; if (nm !== el._n && tag && tag.offsetWidth) { el._n = nm; el.style.setProperty('--tw', tag.offsetWidth + 'px'); }
  const lbl = document.getElementById('distLbl'), k = t + '|' + nm; if (lbl && el._k !== k && el.offsetWidth && lbl.offsetWidth) { el._k = k; /* the "YARDS · CLUB" line starts just past the box (a long name pushes the box under it): re-read only when the score or name changes */
    lbl.style.paddingLeft = ''; const over = Math.ceil(el.getBoundingClientRect().right + 4 - lbl.getBoundingClientRect().left); if (over > 0) lbl.style.paddingLeft = over + 'px';
    lbl.style.fontSize = ''; let fs = 17; while (fs > 12 && lbl.scrollWidth > lbl.parentNode.clientWidth + 1) { fs -= 1; lbl.style.fontSize = fs + 'px'; } } } /* the name's width only re-read when the name changes */
function hudParT(pp) { let t = MPX && MPX.parText ? MPX.parText() : null; if (t == null) { const P = pp, d = (ROUND.holes || []).reduce((a, h) => a + h.strokes - h.par, 0) + (P && P.n === HOLE_N && P.len === (ROUND.holes || []).length ? P.d : 0); t = d > 0 ? '+' + d : d < 0 ? '−' + -d : 'E'; } return t; } /* HOLED_SPLIT (v1.50): hudPar's score text for a given PAR_AT_CARD pending hole (the same sum) */
function hudParKey(el, lbl) { const tag = el.parentNode.querySelector('.nametag'), A = RECT.app; return [tag ? tag.textContent : '', el._n, el._k, el.hidden, lbl.textContent, lbl.className, app.classList.contains('flying'), A ? A.width + 'x' + A.height : '', UIS.s || 1, document.documentElement.className].join('|'); } /* HOLED_SPLIT: what hudPar's fit depends on (no layout read) */
function hudParPre(t) { const el = document.getElementById('hudPar'), lbl = document.getElementById('distLbl'); if (!el || !HUD_PAR || !lbl || el.hidden) return null; const tag = el.parentNode.querySelector('.nametag'), nm = tag ? tag.textContent : ''; if (nm !== el._n) return null; const k = t + '|' + nm, key = hudParKey(el, lbl); if (el._k === k) return { t, k, key, fit: false };
  const t0 = el.textContent, p0 = lbl.style.paddingLeft, f0 = lbl.style.fontSize; let v = null; try { el.textContent = t; if (el.offsetWidth && lbl.offsetWidth) { lbl.style.paddingLeft = ''; const over = Math.ceil(el.getBoundingClientRect().right + 4 - lbl.getBoundingClientRect().left); if (over > 0) lbl.style.paddingLeft = over + 'px'; lbl.style.fontSize = ''; let fs = 17; while (fs > 12 && lbl.scrollWidth > lbl.parentNode.clientWidth + 1) { fs -= 1; lbl.style.fontSize = fs + 'px'; } v = { t, k, key, fit: true, pad: lbl.style.paddingLeft, fs: lbl.style.fontSize }; } } finally { el.textContent = t0; lbl.style.paddingLeft = p0; lbl.style.fontSize = f0; } return v; } /* HOLED_SPLIT: hudPar's fit for the coming score, in a hold frame: the new score put in, the same reads and steps as hudPar, then all put back before the frame is drawn (nothing shows) */
function hudParUse(v) { const el = document.getElementById('hudPar'), lbl = document.getElementById('distLbl'); if (!v || !el || !HUD_PAR || !lbl) return false; const t = hudParT(PAR_AT_CARD ? G.parPend : null); if (t !== v.t || hudParKey(el, lbl) !== v.key) return false; if (el._t !== t) { el._t = t; el.textContent = t; el.hidden = false; } if (v.fit) { el._k = v.k; lbl.style.paddingLeft = v.pad; lbl.style.fontSize = v.fs; } return true; } /* HOLED_SPLIT: hudPar's text and fit from hudParPre, written with no read (anything different: hudPar as before) */
function updateWindArrow() {
  const w = windRel(), a = Math.atan2(w.cross, w.along) * 57.3, k = a.toFixed(0);
  if (k !== G._wa) { $('#windArrow').setAttribute('transform', `rotate(${k} 15 15)`); G._wa = k; }
}
let _elevShown = null, LIE_PARTS = [], LS_ALTS = null; /* ELEV_LIE_ROW */
function elevRead() { if (!ELEV_PLAYER) return null; if (G.mode === 'putt') { const ih = (groundHeight(PIN.u, PIN.v) - groundHeight(G.ball.u, G.ball.v)) * 36, a = Math.abs(ih); return a < 2 ? null : { up: ih > 0, t: a < 11.5 ? Math.round(a) + '"' : (a / 12).toFixed(1).replace(/\.0$/, '') + ' ft', k: Math.round(ih) }; } const t = targetUV(), d = (groundHeight(t.u, t.v) - groundHeight(G.ball.u, G.ball.v)) * 3, th = G.mode === 'pitch' || G.mode === 'chip' || G.mode === 'flop' || G.mode === 'sand' ? 1 : 3; return Math.abs(d) < th ? null : { up: d > 0, t: Math.round(Math.abs(d)) + ' ft', k: Math.round(d) }; } /* ELEV_ALL: the rise or drop to the target for any shot (from 3 ft on full shots, 1 ft on short ones; putts: to the hole, from 2 inches) */
const FIT_LIE_FAST = true; /* v995: fitLieRow with fewer layout reads, same pick (see fitLieFast). false = as v994 */
function fitLieFast(el, A, max) { const key = A.join('\u0001') + '|' + max; if (el._fk === key && el._fh === el.innerHTML) return; /* (the same wordings in the same width: already fitted) */
  const fits = f => { el.style.fontSize = f ? f + 'px' : ''; return el.scrollWidth <= max; }; let pick = null;
  for (let i = 0; i < A.length && !pick; i++) { el.innerHTML = A[i]; if (fits(0)) { pick = [i, 0]; break; } const w = el.scrollWidth, cs = parseFloat(getComputedStyle(el).fontSize) || 11;
    let f = Math.min(10.5, Math.max(8.5, Math.floor(cs * max / w * 2) / 2)); /* (where the width points: the grid's .5 steps, 10.5 to 8.5) */
    if (fits(f)) { while (f < 10.5 && fits(f + .5)) f += .5; pick = [i, f]; } else { while (f > 8.5) { f -= .5; if (fits(f)) { pick = [i, f]; break; } } if (!pick && i === A.length - 1) pick = [i, 8.5]; } } /* (largest grid size that fits: up from a fit, down from a miss; the last wording at 8.5 if nothing fits, as before) */
  if (!pick) pick = [A.length - 1, 8.5]; if (el.innerHTML !== A[pick[0]]) el.innerHTML = A[pick[0]]; el.style.fontSize = pick[1] ? pick[1] + 'px' : ''; el._fk = key; el._fh = el.innerHTML; }
const FITQ = { on: false, row: false, fly() { try { return FLY.on; } catch (e) { return false; } } }; /* LAY_LEAN: fits put off to the next frame's start (under a fly-over); (fly: this runs before there is a FLY, too) */
function fitLieRow(now) { if (LAY_LEAN && !now && FITQ.fly()) { FITQ.on = FITQ.row = true; return; } FITQ.row = false; const el = $('#lieSlope'), A = LS_ALTS || []; if (!A.length) return; const max = (HUDW && HUDW.l === $('#lie') ? HUDW.lw : $('#lie').clientWidth) - 12; if (!(max > 0)) { el.innerHTML = A[0]; _elevShown = null; return; } if (FIT_LIE_FAST) return fitLieFast(el, A, max); for (let i = 0; i < A.length; i++) { el.innerHTML = A[i]; el.style.fontSize = ''; let f = 11; while (el.scrollWidth > max && f > 8.5) { f -= .5; el.style.fontSize = f + 'px'; } if (el.scrollWidth <= max) break; } } /* ELEV_LIE_ROW: the first wording that fits the card, at 11 px down to 8.5 */
function updateElev2() { const r = elevRead(), P = ELEV_LIE_ROW && G.mode !== 'putt' ? LIE_PARTS : null, kk = (r ? r.k + r.t : '') + '|' + (P ? P.join(',') : 'p') + '|' + G.mode; if (kk === _elevShown) return; _elevShown = kk;
  const tri = up => `<svg viewBox="0 0 13 11" aria-hidden="true"><path d="${up ? 'M6.5 1.2 L11.8 9.8 H1.2Z' : 'M1.2 1.2 H11.8 L6.5 9.8Z'}" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>`, lbl = r ? `Target ${r.t.replace('"', ' inches').replace('ft', 'feet')} ${r.up ? 'above' : 'below'} the ball` : '';
  const b = $('#aimElev'); if (b) { const on = !!r && ELEV_HUD.includes('b'); b.innerHTML = on ? tri(r.up) + r.t : ''; b.setAttribute('aria-label', on ? lbl : ''); }
  for (const id of ['elevA', 'lieElev', 'elevD', 'elevE']) { const e = $('#' + id); if (e && e.innerHTML) e.innerHTML = ''; }
  if (P && LIE_ROW_B) { const e = r ? `<b class="lse">${tri(r.up)}${r.t}</b>` : '', bar = '<i class="lsb" aria-hidden="true"></i>'; LS_ALTS = P.length ? (e ? [P.join(' · ') + bar + e, P[0] + bar + e, e] : [P.join(' · '), P[0]]) : [e ? e + ' to target' : 'Flat', e || 'Flat']; $('#lieSlope').setAttribute('aria-label', P.length || lbl ? P.join(', ') + (lbl ? (P.length ? '. ' : '') + lbl : '') : 'Flat lie, level with the target'); fitLieRow(); } /* (Neil 22:29: no slope and no rise or drop: just 'Flat') */
  else if (P) { const e = r ? tri(r.up) + r.t : '', sh = P.map(x => x.replace(' uphill', ' up').replace(' downhill', ' down').replace(' above feet', ' above').replace(' below feet', ' below')); LS_ALTS = P.length ? (e ? [P.join(' · ') + ' · ' + e, sh.join(' · ') + ' · ' + e, sh[0] + ' · ' + e, e] : [P.join(' · '), sh.join(' · '), sh[0]]) : [e ? e + ' to target' : 'Level with target', e || 'Level']; $('#lieSlope').setAttribute('aria-label', P.join(', ') + (lbl ? (P.length ? '. ' : '') + lbl : '')); fitLieRow(); } }
function updateElev() { if (ELEV_ALL) return updateElev2(); /* ELEV_PLAYER: how far the aim point sits above or below the ball, in feet of the real ground (no plays-like number: like wind, the player does the sum). Only for the shots the player must allow for it on, from 3 ft; the DOM is touched only when the reading changes */
  let k = '';
  if (elevPlan()) { const t = targetUV(), d = (groundHeight(t.u, t.v) - groundHeight(G.ball.u, G.ball.v)) * 3; if (Math.abs(d) >= 3) k = String(Math.round(d)); }
  const dn = $('#distNum'), kk = k + (ELEV_HUD.includes('d') && k ? '|' + dn.textContent : ''); if (kk === _elevShown) return; _elevShown = kk;
  const up = +k > 0, n = Math.abs(+k), tri = `<svg viewBox="0 0 13 11" aria-hidden="true"><path d="${up ? 'M6.5 1.2 L11.8 9.8 H1.2Z' : 'M1.2 1.2 H11.8 L6.5 9.8Z'}" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
  const lbl = k ? `Target ${n} feet ${up ? 'above' : 'below'} the ball` : '';
  for (const [m, id, html] of [['a', 'elevA', `·&nbsp;${tri}${n} ft`], ['b', 'aimElev', `${tri}${n} ft`], ['c', 'lieElev', `Target&nbsp;${tri}${n} ft`], ['d', 'elevD', `${tri}${n}`], ['e', 'elevE', `<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="13" fill="${up ? '#c9ecb4' : '#ffd6b3'}" stroke="#1d2a1a" stroke-width="2.5"/><path d="${up ? 'M15 7.6 L22.4 20.4 H7.6Z' : 'M7.6 9.6 H22.4 L15 22.4Z'}" fill="#1d2a1a" stroke="#1d2a1a" stroke-width="1.6" stroke-linejoin="round"/></svg><span class="en">${n}<small>ft</small></span>`]]) { /* ELEV_CARD 'e': its own card under the wind card, like the wind: the rise (green) or drop (orange) to the aim point */
    const el = $('#' + id); if (!el) continue; const on = k && ELEV_HUD.includes(m); el.innerHTML = on ? html : ''; el.setAttribute('aria-label', on ? lbl : ''); }
  if (ELEV_HUD.includes('a')) setDistLbl(null);
  if (ELEV_HUD.includes('c')) fitLieSlope();
  if (ELEV_HUD.includes('d') && k) { const r = document.createRange(); r.selectNodeContents(dn); const a = r.getBoundingClientRect(), b = $('#dist').getBoundingClientRect(); const eD = $('#elevD'); let dw = (a.right - b.left) / UIS.s + 2; eD.style.setProperty('--dw', dw.toFixed(1) + 'px'); if (ELEV_D_FIT) { const tr = $('#tr').getBoundingClientRect(), e = eD.getBoundingClientRect(), over = e.right + 4 * UIS.s - tr.left; if (over > 0) { dw -= over / UIS.s; eD.style.setProperty('--dw', dw.toFixed(1) + 'px'); } } } /* ELEV_D_FIT (v815): a wide number pushed the badge under the hole card: it slides back over the number's corner instead */ }
function updateShape() {
  updateWindArrow();
  if (G.view !== 'flight') setDist(hudDist(), _bic);
  updateElev(); /* after setDist: option d sits on the number's corner */
  const t = targetUV(), tp = Math.hypot(PIN.u - t.u, PIN.v - t.v), total = shapeName(), strike = shapeName(-G.spinX * .8, G.height);
  const aimOnly = shapeName(G.curve, 0), key = [Math.round(G.D), total, strike, aimOnly, tp < 3, G.lefty].join('|');
  if (key === _shapeCache) return; _shapeCache = key;
  const pt = G.mode === 'putt'; $('#aimD').textContent = Math.round(pt ? G.D * 3 : G.D); $('#aimU').textContent = pt ? 'FT' : 'YDS'; $('#aimShape').textContent = pt || noCurve() ? '' : total; { const L = LIES[G.lie] || {}, f = L.f || 1, pc = Math.round(f * 100), lo = Math.round((f - (L.r || 0)) * 100), al = $('#aimLie'), on = !pt && G.lie !== 'green' && pc < 100, tx = on ? (lo < pc ? `${(L.name || '').toUpperCase()} · AS SHORT AS ${Math.max(1, Math.round(G.D * lo / pc))}` : `${(L.name || '').toUpperCase()} ${pc}%`) : ''; /* the yardage already allows for the lie's own cut: what's left to worry about is how short a bad one comes up (Neil, option 1) */ if (al.textContent !== tx || al.hidden === on) { al.textContent = tx; al.hidden = !on; al._w = on ? al.offsetWidth : 0; } } /* the tag's width, measured only when it changes */ /* lie under 100%: the yardage already allows for it */ /* shots that can't curve are always straight: no need to say so */
  const mix = aimOnly !== 'Straight' && strike !== 'Straight' ? `aim ${aimOnly.toLowerCase()} + strike ${strike.toLowerCase()} · ` : '';
  void mix;
  $('#strikeCap').textContent = strike === 'Straight' ? 'STRIKE' : strike.toUpperCase();
  $('#shapeName').textContent = strike;
  $('#strikeTotal').textContent = aimOnly === 'Straight' ? '' : `with aim curve: ${total}`;
}
function windRel() { const wx = Math.cos(G.wind.ang), wv = Math.sin(G.wind.ang), r = right(G.dir); return { along: (wx * G.dir.u + wv * G.dir.v) * G.wind.mph, cross: (wx * r.u + wv * r.v) * G.wind.mph }; }
/* ---- strike ball ---- */
__SP.dimples = () => ((() => { const R = rng(4), out = []; while (out.length < 15) { const a = R() * 6.28, d = Math.sqrt(R()) * 34; out.push([50 + Math.cos(a) * d, 50 + Math.sin(a) * d, R() * 6.28]); } return out; })());
// dimples on a sphere seen front-on: a golden-spiral pattern projected to 2D, foreshortened and darker toward the rim
__SP.DIMPLES = () => ((() => { const out = [], N = 120, ga = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < N; i++) { const z = 1 - (i + .5) / N, r = Math.sqrt(1 - z * z), a = i * ga; if (z < .08) continue; out.push([Math.cos(a) * r, Math.sin(a) * r, z]); } return out; })());
const STRIKE_TRACK = 'data:image/webp;base64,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'; /* STRIKE_TRACK (Neil 3 Dec 16:21-16:28, "make it look like the ball in game play", option D): the strike ball is the game ball - its own texture (BALL_SKIN 'triple': faint dimples, the ink track with a pink stripe each side) on a sphere turned so the track runs on a tilt, in the game's two-tone toon light. Pre-rendered at 448 px (both the 78 px button and the strike sheet's big ball), no Temuist wordmark. null = the Temuist ball as v793 */
const STRIKE_DOT = '#ffd23f'; /* STRIKE_DOT (Neil 3 Dec 16:50, "yellow for strike marker"): the strike point marker and its line from the centre in the flag yellow (pink was lost against the ball's pink track). null = pink */
function ballStatic(big) {
  const k = big ? 2 : 1, cx = 50 * k, R0 = 44 * k, id = big ? 'B' : 'S';
  const dim = STRIKE_TRACK ? '' : DIMPLES.map(([x, y, z]) => { const rr = (2.5 + 1.1 * z) * k * (big ? 1 : 1.05), sq = .45 + .55 * z, ang = Math.atan2(y, x) * 57.3;
    return `<ellipse cx="${(cx + x * R0 * .93).toFixed(1)}" cy="${(cx + y * R0 * .93).toFixed(1)}" rx="${(rr * sq).toFixed(2)}" ry="${rr.toFixed(2)}" transform="rotate(${ang.toFixed(0)} ${(cx + x * R0 * .93).toFixed(1)} ${(cx + y * R0 * .93).toFixed(1)})" fill="url(#dimp${id})" opacity="${(.35 + .5 * z).toFixed(2)}"/>`; }).join('');
  const drawLbl = G.lefty ? ['DRAW', 'FADE'] : ['FADE', 'DRAW'];
  const labels = big ? `<g font-family="Luckiest Guy, sans-serif" font-size="13" fill="${INK}" text-anchor="middle" letter-spacing=".5"><text x="100" y="-8">LOW</text><text x="100" y="218">HIGH</text><text x="-9" y="104" transform="rotate(-90 -9 100)">${drawLbl[0]}</text><text x="209" y="104" transform="rotate(90 209 100)">${drawLbl[1]}</text></g>` : '';
  return `<defs>
      <radialGradient id="shade${id}" cx=".36" cy=".32" r=".78"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f1efe9"/><stop offset=".85" stop-color="#d5d2c8"/><stop offset="1" stop-color="#b9b5a8"/></radialGradient>
      <radialGradient id="dimp${id}" cx=".62" cy=".62" r=".7"><stop offset="0" stop-color="#ffffff" stop-opacity=".0"/><stop offset=".55" stop-color="#b8b3a4" stop-opacity=".55"/><stop offset="1" stop-color="#8d887a" stop-opacity=".85"/></radialGradient>
      <radialGradient id="spec${id}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    </defs>${labels}${big ? '' : `<circle cx="${cx + 3}" cy="${cx + 4}" r="${R0 + 1.75}" fill="${INK}"/>`}
    ${STRIKE_TRACK ? `<image href="${STRIKE_TRACK}" x="${cx - R0}" y="${cx - R0}" width="${2 * R0}" height="${2 * R0}"/>` : `<circle cx="${cx}" cy="${cx}" r="${R0}" fill="url(#shade${id})"/>${dim}
    <ellipse cx="${cx - 14 * k}" cy="${cx - 16 * k}" rx="${13 * k}" ry="${9 * k}" fill="url(#spec${id})" transform="rotate(-35 ${cx - 14 * k} ${cx - 16 * k})"/>
    <g transform="rotate(-3 ${cx} ${cx})" text-anchor="middle" font-weight="700"><text x="${cx}" y="${cx - 10.5 * k}" font-family="Caveat, Patrick Hand, cursive" font-size="${19 * k}" fill="${INK}" opacity=".95">Temuist</text>
      <text transform="translate(${cx} ${cx + 6.2 * k}) scale(1 1.6)" x="0" y="0" font-family="Caveat, Patrick Hand, cursive" font-size="${12.5 * k}" fill="#d8352a">1</text></g>`}
    <circle cx="${cx}" cy="${cx}" r="${R0}" fill="none" stroke="${INK}" stroke-width="${3.2 * (big ? 1.4 : 1)}"/>
    <path d="M${cx} ${cx - 40 * k} V${cx + 40 * k} M${cx - 40 * k} ${cx} H${cx + 40 * k}" stroke="${INK}" stroke-width="${1.1 * k}" stroke-dasharray="${2 * k} ${4 * k}" opacity=".35"/>
    <line class="dl" x1="${cx}" y1="${cx}" x2="${cx}" y2="${cx}" stroke="${STRIKE_DOT || PINK}" stroke-width="${2.2 * k}" stroke-linecap="round" opacity="0"/>
    <g class="dg"><circle r="${8.5 * k}" fill="${STRIKE_DOT || PINK}" stroke="${INK}" stroke-width="${2.8 * (big ? 1.2 : 1)}"/><circle cx="${-2.6 * k}" cy="${-2.6 * k}" r="${2.3 * k}" fill="#fff" opacity=".85"/></g>`;
}
const strikeViews = [];
function buildStrikeViews() {
  strikeViews.length = 0;
  [['#strikeSvg', false], ['#bigBall', true]].forEach(([sel, big]) => { const el = $(sel); el.innerHTML = ballStatic(big); strikeViews.push({ big, line: el.querySelector('.dl'), dot: el.querySelector('.dg') }); });
  G._dotDrawn = null;
}
function drawStrikeDot(dt) {
  const k1 = 1 - Math.exp(-dt * 28);
  G.dotX += (G.spinX - G.dotX) * k1; G.dotY += (G.height - G.dotY) * k1;
  const key = G.dotX.toFixed(3) + ',' + G.dotY.toFixed(3); if (key === G._dotDrawn) return; G._dotDrawn = key;
  for (const v of strikeViews) {
    const k = v.big ? 2 : 1, cx = 50 * k, rr = 38 * k * .72, x = cx + G.dotX * rr, y = cx + G.dotY * rr;
    v.line.setAttribute('x2', x.toFixed(2)); v.line.setAttribute('y2', y.toFixed(2));
    v.dot.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
  }
}
let strikeRect = null;
function strikeFromPoint(el, e) {
  const r = strikeRect || el.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1;
  const kk = el.id === 'bigBall' ? .45 : .55; x /= kk; y /= kk; // dot travel radius as a share of the box
  const L = Math.hypot(x, y); if (L > 1) { x /= L; y /= L; }
  G.spinX = Math.abs(x) < .05 ? 0 : x; G.height = Math.abs(y) < .05 ? 0 : y; updateShape(); tracerDirty = true; AV.glance(-.9, .9, .9);
}
__SP.$5bc59af1 = () => { (() => {
  const el = $('#strike'); let st = null;
  el.addEventListener('pointerdown', e => { if (G.view === 'flight' || !$('#result').hidden) return; st = { x: e.clientX, y: e.clientY, drag: false }; strikeRect = $('#strikeSvg').getBoundingClientRect(); el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => { if (!st) return; if (!st.drag && Math.hypot(e.clientX - st.x, e.clientY - st.y) > 6) st.drag = true; if (st.drag) strikeFromPoint(el, e); });
  el.addEventListener('pointerup', () => { if (st && !st.drag) openSheet('strike'); st = null; strikeRect = null; });
  el.addEventListener('pointercancel', () => { st = null; strikeRect = null; });
  const bb = $('#bigBall'); let bd = false;
  bb.addEventListener('pointerdown', e => { bd = true; strikeRect = bb.getBoundingClientRect(); bb.setPointerCapture(e.pointerId); strikeFromPoint(bb, e); });
  bb.addEventListener('pointermove', e => { if (bd) strikeFromPoint(bb, e); });
  bb.addEventListener('pointerup', () => { bd = false; strikeRect = null; });
  bb.addEventListener('pointercancel', () => { bd = false; strikeRect = null; });
  const pres = [['Stock', 0, 0], ['High', 0, .7], ['Low', 0, -.8], ['Draw', 'draw', 0], ['Fade', 'fade', 0]];
  $('#presets').innerHTML = pres.map((p, i) => `<button class="chip" data-i="${i}">${p[0]}</button>`).join('');
  $('#presets').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.done) { closeSheets(); return; }
    const p = pres[+b.dataset.i]; const drawSign = G.lefty ? -1 : 1;
    G.spinX = p[1] === 'draw' ? .55 * drawSign : p[1] === 'fade' ? -.55 * drawSign : 0; G.height = p[2]; updateShape(); tracerDirty = true; sfx('pop');
  });
})();
};
/* ---- sheets ---- */
const HUD_CARRY_SHORT = true; /* ROLLBACK: false -> the club sheet header reads "carry distance · <lie> <%>" again and may wrap (before v345). On: short words on one line (Neil, 14 Nov): "Carry · fringe 92–95%", "Putt" for putts ("Putt · fringe 92–95%" off the green; Neil, 14 Nov), "Total" for the sand explosion (SAND_TOTAL: its numbers are the whole run, untouched by the lie); it shrinks to fit, an ellipsis only as a last resort */
function clubNote() { const L = LIES[G.lie] || {}, lie = (L.name || '').toLowerCase();
  if (G.mode === 'putt') return G.lie === 'green' || (L.f || 1) >= 1 ? 'Putt' : `Putt · ${lie} ${$('#liePct').textContent}`;
  if (G.mode === 'sand' && (SAND_TOTAL || SAND_CARRY)) return (SAND_TOTAL ? 'Total' : 'Carry Distance') + (SPLASH_PCT && G.lie === 'sand' ? ` · ${lie} ${$('#liePct').textContent}` : ''); /* SAND_CARRY: the explosion's numbers are untouched by the lie's 52-70%; SPLASH_PCT: its own 74-100% shows */
  return (L.f || 1) < 1 ? `Carry Distance · ${lie} ${$('#liePct').textContent}` : 'Carry Distance'; } /* (v895: Carry -> Carry Distance) */
function fitClubNote() { const el = $('#clubLieNote'); el.style.fontSize = ''; let f = 19; while (f > 14 && el.scrollWidth > el.clientWidth + 1) { f -= .5; el.style.fontSize = f + 'px'; } }
__SP.$17d445af = () => { if (HUD_CARRY_SHORT) $('#clubSheet').classList.add('one');
};
function openSheet(which) {
  if (G.view === 'flight') return; sfx('pop');
  $('#scrim').hidden = false; if (HAS_CLASS) document.body.classList.add('scrimOn'); /* HAS_CLASS: body.scrimOn = #scrim shown */
  if (which === 'club') {
    const cad = pickClub(); const f = LIES[G.lie].f || 1;
    $('#clubLieNote').textContent = HUD_CARRY_SHORT ? clubNote() : f < 1 ? `carry distance · ${LIES[G.lie].name.toLowerCase()} ${$("#liePct").textContent}` : "carry distance";
    const putt = G.mode === 'putt', modes = G.lie === 'green' ? ['putt'] : modesHere();
    $('#modeRow').innerHTML = modes.map(m => `<button class="mc${m === G.mode ? ' sel' : ''}" data-m="${m}" ${CLUBS.some((c, i) => modeAllowed(m, i)) ? '' : 'disabled'}>${MODES[m].name}</button>`).join('');
    $('#clubGrid').innerHTML = putt ? `<button class="ct sel" data-i="${G.club}"><b>P</b><span>Putter</span></button>` : CLUBS.map((c, i) => { const ok = modeAllowed(G.mode, i), r = modeRange(i, G.mode); return `<button class="ct${i === G.club ? ' sel' : ''}${i === cad && G.mode === 'full' ? ' cad' : ''}" data-i="${i}" ${ok ? '' : 'disabled'}><b>${c.id}</b><span>${ok ? r[0] + '–' + r[1] : '—'}</span></button>`; }).join('');
    $('#clubSheet').hidden = false; if (HUD_CARRY_SHORT) fitClubNote();
  } else { $('#strikeSheet').hidden = false; G._dotDrawn = null; }
}
const PUTT_CLOSE = true; /* Neil (11-16 23:00): picking Putt in the club sheet closes it with the putter in hand (there's only one club to pick). false = the sheet re-opens on the putter tile, as v393 */
function closeSheets() { $('#scrim').hidden = true; if (HAS_CLASS) document.body.classList.remove('scrimOn'); /* HAS_CLASS */ $('#clubSheet').hidden = true; $('#strikeSheet').hidden = true; }
__SP.$b202e082 = () => { $('#scrim').addEventListener('click', closeSheets);
};
__SP.$3609e323 = () => { $('#clubBtn').addEventListener('click', () => { if (G.view !== 'flight' && $('#result').hidden) openSheet('club'); });
};
__SP.$594d416d = () => { $('#modeRow').addEventListener('click', e => { const b = e.target.closest('.mc'); if (!b || b.disabled) return; caddieSync(); G.modeManual = true; G.autoPunch = null; /* AUTO_PUNCH: never fight a pick */ setMode(b.dataset.m); sfx('pop'); if (PUTT_CLOSE && b.dataset.m === 'putt') closeSheets(); else openSheet('club'); });
};
__SP.$399839ad = () => { $('#clubGrid').addEventListener('click', e => { const b = e.target.closest('.ct'); if (!b || b.disabled) return; caddieSync(); const i = +b.dataset.i, cad = pickClub(); G.modeManual = true; G.autoPunch = null; /* AUTO_PUNCH: never fight a pick */ setClub(i); closeSheets(); sfx('pop'); if (G.mode !== 'full') return;
  AV.say(line(i === cad ? 'clubRight' : i < cad ? 'clubBold' : 'clubShort'), { mood: i === cad ? 'happy' : 'neutral', moodFor: 1.2 }); });
};
__SP.$e34bf48e = () => { $('#player').addEventListener('click', () => { G.lefty = !G.lefty; G.curve = -G.curve; tracerDirty = true; setHand(true); requestAnimationFrame(() => requestAnimationFrame(() => { buildStrikeViews(); updateHUD(); })); showStamp(G.lefty ? 'LEFTY' : 'RIGHTY', 'shapes flip to match'); sfx('pop'); AV.say(line(G.lefty ? 'lefty' : 'righty'), { mood: 'happy', moodFor: 1 }); });
};
/* ================= SWING DIAL ================= */
__SP.dial = () => ($('#dial'));
__SP.Q_LO = () => (Math.exp(-PERFECT));
__SP.Q_HI = () => (Math.exp(PERFECT));
const P_MAX = 1.12, Q_MAX = 1.25, HOME = 70, TRAVEL = 104, RA = 97;
const A0 = 118, A1 = 272, T0 = 62, T1 = -80;
const pt = (a, r) => ({ x: 110 + r * Math.cos(a * Math.PI / 180), y: 110 + r * Math.sin(a * Math.PI / 180) });
function arc(a1, a2, r) { const p1 = pt(a1, r), p2 = pt(a2, r); return `M${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A${r} ${r} 0 ${Math.abs(a2 - a1) > 180 ? 1 : 0} ${a2 > a1 ? 1 : 0} ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`; }
const pAng = p => A0 + p / P_MAX * (A1 - A0), qAng = q => T0 + q / Q_MAX * (T1 - T0);
/* ---- dial centre takes on the lie (art board): rough, deep rough and sand get their own painted surface ---- */
__SP.DIAL_ART = () => ((() => {
  const f = v => v.toFixed(1), U = (R, a, b) => a + R() * (b - a), pick = (R, a) => a[Math.floor(R() * a.length)], gauss = R => Math.sqrt(-2 * Math.log(R() || 1e-9)) * Math.cos(2 * Math.PI * R());
  const specks = (R, n, cols, r0, r1) => { let o = ''; for (let i = 0; i < n; i++) o += `<circle cx="${f(U(R, 20, 200))}" cy="${f(U(R, 20, 200))}" r="${f(U(R, r0, r1))}" fill="${pick(R, cols)}"/>`; return o; };
  const blades = (R, n, cols, lmin, lmax, lean = 0, w = 1.5, spread = 1, box = [18, 18, 202, 202]) => {
    const out = {}; for (let i = 0; i < n; i++) { const x = U(R, box[0], box[2]), y = U(R, box[1], box[3]), c = pick(R, cols), a = -Math.PI / 2 + lean + gauss(R) * .35 * spread, L = U(R, lmin, lmax), bend = U(R, -.5, .5) * L * .3;
      const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L, cx = x + Math.cos(a) * L * .55 - Math.sin(a) * bend, cy = y + Math.sin(a) * L * .55 + Math.cos(a) * bend; (out[c] = out[c] || []).push(`M${f(x)} ${f(y)}Q${f(cx)} ${f(cy)} ${f(ex)} ${f(ey)}`); }
    return Object.entries(out).map(([c, v]) => `<path d="${v.join('')}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`).join(''); };
  /* pine needles: thin straight-ish strokes at any angle, some in their bundles of two or three joined at the base */
  const needles = (R, n, cols, lmin, lmax, w, box = [14, 14, 206, 206], pair = .35) => { const out = {};
    for (let i = 0; i < n; i++) { const x = U(R, box[0], box[2]), y = U(R, box[1], box[3]), c = pick(R, cols), a = R() * Math.PI * 2, L = U(R, lmin, lmax), b = U(R, -.07, .07) * L;
      const seg = aa => `M${f(x)} ${f(y)}Q${f(x + Math.cos(aa) * L * .5 - Math.sin(aa) * b)} ${f(y + Math.sin(aa) * L * .5 + Math.cos(aa) * b)} ${f(x + Math.cos(aa) * L)} ${f(y + Math.sin(aa) * L)}`;
      let d = seg(a); if (R() < pair) { d += seg(a + U(R, .1, .22)); if (R() < .4) d += seg(a - U(R, .1, .2)); } (out[c] = out[c] || []).push(d); }
    return Object.entries(out).map(([c, v]) => `<path d="${v.join('')}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`).join(''); };
  const cone = (x, y, s, r) => { let o = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r)}) scale(${f(s)})"><ellipse cx="1.5" cy="2" rx="8.5" ry="13" fill="rgba(40,22,8,.35)"/><ellipse cx="0" cy="0" rx="8" ry="12.5" fill="#6e3f1d" stroke="${INK}" stroke-width="1.8"/>`;
    for (let row = -2; row <= 2; row++) for (let k = -1; k <= 1; k++) { const yy = row * 4.3, xx = k * 4.2 + (row % 2 ? 2.1 : 0); if (Math.abs(xx) > 6.5 - Math.abs(yy) * .3) continue; o += `<path d="M${f(xx - 2.4)} ${f(yy + 1.2)}Q${f(xx)} ${f(yy - 2.6)} ${f(xx + 2.4)} ${f(yy + 1.2)}" stroke="#c07d3f" stroke-width="1.5" fill="none" stroke-linecap="round"/>`; }
    return o + `<path d="M0 -12.5 L.6 -16.5" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/></g>`; };
  const make = {
    pine: R => ({ base: '#a26a36', trk: '#5e3a1a', lip: '', /* pine straw: a deep, springy mat of needles, cones and a twig, a few sprigs of grass poking through */
      tex: specks(R, 36, ['#93602f', '#b07a3f', '#bc864a', '#845429'], 12, 26) + needles(R, 380, ['#633c1a', '#734820'], 14, 26, 2.4) + needles(R, 420, ['#b07436', '#c28642', '#a5682f'], 14, 28, 1.9)
        + needles(R, 300, ['#e2a85c', '#ecbd74', '#d39a50'], 13, 26, 1.35) + needles(R, 60, ['#f5d394'], 12, 22, 1) + blades(R, 30, ['#5f9a3c', '#6fa64c'], 5, 9, 0, 1.4, .6)
        + `<path d="M146 40 Q164 52 188 57 M162 49 L169 40 M174 53 L180 61" stroke="${INK}" stroke-width="4.4" fill="none" stroke-linecap="round" opacity=".85"/><path d="M146 40 Q164 52 188 57 M162 49 L169 40 M174 53 L180 61" stroke="#6b4221" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
        + cone(48, 70, 1, -30) + cone(173, 150, .85, 40) + cone(56, 170, .7, 75),
      over: needles(rng(906), 34, ['#633c1a', '#c28642', '#ecbd74'], 12, 22, 1.4, [80, 44, 140, 200]) }),
    rough: R => ({ base: '#2e5a22', trk: '#1d3b16', lip: '',
      tex: specks(R, 40, ['#264d1d', '#3b6b2b', '#33602a'], 10, 22) + blades(R, 520, ['#1e3f17', '#284e1d'], 5, 9, .18, 2, .7) + blades(R, 520, ['#3f7a2e', '#4a8735', '#56923b'], 5, 10, .2, 1.5, .7) + blades(R, 300, ['#6fa64c', '#7fb35a', '#8fbf66'], 4, 8, .22, 1, .6) + blades(R, 26, ['#a99a5a', '#8c7f45'], 6, 10, .3, 1, .9),
      over: blades(rng(905), 70, ['#284e1d', '#4a8735', '#7fb35a'], 4, 8, .2, 1.2, .7, [80, 44, 140, 200]) }),
    deep: R => ({ base: '#1f3d17', trk: '#122a0e', lip: '',
      tex: specks(R, 40, ['#1a3313', '#28481d'], 12, 24) + blades(R, 420, ['#17320f', '#1f3d17'], 11, 19, .35, 2.6, 1.1) + blades(R, 460, ['#2f5a22', '#38692a', '#427432'], 12, 21, .4, 1.9, 1.15) + blades(R, 300, ['#5d8f3f', '#6b9a49', '#7da956'], 10, 18, .45, 1.2, 1.1) + blades(R, 90, ['#b7a45e', '#9c8a49', '#c9b874'], 11, 19, .5, 1.1, 1.2)
        + Array.from({ length: 22 }, () => { const x = U(R, 26, 194), y = U(R, 26, 194); return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="1.4" ry="3.4" fill="#cdb97a" transform="rotate(${f(U(R, -30, 30))} ${f(x)} ${f(y)})"/>`; }).join(''),
      over: blades(rng(904), 140, ['#17320f', '#2f5a22', '#427432', '#6b9a49', '#b7a45e'], 10, 19, .4, 1.6, 1.1, [78, 44, 142, 200]) }),
    fescue: R => ({ base: '#8f8a3e', trk: '#5a5a26', lip: '', /* FESCUE: tall wisps, green low down and golden-straw on top, all leaning one way, with seed heads */
      tex: specks(R, 40, ['#7c7a35', '#a39a4c', '#6c7a33'], 12, 28) + blades(R, 380, ['#3f5a24', '#4c6a2b', '#58762f'], 14, 24, .5, 2.2, .8) + blades(R, 420, ['#a68f45', '#b89d4c', '#c7ab5b'], 20, 34, .55, 1.7, .7)
        + blades(R, 280, ['#e2c67d', '#ecd391', '#d8b96a'], 18, 32, .6, 1.2, .6) + blades(R, 60, ['rgba(29,42,26,.55)'], 18, 30, .55, 1, .7)
        + Array.from({ length: 70 }, () => { const x = U(R, 22, 198), y = U(R, 22, 198); return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="1.5" ry="3.6" fill="#f1dd9c" stroke="${INK}" stroke-width=".6" transform="rotate(${f(U(R, 20, 45))} ${f(x)} ${f(y)})"/>`; }).join(''),
      over: blades(rng(907), 120, ['#4c6a2b', '#b89d4c', '#ecd391', '#c7ab5b'], 18, 30, .55, 1.5, .7, [78, 44, 142, 200]) }),
    sand: R => ({ base: '#f0d48c', trk: '#c99d4e', over: '', lip: '<path d="M84 60 Q110 52 136 60" stroke="#e8c97c" stroke-width="3" fill="none"/>',
      tex: Array.from({ length: 19 }, (_, i) => { const y = 14 + i * 11; return `<path d="M-10 ${y} Q55 ${y - 9} 110 ${y} T230 ${y}" stroke="#d9b464" stroke-width="2.2" fill="none" opacity=".8"/>`; }).join('') + specks(R, 160, ['#c99d4e', '#e8c97c', '#fff3cf'], .5, 1.2)
        + Array.from({ length: 5 }, () => `<ellipse cx="${f(U(R, 30, 190))}" cy="${f(U(R, 30, 190))}" rx="${f(U(R, 2, 4))}" ry="${f(U(R, 1.5, 3))}" fill="#b7a58a" stroke="${INK}" stroke-width="1"/>`).join('')
        + '<g fill="#d9b464" opacity=".9"><ellipse cx="44" cy="150" rx="6" ry="11" transform="rotate(-12 44 150)"/><ellipse cx="60" cy="126" rx="6" ry="11" transform="rotate(-12 60 126)"/><ellipse cx="170" cy="168" rx="6" ry="11" transform="rotate(15 170 168)"/></g>' })
  };
  if (AUG_SAND_BRIGHT) make.sandW = R => { const a = make.sand(R), W = t => t.replace(/#f0d48c/g, '#f6f5ef').replace(/#c99d4e/g, '#a7afbb').replace(/#e8c97c/g, '#e3e4e2').replace(/#d9b464/g, '#d2d6dd').replace(/#fff3cf/g, '#ffffff').replace(/#b7a58a/g, '#b3aea4'); return { base: W(a.base), trk: W(a.trk), over: a.over, lip: W(a.lip), tex: W(a.tex) }; }; /* AUG_SAND_BRIGHT: the same art in white sand */
  const cache = {}; return lie => { if (lie === 'sand' && WSAND()) lie = 'sandW'; return make[lie] ? (cache[lie] = cache[lie] || make[lie](rng((lie === 'sandW' ? 4 : lie.length) * 97 + 3))) : null; }; /* (sandW: the sand's own seed) */
})());
const ZN = { lo: -1, hi: -1, p: null, t: null }; /* DIAL_ZONE: the zone as drawn */
function zoneDraw() { /* DIAL_ZONE: the green zone and its two ticks as the swing is judged now (renderDial, when they've changed and the dial can be seen) */
  if (!ZN.p) { ZN.p = $('#perfZone'); ZN.t = $('#perfTicks'); if (!ZN.p || !ZN.t) return; } ZN.lo = Q_LO; ZN.hi = Q_HI; const a = clamp(Q_LO, 0, Q_MAX), b = clamp(Q_HI, 0, Q_MAX);
  ZN.p.setAttribute('d', arc(qAng(a), qAng(b), RA)); ZN.t.setAttribute('d', [a, b].map(q => { const m = pt(qAng(q), RA - 8.6), n = pt(qAng(q), RA + 8.6); return `M${m.x.toFixed(1)} ${m.y.toFixed(1)}L${n.x.toFixed(1)} ${n.y.toFixed(1)}`; }).join('')); }
function boilGroup(sd, lie) { const art = DIAL_ART(lie); return `<g class="boil" filter="url(#wob${sd})" ${sd > 1 ? 'visibility="hidden"' : ''}>
  <circle cx="110" cy="110" r="106" fill="${PAPER}" stroke="${INK}" stroke-width="3.5"/>
  ${art ? `<g clip-path="url(#disc)"><rect width="220" height="220" fill="${art.base}"/>${art.tex}</g><circle cx="110" cy="110" r="88" fill="none" stroke="${INK}" stroke-width="3"/>` : `<circle cx="110" cy="110" r="88" fill="url(#mow)" stroke="${INK}" stroke-width="3"/>
  <g clip-path="url(#disc)" stroke="${INK}" stroke-width="1.3" opacity=".22">${Array.from({ length: 14 }, (_, i) => `<line x1="${120 + i * 8}" y1="200" x2="${200 + i * 8}" y2="120"/>`).join('')}</g>`}
  <path d="${arc(A0, A1, RA)}" stroke="${INK}" stroke-width="13.5" fill="none" stroke-linecap="round" opacity=".55"/>
  <path d="${arc(A0, A1, RA)}" stroke="#ece2c4" stroke-width="10" fill="none" stroke-linecap="round"/>
  <path d="${arc(pAng(1), A1, RA)}" stroke="#ff7a3d" stroke-width="10" fill="none" opacity=".55" stroke-linecap="round"/>
  <path d="${arc(T0, T1, RA)}" stroke="${INK}" stroke-width="17" fill="none" stroke-linecap="round" opacity=".9"/>
  <path d="${arc(T0, T1, RA)}" stroke="#d6f5e6" stroke-width="13" fill="none" stroke-linecap="round"/>
${DIAL_ZONE ? '' : `<path id="perfZone" d="${arc(qAng(Q_LO), qAng(Q_HI), RA)}" stroke="#22d39a" stroke-width="13" fill="none" stroke-linecap="butt"/>
  <g id="perfTicks">${[Q_LO, Q_HI].map(q => { const a = pt(qAng(q), RA - 9.5), b = pt(qAng(q), RA + 9.5); return `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`; }).join('')}</g>`}
  <rect x="84" y="34" width="52" height="166" rx="26" fill="${art ? art.trk : '#2c5e27'}" ${art ? 'fill-opacity=".72"' : ''} stroke="${INK}" stroke-width="3"/>
  <rect x="90" y="40" width="40" height="154" rx="20" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="2"/>${art ? art.lip + `<g clip-path="url(#disc)">${art.over}</g>` : ''}
</g>`; }
__SP.$1dbf3766 = () => { dial.innerHTML = `
<defs>
  ${[1, 2, 3].map(sd => `<filter id="wob${sd}" x="-6%" y="-6%" width="112%" height="112%"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="${sd}"/><feDisplacementMap in="SourceGraphic" scale="3.2"/></filter>`).join('')}
  <linearGradient id="gChrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f8fa"/><stop offset=".42" stop-color="#cdd6db"/><stop offset=".55" stop-color="#8f9ba3"/><stop offset="1" stop-color="#e3e8eb"/></linearGradient>
  <linearGradient id="gShaft" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2f5f7"/><stop offset=".5" stop-color="#a9b4bb"/><stop offset="1" stop-color="#e0e6ea"/></linearGradient>
  <radialGradient id="gCrown" cx=".42" cy=".35" r=".8"><stop offset="0" stop-color="#55667a"/><stop offset=".55" stop-color="#262f39"/><stop offset="1" stop-color="#11161b"/></radialGradient>
  <radialGradient id="gCarbon" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="#4a5562"/><stop offset=".5" stop-color="#1f262e"/><stop offset="1" stop-color="#0c1014"/></radialGradient>
  <radialGradient id="gHybrid" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="#6b7480"/><stop offset=".55" stop-color="#30363e"/><stop offset="1" stop-color="#15191d"/></radialGradient>
  <pattern id="pWeave" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="1.5" height="1.5" fill="#000" opacity=".5"/><rect x="1.5" y="1.5" width="1.5" height="1.5" fill="#000" opacity=".5"/><rect x="1.5" width="1.5" height="1.5" fill="#fff" opacity=".08"/></pattern>
  <linearGradient id="gFace" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ea9b1"/><stop offset=".6" stop-color="#d6dde2"/><stop offset="1" stop-color="#7c8891"/></linearGradient>
  <linearGradient id="gSatin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2e6e9"/><stop offset=".55" stop-color="#bcc4c9"/><stop offset="1" stop-color="#9aa4ab"/></linearGradient>
  <pattern id="mow" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="12" height="24" fill="#5aab43"/><rect x="12" width="12" height="24" fill="#4f9d39"/></pattern>
  <clipPath id="disc"><circle cx="110" cy="110" r="88"/></clipPath>
</defs>
<circle cx="114" cy="116" r="107.75" fill="${INK}"/>
${[1, 2, 3].map(sd => boilGroup(sd, null)).join('')}
${DIAL_ZONE ? `<path id="perfZone" d="" stroke="#22d39a" stroke-width="12.6" fill="none" stroke-linecap="butt"/><path id="perfTicks" d="" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>` : ''}
<path id="pwrFill" d="${arc(A0, A1, RA)}" pathLength="1" stroke="#f2b705" stroke-width="10" fill="none" stroke-linecap="${TGT_TIP ? 'butt' : 'round'}" stroke-dasharray="0 2"/>
<path id="tmpFill" d="${arc(T0, T1, RA)}" pathLength="1" stroke="#0f9c72" stroke-width="13" fill="none" stroke-linecap="round" stroke-dasharray="0 2"/>
<path id="lblP" d="${arc(150, 112, RA + 3.4)}" fill="none"/><path id="lblT" d="${arc(68, 30, RA + 3.4)}" fill="none"/><g font-family="Patrick Hand, sans-serif" font-size="12.5" font-weight="700" fill="${INK}" text-anchor="middle" letter-spacing=".4" pointer-events="none"><text><textPath href="#lblP" startOffset="50%">power</textPath></text><text><textPath href="#lblT" startOffset="50%">tempo</textPath></text></g>
<line id="tgtLine" x1="88" x2="132" y1="0" y2="0" stroke="${PINK}" stroke-width="3" stroke-dasharray="5 4" stroke-linecap="round"/>
<g id="chev"></g>
<g id="knob"></g>
${!TGT_BADGE ? '' : TGT_STYLE === 'cup' ? `<g id="tgtCup" opacity="0">${CUP_HOLE ? `<circle id="tgtCupIn" r="10" fill="${PINK}" opacity="0"/><circle r="7.6" fill="${PINK}" stroke="${INK}" stroke-width="1.4"/><circle r="6.2" fill="#14200f"/>` : `<circle id="tgtCupIn" r="7" fill="${PINK}" opacity="0"/><circle r="8.5" fill="none" stroke="${PINK}" stroke-width="3.5"/><circle r="8.5" fill="none" stroke="${INK}" stroke-width="1.2"/>`}</g><circle id="tgtBall" r="5" fill="#fff" stroke="${INK}" stroke-width="2.2" opacity="0"/>` : `<line id="tgtTick" x1="0" y1="0" x2="0" y2="0" stroke="${INK}" stroke-width="${TGT_BADGE.tick}" stroke-linecap="round" opacity="0"/>`}<g id="badge"><rect x="-23" y="-12" width="46" height="24" rx="12" fill="${PINK}" stroke="${INK}" stroke-width="2.8"/><text id="badgeTxt" x="0" y="6.5" text-anchor="middle" font-family="Luckiest Guy, sans-serif" font-size="16" fill="#fff">165</text></g>
<g id="aimOv" opacity="0" pointer-events="none"><circle cx="110" cy="110" r="88" fill="rgba(29,42,26,.55)"/><text x="110" y="104" text-anchor="middle" font-family="Luckiest Guy, sans-serif" font-size="25" fill="#fff" stroke="${INK}" stroke-width="5" paint-order="stroke">Back to</text><text x="110" y="134" text-anchor="middle" font-family="Luckiest Guy, sans-serif" font-size="25" fill="#fff" stroke="${INK}" stroke-width="5" paint-order="stroke">Swing</text></g>`;
};
__SP.elTick = () => (TGT_BADGE ? $('#tgtTick') : null);
__SP.elCup = () => (TGT_BADGE ? $('#tgtCup') : null);
__SP.elBall = () => (TGT_BADGE ? $('#tgtBall') : null);
/* TGT_BADGE / TGT_STYLE */ __SP.$c4657a01 = () => { if (elCup && elBall) $('#badge').after(elCup, elBall);
};
/* (the cup and ball over the badge's edge) */ __SP.$8a9462ca = () => { if (TGT_LINE_TOP) { const l = $('#tgtLine'), k = $('#knob'); if (l && k) k.after(l); }
};
/* TGT_LINE_TOP: the target line over the knob */ __SP.elKnob = () => ($('#knob'));
__SP.elChev = () => ($('#chev'));
__SP.elBadge = () => ($('#badge'));
__SP.elPwr = () => ($('#pwrFill'));
__SP.elTmp = () => ($('#tmpFill'));
__SP.elTgt = () => ($('#tgtLine'));
__SP.elAimOv = () => ($('#aimOv'));
__SP.boils = () => ([...dial.querySelectorAll('.boil')]);
function applyModeTempo() {
  const M = MODES[G.mode] || MODES.full; TEMPO = M.tempo; PERFECT = M.perf * (G.mode === 'putt' ? 1 : .95) * (G.mode === 'putt' ? att('putt') : ['pitch', 'flop', 'sand', 'chip'].includes(G.mode) ? att('sg') : att('acc')) * (G.mode === 'putt' ? 1 : 1 - (1 - (LIES[G.lie] ? LIES[G.lie].f || 1 : 1)) * (G.mode === 'sand' ? .43 : G.lie === 'sand' ? .667 : .8)) * clubK() * swingEase() * (HARDER && ['full', 'power', 'punch'].includes(G.mode) ? HARDER.tempo : 1); /* HARDER */ /* CLUB_DIFF: the club's own window */ /* SWING_EASE */ /* from sand: the explosion shot 13% tighter, any other swing 20% (Neil's numbers); other lies as before */ /* a worse lie (lower percent) leaves less margin: sand 76%, deep rough 79%, rough 89% of the window */ METER_RATE = M.rate; Q_LO = Math.exp(-PERFECT); Q_HI = Math.exp(PERFECT);
  if (DIAL_ZONE) return; /* (renderDial draws it) */ const z = $('#perfZone'), tk = $('#perfTicks'); if (!z || !tk) return;
  z.setAttribute('d', arc(qAng(clamp(Q_LO, 0, Q_MAX)), qAng(clamp(Q_HI, 0, Q_MAX)), RA));
  tk.innerHTML = [Q_LO, Q_HI].map(q => { q = clamp(q, 0, Q_MAX); const a = pt(qAng(q), RA - 9.5), b = pt(qAng(q), RA + 9.5); return `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`; }).join('');
}
let boilTimer = 0;
__SP.$625b3fca = () => { if (!RM) { let sd = 0; boilTimer = setInterval(() => { boils[sd].setAttribute('visibility', 'hidden'); sd = (sd + 1) % 3; boils[sd].setAttribute('visibility', 'visible'); }, 160); }
};
const DIALBAKE = { sets: {}, img: null, want: 'base', k: 0 };
const DIAL_KEEP = true; /* ROLLBACK: false -> the dial frames are baked again on every visit */
let _dialC = null;
const dialCache = () => _dialC || (_dialC = (async () => { try { if (!window.caches) return null; const name = DIAL_KEEP_X ? (DIAL_ZONE ? 'teeparty-dial-k2' : 'teeparty-dial-k1') : 'teeparty-dial-' + BUILD; /* DIAL_KEEP_X (PR #23): one cache for every build (each frame's key is a hash of its own art, so changed art still bakes afresh); the old per-build caches are dropped below */ for (const k of await caches.keys()) if (k.startsWith('teeparty-dial-') && k !== name) caches.delete(k); return await caches.open(name); } catch (e) { return null; } })());
const dialKind = lie => { if (lie === 'sand' && WSAND()) lie = 'sandW'; return DIAL_ART(lie) ? lie : 'base'; }; /* (AUG_SAND_BRIGHT: its own baked dial set) */
function bakeDialSet(kind) {
  if (DIALBAKE.sets[kind]) return DIALBAKE.sets[kind];
  const defs = dial.querySelector('defs').outerHTML, px = Math.ceil(240 * Math.min(3, (window.devicePixelRatio || 1) * (UIS.sb || UIS.s))), /* TABLET_FILL: baked for the dial's size on screen */ shadow = `<circle cx="114" cy="116" r="107.75" fill="${INK}"/>`;
  const frames = [1, 2, 3].map(sd => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220" width="${px}" height="${px}">${defs}${shadow}${boilGroup(sd, kind === 'base' ? null : kind).replace(/visibility="hidden"/, '')}</svg>`);
  const bake = (svg, C, key) => new Promise((ok, no) => { const im = new Image(); im.onload = () => { try { const c = document.createElement('canvas'); c.width = c.height = px; c.getContext('2d').drawImage(im, 0, 0, px, px); if (c.toBlob) c.toBlob(b => { if (b && C) C.put(key, new Response(b, { headers: { 'Content-Type': 'image/png' } })).catch(() => {}); b ? ok(URL.createObjectURL(b)) : ok(c.toDataURL('image/png')); }, 'image/png'); else ok(c.toDataURL('image/png')); } catch (e) { no(e); } }; im.onerror = no; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
  return DIALBAKE.sets[kind] = (async () => { const C = DIAL_KEEP ? await dialCache() : null; /* DIAL_KEEP: the baked frames (the same pixels every visit for a build) are kept in the Cache API, so a later visit skips the feTurbulence raster */
    return Promise.all(frames.map(async (svg, i) => { let hh = 2166136261; for (let j = 0; j < svg.length; j++) hh = Math.imul(hh ^ svg.charCodeAt(j), 16777619); const key = `/dial/${px}/${(hh >>> 0).toString(36)}`; /* keyed by the art itself: any change to it bakes afresh */ if (C) try { const r = await C.match(key); if (r) return URL.createObjectURL(await r.blob()); } catch (e) {} return bake(svg, C, key); })); })();
}
function setDialLie(lie) {
  const kind = dialKind(lie); DIALBAKE.want = kind;
  bakeDialSet(kind).then(urls => { if (DIALBAKE.want !== kind) return; DIALBAKE.urls = urls; if (DIAL_CSS_ANIM && DCA.on) { dcaBoil(urls); return; } /* DIAL_CSS_ANIM: another lie's frames */ if (DIALBAKE.img) DIALBAKE.img.setAttribute('href', urls[DIALBAKE.k]); else installDialImg(urls); }).catch(() => {});
}
/* BOIL_PARK (perfaudit 11-30): the baked dial's boil swaps its picture 6 times a second for ever, also on the home screen (where the HUD is hidden) and while the dial is parked
   below the screen through a shot (DIAL_HIDE): each swap restyles and repaints the dial (0.5-1 ms at 4x CPU, ~5 ms a second). While the dial can't be seen the frame count runs on
   exactly as before but the picture isn't swapped; renderDial puts the current frame back the moment it can be seen again, so whenever it is visible it shows the frame v726 would.
   false = as v726 */
const BOIL_PARK = true;
const DIAL_PARK = true; /* perf827: the dial's v815 Web Animations (DIAL_CSS_ANIM: the boil's three images, the three chevron layers) kept running while the dial can't be seen (at home, where the HUD is visibility:hidden, and parked below the screen through a shot); Chrome runs an unseen animation on the main thread, so each forced a style + paint + layerize pass every frame. They are now paused while unseen (the HUD golfer's head sway too, at home only) and put back on their own clock before they can show (the same frame v827 would show). The fly-over (#app.droning: #bottom at the same translateY(135%) as a shot) now counts as parked for DIAL_HIDE too (it still checks the dial's box is below the screen), so the knob's idle sway isn't re-drawn off screen every frame: fly-over svg#dial repaints 26 of 30 frames -> 0. false = as v827 */
const DPK = { d: false, h: false, he: null, bn: 0, k: false, ka: null, ke: null }; /* (DIAL_PARK_LATE: bn, k, ka, ke) */
const PARK_BATCH = true; /* PARK_BATCH (perf, 13 Dec): a dial group is parked / woken with its animations' states read first and changed after (PARK.parkAll / wakeAll): one style recalculation for the group, was one per animation. The same pauses and start times. false = as v0.03 */
function dpkSet(k, els, hide) { /* DIAL_PARK: park (hide) or wake one group; a group with an animation not started yet stays awake and is tried again next frame */
  if (PARK_BATCH) { if (!hide) { PARK.wakeAll(els); DPK[k] = false; } else if (PARK.parkAll(els)) DPK[k] = true; else PARK.wakeAll(els); return; } /* PARK_BATCH */
  if (!hide) { for (const e of els) PARK.wake(e); DPK[k] = false; return; } let ok = true; for (const e of els) if (!PARK.park(e)) ok = false; if (ok) DPK[k] = true; else for (const e of els) PARK.wake(e); }
function dialPark() { /* DIAL_PARK: once a frame, before anything is drawn */
  if (DCA.layers) { const u = boilUnseen(); if (u !== DPK.d) dpkSet('d', [...(DCA.boil || []), ...DCA.layers.chev.children], u); }
  if (DIAL_PARK_LATE) { const B = DCA.boil; if (!DPK.d) DPK.bn = B ? B.length : 0; else if (B && DPK.bn !== B.length) { let ok = true; for (const e of B) if (!PARK.park(e)) ok = false; if (ok) DPK.bn = B.length; } /* DIAL_PARK_LATE: the boil's images made after the group was parked join it (woken with it, it lists them) */
    const ka = KG.a || null; if (ka !== DPK.ka) { if (DPK.k && DPK.ke) PARK.wake(DPK.ke); DPK.k = false; DPK.ka = ka; DPK.ke = KG.div; } if (ka) { const u = app.classList.contains('atHome') || (KNOB_PARK && boilUnseen()); /* KNOB_PARK */ if (u !== DPK.k) dpkSet('k', [KG.div], u); } } /* DIAL_PARK_LATE: the knob's idle bob while the HUD is hidden at home */
  if (DCA.head) { const hk = HEAD_WRAP ? DCA.head.a : DCA.head.el; /* HEAD_WRAP: the wrapper stays from golfer to golfer: a new sway is a new head */ if (DPK.he !== hk) { if (DPK.h && DPK.he && !HEAD_WRAP) PARK.wake(DPK.he); DPK.h = false; DPK.he = hk; } const u = app.classList.contains('atHome'); if (u !== DPK.h) dpkSet('h', [DCA.head.el], u); } }
function boilUnseen() { try { const c = app.classList; if (c.contains('atHome')) return true; /* the HUD's visibility:hidden at home */ return DH.h && DH.run === 0 && (c.contains('flying') || c.contains('previewing') || c.contains('resulting') || (DIAL_PARK && c.contains('droning'))); /* (DIAL_PARK: the fly-over) */ } catch (e) { return false; } } /* DIAL_HIDE's parked state, re-checked against the classes it needs */
function boilWake() { if (DIALBAKE.park && DIALBAKE.img && DIALBAKE.urls) { DIALBAKE.park = false; DIALBAKE.img.setAttribute('href', DIALBAKE.urls[DIALBAKE.k]); } }
const DIAL_CSS_ANIM = true; /* Neil 4 Dec (perf810 item 4): the dial's idle motion off the per-frame DOM writes: the boil (3 baked frames, a swap every 160 ms) is three stacked images under the dial's svg with a stepped opacity animation; the idle chevrons are three small svg layers over it, moved with a stepped translate + opacity animation (the same 0.5-unit steps, the same opacities, in phase with the game's clock); the golfer's idle head sway (rotate 2.2 deg at 0.7 rad/s, bob 0.5% at 1.3 rad/s) is a rotate / translate animation on the head layer, and the script writes only the rest of the head's motion (looking about, talking, nods), when it changes. All of it runs on the compositor: an idle tee no longer restyles and re-lays-out the page every frame. The knob's own idle sway stays as it was (it reshapes the rubber / body paths, 4-6 changes a second, not every frame). false = as v814 */
const DCA = { layers: null, boil: null, chev: null, ro: null, head: null, on: false };
const KNOB_PARK = true; /* perf-ui: the knob's idle bob (KG.a) is paused whenever the dial's boil is (boilUnseen: at home, or parked below the screen through the fly-over, a flight and the result card) and back on its own clock (startTime 0) before it can show, as DIAL_PARK does for the boil: the same frames. false = parked at home only, as v868 */
const CHEV_WRAP = true; /* perf-ui: DIAL_CSS_ANIM's three idle chevrons animated translate on svg elements, which Chrome won't run on the compositor (its trace: compositeFailed 'SVG target has independent transform property', as HEAD_WRAP found for the head), so at address their steps were applied on the main thread (style, pre-paint, property-tree commit) every frame. Each chevron svg now sits in a plain div with the same box (the layer's, as .dialLayer>* gives it) and the very same animation (keyframes, percentages of the same box, opacity, start time) runs on the div, on the compositor: the same pixels. false = as v868 */
function chWrap(L, s) { const w = document.createElement('div'); w.setAttribute('aria-hidden', 'true'); s.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible'; w.appendChild(s); L.appendChild(w); return w; } /* CHEV_WRAP: the div takes .dialLayer>* (absolute, the layer's box, will-change); the svg fills it */
function dcaLayers() { /* DIAL_CSS_ANIM: the two layers in #dialWrap, kept at #dial's box */
  if (DCA.layers) return DCA.layers; const W = dial.parentElement; if (!W) return null; const mk = cls => { const d = document.createElement('div'); d.className = 'dialLayer ' + cls; d.setAttribute('aria-hidden', 'true'); return d; };
  const boil = mk('dialBoil'), chev = mk('dialChev'); W.insertBefore(boil, dial); dial.after(chev); chev.style.display = 'none';
  const fit = () => { const w = dial.clientWidth, h = dial.clientHeight, r = dial.getBoundingClientRect(), q = W.getBoundingClientRect(), k = DIAL_LAYER_SCALE && W.offsetWidth > 0 && q.width > 0 ? q.width / W.offsetWidth : 1, b = [(r.left - q.left) / k + (r.width / k - w) / 2, (r.top - q.top) / k + (r.height / k - h) / 2, w, h]; /* DIAL_LAYER_SCALE: k, the bar's on-screen scale */ /* (an svg has no offsetLeft / offsetWidth: its layout box from clientWidth / Height, placed by its on-screen box less any swing zoom, which scales about the centre) */ for (const L of [boil, chev]) { L.style.left = b[0] + 'px'; L.style.top = b[1] + 'px'; L.style.width = b[2] + 'px'; L.style.height = b[3] + 'px'; } };
  fit(); if (typeof ResizeObserver === 'function') { DCA.ro = new ResizeObserver(fit); DCA.ro.observe(dial); DCA.ro.observe(W); } /* (the box only: the swing zoom comes from .dialLayer's own transform rule) */
  const A = (el, kf, ms) => { if (RM) return; const a = el.animate(kf, { duration: ms, iterations: Infinity }); a.startTime = 0; return a; }; /* startTime 0: in phase with the document clock, the same clock as the frame's t */
  for (let i = 0; i < 3; i++) { let s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 220 220'); const y = 110 + i * 16; /* (CHEV_WRAP: let) */
    s.innerHTML = `<path d="M100 ${y} L110 ${y + 7} L120 ${y}" stroke="${SUN}" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; if (CHEV_WRAP) s = chWrap(chev, s); else chev.appendChild(s); /* CHEV_WRAP: from here on s is the wrapper (the animation, or RM's still opacity, goes on it) */
    const op = o => +((1 - (i * 16 + o) / 48) * .9).toFixed(2), kf = [{ offset: 0, translate: '0px 0%', opacity: op(0), easing: 'steps(1, end)' }]; /* the old o = round(((t * 18) % 14) * 2) / 2: o = j/2 from x = (j - .5)/2 */
    for (let j = 1; j <= 28; j++) kf.push({ offset: (j - .5) / 2 / 14, translate: `0px ${(j / 2 / 220 * 100).toFixed(5)}%`, opacity: op(j / 2), easing: 'steps(1, end)' });
    kf.push({ offset: 1, translate: `0px ${(14 / 220 * 100).toFixed(5)}%`, opacity: op(14) }); if (RM) s.style.opacity = op(0); else A(s, kf, 14 / 18 * 1000); }
  return DCA.layers = { boil, chev }; }
function dcaBoil(urls) { /* DIAL_CSS_ANIM: the baked frames as three stacked images, one shown at a time for 160 ms each */
  const L = dcaLayers(); if (!L) return false; const B = L.boil; if (!DCA.boil) { DCA.boil = [0, 1, 2].map(k => { const im = document.createElement('img'); im.alt = ''; im.decoding = 'sync'; im.draggable = false; im.src = urls[k]; B.appendChild(im);
      if (RM) im.style.opacity = k ? '0' : '1'; else { const a = im.animate([{ offset: 0, opacity: k === 0 ? 1 : 0, easing: 'steps(1, end)' }, { offset: 1 / 3, opacity: k === 1 ? 1 : 0, easing: 'steps(1, end)' }, { offset: 2 / 3, opacity: k === 2 ? 1 : 0, easing: 'steps(1, end)' }, { offset: 1, opacity: k === 2 ? 1 : 0 }], { duration: 480, iterations: Infinity }); a.startTime = 0; } return im; }); }
  else DCA.boil.forEach((im, k) => { if (im.getAttribute('src') !== urls[k]) im.src = urls[k]; }); return true; }
const HEAD_WRAP = true; /* hudperf (traced at 4x CPU, the tee, the same page A/B, 6 pairs of 30 frames: compositing (Layerize) 1.49 -> 0.75 ms a frame, style + layout + paint + compositing 4.10 -> 3.25, main thread 13.2 -> 12.1; the same in the aim view, the set-up and on the green, whenever the golfer idles): DIAL_CSS_ANIM's idle head sway (a rotate and a translate animation) sat on the head's own svg, and Chrome won't run rotate / translate animations of an svg element on the compositor (its trace: 'SVG target has independent transform property'), so the sway ran on the main thread and re-layerized the page every frame. The two animations now run on a plain div (.avHeadW) wrapped round the head svg, with the head's box (inset 0 in #player), its transform origin (50% 78%) and no pointer events; the svg keeps its own transform (looking about, talking, nods) inside it. The wrapper's rotate + translate applied over the svg's transform is the very same matrix about the same origin as before: the same pixels. A golfer change re-wraps the new head; DIAL_PARK still parks the sway at home; the tutorial host's mirror of the golfer looks inside the wrapper too. false = as v856 */
function hwWrap(el) { if (!el.parentNode) return el; let W = DCA.hw; if (!W) { W = DCA.hw = document.createElement('div'); W.className = 'avHeadW'; W.setAttribute('aria-hidden', 'true'); W.style.cssText = 'position:absolute;inset:0;transform-origin:50% 78%;pointer-events:none'; } if (el.parentNode !== W) { el.parentNode.insertBefore(W, el); W.appendChild(el); } return W; } /* HEAD_WRAP: the head svg in its wrapper, where the svg was */
function dcaHead(el) { /* DIAL_CSS_ANIM: the head layer's idle sway, as AV.update's idle terms (2.2 sin(0.7 t) deg, 0.5 sin(1.3 t) %) */
  if (DCA.head && (HEAD_WRAP ? DCA.head.sv : DCA.head.el) === el) return; /* (HEAD_WRAP: .el is the wrapper, .sv the head svg) */ if (DCA.head) DCA.head.a.forEach(a => a.cancel()); const N = 48, R = [], T = [];
  for (let i = 0; i <= N; i++) { const f = i / N; R.push({ offset: f, rotate: (2.2 * Math.sin(2 * Math.PI * f)).toFixed(4) + 'deg' }); T.push({ offset: f, translate: '0% ' + (.5 * Math.sin(2 * Math.PI * f)).toFixed(4) + '%' }); }
  const H = HEAD_WRAP ? hwWrap(el) : el; /* HEAD_WRAP: the sway goes on the wrapper */ const a = [H.animate(R, { duration: 2 * Math.PI / .7 * 1000, iterations: Infinity }), H.animate(T, { duration: 2 * Math.PI / 1.3 * 1000, iterations: Infinity })]; a.forEach(x => { x.startTime = 0; }); DCA.head = { el: H, sv: el, a }; }
function installDialImg(urls) { // first bake: replace the live boil groups with one bitmap
  const shadow = dial.querySelector(':scope > circle'); if (!shadow) return;
  if (DIAL_CSS_ANIM && dcaBoil(urls)) { shadow.remove(); boils.forEach(b => b.remove()); clearInterval(boilTimer); DIALBAKE.urls = urls; DCA.on = true; return; } /* DIAL_CSS_ANIM: no svg image, no 160 ms swap timer */
  const img = document.createElementNS('http://www.w3.org/2000/svg', 'image');
  img.setAttribute('x', 0); img.setAttribute('y', 0); img.setAttribute('width', 220); img.setAttribute('height', 220); img.setAttribute('href', urls[0]);
  shadow.replaceWith(img); boils.forEach(b => b.remove()); clearInterval(boilTimer); DIALBAKE.img = img; DIALBAKE.urls = urls;
  if (!RM) setInterval(() => { DIALBAKE.k = (DIALBAKE.k + 1) % 3; if (BOIL_PARK && boilUnseen()) { DIALBAKE.park = true; return; } DIALBAKE.park = false; img.setAttribute('href', DIALBAKE.urls[DIALBAKE.k]); }, 160); /* (BOIL_PARK: the count runs on; only the picture swap waits) */
}
__SP.$6c799449 = () => { try { setDialLie('tee'); } catch (e) {}
}; // the other lies' dials are baked during boot
/* ---- knob styles: five different objects, not five colours ---- */
__SP.KNOBS = () => ([
  { name: 'CRITTER', draw: knobCritter }, { name: 'SLINGSHOT', draw: knobSling }, { name: 'PLUNGER', draw: knobPlunger },
  { name: 'JELLY', draw: knobJelly }, { name: 'CLUBHEAD', draw: knobClub }]);
__SP.$11faa745 = () => { G.knob = clamp(G.knob | 0, 0, KNOBS.length - 1);
};
function setKnob(i) { G.knob = (i + KNOBS.length) % KNOBS.length; store.set('knob2', G.knob); $('#knobName').textContent = KNOBS[G.knob].name; $('#knobDots').innerHTML = KNOBS.map((_, j) => `<i class="${j === G.knob ? 'on' : ''}"></i>`).join(''); }
__SP.$6717188f = () => { $('#kPrev').addEventListener('click', () => { setKnob(G.knob - 1); sfx('pop'); });
};
__SP.$8a8c73ac = () => { $('#kNext').addEventListener('click', () => { setKnob(G.knob + 1); sfx('pop'); });
};
__SP.$584cb07e = () => { setKnob(G.knob);
};
const f1 = n => n.toFixed(1);
function knobCritter(s) {
  const sq = clamp(s.vel * .05, -.3, .3), rx = 23 * (1 - Math.abs(sq) * .45), ry = 21 * (1 + Math.abs(sq) * .55);
  const hl = 87 - s.cx + 2, hr = 133 - s.cx - 2;
  let eyes, mouth, extra = '';
  const blink = s.phase === 'idle' && (s.t % 3.4) < .13;
  const E = (x, y, w, h) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${INK}"/>`;
  if (s.mood === 'perfect') {
    eyes = `<path d="M-12 -3 q4 -7 8 0 M4 -3 q4 -7 8 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    mouth = `<path d="M-9 4 q9 13 18 0z" fill="${INK}"/><path d="M-4 9 q4 4 8 0" fill="${PINK}"/>`;
    extra = [[-24, -20], [24, -22], [0, -36]].map(([x, y], i) => `<path transform="translate(${x} ${y}) rotate(${s.t * 120 + i * 40}) scale(.8)" d="M0 -7 L2 -2 L7 -2 L3 1.5 L4.5 7 L0 3.5 L-4.5 7 L-3 1.5 L-7 -2 L-2 -2Z" fill="${SUN}" stroke="${INK}" stroke-width="1.6"/>`).join('');
  } else if (s.mood === 'bad') {
    eyes = `<path d="M-12 -7 l7 7 M-5 -7 l-7 7 M5 -7 l7 7 M12 -7 l-7 7" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
    mouth = `<path d="M-8 8 q2 -3 4 0 t4 0 t4 0 t4 0" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  } else if (s.phase === 'back' && s.near) {
    eyes = `<circle cx="-7" cy="-4" r="6" fill="#fff" stroke="${INK}" stroke-width="2.4"/><circle cx="7" cy="-4" r="6" fill="#fff" stroke="${INK}" stroke-width="2.4"/>${E(-6, -3, 2.6, 2.8)}${E(8, -3, 2.6, 2.8)}<circle cx="-5" cy="-5" r="1" fill="#fff"/><circle cx="9" cy="-5" r="1" fill="#fff"/>`;
    mouth = `<ellipse cx="0" cy="9" rx="3.5" ry="4" fill="${INK}"/>`;
    extra = `<text x="20" y="-22" font-family="Luckiest Guy" font-size="16" fill="${PINK}" stroke="${INK}" stroke-width="3" paint-order="stroke">!</text>`;
  } else if (s.phase === 'back' && s.pull > .35) {
    eyes = `<path d="M-13 -8 l7 4 l-7 4 M13 -8 l-7 4 l7 4" stroke="${INK}" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    mouth = `<rect x="-8" y="4" width="16" height="7" rx="2" fill="#fff" stroke="${INK}" stroke-width="2.2"/><path d="M-3 4 v7 M3 4 v7" stroke="${INK}" stroke-width="1.5"/>`;
    if (s.pull > 1.0) extra = `<path d="M17 -18 q4 6 0 9 q-4 -3 0 -9z" fill="#8fd3ff" stroke="${INK}" stroke-width="1.6"/><path d="M-19 -13 q3 5 0 7 q-3 -2 0 -7z" fill="#8fd3ff" stroke="${INK}" stroke-width="1.6"/>`;
  } else if (s.phase === 'down') {
    eyes = `<path d="M-13 -11 l8 3 M13 -11 l-8 3" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>${E(-8, -3, 2.6, 3.2)}${E(8, -3, 2.6, 3.2)}`;
    mouth = `<ellipse cx="0" cy="8" rx="6" ry="5" fill="${INK}"/><ellipse cx="0" cy="10" rx="3" ry="2" fill="${PINK}"/>`;
    extra = `<path d="M-14 ${ry + 6} v10 M0 ${ry + 8} v13 M14 ${ry + 6} v10" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/>`;
  } else {
    const look = s.phase === 'back' ? 2 : 0;
    eyes = blink ? `<path d="M-11 -3 h7 M4 -3 h7" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>` : `${E(-7.5, -4 + look, 3, 4)}${E(7.5, -4 + look, 3, 4)}<circle cx="-6.5" cy="${-5.5 + look}" r="1.1" fill="#fff"/><circle cx="8.5" cy="${-5.5 + look}" r="1.1" fill="#fff"/>`;
    mouth = `<path d="M-6 6 q6 6 12 0" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  }
  const bob = s.phase === 'idle' && !RM && !s.frz ? Math.round(Math.sin(s.t * 2.4) * 4) / 4 * 1.2 : 0; /* (MOCK_KNOB_GPU) */
  return `<g transform="translate(${f1(s.cx)} ${f1(s.cy + bob)})">
    <path d="M${-rx + 3} 2 Q${hl + 4} 0 ${hl} -6 M${rx - 3} 2 Q${hr - 4} 0 ${hr} -6" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="${hl}" cy="-7" r="4.2" fill="${SUN}" stroke="${INK}" stroke-width="2.4"/><circle cx="${hr}" cy="-7" r="4.2" fill="${SUN}" stroke="${INK}" stroke-width="2.4"/>
    <path d="M0 ${-ry + 1} q-1 -6 2 -10" stroke="${INK}" stroke-width="2.5" fill="none"/>
    <path d="M2 ${-ry - 9} q-10 -6 -12 2 q8 3 12 -2z" fill="#6cbf48" stroke="${INK}" stroke-width="2"/><path d="M2 ${-ry - 9} q9 -8 13 -1 q-7 5 -13 1z" fill="#8fd255" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="0" cy="0" rx="${f1(rx)}" ry="${f1(ry)}" fill="${SUN}" stroke="${INK}" stroke-width="3.2"/>
    <ellipse cx="${-rx * .35}" cy="${-ry * .45}" rx="${rx * .3}" ry="${ry * .18}" fill="#fff" opacity=".55" transform="rotate(-25 ${-rx * .35} ${-ry * .45})"/>
    <ellipse cx="-14" cy="5" rx="4" ry="2.6" fill="#ff8fb8" opacity=".8"/><ellipse cx="14" cy="5" rx="4" ry="2.6" fill="#ff8fb8" opacity=".8"/>
    ${eyes}${mouth}${extra}</g>`;
}
/* ---- shared knob bits ---- */
const q4 = v => Math.round(v * 4) / 4; // quantise idle motion so the SVG isn't rebuilt every frame for sub-pixel changes
function golfBallSvg(x, y, r, spin = 0, extra = '') {
  const d = [[-.35, -.3], [.3, -.35], [.05, .1], [-.4, .3], [.38, .25], [0, -.62]].map(([a, b]) => {
    const ca = Math.cos(spin), sa = Math.sin(spin), px = (a * ca - b * sa) * r, py = (a * sa + b * ca) * r;
    return `<circle cx="${f1(x + px)}" cy="${f1(y + py)}" r="${f1(r * .13)}" fill="#cfc8b4"/>`; }).join('');
  return `<g ${extra}><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#fff" stroke="${INK}" stroke-width="${f1(Math.max(1.6, r * .3))}"/>${d}<circle cx="${f1(x - r * .35)}" cy="${f1(y - r * .38)}" r="${f1(r * .25)}" fill="#fff" opacity=".9"/></g>`;
}
function launchBall(s, x0, y0, r) { // ball leaving the knob after impact: rockets up off the dial, shrinking into the distance
  if (!(s.rel >= 0) || s.rel > .45) return '';
  const k = s.rel / .45, y = y0 - Math.pow(k, .8) * 150, sc = 1 - k * .55;
  const streak = `<path d="M${f1(x0 - 6)} ${f1(y + 14)} v${f1(18 + 30 * (1 - k))} M${f1(x0 + 6)} ${f1(y + 14)} v${f1(14 + 24 * (1 - k))} M${f1(x0)} ${f1(y + 18)} v${f1(26 + 30 * (1 - k))}" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity="${f1(1 - k)}"/>`;
  return streak + golfBallSvg(x0, y, r * sc, s.rel * 40);
}
function impactBurst(s, x, y, col = SUN) {
  if (!(s.rel >= 0) || s.rel > .3) return '';
  const k = s.rel / .3, r1 = 8 + k * 26, r2 = 4 + k * 12;
  const rays = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2 + .2; return `M${f1(x + Math.cos(a) * r2)} ${f1(y + Math.sin(a) * r2)} L${f1(x + Math.cos(a) * r1)} ${f1(y + Math.sin(a) * r1)}`; }).join(' ');
  return `<path d="${rays}" stroke="${INK}" stroke-width="${f1(5 * (1 - k) + 1)}" stroke-linecap="round" opacity="${f1(1 - k)}"/><path d="${rays}" stroke="${col}" stroke-width="${f1(2.6 * (1 - k) + .6)}" stroke-linecap="round" opacity="${f1(1 - k)}"/>`;
}
/* ---- SLINGSHOT: wooden Y-frame, rubber tubes, leather pouch with a golf ball ---- */
function knobSling(s) {
  const p = clamp(s.pull, -.3, P_MAX), over = Math.max(0, p - 1), ten = clamp(p, 0, 1.15);
  const jit = over > 0 && !RM ? Math.sin(s.t * 70) * over * 18 : 0;                     // overswing: the rubber shivers
  const wob = s.rel >= 0 ? Math.sin(s.rel * 46) * 10 * Math.exp(-s.rel * 5.5) : 0;   // snap-back wobble
  const sway = s.phase === 'idle' && s.rel < 0 && !RM && !s.frz ? q4(Math.sin(s.t * 1.7) * 1.2) : 0; /* (MOCK_KNOB_GPU: s.frz, the rest pose) */
  const L = { x: 86, y: 46 }, R = { x: 134, y: 46 };
  const cx = s.cx + jit * .15, cy = s.cy, a = (s.tilt * .7) * Math.PI / 180;
  const pl = { x: cx - 17 * Math.cos(a), y: cy - 3 - 17 * Math.sin(a) }, pr = { x: cx + 17 * Math.cos(a), y: cy - 3 + 17 * Math.sin(a) };
  const slack = p < .12 ? (1 - p / .12) * 9 + sway : 0;
  const tube = (A, B, side) => { const mx = (A.x + B.x) / 2 + wob * side + jit * .5, my = (A.y + B.y) / 2 + slack; return `M${A.x} ${A.y} Q${f1(mx)} ${f1(my)} ${f1(B.x)} ${f1(B.y)}`; };
  const w = 7.5 - 4.2 * Math.min(ten, 1) - over * 4;                                  // thins as it stretches
  const hue = ten < .7 ? '#ff7a3d' : ten < 1 ? '#ff5a3a' : '#e8352f';                  // warms up under tension
  const bands = tube(L, pl, -1) + ' ' + tube(R, pr, 1);
  const glow = s.near && s.phase === 'back' ? `<circle cx="${f1(cx)}" cy="${f1(cy + 2)}" r="${f1(15 + Math.sin(s.t * 18) * 1.5)}" fill="none" stroke="${PINK}" stroke-width="3" opacity=".75"/>` : '';
  const stress = over > .02 ? `<path d="M${L.x - 9} ${L.y - 2} l-5 -3 M${L.x - 9} ${L.y + 5} l-6 1 M${R.x + 9} ${R.y - 2} l5 -3 M${R.x + 9} ${R.y + 5} l6 1" stroke="${INK}" stroke-width="2" stroke-linecap="round" opacity="${f1(Math.min(1, over * 9))}"/>` : '';
  const ballIn = !(s.rel >= 0 && s.rel < .45);
  const pouchRot = s.tilt * .6 + wob * .8;
  return `<g>
    <path d="M110 4 L110 30 M110 30 Q97 33 ${L.x} ${L.y - 4} M110 30 Q123 33 ${R.x} ${R.y - 4}" stroke="${INK}" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M110 4 L110 30 M110 30 Q97 33 ${L.x} ${L.y - 4} M110 30 Q123 33 ${R.x} ${R.y - 4}" stroke="#c4834a" stroke-width="8.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M108 6 L108 27 M105 33 Q96 36 ${L.x + 2} ${L.y - 7} M115 33 Q123 36 ${R.x - 2} ${R.y - 7}" stroke="#e3a86c" stroke-width="2" fill="none" stroke-linecap="round" opacity=".9"/>
    <path d="M106 10 l8 3 M106 15 l8 3 M106 20 l8 3" stroke="#6b3f22" stroke-width="2.2" stroke-linecap="round"/>
    ${impactBurst(s, 110, 40, SUN)}
    <path d="${bands}" stroke="${INK}" stroke-width="${f1(w + 4)}" fill="none" stroke-linecap="round"/>
    <path d="${bands}" stroke="${hue}" stroke-width="${f1(w)}" fill="none" stroke-linecap="round"/>
    <path d="${bands}" stroke="#ffd2b8" stroke-width="${f1(Math.max(.8, w * .25))}" fill="none" stroke-linecap="round" opacity=".7" transform="translate(-1 -1)"/>
    <circle cx="${L.x}" cy="${L.y - 1}" r="5.5" fill="#6b3f22" stroke="${INK}" stroke-width="2.4"/><circle cx="${R.x}" cy="${R.y - 1}" r="5.5" fill="#6b3f22" stroke="${INK}" stroke-width="2.4"/>
    ${stress}${glow}
    <g transform="translate(${f1(cx)} ${f1(cy)}) rotate(${f1(pouchRot)})">
      <path d="M-19 -5 Q0 ${f1(19 + ten * 4)} 19 -5 Q0 4 -19 -5Z" fill="#8a5a35" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-14 0 Q0 ${f1(13 + ten * 3)} 14 0" fill="none" stroke="#d9a56f" stroke-width="1.5" stroke-dasharray="2.5 2.5"/>
      ${ballIn ? golfBallSvg(0, -1, 8.5, s.tilt * .05) : ''}
      <path d="M-19 -5 Q0 4 19 -5" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    </g>
    ${launchBall(s, 110, 52, 8.5)}</g>`;
}
// PLUNGER: pinball launcher. Chrome spring, red rubber knob; the rod strikes the ball sitting in the lane ---- */
const PLUNGER_SPRING = true; /* (v887, Neil 12 Dec: yes) */ /* perf_hud_v1, NEEDS NEIL: the Plunger's spring coils are built as d="M" + a path that already starts with M ("MM99.0 ..."), which browsers reject: the coils have never been drawn and every change of the knob logs an error. true draws them (a visible change). false = as before */
function knobPlunger(s) {
  const p = clamp(s.pull, -.3, P_MAX), over = Math.max(0, p - 1);
  const jit = over > 0 && !RM ? Math.sin(s.t * 75) * over * 14 : 0;
  // the rod hinges at the collar and points at where the knob is being dragged (thumb drift + swipe heading)                                     // rod leans with the swipe
  const ballY = 38, collar = 50, dx = (s.cx - 110) + s.head * .35 + jit * .2, len = Math.max(6, Math.hypot(dx, s.cy - collar));
  const lean = -Math.atan2(dx, s.cy - collar) * 57.3, cx = 110, cy = collar + len;
  const y0 = collar + 5, y1 = Math.max(y0 + 2, cy - 15), N = 9, sp = (y1 - y0) / N;
  const hot = p > .98 ? (over > 0 ? '#ff5a3a' : SUN) : null;
  let back = '', front = '';
  for (let i = 0; i < N; i++) {
    const y = y0 + i * sp, wob = i % 2 ? jit * .3 : -jit * .3;
    back += `M${f1(99 + wob)} ${f1(y + sp * .5)} Q110 ${f1(y - 1.5)} ${f1(121 + wob)} ${f1(y)} `;
    front += `M${f1(121 + wob)} ${f1(y)} Q110 ${f1(y + sp * .5 + 3)} ${f1(99 + wob)} ${f1(y + sp)} `;
  }
  const ballIn = !(s.rel >= 0 && s.rel < .45);
  const strike = s.rel >= 0 && s.rel < .15 ? -8 * (1 - s.rel / .15) : 0;
  return `<g>
    <rect x="96" y="18" width="28" height="34" rx="6" fill="#20262c" stroke="${INK}" stroke-width="2.5"/>
    <path d="M100 22 V48 M120 22 V48" stroke="#3a444d" stroke-width="2"/>
    ${impactBurst(s, 110, ballY, SUN)}
    ${ballIn ? golfBallSvg(110, ballY, 8) : ''}
    <g transform="rotate(${f1(lean)} 110 ${collar})">
      <path d="${PLUNGER_SPRING ? back : 'M' + back}" stroke="${INK}" stroke-width="4.5" fill="none" stroke-linecap="round" opacity=".9"/><path d="${PLUNGER_SPRING ? back : 'M' + back}" stroke="#7d8a93" stroke-width="2" fill="none" stroke-linecap="round"/>
      <rect x="107" y="${f1(ballY + 8 + strike)}" width="6" height="${f1(Math.max(4, cy - ballY - 16 - strike))}" rx="3" fill="url(#gChrome)" stroke="${INK}" stroke-width="2"/>
      <path d="${PLUNGER_SPRING ? front : 'M' + front}" stroke="${INK}" stroke-width="5.5" fill="none" stroke-linecap="round"/><path d="${PLUNGER_SPRING ? front : 'M' + front}" stroke="${hot || 'url(#gChrome)'}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <rect x="95" y="${collar - 3}" width="30" height="9" rx="3" fill="url(#gChrome)" stroke="${INK}" stroke-width="2.5"/>
      <g transform="translate(${f1(cx)} ${f1(cy)})">
        <rect x="-8" y="-16" width="16" height="6" rx="2" fill="url(#gChrome)" stroke="${INK}" stroke-width="2"/>
        <path d="M-24 -9 Q0 -14 24 -9 L26 8 Q0 18 -26 8 Z" fill="#e8413a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M-17 -6 V9 M-8 -8 V12 M1 -8.5 V12.5 M10 -8 V11.5 M18 -6 V9" stroke="#b42a24" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M-20 -6 Q-4 -10 14 -7" stroke="#fff" stroke-width="2.6" fill="none" opacity=".5" stroke-linecap="round"/>
      </g>
    </g>
    ${launchBall(s, 110, ballY, 8)}</g>`;
}
function knobJelly(s) {
  const sq = clamp(s.vel * .055, -.4, .4); const amp = (s.rel > 0 ? .2 * Math.exp(-s.rel * 4.5) : 0) + (RM || s.frz ? 0 : .025); /* (MOCK_KNOB_GPU) */
  const pts = []; const N = 26;
  for (let i = 0; i < N; i++) { const th = i / N * Math.PI * 2; const r = 21 * (1 + amp * Math.sin(3 * th + s.t * 13) + amp * .5 * Math.sin(5 * th - s.t * 9)); let x = Math.cos(th) * r * (1 - Math.abs(sq) * .35), y = Math.sin(th) * r * (1 + Math.abs(sq) * .55); if (y > 0) y *= .86; pts.push([x, y]); }
  let d = ''; for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N]; const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; d += i === 0 ? `M${f1(m[0])} ${f1(m[1])}` : ` Q${f1(a[0])} ${f1(a[1])} ${f1(m[0])} ${f1(m[1])}`; }
  const a = pts[0], b = pts[1]; d += ` Q${f1(a[0])} ${f1(a[1])} ${f1((a[0] + b[0]) / 2)} ${f1((a[1] + b[1]) / 2)}Z`;
  const tint = s.near && s.phase === 'back' ? '#ff8fc4' : MINT;
  return `<g transform="translate(${f1(s.cx)} ${f1(s.cy)}) rotate(${f1(s.tilt * .5)})">
    <ellipse cx="0" cy="19" rx="18" ry="4" fill="rgba(0,0,0,.25)"/>
    <path d="${d}" fill="${tint}" stroke="${INK}" stroke-width="3" stroke-linejoin="round" opacity=".95"/>
    <path d="${d}" fill="rgba(29,42,26,.16)" transform="translate(3 5) scale(.78)"/>
    <ellipse cx="-7" cy="-8" rx="6.5" ry="3.8" fill="#fff" opacity=".75" transform="rotate(-30 -7 -8)"/>
    <circle cx="7" cy="-11" r="2" fill="#fff" opacity=".8"/><circle cx="5" cy="6" r="2.4" fill="#fff" opacity=".45"/><circle cx="-6" cy="9" r="1.5" fill="#fff" opacity=".45"/></g>${impactBurst(s, 110, 44, PINK)}`;
}
/* ---- CLUBHEAD: top-down at address. Face rotates open going back and closes through impact, steered by the swipe ---- */
// ---- club heads, one per club, seen from above at address (face to the ball, crown/topline toward you).
// Woods: carbon/gloss crowns that shrink and deepen from driver to hybrid; irons: a thinning topline and more face showing as loft rises;
// wedges: satin teardrops with lots of face and deep grooves. Sizes are in the knob's local units (heel at about -24, face along y≈-9).
__SP.CLUBHEAD = () => ((() => {
  const W = { // woods: toe x, heel x, depth, face strip, crown style
    Dr: { tx: 33, hx: -26, D: 37, fh: 2.2, crown: 'carbon', badge: 'D' }, '3w': { tx: 28, hx: -24, D: 28, fh: 2.8, crown: 'gloss', badge: '3' },
    '5w': { tx: 25, hx: -23, D: 25, fh: 3.4, crown: 'gloss', badge: '5' }, '4h': { tx: 23, hx: -22, D: 20, fh: 4.4, crown: 'hybrid', badge: '4H' } };
  const crownFill = { carbon: 'url(#gCarbon)', gloss: 'url(#gCrown)', hybrid: 'url(#gHybrid)' };
  function wood(cl, hs) {
    const w = W[cl.id] || W['3w'], { tx, hx, D, fh } = w, mid = (hx + tx) / 2;
    const body = `M${hx} -8 Q${f1(mid)} -11.5 ${tx} -8.5 C${tx + 7} -6 ${tx + 6} ${f1(D - 14)} ${tx - 8} ${f1(D - 10)} C${f1(mid + 4)} ${f1(D - 6)} ${hx + 6} ${f1(D - 8)} ${hx - 3} ${f1(D * .45 - 6)} C${hx - 6} ${f1(D * .2 - 6)} ${hx - 4} -6 ${hx} -8Z`;
    const face = `M${hx + 2} -8.2 Q${f1(mid)} -11.7 ${tx - .5} -8.7 L${tx - 1.5} ${f1(-8.7 - fh)} Q${f1(mid)} ${f1(-11.7 - fh * 1.05)} ${hx + 3} ${f1(-8.2 - fh)}Z`;
    const crown = w.crown;
    return `
      <path d="${body}" fill="${crownFill[crown]}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      ${crown === 'carbon' ? `<path d="${body}" fill="url(#pWeave)" opacity=".55"/>` : ''}
      <path d="M${hx + 4} ${f1(D * .45 - 5)} C${hx + 7} ${f1(D - 9)} ${f1(mid + 2)} ${f1(D - 8)} ${tx - 8} ${f1(D - 12)}" stroke="#05080a" stroke-width="2.2" fill="none" opacity=".55"/>
      <path d="M${hx + 6} -1 Q${f1(mid - 4)} -6 ${f1(mid + 10)} -4" stroke="#fff" stroke-width="4.5" fill="none" opacity=".16" stroke-linecap="round"/>
      <ellipse cx="${f1(mid - 6)}" cy="${f1(D * .28 - 4)}" rx="${f1((tx - hx) * .16)}" ry="${f1(D * .12)}" fill="#fff" opacity=".1"/>
      <path d="${face}" fill="url(#gFace)" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M${hx + 1} -8.3 Q${f1(mid)} -11.6 ${tx - .5} -8.8" stroke="#eef3f6" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <path d="M${f1(mid - 1)} -6 l2 2.6 l2 -2.6" stroke="#fffaf0" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>`;
  }
  function iron(cl, hs) { // top-down at address: leading edge nearest the ball, the face laid back toward you by its loft, topline, then the sole; it all necks into the hosel at the heel
    const wedge = cl.loft >= 44, L = cl.loft, tx = wedge ? 27 : 28, hx = -22;
    const fh = 2 + 14 * Math.pow(clamp((L - 26) / 34, 0, 1), 1.15);       // face seen from above grows with loft: 5i a sliver … lob wedge mostly face
    const top = wedge ? 2.1 : 2.9 - (L - 26) * .05, fl = wedge ? 5 - (L - 46) * .08 : 8.5 - (L - 26) * .18; // topline thickness · sole showing behind it
    const lead = -14, y0 = lead + fh, yb = y0 + top + fl, tr = wedge ? 8 + (L - 46) * .25 : 5.5; // leading edge, topline, back of sole, toe roundness
    const hy = lead + fh * .5 + 1.5, nT = lead + 1.2, nB = yb - 1.5;            // hosel joins mid-heel; the neck spans the whole heel
    const body = `M${hx + 3} ${f1(nT)} L${f1(tx - tr)} ${f1(lead - .5)} C${f1(tx - tr * .3)} ${f1(lead - .6)} ${tx + 2} ${f1(lead + fh * .25)} ${tx + 1.5} ${f1(y0 - fh * .1)} C${tx + 3} ${f1(y0 + top)} ${tx + 2.5} ${f1(yb - 1)} ${tx - 7} ${f1(yb)} L${hx + 7} ${f1(yb - .6)} Q${hx + 1} ${f1(yb - 1)} ${hx + 2} ${f1(nB)} Q${hx - 1.5} ${f1(hy)} ${hx + 3} ${f1(nT)}Z`;
    const faceP = `M${hx + 3} ${f1(nT)} L${f1(tx - tr)} ${f1(lead - .5)} C${f1(tx - tr * .3)} ${f1(lead - .6)} ${tx + 2} ${f1(lead + fh * .25)} ${tx + 1.5} ${f1(y0 - fh * .1)} Q${tx + 1} ${f1(y0)} ${tx - 1} ${f1(y0)} L${hx + 3} ${f1(y0)} Q${hx + .5} ${f1((nT + y0) / 2)} ${hx + 3} ${f1(nT)}Z`;
    const n = Math.max(2, Math.round(fh / 1.5)), gr = Array.from({ length: n }, (_, i) => { const k = (i + .7) / (n + .4), y = lead + fh * (k * k * .35 + k * .65); return `M${hx + 7} ${f1(y)} L${f1(tx - 5 - (k < .3 ? tr * .35 : 0))} ${f1(y - .3)}`; }).join(' '); // spacing opens toward the topline (the face tilts toward you)
    const metal = wedge ? 'url(#gSatin)' : 'url(#gChrome)';
    return { hy, svg: `
      <path d="${body}" fill="${wedge ? '#9aa4ab' : '#8d99a1'}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      ${wedge ? '' : `<path d="M${hx + 9} ${f1(y0 + top + 2)} L${tx - 9} ${f1(y0 + top + 1.6)} Q${tx - 5} ${f1(y0 + top + fl * .5)} ${tx - 11} ${f1(yb - 2.4)} L${hx + 10} ${f1(yb - 3)}Z" fill="#5d6a73" opacity=".7"/><path d="M${f1(tx - 16)} ${f1(y0 + top + fl * .5)} h7" stroke="${PINK}" stroke-width="2" stroke-linecap="round"/>`}
      <path d="${faceP}" fill="${metal}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="${gr}" stroke="${wedge ? '#5f6b73' : '#7d8a93'}" stroke-width="${wedge ? 1.1 : .9}" stroke-linecap="round"/>
      <path d="M${hx + 5} ${f1(lead + .3)} L${f1(tx - tr)} ${f1(lead - .1)}" stroke="#fff" stroke-width="1.2" opacity=".6" stroke-linecap="round"/>
      <path d="M${hx + 3} ${f1(y0)} L${tx - 1} ${f1(y0)} Q${tx + 1.6} ${f1(y0)} ${tx + 1} ${f1(y0 + top)} L${hx + 2.5} ${f1(y0 + top)}Z" fill="${wedge ? '#d9dee1' : '#f4f7f9'}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M${hx + 4} ${f1(y0 + top * .4)} L${tx - 2} ${f1(y0 + top * .4)}" stroke="#fff" stroke-width="1" opacity=".9"/>
      <path d="${body}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
` };
  }
  function putter() { // a half-moon mallet, square to the ball: zero loft, so from above the face is just its milled top edge
    const hx = -22, tx = 26, F = -12, mid = 2, B = F + 21;
    const body = `M${hx + 1} ${F} L${tx - 2} ${F} Q${tx + 2} ${F} ${tx + 2} ${F + 4} C${tx + 2} ${F + 15} ${mid + 13} ${B} ${mid} ${B} C${mid - 13} ${B} ${hx} ${F + 15} ${hx} ${F + 4} Q${hx} ${F} ${hx + 1} ${F}Z`;
    const pocket = `M${hx + 7} ${F + 6} L${tx - 7} ${F + 6} C${tx - 6} ${F + 13} ${mid + 8} ${B - 4} ${mid} ${B - 4} C${mid - 8} ${B - 4} ${hx + 6} ${F + 13} ${hx + 7} ${F + 6}Z`;
    return { hy: F + 3, svg: `
      <path d="${body}" fill="#2b3238" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="${pocket}" fill="#3d464e" stroke="#151a1e" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M${hx + 3} ${F + 5} C${hx + 3} ${F + 12} ${mid - 9} ${B - 2} ${mid - 2} ${B - 1.5}" stroke="#fff" stroke-width="2" fill="none" opacity=".14" stroke-linecap="round"/>
      <path d="M${hx + 1} ${F} L${tx - 2} ${F} Q${tx + 2} ${F} ${tx + 2} ${F + 3.2} L${hx} ${F + 3.2} Q${hx} ${F} ${hx + 1} ${F}Z" fill="url(#gChrome)" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M${hx + 3} ${F + 1.1} L${tx - 2} ${F + 1.1}" stroke="#fff" stroke-width="1" opacity=".8" stroke-linecap="round"/>
      <path d="M${mid} ${F + 5} L${mid} ${B - 2.5}" stroke="#fffaf0" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M${mid} ${F + 5.5} L${mid} ${B - 3}" stroke="${PINK}" stroke-width="1.3" stroke-linecap="round"/>
      <circle cx="${mid - 11}" cy="${F + 11}" r="1.6" fill="#c9d3da" stroke="${INK}" stroke-width=".8"/><circle cx="${mid + 11}" cy="${F + 11}" r="1.6" fill="#c9d3da" stroke="${INK}" stroke-width=".8"/>
      <path d="M${hx + 2} ${F + 1.5} q-2 -.2 -3 2.4" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="${body}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
` };
  }
  return (cl, hs) => cl.putter ? putter() : cl.wood ? { hy: 1, svg: wood(cl, hs) } : iron(cl, hs);
})());
const PUTTER = { id: 'P', name: 'Putter', loft: 0, putter: 1 };
/* CLUB_CUE (Neil: the club should be as easy to hold at max as the slingshot): the clubhead gets the same 'you're there' feedback the other knobs have:
   a pulsing pink ring on the target (100% on a full shot, like the sling's pouch glow), and past 100% it shivers inside a red ring (the sling's overstretched rubber). false = no cue (v353) */
const CLUB_CUE = true;
function knobClub(s) {
  const cl = G.mode === 'putt' ? PUTTER : club(), hs = G.lefty ? -1 : 1, p = clamp(s.pull, -.3, P_MAX);
  const over = CLUB_CUE ? Math.max(0, p - 1) : 0, jit = over > 0 && !RM ? Math.sin(s.t * 70) * over * 18 : 0;
  const kind = cl.wood ? (cl.loft >= 20 ? 'hybrid' : 'wood') : cl.loft >= 44 ? 'wedge' : 'iron';
  const down = s.phase === 'down', back = s.phase === 'back';
  const waggle = s.phase === 'idle' && s.rel < 0 && !RM && !s.frz ? q4(Math.sin(s.t * 2.2) * Math.max(0, Math.sin(s.t * .55)) * 3) : 0;
  // open (toe away) on the way back; on the way down it rotates through square to a touch closed at the bottom
  const rot = back ? 24 * Math.min(1, s.prog) : down ? 24 * (1 - s.prog) - 7 * s.prog * s.prog : 0;
  const face = hs * rot + s.head * (down ? .9 : .6) + waggle;
  const sq = down ? clamp(Math.abs(s.vel) * .014, 0, .14) : 0;
  const ballY = 46, hit = s.rel >= 0 && s.rel < .45;
  const sc = 1, CH = CLUBHEAD(cl, hs), head = CH.svg, hy = CH.hy; // each club draws to its own size; hy = where its hosel sits
  const T = (dy, op) => `<g transform="translate(${f1(s.cx + jit * .15)} ${f1(s.cy + dy)}) scale(${hs} 1) rotate(${f1(face * hs)}) scale(${(sc * (1 + sq)).toFixed(3)} ${(sc * (1 - sq)).toFixed(3)})" opacity="${op}">`;
  const hx = cl.wood ? -26 : -22, y = hy, shaft = `<ellipse cx="4" cy="${cl.wood ? 12 : f1(y + 3)}" rx="${cl.wood ? 30 : 27}" ry="${cl.wood ? 14 : 9}" fill="#000" opacity=".18"/>
      <path d="M${hx - 3} ${f1(y)} L-56 ${f1(y + 11)}" stroke="${INK}" stroke-width="7.5" stroke-linecap="round"/><path d="M${hx - 3} ${f1(y)} L-56 ${f1(y + 11)}" stroke="url(#gShaft)" stroke-width="3.6" stroke-linecap="round"/><path d="M${hx - 6} ${f1(y + .3)} L-50 ${f1(y + 7.8)}" stroke="#fff" stroke-width="1" opacity=".7" stroke-linecap="round"/>
      <path d="M${hx - 5} ${f1(y - 3.5)} Q${hx} ${f1(y - 7)} ${hx + 5} ${f1(y - 4)} L${hx + 5} ${f1(y + 3)} Q${hx} ${f1(y + 5.5)} ${hx - 5} ${f1(y + 3.5)}Z" fill="${cl.wood ? '#262c33' : 'url(#gChrome)'}" stroke="${INK}" stroke-width="2"/><path d="M${hx - 8} ${f1(y - 2)} L${hx - 4} ${f1(y - 3.8)} L${hx - 3} ${f1(y + 3.6)} L${hx - 7} ${f1(y + 4.8)}Z" fill="${INK}"/><path d="M${hx - 7.4} ${f1(y - .8)} L${hx - 4.6} ${f1(y - 2)}" stroke="#c9d3da" stroke-width=".8"/>`;
  const ring = !CLUB_CUE || !back ? '' : over > .02 ? 'hot' : s.near ? 'near' : '', gy = cl.wood ? 4 : -6, gr = ring ? `<ellipse cx="2" cy="${gy}" rx="${f1(36 + Math.sin(s.t * 18) * 1.5)}" ry="${f1((cl.wood ? 25 : 17) + Math.sin(s.t * 18) * 1.2)}" fill="none" stroke="${ring === 'hot' ? '#e8352f' : PINK}" stroke-width="3" opacity=".8"/>` : '';
  const club1 = `${T(0, 1)}${gr}${shaft}${head}</g>`;
  const ghosts = down && Math.abs(s.vel) > 1.5 ? [14, 28].map((dy, i) => `${T(dy, (.3 - i * .13).toFixed(2))}<path d="M-24 -9 L26 -9 Q31 -8 30 1 Q28 12 2 13 Q-22 13 -26 3Z" fill="#fff"/></g>`).join('') : '';
  const aimArc = s.phase === 'idle' && s.rel < 0 ? `<path d="M88 30 Q110 20 132 30" fill="none" stroke="${SUN}" stroke-width="2.4" stroke-dasharray="3 4" stroke-linecap="round" opacity=".8"/>` : '';
  const ballAt = hit ? launchBall(s, 110, ballY, 7) : `${cl.wood && cl.loft < 16 ? `<ellipse cx="110" cy="${ballY + 1}" rx="3" ry="2.2" fill="${PINK}" stroke="${INK}" stroke-width="1.6"/>` : `<ellipse cx="111.5" cy="${ballY + 4}" rx="7" ry="2.6" fill="rgba(0,0,0,.25)"/>`}${golfBallSvg(110, ballY, 7)}`;
  const flash = s.rel >= 0 && s.rel < .12 ? `<ellipse cx="${f1(s.cx)}" cy="${f1(s.cy - 10)}" rx="26" ry="5" fill="#fff" opacity="${f1(1 - s.rel / .12)}"/>` : '';
  return `<g>${aimArc}${impactBurst(s, 110, ballY + 2, SUN)}${ballAt}${ghosts}${club1}${flash}</g>`;
}
/* ---- swing input ---- */
const SW = { phase: 'idle', vis: 0, visV: 0, vel: 0, rel: -1, tilt: 0, head: 0, q: 0, qShow: 0, pShow: 0, pts: [] };
/* pull <-> yards. Short-game shots (whose shortest shot is under 60% of the meter) use a knee: the shortest shot sits 60% of the way down,
   so even a little splash is a real pull, not a flick at the top; the rest of the range fills the bottom 40%. Full swings (shortest ~88%) and putts stay linear */
const KNEE = .6, kneeK = () => (SG_KNEE && SG_KNEE[G.mode]) || KNEE, kneeOn = () => G.mode !== 'putt' && dmin() / G.Feff < kneeK(); /* (SG_KNEE: a short-game shot's own knee) */
const pOfD = D => { const F = G.Feff; if (!kneeOn()) return D / F; const m = dmin(), KNEE = kneeK(); return D <= m ? KNEE * D / m : KNEE + (1 - KNEE) * (D - m) / (F - m || 1); };
const dOfP = p => { const F = G.Feff; if (!kneeOn()) return F * Math.min(p, 1) + F * Math.max(0, p - 1) * .6; const m = dmin(), KNEE = kneeK(); const d = p <= KNEE ? m * p / KNEE : m + (F - m) * (Math.min(p, 1) - KNEE) / (1 - KNEE); return d + F * Math.max(0, p - 1) * .6; };
const pStar = () => clamp(pOfD(G.D), 0, 1);
/* PULL_FROM_HOME (Neil: 'all the swing controls should be the same' to pull to max): the finger travel to 100% is measured from the knob's resting spot,
   not from wherever the finger landed on its art, so every control (and any part of it you grab: a club's head or grip, the sling's pouch) takes the same pull.
   false = from the touch point (v353: an iron's head sits above the knob's centre, so grabbing it took a longer pull than the slingshot's pouch) */
const PULL_FROM_HOME = true;
const PULL_REACH = true; /* Neil 17 Nov (v405): "still harder to get max power with the golf club control than the slingshot": a driver's big head sits BELOW the knob's resting spot, so a finger on it started lower and PULL_FROM_HOME's fixed pull ran past the bottom of the screen (100% out of reach). Now the pull is never longer than the room left under the finger: grab anywhere, 100% is at the same spot near the bottom (14 px up) at worst; a grab at or above the resting spot is unchanged. false = as v404 */
const pullFrom = y => { if (!PULL_FROM_HOME) return y; const d = dial.getBoundingClientRect(); return d.height > 0 ? d.top + d.height * HOME / 220 : y; };
let lastTickSide = 0;
const swOther = e => (SW.phase === 'back' || SW.phase === 'down') && e.pointerId !== SW.id; /* SW_ONE (v3.89): a finger that isn't the swing's */
__SP.$77ebc744 = () => { dial.addEventListener('pointerdown', e => {
  if (swOther(e) && dial.hasPointerCapture(SW.id)) { e.preventDefault(); return; } /* SW_ONE (the swing's finger still down) */
  caddieSync(); /* CADDIE_SLICE: a swing starts on the final pick */
  if ((G.view !== 'swing' && G.view !== 'aim') || !$('#result').hidden) return;
  aimDrag = null;
  audioInit(); e.preventDefault();
  dial.setPointerCapture(e.pointerId);
  const r = RECT.app;
  Object.assign(SW, { phase: 'back', id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: performance.now(), max: 0, pts: [{ x: e.clientX, y: e.clientY, t: performance.now(), p: 0 }], pullPx: PULL_REACH ? clamp(Math.min(clamp(r.bottom - pullFrom(e.clientY) - 14, 105, 190), r.bottom - e.clientY - 14), 60, 190) : clamp(r.bottom - pullFrom(e.clientY) - 14, 105, 190), rel: -1, q: 0, vis: 0, fp: 0, tm: performance.now(), tTop: performance.now(), lowY: null, tLow: performance.now() });
  lastTickSide = 0; app.classList.add('swinging'); AV.focus(true); setTimeout(measure, 300); $('#coach').classList.add('off'); trailReset();
});
};
__SP.$4c3b255f = () => { dial.addEventListener('pointermove', e => {
  if (SW.phase !== 'back' && SW.phase !== 'down') return; if (swOther(e)) return; /* SW_ONE */
  const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
  for (const c of (ev.length ? ev : [e])) swingSample(c.clientX, c.clientY, performance.now());
  if (STRIKE_ONCE && SW.hit) { const h = SW.hit; SW.hit = null; impact(h[0], h[1]); } /* STRIKE_ONCE: one strike a swing, with the last sample past the line: the very values the last of the old repeated strikes used */
});
};
// METER_RATE: backswing fill per second at most (set per shot type)
function advanceMeter(t) {
  const dt = Math.max(0, (t - (SW.tm || t)) / 1000); SW.tm = t;
  SW.vis = Math.min(SW.fp ?? 0, SW.vis + METER_RATE * dt);
  const side = Math.sign(SW.vis - pStar()); if (lastTickSide && side !== lastTickSide && SW.max > .1) { sfx('tick'); buzz(8); } lastTickSide = side || lastTickSide;
  if (SW.vis > SW.max + 1e-4) { SW.max = SW.vis; SW.tTop = t; }
}
function swingSample(x, y, t) {
  const p = clamp((y - SW.y0) / SW.pullPx, 0, P_MAX);
  SW.pts.push({ x, y, t, p }); trailPush(x, y, SW.phase);
  SW.tilt = clamp((x - SW.x0) * .35, -16, 16);
  if (SW.phase === 'back') {
    SW.fp = p; advanceMeter(t);
    if (SW.lowY == null || y > SW.lowY) { SW.lowY = y; SW.lowX = x; SW.tLow = t; }
    if (SW.max > .12 && SW.lowY - y > 9) {
      // backswing time = until the meter topped out; downswing clock starts when the thumb left the bottom
      SW.tb = Math.max(120, SW.tTop - SW.t0); SW.tLeave = Math.max(SW.tLow, SW.tTop); SW.ideal = clamp(SW.tb / TEMPO, 55, 450);
      SW.phase = 'down'; sfx('whoosh');
    }
  } else {
    SW.vis = Math.min(p, SW.max);
    SW.q = (t - SW.tLeave) / SW.ideal;
    if (y <= SW.y0) { const a = SW.pts[SW.pts.length - 2]; const f = a && a.y !== y ? clamp((a.y - SW.y0) / (a.y - y), 0, 1) : 1; if (STRIKE_ONCE) SW.hit = [a ? lerp(a.t, t, f) : t, x]; else impact(a ? lerp(a.t, t, f) : t, x); } /* STRIKE_ONCE: noted; struck once the event's samples are all in */
  }
}
function endSwing(e) { if (swOther(e)) return; /* SW_ONE */
  if (SW.phase === 'back') { cancelSwing(SW.max > .05 ? 'Flick back up to hit!' : null); return; }
  if (SW.phase !== 'down') return;
  const now = performance.now(), recent = SW.pts.filter(p => now - p.t < 60); const a = recent[0], b = SW.pts[SW.pts.length - 1];
  const v = a && b && b.t > a.t ? (a.y - b.y) / (b.t - a.t) : 0;
  const total = SW.lowY - SW.y0, left = b.y - SW.y0, prog = total > 0 ? 1 - left / total : 0;
  if (prog >= .88 && v > .8) { const dt = left / v; const vx = a && b.t > a.t ? (b.x - a.x) / (b.t - a.t) : 0; impact(b.t + dt, b.x + vx * dt); }
  else { cancelSwing(SW.max > .08 ? 'Swing reset' : null); buzz(12); }
}
__SP.$ee262a4e = () => { dial.addEventListener('pointerup', endSwing);
};
__SP.$524acf18 = () => { dial.addEventListener('pointercancel', e => { if (!swOther(e)) cancelSwing(); }); /* SW_ONE */
};
function cancelSwing(msg) { AV.focus(false); if (SW.max > .05) AV.setMood('nervous', 1.4); SW.phase = 'idle'; SW.visV = 0; app.classList.remove('swinging'); if (msg) { const c = $('#coach'); c.textContent = msg; c.classList.remove('off'); setTimeout(() => c.classList.add('off'), 1800); } trailFade(); }
function impact(tImpact, xImpact) {
  const td = Math.max(40, tImpact - SW.tLeave), ratio = SW.tb / td;
  const dy = Math.max(20, SW.lowY - SW.y0);
  const thD = Math.atan2(xImpact - SW.lowX, dy) * 180 / Math.PI;
  const thB = Math.atan2(SW.lowX - SW.x0, dy) * 180 / Math.PI;
  const curveDeg = .6 * thD - .4 * thB;
  SW.phase = 'release'; SW.rel = 0; SW.visV = -9; SW.q = td / SW.ideal; AV.focus(false);
  app.classList.remove('swinging');
  if (G.firstSwing) { G.firstSwing = false; store.set('swung', true); }
  sfx('thwack'); buzz(25); G.shake = RM ? 0 : .35;
  const wob = markWobble(trailPts); trailLabel = pathLabel(curveDeg); trailSub = [pathKind(curveDeg), wob.word].filter(Boolean).join(' · ').toUpperCase(); trailHold = 2.8; G.lastSwing = { pts: trailPts.slice(), curveDeg, q: td / SW.ideal, wob };
  launch({ p: SW.max, ratio, curveDeg });
  trailFade();
}
// wobble = how far each sample strays from its own local average, measured across the swipe direction.
// Big slow drift is the path angle; this is the hand shake on top of it.
function markWobble(pts) {
  let sum = 0, n = 0;
  for (const ph of ['back', 'down']) {
    const seg = pts.filter(p => p.ph === ph); seg.forEach(p => p.w = 0); if (seg.length < 5) continue;
    const a = seg[0], b = seg[seg.length - 1], L = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / L, ny = (b.x - a.x) / L;
    const d = seg.map(p => (p.x - a.x) * nx + (p.y - a.y) * ny);
    seg.forEach((p, i) => { let s0 = 0, c = 0; for (let j = Math.max(0, i - 3); j <= Math.min(seg.length - 1, i + 3); j++) { s0 += d[j]; c++; } p.w = Math.abs(d[i] - s0 / c) / PR; if (ph === 'down') { sum += p.w * p.w; n++; } });
  }
  const rms = n ? Math.sqrt(sum / n) : 0;
  return { rms, word: rms < .9 ? 'smooth' : rms < 2 ? 'wobbly' : 'shaky' };
}
const wobCol = w => w < 1.1 ? SUN : w < 2.4 ? '#ffa53d' : '#ff5a3d';
function pathLabel(deg) { const a = Math.round(Math.abs(deg)); return Math.abs(deg) < 1.6 ? 'STRAIGHT' : `${a}° ${deg > 0 ? 'RIGHT' : 'LEFT'}`; }
// golf terms: in-to-out swings out toward the player's trail side (right for a righty), and draws the ball
function pathKind(deg) { if (Math.abs(deg) < 1.6) return ''; return (deg > 0) !== G.lefty ? 'in‑to‑out · draw' : 'out‑to‑in · fade'; }
function buzz(ms) { if (BOOT.on) return; try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} }
/* ---- finger trail ---- */
__SP.trail = () => ($('#trail'));
__SP.tctx = () => (trail.getContext('2d'));
let trailPts = [], trailAlpha = 0, trailFading = false, trailHold = 0, trailLabel = '', trailSub = '';
const TRAIL_LAZY = true; /* v1.54: on, the backing made ahead (TRAIL_ARM), not at touch-down. v1.53 (Neil 19 Dec): the full-screen finger-trail canvas holds a 0 x 0 backing while no trail is drawn (it was app size x PR all the time, ~5 MB at PR 2): sized as a swing starts, freed once the trail has faded and its last clear is shown. The same canvas size while it draws, the same strokes. false = as v1.52 */
function sizeTrail() { const r = RECT.app; if (TRAIL_LAZY && !trail._on) { if (trail.width || trail.height) trail.width = trail.height = 0; trail._k = null; return; } /* TRAIL_LAZY: not drawing: no backing (sized when a swing starts) */ trail.width = r.width * PR; trail.height = r.height * PR; trail._k = null; /* resizing wipes the canvas: draw it again */ }
const TRAIL_ARM = { calm: .3, ric: 300 }; /* v1.54 TRAIL_LAZY: the backing is made once the swing has been possible and calm for calm s (in an idle callback, at most ric ms later), not at touch-down */
const TRAIL_LONG = { full: 1, power: 1, punch: 1 }; /* v1.54 TRAIL_LAZY: after these shots the backing goes while the ball flies (the next swing is a walk away); the short game keeps it */
function trailCan() { return !BOOT.on && !!G.ball && (G.view === 'swing' || G.view === 'aim') && SW.phase === 'idle' && !HOLESYS.busy && !app.classList.contains('flying') && !app.classList.contains('droning') && !app.classList.contains('atHome'); } /* TRAIL_LAZY: a swing is possible now */
function trailGone() { return BOOT.on || HOLESYS.busy || app.classList.contains('droning') || app.classList.contains('atHome') || ((G.view === 'flight' || G.view === 'result') && !!TRAIL_LONG[G.mode]); } /* TRAIL_LAZY: no swing soon */
function trailArm() { if (!TRAIL_LAZY || trail._on) return; trail._on = true; sizeTrail(); tctx.clearRect(0, 0, 1, 1); } /* TRAIL_LAZY: size the canvas and make its backing (the clear makes it now) */
function trailFree() { if (!TRAIL_LAZY) return; trail._calm = 0; if (!trail._on) return; trail._on = false; sizeTrail(); } /* TRAIL_LAZY: 0 x 0 */
function trailWatch(dt) { /* TRAIL_LAZY, each play frame with no trail on screen: arm once calm, free once not needed soon */
  if (trail._on) { if (SW.phase !== 'back' && SW.phase !== 'down' && trailGone()) trailFree(); return; }
  if (!trailCan()) { trail._calm = 0; return; } trail._calm = (trail._calm || 0) + dt; if (trail._calm < TRAIL_ARM.calm || trail._ric) return;
  if (typeof requestIdleCallback === 'function') { trail._ric = 1; requestIdleCallback(() => { trail._ric = 0; if (!trail._on && trailCan()) trailArm(); }, { timeout: TRAIL_ARM.ric }); } else trailArm(); }
function trailReset() { if (TRAIL_LAZY && !trail._on) { trail._on = true; sizeTrail(); tctx.clearRect(0, 0, 1, 1); trail._late = (trail._late || 0) + 1; } /* TRAIL_LAZY: a safety net only since v1.54 (TRAIL_ARM made it already); trail._late counts these */ trailPts = []; trailAlpha = 1; trailFading = false; trailHold = 0; trailLabel = ''; trailSub = ''; }
function trailPush(x, y, ph) { const r = RECT.app; trailPts.push({ x: (x - r.left) * PR, y: (y - r.top) * PR, ph }); }
function trailFade() { trailFading = true; }
let trailDirty = false;
/* TRAIL_FAST (gp611): while the swing trail fades (every frame for a second or so after the strike) it was redrawn with the trail's highest and lowest points and its
   downswing points worked out again from scratch, several times a frame. They only change when a point is added, so they are kept per trail (same numbers, same points). false = as v611 */
const TRAIL_FAST = true;
function trailDer() { const c = trail._d; if (c && c.p === trailPts && c.n === trailPts.length) return c; let hi = Infinity, lo = -Infinity; const dn = []; /* TRAIL_FAST: Math.min/max pairwise = the same as over the whole list */
  for (const p of trailPts) { hi = Math.min(hi, p.y); lo = Math.max(lo, p.y); if (p.ph === 'down') dn.push(p); } return (trail._d = { p: trailPts, n: trailPts.length, hi, lo, dn }); }
function drawTrail(dt) {
  const live = trailAlpha > 0 && trailPts.length > 1; if (live !== trail._live) { trail.style.visibility = live ? 'visible' : 'hidden'; trail._live = live; }
  if (TRAIL_LAZY && live && !trail._on) { trail._on = true; sizeTrail(); } /* TRAIL_LAZY (a safety: a trail to draw has its backing) */
  if (!trailDirty && !live) { if (TRAIL_LAZY) trailWatch(dt); /* TRAIL_LAZY (v1.54): made ahead when calm, let go when not needed soon */ return; }
  const was = trailAlpha > 0 && trailPts.length > 1;
  if (trailFading) { if (trailHold > 0) trailHold -= dt; else trailAlpha = Math.max(0, trailAlpha - dt * (trailLabel ? 1.4 : 2.2)); }
  trailDirty = was;
  const K = trail._k; if (K && K[0] === trailPts && K[1] === trailPts.length && K[2] === trailAlpha && K[3] === trailLabel && K[4] === trailSub) return; /* the canvas already shows exactly this (e.g. the 2.8 s label hold): no redraw */
  trail._k = [trailPts, trailPts.length, trailAlpha, trailLabel, trailSub];
  const TD = TRAIL_FAST ? trailDer() : null; /* TRAIL_FAST */
  tctx.clearRect(0, 0, trail.width, trail.height);
  if (trailAlpha <= 0 || trailPts.length < 2) return;
  tctx.globalAlpha = trailAlpha; tctx.lineCap = tctx.lineJoin = 'round';
  const seg = ph => { tctx.beginPath(); let started = false; trailPts.forEach(p => { if (p.ph !== ph) return; started ? tctx.lineTo(p.x, p.y) : tctx.moveTo(p.x, p.y); started = true; }); };
  seg('back'); tctx.setLineDash([5 * PR, 5 * PR]); tctx.strokeStyle = 'rgba(255,250,240,.9)'; tctx.lineWidth = 2.2 * PR; tctx.stroke(); tctx.setLineDash([]);
  if (trailLabel) { // straight guide from the start point, so the drift reads at a glance
    const p0 = trailPts[0], hi = TD ? TD.hi : Math.min(...trailPts.map(p => p.y)), lo = TD ? TD.lo : Math.max(...trailPts.map(p => p.y));
    tctx.beginPath(); tctx.moveTo(p0.x, hi - 30 * PR); tctx.lineTo(p0.x, lo + 10 * PR); tctx.setLineDash([3 * PR, 6 * PR]); tctx.strokeStyle = 'rgba(255,250,240,.75)'; tctx.lineWidth = 2 * PR; tctx.stroke(); tctx.setLineDash([]);
  }
  seg('down'); tctx.strokeStyle = INK; tctx.lineWidth = 7.5 * PR; tctx.stroke();
  if (trailLabel) { const dn = TD ? TD.dn : trailPts.filter(p => p.ph === 'down'); tctx.lineWidth = 3.8 * PR; for (let i = 1; i < dn.length; i++) { tctx.beginPath(); tctx.moveTo(dn[i - 1].x, dn[i - 1].y); tctx.lineTo(dn[i].x, dn[i].y); tctx.strokeStyle = wobCol(Math.max(dn[i].w || 0, dn[i - 1].w || 0)); tctx.stroke(); } }
  else { tctx.strokeStyle = SUN; tctx.lineWidth = 3.8 * PR; tctx.stroke(); }
  if (trailLabel) {
    const down = TD ? TD.dn : trailPts.filter(p => p.ph === 'down'), e = down[down.length - 1] || trailPts[trailPts.length - 1], a = down[Math.max(0, down.length - 4)] || e;
    const ang = Math.atan2(e.y - a.y, e.x - a.x); tctx.beginPath(); tctx.moveTo(e.x + Math.cos(ang) * 12 * PR, e.y + Math.sin(ang) * 12 * PR);
    tctx.lineTo(e.x + Math.cos(ang + 2.4) * 10 * PR, e.y + Math.sin(ang + 2.4) * 10 * PR); tctx.lineTo(e.x + Math.cos(ang - 2.4) * 10 * PR, e.y + Math.sin(ang - 2.4) * 10 * PR); tctx.closePath();
    tctx.fillStyle = SUN; tctx.strokeStyle = INK; tctx.lineWidth = 2.5 * PR; tctx.fill(); tctx.stroke();
    tctx.font = `${17 * PR}px "Luckiest Guy", "Arial Rounded MT Bold", sans-serif`; tctx.textAlign = 'center'; tctx.lineJoin = 'round';
    const lx = clamp(e.x, 60 * PR, trail.width - 60 * PR), ly = (TD ? TD.hi : Math.min(...trailPts.map(p => p.y))) - 42 * PR;
    tctx.lineWidth = 6 * PR; tctx.strokeStyle = INK; tctx.strokeText(trailLabel, lx, ly); tctx.fillStyle = trailLabel === 'STRAIGHT' ? MINT : '#fff'; tctx.fillText(trailLabel, lx, ly);
    if (trailSub) { tctx.font = `${12 * PR}px "Luckiest Guy", "Arial Rounded MT Bold", sans-serif`; tctx.lineWidth = 4.5 * PR; tctx.strokeText(trailSub, lx, ly + 17 * PR); tctx.fillStyle = trailSub.endsWith('SMOOTH') ? MINT : wobCol(trailSub.endsWith('WOBBLY') ? 2 : 3); tctx.fillText(trailSub, lx, ly + 17 * PR); }
  }
  tctx.globalAlpha = 1;
}
/* ---- dial frame update ---- */
const KNOB_MORPH = true; /* perf3: the dial knob's new markup (every frame of a swing) is parsed off-screen and, when it has the same elements as what's shown, only the attributes and text that changed are copied over: no live elements thrown away and rebuilt (same drawing). Different shape: replaced as before. false = innerHTML every change, as before */
function morphSVG(el, html) { const T = morphSVG.t || (morphSVG.t = document.createElementNS('http://www.w3.org/2000/svg', 'g')); T.innerHTML = html;
  const same = (a, b) => { if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) return false; const A = a.childNodes, B = b.childNodes; if (A.length !== B.length) return false; for (let i = 0; i < A.length; i++) if (!same(A[i], B[i])) return false; return true; };
  { const A = el.childNodes, B = T.childNodes; if (!A.length || A.length !== B.length) return false; for (let i = 0; i < A.length; i++) if (!same(A[i], B[i])) return false; }
  const patch = (o, n) => { if (n.nodeType !== 1) { if (o.data !== n.data) o.data = n.data; return; }
    const NA = n.attributes, OA = o.attributes; for (let i = 0; i < NA.length; i++) { const x = NA[i]; if (o.getAttributeNS(x.namespaceURI, x.localName) !== x.value) o.setAttributeNS(x.namespaceURI, x.name, x.value); }
    for (let i = OA.length - 1; i >= 0; i--) { const x = OA[i]; if (!n.hasAttributeNS(x.namespaceURI, x.localName)) o.removeAttributeNS(x.namespaceURI, x.localName); }
    const oc = o.childNodes, nc = n.childNodes; for (let i = 0; i < nc.length; i++) patch(oc[i], nc[i]); };
  const oc = el.childNodes, nc = T.childNodes; for (let i = 0; i < nc.length; i++) patch(oc[i], nc[i]); return true; }
const KNOB_FAST = true; /* perf548: the knob's markup changes on most frames (a swing, and the idle sway and blinks), and KNOB_MORPH parsed all of it off-screen each time to find the one or two values that moved (~1 ms of a frame's script on this desktop). Now the markup is split into its tags' quoted attribute values and the rest (its skeleton: the same elements, attribute names and text); while the skeleton is the one on screen, only the values that differ are written onto the live attributes: the same writes KNOB_MORPH makes, the same DOM. Another skeleton, or markup with '&' or '<!', goes the KNOB_MORPH way as before. false = as v548 */
/* KF_LAST (gp611): KNOB_FAST compared each new value with the live attribute (a DOM read per value, ~80 a frame). Only renderDial writes the knob, so the values it wrote last time are
   what's on screen: they are compared in script instead and only the ones that differ are written, as before. false = as v611 */
const KF_LAST = true;
const KF = { el: null, skel: null, nodes: null, first: null, n: 0, vals: null }, KF_TAG = /<(\/?)([^\s\/>!]+)([^>]*)>/g, KF_ATT = /([^\s="]+)\s*=\s*"([^"]*)"/g, KF_SAFE = /^[^"=]*$/;
function kfTok(html) { if (html.indexOf('&') >= 0 || html.indexOf('<!') >= 0) return null; let skel = '', last = 0; const vals = [], at = [], names = []; /* KNOB_FAST: (skeleton, values in document order, [element index, attribute name] per value) */
  KF_TAG.lastIndex = 0; for (let m; (m = KF_TAG.exec(html));) { skel += html.slice(last, m.index); last = KF_TAG.lastIndex; if (m[1]) { skel += m[0]; continue; } const ei = names.length; names.push(m[2].toLowerCase()); skel += '<' + m[2];
    const a = m[3]; let la = 0; KF_ATT.lastIndex = 0; for (let q; (q = KF_ATT.exec(a));) { const gap = a.slice(la, q.index); if (!KF_SAFE.test(gap)) return null; skel += gap + q[1] + '=""'; la = KF_ATT.lastIndex; vals.push(q[2]); at.push(ei, q[1]); } if (!KF_SAFE.test(a.slice(la))) return null; skel += a.slice(la) + '>'; }
  skel += html.slice(last); return { skel, vals, at, names }; }
const KF_SPLIT = true; /* perf810: see kfTokS. false = as v810 */
const KFS = { segs: null, T: null };
function kfTokS(html) { /* KF_SPLIT: kfTok, but when only the quoted values changed since the last full tokenisation (the pieces between the quotes all equal), its skeleton / element list with the new values: what kfTok would return */
  const s = html.split('"'), C = KFS, T0 = C.T;
  if (T0 && s.length === C.segs.length) { const S0 = C.segs; let ok = true; for (let i = 0; i < s.length; i += 2) if (s[i] !== S0[i]) { ok = false; break; }
    if (ok) { const n = T0.vals.length, vals = new Array(n); for (let k = 0; k < n; k++) { const v = s[2 * k + 1]; if (v.indexOf('<') >= 0 || v.indexOf('>') >= 0 || v.indexOf('&') >= 0) { ok = false; break; } vals[k] = v; } if (ok) return { skel: T0.skel, vals, at: T0.at, names: T0.names }; } }
  const T = kfTok(html); C.T = null; C.segs = null; if (T && s.length === 2 * T.vals.length + 1) { let ok = true; for (let k = 0; k < T.vals.length; k++) if (s[2 * k + 1] !== T.vals[k]) { ok = false; break; } if (ok) { C.T = T; C.segs = s; } } /* (kept only when every quote pair is exactly one attribute value) */
  return T; }
function kfBind(el, T) { KF.el = el; KF.skel = null; KF.nodes = null; if (!T) return; /* KNOB_FAST: after a full update, each value's live attribute (checked: the element's name, the attribute there, its value) */
  const E = el.getElementsByTagName('*'); if (E.length !== T.names.length) return; for (let i = 0; i < E.length; i++) if (E[i].nodeName.toLowerCase() !== T.names[i]) return;
  const nodes = [], seen = new Set(); for (let i = 0; i < T.vals.length; i++) { const nd = E[T.at[2 * i]].getAttributeNode(T.at[2 * i + 1]); if (!nd || nd.value !== T.vals[i] || seen.has(nd)) return; seen.add(nd); nodes.push(nd); }
  KF.skel = T.skel; KF.nodes = nodes; KF.first = el.firstChild; KF.n = el.childNodes.length; KF.vals = T.vals; } /* (KF_LAST: the values now on screen, checked above) */
const KF_SA = false; /* (main, release v869: off; its gain didn't reproduce) */ /* perf-ui: KNOB_FAST's writes go through el.setAttribute(name, value) rather than the Attr node's value setter: one in-page microbench at 4x CPU (with v868's :has() rules) had Attr.value at ~18 us a write against ~0.7 us for setAttribute, but a later run on a quieter box did not reproduce it (both under ~3 us), so expect little; setAttribute changes the same Attr in place: the same DOM, the same drawing. false = as v868 */
__SP.kfW = () => (KF_SA ? (a, v) => { a.ownerElement.setAttribute(a.name, v); } : (a, v) => { a.value = v; });
function kfPatch(el, T) { if (!T || KF.el !== el || !KF.nodes || KF.skel !== T.skel || el.firstChild !== KF.first || el.childNodes.length !== KF.n) return false; const N = KF.nodes, V = T.vals; if (KF_LAST && KF.vals && KF.vals.length === V.length) { const L = KF.vals; for (let i = 0; i < V.length; i++) if (L[i] !== V[i]) kfW(N[i], V[i]); } else for (let i = 0; i < V.length; i++) if (N[i].value !== V[i]) kfW(N[i], V[i]); KF.vals = V; return true; } /* (KF_SA: kfW) */ /* KNOB_FAST: the same skeleton: changed values only */
const DIAL_CHEV_KEEP = true; /* perf3: the dial's idle chevrons are three kept <path>s whose d/opacity change, not markup re-parsed every step (same drawing). false = rebuilt with innerHTML, as before */
__SP.DC = () => ({ knob: null, chev: null, attrs: new Map() });
function setA(el, k, v) { let m = DC.attrs.get(el); if (!m) DC.attrs.set(el, m = {}); if (m[k] !== v) { el.setAttribute(k, v); m[k] = v; } }
function badgeOut(ps) { /* TGT_BADGE.out (Neil 11-24, placement c): the badge sits outside the rim, beyond the cup, its inner edge out units past the track's outer edge whatever its angle; above amax degrees it slides back along the rim (clear of the shot-type tab on top of the dial) */
  const a = clamp(pAng(ps), TGT_BADGE.amin || 0, TGT_BADGE.amax || 360), r = a * Math.PI / 180, c = Math.abs(Math.cos(r)), s = Math.abs(Math.sin(r)), ex = c * 11 + 13.4; /* the badge's half-extent along the radius: a pill (46 x 24, round ends, plus its ink) */
  return pt(a, RA + 5 + TGT_BADGE.out + ex); }
/* DIAL_HIDE (gp611, real-play fps): from the strike until the next address the swing dial is slid off the bottom of the screen (#bottom translateY(135%) under
   flying / previewing / resulting), but renderDial still rebuilt the knob's drawing and wrote the meters every frame (and the page restyled them). Once that slide has
   finished and the dial sits wholly below the screen (checked once, by its box; any new slide of #bottom ends it), and the swing is idle, only the dial's clock and springs
   run on (the same steps, so it comes back exactly where it would have been) and nothing is written. Every write is "make it match the state", so the first frame it can
   be seen again draws the same dial as v611. false = as v611 */
const DIAL_HIDE = true;
__SP.DH = () => ({ h: false, b: $('#bottom'), run: 0 });
__SP.$b6116971 = () => { if (DIAL_HIDE && DH.b) { const B = DH.b, on = e => { if (e.target === B) DH.run++; }, off = e => { if (e.target === B) DH.run = Math.max(0, DH.run - 1); }; B.addEventListener('transitionrun', on); B.addEventListener('transitionend', off); B.addEventListener('transitioncancel', off); }
}; /* DIAL_HIDE: #bottom's own slides, counted from their events (no per-frame style flush) */
function dialHidden() { /* DIAL_HIDE */
  const c = app.classList; if (!(c.contains('flying') || c.contains('previewing') || c.contains('resulting') || (DIAL_PARK && c.contains('droning')))) { DH.h = false; return false; } /* (DIAL_PARK: the fly-over parks #bottom below the screen too) */
  if (!DH.b || DH.run > 0) { DH.h = false; return false; } /* sliding (either way): drawn as before */
  if (DH.h) return true; if (DIAL_LAZY) { DH.ask = true; return false; } /* DIAL_LAZY: measured at the next frame's top */
  const r = dial.getBoundingClientRect(), A = app.getBoundingClientRect(); DH.h = r.height > 0 && r.top >= A.bottom + 48; return DH.h; } /* (+48 px: room for anything the knob draws above its box) */
const KG = { on: false, div: null, svg: null, g: null, div2: null, svg2: null, h: null, k: -1, a: null, box: '', mv: [] }; /* MOCK_KNOB_GPU */
__SP.KG_MOT = () => ([ /* MOCK_KNOB_GPU: each knob's idle motion as a transform of its layer (u: dial units of the 220 viewBox): [period s, samples, f(t) -> keyframe, uses the pivot] */
  [2 * Math.PI / 2.4, 64, t => ({ translate: `0px ${(Math.sin(t * 2.4) * 1.2 / 2.2).toFixed(4)}%` }), false], /* Critter: its bob (v830: the same sine, in 0.3-unit steps) */
  [2 * Math.PI / 1.7, 64, t => ({ translate: `0px ${(Math.sin(t * 1.7) * .6 / 2.2).toFixed(4)}%` }), false], /* Slingshot: the whole knob bobs half the sag (v830: the rubber sags, frame and pouch still) */
  null, /* Plunger: no idle motion */
  [2 * Math.PI / 13, 32, t => ({ translate: `0px ${(Math.sin(t * 13) * .5 / 2.2).toFixed(4)}%` }), false], /* Jelly: a quick half-unit jiggle (v830: its outline wobbles). (A squash or a turn isn't run by the compositor here: the layer repainted every frame) */
  'v830' /* Clubhead: left as v830 (its waggle is a turn, and a turning layer repainted every frame: worse than v830's few steps a second) */ ]);
function kgpu(st) { /* MOCK_KNOB_GPU: true when it drew the knob (idle on its own layer) */
  const L = DCA.layers, on = !!L && !RM && SW.phase === 'idle' && st.rel < 0 && !st.mood && KG_MOT[G.knob] !== 'v830';
  if (!on) { if (KG.on) { KG.on = false; for (const n of KG.mv) dial.appendChild(n); KG.mv = []; KG.div.style.display = 'none'; KG.div2.style.display = 'none'; KG.div.style.transformOrigin = ''; if (KG.a) { KG.a.cancel(); KG.a = null; } KG.k = -1; KG.h = null; DC.knob = null; } return false; } /* (what sat above the knob goes back, in order) */
  if (!KG.div) { const d = document.createElement('div'); d.className = 'dialLayer knobLayer'; d.setAttribute('aria-hidden', 'true'); const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 220 220'); s.setAttribute('overflow', 'visible'); const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); s.appendChild(g); d.appendChild(s); L.chev.before(d); KG.div = d; KG.svg = s; KG.g = g; const d2 = document.createElement('div'); d2.className = 'dialLayer knobTop'; d2.setAttribute('aria-hidden', 'true'); const s2 = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s2.setAttribute('viewBox', '0 0 220 220'); s2.setAttribute('overflow', 'visible'); d2.appendChild(s2); L.chev.before(d2); KG.div2 = d2; KG.svg2 = s2; } /* (a second, still layer over it: what the dial drew above the knob) */ /* between the dial and the chevrons, as the knob sat in v830 */
  const c = L.chev.style, box = c.left + c.top + c.width + c.height; if (box !== KG.box) { KG.box = box; for (const e of [KG.div, KG.div2]) { const d = e.style; d.left = c.left; d.top = c.top; d.width = c.width; d.height = c.height; } }
  if (!KG.on) { KG.on = true; KG.div.style.display = ''; KG.div2.style.display = ''; elKnob.innerHTML = ''; DC.knob = null; for (let n = elKnob.nextSibling; n;) { const nx = n.nextSibling; KG.mv.push(n); KG.svg2.appendChild(n); n = nx; } } /* everything drawn above the knob in the dial (target badge, cup and ball, the aim veil) moves to the still layer above it, in the same order: the same stacking as v830 */
  if (KG.k !== G.knob) { KG.k = G.knob; if (KG.a) { KG.a.cancel(); KG.a = null; } const M = KG_MOT[G.knob]; if (M) { const [T, N, f, piv] = M, kf = []; for (let i = 0; i <= N; i++) kf.push({ offset: i / N, ...f(i / N * T) }); KG.div.style.transformOrigin = piv ? `${(st.cx / 2.2).toFixed(3)}% ${(st.cy / 2.2).toFixed(3)}%` : ''; KG.a = KG.div.animate(kf, { duration: T * 1000, iterations: Infinity }); KG.a.startTime = 0; } } /* (on the layer's div: an HTML box, so the compositor runs it; startTime 0: in phase with the frame clock, as DIAL_CSS_ANIM) */
  const kh = GC_SCRATCH && GC_SCRATCH.dial ? kgDraw(st) : KNOBS[G.knob].draw({ ...st, frz: true }); if (kh !== KG.h) { if (KG_FAST) kgSet(KG.g, kh); else KG.g.innerHTML = kh; KG.h = kh; } return true; }
const KGM = { h: null, k: -1, head: 0, prog: 0, cx: 0, cy: 0, pull: 0, vel: 0, tilt: 0, rel: 0, near: false, ph: '', mood: null, blink: false, cl: null, mode: '', lefty: false, n: 0, hit: 0 }; /* GC_SCRATCH.dial: the idle knob's last markup and what it was drawn from */
function kgDraw(st) { /* GC_SCRATCH.dial: KNOBS[G.knob].draw({ ...st, frz: true }), reused while nothing it reads has changed (t: only the Critter's blink, and the shiver past a full pull, which is never reused) */
  const M = KGM, K = G.knob, cl = club(), blink = (st.t % 3.4) < .13, I = Object.is; M.n++;
  if (M.h !== null && st.pull <= 1 && M.k === K && I(M.head, st.head) && I(M.prog, st.prog) && I(M.cx, st.cx) && I(M.cy, st.cy) && I(M.pull, st.pull) && I(M.vel, st.vel) && I(M.tilt, st.tilt) && I(M.rel, st.rel) && M.near === st.near && M.ph === st.phase && M.mood === st.mood && M.blink === blink && M.cl === cl && M.mode === G.mode && M.lefty === G.lefty) { M.hit++; return M.h; }
  const h = KNOBS[K].draw({ ...st, frz: true }); M.h = h; M.k = K; M.head = st.head; M.prog = st.prog; M.cx = st.cx; M.cy = st.cy; M.pull = st.pull; M.vel = st.vel; M.tilt = st.tilt; M.rel = st.rel; M.near = st.near; M.ph = st.phase; M.mood = st.mood; M.blink = blink; M.cl = cl; M.mode = G.mode; M.lefty = G.lefty; return h; }
const KG_FAST = true; /* perf_hud_v1 (traced: the Critter knob's idle layer was re-parsed with innerHTML every frame for minutes after each swing, its raw numbers drifting by ~1e-7 as the tilt and the meter's spring decay; 140 frames in 3 s against 180 with the other knobs, unthrottled): the idle knob layer is updated the KNOB_FAST way, with its own state: while its skeleton (elements, attribute names, text) is the one on screen only the attribute values that differ are written, the very values innerHTML would have set; another skeleton is parsed as before. false = as before */
const KGF = { kf: { el: null, skel: null, nodes: null, first: null, n: 0, vals: null }, kfs: { segs: null, T: null } };
function kgSet(el, kh) { /* KG_FAST: KNOB_FAST's tokenise / patch / bind on the idle knob layer, with KF and KFS swapped to the layer's own state for the call */
  const a = { ...KF }, b = { ...KFS }; Object.assign(KF, KGF.kf); Object.assign(KFS, KGF.kfs);
  try { const T = KF_SPLIT ? kfTokS(kh) : kfTok(kh); if (!(T && kfPatch(el, T))) { el.innerHTML = kh; kfBind(el, T); } }
  catch (e) { el.innerHTML = kh; KF.el = null; KF.nodes = null; KFS.T = null; KFS.segs = null; }
  finally { Object.assign(KGF.kf, KF); Object.assign(KGF.kfs, KFS); Object.assign(KF, a); Object.assign(KFS, b); } }
function renderDial(dt, t) {
  if (BOIL_PARK && DIALBAKE.park && !boilUnseen()) boilWake(); /* BOIL_PARK: in view again: the boil's current frame */
  if (SW.phase === 'release' || SW.phase === 'idle') {
    const a = -320 * SW.vis - 16 * SW.visV; SW.visV += a * dt; SW.vis += SW.visV * dt;
    if (SW.phase === 'release') { SW.rel += dt; if (SW.rel > 1.6 && Math.abs(SW.vis) < .003) { SW.phase = 'idle'; SW.rel = -1; } }
    SW.tilt *= Math.pow(.02, dt);
  }
  const prevVis = SW._pv ?? SW.vis; SW.vel = (SW.vis - prevVis) / Math.max(dt, .001) * .1 * 10; SW._pv = SW.vis;
  const ps = pStar();
  if (DIAL_HIDE && SW.phase === 'idle' && dialHidden()) { /* DIAL_HIDE: the dial is parked off screen: its clock and springs run on exactly as below, nothing is drawn */
    SW.pShow = Math.max(0, SW.pShow - dt * 1.5); SW.qShow = Math.max(0, SW.qShow - dt * 1.5);
    if (G.moodT > 0) { G.moodT -= dt; if (G.moodT <= 0) G.mood = null; }
    SW.head *= Math.pow(.02, dt); return; }
  if (DIAL_ZONE && (ZN.lo !== Q_LO || ZN.hi !== Q_HI)) zoneDraw();
  // power fill
  if (SW.phase === 'back') { advanceMeter(performance.now()); SW.pShow = clamp(SW.vis, 0, P_MAX); }
  else if (SW.phase === 'down' || (SW.phase === 'release' && SW.rel < 1.2)) SW.pShow = SW.max;
  else SW.pShow = Math.max(0, SW.pShow - dt * 1.5);
  const pf = SW.pShow / P_MAX;
  setA(elPwr, 'stroke-dasharray', `${pf.toFixed(4)} 2`); setA(elPwr, 'opacity', pf > .004 ? 1 : 0);
  setA(elPwr, 'stroke', SW.pShow > 1.0 ? '#ff7a3d' : (G.D < G.Feff - .5 && Math.abs(SW.pShow - ps) < (PINK_TRUE ? powWin() : .015)) ? PINK : '#f2b705'); /* golden: reads on the cream track */
  // tempo fill
  if (SW.phase === 'down') SW.qShow = clamp(SW.q, 0, Q_MAX); else if (SW.phase !== 'release' || SW.rel > 1.2) SW.qShow = Math.max(0, SW.qShow - dt * 1.5); else SW.qShow = clamp(SW.q, 0, Q_MAX);
  const qf = SW.qShow / Q_MAX; setA(elTmp, 'stroke-dasharray', `${qf.toFixed(4)} 2`); setA(elTmp, 'opacity', qf > .004 ? 1 : 0);
  setA(elTmp, 'stroke', SW.qShow >= Q_LO && SW.qShow <= Q_HI ? SUN : SW.qShow > Q_HI ? '#ff7a3d' : '#0f9c72');
  // badge + target line
  const bp = TGT_BADGE && TGT_BADGE.fixed ? TGT_BADGE.fixed : TGT_BADGE && TGT_BADGE.out != null ? badgeOut(ps) : pt(pAng(ps) + (TGT_BADGE && TGT_BADGE.da || 0), TGT_BADGE ? RA - TGT_BADGE.in : RA); /* (TGT_BADGE: da = degrees along the arc, fixed = a set spot, out = outside the rim) */ if (elTick) { const a = pAng(ps), t0 = pt(a, RA - 7.5), t1 = pt(a, RA + 7.5); setA(elTick, 'x1', t0.x.toFixed(1)); setA(elTick, 'y1', t0.y.toFixed(1)); setA(elTick, 'x2', t1.x.toFixed(1)); setA(elTick, 'y2', t1.y.toFixed(1)); } if (elCup) { const c = pt(pAng(ps), RA), b = pt(pAng(clamp(SW.pShow, 0, P_MAX)), RA); setA(elCup, 'transform', `translate(${c.x.toFixed(1)} ${c.y.toFixed(1)})`); setA(elBall, 'cx', b.x.toFixed(1)); setA(elBall, 'cy', b.y.toFixed(1)); setA(elBall, 'opacity', SW.pShow / P_MAX > .004 ? 1 : 0); if (PINK_TRUE) { const ci = elCup.firstElementChild; if (ci) setA(ci, 'opacity', Math.abs(SW.pShow - ps) < powWin() ? 1 : 0); } } /* PINK_TRUE: the cup fills pink exactly while a release would be perfect */ /* TGT_STYLE 'cup': the cup on the exact target, the ball on the fill's end */ setA(elBadge, 'transform', `translate(${bp.x.toFixed(1)} ${bp.y.toFixed(1)}) rotate(-4)${TGT_BADGE && TGT_BADGE.sc ? ` scale(${TGT_BADGE.sc})` : ''}`); const bt = G.mode === 'putt' ? Math.round(G.D * 3) + "'" : String(Math.round(G.D)); if (DC.bt !== bt) { $('#badgeTxt').textContent = bt; DC.bt = bt; }
  const ty = HOME + ps * TRAVEL; setA(elTgt, 'y1', ty); setA(elTgt, 'y2', ty);
  const full = G.mode !== 'putt' && G.D >= G.Feff - .5; /* putts always show where to pull to */ setA(elBadge, 'opacity', full ? 0 : 1); if (elTick) setA(elTick, 'opacity', full ? 0 : 1); if (elCup) setA(elCup, 'opacity', full ? 0 : 1); setA(elTgt, 'opacity', full ? 0 : 1); // full send: no target marker needed
  // chevrons (idle hint)
  if (DIAL_CHEV_KEEP) { if (SW.phase === 'idle' && G.aimT < .05 && SW.vis < .02) { const o = RM ? 0 : Math.round((t * 18) % 14 * 2) / 2; /* DIAL_CHEV_KEEP: the same three chevrons, made once and moved (two attributes each) instead of re-parsed from markup ~36 times a second */
      if (DIAL_CSS_ANIM) { const L = dcaLayers(); if (L) { if (DC.chOff !== false) { L.chev.style.display = ''; DC.chOff = false; } } } else { /* DIAL_CSS_ANIM: the layer animates itself */
      if (!DC.cp) { elChev.innerHTML = [0, 1, 2].map(() => `<path stroke="${SUN}" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join(''); DC.cp = [...elChev.children]; DC.co = null; }
      if (o !== DC.co) { DC.co = o; DC.cp.forEach((p, i) => { const y = 110 + i * 16 + o; p.setAttribute('d', `M100 ${y} L110 ${y + 7} L120 ${y}`); p.setAttribute('opacity', ((1 - (i * 16 + o) / 48) * .9).toFixed(2)); }); }
      if (DC.chOff !== false) { elChev.style.display = ''; DC.chOff = false; } } }
    else if (DIAL_CSS_ANIM && DCA.layers && !DC.chOff) { DCA.layers.chev.style.display = 'none'; DC.chOff = true; } /* DIAL_CSS_ANIM */
    else if (DC.cp && !DC.chOff) { elChev.style.display = 'none'; DC.chOff = true; } }
  else {
  if (SW.phase === 'idle' && G.aimT < .05 && SW.vis < .02) { const o = RM ? 0 : Math.round((t * 18) % 14 * 2) / 2; const ch =  [0, 1, 2].map(i => { const y = 110 + i * 16 + o; return `<path d="M100 ${y} L110 ${y + 7} L120 ${y}" stroke="${SUN}" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${((1 - (i * 16 + o) / 48) * .9).toFixed(2)}"/>`; }).join(''); if (ch !== DC.chev) { elChev.innerHTML = ch; DC.chev = ch; } }
  else if (DC.chev) { elChev.innerHTML = ''; DC.chev = ''; } }
  // knob
  if (G.moodT > 0) { G.moodT -= dt; if (G.moodT <= 0) G.mood = null; }
  { const P = SW.pts, act = SW.phase === 'back' || SW.phase === 'down';
    if (act && P.length > 3) { const a = P[P.length - 4], b = P[P.length - 1], dx = b.x - a.x, dy = b.y - a.y; if (Math.hypot(dx, dy) > 2) { const h = (SW.phase === 'back' ? Math.atan2(dx, dy) : Math.atan2(dx, -dy)) * 57.3; SW.head += (clamp(h, -35, 35) - SW.head) * .35; } }
    else SW.head *= Math.pow(.02, dt); }
  const prog = SW.phase === 'back' ? clamp(SW.vis, 0, 1.1) : SW.phase === 'down' && SW.max > 0 ? clamp(1 - SW.vis / SW.max, 0, 1) : 0;
  const st = { head: SW.head, prog, cx: 110 + SW.tilt, cy: HOME + SW.vis * TRAVEL, pull: SW.vis, vel: SW.vel, tilt: SW.tilt, phase: SW.phase === 'release' ? 'idle' : SW.phase, rel: SW.rel, t, mood: G.mood, near: Math.abs(SW.vis - ps) < .03 && SW.max > .1 };
  if (kgpu(st)) {} else { /* KNOB_GPU */ const kh = KNOBS[G.knob].draw(st); if (kh !== DC.knob) { const KT = KNOB_FAST ? (KF_SPLIT ? kfTokS(kh) : kfTok(kh)) : null; /* KF_SPLIT */ if (!(KT && kfPatch(elKnob, KT))) { if (!KNOB_MORPH || !morphSVG(elKnob, kh)) elKnob.innerHTML = kh; if (KNOB_FAST) kfBind(elKnob, KT); } DC.knob = kh; } } /* KNOB_FAST */
}
/* ================= PUTTING ================= */
// rolling ball on the green: friction (stimp ~10) + gravity along the slope (5/7 g for a rolling sphere) + the cup
const PUTT = { decel: { green: .5, fringe: .5 / .9, fairway: .5 / .7, tee: .5 / .7, rough: .5 / .25, deep: .5 / .05, fescue: .5 / .03, pine: .5 / .07, sand: 30 }, g: 10.73, cupR: .059, capture: 1.65, updown: .75, down: .86 }; /* down: how much of the slope a downhill putt feels along its line (uphill keeps .75): a touch quicker downhill (Neil, putts only) */
function psBankPd(u, v) { const q = psBankAt(u, v); return q ? q.pd : 0; } /* PEACH_SLOPES F3/F4: a putt's decel on a shaved bank (0: none here) */
function rollPutt(u0, v0, vu, vv) {
  const out = [{ t: 0, x: u0, y: groundHeight(u0, v0), z: -v0 }], ev = []; let u = u0, v = v0, t = 0, holed = false; const dt = 1 / 120, cst = { inCup: false, kind: 'putt', lf: puttLenF(Math.hypot(u0 - PIN.u, v0 - PIN.v)) };
  for (let i = 0; i < 120 * 14; i++) {
    const lie = lieAt(u, v); if (lie === 'water') { ev.push({ t, type: 'water' }); break; }
    const a = (PEACH_SLOPES && lie === 'fairway' && psBankPd(u, v)) || PUTT.decel[lie] || 2.8, g = gradUV(u, v), su = -PUTT.g * (5 / 7) * g.u, sv = -PUTT.g * (5 / 7) * g.v, sp = Math.hypot(vu, vv);
    if (sp < .02 && Math.hypot(su, sv) < a * 1.1) break; // static friction holds it
    let au = su, av = sv; if (sp > 1e-4) { const along = su * vu + sv * vv, k = (1 - (along > 0 ? PUTT.down : PUTT.updown)) * along / (sp * sp); au -= k * vu; av -= k * vv; } /* softer uphill / downhill pull along the line; the sideways break stays full */
    if (sp > 1e-4) { au -= a * vu / sp; av -= a * vv / sp; }
    const nu = vu + au * dt, nv = vv + av * dt; if (sp > 1e-4 && nu * vu + nv * vv < 0 && Math.hypot(su, sv) < a) { vu = 0; vv = 0; } else { vu = nu; vv = nv; }
    u += vu * dt; v += vv * dt; t += dt;
    { const r = cupStep(u, v, vu, vv, cst);
      if (r === 'holed') { holed = true; ev.push({ t, type: 'holed' }); out.push(...cupDrop(t, u, v, Math.hypot(vu, vv))); break; }
      if (r) { ev.push({ t, type: r }); vu = cst.vu; vv = cst.vv; } }
    if (i % 2 === 0) out.push({ t, x: u, y: groundHeight(u, v), z: -v });
  }
  if (!holed && Math.hypot(u - PIN.u, v - PIN.v) < CUP.R + .13 * att('cup', 'putt') * cst.lf * PUTT_HELP_K) { holed = true; ev.push({ t, type: 'holed' }); out.push(...cupDrop(t, u, v, .3)); } // stopped on the lip: it topples in
  if (!holed) out.push({ t: t + .01, x: u, y: groundHeight(u, v), z: -v });
  return { pts: out, events: ev, lie: holed ? 'green' : lieAt(u, v), holed };
}
// flat-green start speed that rolls d yards: v² = 2ad
const puttSpeed = d => Math.sqrt(2 * PUTT.decel.green * Math.max(.05, d));
/* PUTT PACE (Neil, 13 Nov): the pace allows for the grass it crosses on the way to the aim point (fringe, fairway, rough), so the marker means the same from off the green.
   Sand and water get no allowance, and nothing slower than rough is made up for. Slopes are still yours to read.
   ROLLBACK: set PACE.on = false -> the old flat-green pace. */
const PACE = { on: true };
function puttPace(u0, v0, a, d) { d = Math.max(.05, d); if (!PACE.on) return puttSpeed(d); const su = Math.sin(a), sv = Math.cos(a), n = Math.max(1, Math.ceil(d / .25)), ds = d / n; let e = 0;
  for (let i = 0; i < n; i++) { const t = (i + .5) * ds, L = lieAt(u0 + su * t, v0 + sv * t); e += (L === 'sand' || L === 'water' ? PUTT.decel.green : Math.min(PUTT.decel.rough, (PEACH_SLOPES && L === 'fairway' && psBankPd(u0 + su * t, v0 + sv * t)) || PUTT.decel[L] || PUTT.decel.rough)) * ds; /* (PEACH_SLOPES: a shaved bank) */ }
  return Math.sqrt(2 * e); }
function launchPutt(sw) {
  const F = G.Feff, D = G.D, ps = D / F, tight = MODES.putt.tight;
  let p = sw.p, pinHigh = false; if (Math.abs(p - ps) <= (PUTT_TOUCH ? PUTT_TOUCH.win : .02)) { p = ps; pinHigh = true; }
  const terr = Math.abs(Math.log(sw.ratio / TEMPO)), tq = terr < PERFECT ? 'perfect' : terr < PERFECT + .45 ? 'good' : 'off', quick = sw.ratio > TEMPO;
  let dist = F * Math.min(p, 1.15) * (1 - clamp((terr - PERFECT - .25) * .04, 0, .03)); // putting: a bad tempo takes a touch off (3% at most)...
  let th = sw.curveDeg; const pure = Math.abs(th) < 1.6 * tight; th = pure ? 0 : clamp(th - Math.sign(th) * 1.6 * tight, -25, 25);
  const hs = G.lefty ? -1 : 1; let deg = th * .1 + (terr > PERFECT + .25 ? (quick ? -1 : 1) * hs * Math.min(1, terr - PERFECT - .25) * .5 : 0); // ...it only pushes (slow) or pulls (quick) the line a little
  const a = Math.atan2(G.dir.u, G.dir.v) + deg * Math.PI / 180, v0 = puttPace(G.ball.u, G.ball.v, Math.atan2(G.dir.u, G.dir.v) + deg * Math.PI / 180, dist * 1.03 + .2); /* a perfect pace dies a touch past the aim point (≈1 ft from close, 2 ft from long range) rather than right on it */
  const gnd = rollPutt(G.ball.u, G.ball.v, Math.sin(a) * v0, Math.cos(a) * v0), E = gnd.pts[gnd.pts.length - 1];
  const B = { u: G.ball.u, v: G.ball.v }, end = { u: E.x, v: -E.z };
  G.prev = { u: G.ball.u, v: G.ball.v, lie: G.lie, club: G.club, mode: G.mode, dir: { ...G.dir }, D: G.D, curve: G.curve, spinX: G.spinX, height: G.height };
  G.shot = { P: () => ({ u: B.u, v: B.v, y: ball.position.y }), tEnd: 1, dur: .01, t: 1, phase: 'roll', land: B, rd: { ...G.dir }, roll: Math.hypot(end.u - B.u, end.v - B.v), end, endLie: gnd.holed ? 'green' : gnd.lie, lieLand: 'green', hitT: null, apex: 0, carry: 0, B, tq, ratio: sw.ratio, pinHigh, pure, th, puffAcc: 0, rollT: 0, gnd, ev: 0, spin: 0, axis: { x: 1, y: 0, z: 0 }, q: 1, shape: 'Putt', putt: true, holed: gnd.holed, lieLoss: 0 };
  G.shot.fromTop = G.aimT > .5; G.view = 'flight'; G.aimGoal = 0; G.aimT = 0; aimFrame = null; aimDrag = null; app.classList.add('flying'); tracer.visible = tracerInk.visible = trShadow.visible = false; rings.visible = false; if (SREF_FLY) straightRef.visible = false; /* SREF_FLY (v909) */
  setDistLbl('Feet · rolling', true); $('#distMode').hidden = true; $('#distNum').classList.add('live');
  camFollow.copy(camera.position); lookFollow.copy(camLook);
  if (tq === 'perfect' && pure) showStamp('PURE ROLL', ''); else if (tq === 'off') { const side = deg * hs, off = Math.abs(Math.tan(deg * Math.PI / 180)) * D; showStamp(quick ? 'TOO QUICK' : 'TOO SLOW', !PUTT_LINE_LBL ? (quick ? 'pulled it' : 'pushed it') : off < .06 ? '' : side < 0 ? 'pulled it' : 'pushed it'); } /* PUTT_LINE_LBL: pulled/pushed comes from where the ball actually started (pull = left for a righty, right for a lefty), not from the tempo alone; nothing when the line was within ~2 in at the hole */
  if (SOUND) SND.strike({ mode: 'putt', p, v: v0, tq }); /* SND_STRIKE: the putter's tock, louder with pace */ if (SOUND && SND_ROLL) SND.roll(G.shot); /* SND_ROLL (proposal) */
}
/* ================= SHOT ================= */
// does a point (yards, world height) touch this tree? Matches what's drawn: trunk, then a round canopy (or two stacked cones for pines)
function treeHit(t, u, v, y) {
  const d = F3.hyp ? hyp2(t.u - u, t.v - v) : Math.hypot(t.u - u, t.v - v); /* (CADDIE_FAST3: the same number) */ if (d > (t.rh || t.r * 1.6) + .3) return false;
  const rel = y - (t.gy ?? (t.gy = groundHeight(t.u, t.v))), h = t.h;
  if (rel < 0) return false;
  if (t.rock) { const q = d / (t.r + BALL_R); return q < 1 && rel < t.h * (1 - .45 * q * q) + BALL_R; } /* OSL_ROCK: a boulder: a low dome, its footprint and height */
  if (t.syc && t.lx != null && rel < h * .3 && Math.hypot(u - (t.u + t.lx * rel), v - (t.v + t.lv * rel)) < .5 + BALL_R) return true; /* LAB_SYC: the trunk */
  if ((t.euc || t.palm) && t.lx != null && rel < h * .9 && Math.hypot(u - (t.u + t.lx * rel), v - (t.v + t.lv * rel)) < (t.palm ? .26 : .45) + BALL_R) return true; /* LAB_EUC / LAB_PALM: the trunk */
  if (t.lob) { if (rel < h * .86 && Math.hypot(u - (t.u + t.lx * rel), v - (t.v + t.lv * rel)) < .3 + BALL_R) return true; } /* a loblolly's long, leaning trunk */
  else if ((t.op || t.osq) && t.lx != null) { if (rel < h * .9 && Math.hypot(u - (t.u + t.lx * rel), v - (t.v + t.lv * rel)) < (t.osq ? .42 : .55) + BALL_R) return true; } /* (OPINE: an Ontario pine's leaning trunk) */ /* a big open pine's leaning trunk (HUNT_BIG) */
  else if (d < (t.op ? .55 : .48) + BALL_R && rel < h * (t.pine ? .3 : t.op ? .9 : t.hp ? .66 : .55)) return true; /* (a Hunt pine's bare trunk runs up to its crown; a big open pine's, nearly to its top) */                          // trunk (as drawn, plus the ball)
  if (t.pine) { const c = (base, H, R) => rel >= base && rel <= base + H ? R * (1 - (rel - base) / H) : 0; return d < Math.max(c(h * .22, h * .55, t.r * .95), c(h * .5, h * .5, t.r * .7)) + BALL_R; }
  if (t.blobs && TREE_IDX) { const B = t.blobs; for (let k = 0; k < B.length; k++) { const b = B[k], bx = b[0], by = b[1], bv = b[2], br = b[3], b4 = b[4], bvs = b4 === undefined ? 1 : b4, dx = u - (t.u + bx), dz = v - (t.v + bv), dy = rel - by, hr = br * .97 + BALL_R, vr = dy < 0 ? br * bvs * 1.08 + .3 + BALL_R : br * bvs * .97 + BALL_R;
      if ((dx * dx + dz * dz) / (hr * hr) + dy * dy / (vr * vr) < 1) return true; } return false; } /* TREE_IDX: the loop below, by index */
  if (t.blobs) { for (const [bx, by, bv, br, bvs = 1] of t.blobs) { const dx = u - (t.u + bx), dz = v - (t.v + bv), dy = rel - by, hr = br * .97 + BALL_R, vr = dy < 0 ? br * bvs * 1.08 + .3 + BALL_R : br * bvs * .97 + BALL_R; // canopy: each drawn blob;
      if ((dx * dx + dz * dz) / (hr * hr) + dy * dy / (vr * vr) < 1) return true; } return false; }                       // underneath, down to its inked edge (a line that looks like it goes into the leaves, does)
  return Math.hypot(d, (rel - h * .6) / 1.05) < t.r * .95;
}
/* WIND_SHAPE (Neil: short shots should barely feel the wind, low ones (punch) less than high ones, putts not at all): the wind a shot feels scales with its
   calm flight time and apex: 1 for a full flight (4.5 s or more in the air, apex 20 yds or more), ~0.5 for a punch, pitch shots at most 0.2 (Neil: 'pitches get 1/5'; a 40-yd pitch would be ~0.35 from its flight), ~0.1 for a chip (also pitch mode: under the cap already); putts 0.
   The one model: launch() applies it at the strike, and CADDIE_WIND's fit flights (perfectFlight) scale the prevailing wind by the same factor from the same calm flight (pl.pfWs), so the caddie's aim-off matches the strike. The tracer line itself stays calm air.
   false = full wind on every airborne shot (v353) */
const WIND_SHAPE = { T: 4.5, tPow: 1.25, apex: 20, aPow: .5, pitchMax: .2 };
function windScale(f, p, m = G.mode) { if (m === 'putt') return 0; if (!WIND_SHAPE || !f) return 1; const W = WIND_SHAPE, T = f.t || 0, A = Math.max(0, (f.apex || 0) - p.y); const k = Math.pow(clamp(T / W.T, 0, 1), W.tPow) * Math.pow(clamp(A / W.apex, 0, 1), W.aPow); return m === 'pitch' ? Math.min(k, W.pitchMax) : k; } /* f: the shot's CALM flight (PHYS.fly, no wind), p: its start; m: the shot type (anything that flies a windy shot, e.g. a caddie fit, passes its own) */
const SHAPE_MISS = { straight: 1.06, against: .8 }; /* SHAPE_MISS (v878, Neil 11 Dec 23:10: straight hitters had it easier): on full swings a draw / fade player's miss against his shape (a block or slice for a draw) is 20% smaller, his miss with it (the hook) as before, so his misses mostly go one way; a straight hitter's misses go either way, 6% bigger. null = as v877 */
function shapeMissK(lat, full) { if (!SHAPE_MISS || !full || !lat) return 1; const sh = ME().shape; if (sh !== 'draw' && sh !== 'fade') return SHAPE_MISS.straight; const dir = sh === 'draw' ? drawSign() : -drawSign(); return Math.sign(lat) === -dir ? SHAPE_MISS.against : 1; } /* lat: the miss's side (+ right); dir: the side the shape curves to */
const pureWin = (tight = MODES[G.mode].tight || 1) => 1.47 * tight * att('aim', 'acc') * clubK() * swingEase() * (HARDER && ['full', 'power', 'punch'].includes(G.mode) ? HARDER.pure : 1); /* HARDER */ /* the dead-straight swipe window, degrees (CLUB_DIFF: per club) */
function launch(sw) {
  caddieSync(); /* CADDIE_SLICE: the strike (MP's too) uses the final pick */
  if (G.mode === 'putt') return launchPutt(sw);
  const tight = MODES[G.mode].tight || 1, mrisk = MODES[G.mode].risk || 1, risk = mrisk * 1.1; /* 1.1: every full-swing shot punishes flaws a touch more */
  const cl = club(), F = G.Feff, D = G.D, ps = pStar(), d = G.dir, r = right(d), h = G.height;
  const fullSw = G.mode === 'full' || G.mode === 'power' || G.mode === 'punch';
  let p = sw.p, pinHigh = false; if (Math.abs(p - ps) <= (SG_POWER_WIN && SG_POWER_WIN[G.mode] ? SG_POWER_WIN[G.mode] : (PH_RULE ? (FULL_STRICT && fullSw ? FULL_STRICT.win : PH_RULE.win) : .009) * tight)) { p = ps; pinHigh = true; } /* SG_POWER_WIN: the short game's wider window */
  let carry = dOfP(p);
  const terr = Math.abs(Math.log(sw.ratio / TEMPO)); const tq = terr < PERFECT ? 'perfect' : terr < PERFECT + .12 * clubK() * swingEase() ? 'good' : 'off'; const quick = sw.ratio > TEMPO; /* CLUB_DIFF: the good band scales with the club too */
  const sgT = SG_TEMPO && (G.mode === 'sand' || G.mode === 'chip' || G.mode === 'flop' || (G.mode === 'pitch' && D <= 50)) ? SG_TEMPO : null; /* SG_TEMPO: around the green */
  carry *= 1 - clamp((terr - PERFECT) * .275 * (FULL_STRICT && fullSw ? FULL_STRICT.tempoK : 1) * risk * (sgT ? sgT.carry : 1), 0, .155 * risk * (sgT ? sgT.carry : 1));
  { const L = LIES[G.lie]; if (L.r) { const k = SAND_CUT && G.lie === 'sand' && G.mode !== 'sand' ? clamp(.25 + .75 * (terr - PERFECT) / .2, .25, 1) : 1; G.lieRoll = 1 - Math.random() * k * L.r / L.f; carry *= G.lieRoll; } else G.lieRoll = 1; } /* SAND_CUT: out of sand the cut follows the strike (a perfect tempo loses at most a quarter of the range, the whole range is back by an off one) */ // bad lie: comes out anywhere in its range (shown number = top)
  const hs = G.lefty ? -1 : 1; let lat = 0;
  if (terr > PERFECT) lat += (quick ? -1 : 1) * hs * Math.min(1, terr - PERFECT) * .078 * risk / att('aim', 'acc') * D * (sgT ? sgT.side : 1);
  let th = sw.curveDeg; const pureW = pureWin(tight), pure = Math.abs(th) < pureW || !!(PERFECT_MORE && tq === 'perfect' && Math.abs(th) < pureW * PERFECT_MORE.k) /* PERFECT_MORE (v3.41): with perfect tempo the pure window is k x wider, and the shot flies pure; any other swing as before */; th = pure ? 0 : clamp((th - Math.sign(th) * pureW) * (1 + (risk - 1) * .6), -25, 25);
  // path physics (face square to target): ball starts a little along the path, then curves the OTHER way.
  // swipe right = in-to-out for a righty -> draw; swipe left = out-to-in -> fade/slice. Mirrored for lefties automatically.
  const pathStart = th * .00425 * D, pathCurve = -th * .016 * D; lat += pathStart + pathCurve; const smk = shapeMissK(lat, fullSw); /* SHAPE_MISS */
  if (p > 1) lat += (Math.random() * 2 - 1) * (p - 1) * .6 * D;
  // ---- strike quality → spin. 1 = flush (low spin for driver, max bite for wedges) ----
  const wob = G.lastSwing && G.lastSwing.wob ? G.lastSwing.wob.rms : 0;
  const q = clamp(1 - Math.min(1, terr / .3) * .45 - Math.min(1, Math.abs(th) / 15) * .3 - Math.min(1, wob / 3) * .12 - Math.max(0, p - 1) * 2.5, 0, 1);
  const plan = planShot(), part = clamp(D / F, .5, 1);
  const sEz = SAND_EASY && G.mode === 'sand', flub = mrisk > 1 && terr > PERFECT + (sEz ? .26 : .17) + (BLADE_EASE && quick ? (sEz ? BLADE_EASE.sand : BLADE_EASE.other) : 0) + (BLADE_EASE2 && quick ? (sEz ? BLADE_EASE2.sand : BLADE_EASE2.other) : 0) ? (quick ? 'blade' : 'chunk') : null; /* BLADE_EASE: a quick swing has to be further off to blade it */ // a mistimed flop: quick catches it thin (low, hot, no spin), slow digs in (fat, way short)
  const spin = shotSpec(cl, G.mode, h, q, D, F).spin * (plan.spinMul || 1) * (flub === 'blade' ? (sEz ? .55 : .35) : 1);
  if (flub === 'blade') carry *= sEz ? 1.1 : 1.18; else if (flub === 'chunk') carry *= sEz ? .6 : .5;
  if (G.mode === 'chip') carry *= plan.cf || .45;                              // chip: meter = total, fly only the carry part
  if (G.mode === 'sand' && SAND_TOTAL) carry *= plan.cf || 1;                 /* sand: meter = where it finishes, fly only the carry part */
  if (G.mode === 'sand' && G.lieRoll < 1) carry /= G.lieRoll; // explosion shot: the sand is already priced in
  let launchA = plan.launchL + (Math.random() - .5) * (1.2 + (1 - q) * 2.5) * risk; if (flub === 'blade') launchA *= .4; const startP = plan.p;
  const lad = LIE_APEX ? (LIE_THIN && !quick ? 1 : lieApexDrop(q)) : 1; /* (v1.10 LIE_THIN: only a thin strike) */ if (lad !== 1) launchA *= lad; /* LIE_APEX: a worse strike from a bad lie launches lower */
  if ((LIES[G.lie].f || 1) < 1 && G.mode !== 'putt' && !(LIE_APEX && lieApexOn())) { // off a less-than-perfect lie the ball comes out a bit higher or lower: a flush strike barely varies, a poor one a little more (never wild)
    const spread = .04 + .1 * (1 - q); launchA *= 1 + clamp((Math.random() * 2 - 1) * spread, -.13, .13); }
  const tilt = clamp(plan.tiltL - th * smk * 1.6, -48, 48);                         // swing path: curve opposite the swipe
  let startDeg = th * smk * .35;                                                     // ...after starting a touch along it
  if (terr > PERFECT) startDeg += (quick ? -1 : 1) * hs * Math.min(1, terr - PERFECT) * 3.85 * (sgT ? sgT.side : 1) * smk; /* quick = pull, slow = push */
  if (p > 1) startDeg += (Math.random() * 2 - 1) * (p - 1) * 22;
  if (FESCUE && G.lie === 'fescue') startDeg += (Math.random() * 2 - 1) * FESCUE_SCATTER; /* FESCUE: the grass grabs the hosel: the start line wanders, even on a perfect strike */
  // table guess + one secant correction (≈0.4 ms) instead of a full bisection at the moment of impact
  let speedA = PHYS.speedFromTable(tableCache.tbl, carry);
  let calmF = null; { const o = { p: startP, yaw: plan.yaw + plan.yawc, launch: plan.launch * lad, spin: plan.spin, tilt: plan.tilt, speed: speedA }, f0 = calmF = PHYS.fly(o, plan.gP || groundHW, 1 / 120), L0 = f0.pts[f0.pts.length - 1], c0 = Math.hypot(L0.x - startP.x, L0.z - startP.z); if (c0 > 1) speedA *= Math.pow(carry / c0, .85);
    if (lad !== 1) { o.speed = speedA; const f1 = calmF = PHYS.fly(o, plan.gP || groundHW, 1 / 120), L1 = f1.pts[f1.pts.length - 1], c1 = Math.hypot(L1.x - startP.x, L1.z - startP.z); if (c1 > 1) speedA *= Math.pow(carry / c1, .85); } } /* LIE_APEX: a dropped launch's speed fitted once more, so the carry holds */ /* ELEV_PLAYER: measured on the level plane, like the plan */
  speedA *= plan.speedMul || 1; if (REPLAY_FL) speedA = REPLAY_FL.sp; /* MP replay: the shooter's own launch speed (this phone's speed table can differ in its last digits; that moved replays by a yard or two) */
  const ws = REPLAY_FL ? REPLAY_FL.ws : windScale(calmF, startP), wv = { x: Math.cos(G.wind.ang) * G.wind.mph * .447 * ws, z: -Math.sin(G.wind.ang) * G.wind.mph * .447 * ws }; /* WIND_SHAPE */
  const yawc = REPLAY_FL ? REPLAY_FL.yc : plan.yawc, fl = PHYS.fly({ p: startP, yaw: plan.yaw + yawc + startDeg * Math.PI / 180, launch: launchA, spin, tilt, speed: speedA, wind: wv }, groundHW); liftPts(fl.pts); // shown (and tree-tested) higher than the physics flight
  // trees: first sample that passes through a trunk or canopy ends the flight (a tree right in front WILL be hit)
  const tHit = firstTreeHit(fl.pts), hitI = tHit ? tHit.i : -1; PLAN_TREE = tHit ? tHit.tree : null;
  const air = tHit ? fl.pts.slice(0, tHit.i).concat([{ t: tHit.t, x: tHit.x, y: tHit.y, z: tHit.z }]) : fl.pts, A = air[air.length - 1];
  const land = { u: A.x, v: -A.z }, lieLand = hitI >= 0 ? 'trees' : lieAt(land.u, land.v);
  let gnd;
  if (lieLand === 'trees') { const hw = groundHW(A.x, A.z), out = []; const bx = -Math.sin(plan.yaw) * 2.5, bz = Math.cos(plan.yaw) * 2.5; for (let i = 1; i <= 24; i++) { const k = i / 24; out.push({ t: k * .7, x: A.x + bx * k + (Math.random() - .5) * .2, y: lerp(A.y, hw, k * k), z: A.z + bz * k }); } gnd = { pts: out, events: [], lie: lieAt(out[23].x, -out[23].z) }; if (gnd.lie === 'water') gnd.events.push({ t: .7, type: 'water' }); } /* knocked down over the bluff: still a hazard */
  else if (lieLand === 'water') gnd = { pts: [{ t: 0, x: A.x, y: A.y, z: A.z }, { t: .6, x: A.x, y: A.y - .4, z: A.z }], events: [{ t: 0, type: 'water' }], lie: 'water' };
  else gnd = PHYS.ground({ pts: air, v: fl.v, spin: fl.spin, sand: G.lie === 'sand' }, lieAt, groundHW, gradUV, 1 / 120, true);
  if (!gnd.pts.length) gnd.pts.push({ t: 0, x: A.x, y: A.y, z: A.z });
  const E = gnd.pts[gnd.pts.length - 1], end = { u: E.x, v: -E.z }; let sinkT = null;
  if (WATER_ROLLIN && lieLand !== 'water' && lieLand !== 'trees' && gnd.events.some(ev => ev.type === 'water')) { const n = gnd.pts.length, b = gnd.pts[n - 2] || air[air.length - 2] || E; let dx = E.x - b.x, dz = E.z - b.z, l = Math.hypot(dx, dz); if (l < 1e-4) { dx = fl.v.x; dz = fl.v.z; l = Math.hypot(dx, dz) || 1; } dx /= l; dz /= l; sinkT = E.t; /* WATER_ROLLIN: on a yard into the water, then down out of sight (end stays where it crossed) */
    for (let i = 1; i <= 10; i++) { const k = i / 10, x = E.x + dx * k, z = E.z + dz * k; gnd.pts.push({ t: E.t + k * .4, x, y: groundHW(x, z) - .25 * k * k, z }); } }
  const endLie = gnd.events.some(ev => ev.type === 'water') ? 'water' : gnd.lie;
  const lv = Math.hypot(fl.v.x, fl.v.z) || 1, rd = { u: fl.v.x / lv, v: -fl.v.z / lv };
  const carryY = Math.hypot(land.u - G.ball.u, land.v - G.ball.v), rollY = Math.hypot(end.u - G.ball.u, end.v - G.ball.v) - carryY;
  const Tair = air[air.length - 1].t, B = { u: G.ball.u, v: G.ball.v };
  const P = t => { const a = sampleAt(air, t * Tair); return { u: a.x, v: -a.z, y: a.y + BALL_R }; };
  const apex = fl.apex - startP.y; /* real apex: the card's stat. The camera frames the lifted one (apex * SHOT_LIFT) */
  const dur = Tair / 1.6 + .1;
  G.prev = { u: G.ball.u, v: G.ball.v, lie: G.lie, club: G.club, mode: G.mode, dir: { ...G.dir }, D: G.D, curve: G.curve, spinX: G.spinX, height: G.height };
  G.shot = { fl: { sp: speedA, yc: yawc, ws }, sinkT, P, holed: !!gnd.holed, tEnd: 1, dur, t: 0, phase: 'air', land, rd, roll: rollY, end, endLie, lieLand, hitT: hitI >= 0 ? 1 : null, apex, lk: liftK(), carry: carryY, B, tq, ratio: sw.ratio, pinHigh, pure, th, puffAcc: 0, rollT: 0, gnd, ev: 0, spin: Math.round(spin), axis: fl.axis, q, shape: shapeName(), shapeAct: PP_WORD ? actShape(th, smk, startDeg, hs) : null, /* v0.95 PP_WORD */ lieLoss: G.mode === 'sand' ? 0 : Math.round(carry / (G.lieRoll || 1) - carry), air };
  if (PIN_CAM) PC.arm(G.shot, fullSw); /* PIN_CAM */ G.shot.fromTop = G.aimT > .5; /* struck from the overhead view */ G.view = 'flight'; G.aimGoal = 0; G.aimT = 0; aimFrame = null; aimDrag = null; app.classList.add('flying'); peg.visible = false; tracer.visible = tracerInk.visible = trShadow.visible = false; rings.visible = false; if (SREF_FLY) straightRef.visible = false; /* SREF_FLY (v909) */
  const msgs = []; if (pinHigh) msgs.push(POWER_COPY || (!PH_RULE || Math.hypot(B.u + d.u * D - PIN.u, B.v + d.v * D - PIN.v) <= PH_RULE.pinYd ? 'PIN HIGH' : 'ON THE NUMBER')); if (tq === 'perfect') msgs.push('PERFECT TEMPO'); if (pure) msgs.push('PURE');
  G.mood = (tq === 'perfect' && (pure || pinHigh)) ? 'perfect' : (tq === 'off' || Math.abs(th) > 10) ? 'bad' : null; G.moodT = 2.4;
  if (G.mood === 'perfect') AV.setMood('proud', 1.6); else if (G.mood === 'bad') AV.setMood('oops', 1.6);
  if (SZ.start(G.shot, !flub && p <= 1 && G.mood === 'perfect', msgs)) { /* a PERFECT strike past SZ_YD: the sizzle sticker stands in for the stamp */ }
  else if (flub) showStamp(flub === 'blade' ? 'BLADED!' : 'CHUNKED!', `tempo ${sw.ratio.toFixed(1)} : 1`);
  else if (msgs.length) showStamp(msgs[0], msgs.slice(1).join(' · '));
  else if (tq === 'off') showStamp(quick ? 'QUICK!' : 'TOO SLOW', `tempo ${sw.ratio.toFixed(1)} : 1`);
  setDistLbl(`Yards · ${(Math.round(spin / 10) * 10).toLocaleString()} rpm`, true); $('#distMode').hidden = true; $('#distNum').classList.add('live');
  ffTipMaybe();
  camFollow.copy(camera.position); lookFollow.copy(camLook);
  const bp = ball.position, gy0 = groundHeight(G.ball.u, G.ball.v);
  if (G.lie !== 'sand') for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; puff(bp.clone().setY(gy0 + .12), .32, .45, 0xffffff, new THREE.Vector3(Math.cos(a) * 2.2, .6, Math.sin(a) * 2.2)); }
  TURF.strike(G.club, G.lie, plan.yaw);
  if (SOUND) SND.strike({ club: G.club, mode: G.mode, lie: G.lie, p: sw.p, q, tq, flub, wood: !!cl.wood, fire: tq === 'perfect' && !flub ? G.shot.dur / 1.15 : 0 }); /* SND_STRIKE: also runs for MP watchers (replays come through here). fire (SND_PERFECT): the flame trail's planned air time, wall clock (the flight plays 1.15x) */
}
async function shotWarm(frames) { /* SHOT_WARM (v3.60): see gm-flags */
  caddieSync(); if (!SHOT_WARM || G.mode === 'putt' || G.view !== 'swing' || G.drop) return null;
  const t0 = performance.now(), g0 = { ...G }, b0 = { ...G.ball }, d0 = { ...G.dir }, cp = camera.position.clone(), cl = camLook.clone(), cf = camFollow.clone(), lf = lookFollow.clone(), bp = ball.position.clone(), cls = app.className, dM = $('#distMode').hidden, dN = $('#distNum').className, vis = new Map(), st = SND.strike; scene.traverse(o => vis.set(o, o.visible));
  let n = 0, err = null; SND.strike = () => {}; /* no sound: nobody has touched the page yet */
  try { launch({ p: pStar() * .9, ratio: TEMPO * 1.1, curveDeg: 3 }); for (; n < SHOT_WARM.n; n++) { await frames(1); const S = G.shot; if (S && S.phase === 'air') { if (n === 2) S.t = Math.max(S.t, .3); if (n === 5) S.t = Math.max(S.t, .6); } } } catch (e) { err = e; console.error(e); }
  SND.strike = st; clearTimeout(G.resTO); clearTimeout(G.ffTipTO); try { PC.hstop(); } catch (e) {} try { SZ.stop(); } catch (e) {}
  for (const k in G) if (!(k in g0)) delete G[k]; Object.assign(G, g0); Object.assign(G.ball, b0); Object.assign(G.dir, d0);
  for (const p of puffs) { p.life = p.max; p.s.visible = false; } try { TURF.wipe(); } catch (e) {}
  app.className = cls; $('#distMode').hidden = dM; $('#distNum').className = dN; vis.forEach((v, o) => { if (o.visible !== v) o.visible = v; });
  camera.position.copy(cp); camLook.copy(cl); camAim(camLook); camFollow.copy(cf); lookFollow.copy(lf); ball.position.copy(bp); aimFrame = null; aimDrag = null;
  try { setupShot(G.ball.u, G.ball.v, G.lie); setDistLbl(null); updateHUD(); tracerDirty = true; } catch (e) { console.error(e); }
  return (window.__shotWarm = { n, ms: Math.round(performance.now() - t0), err: err ? String(err).slice(0, 120) : null }); }
