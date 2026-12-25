/* BUBBLE_FIT check: every line the golfer can say in the round's HUD bubble (#say), laid out by the built game (repo root) in headless Chrome at each
   screen width, off the green and on it. Fails (exit 1) when a line that can be said today is over two lines at any width in WIDTHS (360 px first).
   Usage: python3 tools/build.py && node tools/bubble_check.js [--out table.md] [--json all.json] [--all]
     --out   the table of every line that was over two lines before the fit (as v2.81 lays it out), per width, and how it comes out now
     --json  every line with its lines before / after at every width
     --all   list the lines that can't be said with today's switches too (they never fail the check)
   QS=nobubblecopy: the same with the shorter wordings off (what the layout alone leaves over two lines). PORT=n (default 9796). The fonts: FONT_CSS=<a css file with the @font-face rules>, else tests/fonts.css, else a copy installed on the machine; the
   check stops if the bubble's own font (Patrick Hand) isn't the one drawn: widths in a stand-in font mean nothing.
   WHAT IT COVERS (all made by code, from the game's own tables on the page): every golfer's lines (VOICE: each key, each golfer, {club} {D} {Y} {name}
   filled with every club / golfer and sample yardages); the red-stakes lines; the putt's read (SAY2: every break x left/right x every hill, joined as
   puttLine joins them, grown-ups and kids) and SAY2's shot warnings and club remarks; hazard lines (HAZ_K, RAV_LINES); the tutorial's lines (read out of
   the tutorial's code: short and long forms, its putt read); the lines written in place at an AV.say( call ('Penalty drop...', 'Still you, <name>!'
   with 10-letter names) and the playoff's target line. Every AV.say( call in src/js is looked at: one this file doesn't know stops the check, so a new
   kind of line has to be added here (KNOWN below) before it ships.
   A line said as the putt's read (opts.pre on the green) must fit the narrow bubble; any other line may take the bubble's normal width there.
   Two passes per width: the highlight typing (Chrome) and the two-span typing (every iPhone browser: BUBT off), where a line must also have room for a
   ligature the typing splits (LIGS below when this browser keeps ligatures across spans; checked against WebKitGTK 2.52 on 25 Dec). */
const fs = require('fs'), path = require('path'), http = require('http'), { spawn } = require('child_process');
const ROOT = path.dirname(__dirname), find = L => L.find(p => p && fs.existsSync(p)), { chromium } = require(find([path.join(ROOT, 'node_modules/playwright'), '/opt/npm-tools/node_modules/playwright']) || 'playwright');
const THREE = find([process.env.THREE_JS, path.join(ROOT, 'node_modules/three/build/three.min.js'), '/home/claude/astc/app2/icons/three.min.js', '/home/claude/golf/node_modules/three/build/three.min.js', '/tmp/claude-0/-home-claude/f3913e02-f249-51e1-9b46-1ecd5cb64ada/scratchpad/tt/node_modules/three/build/three.min.js']);
const FONT_CSS = find([process.env.FONT_CSS, path.join(ROOT, 'tests/fonts.css')]); /* (the repo's own copy of the three fonts, as the tests use) */
const PORT = +process.env.PORT || 9796, sleep = ms => new Promise(r => setTimeout(r, ms)), arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; }, ALL = process.argv.includes('--all');
const WIDTHS = [[360, 740], [375, 667], [393, 852], [402, 874], [430, 932], [800, 1106]]; /* the narrowest phones, iPhones, a big phone, the tablet */

/* ---- 1. the AV.say( calls in the source: each first argument must be a kind this file covers ---- */
const KNOWN = [/^line\(/, /^holedLine\(\)$/, /^preShotLine\(\)$/, /^poTarget\(\)$/, /^t$/, /^TXT$/, /^''$/, /^rl\[/, /^HAZ_WORDS && hazKind\(/, /^P\.text$/];
function firstArg(s, i) { let d = 0, q = null, j = i; for (; j < s.length; j++) { const c = s[j]; if (q) { if (c === '\\') j++; else if (c === q) q = null; continue; } if (c === '\'' || c === '"' || c === '`') { q = c; continue; } if (c === '(' || c === '[' || c === '{') d++; else if (c === ')' || c === ']' || c === '}') { if (!d) break; d--; } else if (c === ',' && !d) break; } return s.slice(i, j).trim(); }
function scan() { const lits = [], unknown = [], tut = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/js/tut.js'), 'utf8').match(/window\.__TUT_SRC = (".*?");?\r?\n/s)[1]);
  const files = fs.readdirSync(path.join(ROOT, 'src/js')).filter(f => /^(gm-.*|game|season)\.js$/.test(f)).map(f => [f, fs.readFileSync(path.join(ROOT, 'src/js', f), 'utf8')]).concat([['tut.js (its code)', tut]]);
  for (const [f, s] of files) { const re = /(?<![A-Za-z0-9_$.])AV\.say\(/g; let m; while ((m = re.exec(s))) { const a = firstArg(s, m.index + m[0].length);
      if (/^'(?:[^'\\]|\\.)*'$/.test(a) || /^"(?:[^"\\]|\\.)*"$/.test(a)) { if (a.length > 2) lits.push({ t: Function('return ' + a)(), src: f + ': written at the call' }); continue; }
      if (/^`[^`]*`$/.test(a)) { const t = a.slice(1, -1); if (/^[^$]*\$\{first\(\)\}[^$]*$/.test(t)) { for (const n of ['MAXIMILIAN', 'WWWWWWWWWW', 'Neil']) lits.push({ t: t.replace('${first()}', n), src: f + ': written at the call (a 10-letter name)' }); continue; } }
      if (!KNOWN.some(k => k.test(a))) unknown.push(f + ': AV.say(' + a.slice(0, 80) + ' ...'); } }
  return { lits, unknown, tut }; }

/* ---- 2. the tutorial's lines, out of its code ---- */
function tutLines(src, short, tutRead, lies) { const out = [], warn = [], LIT = '(\'(?:[^\'\\\\]|\\\\.)*\'|"(?:[^"\\\\]|\\\\.)*"|`[^`]*`)', val = l => l[0] === '`' ? l.slice(1, -1) : Function('return ' + l)(), cap = x => x[0].toUpperCase() + x.slice(1);
  const fill = t => /\$\{/.test(t) ? lies.map(n => t.replace(/\$\{nm\[0\]\.toUpperCase\(\) \+ nm\.slice\(1\)\}/g, cap(n)).replace(/\$\{nm\}/g, n)) : [t], add = (t, live, why) => { for (const x of fill(t)) { if (/\$\{/.test(x)) warn.push('tutorial line not filled in: ' + x); else out.push({ t: x, src: 'tutorial' + (why ? ' (' + why + ')' : ''), live }); } };
  const tern = new RegExp('^TRF\\.short \\? ' + LIT + ' : ' + LIT + '$'), any = new RegExp(LIT, 'g'), pm = src.match(new RegExp('const PITCH_SAY = TRF\\.short \\? ' + LIT + ' : ' + LIT + ';'));
  if (pm) { add(val(pm[1]), short, 'short form'); add(val(pm[2]), !short, 'long form'); } else warn.push('tutorial: PITCH_SAY not found');
  const guarded = new Set(); { const g = /if \(TRF\.short\) return show\('(\w+)'/g; let m; while ((m = g.exec(src))) guarded.add(m[1]); }
  const re = /\bsay: /g; let m; while ((m = re.exec(src))) { const e = firstArg(src, m.index + m[0].length), before = src.slice(Math.max(0, m.index - 60), m.index), sm = before.match(/(if \(TRF\.short\) return )?show\('(\w+)', \{ $/), id = sm ? sm[2] : '?', t = e.match(tern);
    if (e === 'PITCH_SAY') continue; if (t) { add(val(t[1]), short, 'short form'); add(val(t[2]), !short, 'long form'); continue; }
    if (/^TUT_READ \? read\(\) : /.test(e)) { const l = e.match(any); if (l) add(val(l[0]), !tutRead, 'the fixed putt line'); continue; }
    const L = e.match(any); if (!L) { warn.push('tutorial say not read: ' + e.slice(0, 80)); continue; } const live = sm && sm[1] ? short : guarded.has(id) ? !short : true; for (const l of L) add(val(l), live, live === short && guarded.has(id) ? 'short form' : guarded.has(id) ? 'long form' : ''); }
  { const b = new RegExp('\\bbub\\(' + LIT + '\\)', 'g'); let x; while ((x = b.exec(src))) add(val(x[1]), true, ''); }
  const rm = src.match(/if \(TRF\.short\) return \(([^;]*?)\) \+ \(([^;]*?)\); \/\* TUT_REFRESH\.short \*\//); /* the putt read: (which way) + (the hill, or nothing) */
  if (rm) { const A = rm[1].match(any).map(val), B = rm[2].match(any).map(val); if (!B.includes('')) B.push(''); for (const a of A) for (const b of B) out.push({ t: a + b, src: 'tutorial putt read (short form)', live: short && tutRead, putt: true }); if (!short) warn.push('tutorial: the long putt read is not listed by this check (TUT_REFRESH.short is off)'); } else warn.push('tutorial: its putt read was not found');
  return { out, warn }; }

/* ---- 3. on the page: the game's own tables ---- */
const ENUM = `(extra) => { const out = [], seen = new Map();
  const add = (t, src, live, ctx, read) => { if (!t) return; const k = t + '|' + ctx + (read ? 'r' : ''), o = seen.get(k); if (o) { if (live && !o.live) { o.live = true; o.src = src; } return; } const e = { t, src, live: !!live, ctx, read: !!read }; seen.set(k, e); out.push(e); };
  const both = (t, src, live) => { add(t, src, live, 'f'); add(t, src, live, 'p'); };
  const cap = t => t.replace(/(^|[.!?] )([a-z])/g, (m, p, c) => p + c.toUpperCase());
  const clubs = [...new Set(CLUBS.map(c => c.name))], names = Object.keys(CHARS).map(k => CHARS[k].name), yds = ['5', '95', '100', '240', '590'];
  const fill = (s, putt) => { let L = [s]; const rep = (re, vals) => { const N = []; for (const x of L) { if (re.test(x)) for (const v of vals) N.push(x.replace(re, v)); else N.push(x); } L = N; };
    rep(/\\{club\\}/g, putt ? ['Putter'] : clubs); rep(/\\{D\\}/g, yds); rep(/\\{Y\\}/g, yds); rep(/\\{name\\}/g, names); return L; };
  /* the golfers' own lines: line(key) = the golfer's set, else Neil's. HOME: the home screen's bubble, not this one. OFF_GREEN: never said with the putter out */
  const HOME = { home: 1, picked: 1 }, OFF_GREEN = { greet: 1, preLayup: 1, preLayupG: 1, shortWarn: 1, autoPunch: 1, preFescue: 1, pre: 1, preSand: 1, preDeep: 1, preRough: 1, clubBold: 1, clubShort: 1, clubRight: 1 };
  const DORMANT = LINES2 ? { pre: 1, preSand: 1, preDeep: 1, preRough: 1, preGreen: 1, preFescue: 1, clubRight: 1, clubBold: 1, clubShort: 1 } : {};
  const keys = new Set(); for (const w in VOICE) for (const k in VOICE[w]) keys.add(k);
  for (const k of keys) { if (HOME[k]) continue; for (const w in VOICE) { const own = Array.isArray(VOICE[w][k]), set = own ? VOICE[w][k] : VOICE.neil[k]; if (!Array.isArray(set)) continue; if (k === 'ob' && red2()) continue; const src = 'VOICE.' + (own ? w : 'neil') + '.' + k, live = !DORMANT[k];
      for (const s of set) { for (const t of fill(s, false)) add(t, src, live, 'f'); if (!OFF_GREEN[k]) for (const t of fill(s, true)) add(t, src, live, 'p'); } } }
  if (red2()) for (const t of ['In the hazard. Take a drop.', 'That\\'s gone. Red stakes.', 'Red stakes. Deep breath.']) both(t, 'line(ob): red stakes', true);
  /* SAY2 (LINES2): the putt's read, joined as puttLine joins it; the shot warnings; the club remarks */
  const S2 = (k, kid) => { const a = SAY2[k][kid ? 1 : 0], R = []; for (const s of a) for (const L of /\\{L\\}/.test(s) ? ['left', 'right'] : ['']) for (const t of fill(s.replace(/\\{L\\}/g, L), false)) R.push(cap(t)); return R; };
  const READ = ['two', 'b', 'm', 's', 'flat', 'up', 'down', 'up1', 'down1'], SHOT = ['deep', 'fescue', 'wShort', 'wLong', 'into', 'down2', 'climb', 'drop', 'clubBold', 'clubShort'];
  for (const kid of [0, 1]) { const who = kid ? 'kids' : 'grown-ups', brk = []; for (const k of ['two', 'b', 'm', 's']) for (const t of S2(k, kid)) brk.push([k, t]);
    for (const [k, t] of brk) add(t, 'putt read: ' + k + ' (' + who + ')', LINES2, 'p', true); for (const t of S2('flat', kid)) add(t, 'putt read: flat (' + who + ')', LINES2, 'p', true);
    for (const h of ['up1', 'down1']) for (const u of S2(h, kid)) { add(u, 'putt read: ' + h + ' (' + who + ')', LINES2, 'p', true); for (const [k, t] of brk) add(t + ' ' + u, 'putt read: ' + k + ' + ' + h + ' (' + who + ')', LINES2, 'p', true); }
    for (const h of ['up', 'down']) for (const u of S2(h, kid)) { add(u, 'putt read: ' + h + ' (' + who + ')', LINES2, 'p', true); for (const [k, t] of brk) add(u + ' ' + t, 'putt read: ' + h + ' + ' + k + ' (' + who + ')', LINES2, 'p', true); }
    for (const k of SHOT) if (SAY2[k]) for (const t of S2(k, kid)) add(t, 'SAY2.' + k + ' (' + who + ')', LINES2, 'f');
    for (const k in SAY2) if (!READ.includes(k) && !SHOT.includes(k)) for (const t of S2(k, kid)) { both(t, 'SAY2.' + k + ' (a new key: ' + who + ')', LINES2); add(t, 'SAY2.' + k + ' (a new key, as a read: ' + who + ')', LINES2, 'p', true); } }
  try { for (const k in HAZ_K.lines) for (const t of HAZ_K.lines[k]) both(t, 'HAZ_K.lines.' + k, true); } catch (e) {}
  try { for (const k in RAV_LINES) for (const t of RAV_LINES[k]) both(t, 'RAV_LINES.' + k, true); } catch (e) {}
  try { for (let d = -2; d <= 3; d++) add(PO_W[d][0] + ' keeps you alive. ' + PO_W[d - 1][0] + ' wins it.', 'the playoff\\'s target (season.js poTarget)', true, 'f'); } catch (e) { extra.push({ t: 'Albatross keeps you alive. Albatross wins it.', src: 'the playoff\\'s target (PO_W not on this page: its longest words)', live: true, off: true }); }
  for (const x of extra) { if (!x.putt && !x.onlyPutt) add(x.t, x.src, x.live, 'f'); if (!x.off) add(x.t, x.src, x.live, 'p'); }
  return out; }`;

/* ---- 4. on the page: lines before (the bubble as v2.81 lays it out: its own width rules, 18 px) and after (BUBFIT.work, not from memory) ---- */
const LIGS = [['ff', 3.5], ['fi', 3.3], ['fl', 2.1], ['ll', 1.9]]; /* Patrick Hand's ligatures: px narrower than their letters at 18 px (from the font's own widths). Used for the two-span pass when this browser keeps ligatures across the two spans (WebKit doesn't) */
const MEASURE = `(L, two, LIGS) => { const el = document.getElementById('say'), was = app.classList.contains('putting'), res = [], cs0 = getComputedStyle(el), room = {}; BUBFIT.c.clear(); BUBFIT.rm.clear(); BUBFIT.L = null; BUBFIT.Le = -1; BUBFIT.Lx = null;
  if (two) { BUBT.h = false; const T = el.cloneNode(false); T.hidden = false; T.style.cssText = 'visibility:hidden;animation:none;scale:none'; el.parentNode.insertBefore(T, el.nextSibling); const own = BUBFIT.lig(T, document.createRange(), 18); T.remove(); if (!own.length) BUBFIT.Lx = LIGS; room.lig = (own.length ? own : LIGS).map(g => g[0] + ' ' + g[1].toFixed(1)).join(', ') + (own.length ? ' (measured here)' : ' (from the font)'); } else BUBT.h = null;
  for (const ctx of ['f', 'p']) { app.classList.toggle('putting', ctx === 'p'); const P = ctx === 'p';
    const M = el.cloneNode(false); M.hidden = false; M.removeAttribute('aria-live'); M.classList.remove('short', 'bwide', 'bstill'); M.style.cssText = 'visibility:hidden;animation:none;scale:none'; el.parentNode.insertBefore(M, el.nextSibling); const R = document.createRange();
    M.textContent = 'W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W'; const c = getComputedStyle(M); room[ctx] = Math.round((M.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight)) * 10) / 10;
    L.forEach((x, i) => { if (x.ctx !== ctx) return; BUBFIT.two = false; BUBFIT.ck = 'before|' + ctx + '|'; /* (its own key for the box's room: lay() keeps that per place, and work() names the place itself) */ const b = BUBFIT.lay(M, R, x.t, 0, false), bw = M.offsetWidth; M.style.width = ''; const nw = M.offsetWidth; el.parentNode.removeChild(M); const a = BUBFIT.work(el, x.t, P, P && x.read, false); el.parentNode.insertBefore(M, el.nextSibling);
      res[i] = { b: b.n, a: a.n, fs: a.fs, wide: a.wide, alt: a.t !== x.t ? a.t : '', w0: nw, w1: b.w ? bw : nw, w: a.w }; }); M.remove(); }
  app.classList.toggle('putting', was); return { res, room, font: cs0.fontFamily.split(',')[0].replace(/"/g, ''), ok: (() => { const g = document.createElement('canvas').getContext('2d'), fam = cs0.fontFamily.split(',')[0], w = f => { g.font = '18px ' + f; return g.measureText('mmmmmmmmmmlliW').width; }; return w(fam + ', monospace') !== w('monospace') && w(fam + ', serif') !== w('serif'); })(), /* (the family draws as itself, from the page's @font-face or the machine's own copy) */ ui: +getComputedStyle(document.documentElement).getPropertyValue('--ui') || 1 }; }`;

(async () => {
  const S = scan(), tmp = fs.mkdtempSync('/tmp/bubchk-'); if (S.unknown.length) { console.log('AV.say( calls this check does not know (add the kind of line to KNOWN and to the lists):\n  ' + S.unknown.join('\n  ')); process.exit(1); }
  const srv = spawn(process.execPath, ['server.js'], { cwd: ROOT, env: { ...process.env, PORT: String(PORT), TP_FAST_BR: '1', RECORDS_DIR: tmp }, stdio: 'ignore' }), url = 'http://127.0.0.1:' + PORT; let b, code = 0;
  try { for (let i = 0; i < 100; i++) { if (await new Promise(r => http.get(url + '/healthz', x => { x.resume(); r(x.statusCode === 200); }).on('error', () => r(false)))) break; await sleep(200); }
    b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
    const c = await b.newContext({ viewport: { width: WIDTHS[0][0], height: WIDTHS[0][1] }, serviceWorkers: 'block', hasTouch: true, isMobile: true });
    await c.addInitScript(() => { try { localStorage.setItem('tp_tut_done', '1'); localStorage.setItem('sg_sound', 'false'); } catch (e) {} });
    if (THREE) await c.route('**/three.min.js', r => r.fulfill({ path: THREE, contentType: 'text/javascript' })); if (FONT_CSS) await c.route('**/fonts.googleapis.com/**', r => r.fulfill({ path: FONT_CSS, contentType: 'text/css' }));
    const pg = await c.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message)); await pg.goto(url + '/' + (process.env.QS ? '?' + process.env.QS : '') + '#hole-6', { waitUntil: 'commit' });
    for (let i = 0; i < 500; i++) { if (await pg.evaluate(() => typeof BOOT !== 'undefined' && !BOOT.on && typeof G !== 'undefined' && !!G.ball && typeof HOLESYS !== 'undefined' && !HOLESYS.busy && typeof AV !== 'undefined').catch(() => false)) break; await sleep(300); }
    const P0 = await pg.evaluate(() => ({ fit: typeof BUBBLE_FIT !== 'undefined' && !!BUBBLE_FIT, copy: typeof BUBBLE_COPY !== 'undefined' && !!BUBBLE_COPY, build: BUILD, short: !!(TUT_REFRESH && TUT_REFRESH.short), tutRead: !!TUT_READ, lies: Object.keys(LIES).map(k => String(LIES[k].name || k).toLowerCase()) }));
    if (!P0.fit) throw new Error('BUBBLE_FIT is off in this build: nothing to check');
    const T = tutLines(S.tut, P0.short, P0.tutRead, P0.lies), extra = S.lits.map(x => ({ ...x, live: true })).concat(T.out), L = await pg.evaluate('(' + ENUM + ')(' + JSON.stringify(extra) + ')'), W = {};
    const W2 = {}, LJ = JSON.stringify(L.map(x => ({ t: x.t, ctx: x.ctx, read: x.read })));
    for (const [w, h] of WIDTHS) { await pg.setViewportSize({ width: w, height: h }); await sleep(700); W[w] = await pg.evaluate('(' + MEASURE + ')(' + LJ + ', false, null)'); if (!W[w].ok) throw new Error('the bubble\'s font (' + W[w].font + ') did not load: give FONT_CSS=<a css file with its @font-face>');
      W2[w] = await pg.evaluate('(' + MEASURE + ')(' + LJ + ', true, ' + JSON.stringify(LIGS) + ')'); } /* W: the highlight typing (Chrome, Android); W2: the two-span typing (every iPhone browser), where a line also needs room for a ligature split by the typing */
    const ws = WIDTHS.map(x => x[0]), live = L.filter(x => x.live), row = i => ws.map(w => W[w].res[i]);
    console.log(`${P0.build}: ${L.length} lines (${live.length} can be said today; BUBBLE_COPY ${P0.copy ? 'on' : 'off'}) · font ${W[ws[0]].font} · room for words in px, off the green / on it: ${ws.map(w => w + ': ' + W[w].room.f + ' / ' + W[w].room.p).join(', ')}`);
    for (const x of T.warn) { console.log('WARNING ' + x); code = 1; } if (errs.length) { console.log('page errors: ' + JSON.stringify(errs.slice(0, 3))); code = 1; }
    const cnt = (f, only) => ws.map(w => L.reduce((n, x, i) => n + ((only ? x.live : true) && f(W[w].res[i], x) ? 1 : 0), 0));
    console.log('lines over two lines BEFORE (as v2.81), can be said today:  ' + cnt(r => r && r.b > 2, 1).map((n, i) => ws[i] + ': ' + n).join('  '));
    console.log('lines over two lines NOW,               can be said today:  ' + cnt(r => r && r.a > 2, 1).map((n, i) => ws[i] + ': ' + n).join('  '));
    console.log('  kept at two lines by: type a step smaller                  ' + cnt(r => r && r.b > 2 && r.a <= 2 && r.fs && !r.alt && !r.wide, 1).map((n, i) => ws[i] + ': ' + n).join('  '));
    console.log('                        a shorter wording of the read        ' + cnt(r => r && r.b > 2 && r.a <= 2 && r.alt, 1).map((n, i) => ws[i] + ': ' + n).join('  '));
    console.log('                        the bubble\'s normal width (not a read) ' + cnt(r => r && r.b > 2 && r.a <= 2 && r.wide, 1).map((n, i) => ws[i] + ': ' + n).join('  '));
    console.log('wrapped lines whose bubble got narrower (the hug), today\'s lines: ' + cnt(r => r && r.a === 2 && r.b === 2 && r.w && r.w1 < r.w0, 1).map((n, i) => ws[i] + ': ' + n).join('  '));
    const bad = []; L.forEach((x, i) => { if (x.live) row(i).forEach((r, j) => { if (r && r.a > 2) bad.push(`${ws[j]} px ${x.ctx === 'p' ? 'on the green' : 'off the green'}: ${r.a} lines: "${r.alt || x.t}" (${x.src})`); }); });
    L.forEach((x, i) => { row(i).forEach((r, j) => { if (r && r.a > r.b) bad.push(`${ws[j]} px ${x.ctx === 'p' ? 'on the green' : 'off the green'}: MORE lines than before (${r.b} > ${r.a}): "${x.t}"`); }); });
    L.forEach((x, i) => { if (x.live) ws.forEach((w, j) => { const r = W2[w].res[i]; if (r && r.a > 2) bad.push(`${w} px ${x.ctx === 'p' ? 'on the green' : 'off the green'}, two-span typing (iPhone): ${r.a} lines: "${r.alt || x.t}" (${x.src})`); }); });
    console.log('two-span typing (iPhone; ligature room ' + W2[ws[0]].room.lig + '): over two lines NOW: ' + ws.map(w => w + ': ' + L.reduce((n, x, i) => n + (x.live && W2[w].res[i] && W2[w].res[i].a > 2 ? 1 : 0), 0)).join('  ') + ' · shorter wording used: ' + ws.map(w => w + ': ' + L.reduce((n, x, i) => n + (x.live && W2[w].res[i] && W2[w].res[i].alt ? 1 : 0), 0)).join('  '));
    if (bad.length) { code = 1; console.log(`FAIL: ${bad.length} over two lines:`); for (const x of bad.slice(0, 40)) console.log('  ' + x); if (bad.length > 40) console.log('  ... ' + (bad.length - 40) + ' more'); } else console.log('OK: no line that can be said today is over two lines at ' + ws.join(', ') + ' px');
    const how = r => !r ? '' : r.b + '>' + r.a + (r.alt ? ' short' : r.wide ? ' wide' : r.fs ? ' ' + parseInt(r.fs) + 'px' : ''), out = arg('--out'), js = arg('--json');
    if (out) { const T2 = ['| line | where | said | ' + ws.map(w => w + ' px').join(' | ') + ' | shown at 360 px as |', '|---|---|---|' + ws.map(() => '---').join('|') + '|---|']; let n = 0;
      L.forEach((x, i) => { if ((!x.live && !ALL) || !row(i).some(r => r && r.b > 2)) return; n++; const r0 = row(i)[0]; T2.push(`| ${x.t} | ${x.src}${x.live ? '' : ' (not said today)'} | ${x.ctx === 'p' ? (x.read ? 'on the green, the read' : 'on the green') : 'off the green'} | ${row(i).map(how).join(' | ')} | ${r0.alt ? '"' + r0.alt + '"' : r0.wide ? 'the same words, normal width' : r0.fs ? 'the same words at ' + parseInt(r0.fs) + ' px' : 'the same words'} |`); });
      fs.writeFileSync(out, `# Speech bubble: every line over two lines before the fit (${P0.build}, ${n} lines)\n\nEach width: lines before > lines now, and how (NNpx = the type a step smaller, short = a shorter wording of the read, wide = the bubble's normal width).\n\n` + T2.join('\n') + '\n'); console.log('table: ' + out + ' (' + n + ' lines)'); }
    if (js) fs.writeFileSync(js, JSON.stringify({ build: P0.build, widths: ws, room: Object.fromEntries(ws.map(w => [w, W[w].room])), lines: L.map((x, i) => ({ ...x, at: Object.fromEntries(ws.map(w => [w, W[w].res[i]])), at2: Object.fromEntries(ws.map(w => [w, W2[w].res[i]])) })) }));
  } catch (e) { console.log('bubble_check: ' + (e && e.stack || e)); code = 1; } finally { try { if (b) await b.close(); } catch (e) {} srv.kill(); try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) {} }
  process.exit(code);
})();
