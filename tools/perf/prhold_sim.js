#!/usr/bin/env node
/* PR_HOLD harness (v2.76): replays made-up frame times through the game's own render-scale code.
   The code is cut out of a gm-loop.js at run time (from `const PR_FLOOR` to the end of applyPendingPR) and run with a faked clock; setHome's two
   render-scale lines are copied here (gm-home.js). No GPU, no page: this checks the DECISIONS only.
   usage: node tools/perf/prhold_sim.js [old gm-loop.js] [new gm-loop.js]     (default: `git show HEAD:src/js/gm-loop.js` and src/js/gm-loop.js) */
const fs = require('fs'), vm = require('vm'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..', '..');
const NEWSRC = process.argv[3] ? fs.readFileSync(process.argv[3], 'utf8') : fs.readFileSync(path.join(ROOT, 'src/js/gm-loop.js'), 'utf8');
const OLDSRC = process.argv[2] ? fs.readFileSync(process.argv[2], 'utf8') : cp.execSync('git show HEAD:src/js/gm-loop.js', { cwd: ROOT, maxBuffer: 1 << 26 }).toString();
function cut(src) { const a = src.indexOf('const PR_FLOOR = '), b = src.indexOf('\n', src.indexOf('function applyPendingPR(')); if (a < 0 || b < 0) throw new Error('scaler not found'); return src.slice(a, b + 1); }
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* one hole of play, 60 s: [from s, name, FLY.on, SW.phase, G.view, own work (a hole build in the frame)] */
const HOLE = [[0, 'fly', 1, 'idle', 'swing', 1], [6, 'fly', 1, 'idle', 'swing', 0], [9, 'address', 0, 'idle', 'swing', 0], [13, 'swing', 0, 'pull', 'swing', 0], [16, 'flight', 0, 'idle', 'flight', 0], [22, 'aim', 0, 'idle', 'aim', 0], [28, 'swing', 0, 'pull', 'swing', 0], [31, 'flight', 0, 'idle', 'flight', 0], [37, 'aim', 0, 'idle', 'aim', 0], [43, 'swing', 0, 'pull', 'swing', 0], [45, 'flight', 0, 'idle', 'flight', 0], [50, 'result', 0, 'idle', 'result', 0]];
const HEAVY = { fly: 1, swing: 1, flight: 1 };

/* a visit: opt = { src, search, store (kept between visits), wall (Date.now at the start), glmax, home s, play s, dev(level, view, own, tPlay) -> chance a frame is late, hitch: [[tPlay s, ms]], hide: [[tPlay s, away s, slowBefore s, slowAfter s]], seed, courseEvery (holes) } */
function visit(o) {
  let clock = 0; const store = o.store, R = rng(o.seed || 1), ev = [], writes = [], lis = [];
  const doc = { hidden: false, addEventListener: (k, f) => { if (k === 'visibilitychange') lis.push(f); } };
  const sb = { MENU: { on: false, pr: 0 }, FLY: { on: false }, SW: { phase: 'idle' }, G: { view: 'swing', mode: '', preview: false }, HOLESYS: { work: 0 }, CID: 'augusta', HOLE_N: 1, GLMAX: o.glmax || 1.5, PR_FORCE: 0, PR_REMEMBER: true, HOME_PR: 1.5, ROT_CHEAP: false, RZ: { ok: true }, RECT: {}, grain: {}, cvTouched() {}, $: () => ({ hidden: true }),
    renderer: { setPixelRatio(p) { ev.push([clock, 'scale', p]); } }, document: doc, location: { search: o.search || '' }, console, Math, JSON, String, Infinity,
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); if (k === 'tp_pr') writes.push([clock, +v]); }, removeItem: k => { delete store[k]; } },
    performance: { now: () => clock }, Date: { now: () => o.wall + clock } };
  sb.PR_SAVED = +(store.tp_pr || 0) || 0; sb.glPR = sb.PR_SAVED ? Math.min(sb.GLMAX, Math.max(.75, sb.PR_SAVED)) : sb.GLMAX; const start = sb.glPR;
  vm.createContext(sb);
  vm.runInContext(cut(o.src) + '\n;this.__f = now => { applyPendingPR(true); scaler(now); }; this.__g = () => ({ pr: glPR, log: SC.log || [], prh: typeof PRH === "object" ? PRH : null, line: typeof prhLine === "function" ? prhLine() : "" });' +
    'this.__home = on => { if (on) { MENU.on = true; MENU.pr = glPR; SC.pending = Math.min(GLMAX, HOME_PR, HOME_PR_PLAY ? glPR : 1e9); } else { MENU.on = false; SC.pending = MENU.pr || GLMAX; SC.hist.length = 0; } }; this.__set = (c, h) => { CID = c; HOLE_N = h; };', sb);
  const B = 1000 / 90, late = () => B * 2, hides = (o.hide || []).map(h => h.slice()), hitch = (o.hitch || []).map(h => h.slice());
  const frame = ft => { clock += ft; sb.__f(clock); };
  sb.__home(true); for (let t = 0; t < (o.home || 0) * 1000;) { const ft = R() < o.dev(sb.__g().pr, 'home', 0, -1) ? late() : B; t += ft; frame(ft); }
  let tp = 0, levelMs = {}, lateN = 0, frames = 0, slowUntil = -1;
  if (o.play) { sb.__home(false); const courses = ['augusta', 'countydown', 'riviera', 'pinevalley'];
    while (tp < o.play * 1000) { const hN = Math.floor(tp / 60000), th = (tp % 60000) / 1000; let seg = HOLE[0]; for (const s of HOLE) if (th >= s[0]) seg = s;
      sb.__set(courses[Math.floor(hN / (o.courseEvery || 1e9)) % courses.length], 1 + hN % (o.courseEvery || 18)); sb.FLY.on = !!seg[2]; sb.SW.phase = seg[3]; sb.G.view = seg[4]; sb.HOLESYS.work = seg[5] ? 3 : 0;
      const pr = sb.__g().pr; let ft = R() < o.dev(pr, seg[1], seg[5], tp / 1000) ? late() : B;
      if (hitch.length && tp / 1000 >= hitch[0][0]) ft = hitch.shift()[1];
      if (hides.length && tp / 1000 >= hides[0][0] - hides[0][2]) { if (R() < .7) ft = late() * 1.5; } /* the switch-away animation: frames go late before the page is told it is hidden */
      if (tp < slowUntil && R() < .6) ft = late() * 1.5; /* just back: the chip catching up */
      tp += ft; frames++; if (ft > B * 1.3) lateN++; levelMs[pr] = (levelMs[pr] || 0) + ft; frame(ft);
      if (hides.length && tp / 1000 >= hides[0][0]) { const h = hides.shift(); doc.hidden = true; lis.forEach(f => f()); ev.push([clock, 'hidden']); if (!isFinite(h[1])) break; /* never back: the visit ends hidden */ clock += h[1] * 1000; doc.hidden = false; lis.forEach(f => f()); ev.push([clock, 'back']); slowUntil = tp + h[3] * 1000; } } }
  const g = sb.__g(); return { start, end: g.pr, saved: +(store.tp_pr || 0) || 0, ev, writes, log: g.log.map(l => l.slice()), prh: g.prh, line: g.line, levelMs, lateN, frames, ms: clock };
}
const fmtEv = r => r.ev.filter(e => e[1] === 'scale').map((e, i, a) => Math.round(e[0] / 1000) + 's ' + e[2]).join(' · ') || '(no change)';
const ups = r => { let p = r.start, up = 0, dn = 0; for (const e of r.ev) if (e[1] === 'scale') { if (e[2] > p) up++; else dn++; p = e[2]; } return [up, dn]; };
const fails = r => r.log.filter(l => /step up failed/.test(l[3])).length;
const same = (a, b) => JSON.stringify(a.ev) === JSON.stringify(b.ev);
const out = [];
function row(name, r) { const [u, d] = ups(r); out.push(`  ${name.padEnd(9)} start ${r.start} · end ${r.end} · step-ups ${u} · failed ${fails(r)} · steps down ${d} · late frames ${r.lateN} of ${r.frames} · saved for next visit ${r.saved || '(nothing)'}${r.writes.length ? ' (written ' + r.writes.map(w => Math.round(w[0] / 1000) + 's ' + w[1]).join(', ') + ')' : ''}`); out.push(`            changes: ${fmtEv(r)}`); }
function three(title, mk, show) { out.push('', title); const A = visit(mk(OLDSRC, '')), B = visit(mk(NEWSRC, '?noprhold')), C = visit(mk(NEWSRC, ''));
  row('v2.75', A); if (show !== 'short') row('?noprhold', B); row('PR_HOLD', C); out.push(`  -> ?noprhold = v2.75: ${same(A, B) && JSON.stringify(A.writes) === JSON.stringify(B.writes) ? 'SAME decisions and saves' : 'DIFFERENT'} · PR_HOLD = v2.75: ${same(A, C) ? 'SAME decisions' : 'different decisions'}`); if (C.line) out.push('  ' + C.line); return [A, B, C]; }

const W0 = 1766600000000;
const good = () => .01, bad = lim => (lv, view) => (lv >= lim && HEAVY[view] ? .45 : .015);
/* (a) a device that holds every step up */
let chk = { a: true, c: true };
for (const seed of [1, 2, 3]) { const [A, , C] = three(`(a) capable device, starts at 0.75, 10 min of play, seed ${seed}: holds every step up`, (src, search) => ({ src, search, store: { tp_pr: '0.75' }, wall: W0, home: 10, play: 600, dev: good, seed, courseEvery: 3 }), seed > 1 ? 'short' : ''); chk.a = chk.a && same(A, C); }
{ const [A, , C] = three('(a2) capable device on a 2x screen (phone), nothing saved yet, home 20 s then 5 min', (src, search) => ({ src, search, store: {}, wall: W0, glmax: 2, home: 20, play: 300, dev: good, seed: 5 })); chk.a = chk.a && same(A, C); }
/* (c) one-off hitches */
{ const [A, , C] = three('(c) capable device, one-off hitches (a 150 ms frame at 100 s, a 190 ms one at 200 s, ten 60 ms frames from 300 s)', (src, search) => ({ src, search, store: { tp_pr: '0.75' }, wall: W0, home: 10, play: 600, dev: good, seed: 1, hitch: [[100, 150], [200, 190]].concat(Array.from({ length: 10 }, (x, i) => [300 + i * .01, 60])) })); chk.c = same(A, C); }
/* (b) fails at a level every time */
for (const [lim, ce] of [[1.25, 1e9], [1.25, 2], [1, 2]]) three(`(b) device that cannot hold ${lim} (45% late there in fly-over / swing / flight), 30 min of play, ${ce > 100 ? 'one course' : 'a new course every ' + ce + ' holes'}`, (src, search) => ({ src, search, store: { tp_pr: '0.75' }, wall: W0, home: 10, play: 1800, dev: bad(lim), seed: 1, courseEvery: ce }), 'short');
/* (b2) the same device over six 4-minute visits, 2 min apart */
out.push('', '(b2) the same device (cannot hold 1.25) over six visits of 4 min of play, 2 min apart: step-ups / failed / late frames per visit');
for (const [nm, src, search] of [['v2.75', OLDSRC, ''], ['PR_HOLD', NEWSRC, '']]) { const store = { tp_pr: '0.75' }; let wall = W0, s = [], tu = 0, tf = 0, tl = 0; for (let v = 0; v < 6; v++) { const r = visit({ src, search, store, wall, home: 8, play: 240, dev: bad(1.25), seed: 10 + v }); wall += r.ms + 120000; const u = ups(r)[0], f = fails(r); tu += u; tf += f; tl += r.lateN; s.push(`${r.start}>${r.end} ${u}/${f}/${r.lateN}`); } out.push(`  ${nm.padEnd(9)} ${s.join(' · ')}   total ${tu} tried, ${tf} failed, ${tl} late frames`); }
/* (d) the faster tablet's pattern: capable, but a hole build's frames at each hole start are late; short visits */
const mali = (lv, view, own) => (own ? .5 : .01);
out.push('', '(d) capable device whose hole-start frames are late (our own build work; half of the first 6 s of each hole), saved 1.5: visits of home 8 s + play N s; start > end, saved level after each');
for (const N of [12, 25, 45, 200]) for (const [nm, src] of [['v2.75', OLDSRC], ['PR_HOLD', NEWSRC]]) { const store = { tp_pr: '1.5' }; let wall = W0, s = []; for (let v = 0; v < 5; v++) { const r = visit({ src, search: '', store, wall, home: 8, play: N, dev: mali, seed: 20 + v }); wall += r.ms + 60000; s.push(`${r.start}>${r.end} saved ${r.saved}`); } out.push(`  play ${String(N).padStart(3)} s ${nm.padEnd(8)} ${s.join(' · ')}`); }
/* (e) app switch: frames go late 0.6 s before the page is hidden, 4 s away, a rough second after */
three('(e) capable device at 1.5, 70 s into play the app is switched away (frames late for 0.6 s before the page hears of it), back 4 s later with a rough 1.2 s, then again at 150 s and not back for 30 s', (src, search) => ({ src, search, store: { tp_pr: '1.5' }, wall: W0, home: 8, play: 240, dev: good, seed: 3, hide: [[70, 4, .6, 1.2], [150, 30, .6, 1.2]] }), 'short');
three('(e3) the same with a slower switch-away (frames late for 1.5 s before the page is hidden): the step down lands before the hide', (src, search) => ({ src, search, store: { tp_pr: '1.5' }, wall: W0, home: 8, play: 240, dev: good, seed: 3, hide: [[70, 4, 1.5, 1.2]] }), 'short');
{ const mk = (src, search) => ({ src, search, store: { tp_pr: '1.5' }, wall: W0, home: 8, play: 100, dev: good, seed: 3, hide: [[70, Infinity, 1.5, 0]] }); const A = visit(mk(OLDSRC, '')), C = visit(mk(NEWSRC, '')); out.push('', `(e4) as e3, but the visit ends there (switched away at 70 s, never back): saved for the next visit: v2.75 ${A.saved} · PR_HOLD ${C.saved}`); }
/* (f) a device truly too slow above 1 (40% late in every view), saved 1.5, short visits */
out.push('', '(f) device too slow above 1 in every view (40% late), saved 1.5, visits of home 8 s + play 40 s or 90 s: start > end, saved');
for (const N of [40, 90]) for (const [nm, src] of [['v2.75', OLDSRC], ['PR_HOLD', NEWSRC]]) { const store = { tp_pr: '1.5' }; let wall = W0, s = [nm === 'v2.75' ? 'play ' + N + ' s:' : '          ']; for (let v = 0; v < 4; v++) { const r = visit({ src, search: '', store, wall, home: 8, play: N, dev: (lv, view) => (lv > 1 && view !== 'home' ? .4 : .01), seed: 30 + v }); wall += r.ms + 60000; s.push(`${r.start}>${r.end} saved ${r.saved} (${ups(r)[1]} down, ${r.lateN} late)`); } out.push(`  ${nm.padEnd(8)} ${s.join(' · ')}`); }
out.push('', `RESULT: (a) holds every step up: ${chk.a ? 'IDENTICAL decisions' : 'DIFFERENT'} · (c) one-off hitch: ${chk.c ? 'IDENTICAL decisions' : 'DIFFERENT'}`);
console.log(out.join('\n')); process.exit(chk.a && chk.c ? 0 : 1);
