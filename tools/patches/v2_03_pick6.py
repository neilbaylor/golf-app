#!/usr/bin/env python3
"""PICK6 (Neil 22 Dec 08:17, "6 course selector looking tight at one non scrollable row. Show me other options"; 08:28, "Can you build all 4 and link me to them?"):
four course pickers for six courses, each on its own preview link: ?six=a a row that slides (the crest in the middle is picked), ?six=b two rows of three,
?six=c one course at a time with arrows, dots and a swipe, ?six=d a grid beside the name. ?six=0 is the row as v2.02. Nobody else sees them (classes pk6 pkA..pkD on html). Home and room lobby alike. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
I = 'src/index.html'
edit(I, "window.__cdOpen = CD_OPEN; window.__cdPub = CD_OPEN || t; })();", "window.__cdOpen = CD_OPEN; window.__cdPub = CD_OPEN || t; /* PICK6 (Neil 22 Dec): ?six=a|b|c|d tries a course picker (?six=0: the row of six) */ var PICK6_ALL = '', k = PICK6_ALL; try { var q = /[?&]six=([a-d0])/i.exec(location.search); if (q) sessionStorage.setItem('tp_pick6', q[1].toLowerCase()); k = sessionStorage.getItem('tp_pick6') || k; } catch (e) {} window.__pk6 = window.__cdPub && /^[a-d]$/.test(k) ? k : ''; if (window.__pk6) document.documentElement.classList.add('pk6', 'pk' + k.toUpperCase());\n  window.__pkRow = function (h) { return window.__pk6 === 'a' ? '<div class=\"crow\">' + h + '</div>' : window.__pk6 === 'c' ? h + '<button type=\"button\" class=\"pkn\" data-step=\"-1\" aria-label=\"Previous course\"><svg viewBox=\"0 0 14 16\"><path d=\"M10 2 L4 8 L10 14\"/></svg></button><button type=\"button\" class=\"pkn nx\" data-step=\"1\" aria-label=\"Next course\"><svg viewBox=\"0 0 14 16\"><path d=\"M4 2 L10 8 L4 14\"/></svg></button><span class=\"pkd\" aria-hidden=\"true\">' + new Array(7).join('<i></i>') + '</span>' : h; }; })();")
edit(I, """+ hv + '></span>'; }).join('') + '<div class="cinfo recOn"'""", """+ hv + '></span>'; }).join('').replace(/^[^]*$/, function (h) { return window.__pkRow(h); }) + '<div class="cinfo recOn"'""")
L = 'src/js/gm-loop.js'
edit(L, "crs.innerHTML = COURSES.map(c => CSEL_BOOK ?", "crs.innerHTML = __pkRow(COURSES.map(c => CSEL_BOOK ?")
edit(L, """alt="">`}</button>`).join('') + '<div class="cinfo"></div>'; }""", """alt="">`}</button>`).join('')) /* PICK6 */ + '<div class="cinfo"></div>'; }""")
H = 'src/js/gm-home.js'
edit(H, "function courseFlip(box, fn) { if (!COURSE_FLIP ||", "function courseFlip(box, fn) { if (PICK6 && (PICK6 === 'a' || PICK6 === 'c')) return fn(); /* (the row slides, one at a time: nothing to flip) */ if (!COURSE_FLIP ||")
edit(H, "    ci._pick = pick; if (REC_ON && box.id === 'courses') {", "    if (PICK6) pick6Sync(box); /* PICK6 */ ci._pick = pick; if (REC_ON && box.id === 'courses') {")
edit(H, "const COURSE_FLIP = true;\n", """const COURSE_FLIP = true;
const PICK6 = window.__pk6 || ''; /* PICK6 (Neil 22 Dec, 'build all 4 and link me to them'): the six-course picker in use: '' the row of six, 'a' a sliding row, 'b' two rows, 'c' one at a time, 'd' a grid beside the name (set in the head script from ?six=) */
function pick6Sync(box) { /* after every draw of a picker (home, lobby): its extra parts wired once and brought in line with the picked course */
  const cs = [...box.querySelectorAll('.course')], i = cs.findIndex(x => x.classList.contains('sel')); if (i < 0) return;
  if (PICK6 === 'c') { box.querySelectorAll('.pkd i').forEach((d, k) => d.classList.toggle('on', k === i));
    if (!box._pk) { box._pk = true; const step = d => { const a = [...box.querySelectorAll('.course')], j = a.findIndex(x => x.classList.contains('sel')); if (a.length) a[(j + d + a.length) % a.length].click(); }; let x0 = 0, y0 = 0, id = null;
      box.addEventListener('click', e => { const b = e.target.closest('.pkn'); if (b) step(+b.dataset.step); });
      box.addEventListener('pointerdown', e => { id = e.pointerId; x0 = e.clientX; y0 = e.clientY; }, { passive: true }); box.addEventListener('pointercancel', () => { id = null; });
      box.addEventListener('pointerup', e => { if (e.pointerId !== id) return; id = null; const dx = e.clientX - x0; if (Math.abs(dx) < 36 || Math.abs(dx) < 1.5 * Math.abs(e.clientY - y0)) return; const stop = ev => { ev.stopPropagation(); ev.preventDefault(); }; box.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => box.removeEventListener('click', stop, true), 60); setTimeout(() => step(dx < 0 ? 1 : -1), 0); }); }
    return; }
  if (PICK6 !== 'a') return;
  const row = box.querySelector('.crow'); if (!row) return; const mid = x => x.offsetLeft + x.offsetWidth / 2 - row.clientWidth / 2;
  const go = smooth => { const s = row.querySelector('.course.sel'); if (!s || !row.clientWidth) return; const to = Math.round(Math.max(0, mid(s))); if (Math.abs(row.scrollLeft - to) < 2) { row._to = null; return; } row._to = to; clearTimeout(row._tt); row._tt = setTimeout(() => { row._to = null; }, 700); row.scrollTo({ left: to, behavior: smooth ? 'smooth' : 'instant' }); };
  if (!row._w) { row._w = true; let t = 0; const near = () => { const c = row.scrollLeft; let b = null, d = 1e9; for (const x of row.children) { const e = Math.abs(mid(x) - c); if (e < d) { d = e; b = x; } } return b; };
    const settle = () => { t = 0; if (row._dn) { t = setTimeout(settle, 120); return; } row._usr = false; const b = near(); if (b && row._go) { row._go = false; b.click(); } }; /* the slide has stopped: the crest in the middle is the course */
    row.addEventListener('pointerdown', () => { row._to = null; }, { passive: true }); row.addEventListener('touchstart', () => { row._dn = true; row._to = null; }, { passive: true }); for (const k of ['touchend', 'touchcancel']) row.addEventListener(k, () => { row._dn = false; }, { passive: true });
    row.addEventListener('scroll', () => { if (row._to != null) { if (Math.abs(row.scrollLeft - row._to) < 2) row._to = null; return; } const b = near(), s = row.querySelector('.course.sel'); if (b && b !== s && row.clientWidth) { row._usr = row._go = true; if (box.id === 'courses') { row.querySelectorAll('.course').forEach(x => { x.classList.toggle('sel', x === b); x.setAttribute('aria-checked', x === b); }); NINEUI.drawHome(); } } /* the ring and the name follow the finger; the course itself changes when the row stops */ if (row._go) { clearTimeout(t); t = setTimeout(settle, 130); } }, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(() => go(false)).observe(row); go(false); return; }
  if (!row._usr) go(true); }
""")
# the styles
CSS = """
.pk* .X{column-gap:0!important}
/* a: the row slides */
.pkA .X .crow{flex:1 0 100%;min-width:0;height:98px;box-sizing:border-box;position:relative;z-index:2;display:flex;align-items:center;overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch;touch-action:pan-x;border-radius:13px 11px 0 0;margin:3px 3px 0;flex-basis:calc(100% - 6px);-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 24px,#000 calc(100% - 24px),transparent);mask-image:linear-gradient(90deg,transparent 0,#000 24px,#000 calc(100% - 24px),transparent)}
.pkA .X .crow::-webkit-scrollbar{display:none}
.pkA .X .crow::before,.pkA .X .crow::after{content:"";flex:none;width:calc(50% - 38px);height:1px}
.pkA .X .crow .course{width:76px!important;height:76px!important;margin:0!important;scroll-snap-align:center;transform:scale(.8);transition:transform .16s ease-out!important;box-shadow:none}
.pkA .X .crow .course.sel{transform:none;box-shadow:3px 4px 0 var(--ink)}
.pkA .X .crow .course:active{transform:scale(.77)}
.pkA .X .crow .course.sel:active{transform:scale(.97)}
.pkA .X .cinfo.cinfo{margin-top:-101px;padding-top:112px;background-position:14px 102px}
/* b: two rows of three */
.pkB .X{display:grid!important;grid-template-columns:repeat(3,1fr);grid-template-rows:68px 62px auto;justify-items:center;align-items:center}
.pkB .X .course{width:52px!important;height:52px!important;margin:0!important}
.pkB .X .course.sel{width:62px!important;height:62px!important}
.pkB .X .course{grid-row:2}
.pkB .X .course:nth-child(-n+3){grid-row:1;margin-top:6px!important}
.pkB .X .course:nth-child(3n+1){grid-column:1}
.pkB .X .course:nth-child(3n+2){grid-column:2}
.pkB .X .course:nth-child(3n){grid-column:3}
.pkB .X .cinfo.cinfo{grid-area:1/1/4/-1;justify-self:stretch;align-self:stretch;margin:0;padding-top:141px;background-position:14px 134px}
/* c: one at a time */
.pkC .X{display:grid!important;grid-template-columns:100%;touch-action:pan-y}
.pkC .X>*{grid-area:1/1}
.pkC .X .course{display:none;width:84px!important;height:84px!important;margin:9px 0 0 62px!important;justify-self:start;align-self:start}
.pkC .X .course.sel{display:flex;animation:pk6in .18s ease-out}
.pkC .X .pkn{position:relative;z-index:3;justify-self:start;align-self:start;width:40px;height:40px;margin:31px 0 0 12px;padding:0;box-sizing:border-box;border:3px solid var(--ink);border-radius:50%;background:var(--yellow,#ffd23f);box-shadow:2px 3px 0 var(--ink);display:flex;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent}
.pkC .X .pkn::after{content:"";position:absolute;inset:-12px -8px}
.pkC .X .pkn.nx{justify-self:end;margin:31px 12px 0 0}
.pkC .X .pkn:active{transform:translateY(2px);box-shadow:1px 1px 0 var(--ink)}
.pkC .X .pkn svg{width:14px;height:16px;fill:none;stroke:var(--ink);stroke-width:4;stroke-linecap:round;stroke-linejoin:round}
.pkC .X .pkd{position:relative;z-index:2;justify-self:center;align-self:start;margin-top:104px;display:flex;gap:7px;pointer-events:none}
.pkC .X .pkd i{width:8px;height:8px;border-radius:5px;background:rgba(29,42,26,.28)}
.pkC .X .pkd i.on{width:18px;background:var(--pink)}
.pkC .X .cinfo.cinfo{margin:0;padding-top:0;background-position:14px 120px;row-gap:0;align-content:flex-start}
.pkC .X .cinfo .txs{flex:1 0 100%;height:122px;box-sizing:border-box;padding:33px 52px 0 144px;align-content:start}
.pkC .X .cinfo .chs{flex:1 0 100%;padding:9px 0 0}
.pkC .X .cinfo .chips{gap:9px}
.pkC .X .cinfo .chips i{flex:1}
.pkC .X .cinfo .recL{margin-top:7px}
@keyframes pk6in{from{transform:scale(.86)}to{transform:none}}
/* d: a grid beside the name */
.pkD .X{display:grid!important;grid-template-columns:10px repeat(3,clamp(41px,14vw,55px)) 1fr;grid-template-rows:70px 62px auto;justify-items:center;align-items:center;--pkL:calc(3*clamp(41px,14vw,55px) + 12px)}
.pkD .X .course{width:clamp(37px,11.8vw,47px)!important;height:clamp(37px,11.8vw,47px)!important;margin:0!important;grid-row:2}
.pkD .X .course.sel{width:clamp(42px,13.6vw,54px)!important;height:clamp(42px,13.6vw,54px)!important}
.pkD .X .course:nth-child(-n+3){grid-row:1;margin-top:8px!important}
.pkD .X .course:nth-child(3n+1){grid-column:2}
.pkD .X .course:nth-child(3n+2){grid-column:3}
.pkD .X .course:nth-child(3n){grid-column:4}
.pkD .X .cinfo.cinfo{grid-area:1/1/4/-1;justify-self:stretch;align-self:stretch;margin:0;display:grid;grid-template-columns:var(--pkL) 1fr;grid-template-rows:69px 62px auto;column-gap:0;row-gap:0;align-items:start;padding:0 10px 8px 14px;background:#f4e8cc linear-gradient(rgba(29,42,26,.25),rgba(29,42,26,.25)) no-repeat 14px 135px/calc(100% - 28px) 2px}
.pkD #mpLobby.mpS .X2 .cinfo.cinfo{background-image:none;grid-template-rows:69px 58px 0}
.pkD .X .cinfo .txs{grid-area:1/2;align-self:end;padding-bottom:9px}
.pkD .X .cinfo .chs{grid-area:2/2;align-self:start;padding-top:4px}
.pkD .X .cinfo .chips i{flex:1}
.pkD .X .cinfo .recL{grid-area:3/1/4/-1;margin-top:7px}
/* short phones: a size down, so Play stays where it was */
@media (max-height:760px){
.pkB .X{grid-template-rows:57px 51px auto}
.pkB .X .course{width:43px!important;height:43px!important}
.pkB .X .course.sel{width:51px!important;height:51px!important}
.pkB .X .cinfo.cinfo{padding-top:117px;background-position:14px 111px}
.pkB .X .cinfo .recL{min-height:32px}
.pkB .X .cinfo .recL .mpFace{width:30px;height:30px}
.pkB .X .cinfo .recL .rl em{display:none}
}
@media (max-height:700px){
.pkA .X .crow{height:88px}
.pkA .X .crow .course{width:68px!important;height:68px!important}
.pkA .X .crow::before,.pkA .X .crow::after{width:calc(50% - 34px)}
.pkA .X .cinfo.cinfo{margin-top:-91px;padding-top:99px;background-position:14px 91px}
.pkC .X .course{width:70px!important;height:70px!important;margin:8px 0 0 64px!important}
.pkC .X .pkn{margin-top:23px}
.pkC .X .pkn.nx{margin-top:23px}
.pkC .X .pkd{margin-top:87px}
.pkC .X .cinfo.cinfo{background-position:14px 101px}
.pkC .X .cinfo .txs{height:102px;padding-top:25px}
.pkC .X .cinfo .recL{margin-top:3px}
}
"""
out = []
for ln in CSS.strip().split('\n'):
    if ln.startswith(('/*', '@', '}')): out.append(ln); continue
    sel, body = ln.split('{', 1); sel = sel.replace('.pk*', '.pk6')
    parts = [re.sub(r'^(\.pk\w)', r'html\1', x).replace('.X2', '.courses.cs2:not(#_1):not(#_2)').replace('.X', '#boot:not(#_1):not(#_2) .courses.cs2') for x in sel.split(',')]
    out.append(','.join(parts) + '{' + body)
CSS = '<style id="pk6css">/* PICK6 (Neil 22 Dec): the four six-course pickers being tried, each only under its own class */\n' + '\n'.join(out) + '\n</style>\n'
p = os.path.join(R, I); s = open(p, encoding='utf-8').read(); s = re.sub(r'<style id="pk6css">.*?</style>\n', '', s, flags=re.S); i = s.rindex('</style>', 0, s.index('id="boot"')) + 9; assert s[i - 1] == '\n', s[i - 20:i + 20]; s = s[:i] + CSS + s[i:]
s = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.03'", s, count=1); open(p, 'w', encoding='utf-8').write(s); print('PICK6 applied')
