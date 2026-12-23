#!/usr/bin/env python3
"""DIAL_ZONE (Neil 22 Dec 20:29, 'Yes' to showing the real zone on every shot): the dial's green 'perfect' zone was baked into its stored pictures, so it never changed: 20 degrees on fairways, tees and greens, whatever the club,
golfer, lie or shot (really 14 for a drive, ~37 for a pitch, ~120 for a putt). It's now a live arc over the pictures, the very window the swing is judged by (Q_LO, Q_HI). The pictures no longer hold it, so
all golfers share one set (a new golfer drew 15 of the 18 again under the loading screen); the old ones are dropped (dial cache k2). The swing itself is unchanged. false = as v2.23. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
W = 'src/js/gm-swing.js'
edit('src/js/gm-flags.js', "const FESC_WARM = true;", "const DIAL_ZONE = true; /* DIAL_ZONE (Neil 22 Dec 20:29): the dial's green zone is the real one, live, on every shot; it was baked into the dial's pictures at one size. false = as v2.23 */\nconst FESC_WARM = true;")
p = os.path.join(R, W); s = open(p, encoding='utf-8').read()
if 'const ZN = ' not in s:
    i = s.index('  <path id="perfZone" d="'); j = s.index('</g>`', s.index('<g id="perfTicks">', i)); j = s.index("join('')}</g>", i) + len("join('')}</g>"); z = s[i:j]; assert z.count('perfTicks') == 1 and len(z) < 900
    s = s[:i] + '${DIAL_ZONE ? \'\' : `' + z.strip() + '`}' + s[j:]
    s = s.replace("function boilGroup(sd, lie) {", "const ZN = { lo: -1, hi: -1, p: null, t: null }; /* DIAL_ZONE: the zone as drawn */\nfunction zoneDraw() { /* DIAL_ZONE: the green zone and its two ticks as the swing is judged now (renderDial, when they've changed and the dial can be seen) */\n  if (!ZN.p) { ZN.p = $('#perfZone'); ZN.t = $('#perfTicks'); if (!ZN.p || !ZN.t) return; } ZN.lo = Q_LO; ZN.hi = Q_HI; const a = clamp(Q_LO, 0, Q_MAX), b = clamp(Q_HI, 0, Q_MAX);\n  ZN.p.setAttribute('d', arc(qAng(a), qAng(b), RA)); ZN.t.setAttribute('d', [a, b].map(q => { const m = pt(qAng(q), RA - 8.6), n = pt(qAng(q), RA + 8.6); return `M${m.x.toFixed(1)} ${m.y.toFixed(1)}L${n.x.toFixed(1)} ${n.y.toFixed(1)}`; }).join('')); }\nfunction boilGroup(sd, lie) {", 1)
    a = '<path id="pwrFill" d="'; assert s.count(a) == 1
    s = s.replace(a, '${DIAL_ZONE ? `<path id="perfZone" d="" stroke="#22d39a" stroke-width="12.6" fill="none" stroke-linecap="butt"/><path id="perfTicks" d="" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>` : \'\'}\n' + a)
    a = "  const z = $('#perfZone'), tk = $('#perfTicks'); if (!z || !tk) return;"; assert s.count(a) == 1
    s = s.replace(a, "  if (DIAL_ZONE) return; /* (renderDial draws it) */" + a[1:])
    a = "  // power fill\n  if (SW.phase === 'back')"; assert s.count(a) == 1
    s = s.replace(a, "  if (DIAL_ZONE && (ZN.lo !== Q_LO || ZN.hi !== Q_HI)) zoneDraw();\n" + a)
    a = "DIAL_KEEP_X ? 'teeparty-dial-k1'"; assert s.count(a) == 1; s = s.replace(a, "DIAL_KEEP_X ? (DIAL_ZONE ? 'teeparty-dial-k2' : 'teeparty-dial-k1')")
    open(p, 'w', encoding='utf-8').write(s)
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.24'", t, count=1)
if u != t: open(p, 'w', encoding='utf-8').write(u)
print('DIAL_ZONE applied')
