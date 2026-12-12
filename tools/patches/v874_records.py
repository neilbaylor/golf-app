# v874 (Neil 8-11 Dec): course record fixes after v873, birds over the clouds, and a throw-to-close for the record board and the room-code modal.
# Applies to src/ (run from the repo root): python3 tools/patches/v874_records.py
import re
def load(p): return open(p, encoding='utf-8').read()
def save(p, s): open(p, 'w', encoding='utf-8').write(s)
def rep(s, a, b, n=1):
    c = s.count(a); assert c == n, (c, a[:100]); return s.replace(a, b)

# ---------- CSS (src/index.html): the whole COURSE_RECORDS block is replaced ----------
P = 'src/index.html'; s = load(P)
i = s.index('/* COURSE_RECORDS */'); j = s.index('\n', s.index('#result.round .recDone svg', i))
CSS = r"""/* COURSE_RECORDS (v874: Neil 8-11 Dec) */
#recBoard{position:fixed;inset:0;z-index:400;display:flex;align-items:center;justify-content:center;background:rgba(20,32,16,.5);padding:20px;box-sizing:border-box;font-family:var(--font-hand);color:var(--ink)}
#recBoard .rbC{width:min(354px,100%);background:var(--paper);border:3px solid var(--ink);border-radius:var(--wob,18px);box-shadow:3px 4px 0 var(--ink);padding:14px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px;transform:rotate(-.6deg);animation:drop .45s cubic-bezier(.3,1.6,.5,1);touch-action:none}
#recBoard .rbH{display:flex;align-items:center;gap:10px}
#recBoard .rbH img{width:50px;height:50px;border-radius:50%;border:2.5px solid var(--ink);background:var(--paper);object-fit:contain;padding:2px;box-sizing:border-box;flex:none}
#recBoard .rbT{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
#recBoard .rbT b{font:22px/1 var(--font-display);letter-spacing:.02em;padding-top:3px}
#recBoard .rbT small{font-size:17px;line-height:1.1;opacity:.8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#recBoard .rbX{width:44px;height:44px;border-radius:50%;border:2.5px solid var(--ink);background:var(--paper-2);display:grid;place-items:center;padding:0;flex:none;color:var(--ink)}
#recBoard .rbX svg{width:16px;height:16px}
#recBoard .recTabs{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;background:var(--paper-2);border:2.5px solid var(--ink);border-radius:999px;padding:4px}
#recBoard .recTabs .pill{position:absolute;top:4px;bottom:4px;left:4px;width:calc((100% - 20px) / 3);box-sizing:border-box;border:2.5px solid var(--ink);border-radius:999px;background:var(--pink);transform:translateX(calc(var(--k,0) * (100% + 6px)));transition:transform .3s cubic-bezier(.3,1.25,.5,1)}
#recBoard .recTabs button{position:relative;z-index:1;height:38px;border:0;border-radius:999px;background:transparent;font:18px var(--font-hand);color:var(--ink);padding:0;transition:color .2s}
#recBoard .recTabs button.on{color:#fff}
.recList{display:flex;flex-direction:column;border:2.5px solid var(--ink);border-radius:14px;overflow:hidden;background:var(--paper);color:var(--ink)}
.recRow{display:grid;grid-template-columns:28px 44px minmax(0,1fr) auto 30px;gap:8px;align-items:center;padding:9px 10px;border-bottom:1.5px dashed #c9b98f;text-align:left}
.recRow:last-child{border-bottom:0}
.recRow.you{background:#fff3b8}
.recRow.np{grid-template-columns:28px 44px minmax(0,1fr) auto}
.recRow .rrk{width:28px;height:28px;border-radius:50%;border:2px solid var(--ink);display:flex;align-items:center;justify-content:center;font:15px/1 var(--font-display);padding-top:3px;box-sizing:border-box;align-self:center}
.rrk.m1{background:var(--sun)}.rrk.m2{background:#dfe6ea}.rrk.m3{background:#f3c79b}
.recRow .mpFace{width:44px;height:44px;border-width:2px}
.recRow .nm{display:flex;flex-direction:column;min-width:0}
.recRow .nm b{font:21px/1.05 var(--font-hand);font-weight:400;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.recRow .nm small{font-size:14px;line-height:1.15;opacity:.8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.recRow .rsc{font:26px/1 var(--font-display);text-align:right;padding-top:3px}
.recRow .rtp{font:15px/1 var(--font-display);color:#c41f62;padding-top:2px;text-align:right}
.recRow .new{font-size:13px;line-height:1.2;background:var(--pink);border:1.5px solid var(--ink);border-radius:6px;padding:0 5px;margin-left:6px;vertical-align:2px}
.recEmpty{padding:14px;text-align:center;font-size:18px;opacity:.75}
html #boot .courses.cs2 .cinfo.recOn{flex-wrap:wrap;row-gap:4px}
html.cselCard #boot .courses.cs2 .cinfo.recOn{margin-top:-76px;padding-top:104px;background-position:14px 94px}
html.cselBook.cselCard #boot .courses.cs2 .cinfo.recOn{margin-top:calc(-1 * (var(--bkH) + 12px));padding-top:calc(var(--bkH) + 34px);background-position:14px calc(var(--bkH) + 24px)}
html #boot .courses.cs2 .cinfo .recL{flex:1 0 100%;display:flex;align-items:center;gap:10px;border:0;background:none;padding:2px 0 0;margin:0;font:inherit;color:var(--ink);text-align:left;cursor:pointer;min-height:44px;-webkit-tap-highlight-color:transparent}
html #boot .courses.cs2 .cinfo .recL .mpFace{width:38px;height:38px;border-width:2.5px}
html #boot .courses.cs2 .cinfo .recL .rl{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
html #boot .courses.cs2 .cinfo .recL .rl em{font:14px/1.1 var(--font-hand);font-style:normal;opacity:.75}
html #boot .courses.cs2 .cinfo .recL .rl>span{display:flex;align-items:baseline;gap:7px;white-space:nowrap;overflow:hidden}
html #boot .courses.cs2 .cinfo .recL .rl b{display:inline;font:22px/1 var(--font-display);text-transform:none;letter-spacing:0;padding-top:2px;overflow:visible}
html #boot .courses.cs2 .cinfo .recL .rl i{font:16px/1 var(--font-display);font-style:normal;color:#c41f62}
html #boot .courses.cs2 .cinfo .recL .rl .who{font:18px/1 var(--font-hand);overflow:hidden;text-overflow:ellipsis}
html #boot .courses.cs2 .cinfo .recL .go{flex:none;font:17px/1 var(--font-hand);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1.5px;padding:8px 2px}
#flyUI .recFly{position:absolute;left:50%;top:calc(50% - 150px);width:min(262px,calc(100% - 68px));transform:translate(-50%,-50%);background:var(--paper);border:2.5px solid var(--ink);border-radius:16px;box-shadow:3px 4px 0 var(--ink);overflow:hidden;pointer-events:none;color:var(--ink);font-family:var(--font-hand);animation:recFly 6.3s ease-in-out 1.8s both}
@keyframes recFly{0%{opacity:0;translate:0 10px}12%,84%{opacity:1;translate:0 0}100%{opacity:0;translate:0 -6px}}
html.uiS #app #flyUI .recFly{scale:var(--ui)}
#flyUI .recFly .rfH{display:flex;justify-content:space-between;align-items:baseline;padding:8px 12px 6px;border-bottom:2px solid var(--ink);background:var(--paper-2)}
#flyUI .recFly .rfH b{font:16px/1 var(--font-display);letter-spacing:.03em;padding-top:2px}
#flyUI .recFly .rfH span{font-size:15px;line-height:1;opacity:.8}
#flyUI .recFly .recList{border:0;border-radius:0}
#flyUI .recFly .recRow{grid-template-columns:22px 34px minmax(0,1fr) auto 24px;padding:6px 12px 6px 10px}
#flyUI .recFly .rrk{width:22px;height:22px;font-size:12px}
#flyUI .recFly .mpFace{width:34px;height:34px}
#flyUI .recFly .nm b{font-size:19px}
#flyUI .recFly .nm small{font-size:13px}
#flyUI .recFly .rsc{font-size:22px}
#flyUI .recFly .rtp{font-size:13px}
#flyUI .fbug .recPace{position:absolute;left:0;bottom:calc(100% + 10px);display:flex;flex-direction:column;gap:6px;background:var(--ink);color:var(--paper);border-radius:14px;box-shadow:3px 4px 0 rgba(0,0,0,.35);padding:8px 12px 9px 10px;font-family:var(--font-hand);white-space:nowrap;animation:recPaceIn .5s cubic-bezier(.2,1.2,.4,1) 1.2s both}
@keyframes recPaceIn{from{opacity:0;translate:-24px 0}}
@keyframes recPaceNum{0%{scale:.6}70%{scale:1.15}100%{scale:1}}
#flyUI .recPace .pt{font:14px/1 var(--font-display);letter-spacing:.06em;color:var(--sun);padding-top:2px}
#flyUI .recPace .pr{display:flex;align-items:center;gap:8px}
#flyUI .recPace .mpFace{width:32px;height:32px;border:2px solid var(--paper)}
#flyUI .recPace .pc{display:flex;flex-direction:column;gap:2px}
#flyUI .recPace .pc small{font-size:12px;line-height:1;opacity:.8}
#flyUI .recPace .pc b{font:21px/1 var(--font-display);padding-top:2px}
#flyUI .recPace .pc b.py{display:inline-block;font-size:27px;line-height:.9;padding-top:3px;color:var(--sun);animation:recPaceNum .45s cubic-bezier(.3,1.6,.5,1) 1.6s both}
#flyUI .recPace svg{width:14px;height:14px;flex:none;margin:0 2px;color:#cfd8c8}
#flyUI .recPace .pcap{display:flex;align-items:center;gap:6px;font-size:14px;line-height:1;color:#cfd8c8}
#flyUI .recPace .pcap i{width:1px;height:12px;background:currentColor}
html.uiS #app #flyUI .fbug .recPace{transform-origin:0 100%}
@media (prefers-reduced-motion:reduce){#flyUI .recFly{animation-timing-function:steps(1,end)}#flyUI .fbug .recPace,#flyUI .recPace .pc b.py,#recBoard .rbC{animation:none}}
#result.round.recOn .rst{display:none}
#result.round .recBox{display:flex;flex-direction:column;gap:9px;margin:0 0 10px}
#result.round .recBan{display:flex;align-items:center;gap:10px;border:2.5px solid var(--ink);border-radius:12px;padding:5px 12px 5px 5px;background:#eef3f5;text-align:left}
#result.round .recBan.p1{background:var(--sun)}
#result.round .recRos{position:relative;width:46px;height:52px;flex:none}
#result.round .recRos i{position:absolute;top:29px;width:14px;height:23px;border:2px solid var(--ink);box-sizing:border-box;clip-path:polygon(0 0,100% 0,100% 100%,50% 78%,0 100%)}
#result.round .recRos i.a{left:8px;background:#8fb8d8;rotate:14deg}#result.round .recRos i.b{left:24px;background:var(--pink);rotate:-14deg}
#result.round .recRos b{position:absolute;left:3px;top:0;width:40px;height:40px;box-sizing:border-box;border-radius:50%;border:2.5px solid var(--ink);box-shadow:0 0 0 3px var(--paper),0 0 0 5px var(--ink);display:grid;place-items:center;font:14px/1 var(--font-display);padding-top:3px}
#result.round .recRos b.m1{background:var(--sun)}#result.round .recRos b.m2{background:#dfe6ea}#result.round .recRos b.m3{background:#f3c79b}
#result.round .recBan .bt{display:flex;flex-direction:column;gap:2px;min-width:0}
#result.round .recBan .bt b{font:19px/1.05 var(--font-display);letter-spacing:.02em;padding-top:2px}
#result.round .recBan .bt span{font-size:17px;line-height:1.15}
#result.round .recBox .recRow{padding:5px 10px;grid-template-columns:24px 34px minmax(0,1fr) auto}
#result.round .recBox .rrk{width:24px;height:24px;font-size:13px}
#result.round .recBox .mpFace{width:34px;height:34px}
#result.round .recBox .nm b{font-size:19px}
#result.round .recBox .rsc{font-size:22px}
#result.round .recSign{display:flex;flex-direction:column;gap:5px;text-align:left}
#result.round .recSign label{font-size:16px;line-height:1;opacity:.8}
#result.round .recSign .fld{display:flex;align-items:center;background:#fff;border:2.5px solid var(--ink);border-radius:12px;padding:0 10px;height:44px;box-sizing:border-box}
#result.round .recSign input{flex:1;min-width:0;width:100%;border:0;outline:none;background:transparent;font:22px var(--font-hand);color:var(--ink);padding:0;margin:0}
#result.round .recSign input::placeholder{color:rgba(29,42,26,.4)}
#result.round .recSign .cnt{font-size:15px;opacity:.65;flex:none}
.mpCodeCard{touch-action:none}"""
s = s[:i] + CSS + s[j:]
save(P, s)

# ---------- the REC module (src/js/gm-home.js) is replaced ----------
P = 'src/js/gm-home.js'; s = load(P)
a = s.index('__SP.REC = () => ((() => {'); b = s.index('})()); /* the course is the page\'s', a)
JS = r"""__SP.REC = () => ((() => {
  const C = ['hunt', 'augusta', 'osler', 'riviera', 'pinevalley'], MED = ['1st', '2nd', '3rd'];
  let B = null, fN = 0, st = null, card = null, mb = null, mc = null, mf = null, hl = null;
  try { B = JSON.parse(localStorage.getItem('tp_rec_b') || 'null'); } catch (e) {}
  try { st = JSON.parse(sessionStorage.getItem('tp_rec') || 'null'); } catch (e) {}
  const save = () => { try { if (st) sessionStorage.setItem('tp_rec', JSON.stringify(st)); else sessionStorage.removeItem('tp_rec'); } catch (e) {} };
  const keepB = j => { if (j && j.b) { B = j.b; try { localStorage.setItem('tp_rec_b', JSON.stringify(B)); } catch (e) {} } };
  const on = c => REC_ON && C.includes(c) && !!COURSE_DEF[c];
  const fmt = c => NINE.has(c) ? NINE.get(c) : '9';
  const span = (c, f) => { const L = NINE.list(c); return f === 'f9' ? L.slice(0, 9) : f === 'b9' ? L.slice(9, 18) : L; };
  const par = (c, f) => span(c, f).reduce((t, h) => t + h.par, 0);
  const board = (c, f) => (B && B[c] && B[c][f]) || [];
  const tp = d => d > 0 ? '+' + d : d < 0 ? '−' + -d : 'E';
  const label = f => ({ f9: 'Front 9', b9: 'Back 9', '18': '18 holes', '9': '9 holes' })[f] || '';
  const esc = t => String(t).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  const day = d => { const t = new Date(String(d) + 'T12:00:00'); return isNaN(t) ? '' : t.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
  const gname = g => (CHARS[g] || CHARS.neil).name;
  const clean = n => [...String(n || '').normalize('NFC').replace(/[^\p{L}\p{N} .'\-_!&]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, 10).join('').trim();
  const mp = () => !!window.__mpIn || app.classList.contains('mp');
  const face = who => { const k = ++fN, w = AV.has(who) ? who : 'neil'; return `<span class="mpFace">${AV.homeArt(w).replace(/\bid="av/g, `id="r${k}av`).replace(/url\(#av/g, `url(#r${k}av`).replace(/ style="[^"]*"/g, '')}</span>`; }; /* a golfer's no-hat face with its own ids (as the MP lobby's) */
  const rows = (L, c, f, o) => { o = o || {}; return L.length ? L.map((e, i) => `<div class="recRow${e.you ? ' you' : ''}${o.noPar ? ' np' : ''}"><span class="rrk m${i + 1}">${i + 1}</span>${face(e.g)}<span class="nm"><b><span class="nt">${esc(e.n || 'You')}</span>${e.you ? '<span class="new">new</span>' : ''}</b><small>With ${esc(gname(e.g))}${o.noDate ? '' : ' · ' + (e.you ? 'today' : day(e.d))}</small></span><span class="rsc">${e.s}</span>${o.noPar ? '' : `<span class="rtp">${tp(e.s - par(c, f))}</span>`}</div>`).join('') : '<div class="recEmpty">No scores yet. Be the first.</div>'; };
  const CHEV = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 L10.5 8 L6 12.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function load() { if (!REC_ON) return; fetch('/api/rec', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => { if (!j || !j.b) return; keepB(j); relist(); }).catch(() => {}); }
  function relist() { try { if (hl && hl.parentNode) home(hl.parentNode, hl._c); else if (MENU.on) NINEUI.drawHome(); } catch (e) {} } /* (v874: on a first visit the line wasn't made until the records came: the panel is drawn again then) */
  function home(ci, c) { /* the record line on the home screen's course panel */
    const f = on(c) ? fmt(c) : null, L = f ? board(c, f) : [];
    if (!L.length) { if (hl) hl.hidden = true; ci.classList.remove('recOn'); return; }
    if (!hl) { hl = document.createElement('button'); hl.type = 'button'; hl.className = 'recL'; hl.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); open(hl._c, hl._f); }); }
    if (hl.parentNode !== ci) ci.appendChild(hl); hl.hidden = false; ci.classList.add('recOn'); hl._c = c; hl._f = f;
    const e = L[0], k = c + '|' + f + '|' + e.n + '|' + e.g + '|' + e.s + '|' + e.d; if (hl._k === k) return; hl._k = k;
    hl.innerHTML = `${face(e.g)}<span class="rl"><em>Course Record</em><span><b>${e.s}</b><i>${tp(e.s - par(c, f))}</i><span class="who">${esc(e.n)} · ${day(e.d)}</span></span></span><span class="go">View all</span>`;
    hl.setAttribute('aria-label', `Course Record ${e.s} by ${e.n}. View all`); }
  function fling(host, cardOf, done) { /* v874 (Neil 11 Dec): a modal card can be thrown away to close it; a short drag springs back. host: where the drag starts (once per modal); cardOf(): its card now */
    let p = null, card = null; const base = -.6;
    host.addEventListener('pointerdown', e => { card = cardOf(); if (!card || !card.contains(e.target) || e.button > 0 || (e.target.closest && e.target.closest('input,textarea'))) return; p = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, lt: performance.now(), vx: 0, vy: 0, dx: 0, dy: 0, on: false }; });
    addEventListener('pointermove', e => { if (!p || e.pointerId !== p.id) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; if (!p.on) { if (Math.hypot(dx, dy) < 8) return; p.on = true; try { card.setPointerCapture(p.id); } catch (er) {} card.style.transition = 'none'; }
      const now = performance.now(), dt = Math.max(8, now - p.lt); p.vx = .6 * p.vx + .4 * (e.clientX - p.lx) / dt; p.vy = .6 * p.vy + .4 * (e.clientY - p.ly) / dt; p.lx = e.clientX; p.ly = e.clientY; p.lt = now; p.dx = dx; p.dy = dy;
      card.style.transform = `translate(${dx}px,${dy}px) rotate(${base + dx * .05}deg)`; }, { passive: true });
    const up = e => { if (!p || e.pointerId !== p.id) return; const q = p; p = null; if (!q.on) return;
      card.addEventListener('click', ev => { ev.stopPropagation(); ev.preventDefault(); }, { capture: true, once: true });
      const sp = Math.hypot(q.vx, q.vy), far = Math.hypot(q.dx, q.dy);
      if (sp > .55 || far > 150) { const ux = sp > .55 ? q.vx / sp : q.dx / far, uy = sp > .55 ? q.vy / sp : q.dy / far, D = Math.max(innerWidth, innerHeight) * 1.1, tx = q.dx + ux * D, ty = q.dy + uy * D;
        card.style.transition = 'transform .3s cubic-bezier(.3,.5,.5,1),opacity .3s'; card.style.transform = `translate(${tx}px,${ty}px) rotate(${base + tx * .04}deg)`; card.style.opacity = '0';
        setTimeout(() => { done(); card.style.transition = card.style.transform = card.style.opacity = ''; }, 300); }
      else { card.style.transition = 'transform .35s cubic-bezier(.3,1.5,.5,1)'; card.style.transform = ''; setTimeout(() => { card.style.transition = ''; }, 380); } };
    addEventListener('pointerup', up); addEventListener('pointercancel', up); }
  function open(c, f) { if (!mb) { mb = document.createElement('div'); mb.id = 'recBoard'; mb.hidden = true; mb.setAttribute('role', 'dialog'); mb.setAttribute('aria-modal', 'true'); mb.setAttribute('aria-label', 'Course Record'); document.body.appendChild(mb); fling(mb, () => mb.firstChild, close);
      mb.addEventListener('click', e => { const t = e.target; if (t === mb || t.closest('.rbX')) { sfx('pop'); return close(); } const k = t.closest('[data-f]'); if (k) tab(k.dataset.f); }); }
    mc = c; mf = f; build(); mb.hidden = false; }
  function close() { if (mb) mb.hidden = true; }
  const TABS = [['f9', 'Front 9'], ['b9', 'Back 9'], ['18', '18 holes']];
  function build() { const c = mc, f = mf, cc = COURSES.find(x => x.id === c) || COURSE_DEF[c], nm = (typeof CSEL_NAME !== 'undefined' && CSEL_NAME[c]) || cc.name, k = Math.max(0, TABS.findIndex(t => t[0] === f));
    const tabs = NINE.has(c) ? `<div class="recTabs" role="tablist" style="--k:${k}"><i class="pill" aria-hidden="true"></i>${TABS.map(([v, t]) => `<button type="button" role="tab" data-f="${v}" class="${v === f ? 'on' : ''}" aria-selected="${v === f}">${t}</button>`).join('')}</div>` : '';
    mb.innerHTML = `<div class="rbC"><div class="rbH"><img src="${cc.logo || COURSE_DEF[c].logo}" alt=""><div class="rbT"><b>Course Record</b><small>${esc(nm)}</small></div><button type="button" class="rbX" aria-label="Close"><svg viewBox="0 0 18 18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M4 4l10 10M14 4L4 14"/></svg></button></div>${tabs}<div class="recList">${rows(board(c, f), c, f)}</div></div>`; }
  function tab(f) { if (f === mf || !mb) return; mf = f; const T = mb.querySelector('.recTabs'), k = TABS.findIndex(t => t[0] === f); if (T) { T.style.setProperty('--k', k); for (const b of T.querySelectorAll('button')) { const o = b.dataset.f === f; b.classList.toggle('on', o); b.setAttribute('aria-selected', o); } }
    mb.querySelector('.recList').innerHTML = rows(board(mc, f), mc, f); } /* (v874: the toggle slides and only the rows change: the card stays put) */
  function tee() { /* a hole starts (tpaHole): the round's first tee asks the server for its token */
    try { $('#result').classList.remove('recOn'); } catch (e) {} const c = CID; if (!REC_ON || mp() || !on(c)) { if (st) { st = null; save(); } return; }
    const f = fmt(c);
    if (HOLE_N === NINE.first(c) && !(ROUND.holes || []).length) { const s0 = st = { c, f, h: [], id: null }; save();
      fetch('/api/rec/start', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ c, f }) }).then(r => r.ok ? r.json() : null).then(j => { if (j && j.id && st === s0) { s0.id = j.id; s0.k = j.k; s0.at = Date.now(); save(); } }).catch(() => {}); return; }
    if (st && (st.c !== c || st.f !== f)) { st = null; save(); } }
  function hole(n, s) { if (!st || !st.id || st.c !== CID || st.h.some(x => x[0] === n)) return; st.h.push([n, s, Math.max(0, Date.now() - st.at)]); save(); }
  function fly() { /* the fly-over: the board on the round's first hole; the pace panel from 4 holes in */
    const ui = $('#flyUI'); let rf = ui.querySelector('.recFly'), rp = ui.querySelector('.recPace'); if (rf) rf.hidden = true; if (rp) rp.hidden = true;
    if (!st || st.c !== CID || !on(CID) || mp()) return; const f = st.f, L = board(CID, f), H = ROUND.holes || [];
    if (HOLE_N === NINE.first(CID) && !H.length) { if (!L.length) return; if (!rf) { rf = document.createElement('div'); rf.className = 'recFly'; rf.setAttribute('aria-hidden', 'true'); ui.appendChild(rf); }
      rf.innerHTML = `<div class="rfH"><b>Course Record</b><span>${label(f)}</span></div><div class="recList">${rows(L, CID, f, { noDate: true })}</div>`; rf.hidden = false; return; }
    if (H.length < 4) return; const done = H.reduce((a, h) => a + h.strokes, 0), dp = H.reduce((a, h) => a + h.strokes - h.par, 0), proj = done + par(CID, f) - H.reduce((a, h) => a + h.par, 0), pos = L.filter(e => e.s <= proj).length;
    if (pos >= 3) return; if (!rp) { rp = document.createElement('div'); rp.className = 'recPace'; rp.setAttribute('aria-live', 'polite'); ui.querySelector('.fbug').appendChild(rp); }
    const T = L[pos];
    rp.innerHTML = `<span class="pt">${pos ? 'On pace for ' + MED[pos] : 'On record pace'}</span><span class="pr">${T ? `${face(T.g)}<span class="pc"><small>${pos ? MED[pos] : 'Record'}</small><b>${T.s}</b></span>${CHEV}` : ''}<span class="pc"><small>Your pace</small><b class="py">${proj}</b></span></span><span class="pcap">${tp(dp)} thru ${H.length}<i></i>Par in for ${proj}</span>`; rp.hidden = false; }
  function cardHtml(H) { /* the round card: a top-3 finish */
    card = null; if (!REC_ON || !st || !st.id || st.c !== CID || mp()) return '';
    const f = st.f, need = span(CID, f).length; if (H.length !== need || st.h.length !== need) return '';
    const tot = H.reduce((a, h) => a + h.strokes, 0), L = board(CID, f), pos = L.filter(e => e.s <= tot).length; if (pos >= 3) { st = null; save(); return ''; }
    let nm0 = ''; try { nm0 = clean(localStorage.getItem('tp_rec_name')); } catch (e) {} /* (v874: only a name they typed before, never the golfer's) */
    const me = { n: nm0, g: G.who, s: tot, you: true }, L2 = L.slice(0, pos).concat([me], L.slice(pos)).slice(0, 3), top = L[0];
    card = { c: CID, f, g: G.who, s: st, tot, done: false };
    const d = top ? tot - top.s : 0;
    const head = pos === 0 ? 'Course record!' : MED[pos] + ' best ever', line = pos === 0 ? (top ? `You beat ${top.n}’s ${top.s}.` : 'First on the board.') : `${d === 0 ? 'Level with' : d === 1 ? 'One shot off' : d + ' shots off'} ${top.n}’s record.`;
    return `<div class="recBox"><div class="recBan p${pos + 1}"><span class="recRos" aria-hidden="true"><i class="a"></i><i class="b"></i><b class="m${pos + 1}">${MED[pos]}</b></span><span class="bt"><b>${head}</b><span>${esc(line)}</span></span></div><div class="recList">${rows(L2, CID, f, { noPar: true })}</div><div class="recSign"><label for="recNm">Your name on the board</label><span class="fld"><input id="recNm" type="text" maxlength="10" placeholder="Add your name" autocomplete="nickname" autocapitalize="words" spellcheck="false" enterkeyhint="done" value="${esc(nm0)}"><span class="cnt">${[...nm0].length}/10</span></span></div></div>`; }
  function wire() { const k = card, el = $('#resCard .recBox'); $('#result').classList.toggle('recOn', !!(k && el)); if (!k || !el) return; k.el = el; const inp = el.querySelector('#recNm'), you = el.querySelector('.recRow.you .nt'), cnt = el.querySelector('.cnt');
    inp.addEventListener('input', () => { const v = [...inp.value].slice(0, 10).join(''); if (v !== inp.value) inp.value = v; cnt.textContent = [...v].length + '/10'; if (you) you.textContent = v.trim() || 'You'; });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } }); }
  async function hmac(kh, msg) { const key = await crypto.subtle.importKey('raw', new Uint8Array(kh.match(/../g).map(x => parseInt(x, 16))), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); const g = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(msg)); return [...new Uint8Array(g)].map(b => b.toString(16).padStart(2, '0')).join(''); }
  async function submit() { /* v874: no Sign button: the score goes up as the card is left (Home or Play again), with the name in the box, else the golfer's */
    const k = card; if (!k || k.done || k.busy) return; k.busy = true; const inp = k.el && k.el.querySelector('#recNm'), typed = clean(inp ? inp.value : ''), nm = typed || clean(gname(k.g));
    if (typed) try { localStorage.setItem('tp_rec_name', typed); } catch (e) {}
    const S = k.s, h = S.h.map(x => [x[0], x[1], x[2]]); let j = null;
    try { const sig = await hmac(S.k, [S.id, S.c, S.f, k.g, nm, h.map(x => x.join('.')).join(',')].join('|'));
      const r = await fetch('/api/rec/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: S.id, c: S.c, f: S.f, g: k.g, n: nm, h, sig }), keepalive: true }); j = await r.json(); } catch (e) {}
    k.busy = false; k.done = true; if (st === S) { st = null; save(); } if (j && j.ok) { keepB(j); relist(); } }
  function flush() { if (card && !card.done) submit(); }
  addEventListener('pagehide', flush);
  try { const mc2 = $('#mpCode .mpCodeCard'); if (mc2) fling(mc2, () => mc2, () => { const x = $('#mpCodeX'); if (x) x.click(); }); } catch (e) {} /* v874 (Neil 11 Dec): the room-code modal can be thrown away too */
  if (REC_ON) setTimeout(load, 300);
  return { load, home, open, close, tee, hole, fly, cardHtml, wire, flush, get st() { return st; }, get B() { return B; } };
"""
s = s[:a] + JS + s[b:]
save(P, s)

# ---------- birds in front of the clouds (src/js/gm-scenery.js) ----------
P = 'src/js/gm-scenery.js'; s = load(P)
s = rep(s, "const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.userData.ink = false; scene.add(mesh);",
        "const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.userData.ink = false; if (BIRDS_OVER_CLOUDS) { mat.transparent = true; mat.blending = THREE.NoBlending; mesh.renderOrder = 5; } /* BIRDS_OVER_CLOUDS (Neil 10 Dec, a bird went behind a cloud): the birds draw after the cloud stickers (which don't write depth), so they're always in front of them; still unblended (alpha-to-coverage edges), so they look the same */ scene.add(mesh);")
a = "/* ---- hills, tufts, clouds, flag, tee markers ---- */"
s = rep(s, a, "const BIRDS_OVER_CLOUDS = true; /* v874: false = birds can pass behind clouds, as before */\n" + a)
save(P, s)

# ---------- BUILD ----------
P = 'src/index.html'; s = load(P); s = rep(s, "BUILD = 'v873'", "BUILD = 'v874'"); save(P, s)
print('v874 patch ok')
