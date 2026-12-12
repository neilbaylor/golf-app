# sound_v1_squirrel (Neil 11 Dec 23:17: "a squirrel sound that plays sometimes when a squirrel is close"): a deliberate exception to the
# strike / landing / birds rule, like the goose honk. Subtle and occasional, behind SND_SQUIRREL (null = none, as before).
# Applies on top of sound_v1.py, sound_v1_driver.py and sound_v1_irons.py. Run from the repo root: python3 tools/patches/sound_v1_squirrel.py, then python3 tools/build.py
def sub(s, a, b, n=1, what=''):
    c = s.count(a); assert c == n, f'{what}: expected {n}, found {c}: {a[:90]!r}'; return s.replace(a, b)

P = 'src/js/gm-shot.js'; s = open(P, encoding='utf-8').read()
assert "const PUTT_V = " in s, 'apply sound_v1_irons.py first'
a = "const SND_TEE = false;"
s = sub(s, a, """const SND_SQUIRREL = null; /* sound_v1_squirrel (Neil 11 Dec 23:17, "a squirrel sound that plays sometimes when a squirrel is close"; an exception to the strike / landing / birds rule, like the goose honk): 'a' a chattering scold ("chk-chk-chk-chrrr"), 'b' the scamper (a leaf-litter rustle and claw patter on bark, running off), 'c' a soft "kuk / quaa" call, 'd' a short scamper ending in one short chatter. At or under the birds' level. When (SQ_RULES): a squirrel near you (within near yd of the camera or the ball) and on screen, while aiming (never in the swing, the flight or the result); each squirrel gets one roll of chance per hole the first time it's near (the calls on the bird timer, the scamper when that squirrel starts a run, so it matches the hop on screen); at most once a hole. null = no squirrel sound (as before) */
const SQ_RULES = { near: 22, chance: .35 }; /* SND_SQUIRREL: how near (yd) and the chance per squirrel per hole */
""" + a, what='flag')
open(P, 'w', encoding='utf-8').write(s)

P = 'src/js/gm-scenery.js'; s = open(P, encoding='utf-8').read()
# ---- the critters: expose the squirrels, and tell the sound when one starts a run (an event, not every frame)
a = "const tr = c[Math.floor(R() * c.length)]; q.tu = tr.u + (R() - .5) * 1.4; q.tv = tr.v + (R() - .5) * 1.4; q.st = 'run'; q.nx = 'sit'; q.hop = 0; return; }"
s = sub(s, a, a.replace("q.hop = 0; return; }", "q.hop = 0; if (SND_SQUIRREL) try { SND.sqRun(q); } catch (e) {} return; } /* SND_SQUIRREL: a run starts */"), what='run tree')
a = "q.tu = tu; q.tv = tv; q.st = 'run'; q.nx = 'forage'; q.hop = 0; return;"
s = sub(s, a, "q.tu = tu; q.tv = tv; q.st = 'run'; q.nx = 'forage'; q.hop = 0; if (SND_SQUIRREL) try { SND.sqRun(q); } catch (e) {} return;", what='run grass')
a = "  return { update, hole() { place(); for (const q of sqs) q.u = 1e9; } };"
s = sub(s, a, "  return { update, hole() { place(); for (const q of sqs) q.u = 1e9; }, sqs }; /* (sqs: SND_SQUIRREL reads where they are) */", what='expose')

# ---- the sound
FN = r"""  /* ---------- SND_SQUIRREL: a squirrel close by (an exception to the strike / landing / birds rule, like the honk). One oscillator and one noise source on one envelope, every chip drawn on its automation (like the birds) ---------- */
  const SQV = { a: .091, b: .167, c: .18, d: .153 }; /* SND_SQUIRREL: each candidate's level */
  function squirrel(c, o, t, kind, pan, g) { /* returns its length (s) */
    if (kind === 'b') return scamper(c, o, t, pan, g, 1);
    if (kind === 'd') { const L = scamper(c, o, t, pan, g * .85, .55); return L + chatter(c, o, t + L - .05, -pan * .3 + pan * .7, g, 3, 7); }
    if (kind === 'c') return kuk(c, o, t, pan, g);
    return chatter(c, o, t, pan, g, 5 + (R() * 3 | 0), 12 + (R() * 5 | 0));
  }
  function chatter(c, o, t, pan, g, n, nt) { /* 'a': n harsh "chk"s quickening, then a "chrrr" of nt fast chips fading: a sawtooth through a nasal band plus a noise band, one envelope */
    const x = vox(c, o, SQV.a * g, 6500, pan), s = c.createOscillator(), b = c.createBiquadFilter(), b2 = c.createBiquadFilter(), E = c.createGain(), nzs = loopNoise(c, t, t + 2.5), nb = c.createBiquadFilter(), ng = c.createGain();
    s.type = 'sawtooth'; b.type = 'bandpass'; b.frequency.value = 2400; b.Q.value = 2.2; b2.type = 'bandpass'; b2.frequency.value = 3600; b2.Q.value = 3; nb.type = 'bandpass'; nb.frequency.value = 3100; nb.Q.value = 1.4; ng.gain.value = .55;
    s.connect(b); s.connect(b2); b.connect(E); b2.connect(E); nzs.connect(nb); nb.connect(ng); ng.connect(E); E.connect(x);
    const F = s.frequency, A = E.gain; A.setValueAtTime(0, t); let tt = t, dt = rr(.1, .12);
    const chip = (t0, f0, f1, d, a) => { F.setValueAtTime(f0, t0); F.exponentialRampToValueAtTime(f1, t0 + d); A.setValueAtTime(0, t0); A.linearRampToValueAtTime(a, t0 + .003); A.setValueAtTime(a * .7, t0 + d * .5); A.linearRampToValueAtTime(0, t0 + d); };
    for (let i = 0; i < n; i++) { const f = rr(1250, 1450); chip(tt, f, f * .72, rr(.035, .045), (.7 + .3 * R()) * (i ? 1 : .8)); tt += dt; dt *= .9; }
    tt += .03; for (let i = 0; i < nt; i++) { const f = rr(1150, 1300); chip(tt, f, f * .85, .016, .75 * (1 - i / nt * .7)); tt += .028; }
    s.start(t); s.stop(tt + .05); return tt - t;
  }
  function scamper(c, o, t, pan, g, len) { /* 'b': a dry leaf-litter rustle (crackle on one gain's curve) and claw patter on bark (taps in fours: the gallop), running off: duller and further to one side as it goes */
    const L = (.7 + .3 * R()) * len + .25, x = vox(c, o, SQV.b * g, 0, 0), p = c.createStereoPanner ? c.createStereoPanner() : null, lp = c.createBiquadFilter(), src = loopNoise(c, t, t + L + .1);
    lp.type = 'lowpass'; lp.Q.value = .5; lp.frequency.setValueAtTime(7500, t); lp.frequency.exponentialRampToValueAtTime(2600, t + L); if (p) { p.pan.setValueAtTime(K(pan, -1, 1), t); p.pan.linearRampToValueAtTime(K(pan + (pan >= 0 ? .35 : -.35), -1, 1), t + L); lp.connect(p); p.connect(x); } else lp.connect(x);
    const rb = c.createBiquadFilter(), ra = c.createGain(), n = Math.max(8, L * 90 | 0), cv = new Float32Array(n); rb.type = 'bandpass'; rb.frequency.value = rr(3000, 3800); rb.Q.value = .8;
    for (let i = 0; i < n; i++) { const u = i / (n - 1); cv[i] = Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.15)), .8) * (1 - .55 * u) * (R() < .4 ? rr(.35, 1) : rr(0, .12)); } ra.gain.setValueCurveAtTime(cv, t, L);
    src.connect(rb); rb.connect(ra); ra.connect(lp);
    const cb = c.createBiquadFilter(), ca = c.createGain(); cb.type = 'bandpass'; cb.frequency.value = rr(1900, 2400); cb.Q.value = 4; src.connect(cb); cb.connect(ca); ca.connect(lp); const G0 = ca.gain; G0.setValueAtTime(0, t);
    let tt = t + .02; while (tt < t + L - .1) { for (let k = 0; k < 4; k++) { const a = rr(.9, 1.6) * (1 - .5 * (tt - t) / L); G0.setValueAtTime(a, tt); G0.exponentialRampToValueAtTime(5e-3, tt + .012); tt += rr(.022, .034); } tt += rr(.07, .1); }
    return L;
  }
  function kuk(c, o, t, pan, g) { /* 'c': one or two soft "kuk"s and now and then a short "quaa": a buzzy tone through two nasal bands */
    const x = vox(c, o, SQV.c * g, 5000, pan), s = c.createOscillator(), b = c.createBiquadFilter(), b2 = c.createBiquadFilter(), g2 = c.createGain(), E = c.createGain(), v = c.createOscillator(), vg = c.createGain();
    s.type = 'sawtooth'; b.type = 'bandpass'; b.frequency.value = 1500; b.Q.value = 3; b2.type = 'bandpass'; b2.frequency.value = 2700; b2.Q.value = 4; g2.gain.value = .6; v.frequency.value = rr(24, 32); vg.gain.value = 14; v.connect(vg); vg.connect(s.frequency);
    s.connect(b); s.connect(b2); b2.connect(g2); b.connect(E); g2.connect(E); E.connect(x);
    const F = s.frequency, A = E.gain; A.setValueAtTime(0, t); let tt = t;
    const note = (t0, f0, f1, d, a, at) => { F.setValueAtTime(f0, t0); F.linearRampToValueAtTime(f1, t0 + d); A.setValueAtTime(0, t0); A.linearRampToValueAtTime(a, t0 + at); A.setValueAtTime(a, t0 + d * .6); A.linearRampToValueAtTime(0, t0 + d); };
    const nk = 1 + (R() < .6 ? 1 : 0); for (let i = 0; i < nk; i++) { const f = rr(560, 640); note(tt, f, f * .82, .07, .9, .006); tt += rr(.16, .22); }
    if (R() < .6) { const f = rr(470, 530); note(tt + .08, f, f * 1.12, .12, .7, .03); note(tt + .2, f * 1.12, f * .86, .18, .7, .01); tt += .4; }
    s.start(t); v.start(t); s.stop(tt + .05); v.stop(tt + .05); return tt - t;
  }
  let sqHK = '', sqDone = false; const sqSeen = new Set();
  function sqNear(q) { /* SND_SQUIRREL: { d, pan } when q is near (camera or ball) and on screen, else null */
    try { if (!q || q.u > 1e8) return null; const cp = camera.position, d = Math.min(Math.hypot(cp.x - q.u, cp.z + q.v), Math.hypot(G.ball.u - q.u, G.ball.v - q.v)); if (d > SQ_RULES.near) return null;
      _sv.set(q.u, groundHeight(q.u, q.v) + .3, -q.v).project(camera); if (_sv.z >= 1 || Math.abs(_sv.x) > 1.15 || Math.abs(_sv.y) > 1.15) return null; return { d, pan: K(_sv.x * .6, -.7, .7) }; } catch (e) { return null; } }
  function sqCalm() { try { return on && ac && armed && ac.state === 'running' && !document.hidden && playing() && (G.view === 'swing' || G.view === 'aim') && SW.phase !== 'back' && SW.phase !== 'down' && document.getElementById('result').hidden; } catch (e) { return false; } }
  function sqTry(q) { /* one roll per squirrel per hole, at most one sound a hole */
    const hk = (typeof CID !== 'undefined' ? CID : '') + ':' + (typeof HOLE !== 'undefined' && HOLE ? HOLE.n : ''); if (hk !== sqHK) { sqHK = hk; sqDone = false; sqSeen.clear(); }
    if (sqDone || sqSeen.has(q) || !sqCalm()) return false; const w = sqNear(q); if (!w) return false; sqSeen.add(q); if (R() >= SQ_RULES.chance) return false;
    sqDone = true; N.sq = (N.sq || 0) + 1; squirrel(ac, bus, ac.currentTime + .05, SND_SQUIRREL, w.pan, K(1.15 - w.d / 40, .6, 1)); return true; }
  const SQ_CALL = k => k === 'a' || k === 'c'; /* the calls ride the bird timer; the scamper ('b', 'd') rides a squirrel's run */
"""
a = "  /* ---------- live context ---------- */"
s = sub(s, a, FN + a, what='fn')
a = "      const t = ac.currentTime + .05, d = bird(ac, bus, t, b.k, b.pan, b.v); N.bird++;"
s = sub(s, a, "      if (SND_SQUIRREL && SQ_CALL(SND_SQUIRREL)) { let hit = false; try { for (const q of CRITTERS.sqs) if (sqTry(q)) { hit = true; break; } } catch (e) {} if (hit) { birdTO = setTimeout(birdTick, rr(3500, 9500)); return; } } /* SND_SQUIRREL: a call instead of this bird */\n" + a, what='birdTick')
a = "    pcPre(pos, len) {"
s = sub(s, a, "    sqRun(q) { if (SND_SQUIRREL && !SQ_CALL(SND_SQUIRREL) && ac) sqTry(q); }, /* SND_SQUIRREL: a squirrel starts a run (the scamper) */\n" + a, what='sqRun')
a = "else if (sp.k === 'nature') nature(c, o, t + dt, sp.kind, sp.pan || 0, sp.p || null); } }"
s = sub(s, a, "else if (sp.k === 'nature') nature(c, o, t + dt, sp.kind, sp.pan || 0, sp.p || null); else if (sp.k === 'squirrel') squirrel(c, o, t + dt, sp.kind, sp.pan || 0, sp.g ?? 1); } }", what='mix')
a = "      else if (spec.k === 'lip') lip(c, o, t, 1);"
s = sub(s, a, a + "\n      else if (spec.k === 'squirrel') squirrel(c, o, t, spec.kind, spec.pan || 0, spec.g ?? 1);", what='render')
open(P, 'w', encoding='utf-8').write(s)
print('sound_v1_squirrel ok')
