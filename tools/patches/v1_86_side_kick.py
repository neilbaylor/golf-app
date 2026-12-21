#!/usr/bin/env python3
"""v1.86 SIDE_KICK (all courses: physics). Neil 21 Dec 13:50-13:51 approved "sideways kicks": until now a bounce only felt the
ground's tilt along the ball's line (slopeT changes its speed), never across it, so a drive landing on a sidehill was never kicked
downhill sideways (Peach 10's drive didn't kick left, 13's fairway tilt did nothing; /home/claude/peach_slopes/report.md, F5).
The roll already curves downhill on every lie (PHYS.ground's rolling step uses the whole gradient), so only the bounce changes.

On each bounce (PHYS.groundG's impact; launch(), the caddie's look-aheads, the tutorial and replays all go through it) the ball
gains a sideways speed toward the low side:  k x lie x (1 + e) x vn x c,  where vn is the downward speed at impact (harder landings
kick more), e the lie's bounce, c the ground's fall across the ball's line measured over +-span yd at the landing spot (the hill, not
the mowing ripple), clamped to +-smax, and the kick clamped to +-cap m/s. Only + - * / and min/max on numbers every phone already
shares (no Math.random), so a multiplayer replay stays the same everywhere. Putts never bounce (vn = 0), so they are unchanged.

SIDE_KICK = null: exactly as v1.85.

KICK_LINE (its own switch): after a fairway shot that moved more than 5 yd sideways between landing and rest, the golfer's line is
picked without the ones that claim it went dead straight / on line ("Flush. Never left the line."). No new wording: another of the
golfer's own strike lines, or (Ryan, whose three all claim it) his own fairway line. null = as v1.85. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); P = lambda *a: os.path.join(R, *a)
def edit(p, a, b):
    s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
FL, CO, IDX = P('src', 'js', 'gm-flags.js'), P('src', 'js', 'gm-course.js'), P('src', 'index.html')

FLAG = ("const SIDE_KICK = { k: .5, cap: 2.5, smax: .3, span: 1.5, lie: { tee: 1, fairway: 1, fringe: .9, green: .6, rough: .45, deep: .25, pine: .25 } }; "
        "/* v1.86 (Neil 21 Dec 13:50 approved 'sideways kicks'): a bounce on a sidehill kicks the ball toward the low side: k x lie x (1 + e) x the downward speed at impact x the "
        "ground's fall across the ball's line (measured over +-span yd, at most smax), at most cap m/s; lies not listed (sand, fescue) don't kick. The roll already curved "
        "downhill. null = as v1.85 (a bounce felt only the slope along its line) */\n")
s = open(FL, encoding='utf-8').read()
if 'const SIDE_KICK =' not in s:
    s = s.rstrip('\n') + '\n' + FLAG; open(FL, 'w', encoding='utf-8').write(s)

edit(CO, "  // ground: bounces + roll. lieAt(u,v) and grad(u,v) work in yards (u = x, v = -z)\n",
     "  function sideKick(groundH, X, Z, tx, tz, vn, L, lie) { const S = SIDE_KICK, f = S.lie[lie] || 0; if (!(f > 0) || !(S.k > 0)) return 0; "
     "/* v1.86 SIDE_KICK: the sideways speed (m/s, + = to the right of travel (-tz, tx)) a bounce at X, Z (yd) gains from the ground's fall across the line */\n"
     "    const sp = S.span, c0 = (groundH(X + tz * sp, Z - tx * sp) - groundH(X - tz * sp, Z + tx * sp)) / (2 * sp), c = Math.max(-S.smax, Math.min(S.smax, c0)); "
     "/* the left side's height minus the right side's: + = it falls away to the right */\n"
     "    const dv = Math.max(-S.cap, Math.min(S.cap, S.k * f * (1 + L.e) * vn * c)); return dv === 0 ? 0 : { x: -tz * dv, z: tx * dv }; }\n"
     "  // ground: bounces + roll. lieAt(u,v) and grad(u,v) work in yards (u = x, v = -z)\n")

edit(CO, "vx *= k; vz *= k; vy = vn * L.e;",
     "const skv = SIDE_KICK && hs > .01 ? sideKick(groundH, x / YD, z / YD, vx / hs, vz / hs, vn, L, lie) : 0; /* v1.86 SIDE_KICK (from the line it came in on) */ "
     "vx *= k; vz *= k; vy = vn * L.e; if (skv !== 0) { vx += skv.x; vz += skv.z; }")

SH = P('src', 'js', 'gm-shot.js')
KL = ("const KICK_LINE = { yd: 5, no: /straight|never left|on line|right at it|where i wanted/i }; /* v1.86: a shot that finished on the fairway more than yd yds to the side of its own line "
      "at landing (a sideways kick) doesn't get a line that says it was straight or on line (no: those lines); another of the golfer's own strike or fairway lines instead. null = as v1.85 */\n")
s = open(FL, encoding='utf-8').read()
if 'const KICK_LINE =' not in s:
    s = s.rstrip('\n') + '\n' + KL; open(FL, 'w', encoding='utf-8').write(s)
edit(SH, "  else if (L === 'fairway' || L === 'fringe') AV.say(line(S.tq === 'perfect' ? 'pured' : 'fairway'), { mood: 'happy', force: true });\n",
     "  else if (L === 'fairway' || L === 'fringe') { let k = S.tq === 'perfect' ? 'pured' : 'fairway'; const ok = kickLine(S); if (ok && k === 'pured' && !(VOICE[G.who] && VOICE[G.who].pured || VOICE.neil.pured).some(ok)) k = 'fairway'; AV.say(line(k, ok), { mood: 'happy', force: true }); } /* v1.86 KICK_LINE */\n")
edit(SH, "function callLie(S, L, at) { /* the caddie's call and the big stamp for where the ball is */\n",
     "function kickLine(S) { if (!KICK_LINE || !S || S.putt || !S.rd || !S.land || !S.end) return undefined; const x = (S.end.u - S.land.u) * S.rd.v - (S.end.v - S.land.v) * S.rd.u; return Math.abs(x) > KICK_LINE.yd ? t => !KICK_LINE.no.test(t) : undefined; } /* v1.86 KICK_LINE: the lines that still fit a ball that kicked sideways after landing (undefined: all of them) */\n"
     "function callLie(S, L, at) { /* the caddie's call and the big stamp for where the ball is */\n")

s = open(IDX, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.86'", s, count=1)
if s2 != s: open(IDX, 'w', encoding='utf-8').write(s2)
print('v1.86 SIDE_KICK + KICK_LINE applied')
