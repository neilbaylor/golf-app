#!/usr/bin/env python3
"""v3.05: old link switches removed (Neil 26 Dec: "Delete any other unused flags we have too. Old ones etc").
Each one becomes the constant it already was for everyone, so nothing changes without a link in the address:
 undo links of things accepted: ?nohomefix ?noswipe ?noswipe2 ?nohandoff ?nohandoff2 ?nocalmpick ?noprhold ?nopralign ?noorder
   ?nounpack ?noreadkeep ?nohkearly ?nobootline ?nobubblefit ?nobubblecopy ?nobubblestill ?shadowhatch ?nopace ?notuftkeep
   ?nocardboot ?cardnolate ?gb=0 ?gb=loop ?tb=0 ?tb=loop ?rw=0
 test links that stay off: ?lean ?cardworker ?cardgpu ?warmlite (their code is dormant, not yet cut out).
Kept: ?prof ?noprof ?nomaps ?maps ?nocardkeep ?noswipekeep ?nolaneaware ?nomapfirst ?nomapswap ?notilekeep ?nosigall
 ?tuftcheck, the untested ?pumphop ?lanes ?nine ?facefade, and the tools ?pr ?shaders ?an ?noan ?six ?room. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
E = {
 'js/gm-course.js': [
  ("const GROUND_BATCH = /[?&]gb=0\\b/.test(location.search) ? false : (GB_DEFAULT || /[?&]gb\\b/.test(location.search)) ? { multi: !/[?&]gb=loop\\b/.test(location.search), slots: 32, maxV: 65535 } : false;", "const GROUND_BATCH = GB_DEFAULT ? { multi: true, slots: 32, maxV: 65535 } : false; /* (v3.05: the ?gb links are gone) */"),
  ("const TREE_BATCH = /[?&]tb=0\\b/.test(location.search) ? false : (TB_DEFAULT || /[?&]tb\\b/.test(location.search)) ? { multi: !/[?&]tb=loop\\b/.test(location.search) } : false;", "const TREE_BATCH = TB_DEFAULT ? { multi: true } : false; /* (v3.05: the ?tb links are gone) */"),
  ("__SP.ROUGH_WORKER = () => (!/[?&]rw=0/.test(location.search));", "__SP.ROUGH_WORKER = () => (true); /* (v3.05: ?rw=0 is gone) */"),
  ("; ?notuftkeep = off): ${S.hit} reused in", "): ${S.hit} reused in"),
 ],
 'index.html': [
  ("const CD_WARM_BIG = /[?&]warmlite\\b/.test(location.search);", "const CD_WARM_BIG = false; /* (v3.05: ?warmlite is gone) */"),
  ("const HOME_FIX = !/[?&]nohomefix\\b/.test(location.search); const SWIPE_PIN = /[?&]noswipe\\b/.test(location.search) ? null : { n: 2 };", "const HOME_FIX = true; const SWIPE_PIN = { n: 2 }; /* (v3.05: ?nohomefix and ?noswipe are gone) */"),
  ("const SWIPE = !/[?&]noswipekeep\\b/.test(location.search) && !/[?&]noswipe\\b/.test(location.search) ? { cad: 300 } : null;", "const SWIPE = !/[?&]noswipekeep\\b/.test(location.search) ? { cad: 300 } : null;"),
  ("const HAND_OFF = !/[?&]nohandoff\\b/.test(location.search);", "const HAND_OFF = true; /* (v3.05: its link is gone) */"),
  ("const HAND_OFF2 = !/[?&]nohandoff2\\b/.test(location.search);", "const HAND_OFF2 = true; /* (v3.05: its link is gone) */"),
  ("const CALM_PICK = !/[?&]nocalmpick\\b/.test(location.search);", "const CALM_PICK = true; /* (v3.05: its link is gone) */"),
  ("try { if (/[?&]nohkearly\\b/.test(location.search) || !window.indexedDB) return; var T = window.__hkT", "try { if (!window.indexedDB) return; var T = window.__hkT"),
  ("try { if (/[?&]nocardkeep\\b/.test(location.search) || /[?&]nocardboot\\b/.test(location.search) || !window.indexedDB) return;", "try { if (/[?&]nocardkeep\\b/.test(location.search) || !window.indexedDB) return;"),
 ],
 'js/gm-flags.js': [
  ("const CARD_CPU_BOOT = !/[?&]cardgpu\\b/.test(location.search);", "const CARD_CPU_BOOT = true; /* (v3.05: ?cardgpu is gone) */"),
  ("const CARD_WORKER = /[?&]cardworker\\b/.test(location.search);", "const CARD_WORKER = false; /* (v3.05: ?cardworker is gone; it stays off) */"),
  ("const CARD_BOOT = CARD_KEEP && !/[?&]nocardboot\\b/.test(location.search) ? { late: !/[?&]cardnolate\\b/.test(location.search) } : null;", "const CARD_BOOT = CARD_KEEP ? { late: true } : null; /* (v3.05: ?nocardboot and ?cardnolate are gone) */"),
  ("const LEAN_ROUND = /[?&]lean\\b/.test(location.search) ? { pill: 24 } : false;", "const LEAN_ROUND = false; /* (v3.05: ?lean is gone: the maps are on for everyone) */"),
  ("const SWIPE2 = /[?&]noswipe2\\b/.test(location.search) ? null : { hud: 1600 };", "const SWIPE2 = { hud: 1600 }; /* (v3.05: its link is gone) */"),
  ("const UNPACK = /[?&]nounpack\\b/.test(location.search) ? null : { ms: 3, n: 12, max: 2.5e6 };", "const UNPACK = { ms: 3, n: 12, max: 2.5e6 }; /* (v3.05: its link is gone) */"),
  ("const READ_KEEP = /[?&]noreadkeep\\b/.test(location.search) ? null : { wait: 2500, max: 3e6 };", "const READ_KEEP = { wait: 2500, max: 3e6 }; /* (v3.05: its link is gone) */"),
  ("putt-read grids kept (READ_KEEP; ?noreadkeep = off): ", "putt-read grids kept (READ_KEEP): "),
  ("const BOOT_LINE = (() => { try { return !/[?&]nobootline\\b/.test(location.search); } catch (e) { return true; } })();", "const BOOT_LINE = true; /* (v3.05: its link is gone) */"),
  ("const BUBBLE_FIT = /[?&]nobubblefit\\b/.test(location.search) ? null : { min: 16, pad: 1 };", "const BUBBLE_FIT = { min: 16, pad: 1 }; /* (v3.05: its link is gone) */"),
  ("const BUBBLE_COPY = !/[?&]nobubblecopy\\b/.test(location.search);", "const BUBBLE_COPY = true; /* (v3.05: its link is gone) */"),
  ("const BUBBLE_STILL = !!BUBBLE_FIT && !/[?&]nobubblestill\\b/.test(location.search);", "const BUBBLE_STILL = !!BUBBLE_FIT; /* (v3.05: its link is gone) */"),
  ("const SHADOW_PLAIN = !/[?&]shadowhatch\\b/.test(location.search);", "const SHADOW_PLAIN = true; /* (v3.05: ?shadowhatch is gone) */"),
  ("const TUFT_KEEP = /[?&]notuftkeep\\b/.test(location.search) ? null : { mb: 12, wait: 1500, check: /[?&]tuftcheck\\b/.test(location.search) };", "const TUFT_KEEP = { mb: 12, wait: 1500, check: /[?&]tuftcheck\\b/.test(location.search) }; /* (v3.05: ?notuftkeep is gone) */"),
 ],
 'js/gm-loop.js': [
  ("const PR_HOLD = /[?&]noprhold\\b/.test(location.search) ? null : { base: 180000,", "const PR_HOLD = { base: 180000,"),
  ("const PR_ALIGN = !/[?&]nopralign\\b/.test(location.search);", "const PR_ALIGN = true; /* (v3.05: its link is gone) */"),
  ("const ORDER_NEXT = !/[?&]noorder\\b/.test(location.search);", "const ORDER_NEXT = true; /* (v3.05: its link is gone) */"),
 ],
 'js/gm-scenery.js': [
  ("/Chrome\\/|Chromium\\//.test(navigator.userAgent) && !/[?&]nopace\\b/.test(location.search) ? { mb: 8,", "/Chrome\\/|Chromium\\//.test(navigator.userAgent) ? { mb: 8,"),
 ],
}
for fn, L in E.items():
    s = rd(fn)
    for a, b in L:
        if a not in s:
            assert b in s, (fn, a[:60]); continue
        assert s.count(a) == 1, (fn, a[:60], s.count(a)); s = s.replace(a, b)
    if fn == 'index.html':
        m = re.search(r"BUILD = 'v([0-9.]+)'", s)
        if float(m.group(1)) < 3.05: s = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.05'", s, count=1)
    wr(fn, s)
print('ok')
