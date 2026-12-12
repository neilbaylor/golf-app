# sound_v1_driver (Neil 11 Dec 22:30, "Let's refine the driver sound"): three candidate driver strikes behind DRIVER_V (null = as v875 / sound_v1).
# Applies on top of sound_v1.py. Driver only (club 0); the fairway woods and hybrid keep the v875 wood strike.
# Each candidate covers good, perfect (sweeter and fuller, level-matched, not louder) and off-centre (toe/heel: duller, clickier) strikes, by s.tq and s.q.
# Run from the repo root after sound_v1: python3 tools/patches/sound_v1_driver.py, then python3 tools/build.py
def sub(s, a, b, n=1, what=''):
    c = s.count(a); assert c == n, f'{what}: expected {n}, found {c}: {a[:90]!r}'; return s.replace(a, b)

P = 'src/js/gm-shot.js'; s = open(P, encoding='utf-8').read()
assert 'const SND_TEE = false;' in s, 'apply sound_v1.py first'
a = "const SND_TEE = false;"
s = sub(s, a, """const DRIVER_V = null; /* sound_v1_driver (Neil 11 Dec 22:30, "Let's refine the driver sound"): the driver's strike (club 0 only), three candidates: 'a' titanium ping (a crisp crack, then a bright ringing ~1.8 kHz hollow body with three overtones, a light thump, an air tail), 'b' hollow tonk (a lower ~1.3 kHz body on odd overtones, the "closed tube" hollow sound, noisy modes, a little more body), 'c' tour crack (a dry, broadband 2-3 kHz crack with a short ring and a 240 Hz punch, the longest air tail; the TV-broadcast sound). Each: perfect = the overtones tuned near-harmonic and ringing longer, a softer crack and a warmer body (sweeter, fuller, same level); toe/heel (low contact quality) = the body lower and damped, a sharp thin click on top, a hollow clunk, the top rolled off. null = as v875 */
""" + a, what='flag')
open(P, 'w', encoding='utf-8').write(s)

P = 'src/js/gm-scenery.js'; s = open(P, encoding='utf-8').read()
FN = r"""  let dvO = null; /* DRIVER_V: render's override (listening only) */
  const DRV = { a: { g: .58, pf: .844, mf: 1.33 }, b: { g: .536, pf: .927, mf: 1.38 }, c: { g: 1.04, pf: .845, mf: 1.0 } }; /* DRIVER_V: each candidate's level (post-clipper) and its perfect / mishit trims, matched to v875's driver */
  function driver(c, o, t, s, V) { /* DRIVER_V: the driver's strike. q: contact (1 flush), pf: a PERFECT strike */
    const D = DRV[V], q = K(s.q ?? 1, 0, 1), dull = 1 - q, P = K(s.p ?? 1, 0, 1.15), a = (.48 + .52 * Math.min(1, P)) * (P > 1 ? 1.05 : 1), pf = s.tq === 'perfect' && q > .9, mis = K((.8 - q) / .4, 0, 1); /* mis: 0 at q .8, 1 at q .4 and under (toe / heel) */
    const x = shape(c, vox(c, o, D.g * (pf ? D.pf : 1) * (1 + (D.mf - 1) * mis), mis > 0 ? 9000 - 6200 * mis : 0, 0)); /* the top rolls off as the contact goes */
    const mode = (f, g, dec, nq) => { tone(c, x, t, f, f * .994, g, .0003, dec); if (nq) nz(c, x, t, 'bandpass', f, 0, nq, g * 6, .0003, dec * .85); }; /* a body mode: a sine and (nq) the same pitch as ringing noise, for the hollow, metallic grain */
    const md = 1 - .55 * mis, fl = 1 - .12 * mis; /* off-centre: the body's ring dies ~2x faster and sits lower */
    if (V === 'a') { /* titanium ping */
      nz(c, x, t, 'highpass', 2500, 0, .7, .6 * a * (pf ? .7 : 1), .0002, .004); /* the crack */
      nz(c, x, t, 'bandpass', 3200, 2400, 1.2, .55 * a * (pf ? .8 : 1), .0003, .012);
      const f0 = 1780 * fl * rr(.985, 1.015), R4 = pf ? [1, 2.003, 3.01, 4.02] : [1, 1.93, 2.62, 3.4], G4 = [.36, .24, .13, .08], T4 = [.2, .15, .11, .08];
      for (let i = 0; i < 4; i++) mode(f0 * R4[i], G4[i] * a * (.5 + .5 * q), T4[i] * md * (pf ? 1.35 : 1), i < 2 ? 22 : 0);
      tone(c, x, t, 900 * fl, 600, .14 * a, .0004, .02); /* the pop of the ball on the face */
      tone(c, x, t, 170, 90, (.2 + (pf ? .06 : 0)) * a, .0008, .035); /* a light thump */
      if (pf) nz(c, x, t, 'bandpass', 1100, 900, 2, .16 * a, .001, .05); /* perfect: a warm body under the ring */
      if (q > .5) nz(c, x, t + .015, 'bandpass', 6000, 3000, 1.5, .05 * a * q, .015, .25); /* the air after it */
    } else if (V === 'b') { /* hollow tonk */
      nz(c, x, t, 'highpass', 2200, 0, .7, .5 * a * (pf ? .7 : 1), .0002, .0045);
      nz(c, x, t, 'bandpass', 2800, 2000, 1.1, .5 * a * (pf ? .8 : 1), .0003, .014);
      const f0 = 1290 * fl * rr(.985, 1.015), R4 = [1, 2.95, 4.9, 6.8], G4 = [.48, .26, .13, .06], T4 = [.16, .12, .09, .06];
      for (let i = 0; i < 4; i++) mode(f0 * R4[i], G4[i] * a * (.5 + .5 * q), T4[i] * md * (pf ? 1.3 : 1), 18);
      if (pf) mode(f0 * 2.002, .18 * a, .14, 0); /* perfect: the even overtone fills it out, sweeter */
      tone(c, x, t, 780 * fl, 520, .16 * a, .0004, .025);
      tone(c, x, t, 190, 100, (.22 + (pf ? .07 : 0)) * a, .0008, .04);
      nz(c, x, t, 'lowpass', 900, 400, .5, .12 * a, .0006, .03);
      if (q > .5) nz(c, x, t + .015, 'bandpass', 5200, 2600, 1.4, .05 * a * q, .015, .25);
    } else { /* 'c' tour crack */
      nz(c, x, t, 'bandpass', 2600, 2000, 1.2, 1.4 * a * (pf ? .8 : 1), .0003, .022); /* the broad crack, with body */
      nz(c, x, t, 'highpass', 3500, 0, .7, .35 * a * (pf ? .7 : 1), .0002, .003);
      const f0 = 3350 * fl * rr(.985, 1.015), R3 = pf ? [1, 1.5, 2.0] : [1, 1.47, 2.21], G3 = [.22, .12, .07], T3 = [.09, .07, .05];
      for (let i = 0; i < 3; i++) mode(f0 * R3[i], G3[i] * a * (.5 + .5 * q), T3[i] * md * (pf ? 1.5 : 1), 0);
      tone(c, x, t, 240, 130, (.16 + (pf ? .05 : 0)) * a, .0006, .03); /* the punch (high enough for a phone) */
      nz(c, x, t, 'bandpass', 800, 600, 1, .3 * a, .0004, .02);
      if (pf) nz(c, x, t, 'bandpass', 520, 400, 1.4, .18 * a, .001, .045); /* perfect: a fuller low-mid */
      if (q > .5) nz(c, x, t + .01, 'bandpass', 5000, 2500, 1.3, .06 * a * q, .01, .3);
    }
    if (mis > 0) { /* toe / heel: a thin sharp click (past the roll-off), a hollow clunk and a short buzz of the head */
      nz(c, shape(c, vox(c, o, D.g * (1 + (D.mf - 1) * mis), 0, 0)), t, 'highpass', 4200, 0, .7, .22 * a * mis, .0002, .003);
      tone(c, x, t, 330, 240, .2 * a * mis, .0005, .03);
      tone(c, x, t, 1420 * fl, 0, .07 * a * mis, .0005, .08); tone(c, x, t, 1462 * fl, 0, .07 * a * mis, .0005, .08);
    }
    if (s.lie && s.lie !== 'tee' && s.lie !== 'sand') nz(c, x, t + .004, 'bandpass', 1500, 1000, .6, .07 * a, .006, .09); /* off the deck: swept off the turf (as v875) */
  }
"""
a = "  /* ---------- the strike ----------"
s = sub(s, a, FN + a, what='fn')
a = "    if (s.wood || cl <= 3) { /* driver, woods, hybrid:"
s = sub(s, a, "    if (DRIVER_V !== null || dvO) { const V = dvO || DRIVER_V; if (cl === 0 && DRV[V]) { driver(c, o, t, s, V); return; } } /* DRIVER_V: the driver's candidates */\n" + a, what='hook')
a = "      if (spec.k === 'strike') {"
s = sub(s, a, "      dvO = spec.dv || null; /* DRIVER_V: listening */\n" + a, what='render dv')
a = "      return c.startRendering().then(b => ({ sr, L: Array.from(b.getChannelData(0)), R: Array.from(b.getChannelData(1)) }));"
s = sub(s, a, "      dvO = null;\n" + a, what='render dv off')
open(P, 'w', encoding='utf-8').write(s)
print('sound_v1_driver ok')
