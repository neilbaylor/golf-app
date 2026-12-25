#!/usr/bin/env node
/* order_sim.js (v2.86, NEXT_CATCH): a deterministic replay of HOLESYS.tick's budget rules on made-up 90 Hz rounds, to compare policies before a tablet run.
   NOT a measurement: this machine has no graphics chip. The frame model is: frame time = the game's own script (drawn per view from the tablets' ?prof view tables:
   js avg / p95) + the build's slice + the rest of the frame (drawing, the browser: `rest` ms, plus spikes at a rate set so the round's late frames match the report's
   with no build at all). A frame over one refresh (11.1 ms) is late. Same random numbers for every policy (seeded per frame), so differences are the policy's.
   The build's budget goes by the frame's whole main-thread work as HOLESYS measures it (script + drawing calls: `draw` ms on top of the table's js), and a slice is
   at least one build step long (steps drawn around 2.2 ms): `draw` is set per device so that v2.85's rule gives what the reports show (Mali: ~165 of a hole's ~1800
   frames building, ~540 ms; Adreno: ~130, ~500 ms).
   A hole: fly-over 2.5 s (skipped), then tee and approach (aim with a finger down 2.2 s, swing 0.8 s, flight 4 s each), then the putt (aim 1.5 s, roll 1.5 s, card 1 s),
   padded with flight-like frames to HOLE s. Usage: node tools/perf/order_sim.js [HOLE=20] [holes=400] */
const HOLE = +(process.argv[2] || 20), NH = +(process.argv[3] || 400), IV = 1000 / 90;
const DEV = { /* per view: [js avg, js p95]; need: the build's script ms, gpu: its trip to the chip (steps, ms each); late0: late share with no build */
  mali: { v: { flyover: [4.8, 7.0], aim: [5.2, 8.5], swing: [4.6, 7.8], flight: [3.3, 4.7], putt: [4.0, 8.7] }, need: 560, gpu: [60, 1.2], late0: .012, draw: +(process.env.DRAW_MALI || 1.8) },
  adreno: { v: { flyover: [4.7, 7.3], aim: [5.8, 11.5], swing: [5.5, 10.5], flight: [3.6, 5.4], putt: [5.0, 9.7] }, need: 850, gpu: [60, 1.6], late0: .07, draw: +(process.env.DRAW_ADRENO || 1.6) } };
const POL = { 'v2.85': {}, 'busyfloor=2': { floor: 2 }, 'catchup=2': { catch: 2 }, 'catchup=3': { catch: 3 }, 'catchup=2 no guard (b)': { catch: 2, nog: true } };
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const gauss = R => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.283185 * R());
function script() { const S = [], add = (v, s, cls) => { for (let t = 0; t < s * 1000; t += IV) S.push([v, cls]); }; /* cls: p protected, b BUILD_BUSY's, f fly-over's first 0.8 s */
  add('flyover', .8, 'p'); add('flyover', 1.7, 'b'); for (let k = 0; k < 2; k++) { add('aim', 2.2, 'p'); add('swing', .8, 'p'); add('flight', 4, 'b'); } add('aim', 1.5, 'p'); add('putt', 1.5, 'g'); add('putt', 1, 'g'); while (S.length * IV < HOLE * 1000) S.splice(Math.floor(S.length * .6), 0, ['flight', 'b']); return S; }
function run(dn, pn, rest) { const D = DEV[dn], P = POL[pn], S = script(), R = rng(12345), spikeP = calib(D, S, rest);
  const FB = { own: [3, 3, 3, 3], oi: 0, scale: 1, hold: 0 }, AB = [[0, 0], [0, 0], [0, 0]]; let cx = 0, built = 0, late = { p: 0, b: 0, g: 0, f: 0 }, n = { p: 0, b: 0, g: 0, f: 0 }, bgms = 0, waits = [], wasBuilt = true, raised = 0, prevLate = false, pc = -1, bf = 0;
  for (let h = 0; h < NH; h++) { let left = D.need, gl = D.gpu[0], t = 0, got = 0; const sw = wasBuilt || (P.catch && true) ? 1500 : 4000;
    for (let i = 0; i < S.length; i++) { const [v, cls] = S[i], m = D.v[v], sg = Math.log(m[1] / m[0]) / 1.645 * 1.25, mu = Math.log(m[0]) - sg * sg / 2, own = Math.exp(mu + sg * gauss(R)) + D.draw, spike = R() < spikeP ? 4 + R() * 14 : 0, stepR = R(), stp = Math.min(8, 2.2 * Math.exp(.6 * gauss(R)));
      /* fbStart: the frame before */ if (FB.hold > 0) FB.hold--; if (prevLate) { FB.scale = Math.max(.125, FB.scale * .5); } else FB.scale = Math.min(1, FB.scale + .05); if (pc >= 0) { AB[pc][0]++; if (prevLate) AB[pc][1]++; if (AB[pc][0] > 600) { AB[pc][0] /= 2; AB[pc][1] /= 2; } } pc = cls === 'b' || cls === 'g' ? 0 : -1;
      let b = 0; const ownMax = Math.max(...FB.own), bz = cls === 'b' || cls === 'g';
      if ((left > 0 || gl > 0) && bz && t >= sw) { const gpu = left <= 0; if (!(gpu && t < 4000)) { let bud = FB.hold > 0 ? 0 : Math.min((.5 * IV - ownMax) * FB.scale, .5 * IV), fl = 0;
            if (P.floor && !gpu && v === 'flight' && FB.scale >= 1 && FB.hold <= 0) bud = Math.max(bud, P.floor);
            if (cls === 'g') bud = Math.max(bud, .8 * IV - ownMax); /* BUILD_DEADLINE */
            if (P.catch && !gpu && FB.hold <= 0 && FB.scale >= .7) { if (!P.nog && AB[2][0] >= 60 && AB[2][1] / AB[2][0] > (AB[0][0] > 50 ? AB[0][1] / AB[0][0] : 0) + .02) { if (++cx % 300 === 0) { AB[2][0] /= 2; AB[2][1] /= 2; } } else { const u = cls === 'g' ? 1 : Math.min(1, Math.max(0, (t / 20000 - .3) / .7)); if (u > 0) { const f = Math.max(1, P.catch * u); if (f > bud) { bud = f; fl = 1; } } } }
            if (bud >= .5) { if (gpu) { b = D.gpu[1]; gl--; } else { b = Math.min(left, Math.max(stp, bud * (.75 + .5 * stepR))); /* (one step at least; then steps while they fit) */ bf++; left -= b; } got += b; pc = fl ? 2 : 1; if (fl) raised++; } } }
      const tot = own + b + rest + spike, lt = tot > IV; prevLate = lt; FB.own[FB.oi = (FB.oi + 1) & 3] = own; n[cls]++; if (lt) late[cls]++; t += lt ? Math.ceil(tot / IV) * IV : IV; }
    wasBuilt = left <= 0 && gl <= 0; if (wasBuilt) built++; else waits.push(Math.round((left + gl * D.gpu[1]) / 7 * IV)); bgms += got; }
  const lr = k => (100 * late[k] / n[k]).toFixed(2); return { built: built + '/' + NH, bg: Math.round(bgms / NH), wait: waits.length ? Math.round(waits.reduce((a, x) => a + x, 0) / waits.length) : 0, lateB: lr('b'), lateG: lr('g'), lateP: lr('p'), raised: Math.round(raised / NH), bf: Math.round(bf / NH), ab: AB.map(a => a[0] ? (100 * a[1] / a[0]).toFixed(1) : '-').join('/') }; }
const CAL = {}; function calib(D, S, rest) { const k = JSON.stringify([D.late0, rest]); if (CAL[k] !== undefined) return CAL[k]; let lo = 0, hi = .3; for (let it = 0; it < 18; it++) { const p = (lo + hi) / 2, R = rng(777); let l = 0, c = 0; for (let r = 0; r < 20; r++) for (const [v] of S) { const m = D.v[v], sg = Math.log(m[1] / m[0]) / 1.645 * 1.25, mu = Math.log(m[0]) - sg * sg / 2, own = Math.exp(mu + sg * gauss(R)) + D.draw, sp = R() < p ? 4 + R() * 14 : 0; c++; if (own + rest + sp > IV) l++; } if (l / c > D.late0) hi = p; else lo = p; } return CAL[k] = (lo + hi) / 2; }
console.log(`order_sim: ${NH} holes of ${HOLE} s at 90 Hz (a model, not a measurement)`);
for (const dn in DEV) for (const rest of [1, 2.5]) { console.log(`\n${dn}: build needs ${DEV[dn].need} ms of script + ${DEV[dn].gpu[0]} chip steps; drawing calls ${DEV[dn].draw} ms, the rest of a frame ${rest} ms; late with no build ${(100 * DEV[dn].late0).toFixed(1)}%`);
  console.log('  policy'.padEnd(26) + 'built in time  build fr/hole  bg ms/hole  wait ms when not  late% moving  late% on green  late% protected  raised fr/hole  late% after plain/built/raised');
  for (const pn in POL) { const r = run(dn, pn, rest); console.log('  ' + pn.padEnd(24) + String(r.built).padStart(11) + String(r.bf).padStart(14) + String(r.bg).padStart(12) + String(r.wait).padStart(16) + String(r.lateB).padStart(14) + String(r.lateG).padStart(16) + String(r.lateP).padStart(17) + String(r.raised).padStart(16) + '   ' + r.ab); } }
