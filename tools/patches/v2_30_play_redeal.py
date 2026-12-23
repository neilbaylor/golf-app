#!/usr/bin/env python3
"""PLAY_REDEAL (Neil 23 Dec 08:17: 'we have the loader very briefly before we show the course crest transition'): Play on a course already played since the page opened builds its first hole again for its new pin
(HUNT_PIN_AT_PLAY; five courses since v2.12), under the loader. That hole, new pin and all, is now built behind the home screen beforehand, like the other courses' first holes; the fly-over keeps the old pin till Play.
Play before it's ready: the loader, as before, for what's left. false = as v2.29. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
L = 'src/js/gm-loop.js'
edit('src/js/gm-flags.js', "const QUICK_WARM = { n: 10 };", "const PLAY_REDEAL = true; /* PLAY_REDEAL (Neil 23 Dec): a played course's first hole, with its next pin, built behind the home screen, so Play needn't show the loader first. false = built at Play, as v2.29 */\nconst QUICK_WARM = { n: 10 };")
edit(L, "flag.free(hs.ud.flag); } catch (e) {} hs.ud.flag = null; } } /* (FLAG_PRE: its flag's faces too) */ jobs.delete(HD.key);", "flag.free(hs.ud.flag); } catch (e) {} hs.ud.flag = null; } } /* (FLAG_PRE: its flag's faces too) */ if (jobs.get(HD.key) === HD) jobs.delete(HD.key); /* (PLAY_REDEAL: never the other build of the same hole) */")
edit(L, "    if (old && old !== HD) { let home = false; try { home = MENU.on; } catch (e) {} if (", "    let RJ = PLAY_REDEAL && old && old !== HD ? jobs.get(old.key) : null; if (RJ && (RJ === old || !RJ.ready || RJ.err)) { if (RJ !== old) drop(RJ); RJ = null; } /* PLAY_REDEAL: leaving a played first hole: its next build kept in its place if it's ready, else let go */\n    if (old && old !== HD) { let home = false; try { home = MENU.on; } catch (e) {} if (!RJ && ")
edit(L, "    if (home && typeof window !== 'undefined' && window.__seaNext === CID", "    const rdl = PLAY_REDEAL && home && MENU.on && HUNT_PIN_AT_PLAY && cur.played && pinRoll(CID) && cur.i === NINE.first(CID) && !window.__mpRoom && !window.__mpIn ? keyOf(CID, cur.i) : ''; if (rdl) need.add(rdl); /* PLAY_REDEAL */\n    if (home && typeof window !== 'undefined' && window.__seaNext === CID")
edit(L, "const [c, i] = k.split(':'); const J = start(c, +i); if (KEEP_HOME1 && !home", "const [c, i] = k.split(':'); const J = start(c, +i); if (k === rdl) J.redeal = true; if (KEEP_HOME1 && !home")
edit(L, "    if (!fresh && cur && cur.cid === cid && cur.i === i) { cancel(); if (then) then(); return; }\n    let HD = jobs.get(keyOf(cid, i)); if (!HD || HD.err || fresh) {", "    const RD = jobs.get(keyOf(cid, i)), rd = !!(RD && RD.redeal && !RD.err && (fresh || newRound) && !window.__mpRoom && !window.__mpIn); /* PLAY_REDEAL: already on its way, or built (never in a room: its pins are the room's) */\n    if (!fresh && !rd && cur && cur.cid === cid && cur.i === i) { cancel(); if (then) then(); return; }\n    let HD = jobs.get(keyOf(cid, i)); if (!HD || HD.err || (fresh && !rd)) {")
edit(L, "if (KEEP_HOME1 && HD.keepPins && HD.ready && !HD.warmed) warmOne(HD);", "if (((KEEP_HOME1 && HD.keepPins) || HD.redeal) && HD.ready && !HD.warmed) warmOne(HD);")
edit(L, "pl = HD.played, ba = HD.bootA; drop(HD); const J = start(HD.cid, HD.i); J.keepPins = kp;", "pl = HD.played, ba = HD.bootA, re = HD.redeal; drop(HD); const J = start(HD.cid, HD.i); J.redeal = re; J.keepPins = kp;")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.30'", t, count=1)
if u != t: open(p, 'w', encoding='utf-8').write(u)
print('PLAY_REDEAL applied')
