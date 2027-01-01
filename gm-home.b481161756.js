//# allFunctionsCalledOnLoad
'use strict'; const NINEUI = { pickHome: null, home: null, 
  draw(box, pick) { if (CSEL2 && box) { NINEUI.info(box, pick); return; } if (!NINES_PICK || !box) return; box.classList.toggle('nineOn', COURSES.some(c => NINE.has(c.id))); 
    box.querySelectorAll('.nineBtns').forEach(e => e.remove());
    box.querySelectorAll('.course').forEach(c => { const id = c.dataset.id; if (!NINE.has(id)) return; const v = NINE.get(id), sb = c.querySelector('small.csub'); if (sb) sb.innerHTML = NINE.sub(id, v).split(' · ').map(x => `<span>${x}</span>`).join('');
      if (!c.classList.contains('sel')) return;
      const w = document.createElement('span'); w.className = 'nineBtns'; w.innerHTML = [['f9', 'F9', v !== 'b9'], ['b9', 'B9', v !== 'f9']].map(([k, t, on]) => `<i role="button" tabindex="0" data-k="${k}" class="${k}${on ? ' on' : ''}" aria-pressed="${on}" aria-label="${k === 'f9' ? 'Front' : 'Back'} nine">${t}</i>`).join('');
      const tap = e => { e.stopPropagation(); const k = e.target.closest('[data-k]'); if (!k) return; e.preventDefault(); if (pick) pick(id, NINE.next(v, k.dataset.k)); };
      w.addEventListener('click', tap); w.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') tap(e); });
      c.insertBefore(w, c.firstChild); }); }, 
  info(box, pick) { 
    let ci = box.querySelector('.cinfo'); if (!ci) { ci = document.createElement('div'); ci.className = 'cinfo'; box.appendChild(ci); } const b = box.querySelector('.course.sel'), id = b && b.dataset.id, c = COURSES.find(x => x.id === id); if (!c) { ci.innerHTML = ''; return; }
    const has = NINES_PICK && NINE.has(id), v = has ? NINE.get(id) : '18';
    if (SWAP_PRE) { const NN = [['f9', 'F9', 'Front nine'], ['b9', 'B9', 'Back nine'], ['18', '18', 'All 18']];
      if (!ci._pre) { ci._pre = true; ci.innerHTML = '<div class="txs">' + COURSES.map(cc => { const hc = NINES_PICK && NINE.has(cc.id); return `<div class="tx" data-c="${cc.id}"><b><span class="nm">${CSEL_NAME[cc.id] || cc.name}</span></b><span class="subs">${hc ? NN.map(([k]) => `<small data-v="${k}">${NINE.sub(cc.id, k)}</small>`).join('') : `<small data-v="18">${cc.sub}</small>`}</span></div>`; }).join('') + '</div><div class="chs">' + COURSES.filter(cc => NINES_PICK && NINE.has(cc.id)).map(cc => `<span class="chips" data-c="${cc.id}">${NN.map(([k, t, l]) => `<i role="button" tabindex="0" data-k="${k}" aria-label="${l}">${t}</i>`).join('')}</span>`).join('') + '</div>'; }
      const cur = (q, on) => { for (const e of ci.querySelectorAll(q)) { const o = on(e); if (e.classList.contains('cur') !== o) e.classList.toggle('cur', o); } };
      cur('.txs>.tx', e => e.dataset.c === id); const tx = ci.querySelector(`.tx[data-c="${id}"]`); if (tx) for (const e of tx.querySelectorAll('small')) { const o = e.dataset.v === v || tx.querySelectorAll('small').length === 1; if (e.classList.contains('cur') !== o) e.classList.toggle('cur', o); }
      cur('.chs>.chips', e => e.dataset.c === id); const ch = ci.querySelector(`.chips[data-c="${id}"]`); if (ch) { if (ch.classList.contains('off') !== !pick) ch.classList.toggle('off', !pick); for (const i of ch.children) { const o = i.dataset.k === v; if (i.classList.contains('on') !== o) { i.classList.toggle('on', o); i.setAttribute('aria-pressed', o); } } }
    } else
    ci.innerHTML = `<div class="tx"><b><span class="nm">${CSEL_NAME[c.id] || c.name}</span></b><small>${has ? NINE.sub(id, v) : c.sub}</small></div>` + (has ? `<span class="chips${pick ? '' : ' off'}">${[['f9', 'F9', 'Front nine'], ['b9', 'B9', 'Back nine'], ['18', '18', 'All 18']].map(([k, t, l]) => `<i role="button" tabindex="0" data-k="${k}" class="${k === v ? 'on' : ''}" aria-pressed="${k === v}" aria-label="${l}">${t}</i>`).join('')}</span>` : '');
    if (!ci._w) { ci._w = true; const tap = e => { const k = e.target.closest('[data-k]'); if (!k) return; e.stopPropagation(); e.preventDefault(); const p = ci._pick, b2 = box.querySelector('.course.sel'); if (p && b2 && k.dataset.k !== NINE.get(b2.dataset.id)) p(b2.dataset.id, k.dataset.k); }; ci.addEventListener('click', tap); ci.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') tap(e); }); }
    for (const n of ci.querySelectorAll('.nm')) { const b = n.parentNode, k = innerWidth + '|' + b.clientWidth + '|' + (document.fonts ? document.fonts.status : ''); const over = () => n.getBoundingClientRect().width > b.getBoundingClientRect().width - .5;  if (n._k === k && !over()) continue;  n._k = k; n.style.fontSize = ''; let f = 1; while (over() && f > .6) { f -= .02; n.style.fontSize = f.toFixed(2) + 'em'; } } 
    ci._pick = pick; if (REC_ON && box.id === 'courses') { let rd = false; try { REC.home(ci, id); rd = true; } catch (e) {} if (!rd && REC_SLOT) recSlot(ci, id); }   },
  drawHome() { NINEUI.draw($('#courses'), NINEUI.pickHome); } };
__SP.MENU = () => ({ on: false, t: 1.4, course: CID });
const REC_SLOT = true; 
function recSlot(ci, c) { if (!REC_SLOT || !['hunt', 'augusta', 'osler', 'riviera', 'pinevalley'].includes(c) || ci.querySelector('.recL')) return; ci.classList.add('recOn'); ci.insertAdjacentHTML('beforeend', '<span class="recL recPh" aria-hidden="true"><span class="mpFace"></span><span class="rl"><em>Course Record</em><span><b>70</b><i>-1</i><span class="who">Name · Dec 1</span></span></span></span>'); }
const HOLE_MID = true; 
const REC_LATER = true; 
const REC_ON = true, REC_MID = true, TOSS_ROUND = true, TOSS_QUIT = true, TOSS_SHEETS = true, REC_FLY_TAG = true;  
__SP.REC = () => ((() => {
  const C = ['hunt', 'augusta', 'osler', 'riviera', 'pinevalley', ...(CD_PUBLIC ? ['countydown'] : [])] , MED = ['1st', '2nd', '3rd'];
  let B = null, fN = 0, st = null, card = null, mb = null, mc = null, mf = null, hl = null;
  try { B = JSON.parse(localStorage.getItem('tp_rec_b') || 'null'); } catch (e) {}
  try { st = JSON.parse(sessionStorage.getItem('tp_rec') || 'null'); } catch (e) {}
  const save = () => { try { if (st) sessionStorage.setItem('tp_rec', JSON.stringify(st)); else sessionStorage.removeItem('tp_rec'); } catch (e) {} };
  const keepB = j => { if (j && j.b) { B = j.b; try { localStorage.setItem('tp_rec_b', JSON.stringify(B)); } catch (e) {} } };
  
  const ls = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return null; };
  const SPK = 'tp_rec_sp', QK = 'tp_rec_q', TTL = 6 * 864e5, JH = { 'Content-Type': 'application/json' }; let spBusy = false, qBusy = false;
  const fresh = t => !!(t && t.id && t.k && Date.now() - t.at < TTL);
  function spare() { if (!REC_LATER || spBusy || fresh(ls(SPK))) return; spBusy = true; 
    fetch('/api/rec/start', { method: 'POST', headers: JH, body: JSON.stringify({ spare: 1 }) }).then(r => r.ok ? r.json() : null).then(j => { if (j && j.id && j.k) ls(SPK, { id: j.id, k: j.k, at: Date.now() }); }).catch(() => {}).then(() => { spBusy = false; }); }
  function pick() { const s = ls(SPK); if (fresh(s)) { ls(SPK, null); return s; } const Q = ls(QK) || [], b = Q[Q.length - 1]; return b && fresh(b) && b.r.length < 10 ? { id: b.id, k: b.k, at: b.at } : null; } 
  function told(b, ranks) { try { const late = b.r.map((x, i) => ranks && ranks[i] && Date.now() - x.e > 90e3 ? x : null).filter(Boolean), x = late.reduce((p, q) => (ranks[b.r.indexOf(q)] < ranks[b.r.indexOf(p)] ? q : p), late[0]);  const T = document.getElementById('mpToast'); if (!x || !T) return; const nm = (typeof CSEL_NAME !== 'undefined' && CSEL_NAME[x.c]) || (COURSES.find(c => c.id === x.c) || COURSE_DEF[x.c] || {}).name || ''; T.textContent = `Your ${x.tot} is on the ${nm} board (${MED[ranks[b.r.indexOf(x)] - 1]})`; T.hidden = false; T.classList.remove('go'); void T.offsetWidth; T.classList.add('go'); clearTimeout(T._t); T._t = setTimeout(() => { T.hidden = true; }, 3600); } catch (e) {} }  
  function send() { if (!REC_LATER || qBusy) return; const Q = ls(QK) || [], b = Q.find(x => !(st && st.id === x.id)); if (!b) return; qBusy = true; let again = false; 
    fetch('/api/rec/submit', { method: 'POST', headers: JH, body: JSON.stringify({ id: b.id, r: b.r.map(x => ({ c: x.c, f: x.f, g: x.g, n: x.n, a: x.a, h: x.h, sig: x.sig })) }), keepalive: true })
      .then(r => r.status === 400 ? {} : r.ok ? r.json() : null).then(j => { if (!j) return; const Q2 = (ls(QK) || []).filter(x => x.id !== b.id); ls(QK, Q2.length ? Q2 : null); if (j.ok) { keepB(j); relist(); told(b, j.ranks); } again = Q2.length > 0; })
      .catch(() => {}).then(() => { qBusy = false; if (again) send(); }); } 
  function offNote() { const n = document.querySelector('#resCard .recOff'); if (n) n.hidden = navigator.onLine !== false; }
  if (REC_LATER) { addEventListener('online', () => { spare(); send(); offNote(); }); addEventListener('offline', offNote); document.addEventListener('visibilitychange', () => { if (!document.hidden) { spare(); send(); } }); }
  const on = c => REC_ON && C.includes(c) && !!COURSE_DEF[c];
  const fmt = c => NINE.has(c) ? NINE.get(c) : '9';
  const span = (c, f) => { const L = NINE.list(c); return f === 'f9' ? L.slice(0, 9) : f === 'b9' ? L.slice(9, 18) : L; };
  const par = (c, f) => span(c, f).reduce((t, h) => t + h.par, 0);
  const board = (c, f) => (B && B[c] && B[c][f]) || [];
  const tp = d => d > 0 ? '+' + d : d < 0 ? '\u2212' + -d : 'E';
  const label = f => ({ f9: 'Front 9', b9: 'Back 9', '18': '18 holes', '9': '9 holes' })[f] || '';
  const esc = t => String(t).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  const day = d => { const t = new Date(String(d) + 'T12:00:00'); return isNaN(t) ? '' : t.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
  const gname = g => (CHARS[g] || CHARS.neil).name;
  const RYAN_REC_N = true; 
  const recN = e => RYAN_REC_N && e && e.n === 'Piggy' && e.g === 'piggy' ? gname('piggy') : e.n;
  const clean = n => [...String(n || '').normalize('NFC').replace(/[^\p{L}\p{N} .'\-_!&]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, 10).join('').trim();
  const mp = () => !!window.__mpIn || app.classList.contains('mp');
  const face = (who, me) => { const k = ++fN, w = AV.has(who) ? who : 'neil'; return `<span class="mpFace">${softFace(AV.homeArt(w), w, me).replace(/\bid="av/g, `id="r${k}av`).replace(/url\(#av/g, `url(#r${k}av`).replace(/ style="[^"]*"/g, '')}</span>`; }; 
  const rows = (L, c, f, o) => { o = o || {}; return L.length ? L.map((e, i) => `<div class="recRow${e.you ? ' you' : ''}${o.noPar ? ' np' : ''}"><span class="rrk m${i + 1}">${i + 1}</span>${face(e.g, e.you)}<span class="nm"><b><span class="nt">${esc(recN(e) || 'You')}</span>${e.you ? '<span class="new">new</span>' : ''}</b><small>With ${esc(gname(e.g))}${o.noDate ? '' : ' · ' + (e.you ? 'today' : day(e.d))}</small></span><span class="rsc">${e.s}</span>${o.noPar ? '' : `<span class="rtp">${tp(e.s - par(c, f))}</span>`}</div>`).join('') : '<div class="recEmpty">No scores yet. Be the first.</div>'; };
  const CHEV = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 L10.5 8 L6 12.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const recAsk = () => fetch('/api/rec', { cache: 'no-store' }).then(r => r.ok ? r.json() : null); let slotCi = null, slotC = ''; 
  function load() { if (!REC_ON) return; const P = window.__recP; window.__recP = null; (P ? P.then(j => j && j.b ? j : recAsk()) : recAsk()).then(j => { if (!j || !j.b) return; keepB(j); relist(); if (REC_LATER) { spare(); send(); } }).catch(() => {}); }
  const P0 = !/[?&]norecearly\b/.test(location.search); let relN = 0; function relist() { try { if (hl && hl.parentNode) home(hl.parentNode, hl._c); else if (P0 && slotCi && slotCi.isConnected) home(slotCi, slotC); else if (MENU.on) NINEUI.drawHome(); else if (++relN < 80) setTimeout(relist, 500); } catch (e) {} } 
  function home(ci, c) { 
    const f = on(c) ? fmt(c) : null, L = f ? board(c, f) : [];
    if (!L.length) { if (hl) hl.hidden = true; if (REC_SLOT && !B && on(c)) { recSlot(ci, c); slotCi = ci; slotC = c; return; } for (const p of ci.querySelectorAll('.recPh')) p.remove(); ci.classList.remove('recOn'); return; } 
    for (const p of ci.querySelectorAll('.recPh')) p.remove();
    if (!hl) { hl = document.createElement('button'); hl.type = 'button'; hl.className = 'recL'; hl.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); open(hl._c, hl._f); }); }
    if (hl.parentNode !== ci) ci.appendChild(hl); hl.hidden = false; ci.classList.add('recOn'); hl._c = c; hl._f = f;
    const e = L[0], k = c + '|' + f + '|' + e.n + '|' + e.g + '|' + e.s + '|' + e.d; if (hl._k === k) return; hl._k = k;
    hl.innerHTML = `${face(e.g, e.you)}<span class="rl"><em>Course Record</em><span><b>${e.s}</b><i>${tp(e.s - par(c, f))}</i><span class="who">${esc(recN(e))} · ${day(e.d)}</span><span class="vsep" aria-hidden="true"></span><span class="go">View all</span></span></span>`;
    hl.setAttribute('aria-label', `Course Record ${e.s} by ${recN(e)}. View all`); }
  function fling(host, cardOf, done) { 
    let p = null, card = null, base = '';
    host.addEventListener('pointerdown', e => { card = cardOf(e); if (!card || !card.contains(e.target) || e.button > 0 || (e.target.closest && e.target.closest('input,textarea'))) return; if (typeof LBX_FAST !== 'undefined' && LBX_FAST && e.target.closest && e.target.closest('.sea-lbx,.rbX,#mpCodeX,[aria-label="Close"]')) return;  p = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, lt: performance.now(), vx: 0, vy: 0, dx: 0, dy: 0, on: false }; });
    addEventListener('pointermove', e => { if (!p || e.pointerId !== p.id) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; if (!p.on) { if (Math.hypot(dx, dy) < 8) return; p.on = true; try { card.setPointerCapture(p.id); } catch (er) {} const t = getComputedStyle(card).transform; base = t && t !== 'none' ? ' ' + t : ''; card.style.transition = 'none'; }
      const now = performance.now(), dt = Math.max(8, now - p.lt); p.vx = .6 * p.vx + .4 * (e.clientX - p.lx) / dt; p.vy = .6 * p.vy + .4 * (e.clientY - p.ly) / dt; p.lx = e.clientX; p.ly = e.clientY; p.lt = now; p.dx = dx; p.dy = dy;
      card.style.transform = `translate(${dx}px,${dy}px) rotate(${dx * .05}deg)${base}`; }, { passive: true });
    const reset = () => { card.style.transition = card.style.transform = card.style.opacity = ''; };
    const up = e => { if (!p || e.pointerId !== p.id) return; const q = p; p = null; if (!q.on) return; const c = card;
      const eat = ev => { ev.stopPropagation(); ev.preventDefault(); }; c.addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => c.removeEventListener('click', eat, { capture: true }), 0); 
      const sp = Math.hypot(q.vx, q.vy), far = Math.hypot(q.dx, q.dy);
      if (sp > .55 || far > 150) { const ux = sp > .55 ? q.vx / sp : q.dx / far, uy = sp > .55 ? q.vy / sp : q.dy / far, D = Math.max(innerWidth, innerHeight) * 1.1, tx = q.dx + ux * D, ty = q.dy + uy * D;
        c.style.transition = 'transform .3s cubic-bezier(.3,.5,.5,1),opacity .3s'; c.style.transform = `translate(${tx}px,${ty}px) rotate(${tx * .04}deg)${base}`; c.style.opacity = '0';
        setTimeout(() => { if (done() !== 'keep') reset(); }, 300); }
      else { c.style.transition = 'transform .35s cubic-bezier(.3,1.5,.5,1)'; c.style.transform = ''; setTimeout(() => { c.style.transition = ''; }, 380); } };
    addEventListener('pointerup', up); addEventListener('pointercancel', up); }
  function tossHole() { 
    const r = $('#result'); if (r.classList.contains('round')) { const q = r.querySelector('#resBtns [data-a="quit"]'); if (!q) return; q.click(); const t1 = performance.now(), w1 = () => { if (r.hidden || !r.classList.contains('round') || performance.now() - t1 > 20000) { r.style.transition = r.style.transform = r.style.opacity = ''; return; } setTimeout(w1, 120); }; w1(); return 'keep'; } 
    const g = r.querySelector('#resBtns .btn.go:not([hidden])'); if (!g) return; const a = g.dataset.a; g.click();
    if (r.classList.contains('round') || r.hidden) { r.style.animation = 'none'; void r.offsetWidth; r.style.animation = ''; return; } 
    const t0 = performance.now(), wait = () => { if (r.hidden || !r.classList.contains('final') || performance.now() - t0 > 20000) { r.style.transition = r.style.transform = r.style.opacity = ''; return; } setTimeout(wait, 120); }; wait(); return 'keep'; } 
  function open(c, f) { if (!mb) { mb = document.createElement('div'); mb.id = 'recBoard'; mb.hidden = true; mb.setAttribute('role', 'dialog'); mb.setAttribute('aria-modal', 'true'); mb.setAttribute('aria-label', 'Course Record'); document.body.appendChild(mb); fling(mb, () => mb.firstChild, close);
      mb.addEventListener('click', e => { const t = e.target; if (t === mb || t.closest('.rbX')) { sfx('pop'); return close(); } const k = t.closest('[data-f]'); if (k) tab(k.dataset.f); }); }
    mc = c; mf = f; build(); mb.hidden = false; }
  function close() { if (mb) mb.hidden = true; }
  const TABS = [['f9', 'Front 9'], ['b9', 'Back 9'], ['18', '18 holes']];
  function build() { const c = mc, f = mf, cc = COURSES.find(x => x.id === c) || COURSE_DEF[c], nm = (typeof CSEL_NAME !== 'undefined' && CSEL_NAME[c]) || cc.name, k = Math.max(0, TABS.findIndex(t => t[0] === f));
    const tabs = NINE.has(c) ? `<div class="recTabs" role="tablist" style="--k:${k}"><i class="pill" aria-hidden="true"></i>${TABS.map(([v, t]) => `<button type="button" role="tab" data-f="${v}" class="${v === f ? 'on' : ''}" aria-selected="${v === f}">${t}</button>`).join('')}</div>` : '';
    mb.innerHTML = `<div class="rbC"><div class="rbH"><img src="${cc.logo || COURSE_DEF[c].logo}" alt=""><div class="rbT"><b>Course Record</b><small>${esc(nm)}</small></div><button type="button" class="rbX" aria-label="Close"><svg viewBox="0 0 18 18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M4 4l10 10M14 4L4 14"/></svg></button></div>${tabs}<div class="recList">${rows(board(c, f), c, f)}</div></div>`; }
  function tab(f) { if (f === mf || !mb) return; mf = f; const T = mb.querySelector('.recTabs'), k = TABS.findIndex(t => t[0] === f); if (T) { T.style.setProperty('--k', k); for (const b of T.querySelectorAll('button')) { const o = b.dataset.f === f; b.classList.toggle('on', o); b.setAttribute('aria-selected', o); } }
    mb.querySelector('.recList').innerHTML = rows(board(mc, f), mc, f); } 
  function tee() { 
    try { $('#result').classList.remove('recOn'); mid(); } catch (e) {} const c = CID; if (!REC_ON || mp() || !on(c) || NINE.one || (CD_TRYING && c === 'countydown') ) { if (st) { st = null; save(); } return; } 
    const f = fmt(c);
    if (HOLE_N === NINE.first(c) && !(ROUND.holes || []).length) { const s0 = st = { c, f, h: [], id: null };
      if (REC_LATER) { const t = pick(); if (t) { s0.id = t.id; s0.k = t.k; s0.at = t.at; s0.a = Math.max(0, Date.now() - t.at); s0.q = 1; save(); spare(); send(); return; } } save(); 
      fetch('/api/rec/start', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(REC_LATER ? { spare: 1 } : { c, f }) }).then(r => r.ok ? r.json() : null).then(j => { if (j && j.id && st === s0) { s0.id = j.id; s0.k = j.k; s0.at = Date.now(); if (REC_LATER) { s0.a = 0; s0.q = 1; } save(); if (REC_LATER) spare(); } }).catch(() => {}); return; }
    if (st && (st.c !== c || st.f !== f)) { st = null; save(); } }
  function fill(H) { const k = H.length - 1, L = H[k]; if (st && st.id && st.c === CID && k >= 0 && st.h.length === k && H.every((h, i) => i === k || (st.h[i][0] === h.n && st.h[i][1] === h.strokes))) hole(L.n, L.strokes); } 
  function hole(n, s) { if (!st || !st.id || st.c !== CID || st.h.some(x => x[0] === n)) return; st.h.push([n, s, Math.max(0, Date.now() - st.at)]); save(); }
  function fly() { 
    const ui = $('#flyUI'); let rf = ui.querySelector('.recFly'), rp = ui.querySelector('.recPace'); if (rf) rf.hidden = true; if (rp) rp.hidden = true;
    if (!st || st.c !== CID || !on(CID) || mp()) return; const f = st.f, L = board(CID, f), H = ROUND.holes || [];
    if (HOLE_N === NINE.first(CID) && !H.length) { if (!L.length) return; if (!rf) { rf = document.createElement('div'); rf.className = 'recFly'; rf.setAttribute('aria-hidden', 'true'); ((REC_FLY_TAG && ui.querySelector('.fbug')) || ui).appendChild(rf); } 
      rf.innerHTML = `<div class="rfH"><b>Course Record</b><span>${label(f)}</span></div><div class="recList">${rows(L, CID, f, { noDate: true })}</div>`; rf.hidden = false; return; }
    if (H.length < 4) return; const done = H.reduce((a, h) => a + h.strokes, 0), dp = H.reduce((a, h) => a + h.strokes - h.par, 0), proj = done + par(CID, f) - H.reduce((a, h) => a + h.par, 0), pos = L.filter(e => e.s <= proj).length;
    if (pos >= 3) return; if (!rp) { rp = document.createElement('div'); rp.className = 'recPace'; rp.setAttribute('aria-live', 'polite'); ui.querySelector('.fbug').appendChild(rp); }
    const T = L[pos];
    rp.innerHTML = `<span class="pt">${pos ? 'On pace for ' + MED[pos] : 'On record pace'}</span><span class="pr">${T ? `${face(T.g)}<span class="pc"><small>${pos ? MED[pos] : 'Record'}</small><b>${T.s}</b></span>${CHEV}` : ''}<span class="pc"><small>Your pace</small><b class="py">${proj}</b></span></span><span class="pcap">${tp(dp)} thru ${H.length}<i></i>Par in for ${proj}</span>`; rp.hidden = false; }
  function cardHtml(H) { 
    card = null; if (!REC_ON || !st || !st.id || st.c !== CID || mp()) return '';
    const f = st.f, need = span(CID, f).length; if (H.length !== need || st.h.length !== need) return '';
    const tot = H.reduce((a, h) => a + h.strokes, 0), L = board(CID, f), pos = L.filter(e => e.s <= tot).length; if (pos >= 3) { st = null; save(); return ''; }
    let nm0 = ''; try { nm0 = clean(localStorage.getItem('tp_rec_name')); } catch (e) {} 
    const me = { n: nm0, g: G.who, s: tot, you: true }, L2 = L.slice(0, pos).concat([me], L.slice(pos)).slice(0, 3), top = L[0];
    card = { c: CID, f, g: G.who, s: st, tot, done: false };
    const d = top ? tot - top.s : 0;
    const head = pos === 0 ? 'Course record!' : MED[pos] + ' best ever', line = pos === 0 ? (top ? `You beat ${top.n}\u2019s ${top.s}.` : 'First on the board.') : `${d === 0 ? 'Level with' : d === 1 ? 'One shot off' : d + ' shots off'} ${top.n}\u2019s record.`;
    return `<div class="recBox"><div class="recBan p${pos + 1}"><span class="recRos" aria-hidden="true"><i class="a"></i><i class="b"></i><b class="m${pos + 1}">${MED[pos]}</b></span><span class="bt"><b>${head}</b><span>${esc(line)}</span></span></div><div class="recList">${rows(L2, CID, f, { noPar: true })}</div><div class="recSign"><label for="recNm">Your name on the board</label><span class="fld"><input id="recNm" type="text" maxlength="10" placeholder="Add your name" autocomplete="nickname" autocapitalize="words" spellcheck="false" enterkeyhint="done" value="${esc(nm0)}"><span class="cnt">${[...nm0].length}/10</span></span>${REC_LATER && st.q ? `<p class="recOff"${navigator.onLine === false ? '' : ' hidden'}>You\u2019re offline. It\u2019ll go on the board when you\u2019re back online.</p>` : ''}</div></div>`; }
  function mid() {  const R = $('#result'); if (!R) return; if (R.hidden || !((REC_MID && R.classList.contains('recOn')) || (HOLE_MID && R.classList.contains('final') && !R.classList.contains('round') && !app.classList.contains('mp')))) {  R.style.removeProperty('top'); R.style.removeProperty('bottom'); R.style.removeProperty('scale'); R.style.removeProperty('transform-origin'); return; }
    const A = $('#app').getBoundingClientRect(); let hb = A.top; for (const s of ['#top', '#tr']) { const e = $(s); if (e && e.offsetParent) { const r = e.getBoundingClientRect(); if (r.height) hb = Math.max(hb, r.bottom); } }
    const pr = document.createElement('div'); pr.style.cssText = 'position:fixed;top:0;height:0;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);visibility:hidden'; document.body.appendChild(pr); const cs = getComputedStyle(pr), sb = parseFloat(cs.paddingBottom) || 0, stp = parseFloat(cs.paddingTop) || 0; pr.remove();
    R.style.removeProperty('scale'); const u = UIS.s || 1, h = R.offsetHeight * u, bot = A.bottom - Math.max(0, sb - 12) - 10, room = bot - hb; let top = hb + Math.max(8, (room - h) / 2), k = 1;
    if (h > room - 8) { const t0 = A.top + stp + 8, r2 = bot - t0; top = t0 + Math.max(0, (r2 - h) / 2); if (h > r2) { k = Math.max(.72, r2 / h); top = t0; } } 
    if (k < 1) { R.style.setProperty('scale', String(+(k * u).toFixed(3))); R.style.setProperty('transform-origin', u === 1 ? '0 0' : ''); } else R.style.removeProperty('transform-origin');
    R.style.setProperty('top', Math.round(top - A.top) + 'px'); R.style.setProperty('bottom', 'auto'); }
  function midCalc() {  const R = $('#result'); if (!R || !((REC_MID && R.classList.contains('recOn')) || (HOLE_MID && R.classList.contains('final') && !R.classList.contains('round') && !app.classList.contains('mp')))) return null;
    const A = $('#app').getBoundingClientRect(); let hb = A.top; for (const s of ['#top', '#tr']) { const e = $(s); if (e && e.offsetParent) { const r = e.getBoundingClientRect(); if (r.height) hb = Math.max(hb, r.bottom); } }
    const pr = document.createElement('div'); pr.style.cssText = 'position:fixed;top:0;height:0;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);visibility:hidden'; document.body.appendChild(pr); const cs = getComputedStyle(pr), sb = parseFloat(cs.paddingBottom) || 0, stp = parseFloat(cs.paddingTop) || 0; pr.remove();
    const u = UIS.s || 1, h = R.offsetHeight * u, bot = A.bottom - Math.max(0, sb - 12) - 10, room = bot - hb; let top = hb + Math.max(8, (room - h) / 2), k = 1;
    if (h > room - 8) { const t0 = A.top + stp + 8, r2 = bot - t0; top = t0 + Math.max(0, (r2 - h) / 2); if (h > r2) { k = Math.max(.72, r2 / h); top = t0; } }
    return { top: Math.round(top - A.top) + 'px', sc: k < 1 ? String(+(k * u).toFixed(3)) : null, to: u === 1 ? '0 0' : '' }; } 
  function midSet(v) { const R = $('#result'); if (!R || !v) return; R.style.removeProperty('scale'); if (v.sc != null) { R.style.setProperty('scale', v.sc); R.style.setProperty('transform-origin', v.to); } else R.style.removeProperty('transform-origin'); R.style.setProperty('top', v.top); R.style.setProperty('bottom', 'auto'); } 
  addEventListener('resize', () => setTimeout(mid, 80));
  function wire() { const k = card, el = $('#resCard .recBox'); $('#result').classList.toggle('recOn', !!(k && el)); requestAnimationFrame(mid); if (!k || !el) return; k.el = el; const inp = el.querySelector('#recNm'), you = el.querySelector('.recRow.you .nt'), cnt = el.querySelector('.cnt');
    inp.addEventListener('input', () => { const v = [...inp.value].slice(0, 10).join(''); if (v !== inp.value) inp.value = v; cnt.textContent = [...v].length + '/10'; if (you) you.textContent = v.trim() || 'You'; });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } }); }
  async function hmac(kh, msg) { const key = await crypto.subtle.importKey('raw', new Uint8Array(kh.match(/../g).map(x => parseInt(x, 16))), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); const g = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(msg)); return [...new Uint8Array(g)].map(b => b.toString(16).padStart(2, '0')).join(''); }
  async function submit() { 
    const k = card; if (!k || k.done || k.busy) return; k.busy = true; const inp = k.el && k.el.querySelector('#recNm'), typed = clean(inp ? inp.value : ''), nm = typed || clean(gname(k.g));
    if (typed) try { localStorage.setItem('tp_rec_name', typed); } catch (e) {}
    const S = k.s, h = S.h.map(x => [x[0], x[1], x[2]]); let j = null;
    if (S.q) { 
      try { const a = S.a || 0, sig = await hmac(S.k, [S.id, S.c, S.f, k.g, nm, a, h.map(x => x.join('.')).join(',')].join('|')), Q = ls(QK) || []; let b = Q.find(x => x.id === S.id); if (!b) { b = { id: S.id, k: S.k, at: S.at, r: [] }; Q.push(b); }
        b.r.push({ c: S.c, f: S.f, g: k.g, n: nm, a, h, sig, tot: k.tot, e: Date.now() }); while (Q.length > 5) Q.shift(); ls(QK, Q); } catch (e) {}
      k.busy = false; k.done = true; if (st === S) { st = null; save(); } send(); return; }
    try { const sig = await hmac(S.k, [S.id, S.c, S.f, k.g, nm, h.map(x => x.join('.')).join(',')].join('|'));
      const r = await fetch('/api/rec/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: S.id, c: S.c, f: S.f, g: k.g, n: nm, h, sig }), keepalive: true }); j = await r.json(); } catch (e) {}
    k.busy = false; k.done = true; if (st === S) { st = null; save(); } if (j && j.ok) { keepB(j); relist(); } }
  function flush() { if (card && !card.done) submit(); }
  addEventListener('pagehide', flush);
  try { const rs = $('#result'); fling(rs, e => { if (rs.hidden || mp()) return null; if (rs.classList.contains('round')) return TOSS_ROUND && rs.querySelector('#resBtns [data-a="quit"]:not([hidden])') ? rs : null;  if (!rs.classList.contains('final') || !rs.querySelector('#resBtns .btn.go:not([hidden])')) return null; scFit();  const sc = e.target.closest && e.target.closest('.sc'); if (sc && sc.scrollHeight > sc.clientHeight + 2) return null; return rs; }, tossHole); } catch (e) {} 
  try { const mc2 = $('#mpCode .mpCodeCard'); if (mc2) fling(mc2, () => mc2, () => { const x = $('#mpCodeX'); if (x) x.click(); }); } catch (e) {}
  if (TOSS_SHEETS) for (const id of ['clubSheet', 'strikeSheet']) try { const sh = document.getElementById(id); if (sh) fling(sh, e => (sh.hidden || (e.target.closest && e.target.closest('#bigBall')) ? null : sh), () => { closeSheets(); }); } catch (e) {} 
  if (TOSS_QUIT) try { const qu = $('#quitUI'), qc = qu && qu.querySelector('.qcard'); if (qc) { qu.classList.add('tossQ'); fling(qc, () => (qu.hidden ? null : qc), () => { const k = qu.querySelector('[data-q="stay"]'); if (k) k.click(); }); } } catch (e) {}  
  if (REC_ON) setTimeout(load, window.__recP ? 0 : 300);
  return { load, home, open, close, tee, hole, fill, fly, cardHtml, wire, flush, mid, midCalc, midSet,  fling,  get st() { return st; }, get B() { return B; } };
})()); 

function makeAugCam() { return !AUGD ? null : (() => { 
  const P = AUGD.CL, cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = cum[cum.length - 1];
  const at = s => { let i = 1; while (i < P.length - 1 && cum[i] < s) i++; const a = P[i - 1], b = P[i], l = cum[i] - cum[i - 1] || 1, t = (s - cum[i - 1]) / l, du = (b[0] - a[0]) / l, dv = (b[1] - a[1]) / l; return { u: a[0] + du * t * l, v: a[1] + dv * t * l, du, dv, lu: -dv, lv: du }; }; 
  const clear = (u, v, r = 16) => { let top = groundHeight(u, v); for (const t of TREES) if (Math.abs(t.u - u) < t.r + r && Math.abs(t.v - v) < t.r + r && Math.hypot(t.u - u, t.v - v) < t.r + r) top = Math.max(top, groundHeight(t.u, t.v) + t.h); return top; };
  const busy = sd => { let n = 0; for (let s = .1; s < .95; s += .1) { const q = at(s * L), u = q.u + q.lu * 35 * sd, v = q.v + q.lv * 35 * sd; for (const t of TREES) if (Math.hypot(t.u - u, t.v - v) < 22) n++; } return n; };
  const side = busy(1) <= busy(-1) ? 1 : -1; 
  const key = (q, off, h, lift = 8) => { const u = q.u + q.lu * off * side, v = q.v + q.lv * off * side; return [u, v, Math.max(h + (AUGD.bluff ? Math.max(0, groundHeight(0, 0) - groundHeight(u, v)) : 0), clear(u, v) - groundHeight(u, v) + lift)]; }; 
  return { L, at, clear, side, key }; })(); }
function makeHomePath() { return (() => {  
  if (AUGCAM) { const { L, at, key } = AUGCAM, e = at(L), pin = { u: PIN.u, v: PIN.v, du: e.du, dv: e.dv, lu: e.lu, lv: e.lv }, ofs = (q, f) => ({ ...q, u: q.u + q.du * f, v: q.v + q.dv * f });
    const P = [key(at(-46), 6, 24), key(at(L * .15), 28, 36), key(at(L * .44), 40, 48), key(at(L * .69), 40, 50), key(ofs(pin, -52), 40, 36), key(ofs(pin, 18), 34, 28), key(ofs(pin, 40), -18, 30)];
    const K = [[at(L * .44), 20], [at(L * .67), 24], [at(L * .88), 20], [ofs(pin, -10), 10], [pin, 6], [pin, 6], [ofs(pin, -6), 7]].map(([q, h]) => [q.u, q.v, h]);
    const curve = K2 => new THREE.CatmullRomCurve3(K2.map(([u, v, h]) => new THREE.Vector3(u, groundHeight(u, v) + h, -v)), false, 'centripetal');
    return { pos: curve(P), look: curve(K), dur: 42 }; }
  const cu = v => centerU(clamp(v, 0, 300)), P = [[-6, -46, 24], [cu(45) - 28, 45, 36], [cu(130) - 40, 130, 48], [cu(205) - 40, 205, 50], [PIN.u - 40, PIN.v - 52, 36], [PIN.u - 34, PIN.v + 18, 28], [PIN.u + 18, PIN.v + 40, 30]],
    L = [[cu(130), 130, 20], [cu(200), 200, 24], [cu(260), 260, 20], [PIN.u - 2, PIN.v - 10, 10], [PIN.u, PIN.v, 6], [PIN.u, PIN.v, 6], [PIN.u + 2, PIN.v - 6, 7]]; 
  const curve = K => new THREE.CatmullRomCurve3(K.map(([u, v, h]) => new THREE.Vector3(u, groundHeight(u, v) + h, -v)), false, 'centripetal');
  return { pos: curve(P), look: curve(L), dur: 42 }; })(); }
__SP._hp0 = () => (new THREE.Vector3());
__SP._hl0 = () => (new THREE.Vector3());
const HOME_RAISE = 0;  
const HOME_SKY = { tilt: 7, fov: 60 };
 __SP.HOME_FOV = () => (HOME_SKY ? HOME_SKY.fov : 50);
const HOME_UP = () => { if (HOME_SKY) camera.rotateX(HOME_SKY.tilt * Math.PI / 180); };
const HOME_TILT = 0;  
const HOME_CLOUDS = { n: 14, d: 1100 }; 
__SP.HCL = () => ((() => { let m = null; const build = () => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'), pf = [[70, 80, 34], [115, 58, 44], [165, 72, 36], [200, 88, 26], [45, 95, 22], [130, 95, 30]];
    g.fillStyle = INK; pf.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r + 4, 0, 7); g.fill(); }); g.fillStyle = '#fff'; pf.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); g.fillStyle = 'rgba(150,200,235,.45)'; pf.forEach(([x, y, r]) => { g.beginPath(); g.arc(x + 4, y + 8, r * .7, 0, Math.PI); g.fill(); }); 
    const N = HOME_CLOUDS.n, D = HOME_CLOUDS.d, R = rng(77), pos = new Float32Array(N * 12), uv = new Float32Array(N * 8), idx = []; for (let i = 0; i < N; i++) { const a = (i + R() * .6) / N * Math.PI * 2, el = (3.5 + R() * 5.5) * Math.PI / 180, w = 190 + R() * 130, h = w / 2, cx = Math.cos(a) * D, cz = Math.sin(a) * D, cy = Math.tan(el) * D, tx = -Math.sin(a) * w / 2, tz = Math.cos(a) * w / 2;
      pos.set([cx - tx, cy - h / 2, cz - tz, cx + tx, cy - h / 2, cz + tz, cx + tx, cy + h / 2, cz + tz, cx - tx, cy + h / 2, cz - tz], i * 12); uv.set([0, 0, 1, 0, 1, 1, 0, 1], i * 8); const o = i * 4; idx.push(o, o + 1, o + 2, o, o + 2, o + 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
    m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide })); m.frustumCulled = false; m.renderOrder = -1; m.visible = false; scene.add(m); };
  function pre() { if (!HOME_CLOUDS || !HOME_CLOUDS_PRE || m) return; build(); const top = scene.children.map(o => [o, o.visible]); for (const o of scene.children) if (!o.isLight) o.visible = false; m.visible = true; m.position.copy(camera.position); 
    try { cvTouched(); renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1); renderer.render(scene, camera); } catch (e) {} finally { renderer.setScissorTest(false); for (const [o, v] of top) o.visible = v; m.visible = false; } }
  return { pre, update(on, t, op) { if (!HOME_CLOUDS) return; if (!on) { if (m) m.visible = false; return; } if (!m) build(); m.visible = true; m.position.copy(camera.position); m.rotation.y = RM ? 0 : t * .004; if (PLAY_TX) { const o = op == null ? 1 : op; if (m.material.opacity !== o) m.material.opacity = o; } } }; })()); 
function homeCam(dt) {
  MENU.t += dt * (RM ? .5 : 1); const D = homePath.dur, k = (MENU.t % D) / D, e = homeE(k); 
  homePath.pos.getPointAt(e, _hp0); homePath.look.getPointAt(e, _hl0);
  camera.position.copy(_hp0); if (HOME_RAISE) camera.position.y += HOME_RAISE; camLook.copy(_hl0); if (Math.abs(camera.fov - HOME_FOV) > .01) { camera.fov = HOME_FOV; camera.updateProjectionMatrix(); } camera.lookAt(camLook); HOME_UP(); if (HOME_TILT) camera.rotateX(-HOME_TILT * Math.PI / 180); 
  if (PLAY_TX) PTX.home(camera); 
  const fade = MENU.hold || k > .986 || k < .008;  if (fade !== MENU.fade) { $('#homeFade').classList.toggle('on', fade); MENU.fade = fade; } 
}



const PRE_FAST = true;
 const HOME_CADDIE_SLICE = true;
 const SNAP_SEAM = true;
 const SWITCH_WARM = false;
 const HOMESNAP_HIDDEN = true; 
const REHEARSE_SPREAD = { settle: 2 }; 
function bootRehearse(gap) { const H = HOLESYS.cur; if (!H || !MENU.on || H.i !== NINE.first(H.cid)) return; const home = H.cid, t0 = MENU.t, ks = [.03, .18, .33, .5, .66, .82, .95];
  const pose = () => { if (HOLESYS.cur) HOLESYS.cur.warmed = true; WIND.hole(HOLE_N); if (HOME_CADDIE_SLICE) { setupShotSliced(0, 0, 'tee', 2); caddieSync(); } else setupShot(0, 0, 'tee'); updateHUD(); const D = homePath.dur; for (const k of ks) { MENU.t = k * D; homeCam(0); updateCull(); cvTouched(); renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1); try { if (BOOT_WARM1) bootW1Draw(); else renderer.render(scene, camera); } finally { renderer.setScissorTest(false); } } if (DIP_STILL) try { HOMESNAP.bootTake(); } catch (e) {} };
  const back = () => { HOLESYS.go(home, NINE.first(home), [], () => { pose(); MENU.t = t0; homeCam(0); updateCull(); }, { pill: false }); MENU.course = home; };
  if (REHEARSE_SPREAD && gap) return (async () => { for (const id in COURSE_DEF) { if (COURSE_DEF[id].dev || id === home || !HOLESYS.isReady(id, NINE.first(id)) || !MENU.on) continue; HOLESYS.go(id, NINE.first(id), [], pose, { pill: false }); await gap(1); } back(); await gap(REHEARSE_SPREAD.settle); })(); 
  for (const id in COURSE_DEF) { if (COURSE_DEF[id].dev || id === home || !HOLESYS.isReady(id, NINE.first(id))) continue; HOLESYS.go(id, NINE.first(id), [], pose, { pill: false }); }
  back(); }
function bootW1Draw() { 
  const W = [], T = []; scene.traverse(o => { if (!o.isInstancedMesh) return; const L = o.tbL; if (L) { if (!L.k) return; const n = L.n.slice(0, L.k); let t = 0; for (let i = 0; i < L.k; i++) { if (L.n[i] > 1) L.n[i] = 1; t += L.n[i] * L.c[i] / 3; } T.push([L, n, L.tri]); L.tri = t; } else if (o.count > 1) { W.push([o, o.count]); o.count = 1; } });
  try { renderer.render(scene, camera); } finally { for (const [o, c] of W) o.count = c; for (const [L, n, t] of T) { L.n.set(n); L.tri = t; } } }
const DIP_STILL = false;  
const SNAP_KEEP = true; 




const COURSE_FLIP = true;
function courseFlip(box, fn) { if (!COURSE_FLIP || CSEL_BOOK || !box || !box.animate) return fn();  const cs = [...box.querySelectorAll('.course')], r0 = cs.map(x => x.getBoundingClientRect());
  box.classList.add('flipNow'); fn(); cs.forEach((x, i) => { const a = r0[i], b = x.getBoundingClientRect(); if (!a.width || !b.width) return; const dx = a.left + a.width / 2 - (b.left + b.width / 2), dy = a.top + a.height / 2 - (b.top + b.height / 2), k = a.width / b.width;
    if (Math.abs(dx) < .5 && Math.abs(dy) < .5 && Math.abs(k - 1) < .004) return; try { x.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + k + ')' }, { transform: 'none' }], { duration: 180, easing: 'ease-out' }); } catch (e) {} });
  requestAnimationFrame(() => box.classList.remove('flipNow')); }

__SP.$43f363c5 = () => { try { for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (k && k.startsWith('tp_hsnap:')) localStorage.removeItem(k); } } catch (e) {}
};
const HOMESNAP = { frame() {}, cover() {}, clear() {}, hidden() {}, bootTake() {}, shown: false, keys: [] };


function settleTips(ms) { app.classList.add('settling'); clearTimeout(settleTips.to); settleTips.to = setTimeout(() => app.classList.remove('settling'), ms); } 
const TRACER_DRAWON = null;   
const TRACER_FADE_CLEAN = true; 
const FLY_FOV_MATCH = true;
let FLY_FOVR = 52; 
const TRACER_FADE = { ms: 550, lead: .6 };   
const TRF = { t0: 0 };
function trDraw() { 
  const k = Math.min(1, (performance.now() - TRF.t0) / TRACER_DRAWON.ms), f = 1 - Math.pow(1 - k, 3), n = Math.max(1, Math.ceil(f * TR.segs)), top = document.getElementById('trTop');
  if (k < 1) { tracer.geometry.setDrawRange(0, n * 6 * TR.rad); tracerInk.geometry.setDrawRange(0, n * 6 * TR.rad); trShadow.geometry.setDrawRange(0, n * 6); const rf = Math.max(0, (f - .7) / .3);
    for (const m of rings.children) { if (m.userData.op == null) m.userData.op = m.material.opacity; m.material.opacity = m.userData.op * rf; } if (top) top.style.opacity = '0'; return; }
  tracer.geometry.setDrawRange(0, Infinity); tracerInk.geometry.setDrawRange(0, Infinity); trShadow.geometry.setDrawRange(0, Infinity); for (const m of rings.children) if (m.userData.op != null) m.material.opacity = m.userData.op; if (top) top.style.opacity = ''; TRF.t0 = 0; } 
function trFade() { if (TRACER_DRAWON) return trDraw(); const k = Math.min(1, (performance.now() - TRF.t0) / TRACER_FADE.ms), f = k * k * k * (k * (k * 6 - 15) + 10), top = document.getElementById('trTop');
  if (TRACER_FADE_CLEAN) tracer.renderOrder = k < 1 ? 3 : 5; 
  tracer.material.opacity = .96 * f; tracerInk.material.opacity = .9 * f; trShadow.material.opacity = (trShadow.userData.op != null ? trShadow.userData.op : .25) * f;
  for (const m of rings.children) { if (m.userData.op == null) m.userData.op = m.material.opacity; m.material.opacity = m.userData.op * f; } if (top) top.style.opacity = k < 1 ? f.toFixed(3) : '';
  if (k >= 1) TRF.t0 = 0; } 
const FLY_RETURN = { full: [2, 2.8, 450], skip: [1.3, 1.7, 900], hud: .6 };  






__SP.FLY = () => ((() => {
  const seen = new Set(), tRun = () => AUGCAM ? 8.6 * clamp(Math.sqrt(AUGCAM.L / 297), .8, 1.25) : 8.6,  T_PAUSE = 0, T_ORB = 5.2, T_BACK = 1.2; let S = null, after = null, T_RUN = 8.6; 
  const _p = new THREE.Vector3(), _l = new THREE.Vector3(), _o = new THREE.Vector3(), gp = (u, v, h) => new THREE.Vector3(u, groundHeight(u, v) + h, -v);
  function start(key, done) {
    if (TUT_PLAY && CID === 'tut') return TUT_WELCOME && TUT_HOLD && !seen.has('tut:hold') ? (seen.add('tut:hold'), hold(done)) : false;  
    if (seen.has(key)) return false; seen.add(key); after = done; T_RUN = tRun();
    const cu = v => centerU(clamp(v, 0, 300)), C = { u: GREEN.c[0], v: GREEN.c[1] }, cv = K => new THREE.CatmullRomCurve3(K.map(([u, v, h]) => gp(u, v, h)), false, 'centripetal');
    let P, L; if (AUGCAM) { 
      const { at, clear } = AUGCAM, k = AUGCAM.L / 297, hk = clamp(.55 + .45 * k, .75, 1), e = at(AUGCAM.L), K = (q, h) => [q.u, q.v, Math.max(h * hk, clear(q.u, q.v, 18) - groundHeight(q.u, q.v) + 12)], Z = q => [q.u, q.v, 0], toC = d => ({ u: C.u - e.du * d, v: C.v - e.dv * d });
      P = cv([K(at(-75), 92), K(at(35 * k), 92), K(at(110 * k), 88), K(at(180 * k), 80), K(at(232 * k), 70), K({ u: C.u - e.du * 62 + e.lu * 6, v: C.v - e.dv * 62 + e.lv * 6 }, 60)]);
      L = cv([Z(at(55 * k)), Z(at(125 * k)), Z(at(195 * k)), Z(at(250 * k)), Z(toC(22)), Z(C)]); }
    else { P = cv([[cu(0), -75, 92], [cu(35), 35, 92], [cu(110), 110, 88], [cu(180), 180, 80], [cu(232), 232, 70], [C.u - 6, C.v - 62, 60]]); 
      L = cv([[cu(55), 55, 0], [cu(125), 125, 0], [cu(195), 195, 0], [cu(250), 250, 0], [C.u, C.v - 22, 0], [C.u, C.v, 0]]); }
    const E = P.getPointAt(1), gy0 = groundHeight(C.u, C.v);
    let Ho; if (AUGCAM) { const a0 = Math.atan2(E.x - C.u, -E.z - C.v), R0 = Math.hypot(E.x - C.u, -E.z - C.v); Ho = 42; for (let i = 0; i <= 16; i++) { const k = i / 16, a = a0 - 1.1 * k, R = lerp(R0, 46, k); Ho = Math.max(Ho, AUGCAM.clear(C.u + Math.sin(a) * R, C.v + Math.cos(a) * R, 10) - gy0 + 8); } } 
    S = { t: 0, fh: FLY_HOLD, P, L, C, gy0, Ho, a0: Math.atan2(E.x - C.u, -E.z - C.v), R0: Math.hypot(E.x - C.u, -E.z - C.v), H0: E.y - gy0, from: camera.position.clone(), fromLook: camLook.clone(), fov: 52, vel: new THREE.Vector3() };
    app.classList.toggle('flyHud', FLY_HUD && (FLY_HUD1 || HOLE_N !== NINE.first(CID) || (MP_FLY_HUD1 && app.classList.contains('mp'))));  app.classList.add('droning'); noTrans(true); requestAnimationFrame(() => requestAnimationFrame(() => noTrans(false)));  $('#flyUI .flogo').src = COURSE_LOGO; $('#flyUI .flogo').classList.toggle('thin', CID === 'augusta'); $('#flyUI .fcl').classList.toggle('noglint', CID === 'augusta'); $('#flyUI .fpin').classList.remove('out'); $('#flyUI').hidden = false; try { if (REC_ON) REC.fly(); } catch (e) {}  tracer.visible = tracerInk.visible = trShadow.visible = rings.visible = false; straightRef.visible = false; treeMk.visible = false;
    return true;
  }
  function hold(done) { const cu = v => centerU(clamp(v, 0, 300)); after = done || null; S = { hold: true, t: 0, hp: gp(cu(0), -75, 92), hl: gp(cu(55), 55, 0), fov: 52, vel: new THREE.Vector3() }; 
    app.classList.remove('flyHud'); app.classList.add('droning'); noTrans(true); requestAnimationFrame(() => requestAnimationFrame(() => noTrans(false)));  $('#flyUI').hidden = true; tracer.visible = tracerInk.visible = rings.visible = false; return true; }
  function release() { if (!S || !S.hold) return; S.hold = false; end(false); if (S && S.back && TUT_DROP_K) S.back.k = TUT_DROP_K; } 
  function step(dt, pos, look) {
    if (S.hold) { S.t += dt; pos.copy(S.hp); look.copy(S.hl); S.fov = 52; if (S.t > 4 && !window.__TUTOR) release(); return; } 
    if (S.back && FLY_RETURN) { const B = S.back; B.t += dt; 
      if (!B.P) { const P3 = pos.clone(), fw = _o.copy(look).sub(pos); fw.y = 0; if (fw.lengthSq() < 1e-6) fw.set(0, 0, -1); fw.normalize(); const d = B.pos.distanceTo(P3), F = FLY_RETURN;
        B.dur = (B.skip ? clamp(F.skip[0] + d / F.skip[2], F.skip[0], F.skip[1]) : clamp(F.full[0] + d / F.full[2], F.full[0], F.full[1])) * (B.k || 1);  const T = B.dur, hA = clamp(d * .1, 6, 35);
        B.P = [B.pos.clone(), B.pos.clone().addScaledVector(B.v, T / 3), P3.clone().addScaledVector(fw, clamp(d * .18, 10, 60)).add(new THREE.Vector3(0, hA + clamp(d * .06, 4, 20), 0)), P3]; B.sg = B.v.lengthSq() > 1 ? 1 : 0; 
        B.d0 = B.look.clone().sub(B.pos); B.L0 = B.d0.length(); B.d0.normalize(); B.q = new THREE.Quaternion(); B.hud = false; }
      const T = B.dur, x = Math.min(1, B.t / T), sp = B.sg ? x + x * x - x * x * x : .5 - .5 * Math.cos(Math.PI * x); 
      B.P[3].copy(pos); const [P0, P1, P2, P3] = B.P, u = 1 - sp; _p.set(0, 0, 0).addScaledVector(P0, u * u * u).addScaledVector(P1, 3 * u * u * sp).addScaledVector(P2, 3 * u * sp * sp).addScaledVector(P3, sp * sp * sp);
      const d1 = _o.copy(look).sub(pos), L1 = d1.length(); d1.normalize(); const kr = smoother(Math.min(1, x / .9)); 
      B.q.setFromUnitVectors(B.d0, d1); const qi = new THREE.Quaternion().slerp(B.q, kr); _l.copy(B.d0).applyQuaternion(qi).multiplyScalar(lerp(B.L0, L1, kr)).add(_p);
      pos.copy(_p); look.copy(_l); S.fov = lerp(B.fov, FLY_FOV_MATCH ? FLY_FOVR : 52, smoother(x));
      if (!B.hud && T - B.t <= FLY_RETURN.hud) { B.hud = true; app.classList.remove('droning'); }
      if (TRACER_FADE && TRACER_FADE.lead && !B.tr && T - B.t <= TRACER_FADE.lead) { B.tr = true; tracer.visible = tracerInk.visible = rings.visible = true; tracerDirty = true; TRF.t0 = performance.now(); }  
      if (B.t >= T) { if (!B.hud) app.classList.remove('droning'); done(); } return; }
    if (S.back) { 
      const B = S.back; B.t += dt; const x = Math.min(1, B.t / B.dur), k = .5 - .5 * Math.cos(Math.PI * x), m = 1 - k; 
      const d = B.pos.distanceTo(pos), cy = Math.max(B.pos.y, pos.y) + Math.min(40, d * .12); 
      const y = lerp(lerp(B.pos.y, cy, smooth(0, .35, x)), pos.y, smoother(Math.min(1, Math.max(0, (x - .5) / .5)))); 
      _p.set(m * B.pos.x + k * pos.x, y, m * B.pos.z + k * pos.z);
      const kl = .5 - .5 * Math.cos(Math.PI * Math.min(1, x * 1.08)); _l.copy(B.look).lerp(look, kl); pos.copy(_p); look.copy(_l); S.fov = lerp(B.fov, 52, k);
      if (B.t >= B.dur) done(); return; }
    if (S.fh > 0) { S.fh--; if (!(PLAY_TX && PTX.busy)) dt = 0; }  S.t += PLAY_TX ? dt * PTX.rate() : dt; const t = S.t, { C } = S;
    const O = 2.6, t0 = T_RUN - O; 
    { const r = Math.min(1, t / T_RUN), e = r * r * (3 - 2 * r) * .6 + r * .4; S.P.getPointAt(e, _p); S.L.getPointAt(e, _l); S.fov = 52; }
    if (t > t0) { const xo = clamp((t - t0) / T_ORB, 0, 1), k = FLY_RETURN ? xo * (.4 + xo * (2.2 - 1.6 * xo)) : .4 * xo + .6 * (.5 - .5 * Math.cos(Math.PI * xo));  
      const a = S.a0 - 1.1 * k, R = lerp(S.R0, 46, k), H = lerp(S.H0, S.Ho ?? 42, k), w = smoother(Math.min(1, (t - t0) / O)); 
      _p.lerp(_o.set(C.u + Math.sin(a) * R, S.gy0 + H, -(C.v + Math.cos(a) * R)), w); _l.lerp(_o.set(C.u, S.gy0, -C.v), w); S.fov = 52 - 8 * k * w; }
    pos.copy(_p); look.copy(_l);  if (PLAY_TX) PTX.fly(dt, pos, look, S); 
    if (FLY_RETURN) { if (S.pp && dt > 0) { _o.copy(_p).sub(S.pp).divideScalar(dt); S.vel.lerp(_o, .5); } (S.pp || (S.pp = new THREE.Vector3())).copy(_p); } 
    if (t >= t0 + T_ORB - .2) $('#flyUI .fpin').classList.add('out'); 
    if (t >= t0 + T_ORB + .4) end(); 
  }
  function end(skip) { 
    if (!S || S.back) return; S.back = { dur: skip ? .9 : T_BACK, t: 0, pos: camera.position.clone(), look: camLook.clone(), fov: camera.fov, arc: Math.min(26, camera.position.distanceTo(ball.position) * .08), skip: !!skip, v: FLY_RETURN && skip && S.vel ? S.vel.clone() : new THREE.Vector3() };
    if (!FLY_RETURN) app.classList.remove('droning'); $('#flyUI').hidden = true; clearTimeout(settleTips.to); app.classList.add('settling');
  }
  function done() { if (TRACER_FADE && !(S && S.back && S.back.tr)) TRF.t0 = performance.now(); if (FLY_SETTLE) FLY_CALM_AT = performance.now() + FLY_SETTLE_MS; S = null; settleTips(250); tracer.visible = tracerInk.visible = rings.visible = true; tracerDirty = true; const f = after; after = null; if (f) setTimeout(f, 300); }
  function stop() { if (!S) return; S = null; after = null; app.classList.remove('droning', 'settling'); $('#flyUI').hidden = true; } 
  $('#flyUI .fskip').addEventListener('click', e => { e.stopPropagation(); sfx('pop'); end(true); });
  return { start, step, end, stop, release, get held() { return !!(S && S.hold); }, reset() { seen.clear(); }, get on() { return !!S; }, get landing() { return !!(S && S.back && S.back.tr); }, get homeK() { const B = S && S.back; return B && B.dur ? smoother(Math.min(1, B.t / B.dur)) : 0; } , get orbK() { if (!S || S.hold) return 0; if (S.back) return 1; return clamp((S.t - (T_RUN - 2.6)) / (T_ORB + .4), 0, 1); }  , get green() { return !!S; } , get fov() { return S ? S.fov : 52; } };
})());
__SP.$26c8e593 = () => { window.__FLY = FLY;
}; 
const PLAY_TX_ONE = 'e'; 
__SP.PLAY_TX = () => (PLAY_TX_ONE && !RM ? PLAY_TX_ONE : ''); 
const TUT_AGAIN_INPLACE = true; 
const PTX_WIN = true; 
const PTX_PAD = true; 
const PTX_TUT = true; 
__SP.PTX_COL = () => ({ hunt: '#0b3152', augusta: '#1f6b3a', ...(PV_CREST ? { pinevalley: '#6a1626' } : {}) });  
const PTX_ROUND = 48; 
const PR_UNDER = true; 
function prUnder() { if (!PR_UNDER || PR_FORCE || !MENU.on || !BOOT.on || !PTX.busy) return; const p = MENU.pr || GLMAX; if (!p || p === glPR) return; SC.pending = p; applyPendingPR(); SC.hist.length = 0; if (PR_ALIGN) { if (SC.ownH) SC.ownH.length = 0; if (SC.vH) SC.vH.length = 0; }  if (PR_REMEMBER && !PR_HOLD) try { localStorage.setItem('tp_pr', String(glPR)); } catch (e) {} } 
__SP.PTX = () => ((() => {
  let busy = false;
  const sm = x => x * x * x * (x * (x * 6 - 15) + 10), _d = new THREE.Vector3(), _e = new THREE.Vector3(), _q = new THREE.Quaternion(), _qi = new THREE.Quaternion();
  const raf2 = f => requestAnimationFrame(() => requestAnimationFrame(f)); 
  const A = (e, k, o) => e.animate(k, Object.assign({ fill: 'both' }, o));
  const grab = k => { const d = new THREE.Vector3(); camera.getWorldDirection(d); return { k, p: camera.position.clone(), d, fov: camera.fov, t: 0, dur: 0 }; }; 
  const layer = el => { let o = document.getElementById('ptx'); if (!o) { o = document.createElement('div'); o.id = 'ptx'; o.setAttribute('aria-hidden', 'true'); el.parentNode.appendChild(o); } o.className = ''; o.textContent = ''; o.hidden = false; if (PTX_WIN) { const w = document.documentElement.classList.contains('dbox'), host = w ? document.body : el.parentNode; if (o.parentNode !== host) host.appendChild(o); if (w) o.classList.add('win'); }  return o; };
  const fin = (o, ms) => setTimeout(() => { if (o) { try { o.getAnimations({ subtree: true }).forEach(a => a.cancel()); } catch (e) {} o.hidden = true; o.textContent = ''; } busy = false; }, ms);
  const rel = (e, o) => { const r = e.getBoundingClientRect(), q = o.getBoundingClientRect(); return { x: r.left - q.left, y: r.top - q.top, w: r.width, h: r.height, cx: r.left - q.left + r.width / 2, cy: r.top - q.top + r.height / 2 }; };
  const swap = (el, g) => { el.style.transition = 'none'; g(); if (TUT_PRE && TUT_PRE.hide && !BOOT.on && el.classList.contains('done')) el.hidden = true;  setTimeout(() => { el.style.transition = ''; }, 700); }; 
  const mk = (o, cls, w, h) => { const d = document.createElement('div'); d.className = cls; d.style.width = w + 'px'; d.style.height = h + 'px'; o.appendChild(d); return d; };
  const far = (c, W, H) => Math.max(Math.hypot(c.cx, c.cy), Math.hypot(W - c.cx, c.cy), Math.hypot(c.cx, H - c.cy), Math.hypot(W - c.cx, H - c.cy)) + 8;
  function blades(o, Fm, sets, N = 12) { 

    const L = Math.ceil(Fm + 80), Hb = Math.ceil(4 * (Fm + 80) * Math.tan(Math.PI / N) + 8), bl = [];
    for (const [col, da] of sets) for (let i = 0; i < N; i++) { const d = mk(o, 'bl', L, Hb); d.style.background = col; bl.push([d, i, da]); }
    const tf = (c, a, tw, i, da) => `translate(${c.cx.toFixed(1)}px,${c.cy.toFixed(1)}px) rotate(${(i * 360 / N + tw).toFixed(2)}deg) translate(${Math.max(0, a + da).toFixed(1)}px,${(-Hb / 2).toFixed(1)}px)`;
    return { k: 1 / Math.cos(Math.PI / N), run: (c, ks, dur) => bl.forEach(([d, i, da]) => A(d, ks.map(k => ({ transform: tf(c, k.a, k.tw, i, da), offset: k.o, easing: k.e || 'linear' })), { duration: dur })) }; }
  function crest(g, el) { const FR = window.__ptxFrom || null; window.__ptxFrom = null; const o = layer(el); if (FR) { if (o.parentNode !== document.body) document.body.appendChild(o); o.classList.add('win'); o.style.zIndex = '2147483001'; } else o.style.zIndex = ''; 
    const W = o.clientWidth, H = o.clientHeight, sel = FR ? null : document.querySelector('#courses .course.sel'), im = FR ? FR.el : sel && sel.querySelector('img'), r = FR ? rel(FR.el, o) : sel ? rel(im || sel, o) : { cx: W / 2, cy: H * .8, w: 60 }, c = { cx: W / 2, cy: H * .45 };
    const D = Math.round(Math.min(W * .5, 200)), RIM = 5, I = blades(o, far(c, W, H), [['#1d2a1a', 0], [(PTX_COL && PTX_COL[FR ? FR.id : sel && sel.dataset.id]) || '#fffaf0', RIM]], PTX_ROUND), R = far(c, W, H) * I.k + RIM, cr = document.createElement('div'); cr.className = 'cm'; cr.style.width = cr.style.height = D + 'px';
    const bgc = PTX_PAD && !im && sel && sel.style.backgroundImage; if (bgc) { cr.style.backgroundImage = sel.style.backgroundImage; cr.style.backgroundSize = sel.style.backgroundSize; cr.style.backgroundPosition = '50% 50%'; cr.style.backgroundRepeat = 'no-repeat'; } else { const ci = document.createElement('img'); ci.alt = ''; ci.src = im ? im.src : COURSE_LOGO; if (im && im.classList.contains('thin')) cr.classList.add('thin'); cr.appendChild(ci); } o.appendChild(cr);  
    const at = (x, y, s, rt) => `translate(${(x - D / 2).toFixed(1)}px,${(y - D / 2).toFixed(1)}px) rotate(${rt}deg) scale(${s.toFixed(4)})`, s0 = (r.w || 60) / D;
    const hide = im ? A(im, [{ opacity: 0 }, { opacity: 0 }], { duration: 1500 }) : null; if (bgc) { sel.style.backgroundImage = 'none'; setTimeout(() => { if (sel.style.backgroundImage === 'none') sel.style.backgroundImage = bgc; }, 1500); }  
    A(cr, [{ transform: at(r.cx, r.cy, s0, 0), easing: 'cubic-bezier(.3,1.25,.5,1)' }, { transform: at(c.cx, c.cy, 1, 360), offset: .8 }, { transform: at(c.cx, c.cy, 1, 360) }], { duration: 560 }); 
    I.run(c, [{ a: R, tw: 0, o: 0, e: 'cubic-bezier(.45,0,.3,1)' }, { a: D / 2 - 3, tw: 20, o: .72 }, { a: D / 2 - 3, tw: 20, o: .82, e: 'ease-in' }, { a: -RIM, tw: 26, o: 1 }], 560);  if (PR_UNDER) try { const b0 = o.querySelector('.bl'), an = b0 && b0.getAnimations()[0], chk = () => { if (!busy) return; const t = an.currentTime; if (t != null && t >= 560 * .82) { try { prUnder(); } catch (e) { console.error(e); } } else if (an.playState === 'running') requestAnimationFrame(chk); }; if (an) requestAnimationFrame(chk); } catch (e) {} 
    setTimeout(() => { swap(el, g); raf2(() => { I.run(c, [{ a: -RIM, tw: 26, o: 0, e: 'cubic-bezier(.3,.55,.35,1)' }, { a: R, tw: 56, o: 1 }], 600);
      A(cr, [{ transform: at(c.cx, c.cy, 1, 360), opacity: 1 }, { transform: at(c.cx, c.cy, 1.35, 360), opacity: 0 }], { duration: 300, easing: 'cubic-bezier(.4,0,.8,.5)' }); fin(o, 640); setTimeout(() => { if (hide) hide.cancel(); }, 660); }); }, 600); }
  function run(go, el) { if (!PLAY_TX) return false; if (busy) return true; if (!el || el.hidden || !el.classList.contains('home') || !MENU.on || window.__mpRoom || ROUND.auto) return false;
    const f = { e: crest }[PLAY_TX]; if (!f) return false; busy = true; let gone = false; const g = () => { if (gone) return; gone = true; go(); };
    try { f(g, el); return true; } catch (e) { console.error(e); busy = false; const o = document.getElementById('ptx'); if (o) { o.hidden = true; o.textContent = ''; } return gone; } }
  function fly() {} 
  const rate = () => 1, hcl = () => 0; 
  function home() {} 
  return { run, fly, rate, hcl, home, get busy() { return busy; } }; })());
__SP.$9621c939 = () => { window.__PTX = PTX;
};

__SP.QUIT = () => ((() => {
  const ui = $('#quitUI');
  function ask() { ui.hidden = false; const k = ui.querySelector('[data-q="stay"]'); if (k) k.focus({ preventScroll: true }); }
  const QUIT_CADDIE_SLICE = true; 
  const quitSetup = () => { if (QUIT_CADDIE_SLICE && HOME_CADDIE_SLICE) setupShotSliced(0, 0, 'tee', 2); else setupShot(0, 0, 'tee'); };
  function home() { try { const r = document.getElementById('result'), after = !!(r && !r.hidden && r.classList.contains('round')); tpa(TUT_ON ? 'tutorial_quit' : after ? 'home_after_round' : 'round_quit', TPA.st ? TPA.st() : null); if (!after) TPH.r = 0; } catch (e) {} 
  if (OSL_BACK_LINK || (LAB_M && CID === 'lab') || (PV_M && CID === 'pinevalley' && !PV_PUBLIC ) || (CD_M && CID === 'countydown' && !CD_PUBLIC) ) { try { sessionStorage.removeItem('tp_at'); sessionStorage.removeItem('tp_round'); } catch (e) {} location.replace(location.pathname + location.search); return; }  
    if (TUT_INPLACE && TUT_ON && !TUT_M) { 
      try { localStorage.setItem('tp_tut_done', '1'); } catch (e) {} const c = COURSE_DEF[store.get('course', 'hunt')] ? store.get('course', 'hunt') : 'hunt', T = TUTOR; TUT_ON = false; TUTOR = null; window.__TUTOR = null; try { T && T.stop(); } catch (e) { console.error(e); } try { $('#playBtn').textContent = 'Play'; } catch (e) {}
      if (HOME_BG_WARM) try { HOMESNAP.cover(c); } catch (e) {} MENU.hold = true; HOLESYS.go(c, NINE.first(c), [], () => { MENU.hold = false; WIND.hole(HOLE_N); quitSetup(); updateHUD(); MENU.t = 0; }, { pill: false }); }
    if (HOLE_N !== NINE.first(CID)) { if (HOME_SPREAD && HOLESYS.isReady(CID, NINE.first(CID))) HOMSP.free = performance.now() + HOME_SPREAD.free;  if (HOME_BG_WARM) try { HOMESNAP.cover(CID); } catch (e) { console.error(e); } MENU.hold = true; HOLESYS.go(CID, NINE.first(CID), [], () => { MENU.hold = false; WIND.hole(HOLE_N); quitSetup(); updateHUD(); MENU.t = 0; }, { pill: false }); } 
    const el = $('#boot'); BOOT.on = true; if (!MENU.hold) MENU.t = 1.4; 
    if (el) { el.style.transition = 'none'; el.hidden = false; el.classList.remove('done'); void el.offsetWidth; requestAnimationFrame(() => requestAnimationFrame(() => { el.style.transition = ''; })); } 
    try { setHome(true); } catch (e) { console.error(e); } if (QUIT_SETTLE) try { HOLESYS.settle(); } catch (e) {} 
    if (QUIT_HOME_FIX && el && !el.classList.contains('home')) { try { el.classList.add('home'); BOARD.home(); } catch (e) { console.error(e); } } 
    const step = f => { try { f(); } catch (e) { console.error(e); } }; 
    step(() => { shotCut(); G.parPend = null; }); 
    step(() => { clearTimeout(G.resTO); if (G.drop) DROP.close(); FLY.stop(); FLY.reset(); }); 
    step(() => { $('#result').hidden = true; $('#result').classList.remove('final'); app.classList.remove('resulting', 'flying', 'previewing', 'swinging', 'settling'); G.preview = null; G.camTween = null; });
    step(() => { if (G.lefty !== handFor(G.who)) { G.lefty = handFor(G.who); setHand(false); G.curve = curveDefault(); } G.stroke = 1; G.log = []; G.gimmeAdd = 0; G.view = 'swing'; G.aimGoal = 0; G.aimT = 0; aimFrame = null; newWind(); quitSetup(); updateHUD(); tracerDirty = true; });
  }
  let busy = 0; const act = (b, e) => { if (!b || performance.now() - busy < 400) return; busy = performance.now(); e.preventDefault(); sfx('pop'); ui.hidden = true; if (b.dataset.q === 'quit') home(); };
  window.addEventListener('click', e => { if (performance.now() - busy < 450 && !ui.contains(e.target)) { e.stopPropagation(); e.preventDefault(); } }, true); 
  ui.addEventListener('pointerup', e => act(e.target.closest('button'), e)); 
  ui.addEventListener('click', e => { const b = e.target.closest('button'); if (b) act(b, e); else if (e.target === ui) ui.hidden = true; });
  $('#homeBtn').addEventListener('click', e => { e.stopPropagation(); sfx('pop'); ask(); });
  return { ask, home };
})());

const TUT_PRE = { css: true, fn: true, hide: true, flag: true, geese: true }; 
const TPS = { css: null, fn: null, src: null, done: false }; 
function tutPrep() { 
  if (!TUT_PRE || TPS.done || TUT_ON || ROUND.auto || !window.__TUT_SRC) return false; try { if (!tutWanted()) return false; } catch (e) { return false; } TPS.done = true; const src = window.__TUT_SRC; let did = false;
  if (TUT_PRE.fn) try { TPS.fn = new Function("'use strict'; return " + src); TPS.src = src; did = true; } catch (e) { TPS.fn = null; } 
  if (TUT_PRE.css) try { const a = src.indexOf('/*TUT_CSS{*/'), b = src.indexOf('/*}TUT_CSS*/'); if (a > 0 && b > a) { const t = (0, eval)('(' + src.slice(a + 12, b) + ')'); if (typeof t === 'string') { const s = document.createElement('style'); s.textContent = t; document.head.appendChild(s); TPS.css = s; did = true; } } } catch (e) { console.error(e); } 
  return did; }
function tutCssTake() { const s = TPS.css; TPS.css = null; return s && s.isConnected ? s : null; } 
function tutCssDrop() { const s = TPS.css; TPS.css = null; if (s) s.remove(); } 
__SP.TUTOR_MK = () => (TUT_PLAY ? () => window.__TUT_SRC ? (TUT_PRE && TUT_PRE.fn && TPS.fn && TPS.src === window.__TUT_SRC ? TPS.fn.call(window) : eval(window.__TUT_SRC)) : null : null);  
__SP.TUTOR = () => (TUT_M && TUTOR_MK ? TUTOR_MK() : null);
__SP.$a87c2b0e = () => { window.__TUTOR = TUTOR;
};
function setHome(on) {
  if (!on && TUT_PRE && TPS.css && !TUT_ON) tutCssDrop(); 
  if (!on && BOARD_LAZYPICK) PICKQ.flush(); 
  if (!LTR.net) { LTR.net = true; __SP.$ltrNet(); } ltrAhead();  BOOT_AHEAD_ON = false;  MENU.on = on; if (!on) hudFlush('play');  app.classList.toggle('atHome', on); if (!on) animWakeHud();  try { HOLESYS.ahead(); } catch (e) {} 
  tracer.visible = tracerInk.visible = trShadow.visible = rings.visible = !on; if (on) { straightRef.visible = false; if (TRAIL_LAZY) trailFree();  treeMk.visible = false; try { ttx.setTransform(1, 0, 0, 1, 0, 0); ttx.clearRect(0, 0, trTop.width, trTop.height); TT.drawn = false; trTop.style.visibility = 'hidden'; } catch (e) {} } 
  if (PR_FORCE) {} else if (on) { MENU.pr = glPR; SC.pending = Math.min(GLMAX, HOME_PR, HOME_PR_PLAY ? glPR : 1e9); }   else { SC.pending = MENU.pr || GLMAX; SC.hist.length = 0; if (PR_ALIGN) { if (SC.ownH) SC.ownH.length = 0; if (SC.vH) SC.vH.length = 0; }  tracerDirty = true; } 
  if (DESK_FULL && DESK_FULL.play !== !on) { DESK_FULL.play = !on; try { dispatchEvent(new Event('resize')); } catch (e) {} } 
}

const SWIPE_HUSH = true; 
__SP.HOMEAV = () => ((() => {
  let f = null, who = null, T = null, blinkT = -1, nextBlink = 1.2, look = { x: 0, y: 0 }, lookT = { x: 0, y: 0 }, nextLook = .8, talk = null, nextTalk = 1.1, lastM = '', idleM = 'rest', idleT = 3;
  const vis = c => /[ae]/i.test(c) ? 'wide' : /[ou]/i.test(c) ? 'o' : /[iy]/i.test(c) ? 'ee' : /[mbp\s.,!?\u2026'\u2019-]/i.test(c) ? 'closed' : 'small';
  
  const HOME_FIRST = true;
  const homeLine = (w, k) => { if (HOME_FIRST && k === 'picked' && VOICE[w] && VOICE[w].home1 && !homeLine.said[w]) { homeLine.said[w] = 1; return VOICE[w].home1; }  const set = (VOICE[w] && VOICE[w][k]) || VOICE.neil[k]; return set[Math.floor(Math.random() * set.length)].replace(/\{name\}/g, CHARS[w].name); }; homeLine.said = {};
  function lookAtPick(tile) { const b = $('#bunch'); if (!b) return; const ctr = t => BOARD_SLC ? BOARD.cOf(t) : t.offsetLeft + t.offsetWidth / 2;  const fs = [...b.querySelectorAll('.face')], sc = fs.filter(t => t.classList.contains('sel')).map(ctr); if (!sc.length) sc.push(ctr(tile)); 
    fs.forEach(t => { const i = t.dataset.i, eL = t.querySelector('#b' + i + 'avEyeL'), eR = t.querySelector('#b' + i + 'avEyeR'); if (!eL || !eR) return; let ex = 0, ey = 0;
      if (!t.classList.contains('sel')) { const c = ctr(t); let dx = Infinity; sc.forEach(x => { if (Math.abs(x - c) < Math.abs(dx)) dx = x - c; }); ex = Math.sign(dx) * 2.2; }
      setA(eL, 'cx', (42 + ex).toFixed(1)); setA(eL, 'cy', (54 + ey).toFixed(1)); setA(eR, 'cx', (58 + ex).toFixed(1)); setA(eR, 'cy', (54 + ey).toFixed(1)); }); }
  function bind(tile, w, picked) { lookAtPick(tile); const i = tile.dataset.i, q = id => tile.querySelector('#b' + i + id); f = { tile, eL: q('avEyeL'), eR: q('avEyeR'), mo: q('avMouth'), br: q('avBrows') }; who = w; T = AV.tables(w); lastM = ''; talk = null; if (picked) nextTalk = 6 + Math.random() * 4; hideBub(true); } 
  function say(text) { const b = $('#hbub'), bw = $('#bunch'); if (!f) return; b._r = null;  const bt = BUBT.set(b, text);  if (!bt) { b.innerHTML = '<span></span><span style="opacity:0"></span>'; b.lastChild.textContent = text; }  b.classList.remove('out', 'away'); b.hidden = false; b.style.bottom = (b.offsetParent ? b.offsetParent.offsetHeight - f.tile.offsetTop + BOARD.rise(f.tile) + 6 : 0) + 'px';  place(b); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';  talk = { text, n: 0, w: 0, acc: 0, hold: 0, vis: 'closed', vt: 0, bt }; }
  function place(b, quick) { if (quick && BOARD_SLC && b._g && b._g.tile === f.tile && b._g.talk === talk) { placeAt(b, b._g.cx, b._g.w, BOARD.sl, BOARD.cw, b._g.sw); return; } 
    const bd = $('#bunch'), t = f.tile, cx = t.offsetLeft + t.offsetWidth / 2, w = b.offsetWidth, sl = bd.scrollLeft, cw = bd.clientWidth, sw = bd.scrollWidth; b._g = { tile: t, talk, cx, w, sw }; placeAt(b, cx, w, sl, cw, sw); }
  function placeAt(b, cx, w, sl, cw, sw) { 
    const reach = Math.max(0, w / 2 - 16);
    if (BUB_FIT) { const R = b._r || (b._r = (cs => [parseFloat(cs.borderBottomLeftRadius) || 0, parseFloat(cs.borderBottomRightRadius) || 0])(getComputedStyle(b))), rl = R[0], rr = R[1], k = 10 + 14; 
      let lo = -(w / 2 - rl - k), hi = w / 2 - rr - k; if (lo > hi) lo = hi = (lo + hi) / 2; const tp = cx + HBUB_TAIL; 
      let x = Math.min(sl + cw - w / 2 - 8, Math.max(sl + w / 2 + 8, cx)); x = Math.min(sw - w / 2 - 8, Math.max(w / 2 + 8, Math.min(tp - lo, Math.max(tp - hi, x))));
      b.style.left = x + 'px'; b.style.setProperty('--tx', clamp(tp - x, lo, hi) + 'px'); b._x = x; b._w = w; away(b); return; }
    let x = Math.min(sl + cw - w / 2 - 8, Math.max(sl + w / 2 + 8, cx)); x = Math.min(sw - w / 2 - 8, Math.max(w / 2 + 8, Math.min(cx + reach, Math.max(cx - reach, x))));
    b.style.left = x + 'px'; b.style.setProperty('--tx', clamp(cx - x + HBUB_TAIL, -reach, reach) + 'px'); b._x = x;  b._w = w; away(b); }
  function away(b) { const bd = $('#bunch'), sl = BOARD_SLC ? BOARD.sl : bd.scrollLeft, cw = BOARD_SLC ? BOARD.cw : bd.clientWidth, out = b._x - b._w / 2 < sl + 2 || b._x + b._w / 2 > sl + cw - 2; if (out !== b.classList.contains('away')) b.classList.toggle('away', out); } 
  function track(full) { const b = $('#hbub'); if (f && b && !b.hidden) full || (full === 0 && b.classList.contains('away')) ? place(b) : away(b); } 
  function retile(tile) { 
    if (!f || !tile || tile === f.tile) return; const o = f, i = tile.dataset.i, q = id => tile.querySelector('#b' + i + id); f = { tile, eL: q('avEyeL'), eR: q('avEyeR'), mo: q('avMouth'), br: q('avBrows') };
    [['eL', ['cx', 'cy', 'ry']], ['eR', ['cx', 'cy', 'ry']], ['mo', ['d', 'fill']], ['br', ['d']]].forEach(([k, as]) => { if (o[k] && f[k]) as.forEach(a => { const v = o[k].getAttribute(a); if (v != null) setA(f[k], a, a === 'fill' ? v.replace('url(#b' + o.tile.dataset.i + 'av', 'url(#b' + i + 'av') : v); }); });
    if (AV_MOUTH_FIXED) AV.mouthCopy(o.mo, f.mo); 
    if (o.mo && T && T.MOUTH && T.MOUTH.rest && !(AV_MOUTH_FIXED && AV.mouthSet(o.mo, T.MOUTH, 'rest'))) { const m = T.MOUTH.rest; setA(o.mo, 'd', m[0]); setA(o.mo, 'fill', m[1].replace('url(#av', `url(#b${o.tile.dataset.i}av`)); } 
    const b = $('#hbub'); if (b && !b.hidden) place(b); }
  function hideBub(now) { const b = $('#hbub'); if (!b || b.hidden) return; if (now) { b.hidden = true; b.classList.remove('out'); return; } b.classList.add('out'); clearTimeout(b._to); b._to = setTimeout(() => { if (b.classList.contains('out')) { b.hidden = true; b.classList.remove('out'); } }, 260); } 
  function update(dt) {
    if (!f || !T || INTRO.on || performance.now() < (INTRO.calm || 0)) return; 
    let mKey = 'rest';
    if (talk) { if (talk.n < talk.text.length) { talk.acc += dt * 28; while (talk.acc >= 1 && talk.n < talk.text.length) { talk.acc--; talk.n++; } const hb = $('#hbub'); if (talk.n !== talk.w) { talk.w = talk.n; if (talk.bt) BUBT.show(hb, talk.n);  else if (hb.childNodes.length === 2) { setTxt(hb.firstChild, talk.text.slice(0, talk.n)); setTxt(hb.lastChild, talk.text.slice(talk.n));  } else hb.textContent = talk.text.slice(0, talk.n); } place(hb, talk.bt || hb.childNodes.length === 2);   talk.vt -= dt; if (talk.vt <= 0) { talk.vis = vis(talk.text[talk.n - 1] || ' '); talk.vt = .06 + Math.random() * .05; } mKey = talk.vis; }
      else { talk.hold += dt; if (talk.hold > 2.8 + talk.text.length * .06) { talk = null; hideBub(); nextTalk = 5 + Math.random() * 5; }  } }
    else { nextTalk -= dt; if (nextTalk <= 0 && (!SWIPE_HUSH || BOARD.still)) say(HOME_FIRST && VOICE[who] && VOICE[who].home1 && !homeLine.said[who] ? (homeLine.said[who] = 1, VOICE[who].home1) : homeLine(who, 'home'));
      idleT -= dt; if (idleT <= 0) { const P = ['rest', 'rest', 'closed', 'grin', 'small']; idleM = P[Math.floor(Math.random() * P.length)]; idleT = idleM === 'rest' ? 3 + Math.random() * 3 : 1.4 + Math.random() * 1.6; } mKey = idleM; } 
    nextBlink -= dt; if (nextBlink <= 0 && blinkT < 0) { blinkT = 0; nextBlink = 2 + Math.random() * 3; }
    let lid = 1; if (blinkT >= 0) { blinkT += dt; const d = .16; lid = Math.abs(Math.cos(Math.min(1, blinkT / d) * Math.PI)); if (blinkT > d) blinkT = -1; }
    nextLook -= dt; if (nextLook <= 0) { lookT = Math.random() < .4 ? { x: 0, y: 0 } : { x: (Math.random() * 2 - 1) * .9, y: (Math.random() * 2 - 1) * .5 }; nextLook = .9 + Math.random() * 2.2; }
    const k = 1 - Math.exp(-dt * 14); look.x += (lookT.x - look.x) * k; look.y += (lookT.y - look.y) * k;
    const ry = Math.max(.25, 2.9 * lid), ex = look.x * 2.2, ey = look.y * 1.8;
    if (f.eL) { setA(f.eL, 'cx', (42 + ex).toFixed(1)); setA(f.eL, 'cy', (54 + ey).toFixed(1)); setA(f.eL, 'ry', ry.toFixed(1)); }
    if (f.eR) { setA(f.eR, 'cx', (58 + ex).toFixed(1)); setA(f.eR, 'cy', (54 + ey).toFixed(1)); setA(f.eR, 'ry', ry.toFixed(1)); }
    if (mKey !== lastM && f.mo && T.MOUTH[mKey] && AV_MOUTH_FIXED && AV.mouthSet(f.mo, T.MOUTH, mKey)) lastM = mKey; 
    if (mKey !== lastM && f.mo && T.MOUTH[mKey]) { const m = T.MOUTH[mKey]; setA(f.mo, 'd', m[0]); setA(f.mo, 'fill', m[1].replace('url(#av', `url(#b${f.tile.dataset.i}av`)); lastM = mKey; }
    if (f.br && T.BROWS) setA(f.br, 'd', T.BROWS[talk ? 'happy' : 'neutral']);
  }
  return { get busy() { if (!f || !T || INTRO.on || performance.now() < (INTRO.calm || 0)) return false; return (!!talk && talk.n < talk.text.length) || blinkT >= 0 || Math.abs(lookT.x - look.x) * 2.2 > .01 || Math.abs(lookT.y - look.y) * 1.8 > .01; }, 
    soon(s) { if (!f || !T || INTRO.on) return false; const n = performance.now(); if (n < (INTRO.calm || 0)) return n + s * 1000 >= INTRO.calm; if (nextLook <= s || (blinkT < 0 && nextBlink <= s)) return true; if (talk) return talk.n >= talk.text.length && talk.hold + s > 2.8 + talk.text.length * .06; return nextTalk <= s || idleT <= s; }, 
    bind, say, update, line: homeLine, track, retile, hush() { talk = null; hideBub(); nextTalk = Math.max(nextTalk, 3); } , get tile() { return f && f.tile; } };
})());

function holeStats(L) { 
  L = L || []; const tee = L[0], par = HOLE.par, girIdx = L.findIndex(s => s.lie === 'green' || s.holed), d1 = L.find(s => !s.putt && s.n === 1 && !['water', 'ob', 'ravine', 'bluff', 'barranca'].includes(s.lie));
  return { n: HOLE.n, par, strokes: G.stroke, fw: par > 3 && tee && !tee.putt ? (tee.lie === 'fairway' || tee.lie === 'green') : null, gir: girIdx >= 0 && L[girIdx].n <= par - 2, putts: L.filter(s => s.putt).length, drive: par > 3 && d1 ? d1.total || 0 : 0 }; }
function showRoundCard() { 
  const H = ROUND.holes, tot = H.reduce((a, h) => a + h.strokes, 0), par = H.reduce((a, h) => a + h.par, 0), d = tot - par, dt = d > 0 ? '+' + d : d || 'E'; try { hudPar(); } catch (e) {} 
  const course = (COURSES.find(c => c.id === MENU.course)?.name || COURSE_NAME || 'The Fox Nine') + (NINE.name(CID) ? ' · ' + NINE.name(CID) : ''), who = (CHARS[G.who] || CHARS.neil).name;
  const mark = h => { const x = h.strokes - h.par; return x <= -2 ? 'eag' : x === -1 ? 'bir' : x === 1 ? 'bog' : x >= 2 ? 'dbl' : ''; };
  const rows = []; if (AUG_FRONT && CID === 'augusta' && H.some(h => h.n < 10) && H.some(h => h.n >= 10)) rows.push(H.filter(h => h.n < 10), H.filter(h => h.n >= 10)); else for (let k = 0; k < H.length; k += 9) rows.push(H.slice(k, k + 9)); 
  const sum = (A, f) => A.reduce((a, h) => a + f(h), 0);
  const table = (A, k) => { const lab = rows.length > 1 ? (k === 0 ? 'OUT' : 'IN') : 'TOT';
    return `<table class="rct"><tr class="h"><th>Hole</th>${A.map(h => `<td>${h.n}</td>`).join('')}<td class="t">${lab}</td></tr><tr class="p"><th>Par</th>${A.map(h => `<td>${h.par}</td>`).join('')}<td class="t">${sum(A, h => h.par)}</td></tr><tr class="s"><th>${who}</th>${A.map(h => `<td><span class="${mark(h)}">${h.strokes}</span></td>`).join('')}<td class="t">${sum(A, h => h.strokes)}</td></tr></table>`; };
  const fwH = H.filter(h => h.fw === true || h.fw === false), has = H.some(h => h.putts != null), drv = Math.max(0, ...H.map(h => h.drive || 0));
  const stats = [['Fairways', fwH.length ? `${fwH.filter(h => h.fw).length}/${fwH.length}` : '\u2014'], ['Greens', has ? `${H.filter(h => h.gir).length}/${H.length}` : '\u2014'], ['Putts', has ? sum(H, h => h.putts || 0) : '\u2014'], ['Long drive', drv ? `${Math.round(drv)} yds` : '\u2014']];
  $('#result').classList.add('round');
  $('#resWord').textContent = ''; $('#resSub').textContent = ''; $('#resSub').classList.remove('rsRow');  { const lc = $('#resLie'); if (lc) { lc.hidden = true; lc.textContent = ''; } } 
  $('#resCard').innerHTML = `<div class="rc"><div class="rtop">${(() => { try { const cl = (COURSES.find(c => c.id === MENU.course) || {}).logo; return cl ? `<img class="rcr" src="${cl}" alt="">` : ''; } catch (e) { return ''; } })() }<div class="rwho"><b>${d < 0 ? (WAY_UNDER && d <= -WAY_UNDER ? 'Crazy low!' : 'Under par!') : d === 0 ? 'Level par!' : 'Round done!'}</b>${course} · ${who}</div><div class="rtot"><b>${tot}</b><span>${dt}</span></div></div>${(() => { try { return REC_ON ? REC.cardHtml(H) : ''; } catch (e) { return ''; } })()}${rows.map(table).join('')}<div class="rst">${stats.map(([k, v]) => `<div><i>${k}</i><b>${v}</b></div>`).join('')}</div></div>`;
  $('#resBtns').innerHTML = `<button class="btn quit" data-a="quit">Home</button><button class="btn go" data-a="newround">Play again</button>`; try { if (REC_ON) REC.wire(); } catch (e) {} 
  { const k = d < 0 ? 'roundGood' : d <= H.length ? 'roundOk' : 'roundBad'; setTimeout(() => AV.say(line(k), { mood: k === 'roundGood' ? 'happy' : k === 'roundBad' ? 'sad' : 'neutral', moodFor: 2.5 }), 700); } }
function scFit() {  try { for (const s of [document.querySelector('#result .sc'), document.getElementById('mpCard')]) if (s && s.offsetParent !== null) s.classList.toggle('scr', s.scrollHeight > s.clientHeight + 2); } catch (e) {} } 
function holeCard(L) {
  L = L || []; const strokes = G.stroke, putts = L.filter(s => s.putt).length, pen = L.reduce((a, s) => a + (s.pen || 0), 0);
  const tee = L[0], fw = tee && !tee.putt ? (tee.lie === 'fairway' || tee.lie === 'green') : null;
  const girIdx = L.findIndex(s => s.lie === 'green' || s.holed), gir = girIdx >= 0 && L[girIdx].n <= HOLE.par - 2;
  const d1 = L.find(s => !s.putt && s.n === 1 && !['water', 'ob', 'ravine', 'bluff', 'barranca'].includes(s.lie)), drive = d1 && d1.total, long = !!d1 && d1.total >= CLUBS[0].full * att('pow') - .5; 
  const LIE = { fairway: 'Fairway', rough: 'Rough', deep: 'Deep rough', fescue: 'Fescue', pine: 'Pine straw', sand: 'Bunker', green: 'Green', fringe: 'Fringe', water: 'Water', trees: 'Trees', tee: 'Tee', ob: red2() ? 'In the hazard' : 'Out of bounds', ravine: 'Ravine', bluff: 'Over the bluff', barranca: 'Barranca' };
  const rowOf = s => { if (!s) return `<li class="gap"><span>\u2014\u2014 too many to show \u2014\u2014</span></li>`; const res = s.pickup ? 'Picked up' : s.conceded ? 'Gimme' : s.holed ? 'In the hole!' : s.putt ? `${(s.pin * 3).toFixed(s.pin * 3 < 10 ? 1 : 0)} ft left` : `${LIE[s.lie] || s.lie}${s.lie === 'green' || s.pin < 60 ? ` · ${s.lie === 'green' ? Math.round(s.pin * 3) + ' ft' : Math.round(s.pin) + ' yds'}` : ''}`;
    const what = s.pickup ? 'Pick up' : s.conceded ? 'Putter' : s.putt ? 'Putter' : `${s.club}${s.mode && s.mode !== 'full' ? ' ' + MODES[s.mode].name : ''}`, dist = s.putt || s.conceded ? '' : `${s.total} yds`;
    return `<li class="${s.holed && !s.conceded ? 'in' : ''}${s.pen ? ' pen' : ''}"><i>${s.n}</i><span>${what}</span><em>${dist}</em><b>${res}${s.pen ? ' +1' : ''}</b></li>`; };
  const rows = (L.length > 6 ? [...L.slice(0, 3), null, ...L.slice(-3)] : L).map(rowOf).join(''); 
  const st = (k, v, good) => `<div class="st${good ? ' good' : good === false ? ' bad' : ''}"><small>${k}</small>${v === '\u2713' || v === '\u2717' ? `<b class="mk" aria-label="${v === '\u2713' ? 'yes' : 'no'}"><svg viewBox="0 0 24 24"><path d="${v === '\u2713' ? 'M4.5 12.8l5 5L19.8 6.6' : 'M6.5 6.5l11 11M17.5 6.5l-11 11'}"/></svg></b>` : `<b>${v}</b>`}</div>`;  
  return `<ol class="sc">${rows}</ol><div class="scs${pen ? '' : ' five'}">${st('Score', `${strokes} <small>(${strokes - HOLE.par > 0 ? '+' : ''}${strokes - HOLE.par || 'E'})</small>`, strokes <= HOLE.par)}${st('Putts', putts, putts <= 2)}${PAR3_CARD && HOLE.par === 3 ? `${st('Tee shot', !tee || tee.putt ? '\u2014' : tee.holed ? 'Ace!' : ['water', 'ob', 'ravine', 'bluff', 'barranca'].includes(tee.lie) ? '\u2014' : tee.lie === 'green' ? Math.round(tee.pin * 3) + ' ft' : Math.round(tee.pin) + ' yds', null)}${st('Fairway', '\u2014', null)}`  : `${st('Drive', drive ? drive + ' yds' : '\u2014', drive ? (DRIVE_TINT && d1.club !== CLUBS[0].name ? (d1.lie === 'fairway' || d1.lie === 'green' || !!d1.holed) : long) : null)}${st('Fairway', fw == null ? '\u2014' : fw ? '\u2713' : '\u2717', fw == null ? null : !!fw)}`}${st('Green in reg', gir ? '\u2713' : '\u2717', gir)}${pen ? st('Penalties', pen, false) : ''}</div>`; 
}

const INTRO_DECODE = true; 
const INTRO = { on: false, fill: false };
const INTRO_WRAP = true; 
const INTRO_HEADWRAP = true;
 const INTRO_GL_HIDE = true;
 const INTRO_CELL_SETTLE = true; 
const INTRO_TAG_KEEP = true; 
const INTRO_RW = true; 
const HOME_EARLY = true;
 const HYD_QUIET = 1200; 
const INTRO_OSL_RING = true; 
const MP_GLIDE_HOLD = true; 
const MP_TAP_FF = false; 
const TAP_REAIM = false; 
const SKIP_NOT_AIM = { after: 600, grace: 300 }; 
const TAP_FF = { s: .25 }; 
const DROP_VIEW = { zoom: 1.18 }; 
const MP_BANNER_LOW = true; 
const ACE_WORD = true; 
const HANDOFF_LAND = false; 
const INTRO_PRE = true; 



const FULL_WARM_BG = { done: false };
const FULL_WARM = true;
const FULLW = [];
 __SP.$00e691cc = () => { window.__FULLW = FULLW;
};
const INTRO_WAIT_ALL = { ms: 30000 };  
const HANDOFF_ST = { n: 0, at: 0, cur: '', tries: 0, og: 0 };  const CALM_ST = { on: false, S: [], mo: null, nOn: -1, nOff: -1, heads: -1, moved: 0 };  function calmSync() {  const W = CALM_ST.on ? [...document.querySelectorAll('#boot .face.sel svg.avHeadL')] : [], S = CALM_ST.S; let k = 0; for (const s of S) if (!W.includes(s)) { s.classList.remove('calmP'); k++; } for (const s of W) if (!S.includes(s)) { s.classList.add('calmP'); k++; } CALM_ST.S = W; return k; } function calmPick(on) {  const bt = document.getElementById('boot'); CALM_ST.on = !!on; const k = calmSync(); try { CALM_ST.heads = bt.getElementsByClassName('avHeadL').length; } catch (e) {} if (on) { CALM_ST.nOn = k; CALM_ST.moved = 0; const b = document.getElementById('bunch'); if (b && !CALM_ST.mo && typeof MutationObserver !== 'undefined') { CALM_ST.mo = new MutationObserver(() => { if (CALM_ST.on && calmSync()) CALM_ST.moved++; }); CALM_ST.mo.observe(b, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] }); }  } else { CALM_ST.nOff = k; if (CALM_ST.mo) { CALM_ST.mo.disconnect(); CALM_ST.mo = null; } } }
function introHush(el, t0, k) { 
  try { if (!el || !el.isConnected) return; const all = [...el.querySelectorAll('.ibg, .c:not(.face)')], dead = all.filter(e => getComputedStyle(e).opacity === '0'); HANDOFF_ST.tries = k + 1; HANDOFF_ST.cur = getComputedStyle(el).cursor;
    for (const a of el.getAnimations({ subtree: true })) { const t = a.effect && a.effect.target; if (!t || a.playState !== 'running' || (typeof CSSTransition !== 'undefined' && a instanceof CSSTransition) || a._hush) continue; if (dead.some(d => d.contains(t))) { a._hush = 1; a.pause(); HANDOFF_ST.n++; } }
    HANDOFF_ST.at = Math.round(performance.now() - t0); if (dead.length < all.length && k < 6) setTimeout(() => introHush(el, t0, k + 1), 150); } catch (e) {} } 
function introGone(el) { 
  try { const g = el.querySelector('.ig'); if (!g || getComputedStyle(g).boxShadow !== 'none' || (HAND_OFF2 && getComputedStyle(g, '::before').opacity !== '0')) return false; for (const e of el.querySelectorAll('.ibg, .iskip, .c')) if (getComputedStyle(e).opacity !== '0') return false; HANDOFF_ST.og = 1; return true; } catch (e) { return false; } }
async function runIntro() {
  try { SND.early(); } catch (e) {} 
  const el = $('#intro'), grid = $('#introGrid'); if (!el || !grid) return;
  if (RM) { el.remove(); return; }
  const I = INK, sky = `<rect width="100" height="100" fill="#8fd3ff"/>`, hill = `<path d="M0 78 Q30 66 52 74 T100 70 V100 H0Z" fill="#5fae3c" stroke="${I}" stroke-width="2.5"/>`;
  const S = b => `<svg viewBox="0 0 100 100" aria-hidden="true">${sky}${b}</svg>`;
  const PROPS = {
    ball: S(`${hill}<path d="M45.5 74 L47.5 87 H52.5 L54.5 74Z" fill="#ff4f9a" stroke="${I}" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="50" cy="74" rx="7" ry="2" fill="#ff4f9a" stroke="${I}" stroke-width="2"/><g class="ib"><circle cx="50" cy="60" r="14" fill="#fff" stroke="${I}" stroke-width="3"/><g fill="#c7d0d8"><circle cx="45" cy="55" r="1.7"/><circle cx="51.5" cy="53" r="1.7"/><circle cx="56.5" cy="58.5" r="1.7"/><circle cx="47.5" cy="61.5" r="1.7"/><circle cx="54" cy="65" r="1.7"/><circle cx="44" cy="66" r="1.5"/></g></g>`),
    cup: S(`${hill}<ellipse cx="50" cy="83" rx="28" ry="7" fill="#a9ea6d" stroke="${I}" stroke-width="2.5"/><ellipse cx="50" cy="83" rx="6.5" ry="2.4" fill="#0e150d"/><path d="M50 83 V24" stroke="${I}" stroke-width="5.6" stroke-linecap="round"/><path d="M50 83 V24" stroke="#ffd23f" stroke-width="2.6" stroke-linecap="round"/><path class="ifl" d="M51.5 25 L77 31 L76 39 L51.5 41Z" fill="#ffd23f" stroke="${I}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="50" cy="23" r="3.2" fill="#ff4f9a" stroke="${I}" stroke-width="2"/>`),
    squirrel: S(`${hill}<g class="isq"><path d="M41 86 C21 80 19 47 33 39 C45 33 50 54 41 63" fill="#b36f3c" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="51" cy="73" rx="12" ry="15" fill="#b36f3c" stroke="${I}" stroke-width="3"/><ellipse cx="54" cy="76" rx="6" ry="10" fill="#ecc89a"/><path d="M54.5 45 L56.5 35.5 L61.5 44Z" fill="#b36f3c" stroke="${I}" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="59" cy="52" rx="10" ry="9" fill="#b36f3c" stroke="${I}" stroke-width="3"/><circle cx="63" cy="50" r="2" fill="${I}"/><circle cx="68.5" cy="54" r="1.7" fill="${I}"/><path d="M47 86 h8" stroke="${I}" stroke-width="2.6" stroke-linecap="round"/></g>`),
    birds: S(`<circle cx="74" cy="26" r="11" fill="#ffd23f" stroke="${I}" stroke-width="2.5"/>${hill}<g class="ibd" fill="none" stroke="#26333a" stroke-width="4" stroke-linecap="round"><path d="M18 46 q8 -8 14 0 q6 -8 14 0"/><path d="M48 34 q5 -5 9 0 q4 -5 9 0" stroke-width="3"/></g>`),
    crest: S(`${hill}`) + `<span class="cl icl${CID === 'augusta' || (INTRO_OSL_RING && CID === 'osler') ? ' noglint' : ''}"${CID !== 'hunt' ? ` style="--logo:url(${COURSE_LOGO})"` : ''}><img src="${COURSE_LOGO}" alt=""${CID === 'augusta' ? ' class="thin"' : INTRO_OSL_RING && CID === 'osler' ? ' class="thin osl"' : ''}><span class="glint"></span></span>`,
  };
  const ids = ROSTER().sort(() => Math.random() - .5), faceSlots = [1, 3, 5, 7, 0, 6, 8], ring = [0, 1, 2, 5, 8, 7, 6, 3], cells = Array(9).fill(null);
  { const me = ids.indexOf(G.who); if (me >= faceSlots.length) { const k = Math.floor(Math.random() * faceSlots.length); [ids[k], ids[me]] = [ids[me], ids[k]]; } } 
  ids.slice(0, faceSlots.length).forEach((w, k) => cells[faceSlots[k]] = { face: w }); 
  const propOrder = ['ball', 'squirrel', 'cup', 'birds', 'ball', 'cup', 'squirrel']; let pi = 0; 
  if (!cells[2]) cells[2] = { prop: 'crest' }; else { const fr = [8, 6, 0].find(k => !cells[k]); if (fr != null) cells[fr] = { prop: 'crest' }; }
  for (let k = 0; k < 9; k++) if (k !== 4 && !cells[k]) cells[k] = { prop: propOrder[pi++] };
  grid.innerHTML = cells.map((c, k) => k === 4 ? '<div class="c mid" id="introMid"></div>'
    : c.face ? `<div class="c face" data-k="${k}" data-who="${c.face}" style="--bd:${(1.45 + Math.random() * .6).toFixed(2)}s;--bl:-${(Math.random() * 1.5).toFixed(2)}s">${AV.homeArt(c.face).replace(/\bid="av/g, `id="i${k}av`).replace(/url\(#av/g, `url(#i${k}av`).replace(/ style="[^"]*"/g, '')}<span class="nametag">${CHARS[c.face].name}</span></div>`
    : `<div class="c prop p-${c.prop}" data-k="${k}">${PROPS[c.prop]}</div>`).join('');
  const C = [...grid.children], mid = $('#introMid'), faces = C.filter(c => c.classList.contains('face'));
  if (INTRO_WRAP) faces.forEach(f => { const pw = document.createElement('div'); pw.style.cssText = 'position:absolute;inset:0'; [...f.querySelectorAll(':scope > svg')].forEach(v => pw.appendChild(v)); f.insertBefore(pw, f.firstChild); f._pw = pw; }); 
  if (INTRO_HEADWRAP) faces.forEach(f => { const hd = f.querySelector('svg.avHeadL'); if (!hd) return; const hw = document.createElement('div'); hw.className = 'ihw'; hd.parentNode.insertBefore(hw, hd); hw.appendChild(hd); f._hw = hw; }); 
  if (INTRO_CELL_SETTLE) C.forEach(c => c.addEventListener('transitionend', e => { if (e.target !== c || e.propertyName !== 'transform' || INTRO.on === false) return; requestAnimationFrame(() => requestAnimationFrame(() => { c._cs = (c._cs || 0) + 1; c.style.setProperty('--cs', String(c._cs)); })); })); 
  el.hidden = false; INTRO.on = true; document.documentElement.classList.add('introOn');  if (INTRO_GL_HIDE) { const ib = el.querySelector('.ibg'), r = ib && ib.getBoundingClientRect(); if (r && r.left <= .5 && r.top <= .5 && r.right >= innerWidth - .5 && r.bottom >= innerHeight - .5 && getComputedStyle(el).opacity === '1' && getComputedStyle(ib).opacity === '1') { renderer.domElement.style.visibility = 'hidden'; INTRO.glHid = true; } }   try { HOLESYS.ahead(); } catch (e) {} 
  let stop = false, done; const fin = new Promise(r => done = r);
  let hyd = false, hydE = false; const hydrate = () => { if (hyd) return false; hyd = true; if (HYD_QUIET) INTRO.calm = Math.max(INTRO.calm || 0, performance.now() + HYD_QUIET); if (INTRO.onExit && !hydE) INTRO.onExit(); return true; };   
  const end = async () => { if (stop) return; stop = true; INTRO.on = false; document.documentElement.classList.remove('introOn'); if (INTRO_TITLE_PARK) titleWake();  if (INTRO.glHid) { INTRO.glHid = false; renderer.domElement.style.visibility = ''; }  INTRO.fill = false; clearInterval(blinkT);
    { const bt = $('#boot'); INTRO.calm = performance.now() + 1700; if (bt) { if (CALM_PICK) calmPick(true); else { bt.classList.add('calm'); CALM_ST.heads = bt.getElementsByClassName('avHeadL').length; }  if (INTRO_BOARD_PARK) ibHold();  setTimeout(() => { if (CALM_PICK) calmPick(false); else bt.classList.remove('calm');  if (INTRO_BOARD_PARK) ibCalmOff(); }, 1700); } } 
    if (hydrate()) { await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); await wait(120); } 
    await new Promise(r => requestAnimationFrame(r));
    const board = $('#bunch'), BR = board && board.getBoundingClientRect(), pairs = faces.map(f => [f, board && BOARD.near(f.dataset.who)]).filter(p => p[1]); 
    const PRE = HANDOFF_READ1 && INTRO_TAG_KEEP && INTRO_RW ? { B: pairs.map(([f]) => [f, f.offsetLeft, f.offsetTop, f.offsetWidth, f.offsetHeight]), R: new Map(pairs.map(([f, h]) => { const pic = h.querySelector('.pic') || h; return [f, { pic, a: f.getBoundingClientRect(), b: pic.getBoundingClientRect(), ow: pic.offsetWidth, bg: getComputedStyle(h).backgroundColor }]; })), IW: innerWidth } : null; 
    el.classList.add('exit'); if (HAND_OFF) { const hT = performance.now(); setTimeout(() => introHush(el, hT, 0), 600); }  C.forEach(c => c.classList.remove('hl')); clearInterval(moodT); faces.forEach(f => face(f, 'rest'));
    if (INTRO_TAG_KEEP) { const B = PRE ? PRE.B : pairs.map(([f]) => [f, f.offsetLeft, f.offsetTop, f.offsetWidth, f.offsetHeight]);  
      for (const [f, x, y, w, hh] of B) { const tg = f.querySelector('.nametag'); if (!tg || !f.parentNode) continue; const r = document.createElement('div'); r.className = 'c face in'; r.setAttribute('aria-hidden', 'true'); Object.assign(r.style, { position: 'absolute', left: x + 'px', top: y + 'px', width: w + 'px', height: hh + 'px', margin: '0', background: 'transparent', boxShadow: 'none', zIndex: '7', pointerEvents: 'none', transition: 'none' }); r.appendChild(tg); f.parentNode.appendChild(r); f._tk = r; } }
    const RW = PRE ? (pairs.forEach(([, h]) => { h.style.transition = 'none'; h.style.opacity = '.01'; }), PRE.R) : INTRO_RW ? new Map(pairs.map(([f, h]) => { h.style.transition = 'none'; h.style.opacity = '.01'; const pic = h.querySelector('.pic') || h; return [f, { pic, a: f.getBoundingClientRect(), b: pic.getBoundingClientRect(), ow: pic.offsetWidth, bg: getComputedStyle(h).backgroundColor }]; })) : null, IW = RW ? (PRE ? PRE.IW : innerWidth) : 0;  
    pairs.forEach(([f, h]) => { 
      const R = RW && RW.get(f); if (!R) { h.style.transition = 'none'; h.style.opacity = '.01'; } const pic = R ? R.pic : h.querySelector('.pic') || h, a = R ? R.a : f.getBoundingClientRect(), b = R ? R.b : pic.getBoundingClientRect(), sx = b.width / a.width, sy = b.height / a.height, sel = h.classList.contains('sel'), ow = R ? R.ow : 0, hs = (BOARD.dock && (R ? ow : pic.offsetWidth) && pic !== h ? b.width / (R ? ow : pic.offsetWidth) / UIS.s : 1); 
      const hi = h.dataset.i, fk = f.dataset.k; ['avEyeL', 'avEyeR'].forEach(id => { const he = h.querySelector('#b' + hi + id), fe = f.querySelector('#i' + fk + id); if (he && fe) ['cx', 'cy', 'ry'].forEach(at => fe.setAttribute(at, he.getAttribute(at))); });
      const hd = f.querySelector('svg.avHeadL'); if (hd) { hd.style.animation = 'none'; const hr = f._hw || hd; hr.style.rotate = '0deg'; hr.style.translate = '0 0'; } 
      const tg = (f._tk || f).querySelector('.nametag'); if (tg) Object.assign(tg.style, {  fontSize: 14 / sx + 'px', lineHeight: 18 / sy + 'px', padding: `0 ${8 / sx}px`, bottom: '0px', borderWidth: 2.5 / sx + 'px', boxShadow: `${2 / sx}px ${2 / sy}px 0 var(--ink)`, background: sel ? 'var(--sun)' : '', transition: INTRO_TAG_KEEP ? ['font-size', 'line-height', 'padding', 'bottom', 'border-width', 'box-shadow', 'background-color'].map(k => k + ' .75s cubic-bezier(.6,0,.2,1)').join(',') : 'none' }); 
      f.style.background = R ? R.bg : getComputedStyle(h).backgroundColor; f.style.boxShadow = `0 0 0 ${3 * hs / sx}px ${sel ? 'var(--pink)' : 'var(--ink)'}`; if (sel) { const rg = f._tk || f; rg.style.setProperty('--rs', (hs / sx).toFixed(4)); rg.classList.add('ring'); }  
      f.classList.add('fly'); if (HAND_OFF2 && f._pw) f._pw.style.willChange = 'transform';  f.style.borderRadius = 4 * hs / sx + 'px'; { const pw = f._pw || document.createElement('div'); if (!f._pw) { pw.style.cssText = 'position:absolute;inset:0'; [...f.querySelectorAll(':scope > svg, :scope > .ihw')].forEach(v => pw.appendChild(v)); f.insertBefore(pw, f.firstChild); } if (!sel) pw.animate([{ opacity: 1 }, { opacity: .8 }], { duration: 750, fill: 'forwards' }); } 
      f.style.transform = `translate(${((b.left - a.left) / UIS.s).toFixed(2)}px,${((b.top - a.top) / UIS.s).toFixed(2)}px) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
      if (BR && (b.right <= BR.left + 1 || b.left >= BR.right - 1 || ((b.left < BR.left - .5 || b.right > BR.right + .5) && (BR.left > .5 || BR.right < (RW ? IW : innerWidth) - .5)))) { f.style.transition = 'transform .75s cubic-bezier(.6,0,.2,1),border-radius .75s,box-shadow .5s,opacity .45s ease-in .15s'; f.style.opacity = '0'; } }); if (INTRO_TAG_KEEP) { if (HANDOFF_BATCH) tkSyncAll(pairs.map(p => p[0]).filter(f => f._tk)); else pairs.forEach(([f]) => { if (f._tk) tkSync(f); }); }   
    await wait(pairs.length ? (HANDOFF_LAND ? 760 : 560) : 200);
    pairs.forEach(([, h]) => { h.style.transition = 'none'; h.style.opacity = '1'; }); 
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); if (FACE_FADE) { const TR = pairs.map(([f]) => f.style.transition || getComputedStyle(f).transition || '');  let fd = 0; pairs.forEach(([f], i) => { const t = TR[i] && !/^(all|none) 0s ease 0s$/.test(TR[i]) ? TR[i] + ',opacity .2s linear' : 'opacity .2s linear'; f.style.transition = t; if (/opacity 0?\.2s linear\s*(0s)?\s*$/.test(f.style.transition)) fd++; f.style.opacity = '0'; }); HANDOFF_ST.fd = fd; HANDOFF_ST.fm = pairs.length; tkSyncAll(pairs.map(p => p[0]).filter(f => f._tk)); } else if (HANDOFF_BATCH) { let fd = 0; pairs.forEach(([f]) => { f.style.transition += ',opacity .2s linear'; if (/opacity 0?\.2s linear\s*(0s)?\s*$/.test(f.style.transition)) fd++; f.style.opacity = '0'; }); HANDOFF_ST.fd = fd; HANDOFF_ST.fm = pairs.length; tkSyncAll(pairs.map(p => p[0]).filter(f => f._tk)); } else pairs.forEach(([f]) => { f.style.transition += ',opacity .2s linear'; f.style.opacity = '0'; if (f._tk) tkSync(f); }); 
    await wait(230); pairs.forEach(([, h]) => { h.style.opacity = ''; h.style.transition = ''; }); if (HAND_OFF && introGone(el)) el.classList.add('og');  el.classList.add('out'); setTimeout(() => (window.requestIdleCallback || setTimeout)(() => el.remove(), { timeout: 1500 }), 420); done(); };
  $('#introSkip').addEventListener('click', e => { e.stopPropagation(); end(); }); el.addEventListener('click', end);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const tkSync = f => { const r = f._tk, cs = getComputedStyle(f); r.style.transition = cs.transition; r.style.transformOrigin = cs.transformOrigin; r.style.borderRadius = f.style.borderRadius; r.style.opacity = f.style.opacity; r.style.transform = f.style.transform; };
  const tkSyncAll = L => { const V = L.map(f => { const cs = getComputedStyle(f); return [f, cs.transition, cs.transformOrigin]; }); for (const [f, tr, to] of V) { const r = f._tk; r.style.transition = tr; r.style.transformOrigin = to; r.style.borderRadius = f.style.borderRadius; r.style.opacity = f.style.opacity; r.style.transform = f.style.transform; } };  
  
  const eyes = f => { const k = f.dataset.k; return [f.querySelector(`#i${k}avEyeL`), f.querySelector(`#i${k}avEyeR`)]; };
  const lookAt = (f, tk, stare = 1) => { const k = +f.dataset.k, dx = (tk % 3) - (k % 3), dy = Math.floor(tk / 3) - Math.floor(k / 3), L = Math.hypot(dx, dy) || 1, ex = tk === k ? 0 : dx / L * 3.3 * stare, ey = tk === k ? 0 : dy / L * 2.3 * stare;
    const hd = f._hw || f.querySelector('svg.avHeadL'); if (hd) { hd.style.rotate = (ex * 2).toFixed(1) + 'deg'; hd.style.translate = (ex * .9).toFixed(1) + '% ' + (ey * .5).toFixed(1) + '%'; } 
    const [l, r] = eyes(f); if (l) { l.setAttribute('cx', (42 + ex).toFixed(1)); l.setAttribute('cy', (54 + ey).toFixed(1)); } if (r) { r.setAttribute('cx', (58 + ex).toFixed(1)); r.setAttribute('cy', (54 + ey).toFixed(1)); } };
  const MOODS = { rest: 'neutral', closed: 'neutral', small: 'neutral', tight: 'focus', o: 'up', grin: 'happy', ee: 'happy' };
  const face = (f, key) => { const k = f.dataset.k, T = AV.tables(f.dataset.who), m = T.MOUTH && T.MOUTH[key]; if (!m) return; const mo = f.querySelector(`#i${k}avMouth`), br = f.querySelector(`#i${k}avBrows`);
    if (mo && !(AV_MOUTH_FIXED && AV.mouthSet(mo, T.MOUTH, key))) { mo.setAttribute('d', m[0]); mo.setAttribute('fill', m[1].replace(/url\(#av/g, `url(#i${k}av`)); }  if (br && T.BROWS && T.BROWS[MOODS[key]]) br.setAttribute('d', T.BROWS[MOODS[key]]); };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const moodT = setInterval(() => { if (stop || !faces.length) return; const f = pick(faces); if (f.classList.contains('hl')) return; face(f, pick(['rest', 'rest', 'closed', 'closed', 'small'])); }, 1500); 
  const blink = f => { const [l, r] = eyes(f); [l, r].forEach(e => { if (!e) return; const ry = e.getAttribute('ry'); e.setAttribute('ry', .3); setTimeout(() => e.setAttribute('ry', ry), 140); }); };
  const blinkT = setInterval(() => { if (faces.length) blink(faces[Math.floor(Math.random() * faces.length)]); }, 700);
  (async () => {
    if (INTRO_DECODE) { const urls = [...new Set([...grid.querySelectorAll('image, img')].map(e => e.getAttribute('href') || e.getAttribute('xlink:href') || e.getAttribute('src')).filter(Boolean))]; 
      await Promise.race([Promise.all(urls.map(u => { const im = new Image(); im.src = u; return (im.decode ? im.decode() : new Promise(r => { im.onload = im.onerror = r; })).catch(() => {}); })), wait(1200)]); if (stop) return; }
    if (INTRO_PRE) { el.classList.add('pre'); if (HOME_EARLY && !hyd && INTRO.onExit) { hydE = true; INTRO.onExit(); }  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); await wait(120); if (stop) return; } 
    if (SHADER_WARM) { const sw = shaderWarm(); if (sw) await sw;  await wait(0); if (stop) return; }
    if (HOMESNAP_HIDDEN && !INTRO_NO_SNAP) { try { HOMESNAP.hidden(); } catch (e) {} await wait(0); if (stop) return; } 
    INTRO.fill = true;  
    
    for (const k of ring) { if (stop) return; C[k].classList.add('in'); await wait(45); }
    INTRO.fill = false; grid.classList.add('sweep'); hydrate(); await wait(140);
    
    
    const beats = faces.length > 1 ? faces.map((f, i) => [f, faces[(i + 1) % faces.length]]) : [];
    const bt = Math.min(540, 1300 / Math.max(1, beats.length)); 
    for (const [a, b] of beats) { if (stop) return; lookAt(a, +b.dataset.k); await wait(bt * .4); lookAt(b, +a.dataset.k); faces.forEach(o => { if (o !== a && o !== b) lookAt(o, +a.dataset.k); }); await wait(bt * .6); }
    if (stop) return; faces.forEach(f => lookAt(f, 4));
    
    mid.innerHTML = `<div class="cred tt">${[...GAME_NAME].map((ch, i) => ch === ' ' ? '<br>' : `<span style="--i:${i}">${ch}</span>`).join('')}</div>`; mid.classList.add('in');
    await wait(1800);
    const per = 1300, cast = (() => { const sh = faces.slice().sort(() => Math.random() - .5), me = sh.findIndex(f => f.dataset.who === G.who); if (me > 3) [sh[0], sh[me]] = [sh[me], sh[0]]; return sh.slice(0, 4).sort(() => Math.random() - .5); })();  
    
    for (let n = 0; n < cast.length && !stop; n++) { const f = cast[n], name = f.querySelector('.nametag').textContent;
      C.forEach(c => c.classList.toggle('hl', c === f)); faces.forEach(o => lookAt(o, +f.dataset.k, o === f ? 1 : 1.15)); face(f, pick(['grin', 'rest'])); faces.forEach(o => { if (o !== f && Math.random() < .25) face(o, pick(['small', 'closed'])); }); 
      mid.innerHTML = `<div class="cred"><small>${n === 0 ? 'starring' : n === cast.length - 1 && cast.length > 1 ? 'with' : 'and'}</small>${name}</div>`; await wait(per); }
    if (stop) return; const crest = C.find(c => c.classList.contains('p-crest'));
    C.forEach(c => c.classList.toggle('hl', c === crest)); faces.forEach(o => crest && lookAt(o, +crest.dataset.k));
    mid.innerHTML = CID === 'tut' ? `<div class="cred"><small>welcome to the</small>Tutorial</div>` : CID === 'countydown' ? `<div class="cred"><small>all live from</small>${CD_NAME}</div>`  : CID === 'pinevalley' ? `<div class="cred"><small>all live from</small>${PV_CREST ? PV_NAME : 'Pine Valley'}</div>`  : CID === 'riviera' ? `<div class="cred"><small>all live from</small>${PAL_PUBLIC ? 'Palisade CC' : 'Riviera'}</div>`  : OSLER_DEV && CID === 'osler' ? `<div class="cred"><small>all live from</small>Turtle Bay</div>` : CID === 'augusta' ? `<div class="cred"><small>all live from</small>Peach National</div>` : `<div class="cred"><small>all live from the</small>Fox Club</div>`; await wait(1100);
    if (INTRO_WAIT_ALL && !stop && (!HOLESYS.homeReady() || FULL_WARM)) { const t0 = performance.now(); INTRO.hold = true; try { while (!stop && (!HOLESYS.homeReady() || !HOLESYS.warmAll()) && performance.now() - t0 < INTRO_WAIT_ALL.ms) await wait(40); } finally { INTRO.hold = false; INTRO.held = performance.now() - t0; } if (stop) return; } 
    end();
  })();
  await fin; clearInterval(blinkT); clearInterval(moodT);
}
function pickGolfer(who, lazy) {
  if (!CHARS[who]) return; if (lazy && BOARD_LAZYPICK) { G.who = who; PICKQ.arm(who); return; } PICKQ.drop(); 
  G.who = who; store.set('who', who); G.lefty = handFor(who); AV.setChar(who); setHand(false); G.curve = curveDefault(); applyModeTempo(); setClub(G.club); tracerDirty = true;
  requestAnimationFrame(() => { try { buildStrikeViews(); updateHUD(); } catch (e) {} });
}




const BOARD_LAZYPICK = true;
__SP.PICKQ = () => ((() => { let who = null, saved = null, to = 0;
  function save() { to = 0; if (!who || saved === who) return; if (!BOARD.still) { to = setTimeout(save, 200); return; } store.set('who', who); saved = who; } 
  return { arm(w) { clearTimeout(to); who = w; saved = null; to = setTimeout(save, 200); }, drop() { clearTimeout(to); to = 0; who = null; },
    flush() { if (!who) return; clearTimeout(to); to = 0; const w = who; who = null; if (saved !== w) store.set('who', w); saved = null; 
      G.lefty = handFor(w); AV.setChar(w); setHand(false); G.curve = curveDefault(); applyModeTempo(); setClub(G.club); tracerDirty = true; try { buildStrikeViews(); updateHUD(); } catch (e) {} },
    saveNow() { if (who && saved !== who) { clearTimeout(to); to = 0; store.set('who', who); saved = who; } }, get pending() { return who; } }; })());
__SP.$fc2db85e = () => { addEventListener('pagehide', () => PICKQ.saveNow());
};
__SP.$0c1322cd = () => { if (!AV.has(G.who)) G.who = 'neil';
};
__SP.$110d694a_2 = () => { G.lefty = handFor(G.who);
};
__SP.$71730284 = () => { if (G.who !== 'neil') AV.setChar(G.who);
};
const ROSTER = () => Object.keys(CHARS).filter(w => AV.has(w)); 

__SP.$1be93c5f = () => { (() => {
  const inst = $('#installBtn'), fs = $('#fsBtn'), standalone = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone;
  let ask = null; window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; if (!standalone) inst.hidden = false; });
  inst.addEventListener('click', async e => { e.stopPropagation(); if (!ask) return; ask.prompt(); try { await ask.userChoice; } catch (err) {} ask = null; inst.hidden = true; });
  window.addEventListener('appinstalled', () => { inst.hidden = true; });
  const root = document.documentElement, D = document, fsStd = !!(D.fullscreenEnabled && root.requestFullscreen), fsWk = !fsStd && !!(D.webkitFullscreenEnabled && root.webkitRequestFullscreen), canFs = !standalone && (fsStd || fsWk); 
  const fsEl = () => D.fullscreenElement || D.webkitFullscreenElement || null;
  const sync = () => { const on = !!fsEl(); fs.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen'); fs.querySelector('path').setAttribute('d', on ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'); };
  if (canFs) { fs.hidden = false; document.addEventListener('fullscreenchange', sync); document.addEventListener('webkitfullscreenchange', sync);
    fs.addEventListener('click', e => { e.stopPropagation(); try { const p = fsEl() ? (fsStd ? D.exitFullscreen() : D.webkitExitFullscreen()) : (fsStd ? root.requestFullscreen({ navigationUI: 'hide' }) : root.webkitRequestFullscreen()); if (p && p.catch) p.catch(() => {}); } catch (er) {} }); }
})();
};

const BOARD_LEAN = true; 
const BOARD_SOFT = true; 
const BOARD_DOCK = true; 
const BOARD_PTR = 'B'; 
const BOARD_FLAP = true; 
const BOARD_DOCKFAT = true; 
const BOARD_RELIT = true; 
const BOARD_SLC = true; 
const PICK_LAYERS = true; 


const VIGNETTE_SPLIT = true; 
const HOME_BOXIN_END = true; 
const BOARD_WQ = true; 
const BOB_PARK_STILL = true; 
const BOARD_WIN = true; 
__SP.BOARD = () => ((() => {
  let fR = 18, mgX = NaN, dkS = 96, dkE = 40, wq = 0, wacc = 0, wrapX = 0, sw = 0, swA = 0, swV = 0, swU = null, swT = 0, swVel = 0, n = 0, K = 5, P = 0, m0 = 0, snapT = 0, busyTo = 0, touching = false, onPick = null, onBrowse = null, cx = null, cw = 0, mx = 0, raf = 0, exp = 0, slP = 0, tP = 0, v = 0, pk = 0, q = 0, mt = 0, spin = false, gl = null, co = null, lit = null, litI = -1, litWho = '', ticks = 0, ptr = null, tk = null, tkAt = 0, small = false, pd = null, eat = false, eatT = 0, sc = 0, scOk = false, scW = false;
  const VS = .6, TAU = 600, A0 = .0008, VMAX = 6; 
  const rsl = b => { if (!BOARD_SLC) return b.scrollLeft; if (!scOk) { sc = b.scrollLeft; scOk = true; } return sc; }, wsl = b => { if (BOARD_SLC) { const v = b.scrollLeft; if (!scOk || v !== sc) scW = true; sc = v; scOk = true; } };  
  const bd = () => $('#bunch'), faces = () => [...bd().querySelectorAll('.face')], cv = k => parseFloat(getComputedStyle($('#boot')).getPropertyValue(k)) || 0;
  const art = (who, gi) => AV.homeArt(who).replace(/\bid="av/g, `id="b${gi}av`).replace(/url\(#av/g, `url(#b${gi}av`).replace(/ style="[^"]*"/g, '');
  function build(ids) { const b = bd(); n = ids.length; const ts = cv('--ts') || 96, tb = cv('--tb') || 136, tg = cv('--tg') || 8, lap = n * (ts + tg) + tb - ts, W = $('#boot').clientWidth || innerWidth;
    K = Math.min(41, Math.max(5, 2 * Math.ceil(Math.min(W, Math.max(320, lap - tb - 2 * tg)) / Math.max(1, lap)) + 3) | 1); 
    const H = []; for (let c = 0; c < K; c++) ids.forEach((who, i) => { const gi = c * n + i, mid = c === K >> 1, on = who === G.who;
      H.push(`<button type="button" class="face${on ? ' sel' : ''}" data-i="${gi}" data-who="${who}" role="radio" aria-checked="${on}" aria-label="${CHARS[who].name}"${mid ? '' : ' aria-hidden="true" tabindex="-1"'}><div class="pic">${art(who, gi)}</div><span class="nametag">${CHARS[who].name}</span></button>`); });
    b.innerHTML = H.join(''); if (CALM_ST.on) calmSync();  if (BOARD_WIN) BW.clear();  b.classList.toggle('dock', BOARD_DOCK); lit = null; litI = -1; small = false; measure(); }
  function measure() { const b = bd(), fs = faces(); if (!fs.length) return; P = K > 1 ? fs[n].offsetLeft - fs[0].offsetLeft : 0; 
    dkS = cv('--ts') || 96; dkE = (cv('--tb') || 136) - dkS; mgX = NaN; scOk = false; 
    const w = b.parentElement, m = Math.max(320, Math.floor(P + (BOARD_DOCK ? dkE : 0) - (cv('--tb') || 136) - 2 * (cv('--tg') || 8))); 
    w.style.setProperty('--bandMax', m + 'px'); w.classList.toggle('capped', ($('#boot').clientWidth || innerWidth) > m + 1); cx = null; }
  function near(who) { const b = bd(), c = b.scrollLeft + b.clientWidth / 2; let best = null, bd0 = Infinity; faces().forEach(t => { if (t.dataset.who !== who) return; const d = Math.abs(t.offsetLeft + t.offsetWidth / 2 - c); if (d < bd0) { bd0 = d; best = t; } }); return best; }
  const mid = who => faces().slice((K >> 1) * n, (K >> 1) * n + n).find(t => t.dataset.who === who);
  const to = t => t.offsetLeft + t.offsetWidth / 2 - bd().clientWidth / 2;
  function put(x) { const b = bd(); b.scrollLeft = x; slP = exp = b.scrollLeft; wsl(b); mag(); } 
  function centre(t) { const b = bd(); if (!b || !t) return; const x = to(t); if (Math.abs(b.scrollLeft - x) > .5) { put(x); swU = null; } } 
  function unshrink() { if (!small) return; small = false; const fs = faces(); fs.forEach(t => { if (t.dataset.who === G.who) t.classList.add('sel'); }); if (CALM_ST.on) calmSync();  fs[0].style.marginLeft = ''; cx = null; } 
  function home() { const b = bd(); if (!b || !n) return; halt(); unshrink(); centre(mid(G.who) || near(G.who)); mag(true); HOMEAV.retile(near(G.who)); } 
  function centres() { if (!cx) { const b = bd(), fs = faces(); cx = fs.map(t => [t._c = t.offsetLeft + t.offsetWidth / 2, t]); cw = b.clientWidth; mx = b.scrollWidth - cw; if (fs.length > n) { P = fs[n].offsetLeft - fs[0].offsetLeft; m0 = fs[(K >> 1) * n].offsetLeft - (cv('--tg') || 8) / 2; } } return cx; } 
  const laps = x => P ? Math.floor((x + cw / 2 - m0) / P) : 0; 
  const moved = L => { wrapX += L * P; if (litI >= 0) litI -= L * n; }; 
  function lap(force) { const b = bd(); if (!b || !n || (!force && (touching || spin || gl || co || performance.now() < busyTo))) return; centres(); const k = laps(b.scrollLeft);
    if (k) { b.scrollLeft -= k * P; slP -= k * P; exp = b.scrollLeft; wsl(b); moved(k); mag(); } 
    const t = near(G.who); if (t && t !== HOMEAV.tile) HOMEAV.retile(t); else HOMEAV.track(k ? true : 0); }
  function nearest(x, c) { const C = centres(); c = (c || 0) + x + cw / 2; let lo = 0, hi = C.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (C[m][0] < c) lo = m; else hi = m; } return Math.abs(C[lo][0] - c) <= Math.abs(C[hi][0] - c) ? lo : hi; } 
  function tick(k) { if (!ptr || RM || BOARD_FLAP) return;  const now = performance.now(), gap = Math.min(600, now - tkAt); if (tk && gap < 60 && tk.playState === 'running') return; tkAt = now; if (tk) tk.cancel(); 
    const sp = 104 / Math.max(gap, 1), lw = sp < .6, slow = BOARD_SOFT && lw, A = Math.min(30, 20 + 3.5 * sp) * (k < 0 ? -1 : 1), D = Math.max(150, Math.min(slow ? 640 : 440, gap * .9)), o = lw ? .45 : .32, r = (f, at, e) => ({ transform: `rotate(${f === 1 ? A : (f * A).toFixed(1)}deg)`, offset: at, easing: e }); 
    tk = ptr.animate(slow ? [{ transform: 'rotate(0deg)', easing: 'cubic-bezier(.15,.85,.3,1)' }, r(1, .16, 'cubic-bezier(.45,0,.4,1)'), r(-o, .42, 'ease-in-out'), r(.2, .64, 'ease-in-out'), r(-.08, .83, 'ease-in-out'), { transform: 'rotate(0deg)' }]
      : [{ transform: 'rotate(0deg)', easing: 'cubic-bezier(.15,.85,.3,1)' }, r(1, .2, 'cubic-bezier(.45,0,.4,1)'), r(-o, .55, 'ease-in-out'), r(.15, .8, 'ease-in-out'), { transform: 'rotate(0deg)' }], { duration: D }); } 
  function unlit(t, quiet) { if (quiet || RM) { t.classList.remove('lit', 'rl'); return; } const s0 = parseFloat(getComputedStyle(t).scale), s = s0 > 0 ? s0 : 1; t.classList.remove('lit', 'rl'); if (Math.abs(s - 1) < .004) return; 
    if (t._uo) t._uo.cancel(); t.classList.add('lo'); const a = t._uo = t.animate([{ scale: s.toFixed(4) }, { scale: '1' }], { duration: 150, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'backwards' }); a.onfinish = a.oncancel = () => { if (t._uo === a) { t._uo = null; t.classList.remove('lo'); } }; }
  function light(i, quiet) { const t = i < 0 ? null : cx[i][1], i0 = litI; if (t === lit) return; if (lit) unlit(lit, quiet); lit = t; litI = i; if (!t) return; if (BOARD_RELIT && t._uo && !RM) t.classList.add('rl'); t.classList.add('lit'); 
    if (i0 >= 0) { const k = i - i0; if (k) { ticks += Math.abs(k); tick(k); } } 
    const w = t.dataset.who; if (w !== litWho) { litWho = w; if (onBrowse) onBrowse(w); } } 
  function halt() { gl = null; co = null; if (spin) { spin = false; bd().classList.remove('spin'); } light(-1, true); litI = -1; litWho = ''; if (PICK_LAYERS && !touching) unlayer(); } 
  function flip(fs, r0, D) { const r1 = fs.map(x => x.getBoundingClientRect()), A = []; fs.forEach((x, j) => { const a = r0[j], c = r1[j], s = a.width / c.width, dx = (a.left + a.width / 2 - c.left - c.width / 2) / UIS.s, dy = (a.top + a.height / 2 - c.top - c.height / 2) / UIS.s; if (x._an) { x._an.cancel(); x._an = null; } if (Math.abs(dx) < .5 && Math.abs(dy) < .5 && Math.abs(s - 1) < .002) return;
      A.push(x._an = x.animate([{ transform: `translate(${dx.toFixed(2)}px,${dy.toFixed(2)}px) scale(${s.toFixed(4)})`, transformOrigin: '50% 50%' }, { transform: 'none', transformOrigin: '50% 50%' }], { duration: D, easing: 'cubic-bezier(.25,.8,.35,1)', fill: 'backwards' })); }); return A; } 
  function shrink() { if (BOARD_DOCK) { const S = bd().querySelectorAll('.face.sel'); if (!S.length) return; S.forEach(t => t.classList.remove('sel')); small = true; HOMEAV.track(true); return; } 
    
    const C = centres(), S = C.filter(e => e[1].classList.contains('sel')); if (!S.length) return; const sm = C.find(e => !e[1].classList.contains('sel')); if (!sm) return;
    const wb = S[0][1].offsetWidth, dw = wb - sm[1].offsetWidth, x = slP + cw / 2; if (dw <= 0) return; let comp = 0; S.forEach(([c]) => { const l = c - wb / 2; comp += l + wb <= x ? dw : l < x ? (x - l) * dw / wb : 0; });
    const vis = C.filter(([c]) => c > slP - 200 && c < slP + cw + 200).map(e => e[1]), r0 = vis.map(t => t.getBoundingClientRect());
    S.forEach(e => e[1].classList.remove('sel')); C[0][1].style.marginLeft = comp.toFixed(2) + 'px'; cx = null; small = true; centres(); flip(vis, r0, 220); HOMEAV.track(true); }
  function spinOn() { spin = true; v = 0; pk = 0; q = 0; mt = performance.now(); litI = -1; litWho = ''; bd().classList.add('spin'); light(nearest(exp)); shrink(); } 
  function land(t) { exp = slP = bd().scrollLeft; if (onPick) onPick(t, true); else halt(); } 
  const gpos = (g, s) => { const c = 1 - s; return g.a + g.v * g.T * s * c * c * c + (g.b - g.a) * s * s * (6 - 8 * s + 3 * s * s); }; 
  const gvel = (g, s) => { const c = 1 - s; return g.v * c * c * (1 - 4 * s) + 12 * (g.b - g.a) / g.T * s * c * c; };
  const hpos = (g, s) => { const s2 = s * s, s3 = s2 * s; return (2 * s3 - 3 * s2 + 1) * g.a + (s3 - 2 * s2 + s) * g.T * g.v + (3 * s2 - 2 * s3) * g.b; }; 
  function step(now) { const s = Math.min(1, (now - gl.t0) / gl.T); put(BOARD_SOFT || gl.tap ? gpos(gl, s) : hpos(gl, s)); gl.at = exp; tP = now;
    if (gl.tap) { const i = nearest(exp); if (i !== gl.ti) { ticks += Math.abs(i - gl.ti); tick(i - gl.ti); gl.ti = i; } if (s < 1) return true; gl = null; busyTo = 0; rest(); return false; } 
    light(nearest(exp));
    if (s < (RM || !BOARD_SOFT || BOARD_DOCK ? 1 : .84)) return true; land(gl.t); return false; } 
  function settle(now, dt, vv) { centres(); if (vv === undefined) { if (q >= 2 && now - mt >= 50) v = 0; vv = v; } const a = slP, u = Math.abs(vv), s = Math.sign(vv), i0 = nearest(a, vv * 160); let i = i0;
    if (u > .05) { let be = 1e9; for (let j = i0 - 2; j <= i0 + 2; j++) { if (j < 0 || j >= cx.length) continue; const D = (cx[j][0] - cw / 2 - a) * s; if (D < u * 100 || D > u * 300) continue; const e = Math.abs(D - u * 160); if (e < be) { be = e; i = j; } } } 
    const t = cx[i][1], b1 = cx[i][0] - cw / 2, d = b1 - a, ad = Math.abs(d);
    if (RM || (ad < .6 && u < .05)) { if (ad >= .6) put(b1); land(t); return; }
    let T, v0 = vv; if (u > .05 && Math.sign(d) === s) { T = Math.min(450, Math.max(300, 2.8 * ad / u)); if (u * T > 3 * ad) v0 = s * 3 * ad / T; } else T = Math.min(450, 300 + ad * 1.5); 
    gl = { a, b: b1, v: v0, T, t0: now - Math.min(dt, 20), at: a, t }; step(now); } 
  const dist = (u, a) => { const k = a * TAU; return u * TAU - k * TAU * Math.log(1 + u / k); }; 
  function fric(u, D) { let lo = 1e-7, hi = 1; for (let i = 0; i < 60; i++) { const m = Math.sqrt(lo * hi); if (dist(u, m) > D) lo = m; else hi = m; } return Math.sqrt(lo * hi); } 
  function fling(vv, now) { 
    centres(); co = null; gl = null; const u = Math.min(VMAX, Math.abs(vv)), s = Math.sign(vv), a = slP, M = (K >> 1) * n, pitch = P / n, c0 = cx[M][0];
    if (RM || u < .08 || !pitch) { settle(now, 16, RM ? 0 : vv); wake(); return; }
    const jn = Math.round((a + cw / 2 + s * dist(u, A0) - c0) / pitch); let bj = null, ba = 0, be = 1e9; 
    for (let j = jn - 1; j <= jn + 1; j++) { const D = s * (c0 + j * pitch - cw / 2 - a); if (D <= 1 || D >= u * TAU * .98) continue; const f = fric(u, D), e = Math.abs(Math.log(f / A0)); if (f < A0 / 3 || f > A0 * 3 || e >= be) continue; be = e; bj = j; ba = f; }
    if (bj === null) { settle(now, 16, vv); wake(); return; } 
    co = { x0: a, s, u, a: ba, b: c0 + bj * pitch - cw / 2, T: TAU * Math.log(1 + u / (ba * TAU)), t0: now, sh: 0, at: a }; wake(); }
  function cstep(now) { const t = Math.max(0, Math.min(co.T, now - co.t0)), k = co.a * TAU, xv = t >= co.T ? co.b : co.x0 + co.s * ((co.u + k) * TAU * (1 - Math.exp(-t / TAU)) - k * t); let x = xv - co.sh; const L = laps(x); if (L) { co.sh += L * P; x -= L * P; moved(L); } 
    put(x); co.at = exp; tP = now; light(nearest(exp));
    if (BOARD_SOFT && !RM && t < co.T) { const vv = speed(now), D = co.b - xv; if (D * co.s > .5 && vv * co.s > .01 && 3.2 * D / vv <= 380) { const b1 = co.b - co.sh, T = Math.min(Math.max(260, 3.2 * D / vv), 4 * D / vv); gl = { a: x, b: b1, v: vv, T, t0: now, at: exp, t: cx[nearest(b1)][1] }; co = null; return true; } } 
    if (t < co.T) return true; const tt = cx[nearest(exp)][1]; co = null; land(tt); return false; } 
  const speed = now => { if (gl && BOARD_SOFT) return gvel(gl, Math.min(1, (now - gl.t0) / gl.T)); if (!co) return 0; const t = Math.max(0, Math.min(co.T, now - co.t0)), k = co.a * TAU; return co.s * Math.max(0, (co.u + k) * Math.exp(-t / TAU) - k); };
  function frame(now) { frm(now); mag(); } 
  function frm(now) { raf = 0; const b = bd(); if (!b || !n) return; const sl = rsl(b), dt = Math.min(64, Math.max(1, now - tP));
    if (co) { if (Math.abs(sl - co.at) > 1.5) co = null;  else { if (cstep(now)) raf = requestAnimationFrame(frame); return; } }
    if (gl) { if (touching || Math.abs(sl - gl.at) > 1.5) gl = null; else { if (step(now)) raf = requestAnimationFrame(frame); return; } }
    const d = sl - slP; slP = sl; tP = now;
    if (!spin) { if (Math.abs(sl - exp) <= 1) return; spinOn(); } 
    const vi = d / dt; v = v * .45 + vi * .55; const av = Math.abs(v); if (av > pk) pk = av; if (Math.abs(d) < .5) q++; else { q = 0; mt = now; }
    if (!touching && P && (slP < P * .5 || slP > mx - P * .5)) lap(true); 
    light(nearest(slP));
    if (!touching && now > busyTo && ((q >= 2 && now - mt >= 50) || (av < VS && pk > VS * 1.2 && Math.abs(vi) <= av * 1.3 + .03))) settle(now, dt); 
    raf = requestAnimationFrame(frame); }
  const DF = a => a >= 1 ? 0 : BOARD_DOCKFAT ? (1 - a * a) * (1 - a * a) * (1 + .7 * a * a) : .5 + .5 * Math.cos(Math.PI * a), DV = [], DW = []; 
  function dock(x, R) { const C = centres(), p = P / n, c = x + cw / 2, i = Math.round((c - C[0][0]) / p), lo = Math.max(0, i - R), hi = Math.min(C.length - 1, i + R), gp = p - dkS; DV.length = 0; DW.length = 0; let X = 0; 
    for (let j = lo; j <= hi; j++) { const w = dkS + dkE * DF(Math.abs((C[j][0] - c) / p)); if (j > lo) X += (DW[DW.length - 1] + w) / 2 + gp; DV.push(X); DW.push(w); }
    const m = DV.length - 1, dl = -((DV[m] - (C[hi][0] - c)) + (DV[0] - (C[lo][0] - c))) / 2; for (let k = 0; k <= m; k++) DV[k] += dl; return lo; } 
  let pkKey = ''; 
  const wcS = new Set(); 
  function layers(lo, hi) { if (!(touching || spin || gl || co)) { unlayer(); return; } for (const t of wcS) if (t._gi < lo || t._gi > hi || t._ds > 1.00001) { t.style.willChange = ''; wcS.delete(t); } for (let j = lo; j <= hi; j++) { const t = cx[j][1]; if (!wcS.has(t) && !(t._ds > 1.00001)) { t._gi = j; t.style.willChange = 'transform'; wcS.add(t); } } } 
  function unlayer() { if (!wcS.size) return; for (const t of wcS) t.style.willChange = ''; wcS.clear(); } 
  const BW = new Set(); 
  function win(x) { 
    if (!BOARD_WIN || !n) return; const b = bd(), B = $('#boot'); if (!b || !B || B.hidden) return; const C = centres(); if (!C.length || !cw) return; const mid = x + cw / 2, half = cw / 2 + 80, SHOW = Math.max(580, cw * 1.5), HIDE = SHOW + 200;
    for (const e of C) { const t = e[1], p = t._pic || (t._pic = t.querySelector('.pic')); if (!p) continue; const d = Math.abs(e[0] - mid) - half, keep = t.classList.contains('sel') || t.classList.contains('lit') || (t._an && t._an.playState === 'running') || !!t._uo, h = BW.has(p);
      if (h) { if (keep || d < SHOW) { p.style.contentVisibility = ''; BW.delete(p); } } else if (!keep && d > HIDE) { p.style.contentVisibility = 'hidden'; BW.add(p); } } }
  const BOB_NEAR = { px: 320 }; 
  function bob(x) { 
    if (BOARD_WIN) win(x);  if (!ANIM_PARK || !n || !MENU.on || INTRO.on || CALM_ST.on  || $('#boot').classList.contains('calm') || (BOB_HOME && !$('#boot').classList.contains('home'))) return;  const b = bd(); if (!b) return; const S = b.getElementsByClassName('sel'); if (!S.length) return; if (!cx) centres(); const M = BOB_NEAR ? BOB_NEAR.px : cw + 240;  let key = PARK.gen + ':'; for (const t of S) key += t.dataset.i + ','; if (key !== pkKey) { pkKey = key; for (const t of S) t._pk = undefined; }
    for (const t of S) { const c = t._c; if (c === undefined) continue; const far = c < x - M || c > x + cw + M; if (t._pk === far) continue; const s = t._sv || (t._sv = t.querySelector('svg.avHeadL')); if (!s) continue; if (far) { if (BOB_PARK_STILL && (touching || spin || gl || co)) continue;  if (PARK.park(s)) t._pk = true; } else { PARK.wake(s); t._pk = false; } } }
  let tkWho = null; 
  function mag(force) { if (!BOARD_DOCK || !n) return; const b = bd(); if (!b) return; const x = rsl(b); bob(x); if (x === mgX && !force) return; mgX = x; const C = centres(); if (!C.length || !cw || !P) return;
    if (SND_TICK) { const tw = C[nearest(x)][1].dataset.who; if (tw !== tkWho) { if (tkWho && (touching || spin || co || gl)) try { SND.tick(); } catch (e) {} tkWho = tw; } }  
    const p = P / n, c = x + cw / 2, lo = dock(x, Math.ceil(cw / 2 / p) + 2);
    for (let k = 0; k < DV.length; k++) { const t = C[lo + k][1], s = DW[k] / dkS, f = s > 1.00001, dx = DV[k] - (C[lo + k][0] - c), k2 = f ? `translate(${dx.toFixed(2)}px) scale(${s.toFixed(4)})` : `translate(${dx.toFixed(2)}px)`;
      if (t._dk === k2) continue; t._dk = k2; t._ds = s; t.style.transform = k2; const g = t._tg || (t._tg = t.querySelector('.nametag')); if (g) { const q = 1 / s; g.style.scale = f ? q.toFixed(4) : ''; g.style.translate = f ? `${((q - 1) * 50).toFixed(2)}% ${((1 - q) * 50).toFixed(2)}%` : ''; } }
    if (PICK_LAYERS) layers(lo, lo + DV.length - 1); } 
  const rise = t => BOARD_DOCK && t ? ((t._ds || 1) - 1) * t.offsetHeight / 2 : 0; 
  function wake() { if (!raf) { tP = performance.now(); raf = requestAnimationFrame(frame); } lean(); } 
  function sway(now) { sw = 0; const b = bd(); if (!b || !ptr) return; const U = rsl(b) + wrapX, swU0 = swU, f = swU === null || now - swT > 500, gap = Math.max(1, now - swT), dt = f ? 16 : Math.min(64, gap), vi = f ? 0 : (U - swU) / gap; swU = U; swT = now; 
    swVel += (vi - swVel) * (1 - Math.exp(-dt / 45)); const tg = Math.sign(swVel) * 17 * (1 - Math.exp(-Math.abs(swVel) / .55)); 
    if (BOARD_FLAP) flap(rsl(b) - (f ? 0 : U - swU0), f ? 0 : U - swU0, dt, tg); else { let h = dt; while (h > 0) { const d = Math.min(8, h) / 1000; h -= d * 1000; swV += (441 * (tg - swA) - 23 * swV) * d; swA += swV * d; } } 
    if (!f && !vi && Math.abs(swVel) < .005 && Math.abs(swA) < .05 && Math.abs(swV) < 3) { swA = swV = swVel = 0; swU = null; ptr.style.rotate = ''; return; } 
    ptr.style.rotate = swA.toFixed(2) + 'deg'; sw = requestAnimationFrame(sway); } 
  function lean() { if ((BOARD_LEAN || BOARD_FLAP) && !sw && ptr && !RM) sw = requestAnimationFrame(sway); }
  function gaps(x, o) { const C = centres(), c = x + cw / 2, i = nearest(x), p = P / n || 104; o.length = 0; 
    if (BOARD_DOCK) { dock(x, 3); for (let k = 0; k + 1 < DV.length; k++) o.push((DV[k] + DW[k] / 2 + DV[k + 1] - DW[k + 1] / 2) / 2); return o; } 
    const g = j => { const e = C[j]; return [e[0] - c, e[1].offsetWidth]; };
    for (let j = Math.max(0, i - 2); j < Math.min(C.length - 1, i + 2); j++) { const A = g(j), B = g(j + 1); o.push((A[0] + A[1] / 2 + B[0] - B[1] / 2) / 2); } return o; }
  const FK = 700, FC = 15, FREE = 28, FREL = .3, FCAP = 600, FSTOP = 40, GS = []; 
  function flap(x0, du, dt, tg) { const N = Math.max(1, Math.ceil(dt / 4)), d = dt / N / 1000, sg = Math.sign(du), pv = du / dt; 
    for (let s = 1; s <= N; s++) { swV += (FK * (tg - swA) - FC * swV) * d; swA += swV * d; if (!sg) continue;
      const tip = -fR * Math.sin(swA * Math.PI / 180); for (const g of gaps(x0 + du * s / N, GS)) { if (Math.abs(g) >= fR || sg * (tip - g) <= 0) continue; const need = Math.asin(Math.max(-1, Math.min(1, -g / fR))) * 180 / Math.PI; 
        if (sg * need >= FREE || sg * need < sg * swA) continue; swA = need; swV = sg * FREL * Math.min(FCAP, Math.abs(pv) * 180000 / Math.PI / (fR * Math.max(.3, Math.cos(need * Math.PI / 180)))); } 
      if (Math.abs(swA) > FSTOP) { swA = Math.sign(swA) * FSTOP; swV *= -.3; } } }
  function pdown(e) { if (e.button > 0 || !e.isPrimary || pd) return; const b = bd(); eat = !!(spin || co || gl); co = null; gl = null;  touching = true; pd = { id: e.pointerId, x0: e.clientX, s0: b.scrollLeft, drag: false, S: [[e.timeStamp, e.clientX]] }; wake(); }
  function pmove(e) { if (!pd || e.pointerId !== pd.id) return; const b = bd();
    if (!pd.drag) { if (Math.abs(e.clientX - pd.x0) < 6) return; pd.drag = true; if (SWIPE_HUSH) HOMEAV.hush();  pd.x0 = e.clientX; pd.s0 = b.scrollLeft; pd.S = [[e.timeStamp, e.clientX]]; try { b.setPointerCapture(e.pointerId); } catch (er) {} if (!spin) { slP = b.scrollLeft; spinOn(); } } 
    pd.S.push([e.timeStamp, e.clientX]); while (pd.S.length > 2 && e.timeStamp - pd.S[0][0] > 100) pd.S.shift(); 
    centres(); let x = pd.s0 - (e.clientX - pd.x0) / UIS.s; const L = laps(x);  if (L) { pd.s0 -= L * P; x -= L * P; slP -= L * P; moved(L); } b.scrollLeft = x; wsl(b); mag(); wake(); } 
  function pup(e) { if (!pd || e.pointerId !== pd.id) return; const p = pd; pd = null; touching = false; const b = bd(); try { b.releasePointerCapture(e.pointerId); } catch (er) {}
    if (!p.drag && !eat) return; 
    eat = true; clearTimeout(eatT); eatT = setTimeout(() => { eat = false; }, 400); let vv = 0; const S = p.S, l = S[S.length - 1];
    if (e.type === 'pointerup' && S.length > 1 && e.timeStamp - l[0] < 60) { const f = S[0], dt = l[0] - f[0]; if (dt > 8) vv = -(l[1] - f[1]) / dt / UIS.s; } 
    if (!spin) { slP = exp = b.scrollLeft; spinOn(); } slP = b.scrollLeft; fling(vv, performance.now()); }
  function wheel(e) { const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (!d || pd) return; e.preventDefault(); if (SWIPE_HUSH) HOMEAV.hush();  const k = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? cw || 300 : 1; 
    if (!BOARD_WQ) { nudge(d * k); return; } wacc += d * k; if (!wq) wq = requestAnimationFrame(wgo); } 
  function wgo() { wq = 0; const dk = wacc; wacc = 0; if (dk && !pd && bd()) nudge(dk); }
  function nudge(dk) { const now = performance.now(), vv = speed(now); if (!spin) { slP = exp = bd().scrollLeft; spinOn(); } slP = bd().scrollLeft; fling(vv + dk * .005, now); }
  function slide(t, change, fast) { if (BOARD_DOCK) { slideD(t, change); return; } 
    const b = bd(); if (!b || !t) return; const fs = faces(), B = b.getBoundingClientRect(), r0 = fs.map(x => x.getBoundingClientRect()); halt(); 
    fs.forEach(x => { if (x._an) { x._an.cancel(); x._an = null; } if (x._uo) { x._uo.cancel(); x._uo = null; x.classList.remove('lo'); } }); const my = ++snapT;
    if (change) change(); fs[0].style.marginLeft = ''; small = false; cx = null; put(to(t)); swU = null; if (RM) { rest(); return; } 
    const r1 = fs.map(x => x.getBoundingClientRect()), lo = B.left - 60, hi = B.right + 60, D = fast ? (BOARD_SOFT ? 440 : 300) : 540, A = []; busyTo = performance.now() + D + 30; 
    fs.forEach((x, j) => { const a = r0[j], c = r1[j]; if ((a.right < lo || a.left > hi) && (c.right < lo || c.left > hi)) return; const s = a.width / c.width, dx = (a.left - c.left) / UIS.s, dy = (a.top - c.top) / UIS.s; if (Math.abs(dx) < .5 && Math.abs(dy) < .5 && Math.abs(s - 1) < .002) return;
      A.push(x._an = x.animate([{ transform: `translate(${dx.toFixed(2)}px,${dy.toFixed(2)}px) scale(${s.toFixed(4)})` }, { transform: 'none' }], { duration: D, easing: fast && BOARD_SOFT ? 'cubic-bezier(.3,.55,.2,1.04)' : 'cubic-bezier(.32,1.18,.45,1)', fill: 'backwards' })); });
    Promise.all(A.map(a => a.finished)).then(() => { if (snapT === my) rest(); }, () => {});  }
  function slideD(t, change) { const b = bd(); if (!b || !t) return; const L = lit; if (L && !RM) { unlit(L); lit = null; } halt(); ++snapT; 
    if (change) change(); small = false; const a = rsl(b), x = to(t), D = x - a; if (RM || Math.abs(D) < .02) { if (Math.abs(D) >= .02) put(x); busyTo = 0; rest(); return; }
    gl = { a, b: x, v: 0, T: Math.abs(D) < 2 ? 140 : Math.min(560, 360 + .6 * Math.abs(D)), t0: performance.now(), at: a, t, tap: true, ti: nearest(a) }; wake(); } 
  function rest() { if (!spin && !gl && !co && !touching) { if (PICK_LAYERS) unlayer(); lap(); } }
  function wire(pick, look) { const b = bd(); onPick = pick; onBrowse = look; ptr = $('#bptr'); exp = slP = b.scrollLeft;
    if (ptr && BOARD_PTR === 'B') { ptr.classList.add('pB'); fR = 21.4; ptr.innerHTML = '<svg viewBox="0 0 28 31"><defs><path id="bptrP" d="M6.4 1.6H21.6Q24.4 1.6 24.4 4.4V15.6Q24.4 17 23.4 18.1L15.5 26.9Q14 28.6 12.5 26.9L4.6 18.1Q3.6 17 3.6 15.6V4.4Q3.6 1.6 6.4 1.6Z"/><clipPath id="bptrK"><use href="#bptrP"/></clipPath></defs><use class="psh" href="#bptrP" transform="translate(1.8 1.8)"/><use class="ed" href="#bptrP"/><use class="bd" href="#bptrP" style="stroke:none"/><g clip-path="url(#bptrK)"><rect class="bnd" x="0" y="12.4" width="28" height="3.8"/><path class="bl" d="M0 12.4H28M0 16.2H28"/></g><use class="bd" href="#bptrP" style="fill:none"/><path class="gl" d="M6.4 5.4Q7.2 4 9.2 3.9M7.6 19.6L10.4 22.8"/><circle class="rv" cx="14" cy="7.2" r="3"/><circle class="rh" cx="13.1" cy="6.3" r=".8"/></svg>'; } else fR = 18.6; 
    b.addEventListener('scroll', () => { if (!scW) scOk = false; scW = false; HOMEAV.track(); wake(); }, { passive: true });  
    b.addEventListener('focusin', () => { scOk = false; }); b.addEventListener('pointerdown', pdown); b.addEventListener('pointermove', pmove); b.addEventListener('pointerup', pup); b.addEventListener('pointercancel', pup); 
    b.addEventListener('wheel', wheel, { passive: false });
    b.addEventListener('click', e => { if (eat) { eat = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true); 
    window.addEventListener('resize', () => { halt(); unshrink(); measure(); home(); HOMEAV.track(true); }); }
  return { build, wire, near, home, slide, park() { const b = bd(); if (b && n) bob(rsl(b)); }, get still() { return !touching && !spin && !gl && !co && performance.now() > busyTo; }, get laps() { return K; }, get lap() { return P; }, get ticks() { return ticks; }, get lean() { return swA; }, rise, get dock() { return BOARD_DOCK; }, get sl() { return rsl(bd()); }, get cw() { if (!cx) centres(); return cw; }, cOf(t) { if (!cx) centres(); return t._c; } };
})());
