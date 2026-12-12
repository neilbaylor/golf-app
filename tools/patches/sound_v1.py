# sound_v1 (Neil 11 Dec: "Refine our in game sounds. I don't love the wind one currently. It seems a bit loud relatively. Refine all and maybe add some too.")
# Every change sits behind its own flag in gm-shot.js (next to the other SND_* switches); each flag's comment says what false/null restores.
#   WIND_SOFT    the gust through the pines redone: quieter, darker (no white hiss), smooth swell, follows the wind's mph; not during ball flight; built in idle time
#   LEAVES_SOFT  the leaf rustle a little quieter and less "static"
#   BIRD_BAL     the seven birds evened out (the trill was ~9 dB under the chickadee)
#   LAND_PHONE   the soft landings (fairway, rough, green, fringe) get a short mid-range knock so a phone speaker hears them
#   SND_BAL      level fixes: putt up, bunker strike down, water splash down, lip-out up
#   HONK_NASAL   the goose honk gets a second, nasal formant (less buzzy)
#   Proposals, all OFF: SND_ROLL (the putt rolling on the green), SND_ZIP (the ball leaving a full swing), SND_TEE (the tee peg on a tee shot)
# Run from the repo root: python3 tools/patches/sound_v1.py, then python3 tools/build.py
import sys

def sub(s, a, b, n=1, what=''):
    c = s.count(a)
    assert c == n, f'{what}: expected {n}, found {c}: {a[:90]!r}'
    return s.replace(a, b)

# ---------------- flags (gm-shot.js) ----------------
P = 'src/js/gm-shot.js'; s = open(P, encoding='utf-8').read()
a = "const SND_TOGGLE = true; /* undo switch: the speaker buttons (home screen top-right, beside full screen; and in the in-game Home dialog). Remembered; default on */"
FLAGS = r"""
const WIND_SOFT = { lvl: .032, air: .05, idle: true }; /* sound_v1 (Neil 11 Dec, "I don't love the wind one... a bit loud relatively"): the gust through the pines redone. It was white-ish hiss (flat from 500 Hz to 8 kHz) in 0.4 s steps; now the noise goes through two low-passes (energy under ~1 kHz, the cutoff opening with the gust, a soft resonance for a voice), the 2-3 kHz needle hiss is only a faint air at the gust's peak, and the swell and ease are smooth (raised cosine plus two slow sways). Tied to the wind: level (lvl at 16 mph, about half at 2 mph), brightness and how often a gust is heard (30% to 75% of the game's gusts) follow the hole's mph; the occasional gust on its own uses the current mph and none under 3 mph. Not heard while the ball is in the air. idle: built in an idle moment, not in the frame. null = as v875 */
const LEAVES_SOFT = { g: .65, f0: 2800, f1: 4200, q: .7 }; /* sound_v1: the leaf rustle (the commonest nature layer) at g x its level (about -4 dB), centred lower (f0-f1 Hz, was 3500-5000) and a little narrower (q, was .5): leaves, less static. null = as v875 */
const BIRD_BAL = { chick: .85, trill: 1.6, sparrow: 1.25, towhee: 1.15 }; /* sound_v1: the seven birds evened out (one level each, measured: the trill was ~9 dB under the chickadee): each bird's level x this (the rest x1). null = as v875 */
const LAND_PHONE = { g: 1.1, f: 640 }; /* sound_v1: the soft landings (fairway, rough, green, fringe) are almost all under 300 Hz, which a phone speaker doesn't play (about -10 dB on a phone): each gets a short knock at about f Hz (g: its level) so the thud reads on a phone; headphones barely change. null = as v875 */
const SND_BAL = { putt: 1.4, sand: .72, water: .72, lip: 1.4 }; /* sound_v1: level fixes, each x this: the putter's tock (was under a distant bird), the bunker blast (was louder than a 7 iron), the water splash (the loudest landing by 7 dB) and the lip-out (12 dB under the cup). null = as v875 */
const HONK_NASAL = { f: 2300, g: .5 }; /* sound_v1: the goose honk gets a second, nasal formant (band at f Hz, level g) beside the 950 Hz one: more goose, less buzz. null = as v875 */
const SND_ROLL = false; /* sound_v1 PROPOSAL (off): a putt's soft roll on the green, a low rumble following the ball's speed until it stops or drops (scheduled once at the stroke, no per-frame work). true = on */
const SND_ZIP = false; /* sound_v1 PROPOSAL (off): a full swing's ball leaving, a short airy "zip" falling away after the strike (good contact only; built a task after the strike, like the flame). true = on */
const SND_TEE = false; /* sound_v1 PROPOSAL (off): a tee shot with a wood: the tee peg's tiny wooden tick and its little tumble in the grass (built a task after the strike). true = on */"""
s = sub(s, a, a + FLAGS, what='flags')
open(P, 'w', encoding='utf-8').write(s)

# ---------------- the sound module (gm-scenery.js) ----------------
P = 'src/js/gm-scenery.js'; s = open(P, encoding='utf-8').read()

# SND_BAL: putt and bunker strike levels
s = sub(s, "x = vox(c, o, .7 + .3 * a, 0, 0);", "x = vox(c, o, (.7 + .3 * a) * (SND_BAL && SND_BAL.putt || 1), 0, 0); /* SND_BAL */", what='putt')
s = sub(s, "const a = .55 + .45 * Math.min(1, P), x = vox(c, o, 1.25 * a, 0, 0);", "const a = .55 + .45 * Math.min(1, P), x = vox(c, o, 1.25 * a * (SND_BAL && SND_BAL.sand || 1), 0, 0); /* SND_BAL */", what='sand strike')

# SND_BAL: water splash; LAND_PHONE: soft landings
s = sub(s, "    if (L === 'water') { /* a splash: a slap, the body of the splash, a bubble and a few droplets falling back */\n",
        "    if (L === 'water') { /* a splash: a slap, the body of the splash, a bubble and a few droplets falling back */\n      if (SND_BAL && SND_BAL.water) s *= SND_BAL.water; /* SND_BAL */\n", what='water')
s = sub(s, "      nz(c, o, t, 'bandpass', 2300, 0, 1.5, .12 * s, .0003, .012);\n      return;",
        "      nz(c, o, t, 'bandpass', 2300, 0, 1.5, .12 * s, .0003, .012);\n      if (LAND_PHONE) nz(c, o, t, 'bandpass', LAND_PHONE.f * 1.15, LAND_PHONE.f * .8, .8, LAND_PHONE.g * s, .0006, .04); /* LAND_PHONE: a phone-speaker knock */\n      return;", what='green')
s = sub(s, "nz(c, o, t + .006, 'bandpass', 2800, 0, .7, .04 * s, .01, .08); return; }",
        "nz(c, o, t + .006, 'bandpass', 2800, 0, .7, .04 * s, .01, .08); if (LAND_PHONE) nz(c, o, t, 'bandpass', LAND_PHONE.f, LAND_PHONE.f * .75, .8, LAND_PHONE.g * .9 * s, .0008, .05); /* LAND_PHONE */ return; }", what='fringe')
s = sub(s, "    else nz(c, o, t + .004, 'bandpass', [0, 3000, 2600][rough], 1900, .6, [0, .07, .08][rough] * s, .012, [0, .14, .2][rough]);\n  }",
        "    else nz(c, o, t + .004, 'bandpass', [0, 3000, 2600][rough], 1900, .6, [0, .07, .08][rough] * s, .012, [0, .14, .2][rough]);\n    if (LAND_PHONE) nz(c, o, t, 'bandpass', LAND_PHONE.f * [1, .9, .8][rough], LAND_PHONE.f * [.75, .7, .65][rough], .8, LAND_PHONE.g * [1, .8, .6][rough] * s, .001, [.05, .055, .06][rough]); /* LAND_PHONE: fairway / rough / deep: a phone-speaker knock, softer in the rough */\n  }", what='fairway')

# SND_BAL: lip-out
s = sub(s, "function lip(c, o, t, s) { nz(", "function lip(c, o, t, s) { if (SND_BAL && SND_BAL.lip) s *= SND_BAL.lip; /* SND_BAL */ nz(", what='lip')

# BIRD_BAL
s = sub(s, "  function bird(c, o, t, kind, pan, vol) {\n", "  function bird(c, o, t, kind, pan, vol) {\n    if (BIRD_BAL && BIRD_BAL[kind]) vol *= BIRD_BAL[kind]; /* BIRD_BAL: the birds evened out */\n", what='bird')

# LEAVES_SOFT
s = sub(s, "const d = rr(1.6, 3), n = d * 80 | 0, cv = new Float32Array(n), lv = rr(.05, .08),",
        "const d = rr(1.6, 3), n = d * 80 | 0, cv = new Float32Array(n), lv = rr(.05, .08) * (LEAVES_SOFT ? LEAVES_SOFT.g : 1),", what='leaves lv')
s = sub(s, "b.type = 'bandpass'; b.frequency.value = rr(3500, 5000); b.Q.value = .5; A.gain.setValueCurveAtTime(cv, t, d);",
        "b.type = 'bandpass'; b.frequency.value = LEAVES_SOFT ? rr(LEAVES_SOFT.f0, LEAVES_SOFT.f1) : rr(3500, 5000); b.Q.value = LEAVES_SOFT ? LEAVES_SOFT.q : .5; A.gain.setValueCurveAtTime(cv, t, d); /* LEAVES_SOFT */", what='leaves band')

# WIND_SOFT: the new gust, plus honkAt / extra / roll helpers, before nature()
HELPERS = r"""  function windSoft(c, o, t, pan, p) { /* WIND_SOFT: a gust through the pines: low-passed noise (two in a row, the cutoff opening with the gust), a faint air on top only at the peak, one smooth envelope; level and brightness from the mph */
    const W = WIND_SOFT, mph = p && p.mph != null ? p.mph : 8, w = K((mph - 2) / 14, 0, 1), dur = p && p.dur || rr(1.5, 3.5), up = 1.6 + .6 * R(), dn = 2.6 + .8 * R(), L = up + dur + dn;
    const lvl = W.lvl * (.5 + .5 * w), P = plGet(c, o, lvl, pan), x = P ? P.x : vox(c, o, lvl, 0, pan), src = loopNoise(c, t, t + L); /* BIRD_POOL: x and E */
    const E = P ? P.g : c.createGain(), l1 = c.createBiquadFilter(), l2 = c.createBiquadFilter(), ab = c.createBiquadFilter(), ag = c.createGain();
    const n = Math.max(8, L * 30 | 0), ev = new Float32Array(n), fq = new Float32Array(n), ai = new Float32Array(n), p1 = rr(1.6, 2.6), p2 = rr(.7, 1.1), q1 = R() * 6.283, q2 = R() * 6.283, f0 = 240 + 80 * w, f1 = 560 + 520 * w, am = W.air * (.4 + .6 * w);
    for (let i = 0; i < n; i++) { const u = i / (n - 1) * L, e = u < up ? .5 - .5 * Math.cos(Math.PI * u / up) : u < up + dur ? 1 : .5 + .5 * Math.cos(Math.PI * Math.min(1, (u - up - dur) / dn)), m = e * (1 + .16 * Math.sin(6.283 * u / p1 + q1) + .08 * Math.sin(6.283 * u / p2 + q2)); ev[i] = m; fq[i] = f0 + (f1 - f0) * Math.min(1, m); ai[i] = am * m * m; }
    ev[0] = ev[n - 1] = ai[0] = ai[n - 1] = 0;
    l1.type = l2.type = 'lowpass'; l1.Q.value = 1.1; l2.Q.value = .5; l1.frequency.setValueCurveAtTime(fq, t, L); l2.frequency.setValueCurveAtTime(fq, t, L);
    ab.type = 'bandpass'; ab.frequency.value = rr(2400, 3200); ab.Q.value = .8; ag.gain.setValueCurveAtTime(ai, t, L);
    src.connect(l1); l1.connect(l2); l2.connect(E); src.connect(ab); ab.connect(ag); ag.connect(E); if (!P) E.connect(x);
    E.gain.setValueCurveAtTime(ev, t, L); if (P) P.free = t + L + .3;
    return L;
  }
  function honkAt(c, o, t, v, lp, pan) { /* a goose's "ha-ronk" (TUT_SCENE / GEESE_ROAM): a buzzy tone through a nasal band; HONK_NASAL: and a second, higher one */
    const x = vox(c, o, v, lp, pan);
    const s = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(); s.type = 'sawtooth'; f.type = 'bandpass'; f.frequency.value = 950; f.Q.value = 3.5; s.connect(f); f.connect(g); g.connect(x);
    if (HONK_NASAL) { const f2 = c.createBiquadFilter(), g2 = c.createGain(); f2.type = 'bandpass'; f2.frequency.value = HONK_NASAL.f; f2.Q.value = 5; g2.gain.value = HONK_NASAL.g; s.connect(f2); f2.connect(g2); g2.connect(g); }
    const F = s.frequency, A = g.gain, f0 = rr(330, 390); A.setValueAtTime(0, t);
    const note = (t0, a, b, d, v) => { F.setValueAtTime(a, t0); F.exponentialRampToValueAtTime(b, t0 + d); A.setValueAtTime(0, t0); A.linearRampToValueAtTime(v, t0 + .025); A.setValueAtTime(v, t0 + d - .05); A.linearRampToValueAtTime(0, t0 + d); };
    note(t, f0 * .85, f0, .09, .5); note(t + .1, f0 * 1.05, f0 * .9, .2, .8); s.start(t); s.stop(t + .34);
  }
  function extra(c, o, t, s, force) { /* SND_TEE / SND_ZIP (proposals): built a task after the strike; times never in the past */
    const m = s.mode || 'full', full = m === 'full' || m === 'power', q = K(s.q ?? 1, 0, 1), a = .48 + .52 * Math.min(1, K(s.p ?? 1, 0, 1.15)), T = d => Math.max(t + d, c.currentTime + .004);
    if ((SND_TEE || force === true || force === 'tee') && full && s.lie === 'tee' && (s.wood || (s.club ?? 6) <= 3)) { /* the tee peg: a tiny wooden tick, then it tumbles in the grass a few feet away */
      const x = vox(c, o, 2.5, 0, rr(-.2, .2)); nz(c, x, T(.008), 'bandpass', 2300, 0, 6, .3, .0004, .02); tone(c, x, T(.008), 1750, 1600, .035, .0005, .025);
      const tl = T(rr(.38, .55)); nz(c, x, tl, 'bandpass', 2900, 0, 4, .09, .0004, .012); nz(c, x, tl + rr(.09, .14), 'bandpass', 3200, 0, 4, .04, .0004, .01);
    }
    if ((SND_ZIP || force === true || force === 'zip') && full && q > .45 && s.lie !== 'sand') { /* the ball leaving: an airy zip falling away over ~0.7 s */
      const x = vox(c, o, 1.4, 0, 0); nz(c, x, T(.012), 'bandpass', 4200, 1500, 2, .055 * a * q, .04, .7); nz(c, x, T(.012), 'bandpass', 950, 520, 1, .03 * a * q, .05, .45);
    }
  }
  function roll(c, o, t, S) { /* SND_ROLL (proposal): the putt rolling, a soft low rumble that follows the ball's speed (the roll plays back x2.7), until it stops or drops */
    const P = S.gnd.pts, sp = S.putt ? 2.7 : 1.25; let te = P[P.length - 1].t; for (const e of S.gnd.events) if (e.type === 'holed' || e.type === 'water') { te = Math.min(te, e.t); break; }
    const L = te / sp; if (L < .15 || P.length < 2) return; const n = Math.max(4, L * 40 | 0), g = new Float32Array(n), f = new Float32Array(n); let j = 1;
    for (let i = 0; i < n; i++) { const u = i / (n - 1) * te; while (j < P.length - 1 && P[j].t < u) j++; const a = P[j - 1], b = P[j], v = Math.hypot(b.x - a.x, b.z - a.z) / Math.max(1e-4, b.t - a.t), k = K(v / 4, 0, 1); g[i] = Math.pow(k, .7) * Math.min(1, i / 3); f[i] = 260 + 700 * k; }
    g[n - 1] = 0;
    const x = vox(c, o, .042, 0, 0), src = loopNoise(c, t, t + L), b = c.createBiquadFilter(), A = c.createGain(); b.type = 'lowpass'; b.Q.value = 1.4; b.frequency.setValueCurveAtTime(f, t, L); A.gain.setValueCurveAtTime(g, t, L); src.connect(b); b.connect(A); A.connect(x);
  }
  function rollS(r) { /* (render only) a putt that starts at v0 yd/s and slows at dec yd/s/s, as rollPutt would hand it over */
    const pts = [], T = r.v0 / r.dec; for (let u = 0; u <= T + 1e-9; u += 1 / 120) pts.push({ t: u, x: r.v0 * u - .5 * r.dec * u * u, y: 0, z: 0 }); return { putt: true, gnd: { pts, events: r.holed ? [{ t: T * .97, type: 'holed' }] : [] } };
  }
"""
a = "  function nature(c, o, t, kind, pan, p) { /* returns its length (s) */\n    if (kind === 'wind') {"
s = sub(s, a, HELPERS + "  function nature(c, o, t, kind, pan, p) { /* returns its length (s) */\n    if (kind === 'wind' && WIND_SOFT) return windSoft(c, o, t, pan, p); /* WIND_SOFT */\n    if (kind === 'wind') {", what='nature')

# WIND_SOFT: the occasional gust on its own uses the current mph (none under 3 mph)
s = sub(s, "['wind', SND_WIND && performance.now() - gustT > 40000, 1]", "['wind', SND_WIND && performance.now() - gustT > 40000 && !(WIND_SOFT && G.wind && G.wind.mph < 3), 1]", what='NAT')
s = sub(s, "nature(ac, bus, ac.currentTime + .05, k[0], rr(-.7, .7), null); N.nature++;",
        "nature(ac, bus, ac.currentTime + .05, k[0], rr(-.7, .7), WIND_SOFT && k[0] === 'wind' ? { mph: G.wind ? G.wind.mph : 8 } : null); N.nature++; /* WIND_SOFT: at the wind's own mph */", what='natTick')

# WIND_SOFT: the game's gusts: how often by mph, none in flight, built in idle time
a = "if (!SND_NATURE || !SND_WIND || !ac || !on || document.hidden || !playing() || ac.state !== 'running' || R() > .75) return; gustT = performance.now(); N.gust++; nature(ac, bus, ac.currentTime + .05, 'wind', rr(-.5, .5), { dur, mph });"
b = ("if (!SND_NATURE || !SND_WIND || !ac || !on || document.hidden || !playing() || ac.state !== 'running' || (WIND_SOFT && G.view === 'flight') || R() > (WIND_SOFT ? K(.25 + (mph || 0) / 24, .3, .75) : .75)) return; gustT = performance.now(); N.gust++; const pan = rr(-.5, .5); /* WIND_SOFT: 30-75% of gusts by mph, none while the ball is in the air */"
     " if (WIND_SOFT && WIND_SOFT.idle) { const f = () => { try { if (on && ac && ac.state === 'running' && !document.hidden) nature(ac, bus, ac.currentTime + .05, 'wind', pan, { dur, mph }); } catch (e) {} }; if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 400 }); else setTimeout(f, 0); } /* WIND_SOFT.idle: out of the frame */"
     " else nature(ac, bus, ac.currentTime + .05, 'wind', pan, { dur, mph });")
s = sub(s, a, b, what='gust')

# the honk through honkAt (same samples with HONK_NASAL null)
a = """go((c, o, t) => { N.honk = (N.honk || 0) + 1; const x = vox(c, o, .3 * w.g * (k || 1), Math.min(w.lp || 4200, 4200), w.pan);
        const s = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(); s.type = 'sawtooth'; f.type = 'bandpass'; f.frequency.value = 950; f.Q.value = 3.5; s.connect(f); f.connect(g); g.connect(x);
        const F = s.frequency, A = g.gain, f0 = rr(330, 390); A.setValueAtTime(0, t);
        const note = (t0, a, b, d, v) => { F.setValueAtTime(a, t0); F.exponentialRampToValueAtTime(b, t0 + d); A.setValueAtTime(0, t0); A.linearRampToValueAtTime(v, t0 + .025); A.setValueAtTime(v, t0 + d - .05); A.linearRampToValueAtTime(0, t0 + d); };
        note(t, f0 * .85, f0, .09, .5); note(t + .1, f0 * 1.05, f0 * .9, .2, .8); s.start(t); s.stop(t + .34); }); },"""
s = sub(s, a, "go((c, o, t) => { N.honk = (N.honk || 0) + 1; honkAt(c, o, t, .3 * w.g * (k || 1), Math.min(w.lp || 4200, 4200), w.pan); }); }, /* (honkAt: the honk itself, also used by render) */", what='honk')

# proposals' hooks: the strike's extras a task later; SND.roll
a = "strike(s) { if (!SND_STRIKE) return; quench(fireH, ac ? ac.currentTime : 0); go((c, o, t) => { N.strike++; strike(c, o, t, s);"
s = sub(s, a, a + " if (SND_TEE || SND_ZIP) setTimeout(() => { try { if (on && ac) extra(c, o, t, s, false); } catch (e) {} }, 0); /* SND_TEE / SND_ZIP (proposals): a task later */", what='strike hook')
a = "    pcPre(pos, len) {"
s = sub(s, a, "    roll(S) { if (!SND_ROLL || !SND_LAND || !ac || !on || !S || !S.gnd || !S.gnd.pts) return; setTimeout(() => go((c, o, t) => { try { roll(c, o, t, S); } catch (e) {} }), 0); }, /* SND_ROLL (proposal): the putt's roll, scheduled once, a task after the stroke */\n" + a, what='roll hook')

# render: honk, extras, roll (listening only)
a = "if (spec.k === 'strike') { strike(c, o, t, spec.s); if (spec.s.fire) { ignite(c, o, t); fire(c, o, t, spec.s.fire); } }"
s = sub(s, a, "if (spec.k === 'strike') { strike(c, o, t, spec.s); if (spec.s.fire) { ignite(c, o, t); fire(c, o, t, spec.s.fire); } if (spec.extra) extra(c, o, t, spec.s, spec.extra); if (spec.roll) roll(c, o, t + .004, rollS(spec.roll)); }", what='render strike')
a = "      else if (spec.k === 'lip') lip(c, o, t, 1);"
s = sub(s, a, a + "\n      else if (spec.k === 'honk') for (const [dt, k] of spec.seq) honkAt(c, o, t + dt, .3 * k, 4200, 0);", what='render honk')
open(P, 'w', encoding='utf-8').write(s)

# ---------------- the putt's hook (gm-swing.js) ----------------
P = 'src/js/gm-swing.js'; s = open(P, encoding='utf-8').read()
a = "if (SOUND) SND.strike({ mode: 'putt', p, v: v0, tq }); /* SND_STRIKE: the putter's tock, louder with pace */"
s = sub(s, a, a + " if (SOUND && SND_ROLL) SND.roll(G.shot); /* SND_ROLL (proposal) */", what='putt hook')
open(P, 'w', encoding='utf-8').write(s)
print('sound_v1 ok')
