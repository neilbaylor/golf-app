#!/usr/bin/env node
/* Caddie worker, step 1 (docs/CADDIE_WORKER.md): cuts the part of the game a caddie set-up needs out of src/ into one classic worker script.
   NODE_PATH=<acorn, eslint-scope, estraverse> node --stack-size=8000 tools/caddie_worker/gen.js [out.js] [--report]
   How: the page's inline scripts + src/js/gm-*.js + game.js are parsed as one program (the page's order); from ROOTS every top-level statement reached is
   copied whole, in the page's order (comments dropped, the rest checked token for token); a statement that needs the page or three.js is a cut point and
   must have an entry in STUBS. The generator stops when something new needs a decision: a cut point without a stub, a state variable (a top-level `let`
   the page writes elsewhere) in no list, a start-up piece that changes copied data and is in neither SIDE nor SIDE_NO.
   The course data is not in the script: runtime.js loads the course's own data file first (importScripts), its later strings come by the page's own ltrSync. */
const fs = require('fs'), path = require('path'), acorn = require('acorn'), es = require('eslint-scope'), estr = require('estraverse');
const ROOT = path.join(__dirname, '..', '..'), SRC = path.join(ROOT, 'src'), OUT = process.argv.slice(2).find(a => !a.startsWith('--')) || '/tmp/cw/caddie-core.js', REPORT = process.argv.includes('--report');
const ORD = ['gm-flags', 'gm-holes', 'gm-cdat', 'gm-course', 'gm-scenery', 'gm-caddie', 'gm-swing', 'gm-shot', 'gm-loop', 'gm-prof', 'gm-home', 'gm-mp', 'game'];
const ROOTS = ['setupShot', 'holeAUGD', 'planShot', 'applyModeTempo', 'updateWindArrow'];

/* needs `window` or fetch-like things that a worker has too (window = self there): copied as they are */
const KEEP = new Set(['fgCfg', 'ltrLight', 'ltrSync', 'ltrOf', 'ltrWhole', 'ltrHas', 'W', 'camPivot']);
/* cut points. Q: called in every set-up, does nothing the advice reads. $ and AV.say are not expected: logged (__CW.log) if reached. */
const Q = n => `function ${n}() {}`;
const STUBS = {
  /* data-only stand-ins, filled from the message */
  ball: `const ball = { position: new THREE.Vector3(), quaternion: __CW.quat(), scale: new THREE.Vector3(1, 1, 1), userData: { restY: undefined, k: 1 }, visible: true };`,
  peg: `const peg = { position: new THREE.Vector3(), visible: false };`,
  ballShadow: `const ballShadow = { position: new THREE.Vector3(), visible: true };`,
  WIND: `const WIND = { base: { mph: 0, ang: 0 } };`,
  camera: `const camera = { position: new THREE.Vector3() };`,
  camLook: `const camLook = new THREE.Vector3();`,
  G: `const G = {};`,
  AUGD: `let AUGD = null;`,
  /* drawing and HUD: expected, no effect on the advice */
  updateHUD: `function updateHUD() { if (!HUD_HOLD) updateWindArrow(); }`, /* (of the HUD only the wind arrow's angle, G._wa) */ ballAim: Q('ballAim'), ballInCup: Q('ballInCup'), measure: Q('measure'), fescueAtBall: Q('fescueAtBall'), hushPre: Q('hushPre'),
  /* the device's kept numbers: never used here, everything is worked out */
  hkGet: `function hkGet() { return null; }`, hkPut: Q('hkPut'),
  /* the lab course and the tutorial are not carried (runtime.js refuses them) */
  LAB_HOLES: `let LAB_HOLES = null;`, TUT_HOLES: `let TUT_HOLES = null;`, TUT_ON: `let TUT_ON = false;`,
  $: `const $ = s => __CW.el(s);`, /* (updateWindArrow's arrow; applyModeTempo's dial marks: logged) */
  AV: `const AV = { hushPre() { return false; }, say() { __CW.hit('AV.say'); } };`,
};
/* top-level `let`s of the copied part that page code outside it writes. HOLE: sent when the hole changes; SHOT: sent with every set-up; OWN: the worker's own (why) */
const HOLE = ['CID', 'HOLES', 'HOLE_N', 'HOLE', 'COURSE_LOGO', 'COURSE_NAME', 'FWL', 'FWR', 'FW_V0', 'FW_V1', 'FW', 'GREEN', 'FRINGE', 'BUNKERS', 'PINE', 'BUSHES', 'BUSH_GRID', 'TUFTED', 'TREES'];
const SHOT = ['PIN', 'TUT_ON', '_bic'];
const OWN = {
  AUGD: 'built here from the course data (it has functions)', planCache: 'started afresh', tableCache: 'started afresh, or rebuilt from the message (runtime.js seedTable)', PLAN_TREE: 'an output', REPLAY_FL: 'multiplayer replays only',
  RES_QUIET: 'shares a statement with PLAN_TREE', HUD_HOLD: 'a depth count, back to 0', WSNAP: 'set by setupShot', PL_LAZY: 'a depth count, back to 0', aimFrame: 'the camera', tracerDirty: 'the drawing', lastAimT: 'the drawing',
  BOOT_HOLD: 'false after boot', BOOT_JOB: 'false after boot', STEP_T0: 'build slices (clock only)', S4_BG: 'build slices', TUT_HOLES: 'stub', LAB_HOLES: 'stub', PF2X: 'set by setupShotG', _ctG: 'cache', _ctT: 'cache',
};
/* outputs besides G: what the page needs to show or strike the shot */
const OUTV = ['TEMPO', 'PERFECT', 'Q_LO', 'Q_HI', 'METER_RATE'];
/* start-up pieces (__SP.$x, side effects run by game.js) that change copied data */
const SIDE = ['$6c4312ad', '$a9bad502', '$b9ef24c3', '$eaee218b', '$f76b4893', '$ea26b368', '$6f73f47e', '$cfa4928e', '$b6aed088', '$8b9e6719', '$323cec52', '$cf40d983', '$a8956fbf', '$fe16458f', '$ff4ef81a', '$b8b321a9', '$44ca34ef', '$67de2179'];
const SIDE_NO = { $4edb1901: 'HOLE_N (sent)', $29c3139c: 'HOLE (sent)', $3e351162: 'G.who (sent)', $110d694a: 'G.lefty (sent)', $11faa745: 'G.knob (sent)', $5891704a: 'PIN (sent)', $110d694a_2: 'G.lefty (sent)', $0c1322cd: 'G.who (sent)' };

/* ---- parse ---- */
let src = 'const __INLINE = 0;\n'; { const html = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8'), re = /<script>([\s\S]*?)<\/script>/g; let m; while ((m = re.exec(html))) src += m[1].replace(/%%hk-sig%%/g, 'null').replace(/%%later-len%%/g, '{}') + '\n;\n'; }
for (const f of ORD) src += fs.readFileSync(path.join(SRC, 'js', f + '.js'), 'utf8') + '\n;\n';
const comments = [], ast = acorn.parse(src, { ecmaVersion: 2022, sourceType: 'script', ranges: true, onComment: (b, t, s, e) => comments.push([s, e]) });
const G0 = es.analyze(ast, { ecmaVersion: 2022, sourceType: 'script' }).globalScope;
const stm = ast.body.map((st, i) => ({ i, st, range: st.range, fn: /^(Function|Class)Declaration$/.test(st.type), let: st.type === 'VariableDeclaration' && st.kind !== 'const', names: /^(Function|Class)Declaration$/.test(st.type) ? [st.id.name] : st.type === 'VariableDeclaration' ? st.declarations.map(d => { if (d.id.type !== 'Identifier') throw new Error('top-level pattern'); return d.id.name; }) : [], refs: new Set(), free: new Set(), mut: new Set() }));
const byName = new Map(), bySP = new Map(); const die = m => { console.error('gen.js: ' + m); process.exitCode = 1; bad++; }; let bad = 0;
for (const s of stm) { for (const n of s.names) byName.set(n, s); const e = s.st.type === 'ExpressionStatement' && s.st.expression; if (e && e.type === 'AssignmentExpression' && e.left.type === 'MemberExpression' && e.left.object.name === '__SP') { s.sp = e.left.property.name; bySP.set(s.sp, s); } if (e && e.type === 'CallExpression' && e.callee.type === 'MemberExpression' && e.callee.object.name === '__SP') s.call = e.callee.property.name; }
const at = p => { let a = 0, b = stm.length - 1; while (a <= b) { const m = (a + b) >> 1, u = stm[m]; if (p < u.range[0]) b = m - 1; else if (p >= u.range[1]) a = m + 1; else return u; } return null; };
const writers = new Map(), globalId = new Map(); /* writers: name -> statements that assign it; globalId: identifier position -> its top-level name */
(function walk(sc) { for (const r of sc.references) { const p = r.identifier.range[0], u = at(p), n = r.identifier.name; if (!u || (r.resolved && r.resolved.scope !== G0)) continue; const t = byName.get(n); if (!t) { u.free.add(n); continue; } globalId.set(p, n); if (t !== u) u.refs.add(t); if (r.isWrite() && !r.init) (writers.get(n) || writers.set(n, new Set()).get(n)).add(u); } sc.childScopes.forEach(walk); })(G0);
const rootOf = n => { while (n && n.type === 'MemberExpression') n = n.object; return n && n.type === 'Identifier' ? globalId.get(n.range[0]) : null; }, MUTM = /^(push|splice|set|add|delete|clear|fill|sort|unshift|pop|shift|reverse|copy|assign|defineProperty)$/;
for (const u of stm) estr.traverse(u.st, { fallback: 'iteration', enter(n) {
  if (n.type === 'MemberExpression' && !n.computed && n.object.type === 'Identifier' && n.object.name === '__SP') { const t = bySP.get(n.property.name); if (t && t !== u) u.refs.add(t); }
  const w = n.type === 'AssignmentExpression' ? n.left : n.type === 'UpdateExpression' ? n.argument : n.type === 'UnaryExpression' && n.operator === 'delete' ? n.argument : null; if (w && w.type === 'MemberExpression') { const r = rootOf(w); if (r && r !== '__SP') u.mut.add(r); }
  if (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && !n.callee.computed && MUTM.test(n.callee.property.name)) { const o = n.callee.object, r = o.type === 'Identifier' && (o.name === 'Object') ? rootOf(n.arguments[0]) : rootOf(o); if (r) u.mut.add(r); } } });

/* ---- closure ---- */
const PAGE = /^(THREE|document|window|Image|localStorage|sessionStorage|navigator|caches|indexedDB|getComputedStyle|innerWidth|innerHeight|devicePixelRatio|requestAnimationFrame|cancelAnimationFrame|ResizeObserver|MutationObserver|IntersectionObserver|Worker|Audio|AudioContext|fetch|location|history|matchMedia|OffscreenCanvas|createImageBitmap|Path2D|FontFace|XMLHttpRequest|ImageData|WebGL2RenderingContext|HTMLCanvasElement|HTMLImageElement|DOMMatrixReadOnly|Highlight|CSS|Range|XMLSerializer|OfflineAudioContext|AbortController|Blob|URL|Response|requestIdleCallback|MessageChannel|addEventListener|postMessage|onmessage|self|setInterval|clearInterval)$/;
const nm = u => u.sp ? '__SP.' + u.sp : u.names.join('/') || '#' + u.i, page = u => [...u.free].filter(f => PAGE.test(f)), cut = new Set();
for (const n in STUBS) { const u = byName.get(n); if (!u) die('STUBS.' + n + ': no such top-level name any more'); else cut.add(u); }
for (const u of stm) if (page(u).length && !u.names.some(n => KEEP.has(n))) cut.add(u);
for (let ch = true; ch;) { ch = false; for (const u of stm) if (!cut.has(u) && u.st.type === 'VariableDeclaration') for (const t of u.refs) if (t.sp && cut.has(t)) { cut.add(u); ch = true; break; } }
const pure = new Set(), cuts = new Map(), stk = ROOTS.map(n => byName.get(n) || die('no root ' + n));
const reach = () => { while (stk.length) { const u = stk.pop(); if (pure.has(u)) continue; pure.add(u); for (const t of u.refs) { if (cut.has(t)) (cuts.get(t) || cuts.set(t, new Set()).get(t)).add(nm(u)); else if (!pure.has(t)) stk.push(t); } } }; reach();
const side = SIDE.map(n => { const s = bySP.get(n), c = stm.find(x => x.call === n); if (!s || !c) die('SIDE ' + n + ': gone'); return [s, c]; }); for (const [s, c] of side) { stk.push(s); pure.add(c); } reach();
/* a stub for one name of a many-name statement must cover them all */
const stubText = new Map(); for (const [u, by] of cuts) { const T = u.names.map(n => STUBS[n]); if (u.sp || !u.names.length || T.some(t => !t)) die(`cut point ${nm(u)} [${page(u).join(' ')}] has no stub; used by ${[...by].slice(0, 6).join(', ')}`); else stubText.set(u, T.join('\n')); }
for (const n in STUBS) { const u = byName.get(n); if (u && !cuts.has(u)) console.log('note: STUBS.' + n + ' is not used'); }

/* ---- state the page writes and the copied part reads ---- */
const names = new Set(); for (const u of pure) for (const n of u.names) names.add(n); const inSet = new Set([...HOLE, ...SHOT, ...Object.keys(OWN)]);
for (const u of pure) if (u.let) for (const n of u.names) { const o = [...(writers.get(n) || [])].filter(w => !pure.has(w)); if (o.length && !inSet.has(n)) die(`state variable ${n} is in no list; written by ${o.map(nm).slice(0, 5).join(', ')}`); }
const need = l => l.filter(n => names.has(n)), holeV = need(HOLE), shotV = need(SHOT), outV = need(OUTV);
for (const s of stm) if (s.sp && s.sp[0] === '$' && !pure.has(s) && !(s.sp in SIDE_NO)) { const m = [...s.mut, ...[...writers].filter(([, w]) => w.has(s)).map(([n]) => n)].filter(n => names.has(n) && !['VOICE', 'lieIcons'].includes(n)); /* written straight away, not in a listener */
  if (m.length && !/addEventListener|window\.__/.test(src.slice(...s.range))) die(`start-up piece ${s.sp} changes copied data (${m.join(', ')}): put it in SIDE or SIDE_NO`); }
const outer = new Map(); for (const u of stm) if (!pure.has(u) && !(u.sp && u.sp in SIDE_NO)) for (const n of u.mut) if (names.has(n) && !inSet.has(n)) (outer.get(n) || outer.set(n, new Set()).get(n)).add(nm(u));

/* ---- write ---- */
comments.sort((a, b) => a[0] - b[0]); const strip = ([a, z]) => { let o = '', p = a, lo = 0, hi = comments.length; while (lo < hi) { const m = (lo + hi) >> 1; if (comments[m][0] < a) lo = m + 1; else hi = m; } for (let i = lo; i < comments.length && comments[i][0] < z; i++) { const [s, e] = comments[i]; o += src.slice(p, s) + (src.slice(s, e).includes('\n') ? '\n' : ' '); p = e; } return (o + src.slice(p, z)).replace(/[ \t]+$/gm, ''); };
const toks = t => { const o = []; for (const k of acorn.tokenizer(t, { ecmaVersion: 2022 })) o.push(k.type.label + ':' + (k.value && k.value.pattern !== undefined ? k.value.pattern + '/' + k.value.flags : k.value)); return o.join('\u0001'); };
const emit = [...pure, ...cuts.keys()].filter((u, i, a) => a.indexOf(u) === i).sort((a, b) => a.i - b.i), parts = []; let bytes = 0;
for (const u of emit) { if (stubText.has(u)) { parts.push('/* cut */ ' + stubText.get(u)); continue; } if (!pure.has(u)) continue; const t = strip(u.range); parts.push(t); bytes += t.length; }
{ const body = [...pure].sort((a, b) => a.i - b.i); const a = body.map(u => src.slice(...u.range)).join('\n;\n'), b = body.map(u => strip(u.range)).join('\n;\n'); try { if (toks(a) !== toks(b)) die('dropping the comments changed the code'); } catch (e) { const p = n => JSON.stringify(acorn.parse(n, { ecmaVersion: 2022 }), (k, v) => k === 'start' || k === 'end' ? undefined : typeof v === 'bigint' ? String(v) : v); if (p(a) !== p(b)) die('dropping the comments changed the code'); } }
const rt = fs.readFileSync(path.join(__dirname, 'runtime.js'), 'utf8').split('/*%%CORE%%*/'); if (rt.length !== 2) die('runtime.js: no core mark');
const set = l => `o => { ${l.map(n => `if ('${n}' in o) ${n} = o.${n};`).join(' ')} }`, asm = rt[0] + parts.join('\n') + '\n' + rt[1].replace('/*%%SETHOLE%%*/', set(holeV)).replace('/*%%SETSHOT%%*/', set(shotV)).replace('/*%%OUTV%%*/', `() => ({ ${outV.join(', ')} })`).replace('/*%%AUDIT%%*/', `{ ${emit.filter(u => !u.fn && u.names.length && !cuts.has(u)).flatMap(u => u.names).concat('AUGD').map(n => `${n}: () => ${n}`).join(', ')} }`);
try { acorn.parse(asm, { ecmaVersion: 2022, sourceType: 'script' }); } catch (e) { die('the script does not parse: ' + e.message); }
const JS = new Set('Math Object Array Number String Boolean JSON Date Map Set WeakMap WeakSet Symbol Promise Error TypeError RangeError Infinity NaN undefined isFinite isNaN parseFloat parseInt Float32Array Float64Array Uint8Array Uint16Array Uint32Array Int8Array Int16Array Int32Array Uint8ClampedArray ArrayBuffer DataView BigInt Reflect Proxy RegExp encodeURIComponent decodeURIComponent globalThis arguments eval Intl console performance setTimeout clearTimeout queueMicrotask TextEncoder atob btoa crypto Function'.split(' ')), free = new Set(); for (const u of pure) for (const f of u.free) if (!JS.has(f)) free.add(f);
if (bad) { console.error(bad + ' problem(s): nothing written'); process.exit(1); }
fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, asm);
fs.writeFileSync(OUT.replace(/\.js$/, '') + '.json', JSON.stringify({ hole: holeV, shot: shotV, out: outV, audit: emit.filter(u => !u.fn && u.names.length && !cuts.has(u)).flatMap(u => u.names).concat('AUGD') }));
console.log(`${OUT}: ${Math.round(asm.length / 1024)} KB, ${pure.size} statements copied (${Math.round(bytes / 1024)} KB), ${cuts.size} cut points`);
if (REPORT) { console.log('cut points:'); for (const [u, by] of cuts) console.log('  ' + nm(u) + ' <- ' + [...by].slice(0, 5).join(', ')); console.log('names the course data must bring:', [...free].sort().join(' ')); console.log('copied objects that page code outside changes (checked by same.js audit):'); for (const [n, w] of outer) console.log('  ' + n + ' <- ' + [...w].slice(0, 6).join(', ')); }
