# sound_v1_irons (Neil 11 Dec, picked C "tour crack" for the driver): DRIVER_V = 'c' by default; the 3 wood, 5 wood and hybrid follow it with their own tuning;
# and candidates for the irons (IRON_V) and the putter (PUTT_V) in the same character: crisp, dry, broadcast-real, phone-punchy (null = as v875 / sound_v1).
# Applies on top of sound_v1.py and sound_v1_driver.py. Run from the repo root: python3 tools/patches/sound_v1_irons.py, then python3 tools/build.py
def sub(s, a, b, n=1, what=''):
    c = s.count(a); assert c == n, f'{what}: expected {n}, found {c}: {a[:90]!r}'; return s.replace(a, b)

P = 'src/js/gm-shot.js'; s = open(P, encoding='utf-8').read()
s = sub(s, "const DRIVER_V = null; /* sound_v1_driver", "const DRIVER_V = 'c'; /* (Neil 11 Dec: 'c', and the woods follow it: WOOD_C) */ /* sound_v1_driver", what='driver default')
a = "const SND_TEE = false;"
s = sub(s, a, """const IRON_V = 'a'; /* (Neil 11 Dec: 'a', forged click) */ /* sound_v1_irons (Neil 11 Dec: the irons in the driver's C character, "crisp, dry, broadcast-real, phone-punchy"): three candidates for every iron and wedge strike (full, rough, bunker, chip, pitch, flop, blade, chunk): 'a' forged click (a tight 3.3 kHz click, a dense 2 kHz body, a light 250 Hz punch), 'b' compressed thwack (a broader 2.9 kHz crack and a 1.5 kHz pop driven hard into the soft clipper: the densest), 'c' broadcast crack (the driver C family: a broad 2.7 kHz crack, a short high tick, the 240 Hz punch and an 800 Hz body). Long irons brighter and thinner, wedges heavier with more turf; ball first, then the turf's thump and "chk"; perfect = a softer edge and a warm low-mid (fuller, same level). Bunker, chip and blade share one design (C-like) at each candidate's level. null = as v875 (with SND_BAL) */
const PUTT_V = 'c'; /* (Neil 11 Dec: 'c', broadcast tock) */ /* sound_v1_irons: three candidates for the putter's tock: 'a' insert (mellow ~1 kHz knock, soft noise, no top), 'b' milled (a touch crisper: 1.2 kHz knock, a 2 kHz face click, a faint tick), 'c' broadcast tock (the C family: a short 1.7 kHz click with a 1.05 kHz body and a 650 Hz body a phone plays). Pace sets level and brightness gently: a tap softer and duller, a lag firmer. null = as v875 (with SND_BAL) */
""" + a, what='flags')
s = sub(s, "const SND_ZIP = false; /* sound_v1 PROPOSAL (off)", "const SND_ZIP = true; /* (Neil 11 Dec 23:20: on) */ /* sound_v1 PROPOSAL (off)", what='zip on')
open(P, 'w', encoding='utf-8').write(s)

P = 'src/js/gm-scenery.js'; s = open(P, encoding='utf-8').read()
# ---- the woods follow the driver's C
s = sub(s, "  function driver(c, o, t, s, V) { /* DRIVER_V: the driver's strike. q: contact (1 flush), pf: a PERFECT strike */\n",
        "  const WOOD_C = [{ f: 1, ring: 1, rd: 1, air: 1, g: 1, turf: 0 }, { f: .95, ring: .85, rd: .9, air: .72, g: .98, turf: 0 }, { f: .93, ring: .8, rd: .85, air: .62, g: .94, turf: 0 }, { f: .99, ring: .5, rd: .6, air: .4, g: 1.1, turf: .6 }]; /* WOOD_C (DRIVER_V 'c'): driver, 3 wood, 5 wood, hybrid: pitch (f), ring level and length, air, level, and (the hybrid) an iron's turf: fairway woods a touch lower with less air, the hybrid between a fairway wood and an iron */\n"
        "  function driver(c, o, t, s, V) { /* DRIVER_V: the driver's strike. q: contact (1 flush), pf: a PERFECT strike */\n    const W = WOOD_C[K(s.club ?? 0, 0, 3)];\n", what='woodc')
s = sub(s, "const x = shape(c, vox(c, o, D.g * (pf ? D.pf : 1) * (1 + (D.mf - 1) * mis), mis > 0",
        "const x = shape(c, vox(c, o, D.g * W.g * (pf ? D.pf : 1) * (1 + (D.mf - 1) * mis), mis > 0", what='woodg')
s = sub(s, "nz(c, shape(c, vox(c, o, D.g * (1 + (D.mf - 1) * mis), 0, 0))", "nz(c, shape(c, vox(c, o, D.g * W.g * (1 + (D.mf - 1) * mis), 0, 0))", what='woodg2')
a = """      nz(c, x, t, 'bandpass', 2600, 2000, 1.2, 1.4 * a * (pf ? .8 : 1), .0003, .022); /* the broad crack, with body */
      nz(c, x, t, 'highpass', 3500, 0, .7, .35 * a * (pf ? .7 : 1), .0002, .003);
      const f0 = 3350 * fl * rr(.985, 1.015), R3 = pf ? [1, 1.5, 2.0] : [1, 1.47, 2.21], G3 = [.22, .12, .07], T3 = [.09, .07, .05];
      for (let i = 0; i < 3; i++) mode(f0 * R3[i], G3[i] * a * (.5 + .5 * q), T3[i] * md * (pf ? 1.5 : 1), 0);"""
b = """      nz(c, x, t, 'bandpass', 2600 * W.f, 2000 * W.f, 1.2, 1.4 * a * (pf ? .8 : 1), .0003, .022); /* the broad crack, with body (WOOD_C: f) */
      nz(c, x, t, 'highpass', 3500 * W.f, 0, .7, .35 * a * (pf ? .7 : 1), .0002, .003);
      const f0 = 3350 * W.f * fl * rr(.985, 1.015), R3 = pf ? [1, 1.5, 2.0] : [1, 1.47, 2.21], G3 = [.22, .12, .07], T3 = [.09, .07, .05];
      for (let i = 0; i < 3; i++) mode(f0 * R3[i], G3[i] * W.ring * a * (.5 + .5 * q), T3[i] * W.rd * md * (pf ? 1.5 : 1), 0);
      if (W.turf && TURFY[s.lie] && s.lie !== 'tee') { nz(c, x, t + .011, 'lowpass', 440, 170, .6, .22 * W.turf * a, .003, .1); nz(c, x, t + .013, 'bandpass', 1800, 1200, .8, .08 * W.turf * a, .008, .13); } /* WOOD_C: the hybrid takes a little turf, like an iron */"""
s = sub(s, a, b, what='c woods')
s = sub(s, "      if (q > .5) nz(c, x, t + .01, 'bandpass', 5000, 2500, 1.3, .06 * a * q, .01, .3);\n    }",
        "      if (q > .5) nz(c, x, t + .01, 'bandpass', 5000 * W.f, 2500 * W.f, 1.3, .06 * W.air * a * q, .01, .3); /* WOOD_C: air */\n    }", what='c air')
s = sub(s, "if (cl === 0 && DRV[V]) { driver(c, o, t, s, V); return; }", "if ((cl === 0 || (V === 'c' && (s.wood || cl <= 3))) && DRV[V]) { driver(c, o, t, s, V); return; } /* (WOOD_C: with 'c', the woods and hybrid too) */", what='wood hook')

# ---- irons and putter
FN = r"""  let ivO = null, pvO = null; /* IRON_V / PUTT_V: render's overrides (listening only) */
  const IRV = { /* IRON_V: each candidate's full-swing voice; g / pf: level and perfect trim (post-clipper); cg, bg, sg: chip, blade, bunker levels; hot: drive into the clipper */
    a: { cf: 3300, cq: 1.5, ca: .9, cd: .014, e: .6, p0: 1250, pa: .14, bf: 2000, bq: 3, ba: .3, bd: .03, uf: 250, ua: .16, ma: .2, hot: 1, tick: 0, g: .96, pf: 1.06, cg: 2.38, bg: 1.16, sg: 1.02 },
    b: { cf: 2900, cq: 1.0, ca: 1.1, cd: .018, e: .45, p0: 1500, pa: .2, bf: 1600, bq: 1.6, ba: .35, bd: .025, uf: 230, ua: .2, ma: .25, hot: 1.8, tick: 0, g: .59, pf: 1.03, cg: 2.38, bg: 1.16, sg: 1.02 },
    c: { cf: 2700, cq: 1.2, ca: 1.2, cd: .016, e: .35, p0: 1100, pa: .1, bf: 2200, bq: 2, ba: .15, bd: .02, uf: 240, ua: .16, ma: .3, hot: 1, tick: 1, g: .89, pf: 1.06, cg: 2.38, bg: 1.16, sg: 1.02 } };
  function iron(c, o, t, s, V) { /* IRON_V: irons and wedges (full, bunker, chips/pitches/flops, blade, chunk) */
    const D = IRV[V], m = s.mode || 'full', q = K(s.q ?? 1, 0, 1), dull = 1 - q, P = K(s.p ?? 1, 0, 1.15), cl = s.club ?? 6, k = K((cl - 4) / 8, 0, 1), pf = s.tq === 'perfect' && q > .9;
    const grass = s.lie === 'rough' || s.lie === 'deep' ? (s.lie === 'deep' ? 1 : .6) : s.lie === 'pine' ? .4 : s.lie === 'fescue' ? 1.3 : 0, turf = TURFY[s.lie] && cl >= 3 && s.lie !== 'tee';
    if (m === 'sand' || (s.lie === 'sand' && m !== 'full' && m !== 'power')) { /* the bunker: a crisp clip through the sand, its thump (with a body a phone plays) and the spray */
      const a = .55 + .45 * Math.min(1, P), x = vox(c, o, D.sg * a, 0, 0);
      nz(c, x, t, 'bandpass', 2300, 1700, .9, .3, .0004, .014);
      nz(c, x, t, 'lowpass', 520, 200, .5, .4, .004, .12); nz(c, x, t, 'bandpass', 700, 450, 1, .22, .004, .08);
      nz(c, x, t, 'bandpass', 1700, 900, .55, .42, .016, .32); nz(c, x, t + .02, 'highpass', 3600, 2600, .4, .08, .05, .4);
      return;
    }
    if (m === 'chip' || m === 'pitch' || m === 'flop') {
      const a = (m === 'chip' ? .5 : .62) * (.4 + .6 * Math.min(1, P));
      if (s.flub === 'blade') { /* caught thin: a thin, harsh click and clank, no turf */
        const x = shape(c, vox(c, o, D.bg, 0, 0)); nz(c, x, t, 'highpass', 3200, 0, .5, .5 * a, .0003, .008); nz(c, x, t, 'bandpass', 3300, 2900, 2.2, .7 * a, .0004, .04); nz(c, x, t, 'bandpass', 1650, 0, 3, .3 * a, .0004, .03); tone(c, x, t, 2950, 0, .1 * a, .0004, .06); tone(c, x, t, 4650, 0, .05 * a, .0004, .045);
        return;
      }
      const x = vox(c, o, D.cg, 0, 0), mu = s.flub === 'chunk' ? .3 : 1 - grass * .35;
      nz(c, x, t, 'highpass', 4000, 0, .6, .22 * a * mu, .0002, .003);
      nz(c, x, t, 'bandpass', (D.cf + 500) * (1 - .08 * dull), 0, 1.4, .55 * a * mu * (.55 + .45 * q), .0003, .012); /* the click */
      tone(c, x, t, 1150, 800, .11 * a * mu, .0004, .02); nz(c, x, t, 'bandpass', 760, 560, 1.1, .16 * a, .0004, .018); /* the pop, and a body a phone plays */
      tone(c, x, t, 270, 160, .06 * a, .001, .03);
      if (s.flub === 'chunk') { nz(c, x, t + .004, 'lowpass', 420, 150, .6, .7 * a, .003, .16); nz(c, x, t + .01, 'bandpass', 1500, 900, .7, .22 * a, .012, .2); }
      else if (turf || grass) { nz(c, x, t + .006, 'bandpass', 1500, 1100, .7, .11 * a, .006, .07); if (grass) nz(c, x, t + .002, 'bandpass', 2700, 1800, .6, .12 * a * grass, .012, .14); }
      return;
    }
    const a = (.48 + .52 * Math.min(1, P)) * (P > 1 ? 1.05 : 1), mu = 1 - grass * .4, br = 1 + .1 * (1 - k) - .06 * k, th = .8 + .4 * k, h = D.hot * a; /* br: long irons brighter; th: wedges heavier */
    const x = shape(c, vox(c, o, D.g * (pf ? D.pf : 1) * (1 + .25 * Math.min(1, grass)), grass ? 5600 - 1600 * Math.min(1, grass) : q < .7 ? 2500 + 9000 * q : 0, 0)); /* rough: the grass muffles it; off-centre: duller */
    nz(c, x, t, 'highpass', 3200 * br, 0, .6, D.e * h * mu * (.4 + .6 * q) * (pf ? .65 : 1), .0002, .0025); /* the edge */
    nz(c, x, t, 'bandpass', D.cf * br * (1 - .1 * dull), D.cf * br * .8, D.cq, D.ca * h * mu * (.5 + .5 * q) * (pf ? .85 : 1), .0003, D.cd); /* the crack */
    tone(c, x, t, D.p0 * br, D.p0 * br * .6, D.pa * h * mu, .0004, .02); /* the pop */
    nz(c, x, t, 'bandpass', D.bf * br, 0, D.bq, D.ba * h * th, .0004, D.bd * (pf ? 1.3 : 1)); /* the dense body (no ring) */
    if (D.tick) { tone(c, x, t, 3900 * br, 0, .05 * q * h * mu, .0004, .012); tone(c, x, t, (pf ? 5850 : 5600) * br, 0, .03 * q * h * mu, .0004, .01); }
    tone(c, x, t, D.uf * (1 - .08 * k), D.uf * .55, D.ua * h * th * (1 + .5 * dull), .0006, .028); /* the punch */
    nz(c, x, t, 'bandpass', 820, 600, .9, D.ma * h * th, .0004, .02); /* a body a phone plays */
    if (pf) nz(c, x, t, 'bandpass', 600, 480, 1.3, .16 * h, .001, .045); /* perfect: a warm low-mid, fuller */
    if (s.lie === 'sand') nz(c, x, t + .006, 'bandpass', 1700, 1100, .55, .14 * a, .012, .2); /* picked clean from a fairway bunker */
    else if (turf) { /* then the turf: a thump (and its mid for a phone) and a tearing "chk"; wedges take more */
      nz(c, x, t + .011, 'lowpass', 480, 170, .6, (.24 + .2 * k) * h * (1 + .6 * dull), .003, .1); nz(c, x, t + .012, 'bandpass', 620, 420, 1, (.1 + .08 * k) * h, .003, .05);
      nz(c, x, t + .013, 'bandpass', 1900, 1250, .8, (.08 + .07 * k) * h, .008, .13);
    }
    if (grass) nz(c, x, t + .002, 'bandpass', 2700, 1700, .6, .14 * grass * a, .012, .18); /* rough: grass whipping round the hosel */
  }
  const PUT = { a: { g: 1.08 }, b: { g: 1.1 }, c: { g: 1.16 } }; /* PUTT_V: each candidate's level */
  function puttV(c, o, t, s, V) { /* PUTT_V: the putter. pa: pace, gently: a tap softer and duller, a lag firmer and a touch brighter */
    const pa = K((s.v ?? 2.5) / 5, .15, 1), lo = s.tq === 'off' ? .94 : 1, x = vox(c, o, PUT[V].g * (.3 + .7 * pa), 2400 + 5000 * pa, 0);
    if (V === 'a') { /* insert: a mellow knock, soft noise, no top */
      tone(c, x, t, 1120 * lo * rr(.98, 1.02), 0, .17, .0006, .045); nz(c, x, t, 'bandpass', 1600 * lo, 0, 1.2, .6, .0004, .014); tone(c, x, t, 2240 * lo, 0, .03, .0004, .02); tone(c, x, t, 330, 230, .08, .001, .035);
    } else if (V === 'b') { /* milled: a touch crisper */
      tone(c, x, t, 1180 * lo * rr(.98, 1.02), 0, .18, .0005, .04); nz(c, x, t, 'bandpass', 2000 * lo, 0, 1.5, .5, .0003, .01); nz(c, x, t, 'highpass', 3000, 0, .6, .08, .0002, .002); tone(c, x, t, 2480 * lo, 0, .04, .0004, .018); tone(c, x, t, 300, 210, .07, .001, .03);
    } else { /* broadcast tock (the C family) */
      nz(c, x, t, 'bandpass', 1700 * lo, 1300 * lo, 1.1, .6, .0003, .012); tone(c, x, t, 1050 * lo * rr(.98, 1.02), 0, .16, .0005, .035); nz(c, x, t, 'bandpass', 650, 520, 1, .2, .0004, .02); tone(c, x, t, 2200 * lo, 0, .025, .0004, .012); tone(c, x, t, 320, 220, .06, .001, .03);
    }
  }
"""
a = "  /* ---------- the strike ----------"
s = sub(s, a, FN + a, what='fn')
a = "  function strike(c, o, t, s) {\n    const m = s.mode || 'full', q = K(s.q ?? 1, 0, 1), dull = 1 - q, P = K(s.p ?? 1, 0, 1.15);\n"
s = sub(s, a, a + """    { const IV = ivO || IRON_V, PV = pvO || PUTT_V; /* IRON_V / PUTT_V */
      if (m === 'putt') { if (PV && PUT[PV]) { puttV(c, o, t, s, PV); return; } }
      else if (IV && IRV[IV] && (m === 'sand' || m === 'chip' || m === 'pitch' || m === 'flop' || (s.lie === 'sand' && m !== 'full' && m !== 'power') || !(s.wood || (s.club ?? 6) <= 3))) { iron(c, o, t, s, IV); return; } }
""", what='strike hook')
s = sub(s, "      dvO = spec.dv || null; /* DRIVER_V: listening */\n", "      dvO = spec.dv || null; ivO = spec.iv || null; pvO = spec.pv || null; /* DRIVER_V / IRON_V / PUTT_V: listening ('off': as v875) */\n", what='render ov')
s = sub(s, "      dvO = null;\n", "      dvO = ivO = pvO = null;\n", what='render ov off')
open(P, 'w', encoding='utf-8').write(s)
print('sound_v1_irons ok')
