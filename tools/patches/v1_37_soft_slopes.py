# v1.37 (Neil 17 Dec): "let's also reduce the slopes (especially run offs) on Coniferous and Palisade."
# SOFT_SLOPES (gm-flags): per course (pinevalley = Coniferous Club, riviera = Palisade Country Club), on top of the greens' own relief scale
# (PV_GREEN_K / RIV_GREEN_K, v867 / v818), the same run-off shaping OslerBrook has had since v746 (OSL_RUNOFF, Neil 1-2 Dec):
#   gk:   the green's relief about its mean height scaled again (so its slopes are gk x today's; same tiers, breaks and shapes)
#   ks:   the ground round the green (the collar, the run-offs, the near approach) scaled about the green's mean height by ks out to 'flat'
#         yds off the green, then eased back to the real ground by 'out' yds (was: the green's softening eased out over 6.6 yds, which
#         steepened the bank just off it). No fade at water (OslerBrook's has one): water is painted
#         on the ground, so its bed moves with its banks; a fade there made a step in the bank.
#         Bunkers near the green are part of that ground, so they get shallower with it, as OslerBrook's did (a draft kept
#         their depth by moving the sand with its rim, but where a bunker touches the green or another bunker it left creases in
#         the ground, so it was dropped).
#   hole: per-hole overrides of any of these.
# One height function (terrainH -> groundHeight) feeds the physics, the putt read and the drawn ground, so they stay matched; trees,
# bushes, lips, pots and digs are placed from it after the hole is built. null = the ground as before v1.37.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]


def sub(f, pairs, n=1):
    p = R / f; s = p.read_text(); s0 = s
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == n, (f, a[:80], s.count(a))
        s = s.replace(a, b)
    if s != s0: p.write_text(s)


edit = lambda f, a, b: sub(f, [(a, b)])

# 1. the flag
edit('src/js/gm-flags.js', "const PV_GREEN_K = {",
     "const SOFT_SLOPES = { pinevalley: { gk: .7, ks: .7, flat: 6, out: 14, hole: { 1: { out: 24 }, 9: { out: 24 }, 13: { out: 32 } } }, riviera: { gk: .75, ks: .7, flat: 6, out: 14, hole: { 2: { out: 24 }, 18: { out: 24 } } } }; "
     "/* v1.37 (Neil 17 Dec, \"let's also reduce the slopes (especially run offs) on Coniferous and Palisade\"): per course, on top of PV_GREEN_K / RIV_GREEN_K: "
     "gk scales each green's relief again (slopes x gk; tiers, breaks and shapes kept); the ground round the green (collar, run-offs, near approach) is scaled "
     "about the green's mean height by ks out to 'flat' yds, then eased back to the real ground by 'out' yds, as OSL_RUNOFF does on OslerBrook (no fade at water: "
     "its bed moves with its banks; bunkers near the green get shallower with the ground). hole: { n: { ...overrides } } (Coniferous 1, 9 and 13, Palisade 2 and 18 sit well above their approach: their ease runs out further so the approach doesn't steepen). Neil 17 Dec, on the first draft (ks .5 / .6, out 22): \"soften the run-offs a little less to keep more depth\": ks .7 and a shorter ease (14 yds), so bunkers near the green keep ~85-90% of their depth. "
     "null = the ground as before v1.37 */\n"
     "const PV_GREEN_K = {")

# 2. the relief grid (buildDataHoleG)
H = 'src/js/gm-holes.js'
edit(H, "const ORO = OSL_RUNOFF && d.course === 'osler' ? OSL_RUNOFF : null; /* OSL_RUNOFF */",
     "const SSL = SOFT_SLOPES && SOFT_SLOPES[d.course] ? { ...SOFT_SLOPES[d.course], ...((SOFT_SLOPES[d.course].hole || {})[d.HOLE && d.HOLE.n] || {}) } : null; /* SOFT_SLOPES: this course's (and hole's) numbers */ "
     "const ORO = OSL_RUNOFF && d.course === 'osler' ? OSL_RUNOFF : SSL; /* OSL_RUNOFF */")
edit(H, "const GREEN_K = { 1: .65, 2: .6, 3: .7,", "const GREEN_K = ({ 1: .65, 2: .6, 3: .7,")
edit(H, "17: .9, 18: .65 }[AN] ?? d.greenK ?? 1, [RE0, RE1]", "17: .9, 18: .65 }[AN] ?? d.greenK ?? 1) * (SSL ? SSL.gk ?? 1 : 1) /* (SOFT_SLOPES.gk) */, [RE0, RE1]")
sub(H, [("RW.a[j * RW.nu + i] = (ORO ? oroF(g, u, v) : (GREEN_K - 1) * (1 - x * x * (3 - 2 * x))) * (RE0 ? clamp((-wAt(u, v) - 1.5) / 1.5, 0, 1) : ORO ? clamp(-wAt(u, v) / 3, 0, 1) : 1);",
         "RW.a[j * RW.nu + i] = (ORO ? oroF(g, u, v) : (GREEN_K - 1) * (1 - x * x * (3 - 2 * x))) * (RE0 ? clamp((-wAt(u, v) - 1.5) / 1.5, 0, 1) : ORO && !SSL ? clamp(-wAt(u, v) / 3, 0, 1) : 1);")], n=2)

# 3. the build label
p = R / 'src/index.html'; s = p.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.37'", s, count=1)
if s2 != s: p.write_text(s2)
print('v1.37 soft slopes: ok')
