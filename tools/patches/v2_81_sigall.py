#!/usr/bin/env python3
"""SIG_ALL (ON; ?nosigall = as v2.78): the putt-read grid a device keeps for a hole (READ_KEEP, v2.78) survives a release that does not change that hole's grid.
v2.78 signs a kept grid with the build label + every script's hash + the later-holes data files + the browser: every release throws all 99 away.
Now tools/hk_sig.js also works out, for EVERY hole of every course (99), a fingerprint of the grid itself (the result: its four arrays and its two sets of lines, hashed),
with no scenery, painting or GPU (about half a minute for the 99 in one page; made twice with different pins, and checked against the real build's grid of the opening holes).
tools/hk_sig.json keeps them as all.r.<course> = six characters a hole; the build puts them on the page as window.__hks['*'] (about 0.75 KB) and hkSigOf(course, hole, 'r')
returns 'r1.<the six>' for a hole that has one (else the build's signature, as v2.78). The browser stays in the signature (rdkSig).
Unchanged: the record's check sum, and READ.make's two-row check of a kept grid against a fresh working-out (a mismatch works it out again and counts as "didn't match").
A record now also carries the build label that made it (b), so ?prof can say how many reused grids were worked out under an earlier release.
Another kind later (tuftkeep's placement numbers, say 't'): see the head of tools/hk_sig.js; in the game it is only hkSigOf(cid, n, 't').
Numbers only. No BUILD bump. Also edits tools/build.py (the page's window.__hks gets the '*' table). tools/hk_sig.js is a whole new file (not made by this patch)."""
import os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def edit(rel, a, b, n=1):
    p = os.path.join(R, rel); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == n, (rel, a[:60], s.count(a)); s = s.replace(a, b); open(p, 'w', encoding='utf-8').write(s)


F = 'src/js/gm-flags.js'
# the switch and the table's reader, as new statements before hkSigOf
edit(F, "const hkSigOf = (cid, n, k) => {",
     "const SIG_ALL = !/[?&]nosigall\\b/.test(location.search); /* SIG_ALL (v2.80, Neil ships several times a day: every release threw all the kept putt-read grids away): tools/hk_sig.js fingerprints the result for every hole of every course, not only the opening holes' (window.__hks['*'] = { kind: { course: six characters a hole, dots = none } }; kind r: READ_KEEP's grid), so a release that doesn't change a hole's grid keeps it. The kept grid's check sum and its two-row check against a fresh working-out are as before. ?nosigall (false) = signed by the build, as v2.78 */\n"
     "const sigAllOf = (cid, n, k) => { const a = SIG_ALL && HOLE_SIG && window.__hks && window.__hks['*'], t = a && a[k] && a[k][cid], x = typeof t === 'string' && n >= 1 ? t.substr((n - 1) * 6, 6) : ''; return x.length === 6 && x !== '......' ? x : ''; }; /* SIG_ALL: hole n's fingerprint of kind k ('' : none) */\n"
     "const sigAllN = k => { const a = SIG_ALL && HOLE_SIG && window.__hks && window.__hks['*'], t = a && a[k]; let c = 0; if (t) for (const id in t) for (let i = 0; i + 6 <= t[id].length; i += 6) if (t[id].substr(i, 6) !== '......') c++; return c; }; /* (for ?prof: how many holes have one) */\n"
     "const hkSigOf = (cid, n, k) => {")
edit(F, "return s && s[k] ? 'r1.' + s[k] : hkSig(); };",
     "if (!(s && s[k])) { const x = sigAllOf(cid, n, k); if (x) return 'r1.' + x; } /* SIG_ALL */ return s && s[k] ? 'r1.' + s[k] : hkSig(); };")
# a record carries the build label that made it
edit(F, "rec: { sig: rdkSig(cid, n), a: rec.a,", "rec: { sig: rdkSig(cid, n), b: BUILD /* SIG_ALL */, a: rec.a,")
# ?prof: reused from an earlier release
edit(F, "how = 'reused'; S.hit++;", "how = 'reused'; S.hit++; if (me.took.b && me.took.b !== BUILD) S.rel = (S.rel || 0) + 1; /* SIG_ALL */")
edit(F, "' (was ' + (me.took.ms || '?') + ')'", "' (was ' + (me.took.ms || '?') + (me.took.b && me.took.b !== BUILD ? ', from ' + me.took.b : '') + ')'")
edit(F, "${S.hit} reused in ${r(S.hitMs)} ms", "${S.hit} reused (${S.rel || 0} of them worked out under an EARLIER release) in ${r(S.hitMs)} ms")
edit(F, "${S.old} from another release or browser", "${S.old} ${sigAllN('r') ? \"with another fingerprint (the hole's grid changed in a release, kept before v2.80, or another browser)\" : 'from another release or browser'}")
edit(F, "${RDK.why ? ' · store: ' + RDK.why : ''}", "${RDK.why ? ' · store: ' + RDK.why : ''} · signed ${sigAllN('r') ? 'per hole by the result (SIG_ALL: ' + sigAllN('r') + \" holes' fingerprints in this release; ?nosigall = by the build)\" : SIG_ALL ? 'by the build (this release has no per-hole fingerprints: tools/hk_sig.js was not run)' : 'by the build (?nosigall)'}")

# the build: the page's window.__hks gets the every-hole table under '*'
edit('tools/build.py', "if j.get('src') == hk_src(): return json.dumps(j['sig'], separators=(',', ':'), sort_keys=True)",
     "if j.get('src') == hk_src(): return json.dumps(dict(j['sig'], **({'*': j['all']} if j.get('all') else {})), separators=(',', ':'), sort_keys=True) # SIG_ALL (v2.80): '*': every hole's fingerprints, { kind: { course: six characters a hole } }")
print('v2_80_sigall applied')
