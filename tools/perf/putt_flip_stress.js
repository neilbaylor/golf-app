// Putt camera flip stress test (v1.28 CAM_UP / STRIKE_ONCE). Headless Chromium, one page per run, one course per run.
// Plays many putts on several holes from spots all round the pin (back to front, past the hole, short, from the fringe),
// struck three ways: a real touch flick on the dial (CDP touch events, the flick's last samples arriving together as on
// a phone or tablet: getCoalescedEvents), a scripted strike from the overhead view, and a scripted strike from the
// normal view; plus 'nt' (overhead putt with fromTop cleared: the state the double strike left on Neil's tablet) and,
// with REAL=1, the real flow: an approach to the pin (pin cam when it lands close) -> its card -> a tap -> the
// PC_HANDOFF / normal glide into the putt's overhead view -> a touch putt. Putt rolls are stepped at a fixed rate
// (rAF queued, fake clock), the rest at the page's own pace. Every drawn play frame is logged: the picture's turn since
// the last frame (rt, as ?prof's PROF_CAMJ2 measures it), how far from straight down, the view, camera jumps (cuts).
// Also a few synthetic camera paths through the game's own aim code (camAim when it exists, else camera.lookAt).
//
// usage: APPDIR=<built app dir> node tools/perf/putt_flip_stress.js <port> <outDir> <course> <holes, e.g. 11,13> <WxH> <dsf> [hz=60]
//   env: REAL=1 (the approach flow on each hole first; REALN=8 tries, stopping after 2 that get the pin cam; TOPIN=1 aims them (APPR=135: approach yd)
//        straight at the flag), DISTS=10,24 (yd from the pin)  BRGS=0,90,180,270 (deg from the tee side; 180 = back to front)  KINDS=touch,top,sw,nt
//        THREE_JS / FONTS_CSS: local copies to serve instead of the CDN (default: the agent scratch copies when present)
// output: <outDir>/stress.json (every putt's frames), a summary line per putt and per run (max |rt| per phase).
const path = require('path'), http = require('http'), fs = require('fs'), { spawn } = require('child_process');
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const [, , port, out, course, holesS, sz, dsfS, hzS = '60'] = process.argv; const [W, H] = sz.split('x').map(Number), DSF = +dsfS, HZ = +hzS;
const APP = process.env.APPDIR || path.resolve(__dirname, '../..'), REAL = !!process.env.REAL;
const DISTS = (process.env.DISTS || '10,24').split(',').map(Number), BRGS = (process.env.BRGS || '0,90,180,270').split(',').map(Number), KINDS = (process.env.KINDS || 'touch,top,sw,nt').split(',');
const SCR = '/tmp/claude-0/-home-claude/f3913e02-f249-51e1-9b46-1ecd5cb64ada/scratchpad/tt';
const THREE_JS = process.env.THREE_JS || (fs.existsSync(SCR + '/node_modules/three/build/three.min.js') ? SCR + '/node_modules/three/build/three.min.js' : ''), FONTS = process.env.FONTS_CSS || (fs.existsSync(SCR + '/fonts.css') ? SCR + '/fonts.css' : '');
const sleep = ms => new Promise(r => setTimeout(r, ms)); const T0 = Date.now(); const log = (...a) => console.log(`[${((Date.now() - T0) / 1000).toFixed(0)}s]`, ...a);
const READY = () => typeof BOOT !== 'undefined' && !BOOT.on && document.getElementById('flyUI').hidden && document.getElementById('result').hidden && (G.view === 'swing' || G.view === 'aim') && SW.phase === 'idle' && !HOLESYS.busy && !document.getElementById('app').classList.contains('flying') && !!G.ball && !G.drop && !G.camTween && !(G.pcHold);
// per drawn frame: the picture's turn since the last frame (the last up seen on this frame's screen), as PROF_CAMJ2
const LOGGER = () => { if (window.__CL) return; const R = window.__CL = { rows: [], on: false, mk: '' }; const U0 = new THREE.Vector3(), P0 = new THREE.Vector3(); let have = false;
  const f0 = frame; frame = function (now) { f0(now); try { if (!R.on || MENU.on || FLY.on) { have = false; return; } const c = camera, q = c.quaternion, F = new THREE.Vector3(0, 0, -1).applyQuaternion(q), U = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
    let rt = 0; if (have) { const d = U0.dot(F), p = U0.clone().addScaledVector(F, -d), pl = p.length(); if (pl > 1e-4) { const cs = Math.max(-1, Math.min(1, p.dot(U) / pl)), s = new THREE.Vector3().crossVectors(p, U); rt = Math.acos(cs) * 57.2958 * (s.dot(F) < 0 ? 1 : -1); } }
    const m4 = new THREE.Matrix4().lookAt(c.position, camLook, new THREE.Vector3(0, 1, 0)), u0 = new THREE.Vector3(0, 1, 0).applyQuaternion(new THREE.Quaternion().setFromRotationMatrix(m4)), rw = Math.atan2(new THREE.Vector3().crossVectors(u0, U).dot(F), u0.dot(U)) * 57.2958; /* the picture's roll against the plain lookAt's (0 = the same picture as v1.27 gave) */
    const jump = have ? c.position.distanceTo(P0) : 0, dl = c.position.distanceTo(camLook); U0.copy(U); P0.copy(c.position); have = true; const S = G.shot, pin = G.view === 'flight' && S && S.pc && S.pc.on;
    R.rows.push({ t: +now.toFixed(1), v: G.view, ph: G.view === 'flight' ? (S && S.putt ? 'putt' : pin ? 'pincam' : 'flight') : G.pcHold ? 'handoff' : G.camTween ? 'glide' : G.view, y: +c.position.y.toFixed(2), dn: +(Math.acos(Math.max(-1, Math.min(1, -F.y))) * 57.2958).toFixed(2), rt: +rt.toFixed(2), rw: +rw.toFixed(1), cut: jump > 4 + .2 * dl, top: !!(S && S.fromTop), mk: R.mk }); } catch (e) { R.err = String(e); } }; };
const CAPI = hz => { if (window.__CAP) return; const C = window.__CAP = { armed: false, on: false, q: [], now: 0, hz }; const raf0 = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = cb => { if (C.on) { C.q.push(cb); return 0; } return raf0(cb); };
  const f1 = frame; frame = function (now) { f1(now); try { if (C.armed && !C.on && G.view === 'flight' && G.shot && G.shot.putt) { C.armed = false; C.on = true; C.now = now; } } catch (e) {} };
  C.step = (k = 1) => { for (let i = 0; i < k; i++) { const cbs = C.q.splice(0); C.now += 1000 / C.hz; for (const cb of cbs) { try { cb(C.now); } catch (e) { console.error(e); } } } return G.view; }; /* (k frames per call) */
  C.stop = () => { C.on = false; const cbs = C.q.splice(0); for (const cb of cbs) raf0(cb); };
  window.__NL = []; const lp = window.launchPutt; window.launchPutt = function (sw) { __NL.push([+G.aimT.toFixed(2), +sw.p.toFixed(4), +sw.ratio.toFixed(4), +sw.curveDeg.toFixed(3)]); return lp.apply(this, arguments); }; /* (each strike: aimT, power, tempo ratio, line) */ };
// synthetic camera paths through the game's aim code: [name, camera path, look path] over 1 s at 60 fps
const SYNTH = () => { const has = typeof camAim === 'function' && typeof CAM_UP !== 'undefined' && CAM_UP; const aim = L => { if (has) { CAMU.n++; CAMU.dt = 1 / 60; camAim(L); } else camera.lookAt(L); };
  const V = (x, y, z) => new THREE.Vector3(x, y, z), up = () => new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion), out = {}, keep = [camera.position.clone(), camera.quaternion.clone()];
  const cases = { passUnder: t => [V(0, 30 - 20 * t, 4 - 8 * t), V(0, 0, 2 - 10 * t)], overheadPastLook: t => [V(0, 50 - 40 * t, 8 * t), V(0, 0, -2 + 12 * t)], rollBackUnderChase: t => [V(0, 6.6, 1), V(.3, 0, -3 + 7 * t)], sideways: t => [V(0, 20, 0), V(3 * Math.cos(t * 6), 0, 3 * Math.sin(t * 6))], straightDownSpin: t => [V(0, 25, 0), V(1e-4 * Math.cos(t * 9), 0, 1e-4 * Math.sin(t * 9))], highBallOverCamera: t => [V(0, 2, 0), V(.4, 30, -4 + 8 * t)] };
  for (const k in cases) { let u0 = null, mx = 0; camera.position.copy(cases[k](0)[0]); camera.lookAt(cases[k](0)[1]); if (has) CAMU.u = null;
    for (let i = 0; i <= 60; i++) { const [p, l] = cases[k](i / 60); camera.position.copy(p); aim(l); const F = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion), u = up();
      if (u0) { const q = u0.clone().addScaledVector(F, -u0.dot(F)); if (q.length() > 1e-4) mx = Math.max(mx, Math.acos(Math.max(-1, Math.min(1, q.normalize().dot(u)))) * 57.2958); } u0 = u; }
    out[k] = +mx.toFixed(1); }
  camera.position.copy(keep[0]); camera.quaternion.copy(keep[1]); if (has) CAMU.u = null; return { helper: has, maxTurn: out }; };
(async () => {
  fs.mkdirSync(out + '/d', { recursive: true });
  const srv = spawn(process.execPath, ['server.js'], { cwd: APP, env: { ...process.env, PORT: String(port), TP_FAST_BR: '1', RECORDS_DIR: path.resolve(out, 'd') }, stdio: ['ignore', 'pipe', 'pipe'] }); srv.stdout.resume(); srv.stderr.resume();
  const url = `http://127.0.0.1:${port}`; for (let i = 0; i < 300; i++) { const up = await new Promise(r => http.get(url + '/healthz', res => { res.resume(); r(res.statusCode === 200); }).on('error', () => r(false))); if (up) break; await sleep(200); }
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] }); const res = []; let pg;
  try {
    const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DSF, hasTouch: true, isMobile: W < 1000, serviceWorkers: 'block' });
    await c.addInitScript(() => { try { if (sessionStorage.getItem('__qa')) return; sessionStorage.setItem('__qa', '1'); localStorage.setItem('tp_tut_done', '1'); localStorage.setItem('sg_sound', 'false'); localStorage.setItem('tp_rec_name', 'Test'); } catch (e) {} });
    if (THREE_JS) await c.route('**/three.min.js', r => r.fulfill({ path: THREE_JS, contentType: 'text/javascript' }));
    if (FONTS) await c.route('**/fonts.googleapis.com/**', r => r.fulfill({ path: FONTS, contentType: 'text/css' }));
    pg = await c.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message)); const warns = []; pg.on('console', m => { if (/\[camj\]/.test(m.text())) warns.push(m.text()); });
    const until = async (fn, ms = 60000, arg) => { const t = Date.now(); while (Date.now() - t < ms) { const v = await pg.evaluate(fn, arg).catch(() => false); if (v) return v; await sleep(250); } return false; };
    const skipFly = async () => { if (!await until(() => !document.getElementById('flyUI').hidden, 20000)) return; await sleep(1000); await pg.evaluate(() => { const s = document.querySelector('#flyUI .fskip'); if (s) s.click(); }); await until(() => document.getElementById('flyUI').hidden, 30000); };
    const hash = course === 'hunt' ? 'hole-' + holesS.split(',')[0] : `${course}-hole-${holesS.split(',')[0]}`;
    await pg.goto(`${url}/?prof#${hash}`, { waitUntil: 'commit' });
    try { await until(() => document.querySelector('#introSkip'), 60000); await pg.evaluate(() => document.querySelector('#introSkip').click()); } catch (e) {}
    await until(() => document.querySelector('#boot.home') && !document.querySelector('#intro'), 300000); await sleep(1500);
    await pg.evaluate(() => document.querySelector('#playBtn').click()); await skipFly(); await until(READY, 90000);
    const info = await pg.evaluate(() => ({ build: BUILD, camUp: typeof CAM_UP !== 'undefined' ? CAM_UP : null, once: typeof STRIKE_ONCE !== 'undefined' ? STRIKE_ONCE : null })); log('run', course, holesS, sz, '@' + DSF, HZ + 'Hz', JSON.stringify(info));
    await pg.evaluate(LOGGER); await pg.evaluate(CAPI, HZ);
    const synth = await pg.evaluate(SYNTH); log('synthetic', JSON.stringify(synth));
    const cdp = await c.newCDPSession(pg); const tp = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1, radiusX: 8, radiusY: 8, force: 1 }] });
    const touchFlick = async () => { const d = await pg.evaluate(() => { const r = document.getElementById('dial').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * .3, ps: pStar() }; });
      await tp('touchStart', d.x, d.y); const pull = await pg.evaluate(() => SW.pullPx || 150), tot = pull * Math.min(1.05, d.ps);
      for (let i = 1; i <= 10; i++) { await tp('touchMove', d.x, d.y + tot * i / 10); await sleep(45); } await tp('touchMove', d.x, d.y + tot * .5); await sleep(35);
      await Promise.all([1, 2, 3, 4, 5].map(i => tp('touchMove', d.x, d.y + tot * .5 - (tot * .5 + 4) * i / 4))); await sleep(30); await tp('touchEnd'); };
    const step = async () => { const on = await until(() => __CAP.on, 6000); if (!on) return 0; let n = 0; for (; n < HZ * 14; n += 4) { const v = await pg.evaluate(() => __CAP.step(4)); if (v !== 'flight' && n > 20) break; } await pg.evaluate(k => __CAP.step(k), Math.round(HZ)); await pg.evaluate(() => __CAP.stop()); return n; };
    const afterCard = async () => { await until(`G.view !== 'flight' && (!document.getElementById('result').hidden || (${READY.toString()})())`, 25000);
      const holed = await pg.evaluate(() => { const r = document.getElementById('result'); return !r.hidden && [...r.querySelectorAll('#resBtns button')].some(b => /nexthole|finish|restart/.test(b.dataset.a)); });
      if (holed) return 'holed'; if (await pg.evaluate(() => !document.getElementById('result').hidden)) { await sleep(600); await pg.mouse.click(W / 2, H * .45); await until(() => document.getElementById('result').hidden, 8000); } return 'on'; };
    const recover = async () => { for (let i = 0; i < 4 && !await until(READY, 8000); i++) { await pg.evaluate(() => { const b = document.querySelector('#resBtns [data-a="penalty"]:not([hidden])') || document.querySelector('#dropUI button:not([hidden])'); if (b) b.click(); }); await pg.mouse.click(W / 2, H * .45); await sleep(800); } }; /* a putt off the green / into a hazard: past its card */
    const frames = (mk) => pg.evaluate(mk => __CL.rows.filter(r => r.mk === mk), mk);
    const sum = (rows, ph) => { const f = rows.filter(r => (!ph || r.ph === ph) && !r.cut); const m = f.reduce((a, r) => Math.abs(r.rt) > Math.abs(a.rt) ? r : a, { rt: 0, dn: 0, ph: '' }); return { n: f.length, maxRt: m.rt, dn: m.dn, ph: m.ph, minDn: f.length ? Math.min(...f.map(r => r.dn)) : null }; };
    for (const hn of holesS.split(',').map(Number)) {
      if (await pg.evaluate(() => HOLE_N) !== hn) { await pg.evaluate(n => HOLELOAD.go(n, []), hn); await until(n => HOLE_N === n && G.ball && !BOOT.on, 120000, hn); await skipFly(); await until(READY, 90000); }
      const tee = await pg.evaluate(() => ({ u: G.ball.u, v: G.ball.v, lie: G.lie }));
      let npc = 0; if (REAL) for (let k = 0; k < (+process.env.REALN || 2) && npc < 2; k++) { // the real flow: an approach at the pin from ~135-175 yd, a full swing so the pin cam can arm (the tee on a par 3), its card, a tap, the glide, a touch putt
        await until(READY, 60000); await pg.evaluate(t => { const d = Math.hypot(PIN.u - t.u, PIN.v - t.v); if (d > 200) { let best = null; for (let r = t.appr; r <= t.appr + 40 && !best; r += 10) for (let a = 0; a <= 40 && !best; a += 5) for (const sg of [1, -1]) { const b = Math.atan2(t.u - PIN.u, t.v - PIN.v) + sg * a * Math.PI / 180, u = PIN.u + Math.sin(b) * r, v = PIN.v + Math.cos(b) * r; if (lieAt(u, v) === 'fairway') { best = { u, v }; break; } } const u = best ? best.u : PIN.u + (t.u - PIN.u) * 110 / d, v = best ? best.v : PIN.v + (t.v - PIN.v) * 110 / d; G.stroke = 2; setupShot(u, v, lieAt(u, v)); } else { G.stroke = 1; setupShot(t.u, t.v, t.lie); } G.view = 'swing'; G.aimGoal = 0; aimFrame = null; startCamTween(.5); updateHUD(); }, { ...tee, appr: +(process.env.APPR || 135) });
        await until(READY, 60000); await sleep(600); const mk = `${course}${hn}:real${k}`; await pg.evaluate(mk => { __CL.mk = mk; __CL.on = true; }, mk);
        const ap = await pg.evaluate(([fk, toPin]) => { caddieSync(); if (toPin) { const du0 = PIN.u - G.ball.u, dv0 = PIN.v - G.ball.v, L0 = Math.hypot(du0, dv0), off = toPin, du = du0 - dv0 / L0 * off, dv = dv0 + du0 / L0 * off, L = Math.hypot(du, dv); G.dir = { u: du / L, v: dv / L }; G.D = clamp(L * fk, dmin(), dmax()); } else G.D = clamp(G.D * fk, dmin(), dmax()); /* (TOPIN: straight at the flag, so the pin cam arms) */ G.wind = { ang: 0, mph: 0 }; G.lastSwing = null; launch({ p: pStar(), ratio: TEMPO, curveDeg: 0 }); return { club: CLUBS[G.club].id, fk, pc: !!G.shot.pc }; }, [process.env.TOPIN ? [.94, .94, .945, .945, .935, .935, .94, .94][k % 8] : [1, .97, 1.03, .94, 1.06, .99, 1.01, .96][k % 8], process.env.TOPIN ? [1, -1, 1.3, -1.3, .8, -.8, 1.6, -1.6][k % 8] : 0]); if (ap.pc) npc++; /* (TOPIN: a little to the side of the flag, so it stays out: a holed one has no hand-off) */
        const st = await afterCard(); if (st !== 'holed') await until(READY, 30000); const lie = await pg.evaluate(() => ({ lie: G.lie, ft: Math.round(Math.hypot(PIN.u - G.ball.u, PIN.v - G.ball.v) * 3) }));
        if (st !== 'holed' && (lie.lie === 'green' || lie.lie === 'fringe')) { await sleep(1200); await pg.evaluate(() => { __CAP.armed = true; __NL.length = 0; }); await touchFlick(); await step(); await afterCard(); }
        await pg.evaluate(() => { __CL.on = false; }); const rows = await frames(mk), nl = await pg.evaluate(() => __NL.slice());
        const r = { mk, ap, lie, strikes: nl, all: sum(rows), putt: sum(rows, 'putt'), handoff: sum(rows, 'handoff'), glide: sum(rows, 'glide'), pincam: sum(rows, 'pincam') }; res.push({ ...r, rows }); log(mk, JSON.stringify(r));
        if (st === 'holed' || await pg.evaluate(() => !document.getElementById('result').hidden)) { await pg.evaluate(n => HOLELOAD.go(n, []), hn); await until(n => HOLE_N === n && G.ball && !BOOT.on && document.getElementById('result').hidden, 120000, hn); await skipFly(); }
      }
      for (const dist of DISTS) for (const brg of BRGS) for (const kind of KINDS) {
        if ((kind === 'sw' || kind === 'nt') && (Math.round(brg / 90) + Math.round(dist)) % 2) continue; // (half the grid for these two)
        await recover();
        const set = await pg.evaluate(([dist, brg, kind, t]) => { const a0 = Math.atan2(t.u - PIN.u, t.v - PIN.v) + brg * Math.PI / 180; let p = null, lie = 'green'; for (let r = dist; r > 2 && !p; r -= .25) { const u = PIN.u + Math.sin(a0) * r, v = PIN.v + Math.cos(a0) * r, l = lieAt(u, v); if (l === 'green' || (l === 'fringe' && r >= dist - .3)) { p = { u, v }; lie = l; } } if (!p) return null;
          G.stroke = 2; setupShot(p.u, p.v, lie); G.view = 'swing'; G.aimGoal = 0; aimFrame = null; startCamTween(.6); if (G.mode !== 'putt') { G.club = 12; setMode('putt', true); } if (kind !== 'sw') puttView(); updateHUD(); return { d: +Math.hypot(PIN.u - p.u, PIN.v - p.v).toFixed(1), lie }; }, [dist, brg, kind, tee]);
        if (!set) continue; if (!await until(READY, 30000)) { log('not ready', dist, brg, kind); continue; } await sleep(1300);
        const pf = brg === 180 ? 1.35 : 1; /* (from behind: past the hole) */ const mk = `${course}${hn}:${dist}@${brg}:${kind}${pf !== 1 ? ':long' : ''}`;
        await pg.evaluate(([mk, pf]) => { __CL.mk = mk; __CL.on = true; __CAP.armed = true; __NL.length = 0; caddieSync(); G.D = clamp(G.D * pf, dmin(), dmax()); }, [mk, pf]);
        if (kind === 'touch') await touchFlick(); else await pg.evaluate(kind => { G.wind = { ang: 0, mph: 0 }; G.lastSwing = null; launch({ p: pStar(), ratio: TEMPO, curveDeg: 0 }); if (kind === 'nt') G.shot.fromTop = false; }, kind);
        const n = await step(); await pg.evaluate(() => { __CL.on = false; }); const rows = await frames(mk), nl = await pg.evaluate(() => __NL.slice());
        const top = rows.find(r => r.ph === 'putt'); const r = { mk, set, strikes: nl, top: top ? top.top : null, steps: n, putt: sum(rows, 'putt'), all: sum(rows), aimRw: rows.filter(x => x.ph === 'aim').reduce((m, x) => Math.max(m, Math.abs(x.rw || 0)), 0) }; res.push({ ...r, rows }); log(mk, JSON.stringify(r));
        const st = await afterCard(); if (st === 'holed') { await pg.evaluate(n => HOLELOAD.go(n, []), hn); await until(n => HOLE_N === n && G.ball && !BOOT.on && document.getElementById('result').hidden, 120000, hn); await skipFly(); }
      }
      fs.writeFileSync(out + '/stress.json', JSON.stringify({ info, synth, res }));
    }
    const all = res.flatMap(r => r.rows.filter(x => !x.cut)), putt = all.filter(x => x.ph === 'putt'), mx = a => a.reduce((m, r) => Math.abs(r.rt) > Math.abs(m.rt) ? r : m, { rt: 0 });
    const rest = all.filter(x => x.ph === 'aim' || x.ph === 'swing'), rwRest = rest.reduce((m, r) => Math.abs(r.rw) > Math.abs(m) ? r.rw : m, 0); /* aim / swing views (incl. the putt's overhead view): same picture as the plain lookAt? */
    const flips = res.filter(r => Math.abs(r.putt.maxRt) >= 20).map(r => r.mk), dbl = res.filter(r => (r.strikes || []).length > 1).length;
    log('SUMMARY', JSON.stringify({ build: info.build, putts: res.length, frames: all.length, maxRtPutt: mx(putt).rt, maxRtAll: mx(all).rt, atPh: mx(all).ph, flips20: flips.length, maxRollVsPlainInAimViews: rwRest, flipList: flips.slice(0, 12), doubleStrikes: dbl, camjWarnings: warns.length, synth: synth.maxTurn, pageErrors: errs.slice(0, 5) }));
    fs.writeFileSync(out + '/stress.json', JSON.stringify({ info, synth, res, warns, errs }));
  } catch (e) { log('ERR', e.stack.slice(0, 800)); }
  try { await b.close(); } catch (e) {} srv.kill(); })();
