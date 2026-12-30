'use strict'; 
const GRAIN_IN = !/[?&]nograinin\b/.test(location.search) ? (() => { 
  const P = THREE.Material.prototype, base = P.onBeforeCompile, W = new WeakMap() , G0 = { on: true, u: { value: null }, wu: { value: null }, k: { value: new THREE.Vector2(1, 1) }, n: 0, skip: 0 };
  const src = (mat, sh) => { try { if (!sh || typeof sh.fragmentShader !== 'string' || !sh.uniforms || mat.isMeshDepthMaterial || mat.isMeshDistanceMaterial) return; const off = mat.blending === THREE.MultiplyBlending || mat.colorWrite === false; sh.uniforms.tpGrain = off ? G0.wu : G0.u; sh.uniforms.tpGrainK = G0.k; const f = sh.fragmentShader; if (f.indexOf('tpGrainK') >= 0) return; const a = f.search(/void\s+main\s*\(/), b = f.lastIndexOf('}'); if (a < 0 || b < a) { G0.skip++; return; } sh.fragmentShader = f.slice(0, a) + 'uniform sampler2D tpGrain; uniform vec2 tpGrainK;\n' + f.slice(a, b) + '\ngl_FragColor.rgb = clamp(gl_FragColor.rgb, 0., 1.) * texture2D(tpGrain, gl_FragCoord.xy * tpGrainK).rgb; /* (clamped first, as the canvas clamps a colour before the pass multiplies it) */\n' + f.slice(b); G0.n++; } catch (e) { G0.skip++; } };
  const wrap = u => { let w = W.get(u); if (!w) { w = function (sh, r) { if (u !== base) u.call(this, sh, r); src(this, sh); }; w.toString = () => u.toString(); w.__u = u; W.set(u, w); } return w; };
  Object.defineProperty(P, 'onBeforeCompile', { configurable: true, get() { return wrap(Object.prototype.hasOwnProperty.call(this, '_obc') && typeof this._obc === 'function' ? this._obc : base); }, set(f) { Object.defineProperty(this, '_obc', { value: f && f.__u ? f.__u : f, writable: true, configurable: true, enumerable: false }); } });
  return G0; })() : null;
const GRAIN_UNIT = GRAIN_IN && /[?&]grainunit\b/.test(location.search) ? { u: 15, f: 0, lf: -1, t: null, v: -1, n: 0, sk: 0, bd: 0 } : null; 
function grainUnit() { 
  const G = GRAIN_UNIT; if (!G || G.on) return; G.on = true; G.u = Math.min(16, renderer.capabilities.maxTextures) - 1; const r0 = renderer.render; renderer.render = function () { G.f++; return r0.apply(this, arguments); };
  const fix = U => { const q = U && U.map && U.map.tpGrain; if (!q || q.__gu) return; q.__gu = 1; const old = q.setValue; G.n++;
    q.setValue = function (gl, v, tx) { if (!v || !tx) return old.call(this, gl, v, tx); if (this.cache[0] !== G.u) { gl.uniform1i(this.addr, G.u); this.cache[0] = G.u; } if (G.lf === G.f && G.t === v && G.v === v.version) { G.sk++; return; } tx.safeSetTexture2D(v, G.u); G.lf = G.f; G.t = v; G.v = v.version; G.bd++; }; };
  const hook = p => { if (p.__gu) return; p.__gu = 1; const g = p.getUniforms; p.getUniforms = function () { const U = g.call(p); fix(U); p.getUniforms = g; return U; }; };
  const L = renderer.info.programs; for (const p of L) hook(p); L.push = function (p) { hook(p); return Array.prototype.push.call(this, p); }; }
const PROBE_OFF = !/[?&]nolightlean\b/.test(location.search) ? (() => { 
  const C = THREE.ShaderChunk; let n = 0; for (const [k, L] of [['lights_fragment_begin', ['irradiance += getLightProbeIrradiance( lightProbe, geometry );']], ['lights_lambert_vertex', ['vIndirectFront += getLightProbeIrradiance( lightProbe, geometry );', 'vIndirectBack += getLightProbeIrradiance( lightProbe, backGeometry );']]]) for (const l of L) if (typeof C[k] === 'string' && C[k].includes(l)) { C[k] = C[k].replace(l, ''); n++; } return n; })() : 0;
const GB_JOIN = !/[?&]nogbjoin\b/.test(location.search); 
const TINT_FAST = !/[?&]notintfast\b/.test(location.search); 
const SHOT_WARM = /[?&]noshotwarm\b/.test(location.search) ? null : { n: 8 }; 
const SWP_EARLY = !/[?&]noswpearly\b/.test(location.search); 
const SHADOW_PLAIN = true;  
const CADDIE_FAST = true; 
const CADDIE_FAST2 = true; 
const CADDIE_FREE = { k: .8 }; 
const CADDIE_BG_SLICE = true; 
const CADDIE_FAST4 = true; 
const CADDIE_FAST5 = true; 
__SP.F4 = () => ({ warm: CADDIE_FAST4, end: CADDIE_FAST4 }); 
const CADDIE_FAST3 = true; 
__SP.F3 = () => ({ lazy: CADDIE_FAST3, grid: CADDIE_FAST3, memo: CADDIE_FAST3, table: CADDIE_FAST3, hyp: CADDIE_FAST3, warm: CADDIE_FAST3, slice: CADDIE_FAST3 }); 
const hyp2 = (a, b) => { a = Math.abs(a); b = Math.abs(b); const m = a > b ? a : b; if (m === 0) return 0; const x = a / m, y = b / m; return Math.sqrt(x * x + y * y) * m; }; 
const hyp3 = (a, b, c) => { a = Math.abs(a); b = Math.abs(b); c = Math.abs(c); let m = a; if (b > m) m = b; if (c > m) m = c; if (m === 0) return 0; const x = a / m, y = b / m, z = c / m, s = x * x, s2 = y * y, s3 = s + s2; return Math.sqrt(s3 + (z * z - ((s3 - s) - s2))) * m; }; 
const GC_SCRATCH = { dial: true, frame: true, av: true }; 
 let PL_LAZY = 0, PT_PL = null;
 const PL_SN = ['club', 'mode', 'D', 'height', 'Feff', 'lie', 'curve', 'spinX', 'lefty', 'ball', 'treeGrace'];
 const PL_K1 = ['f', 'track', 'bendRef'], PL_K2 = ['tree', 'pf', 'pfHit', 'ptree'];
 const PL_PROTO = {};
__SP.$6c4312ad = () => { for (const k of PL_K1.concat(PL_K2)) { const all = PL_K2.includes(k); Object.defineProperty(PL_PROTO, k, { get() { plForce(this, true, all); return Object.prototype.hasOwnProperty.call(this, k) ? this[k] : undefined; }, configurable: true }); }
};
__SP.F2 = () => ({ tab: new Map(), plan: new Map(), n: 0, ctx: null, put(M, k, v, max) { M.delete(k); M.set(k, v); if (M.size > max) M.delete(M.keys().next().value); } }); 
__SP._pIdx = () => (new WeakMap()); 
const STRIKE_FAST = true; 
const LAY_LEAN = !/[?&]nolaylean\b/.test(location.search); 
const restyle = el => { if (STRIKE_FAST) void getComputedStyle(el).animationName; else void el.offsetWidth; }; 
let DL_LATER = false; 
__SP.$9c9652a9 = () => { if (STRIKE_FAST) try { (0).toLocaleString(); } catch (e) {}
}; 
const HUD_FAST3 = true; 
let LS_LATER = false, HUD_LATER = false; const SWIPE2 = { hud: 1600 };   const HUDQ = { ok: false, ui: false, hud: false, later: true, at: 0, run: false, n: { def: 0, real: 0, quiet: 0, press: 0, play: 0, now: 0 } };  function hudDefer(k) {  if (!SWIPE2 || !SWIPE2.hud || !HUDQ.ok || HUDQ.run || !MENU.on || INTRO.on || BOOT_HOLD) return false; const c = app.classList; if (!c.contains('atHome')) return false; if (k === 'hud') { if (G.lie !== 'tee' || G.mode !== 'full' || G.view === 'flight' || c.contains('putting') || c.contains('onGreen') || c.contains('shortgame') || c.contains('nocurve') || c.contains('hasMode') || shortGame() || noCurve()) return false; HUDQ.later = (HUDQ.hud ? HUDQ.later : true) && HUD_LATER; } HUDQ[k] = true; HUDQ.at = performance.now(); HUDQ.n.def++; return true; } function hudFlush(why) {  if (!HUDQ.ui && !HUDQ.hud) return; const held = HUDQ.hud && CADDIE_FAST2 && HUD_HOLD > 0; if (held && !HUDQ.ui) return; if (held && why !== 'play' && why !== 'now') return; HUDQ.run = true; const l0 = HUD_LATER; try { if (HUDQ.ui) { HUDQ.ui = false; holeUI(); } if (HUDQ.hud && !held) { HUDQ.hud = false; HUD_LATER = HUDQ.later; updateHUD(); } } catch (e) { console.error(e); } finally { HUD_LATER = l0; HUDQ.run = false; } HUDQ.n[why]++; } 
const CARD_FAST = true; 
const PRE_WAIT = true; 
const preMine = () => { try { return !(MPX && window.__MP && __MP.S.inRound && !__MP.S.mine); } catch (e) { return true; } }; 
const sayPre = f => { if (PRE_WAIT && CJ.g) { CJ.after = f; return; } f(); }; 
const HUD_FAST2 = true;
 let HUDW = null;
const HUD_FAST = true; 
const ID_SEL = /^#[A-Za-z_][\w-]*$/;
__SP.FIT_C = () => (new Map()); 
const $ = s => HUD_FAST && ID_SEL.test(s) ? document.getElementById(s.slice(1)) : document.querySelector(s);
const setTx = (el, t) => { if (!HUD_FAST || el.textContent !== String(t)) el.textContent = t; }; 
const setIH = (el, h) => { if (HUD_FAST && el._ih === h && el._ihN === el.firstChild && el.firstChild) return; el.innerHTML = h; el._ih = h; el._ihN = el.firstChild; }; 
__SP.app = () => ($('#app'));
__SP.VIG = () => ($('#vig'));
const VIG_LAYER = true; 
__SP.$46a5b260 = () => { if (VIG_LAYER && VIG) VIG.style.willChange = 'opacity';
}; 
const HAS_CLASS = true; 
__SP.$48125821 = () => { if (!HAS_CLASS) try { const N = t => t.replace(/\s+/g, ''), M = new Map([[N('#app#app.chatL.bvOn #mpChatBtn'), '#app.chatL:has(#ballView.on) #mpChatBtn'], [N('#app.hpClear #player.ringOn.ringOn .hp:not(.full)'), '#app.hpClear #player:has(>.mpRing:not([hidden])) .hp:not(.full)']]); const walk = L => { for (const r of L) { if (r.selectorText) { const t = M.get(N(r.selectorText)); if (t) r.selectorText = t; } else if (r.cssRules) walk(r.cssRules); } }; for (const sh of document.styleSheets) { try { walk(sh.cssRules); } catch (e) {} } } catch (e) {}
}; 
const TEXT_DATA = true; 
function setTxt(el, v) { const t = String(v), c = el.firstChild; if (TEXT_DATA && t && c && c.nodeType === 3 && !c.nextSibling) { if (c.data !== t) c.data = t; } else el.textContent = t; } 
const BUBBLE_FIT = { min: 16, pad: 1 };  
const BUBBLE_COPY = true;  
const BUBBLE_STILL = !!BUBBLE_FIT;  
const BUBBLE_FIXED = true; 
const BUB_RENEW = true; 
const BUB_WK_OLD = true; 
const BUB_WK = (() => { try { const u = navigator.userAgent || ''; return /AppleWebKit/.test(u) && !/Chrome\/|Chromium\/|Edg\//.test(u); } catch (e) { return false; } })();
const BUBT = { h: null, 
  ok() { if (this.h === null) { this.h = false; try { if (BUBBLE_FIXED && !(BUB_WK_OLD && BUB_WK) && typeof Highlight === 'function' && typeof CSS !== 'undefined' && CSS.highlights) { this.h = new Highlight(); CSS.highlights.set('bubT', this.h); } } catch (e) { this.h = false; } } return !!this.h; },
  set(el, t) { if (!el || !this.ok()) return false; this.off(el); const gone = []; this.h.forEach(r => { if (!r.endContainer.isConnected) gone.push(r); }); gone.forEach(r => this.h.delete(r)); 
    t = String(t); el.textContent = t; const n = el.firstChild; if (n && t.length) { const r = new Range(); r.setStart(n, 0); r.setEnd(n, t.length); this.h.add(r); el._bt = r; } return true; },
  show(el, k) { const r = el && el._bt; if (!r) return; const n = r.endContainer; if (n.nodeType !== 3 || k >= r.endOffset) { this.off(el); return; } if (r.startOffset !== k) { if (BUB_RENEW) { const q = new Range(); q.setStart(n, Math.max(0, k)); q.setEnd(n, r.endOffset); this.h.delete(r); this.h.add(q); el._bt = q; } else r.setStart(n, Math.max(0, k)); } },
  off(el) { const r = el && el._bt; if (r) { this.h.delete(r); el._bt = null; } } };
__SP.$478f601d = () => { if (typeof THREE === 'undefined') {
  const d = document.createElement('div'); d.id = 'err'; d.className = 'card';
  d.textContent = 'The 3D engine could not load. Check your connection and reload.';
  app.appendChild(d); return;
}
};
const INK = '#1d2a1a', PAPER = '#fffaf0', SUN = '#ffd23f', PINK = '#ff4f9a', MINT = '#5fe0b5';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
__SP.RM = () => (matchMedia('(prefers-reduced-motion: reduce)').matches);
__SP.HUNT_IMG = () => (new Image());
__SP.$a8744d07 = () => { HUNT_IMG.src = HUNT_LOGO;
};
__SP.$bdd13cb9 = () => { app.style.setProperty('--logo', `url("${HUNT_LOGO}")`);
}; 
__SP.FLAG_ART = () => ({ img: HUNT_IMG, w: 214, oval: true }); 
const TP_AN = true;
 const tpa = (n, p) => { if (TP_AN && window.TPA && TPA.on) try { TPA.ev(n, p); } catch (e) {} };
__SP.$f0aa541b = () => { try { if (window.TPA) TPA.set({ build: BUILD }); } catch (e) {}
}; 
__SP.$efad7a9d = () => { document.getElementById('ver').textContent = BUILD;
};
const MP_REFRESH_COVER = true; 
const MP_HOME_KEEP = true; 
const MP_TURN_SMOOTH = true; 
const MULTI = true;
let MPX = null; 
const HUD_HAND_BADGE = false;
 __SP.$361cc6a2 = () => { if (!HUD_HAND_BADGE) document.getElementById('app').classList.add('hp-off');
};
const DIST_PAD = true;
 __SP.$c630566c = () => { if (DIST_PAD) document.getElementById('app').classList.add('distPad');
};
const LH_BADGE = 'paper';
__SP.$4f703f38 = () => { if (LH_BADGE !== 'pink') document.getElementById('app').classList.add('hp-' + LH_BADGE);
}; 
const HUD_PAR = true; 




const BOOT_ALL = true; 
const H2_WIDE = { top: [[60, 311.4], [67, 320], [67, 420]], far: 305 }; 
const h2Wide = O => [[[5.2, -13], [60, 93.4], ...O.slice(0, -2), ...H2_WIDE.top, [H2_WIDE.far, 420], [H2_WIDE.far, -13]]];
const H2_OB = [[59, 136.6], [23.8, 140], [23.8, 144], [23.8, 148], [23.8, 152], [14.5, 156], [-3.9, 160], [2.6, 164], [7.5, 168], [9.4, 172], [9.4, 176], [9.4, 180], [13.0, 184], [16.8, 188], [18.6, 192], [20.5, 196], [27.3, 200], [29.1, 204], [29.1, 208], [33.1, 212], [36.1, 216], [37.0, 220], [37.0, 224], [37.0, 228], [37.0, 232], [50.1, 236], [50.1, 240], [50.1, 244], [50.1, 248], [50.1, 252], [57.5, 256], [59, 260], [59, 264], [59, 268], [59, 272], [59, 276], [59, 280], [59, 284], [59, 288], [59, 292], [59, 296], [59, 300], [59, 304], [59, 308], [60, 311.4], [60, 108.2]]; 
const OSL_RUNOFF = { ks: .6, flat: 6, out: 16, holes: { 5: { ang: 35, half: 80, ks: .3, out: 24 } } };  
const PIN_ROUND = { max: .05, keep: 4, more: 30 }; 
const PEACH_SHELF = { 13: [286, 72, 6, 2.75, 0] }; 
const PEACH_SLOPES = { bank: { e: .32, fric: .2, bite: .55, decel: 1, grip: .45, putt: .556 }, 9: { col: [292, 352, 10, 1], fk: [292, 352, 10, 1, 1.5, 4.5], bank: [{ own: 0, p: [[4.4, 355.8], [5.2, 355.4], [5.9, 355.1], [6.6, 354.9], [7.5, 354.6], [8.2, 354.5], [9, 354.4], [9.8, 354.4], [10.6, 354.4], [11.4, 354.4], [12.2, 354.6], [13, 354.8], [13.7, 355.1], [14.5, 355.4], [15.2, 355.7], [15.8, 356.2], [16.5, 356.6], [17.1, 357.1], [17.5, 357.7], [18, 358.4], [18.4, 359.1], [18.7, 359.8], [19, 360.5], [19.3, 361.2], [19.5, 362], [19.7, 362.7], [19.7, 363.5], [19.8, 364.3], [19.7, 365.1], [19.6, 365.9], [19.5, 366.6], [19.4, 367.4], [19.1, 368.1], [18.8, 368.9], [18.5, 369.6], [18, 370.2], [36.3, 334.2], [9.9, 320.1]] }] }, 3: { col: [200, 262, 10, 1], fk: [200, 262, 10, 1, 1.5, 4.5] }, 14: { col: [260, 328, 10, 1], fk: [260, 328, 10, 1, 1.5, 4.5] }, 5: { col: [248, 300, 10, 1], fk: [248, 300, 10, 1, 1.5, 4.5] }, 15: { col: [200, 302, 8, 1], bank: [{ own: 1, p: [[-32.1, 465.2], [-29.8, 464.7], [-28, 464.2], [-26.7, 463.6], [-25.5, 463], [-24.2, 462.6], [-23.1, 462.1], [-21.9, 461.8], [-20.6, 461.5], [-19.6, 461.2], [-18.6, 460.9], [-17.6, 460.6], [-16.7, 460.4], [-15.8, 460.2], [-15, 459.9], [-14.2, 459.7], [-13.4, 459.5], [-12.7, 459.3], [-12, 459.1], [-11.3, 458.9], [-10.6, 458.7], [-9.9, 458.6], [-9.3, 458.3], [-8.6, 458.2], [-8, 458], [-7.3, 457.9], [-6.8, 457.7], [-6.1, 457.5], [-5.5, 457.4], [-4.9, 457.2], [-4.3, 457.1], [-3.7, 456.9], [-3.1, 456.7], [-2.5, 456.6], [-1.9, 456.4], [-1.3, 456.3], [-.6, 456.2], [-0, 456], [.6, 456], [1.3, 455.8], [2, 455.7], [2.7, 455.5], [3.4, 455.3], [4.1, 455.3], [4.8, 455.1], [5.6, 455], [6.4, 454.7], [7.3, 454.3], [8.3, 454], [9.3, 453.4], [10.6, 452.7], [11.9, 451.9], [13.6, 450.8], [15.6, 449.4], [17.5, 448.5], [18.5, 448.9], [11, 459.2], [10.3, 459.1], [9.6, 459], [8.9, 459], [8.1, 459.1], [7.4, 459.3], [6.7, 459.5], [5.9, 459.7], [5.3, 460], [4.6, 460.3], [4, 460.6], [3.4, 461], [2.8, 461.3], [2.3, 461.5], [1.8, 461.9], [1.3, 462], [.8, 462.3], [.4, 462.4], [-0, 462.5], [-.4, 462.7], [-.8, 462.8], [-1.2, 462.9], [-1.6, 463.1], [-2, 463.2], [-2.4, 463.3], [-2.7, 463.4], [-3.1, 463.5], [-3.5, 463.6], [-3.9, 463.6], [-4.3, 463.7], [-4.7, 463.8], [-5.2, 463.8], [-5.6, 463.8], [-6, 464], [-6.5, 464], [-7, 464.1], [-7.5, 464.1], [-8, 464.2], [-8.5, 464.2], [-9.1, 464.3], [-9.6, 464.4], [-10.2, 464.6], [-10.8, 464.7], [-11.4, 464.9], [-12, 465], [-12.7, 465.1], [-13.5, 465.3], [-14.2, 465.5], [-14.9, 465.8], [-15.7, 466.1], [-16.4, 466.4], [-17.1, 466.8], [-17.8, 467.2], [-18.4, 467.7], [-19.1, 468.2], [-19.8, 468.7]] }] }, 13: { col: [284, 72, 8, 1], bank: [{ own: 1, k0: -.15, sk: .25, p: [[5.5, 363.8], [6.9, 362.1], [8.2, 361], [9.3, 360.6], [10.5, 360.4], [11.7, 360.2], [12.8, 360.2], [13.8, 360.7], [14.8, 361.1], [15.8, 361.5], [16.8, 362.1], [17.7, 362.7], [18.6, 363.2], [19.5, 363.8], [20.4, 364.5], [21, 365.4], [21.4, 366.6], [21.6, 367.9], [21.1, 369.6], [20.5, 371.5], [20.2, 372.9], [19.8, 374.3], [19.2, 375.6], [18.7, 376.9], [18.4, 378], [18.1, 378.9], [18, 379.8], [17.8, 380.6], [17.8, 381.3], [17.8, 382], [17.8, 382.7], [17.8, 383.4], [17.9, 384], [18, 384.6], [18.1, 385.3], [18.2, 385.9], [18.3, 386.5], [18.3, 387.1], [18.4, 387.8], [18.6, 388.4], [18.7, 389], [19, 389.7], [19.3, 390.4], [19.8, 391.1], [19.9, 391.9], [19.8, 392.5], [19.6, 393.2], [19.5, 393.9], [19.3, 394.6], [19.1, 395.3], [18.8, 395.9], [18.5, 396.5], [18.2, 397.1], [17.9, 397.8], [17.6, 398.4], [17.2, 399], [16.8, 399.5], [16.4, 400.1], [15.9, 400.6], [15.6, 401.2], [15.2, 401.8], [14.8, 402.4], [14.4, 403], [14.1, 403.7], [13.8, 404.4], [13.4, 405.1], [13.1, 406], [12.7, 406.8], [12.4, 407.8], [12.3, 409.1], [12.1, 410.5], [11.7, 411.8], [11.3, 413], [10.7, 414.1], [9.7, 414.3], [8.3, 413.1], [6.8, 410.9], [6.5, 410], [7.1, 409.4], [7.7, 408.7], [8.2, 408], [8.7, 407.3], [9.1, 406.4], [9.4, 405.6], [9.7, 404.7], [10, 404], [10.3, 403.3], [10.6, 402.6], [10.9, 402], [11.2, 401.4], [11.5, 400.8], [11.8, 400.3], [12.1, 399.8], [12.3, 399.2], [12.5, 398.7], [12.8, 398.2], [13, 397.7], [13.4, 397.2], [13.6, 396.7], [13.8, 396.2], [14, 395.7], [14.3, 395.2], [14.5, 394.7], [14.6, 394.2], [14.7, 393.7], [14.9, 393.1], [15, 392.6], [15, 392.1], [14.9, 391.5], [14.9, 391], [14.9, 390.5], [14.8, 389.9], [14.7, 389.4], [14.6, 388.9], [14.6, 388.4], [14.4, 387.9], [14.4, 387.4], [14.5, 386.9], [14.4, 386.4], [14.4, 385.9], [14.4, 385.4], [14.5, 384.9], [14.6, 384.3], [14.6, 383.7], [14.7, 383.1], [14.8, 382.5], [15, 381.9], [15.1, 381.2], [15.4, 380.4], [15.6, 379.6], [15.9, 378.7], [16.1, 377.7], [16.3, 376.8], [16.5, 375.7], [16.5, 374.8], [16.4, 373.9], [16.3, 372.9], [16, 372.1], [15.7, 371.3], [15.2, 370.6], [14.7, 369.9], [14.2, 369.3], [13.5, 368.8], [12.8, 368.3], [12.1, 367.9], [11.4, 367.4], [10.8, 367], [10, 366.5], [9.3, 366.1], [8.6, 365.7], [7.8, 365.4], [7, 365.2], [6.1, 365], [5.3, 364.8]] }], dr: [286, 72, 6, .12] }, 16: { bank: [{ own: 1, p: [[-15.9, 139.5], [-15.3, 139.1], [-14.6, 138.7], [-13.9, 138.4], [-13.5, 138], [-13.1, 137.6], [-12.8, 137.2], [-12.5, 136.8], [-12.1, 136.4], [-11.9, 136], [-11.5, 135.6], [-11.2, 135.2], [-10.9, 134.8], [-10.5, 134.4], [-10.3, 133.9], [-10, 133.5], [-9.8, 133], [-9.5, 132.5], [-9.3, 132], [-9, 131.4], [-8.7, 130.9], [-8.5, 130.1], [-8.3, 129.4], [-8, 128.6], [-7.8, 127.8], [-7.5, 126.9], [-7.2, 125.8], [-6.8, 124.8], [-6.4, 123.7], [-6, 122.4], [-5.5, 121.2], [-5, 119.7], [-4.4, 118.1], [-3.7, 116.3], [-2.9, 114.3], [-2, 112.7], [-1.5, 119.9], [-2.3, 120.6], [-3, 121.5], [-3.6, 122.4], [-4.2, 123.4], [-4.7, 124.5], [-5.1, 125.7], [-5.4, 126.7], [-5.7, 127.8], [-6, 128.8], [-6.2, 129.7], [-6.4, 130.6], [-6.6, 131.3], [-6.8, 132], [-6.9, 132.7], [-7.1, 133.3], [-7.2, 133.9], [-7.3, 134.4], [-7.5, 134.9], [-7.6, 135.4], [-7.8, 135.9], [-7.8, 136.4], [-7.9, 136.8], [-8.1, 137.1], [-8.2, 137.5], [-8.3, 137.9], [-8.4, 138.3], [-8.5, 138.7], [-8.7, 139], [-8.8, 139.3], [-8.8, 139.7], [-9, 140], [-9, 140.4], [-9.1, 140.7], [-9.3, 141], [-9.4, 141.4]] }] }, 12: { bank: [{ own: 1, wf: 1, p: [[-11.5, 123.4], [-10.8, 123], [-10.1, 122.6], [-9.4, 122.1], [-8.6, 121.6], [-7.8, 121.4], [-6.9, 121.5], [-6, 121.7], [-5.1, 122.2], [-4.1, 123.1], [-3.2, 124], [-2.4, 124.8], [-1.7, 125.5], [-1, 126.1], [-.4, 126.6], [.2, 127.2], [.8, 127.7], [1.3, 128.3], [1.8, 128.8], [2.3, 129.3], [2.7, 129.7], [3.2, 130.2], [3.6, 130.6], [4, 131], [4.4, 131.4], [4.8, 131.8], [5.1, 132.1], [5.5, 132.5], [5.8, 132.8], [6.2, 133.2], [6.5, 133.5], [6.8, 133.8], [7.2, 134.2], [7.5, 134.5], [7.8, 134.8], [8.1, 135.1], [8.5, 135.4], [8.7, 135.8], [9.1, 136.1], [9.4, 136.5], [9.6, 136.8], [10, 137.1], [10.2, 137.5], [10.6, 137.8], [10.9, 138.2], [11.2, 138.5], [11.6, 138.9], [11.9, 139.3], [12.2, 139.6], [12.6, 140], [12.9, 140.4], [13.3, 140.9], [13.7, 141.3], [14.1, 141.7], [14.5, 142.2], [14.8, 142.7], [15.3, 143.2], [15.7, 143.7], [16.2, 144.3], [16.8, 144.9], [17.5, 145.6], [18.2, 146.3], [19, 147], [19.8, 147.8], [20.5, 148.7], [21.1, 149.6], [21.9, 150.6], [22.6, 151.7], [23.5, 152.9], [27.8, 155.5], [28.9, 157.2], [17.1, 152.2], [17, 151.4], [16.9, 150.7], [16.8, 149.9], [16.4, 149.2], [16.2, 148.5], [15.8, 147.8], [15.4, 147.2], [15, 146.5], [14.5, 145.9], [14, 145.4], [13.4, 144.8], [12.9, 144.4], [12.4, 143.9], [11.9, 143.5], [11.4, 143.1], [10.9, 142.8], [10.3, 142.5], [9.8, 142.2], [9.3, 141.9], [8.8, 141.7], [8.3, 141.5], [7.8, 141.3], [7.4, 141.2], [7, 141], [6.6, 140.9], [6.3, 140.7], [5.9, 140.7], [5.5, 140.5], [5.2, 140.4], [4.9, 140.4], [4.6, 140.3], [4.3, 140.2], [4, 140.2], [3.8, 140.1], [3.6, 140], [3.3, 140], [3.1, 139.9], [2.9, 139.8], [2.7, 139.7], [2.5, 139.6], [2.4, 139.5], [2.2, 139.4], [2, 139.2], [1.9, 139.1], [1.7, 138.9], [1.5, 138.9], [1.3, 138.7], [1.2, 138.5], [1, 138.4], [.8, 138.2], [.6, 138], [.4, 137.7], [.2, 137.5], [-.1, 137.2], [-.3, 136.9], [-.6, 136.6], [-.8, 136.2], [-1.2, 135.5], [-1.6, 134.8], [-2, 134], [-2.7, 132.2], [-3.3, 131], [-4.1, 130], [-4.8, 129.4], [-5.5, 128.8], [-6.3, 128.4], [-7, 128.1], [-7.8, 127.9], [-8.5, 127.8], [-9.3, 127.7]] }] } }; 
const AUG16_FEED = { c: [-9.84, 149.36], a: [.7660444431, .6427876097], D: .23, La: 12, Lb: 7, Wb: 13, Wf: 9 }; 
const SOFT_SLOPES = { pinevalley: { gk: .7, ks: .7, flat: 6, out: 14, hole: { 1: { out: 24 }, 9: { out: 24 }, 13: { out: 32 } } }, riviera: { gk: .75, ks: .7, flat: 6, out: 14, hole: { 2: { out: 24 }, 18: { out: 24 } } }, ...(CD_ON ? { countydown: { gk: .85, ks: .75, flat: 6, out: 14 } } : {}) };  
const PV_GREEN_K = { 2: .56, 3: .45, 4: .95, 5: .47, 6: .56, 8: .51, 9: .75, 10: .6, 11: .54, 13: .82, 14: .97, 15: .54, 16: .79, 17: .53, 18: .56 };
 const CD_GREEN_K = { 1: .75, 2: .57, 4: .91, 5: .72, 6: .54, 7: .476, 8: .86, 9: .73, 10: 1, 11: 1, 12: .9, 13: .75, 14: .81, 15: .96, 16: .8, 17: .77, 18: .74 }; 
const CD_GULLS = { n: 6, sz: 6, speed: 9, side: [18, 60], h: [26, 48], sky: [30, 42], drift: 22, hangMph: 7, rate: 5.2, bank: .1, aimFade: true, oyc: 2, oycSz: .95, oycIn: 3, oycBeach: 120, flush: 22, snd: { gull: .09, curlew: .017, curlewP: .3, gullLp: 6000, curlewLp: 3200, answer: .3, gap: [6000, 14000] } }; 
const CD_FINE = { on: true, near: 60, band: 15, edge: 2.5, step: .5, drop: .6 }; 
const CD_FINE_LIGHT = null; 
const FINE_GREENS = { osler: { on: true, near: 60, band: 15, edge: 2.5, step: .5, drop: .6, k: { 1: .97, 11: .97, 15: .95 }, light: null }, augusta: { on: true, near: 60, band: 15, edge: 2.5, step: .5, drop: .6, k: {}, light: null }, riviera: { on: true, near: 60, band: 15, edge: 2.5, step: .5, drop: .6, k: { 6: .85 }, light: null }, pinevalley: { on: true, near: 60, band: 15, edge: 2.5, step: .5, drop: .6, k: { 1: .95, 16: .97 }, light: null }, hunt: { on: true, near: 60, band: 15, edge: 2.5, step: .5, drop: .6, k: { 1: .51, 2: .78, 4: .67, 6: .79, 7: .87, 8: .63, 9: .67 }, light: null },  }; 
const RIV_GREEN_K = { 1: .55, 2: .7, 3: .6, 4: .65, 5: .7, 6: .4, 7: .48, 8: .5, 9: .47, 10: .52, 11: .56, 12: .7, 13: .7, 14: .72, 15: .7, 16: .78, 17: .52, 18: .7 };
 const OSL_GREEN_K = { 1: .85, 2: .75, 3: .324 , 4: .72, 5: .45, 6: .72, 7: .75, 8: .85, 9: .55, 10: .5, 13: .45, 15: .75, 16: .45, 18: .55 };    
const BOOT_REHEARSE = true; 
const BOOT_FINISH = true;
 const HOLE_PREWARM = true; 
const OPEN4 = true;
 const OPEN3 = true; 
__SP.OPEN_PICK = () => (location.hash ? null : window.__openPick !== undefined ? window.__openPick : (window.__openPick = (r => CD_PUBLIC && PV_PUBLIC && OPEN4 && OPEN3 && OSLER_DEV && OSLER_PUBLIC && RIV_LIVE ? ['augusta', 'osler', 'riviera', 'pinevalley', 'countydown', 'hunt'][Math.min(5, Math.floor(r * 6))]  : PV_PUBLIC && OPEN4 && OPEN3 && OSLER_DEV && OSLER_PUBLIC && RIV_LIVE ? (r < .2 ? 'augusta' : r < .4 ? 'osler' : r < .6 ? 'riviera' : r < .8 ? 'pinevalley' : 'hunt')  : OPEN4 && OPEN3 && OSLER_DEV && OSLER_PUBLIC && RIV_LIVE ? (r < .25 ? 'augusta' : r < .5 ? 'osler' : r < .75 ? 'riviera' : 'hunt') : OPEN3 && OSLER_DEV && OSLER_PUBLIC ? (r < 1 / 3 ? 'augusta' : r < 2 / 3 ? 'osler' : 'hunt') : (r < .5 ? 'augusta' : 'hunt'))(Math.random()))); 
__SP.OSL_LINK = () => (OSLER_DEV ? OSL_RX.exec(location.hash) : null); 
const OSL_ROADS = true; 
const OSL_OB = true; 
const OSL_ROCK = true; 
const OSL_MARSH = true; 
const OSL_BACK = 'live';  
__SP.OSL_BACK_LINK = () => (OSL_BACK === 'dev' && !!OSL_LINK && +OSL_LINK[1] >= 10); 
__SP.OSL_M = () => (OSL_LINK || (OSLER_DEV && OPEN_PICK === 'osler' ? ['#osler', undefined] : null));
__SP.RIV_M = () => (RIV_LIVE ? RIV_RX.exec(location.hash) || (OPEN_PICK === 'riviera' ? ['#riviera', undefined] : null) : null);  
__SP.PV_M = () => (PV_LIVE ? PV_RX.exec(location.hash) || (PV_PUBLIC && OPEN_PICK === 'pinevalley' ? ['#pinevalley', undefined] : null) : null);  
const CD_M = CD_ON ? CD_RX.exec(location.hash) || (CD_PUBLIC && !location.hash && __SP.OPEN_PICK() === 'countydown' ? ['#countydown', undefined] : null)  : null; 
const TUT_HOLE = true; 
const TUT_GATE = true; 
const DRIVE_TINT = true;
const PAR3_CARD = true;  
const TUT_READ = true; 
const TUT_AIM_KEEP = true; 
const TUT_PITCH_ONLY = true; 
const HOME_NO_READ = true; 
const SREF_FLY = true; 
const TUT_SKIP_NAME = true; 
const TUT_SKIP_HOME = true; 
const TUT_SKIP_B = false; 
const TUT_END2 = true; 
const TUT_AIM2_FREE = true; 
const TUT_PUTT_FT = 30; 
const TUT_FREE = true; 
const TUT_NO_FRINGE = true; 
const TUT_TO_COURSE = true; 
const TUT_TG_TOP = true; 
const TUT_ONE_TIP = true; 
const TUT_DODGE_SETTLED = true;
const AV_REPAINT = true;
const AV_PAINT = true; 
const MOUTH_SWAP = true; 
const AV_MOUTH_FIXED = true; 
 const TUT_NOW = true;
 const TUT_ONE_MOVE = true; 
const TUT_CAM = true; 
const TUT_PUTT_VIEW = true; 
const TUT_SNAPPY = true; 
const TUT_PITCH_DODGE = true; 
const TUT_SHEET_FREE = true; 
const TUT_WELCOME = true; 
const TUT_HOLD = true; 
const PAR_AT_CARD = true; 
const SWAP_PRE = true; 
const TAG_UIS = true; 
const TAG_GAP = 7; 
const STATS_BELT = {}; 
const PLAY_PILL = true; 
const TUT_ROUGH_123 = true;
const TUT_PICK_FIRST = true; 
const TUT_KNOB_OK = true; 
const TUT_ALWAYS_DIP = true; 
const TUT_RING_FLICK = true; 
const TUT_HOST2 = true;
__SP.$965827dc = () => { if (TUT_HOST2) document.documentElement.classList.add('tutHost2');
}; 
const TUT_HOST_CLEAR = true; 
const TUT_PULL_SETTLE = 260;
 const TUT_PULL_RESTART = true; 
const TUT_LIE_WIDE = 700; 
const TUT_THUMB = true; 
const TUT_NO_ROW = true; 
const TUT_NO_SKIP = true; 
const TUT_TG_ALIGN = true; 
const TUT_PIPS2 = true; 
const TUT_REFRESH = { pips: true, finger: true, short: true, chalk: true, title: true, end: true, lieAuto: null  };  
const TUT_CAPS = { t: ['From the Rough', 'Chipping', 'Putting'], hold: 180, min: 1500, txt: 220 };   
const WIND_MIN = 1;
 const TUT_CALM = true; 
const PROF_CAMJ3 = true; 
const PROF_CAMJ2 = true; 
const CAM_UP = { lo: .015, hi: .06, b0: .2, b1: .45, rate: 360, cut: 4 }; 
const CAMU = { n: 0, dt: 0, fn: -9, u: null, px: 0, py: 0, pz: 0, lx: 0, ly: 0, lz: 0, steep: false }; 
const STRIKE_ONCE = true; 
const PROF_CAMJ4 = { deg: 20 }; 
const PUTT_CAM_UP = { lo: .015, hi: .06, hold: true };  
const TITLE_CHIP = true; 
const LIE_LINE = true; 
function resFit() { const e = document.getElementById('resSub'); if (!e) return; e.style.fontSize = ''; if (!LIE_LINE || !e.clientWidth) return; let f = parseFloat(getComputedStyle(e).fontSize) || 16; while (e.scrollWidth > e.clientWidth + .5 && f > 13) { f -= .5; e.style.fontSize = f + 'px'; } } 
const TUT_SHOT_CARD = true; 
const TUT_DIP_EARLY = true; 
const TUT_TEE_AIM = true; 
const TUT_OK_MATCH = true; 
const TUT_HOST = true; 
const TUT_CAM_HOLD = true; 
const TUT_DIM_LEAN = !/[?&]tutdimall\b/.test(location.search); 
const FADE_WARM = !/[?&]nofadewarm\b/.test(location.search); 
const TUT_SPOT_EASE = { first: .6, rest: .35 }; 
const TUT_DIP_HUD = true; 
const TUT_HOST_LIVE = true; 
const TUT_AGAIN = true; 
const TUT_END_CLEAN = true; 
const TUT_PITCH_CAM = false; 
const TUT_HOST_CPS = 42; 
function tutFrameLock() { return !!(TUT_PITCH_CAM && typeof TUT_ON !== 'undefined' && TUT_ON && CID === 'tut' && G.stroke === 3 && G.view === 'aim' && aimFrame); } 
const TUT_SAY_FIT = true; 
const TUT_PUTT_PRE = true; 
const TUT_PITCH_ZOOM = { back: .72, up: .8, fov: 9, aimFov: 13 }; 
function tutZoomOn() { return !!(TUT_PITCH_ZOOM && typeof TUT_ON !== 'undefined' && TUT_ON && CID === 'tut' && G.stroke === 3 && G.mode !== 'putt' && G.lie !== 'green' && window.__TUTOR && __TUTOR.done && !__TUTOR.done.has('pitch')); } 
const TUT_DROP_K = .8; 
const TUT_HOLE_POP = true; 
const TUT_HOLE_ON = true; 
const TUT_SCENE = { push: 26, hill: 30, dogleg: 32, geeseAt: 40 , green: .2, cape: { bulge: 40, from: 200, peak: 285, to: 365, pc: [-30, 304], pr: [24, 34], green: .27, path: .6, bunkers: [[-9, 412, 15, 3.6, .1, 1], [-29, 384, 4, 7.5, -.2, 2], [11.5, 392, 3.8, 6.5, .3, 3], [54, 260, 9, 5, .4, 4]] },  mix: { pine: .12, pineFar: .3, slim: .07, green: .1 }, geese2: { d: 20, h: 9 }, pond: true, bridge: true, fountain: true, flowers: true, autumn: true, sky: true, geese: true, balls: true, backFlowers: false }; 
const TUT_SKIP_ONLY = true; 
const TUT_TEE_LOADER = true; 
const TUT_ROUGH_CLOSER = true; 
const TUT_NO_SLOPE_NOTE = true; 
const TUT_PUTT_DODGE = true; 
const TUT_FADE = true; 
const TUT_PLAY = true; 
__SP.TUT_M = () => (TUT_HOLE ? /^#tutorial-hole$/.exec(location.hash) : null);
const LAB_COURSE = true;
 __SP.LAB_M = () => (LAB_COURSE ? /^#lab-n31l(?:-hole-(\d+))?$/.exec(location.hash) : null);
const TUT_BOOT = true; 
const TUT_INPLACE = true;
 __SP.TUT_ON = () => (!!TUT_M); 
const MATRIX_SKIP = !/[?&]nomatskip\b/.test(location.search);  
const MSK = { umw: THREE.Object3D.prototype.updateMatrixWorld, rm: THREE.Object3D.prototype.remove, clr: THREE.Object3D.prototype.clear, on: false, own: 0 }; 
const MSK_UM = THREE.Object3D.prototype.updateMatrix; 
function mskNe(a, b) { return a !== b || (a === 0 && 1 / a !== 1 / b); } 
function mskUMW(force) { 
  let f = force === 2; const au = this.matrixAutoUpdate;
  if (!f && force !== 1) { if (force || au || this.matrixWorldNeedsUpdate) f = !!force || this.parent !== null; 
    else { const O = THREE.Object3D.prototype; MSK.own++; O.updateMatrixWorld = MSK.umw; try { MSK.umw.call(this, force); } finally { O.updateMatrixWorld = mskUMW; } return; } } 
  let c = this.__mc; const me = this.matrix.elements; let d = false;
  if (c === undefined) { c = this.__mc = new Float64Array(26).fill(NaN); this.__mp = undefined; } 
  if (au && this.updateMatrix !== MSK_UM) { this.updateMatrix(); c[0] = NaN; d = true; } 
  else if (au) { const p = this.position, q = this.quaternion, s = this.scale; let k = mskNe(c[0], p.x) || mskNe(c[1], p.y) || mskNe(c[2], p.z) || mskNe(c[3], q._x) || mskNe(c[4], q._y) || mskNe(c[5], q._z) || mskNe(c[6], q._w) || mskNe(c[7], s.x) || mskNe(c[8], s.y) || mskNe(c[9], s.z); 
    if (!k) for (let i = 0; i < 16; i++) if (c[10 + i] !== me[i]) { k = true; break; } 
    if (k) { c[0] = p.x; c[1] = p.y; c[2] = p.z; c[3] = q._x; c[4] = q._y; c[5] = q._z; c[6] = q._w; c[7] = s.x; c[8] = s.y; c[9] = s.z; this.matrix.compose(p, q, s); d = true; } }
  else { c[0] = NaN; for (let i = 0; i < 16; i++) if (c[10 + i] !== me[i]) { d = true; break; } } 
  if (d) { for (let i = 0; i < 16; i++) c[10 + i] = me[i]; this.matrixWorldNeedsUpdate = true; }
  const pa = this.parent; if (pa !== this.__mp) { this.__mp = pa; f = true; } 
  if (this.matrixWorldNeedsUpdate || f) { if (pa === null) this.matrixWorld.copy(this.matrix); else this.matrixWorld.multiplyMatrices(pa.matrixWorld, this.matrix); this.matrixWorldNeedsUpdate = false; f = true; }
  const ch = this.children, fk = f ? 2 : 1; for (let i = 0, l = ch.length; i < l; i++) ch[i].updateMatrixWorld(fk); }
function mskRm(o) { if (arguments.length === 1 && o && o.parent === this && o.__mc !== undefined) o.__mp = undefined; return MSK.rm.apply(this, arguments); } 
function mskClr() { const ch = this.children; for (let i = 0; i < ch.length; i++) if (ch[i].__mc !== undefined) ch[i].__mp = undefined; return MSK.clr.call(this); } 
function mskIn() { const O = THREE.Object3D.prototype; if (O.updateMatrixWorld !== mskUMW) { O.updateMatrixWorld = mskUMW; O.remove = mskRm; O.clear = mskClr; } MSK.on = true; return true; } 
const MSK_IN = MATRIX_SKIP && mskIn();

const GREEN_READ = { wait: 3500 }; 
const ON_PACE = true; 
const GREEN_ONE_LINE = true; 
const LBX_TAP = 400; 
const LBX_FAST = true; 
const SIDE_KICK = { k: .5, cap: 2.5, smax: .3, span: 1.5, lie: { tee: 1, fairway: 1, fringe: .9, green: .6, rough: .45, deep: .25, pine: .25 } }; 
const KICK_LINE = { yd: 5, no: /straight|never left|on line|right at it|where i wanted/i }; 
const ROLL_CAM = { min: 2.5, near: 13, keep: 14, h: 4, ups: [0, 2, 4, 7, 10], side: 2.5 }; 
const CD_POTS = { gather: .3, w: 5, face: 1.3, m: .3, pop: .62, max: 68, gain: 6 }; 
const CD_FIRM = { k: 1, fairway: { e: .34, fric: .18, bite: .5, decel: 2.35 }, fringe: { e: .3, fric: .175, bite: .55, decel: 1.32 }, green: { e: .29, fric: .145, bite: .69 } }; 
const CD_BLOW = { mph: r => Math.round(8.5 + 13 * Math.pow(r, 1.6)), walk: { step: 3, lo: 6, hi: 21, pull: .25, mid: 13.5, gust: 5 } }; 
const HOLE_KEEP = { ms: 6000, gap: 1500 }; 
const MAPC_QUICK = true; 
const BOOTW = { n: 0, ms: 0, gpu: 0, t: 0, max: 0 }; 
const BOOT_LINE = true;  
const BLN = { j: {}, p: [], hk: [], fd: null, kf: null, mc: null, mf: null, pump: { n: 0, ms: 0, max: 0, first: 0, in: 0, end: 0, hop: false, g0n: 0, g0: 0, g0x: 0, gin: 0, gi: 0 } }; 
function blHere(cid) {  try { if (!(window.__late && window.__late[cid])) return true; return cid === 'augusta' ? typeof AUG_HOLES !== 'undefined' : cid === 'osler' ? typeof OSLER_HOLES !== 'undefined' : cid === 'riviera' ? typeof RIV_HOLES !== 'undefined' : cid === 'pinevalley' ? typeof PV_HOLES !== 'undefined' : cid === 'countydown' ? typeof CD_HOLES !== 'undefined' : true; } catch (e) { return true; } }
function blSeg(b, a, z, y) { if (!(z > a)) return; b.wt[y] = (b.wt[y] || 0) + z - a; const l = b.iv[b.iv.length - 1]; if (l && l[2] === y && a - l[1] < .01) l[1] = z; else if (b.iv.length < 400) b.iv.push([a, z, y]); }
function blStep(J, step) { 
  if (!BOOT_LINE) { step(J); return; } const b = BLN.j[J.key] || (BLN.j[J.key] = { s: 0, r: 0, w: 0, n: 0, i0: 0, why: '', wt: {}, iv: [] }), t0 = performance.now(); if (!b.s) b.s = t0; step(J); const t1 = performance.now();
  if (J.idle) { let y = 'painter'; try { y = !blHere(J.cid) ? 'file' : GPU_PACE && GPQ.wt >= t0 ? 'chip' : 'painter'; } catch (e) {} blSeg(b, b.i0 || t0, t1, y); b.i0 = t1; b.why = y; } else { if (b.i0) blSeg(b, b.i0, t0, b.why); b.i0 = 0; b.w += t1 - t0; b.n++; } if (J.ready && !b.r) b.r = t1; }
function blPumpIn() { const Q = BLN.pump, t = performance.now(); if (!Q.first) Q.first = t; if (Q.end) { const g = t - Q.end; if (Q.hop) { Q.g0n++; Q.g0 += g; if (g > Q.g0x) Q.g0x = g; } else { Q.gin++; Q.gi += g; } } Q.hop = false; Q.in = t; }
function blPumpOut() { const Q = BLN.pump, t = performance.now(); Q.n++; Q.ms += t - Q.in; if (t - Q.in > Q.max) Q.max = t - Q.in; Q.end = t; }
function blHop(fn) {  BLN.pump.hop = true; setTimeout(fn, 0); }
function blPaint(j, po, x) {  if (BLN.p.length >= 48) return; let own = false; try { own = !po && !!(HS && HS.ud && HS.ud.mapLate && HS.ud.mapLate.own); } catch (e) {} const e = j.bl = { c: CID + ':' + HOLE_N, k: po ? 'green' : own ? 'own map' : 'map', x: x ? 1 : 0, o: performance.now(), e: 0, a: 0, t: 0 }; j.cb = () => { e.a = performance.now(); }; BLN.p.push(e); }
function blQuick(q0, ok, x) { if (BLN.p.length < 48) BLN.p.push({ c: CID + ':' + HOLE_N, k: ok ? 'map by its key' : 'map by its key: not there', x: x ? 1 : 0, o: q0, e: q0, a: 0, t: performance.now() }); }
function blFd0() {  try { const gl = renderer.getContext(), D = BLN.fd = { t0: performance.now(), t1: 0, p0: renderer.info.programs ? renderer.info.programs.length : 0, p1: 0, q: 0, qms: 0, tx: 0, txms: 0, txb: 0, mm: 0, mmms: 0, w: {}, o: {} };
  const wrap = (n, f) => { const o = gl[n]; if (typeof o !== 'function') return; const g = function () { const t = performance.now(); try { return o.apply(this, arguments); } finally { f(performance.now() - t, arguments); } }; D.w[n] = g; D.o[n] = Object.prototype.hasOwnProperty.call(gl, n) ? o : null; gl[n] = g; }, tex = (d, a) => { D.tx++; D.txms += d; const v = a[a.length - 1]; D.txb += v && v.byteLength ? v.byteLength : v && v.width ? v.width * v.height * 4 : 0; };
  wrap('getProgramParameter', d => { D.q++; D.qms += d; }); wrap('texImage2D', tex); wrap('texSubImage2D', tex); wrap('generateMipmap', d => { D.mm++; D.mmms += d; }); } catch (e) {} }
function blFd1() { const D = BLN.fd; if (!D || D.t1) return; try { const gl = renderer.getContext(); for (const n in D.w) if (gl[n] === D.w[n]) { if (D.o[n]) gl[n] = D.o[n]; else delete gl[n]; }  D.w = {}; D.o = {}; D.t1 = performance.now(); D.p1 = renderer.info.programs.length; } catch (e) {} }
const HK = { s: '', w: new Map(), to: 0, st: { used: 0, made: 0, off: 0 } }; 
const hkSig = () => HK.s || (HK.s = BUILD + '|' + Object.values(window.__splitN || {}).join()); 
const hkHash = t => { let a = 0x811c9dc5 | 0, b = 0x9747b28c | 0; for (let i = 0; i < t.length; i++) { a = Math.imul(a ^ t.charCodeAt(i), 16777619); b = Math.imul(b ^ t.charCodeAt(i), 0x5bd1e995); b ^= b >>> 15; } return (a >>> 0).toString(36) + '.' + (b >>> 0).toString(36); };
const KEEPV = (() => { let p = null; try { p = JSON.parse(localStorage.getItem('tp_keep_v') || 'null'); } catch (e) {} let old = false; try { old = !!(localStorage.getItem('tp_tut_done') || localStorage.getItem('sg_course') || localStorage.getItem('tp_mapc_b')); } catch (e) {} const c = { b: '', t: Date.now(), n: (p && p.n || 0) + 1, hk0: -1, hk: 0, mp0: -1, mp: 0 }, save = () => { try { c.b = BUILD; if (c.hk0 < 0 && window.__hkS) c.hk0 = window.__hkS.filter(r => r && r[0] !== 'bush').length; localStorage.setItem('tp_keep_v', JSON.stringify(c)); } catch (e) {} };  setTimeout(save, 0); return { prev: p, cur: c, old, save, est: null, pers: null }; })(); 
const HOLE_SIG = true; 
const SIG_ALL = !/[?&]nosigall\b/.test(location.search); 
const sigAllOf = (cid, n, k) => { const a = SIG_ALL && HOLE_SIG && window.__hks && window.__hks['*'], t = a && a[k] && a[k][cid], x = typeof t === 'string' && n >= 1 ? t.substr((n - 1) * 6, 6) : ''; return x.length === 6 && x !== '......' ? x : ''; }; 
const sigAllN = k => { const a = SIG_ALL && HOLE_SIG && window.__hks && window.__hks['*'], t = a && a[k]; let c = 0; if (t) for (const id in t) for (let i = 0; i + 6 <= t[id].length; i += 6) if (t[id].substr(i, 6) !== '......') c++; return c; }; 
const hkSigOf = (cid, n, k) => { const s = HOLE_SIG && window.__hks && window.__hks[cid + '-' + n]; if (!(s && s[k])) { const x = sigAllOf(cid, n, k); if (x) return 'r1.' + x; }  return s && s[k] ? 'r1.' + s[k] : hkSig(); }; 
function hkGet(cid, n, k) { if (!HOLE_KEEP) return null; const r = window.__hk && window.__hk[cid]; return r && r.n === n && r.sig === hkSigOf(cid, n, 'h') ? r[k] || null : null; }
function hkPut(cid, n, k, v, made) { 
  if (window.__hkP) window.__hkP(cid, n, k, v);  if (READ_KEEP && made && k === 'rd' && RDK.cur) RDK.cur.last = v;  if (!HOLE_KEEP || typeof indexedDB === 'undefined' || cid === 'tut' || cid === 'lab') return; HK.st[made ? 'made' : 'used']++; if (BOOT_LINE && BLN.hk.length < 26) BLN.hk.push(cid + ':' + n + ' ' + k + (made ? ' worked out' : ' kept') + ' @' + Math.round(performance.now()) + (made && !(window.__hk && window.__hk.at) ? (HK.fl ? ' (not an opening hole: none kept)' : ' (the kept ones not read yet)') : ''));  try { if (cid !== 'bush' && n !== NINE.first(cid)) return; } catch (e) {} 
  let w = HK.w.get(cid); if (!w || w.n !== n) HK.w.set(cid, w = { n, v: {}, d: false }); w.v[k] = v; if (made) w.d = true; clearTimeout(HK.to); HK.to = setTimeout(hkFlush, HOLE_KEEP.ms); }
function hkFlush() { const go = () => { const e = HK.w.entries().next(); if (e.done) { window.__hk = null; HK.fl = true;  return; } const [cid, w] = e.value; HK.w.delete(cid); HK.to = setTimeout(hkFlush, w.d ? HOLE_KEEP.gap : 0); if (!w.d) return;
    try { if (cid === 'bush') { const c = w.v.cv, o = new OffscreenCanvas(c.width, c.height), x = o.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0); w.v = { px: x.getImageData(0, 0, c.width, c.height).data }; } else if (!w.v.ht || !w.v.rw || !w.v.rd || w.n !== NINE.first(cid)) return;
      const rq = indexedDB.open('tp-hole', 1); rq.onupgradeneeded = () => { if (!rq.result.objectStoreNames.contains('h')) rq.result.createObjectStore('h'); }; rq.onsuccess = () => { const db = rq.result; try { const t = db.transaction(['h'], 'readwrite'); t.objectStore('h').put(Object.assign({ c: cid, n: w.n, sig: hkSigOf(cid, w.n, 'h') }, w.v), cid); t.onabort = t.onerror = () => db.close(); t.oncomplete = () => { db.close(); if (cid !== 'bush') { KEEPV.cur.hk++; KEEPV.save(); } };  } catch (x) { db.close(); } }; } catch (x) {} };
  if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 4000 }); else go(); }
const UNPACK = { ms: 3, n: 12, max: 2.5e6 };  
const UNP = { m: new Map(), cur: null, by: 0, st: { hit: 0, made: 0, saved: 0, f: 0, fk: '', w: 0, wk: '', ev: 0, peak: 0 } }; 
const unpDue = () => !!UNP.cur && performance.now() - UNP.cur.t0 > UNPACK.ms; 
const unpNow = () => UNP.cur ? UNP.cur.acc + performance.now() - UNP.cur.t0 : performance.now(); 
function unpDrop(k) { const e = UNP.m.get(k); if (e) { UNP.by -= e.by; UNP.m.delete(k); } }
function unpEnt(d) { 
  if (!UNPACK || !d.HOLE || !d.course || d.course === 'tut' || d.course === 'lab') return null; const k = d.course + '|' + d.HOLE.n, M = UNP.m; let e = M.get(k); if (e && (e.H !== d.H || e.G !== d.GREEN.poly || e.W !== d.WATER)) { unpDrop(k); e = null; }
  if (e) M.delete(k); else e = { H: d.H, G: d.GREEN.poly, W: d.WATER, by: 0, wg: null, rw: null, fk: undefined, dr: undefined, sh: undefined, t: { wg: 0, fk: 0, dr: 0, sh: 0 } }; M.set(k, e); return e; }
function unpAdd(e, by) {  e.by += by; UNP.by += by; if (UNP.cur) UNP.cur.made++; for (const k of [...UNP.m.keys()]) { if (UNP.by <= UNPACK.max && UNP.m.size <= UNPACK.n) break; if (UNP.m.get(k) === e) continue; unpDrop(k); UNP.st.ev++; } if (UNP.by > UNP.st.peak) UNP.st.peak = UNP.by; }
function unpHit(ms) { UNP.st.saved += ms || 0; if (UNP.cur) UNP.cur.hit++; }
function* unpMapG(A, f) { const O = []; for (let i = 0; i < A.length; i++) { if (i && unpDue()) yield; O.push(f(A[i], i)); } return O; } 
function unpWhy() { const S = UNP.st, f1 = x => (Math.round(x * 10) / 10).toFixed(1); return 'derived hole data (UNPACK): ' + S.hit + ' holes reused from this visit / ' + S.made + ' worked out, about ' + Math.round(S.saved) + ' ms saved; worst first slice ' + f1(S.f) + ' ms' + (S.fk ? ' (' + S.fk + ')' : '') + ', worst slice ' + f1(S.w) + ' ms' + (S.wk ? ' (' + S.wk + ')' : '') + '; kept now: ' + UNP.m.size + ' holes, ' + Math.round(UNP.by / 1024) + ' KB (most ' + Math.round(S.peak / 1024) + ' KB, ' + S.ev + ' dropped)'; }
const READ_KEEP = { wait: 2500, max: 3e6 };  
const RDK = { db: null, bad: false, full: false, open: 0, q: [], got: new Map(), w: [], wt: 0, cur: null, ua: '', why: '', log: [], st: { ask: 0, hit: 0, hitMs: 0, was: 0, made: 0, madeMs: 0, hk: 0, off: 0, late: 0, none: 0, old: 0, bad: 0, put: 0, by: 0, err: 0 } }; 
function rdkSig(cid, n) { const s = hkSigOf(cid, n, 'r'); return (s === hkSig() ? s + '|' + Object.values(window.__later || {}).join() : s) + '|' + (RDK.ua || (RDK.ua = hkHash(navigator.userAgent))); } 
function rdkOk(r) { return !!r && Array.isArray(r.a) && r.a.length === 4 && r.a[0] instanceof Float32Array && r.a[1] instanceof Float32Array && r.a[2] instanceof Float32Array && r.a[3] instanceof Uint8Array && Array.isArray(r.s) && r.s.length === 2 && r.s.every(x => x instanceof Float32Array && x.length % 6 === 0); }
function rdkSum(r) { let h = 0x811c9dc5 | 0; for (const x of r.a.concat(r.s)) { const u = x instanceof Uint8Array ? x : new Uint32Array(x.buffer, x.byteOffset, x.length); for (let i = 0; i < u.length; i++) h = Math.imul(h ^ u[i], 16777619); h = Math.imul(h ^ u.length, 16777619); } return h >>> 0; } 
function rdkDb(then) { 
  const K = RDK; if (K.db || K.bad) { then(K.db); return; } K.q.push(then); if (K.open) return; K.open = 1; const end = (db, why) => { K.db = db; if (!db) { K.bad = true; K.why = why || 'no store'; } const q = K.q; K.q = []; for (const f of q) try { f(db); } catch (e) {} };
  try { const rq = indexedDB.open('tp-read', 1); rq.onupgradeneeded = () => { if (!rq.result.objectStoreNames.contains('r')) rq.result.createObjectStore('r'); }; rq.onsuccess = () => { const db = rq.result; db.onversionchange = () => { try { db.close(); } catch (e) {} K.db = null; K.bad = true; K.why = 'store closed'; }; end(db); }; rq.onerror = () => end(null, 'store error'); rq.onblocked = () => end(null, 'store blocked'); } catch (e) { end(null, 'no store'); } }
function rdkAsk(cid, n) { 
  const K = RDK; try { if (!READ_KEEP || K.bad || typeof indexedDB === 'undefined' || !cid || cid === 'tut' || cid === 'lab') return; const key = cid + '|' + n; const was = K.got.get(key); if (!was) for (const k of [...K.got.keys()]) { if (K.got.size < 8) break; K.got.delete(k); }  if (was && was.s !== 'none') return;
    const w = K.w.find(x => x.key === key), sig = rdkSig(cid, n); if (w && w.rec.sig === sig) { K.got.set(key, { s: 'ok', rec: w.rec }); return; }  const e = { s: 'wait', rec: null }; K.got.set(key, e); K.st.ask++;
    rdkDb(db => { if (!db) { e.s = 'none'; return; } try { const g = db.transaction(['r'], 'readonly').objectStore('r').get(key); g.onsuccess = () => { const r = g.result; if (!r) e.s = 'none'; else if (r.sig !== sig) e.s = 'old'; else if (!rdkOk(r) || r.sum !== rdkSum(r)) e.s = 'bad'; else { e.rec = r; e.s = 'ok'; } }; g.onerror = () => { e.s = 'bad'; }; } catch (x) { e.s = 'bad'; } }); } catch (x) {} }
function rdkTake(cid, n) { 
  const K = RDK, key = cid + '|' + n, e = K.got.get(key); if (!e) return null; K.got.delete(key); if (e.s !== 'ok') { K.st[e.s === 'wait' ? 'late' : e.s]++; if (K.cur) K.cur.why = e.s === 'wait' ? 'late' : e.s; return null; } if (K.cur) K.cur.took = e.rec; return e.rec; }
function* rdkRun(g) { 
  const K = RDK, S = K.st, cid = CID, n = HOLE_N, me = { took: null, last: null, why: '' }; let ms = 0, r; for (;;) { K.cur = me; const t = performance.now(); try { r = g.next(); } finally { K.cur = null; } ms += performance.now() - t; if (r.done) break; yield r.value; }
  try { if (cid && cid !== 'tut' && cid !== 'lab') { const m1 = Math.round(ms * 10) / 10; let how; if (me.took && !me.last) { how = 'reused'; S.hit++; if (me.took.b && me.took.b !== BUILD) S.rel = (S.rel || 0) + 1;  S.hitMs += ms; S.was += me.took.ms || 0; } else if (!me.last) { how = 'opening'; S.hk++; } else { how = me.took ? 'no match' : me.why || 'new'; if (me.took) S.off++; S.made++; S.madeMs += ms; rdkPut(cid, n, me.last, m1); }
      if (K.log.length < 120) K.log.push(cid + ' ' + n + ' ' + how + ' ' + m1 + (how === 'reused' ? ' (was ' + (me.took.ms || '?') + (me.took.b && me.took.b !== BUILD ? ', from ' + me.took.b : '') + ')' : '')); } } catch (e) {} return r.value; }
function rdkPut(cid, n, rec, ms) { 
  const K = RDK; if (K.bad || K.full || typeof indexedDB === 'undefined' || !rdkOk(rec)) return; const by = rec.a.reduce((s, x) => s + x.byteLength, 0) + rec.s.reduce((s, x) => s + x.byteLength, 0); if (by > READ_KEEP.max) return;
  const key = cid + '|' + n; K.w = K.w.filter(x => x.key !== key); K.w.push({ key, by, rec: { sig: rdkSig(cid, n), b: BUILD , a: rec.a, s: rec.s, ms, t: Date.now() } }); if (!K.wt) K.wt = setTimeout(rdkIdle, READ_KEEP.wait); }
function rdkIdle() { const K = RDK, go = () => { K.wt = 0; const w = K.w[0]; if (!w) return; const next = () => { const i = K.w.indexOf(w); if (i >= 0) K.w.splice(i, 1); if (K.w.length && !K.wt) K.wt = setTimeout(rdkIdle, 400); }, no = why => { K.wt = 0; K.st.err++; K.full = true; K.why = why; K.w = []; }; K.wt = -1; 
    rdkDb(db => { if (!db) { K.wt = 0; K.w = []; return; } try { w.rec.sum = rdkSum(w.rec); const tx = db.transaction(['r'], 'readwrite'); tx.objectStore('r').put(w.rec, w.key); tx.oncomplete = () => { K.wt = 0; K.st.put++; K.st.by += w.by; next(); }; tx.onabort = tx.onerror = () => no('write refused (storage full?)'); } catch (x) { no('write failed'); } }); };
  if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 4000 }); else setTimeout(go, 0); }
function rdkWhy() { const S = RDK.st, r = Math.round; 
  return `\nputt-read grids kept (READ_KEEP): ${S.hit} reused (${S.rel || 0} of them worked out under an EARLIER release) in ${r(S.hitMs)} ms (working them out took ${r(S.was)} ms here: ${r(S.was - S.hitMs)} ms saved), ${S.made} worked out in ${r(S.madeMs)} ms, ${S.off} didn't match, ${S.hk} opening holes' from the hole numbers · not reused: ${S.none} not on the device, ${S.old} ${sigAllN('r') ? "with another fingerprint (the hole's grid changed in a release, kept before v2.80, or another browser)" : 'from another release or browser'}, ${S.late} not back in time, ${S.bad} unreadable · written now: ${S.put} (${r(S.by / 1024)} KB)${RDK.w.length ? ', ' + RDK.w.length + ' waiting' : ''}${RDK.why ? ' · store: ' + RDK.why : ''} · signed ${sigAllN('r') ? 'per hole by the result (SIG_ALL: ' + sigAllN('r') + " holes' fingerprints in this release; ?nosigall = by the build)" : SIG_ALL ? 'by the build (this release has no per-hole fingerprints: tools/hk_sig.js was not run)' : 'by the build (?nosigall)'}${RDK.log.length ? '\n  each (ms of script): ' + RDK.log.join(' · ') : ''}`; }
const MAP_READY_ALL = true; 
const MAPS_OFF = false;  
const MAP_READY = (() => { try { if (MAPS_OFF) { sessionStorage.removeItem('tp_maps'); sessionStorage.removeItem('tp_astc'); return false; } if (/[?&]nomaps\b/.test(location.search)) { sessionStorage.removeItem('tp_maps'); return false; } if (/[?&]maps\b/.test(location.search)) sessionStorage.setItem('tp_maps', '1'); return MAP_READY_ALL || sessionStorage.getItem('tp_maps') === '1'; } catch (e) { return MAP_READY_ALL; } })() ? { wait: 20000, boot: 2000, mb: 300, home: true  } : null;   
const MAP_READY_LIST = {"countydown":{"1":"8ff1453bb2","2":"b64e199519","3":"bd79cd5657","4":"8e2c59f042","5":"7d28cbfa3b","6":"32918bcf5c","7":"1f2274b673","8":"fd39e2303c","9":"a618c0be1b","10":"a16d4aa0b6","11":"6253915fd2","12":"da6e756b25","13":"af7ac57ba2","14":"6fefc0a86f","15":"52d75e3e6a","16":"528ab56948","17":"5fc8f160d9","18":"f13ee839d4"},"hunt":{"1":"09a88edbe2","2":"776fc39c82","3":"560561d68d","4":"13afc7d9ba","5":"1ecd81ab90","6":"1bc516db12","7":"841f0b98b2","8":"115b9a5671","9":"6bd5748f6b"},"osler":{"1":"0511e56667","2":"256309936f","3":"62acea2d28","4":"c463e5dbd8","5":"a11599cd5c","6":"cbaf095b84","7":"d7d7bc2f77","8":"37ad118783","9":"13ea0ef6c5","10":"6b95a42b5f","11":"e50b25bc76","12":"bf908c65c2","13":"c43340f4fa","14":"1b869eef90","15":"bf43a4b9be","16":"2ed80b3bae","17":"43d0d2f725","18":"42a5ca6bf8"},"riviera":{"1":"3a9a10e4d5","2":"0ad1749670","3":"03759c1d61","4":"33489fb053","5":"b62eb24859","6":"fc10f3c78f","7":"80ef862b1b","8":"4626725d25","9":"08530a08ed","10":"c3ed10d67c","11":"c572fe057b","12":"a2a5ba3405","13":"90c3bd74b1","14":"41f9700019","15":"4838ffa779","16":"fa0856bcc3","17":"e1af6bc7ce","18":"8235b16693"},"pinevalley":{"1":"04e7006091","2":"3d54a61494","3":"c1564c4fb1","4":"b904ebeb7e","5":"1b1d88b165","6":"f1c18a752e","7":"610fe2edd1","8":"b02d1b7bc0","9":"f6eac87edf","10":"1cb312cf6d","11":"8576b6331d","12":"6ed41ac143","13":"99ea259b93","14":"76d425729a","15":"4ba4f7497b","16":"7cca43d619","17":"d0c1bf6485","18":"248627c09e"},"augusta":{"1":"b21a012ae2","2":"2a2497f39b","3":"a4d6843b8d","4":"858fa043ce","5":"5f7546623c","6":"79133f682d","7":"9c43462e79","8":"12856973e5","9":"ec2705a721","10":"7d64497761","11":"eb76ca7f0d","12":"588419df3a","13":"3ed608418d","14":"d91c216d32","15":"d1e64e9e27","16":"5a177b5781","17":"3ae6350b56","18":"c2a0efb098"}}; 
const STORE_RACE = { min: 250 }; 
const MAPC_PM0 = (() => { try { return STORE_RACE ? +localStorage.getItem('tp_mapc_pm') || 0 : 0; } catch (e) { return 0; } })(); 
const PLAY_REDEAL = true; 
const QUICK_WARM = { n: 10 }; 
const DIAL_ZONE = true; 
const GHOST_WARM = true; 
const TUFT_KEEP = { mb: 12, wait: 1500, check: /[?&]tuftcheck\b/.test(location.search) };  
const FESC_WARM = true; 
const CARD_KEEP = !/[?&]nocardkeep\b/.test(location.search) ? { mb: 80, px: 131072, wait: 400 } : null; 
const CARD_BOOT = CARD_KEEP ? { late: true } : null;  
const CARD_CPU = true; 
const SLICE_FINE = { ms: 3 }; 
const CD_BACK_SLICE = 200; 
const READ_APP = 0; 
const READ_AIR = true; 
