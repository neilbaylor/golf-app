#!/usr/bin/env python3
r"""SWIPE2 (25 Dec, Neil on home-screen course switches: "Yes make sure to do that"): two follow-ups to v2.77's SWIPE_PIN.
ON by default; ?noswipe2 = exactly as v2.85 for this tab. No BUILD bump.

1. The band cull stays armed through a course switch (gm-loop.js).
   HOME_BAND_CULL (the fly-over leaves out what the golfers' band covers) was dropped at every switch (MENU.hold, and the
   class changes on #homeFade / #courses that its watcher saw) and came back only after strict reads once the sky dip's
   fade had ended: the old hole's dip-in pictures and the new hole's first pictures were drawn without it.
   Now, from homeTo() until the hold is over and the dip's `on` and `quick` classes are both off (HBW.sw):
     - a change of only #homeFade's on / quick or #courses' flipNow (an opacity, its duration, the crests' transition list:
       none can move or uncover the band; the same list as SWIPE_PIN's) does not drop the cull (hbcMut);
     - MENU.hold does not drop a cull that is armed (hbcKeep);
     - the first picture of the new hole checks the band with one read (the safety read's own test, HBW.chk): a band that
       moved, faded or is animating drops the cull at once and it arms again the old way.
   Anything else (a resize, a rotation, a font arriving, the title pin's style, any other class / style / hidden under
   #boot, the size of #boot or a child) drops it exactly as before. Outside a switch (the fly-over's own seam dip, a tap
   on the course already up) nothing changes.
   SWITCH_WARM's hidden picture of the new hole (drawn once under the sky) is still drawn WITHOUT the cull, as in v2.85:
   whatever the phone prepares at first draw is prepared for everything in view, out of sight.

2. The hidden round HUD is not refreshed in the switch (gm-flags.js, gm-swing.js, gm-holes.js, gm-loop.js, gm-home.js).
   On the settled home screen the round's HUD (#top, #mid, #bottom: visibility hidden) and the fly-over's TV card (#flyUI:
   display none) can't be seen, but each hole swap wrote them: holeUI in the swap's frame (the crest's data: URL into
   --logo, the hole tag: a layout of the page), and the caddie set-up's closing updateHUD a few frames later (fitLieRow's
   forced layout). Now, at home (MENU.on, #app.atHome, not the titles or the loading screen) and only for the plain tee
   shot (lie tee, full swing, none of #app's putting / onGreen / shortgame / nocurve / hasMode classes: so the refresh
   could only have written inside the hidden HUD), both are put off (hudDefer) and run once, in their order, by hudFlush:
     - quiet:  the first home frame SWIPE2.hud (1600) ms after the last one put off (so past the 1.5 s that ?prof watches after a switch), the caddie set-up done, no hold;
     - press:  the first frame after Play is pressed (the crest is closing: PTX.busy), not in the press itself;
     - play:   setHome(false), whatever is still waiting (after PICKQ.flush's own refresh; MP tee-off, the Season, the tutorial);
     - now:    a refresh that may not wait (not a tee shot, #app's classes would change) runs the waiting TV card first.
   A put-off refresh keeps its HUD_LATER (the caddie's closing refresh leaves its label fits to the round's first frame,
   as before). holeUI's two words for the pine lie (LIES.pine.name) are still set at once.

?prof (PROF_SWIPE): each switch's line ends with "pictures without the band cull" and "HUD layout deferred: yes/no", and a
summary line counts the quiet class changes, check reads, bands found moved, and where the put-off refreshes ran."""
import os, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
if 'const SWIPE2 = ' in open(os.path.join(R, 'src/js/gm-flags.js'), encoding='utf-8').read():
    print('v2_86_swipe2: already applied'); sys.exit(0)
def patch(rel, pairs):
    p = os.path.join(R, rel); s = open(p, encoding='utf-8').read(); s0 = s
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (rel, s.count(a), a[:90]); s = s.replace(a, b)
    if s != s0: open(p, 'w', encoding='utf-8').write(s)

patch('src/js/gm-flags.js', [
    ("let LS_LATER = false, HUD_LATER = false;",
     "let LS_LATER = false, HUD_LATER = false; "
     r"const SWIPE2 = /[?&]noswipe2\b/.test(location.search) ? null : { hud: 1600 }; /* SWIPE2 (v2.86, home course switches; ?noswipe2 = as v2.85): (1) HOME_BAND_CULL stays armed through a switch: only #homeFade's on / quick and #courses' flipNow change, which cannot move the band; one read on the new hole's first picture checks it (hbcMut / hbcKeep / HBW.chk, gm-loop); (2) the round's HUD and the fly-over's TV card, both hidden on the home screen, are not written in the switch: put off (hudDefer) and run once hud ms later, in the first frame after Play is pressed, or at setHome(false) (hudFlush) */ "
     "const HUDQ = { ok: false, ui: false, hud: false, later: true, at: 0, run: false, n: { def: 0, real: 0, quiet: 0, press: 0, play: 0, now: 0 } }; /* SWIPE2: what waits (the TV card + hole tag: holeUI; the HUD: updateHUD), the waiting refresh's HUD_LATER, when the last one was put off, a flush in progress; counts (?prof, tests); ok: the home screen has had a frame of its own (nothing waits during start-up, when the game's later names are not there yet) */ "
     "function hudDefer(k) { /* SWIPE2: may this write of the hidden HUD wait? Only on the settled home screen, and for the HUD only the plain tee shot whose refresh changes none of #app's classes (so it writes inside the hidden HUD alone) */ if (!SWIPE2 || !SWIPE2.hud || !HUDQ.ok || HUDQ.run || !MENU.on || INTRO.on || BOOT_HOLD) return false; const c = app.classList; if (!c.contains('atHome')) return false; "
     "if (k === 'hud') { if (G.lie !== 'tee' || G.mode !== 'full' || G.view === 'flight' || c.contains('putting') || c.contains('onGreen') || c.contains('shortgame') || c.contains('nocurve') || c.contains('hasMode') || shortGame() || noCurve()) return false; HUDQ.later = (HUDQ.hud ? HUDQ.later : true) && HUD_LATER; } "
     "HUDQ[k] = true; HUDQ.at = performance.now(); HUDQ.n.def++; return true; } "
     "function hudFlush(why) { /* SWIPE2: the put-off writes, in their order (the TV card, then the HUD with the HUD_LATER it was asked with). While a caddie set-up holds the HUD its refresh keeps waiting (its end asks again) */ if (!HUDQ.ui && !HUDQ.hud) return; const held = HUDQ.hud && CADDIE_FAST2 && HUD_HOLD > 0; if (held && !HUDQ.ui) return; if (held && why !== 'play' && why !== 'now') return; "
     "HUDQ.run = true; const l0 = HUD_LATER; try { if (HUDQ.ui) { HUDQ.ui = false; holeUI(); } if (HUDQ.hud && !held) { HUDQ.hud = false; HUD_LATER = HUDQ.later; updateHUD(); } } catch (e) { console.error(e); } finally { HUD_LATER = l0; HUDQ.run = false; } HUDQ.n[why]++; }"),
])

patch('src/js/gm-swing.js', [
    ("function updateHUD0() { if (CADDIE_FAST2 && HUD_HOLD) return;",
     "function updateHUD0() { if (CADDIE_FAST2 && HUD_HOLD) return; if (hudDefer('hud')) return; HUDQ.hud = false; HUDQ.n.real++; if (HUDQ.ui && !HUDQ.run) hudFlush('now'); /* SWIPE2: hidden on the home screen: later (a refresh that can't wait runs the waiting TV card first) */"),
])

patch('src/js/gm-holes.js', [
    ("AUGD.LAB.waste ? 'Waste area' : 'Pine straw';",
     "AUGD.LAB.waste ? 'Waste area' : 'Pine straw'; if (hudDefer('ui')) return; HUDQ.ui = false; /* SWIPE2: on the home screen the card (display none) and the hole tag (hidden HUD) wait; hudFlush calls this again, whole */"),
])

patch('src/js/gm-home.js', [
    ("MENU.on = on; app.classList.toggle('atHome', on);",
     "MENU.on = on; if (!on) hudFlush('play'); /* SWIPE2: whatever of the HUD still waited, before it shows */ app.classList.toggle('atHome', on);"),
])

patch('src/js/gm-loop.js', [
    ("const HBW = { hook: false,",
     "const HBC_QUIET = { homeFade: ['on', 'quick'], courses: ['flipNow'] }; /* SWIPE2: by element id, the classes that cannot move, resize or uncover the band (the sky dip under it: an opacity and its duration; the crests' transition list) */ "
     r"function hbcCls(c, s) { return String(c || '').split(/\s+/).filter(x => x && s.indexOf(x) < 0).sort().join(' '); } "
     "function hbcMut(rs, w) { /* SWIPE2: during a course switch (HBW.sw: homeTo until the hold is over and the dip's on and quick are both off) a batch of only those class changes leaves the cull armed; anything else, and everything outside a switch, drops it as before */ let q = !!HBW.sw; if (q) for (const r of rs) { const g = r.target, s = r.type === 'attributes' && r.attributeName === 'class' && g ? HBC_QUIET[g.id] : null; if (!s || hbcCls(r.oldValue, s) !== hbcCls(g.className, s)) { q = false; break; } } if (HBW.sw && !MENU.hold) { const hf = document.getElementById('homeFade'); if (!(hf && (hf.classList.contains('quick') || hf.classList.contains('on')))) HBW.sw = 0; /* (the switch is over) */ } if (q) HBW.quiet++; else w(); } "
     "function hbcKeep() { if (SWIPE2 && HBW.sw && HBW.ok && !HBW.dirty && HBW.prev) { HBW.kept++; return true; } return false; } /* SWIPE2: a switch's hold does not drop a cull that is armed */ "
     "const HBW = { sw: 0, chk: false, quiet: 0, vr: 0, kept: 0, hook: false,"),
    ("try { const mo = new MutationObserver(w), ro = window.ResizeObserver ? new ResizeObserver(w) : null;",
     "if (SWIPE2) o.attributeOldValue = true; try { const mo = new MutationObserver(SWIPE2 ? rs => hbcMut(rs, w) : w), ro = window.ResizeObserver ? new ResizeObserver(w) : null;"),
    ("if (MENU.on && !MENU.hold && !INTRO.on && !BOOT_HOLD && !(PLAY_TX && PTX.busy) && B && !B.hidden && B.classList.contains('home')",
     "if (MENU.on && (!MENU.hold || hbcKeep()) && !INTRO.on && !BOOT_HOLD && !(PLAY_TX && PTX.busy) && B && !B.hidden && B.classList.contains('home')"),
    (": now - HBW.at >= HOME_BAND_CULL.safe) { HBW.at = now; HBW.n.reads++;",
     ": HBW.chk || now - HBW.at >= HOME_BAND_CULL.safe) { HBW.at = now; HBW.n.reads++; if (HBW.chk) { HBW.chk = false; if (!arm) HBW.vr++; } /* SWIPE2: the new hole's first picture: one check read */"),
    ("on = HBW.ok && !HBW.dirty; } else { HBW.ok = false; HBW.dirty = true; HBW.prev = null; }",
     "on = HBW.ok && !HBW.dirty; } else { HBW.ok = false; HBW.dirty = true; HBW.prev = null; HBW.chk = false; }"),
    ("function homeTo(cid) { const hf = $('#homeFade'); hf.classList.add('quick');",
     "function homeTo(cid) { const hf = $('#homeFade'); if (SWIPE2) HBW.sw = 1; /* SWIPE2: a course switch begins */ hf.classList.add('quick');"),
    ("MENU.t = .35; if (SWITCH_WARM) { try { homeCam(0); updateCull();",
     "MENU.t = .35; if (SWIPE2 && HBW.sw) HBW.chk = true; /* SWIPE2 */ if (SWITCH_WARM) { const _hb = !!SWIPE2 && HBC.on; if (_hb) { HBC.on = false; HBC.key++; } /* SWIPE2: the hidden warm picture is drawn without the band's cull, as before */ try { homeCam(0); updateCull();"),
    ("} catch (e) {} requestAnimationFrame(() => { MENU.hold = false; });",
     "} catch (e) {} if (_hb) { HBC.on = true; HBC.key++; } requestAnimationFrame(() => { MENU.hold = false; });"),
    ("HOLESYS.fend(); if (HOME_RATE) hrNext(now, _cvr);",
     "HUDQ.ok = true; if (SWIPE2 && (HUDQ.ui || HUDQ.hud) && !MENU.hold) { const _pt = !!(PLAY_TX && PTX.busy); if (_pt || (!CJ.g && performance.now() - HUDQ.at >= SWIPE2.hud)) hudFlush(_pt ? 'press' : 'quiet'); } /* SWIPE2: the hidden HUD's put-off refresh, once the switch is over (or Play was pressed) */ HOLESYS.fend(); if (HOME_RATE) hrNext(now, _cvr);"),
])

patch('src/js/gm-prof.js', [
    ("/ worst picture gap ms / title-pin reads`);",
     "/ worst picture gap ms / title-pin reads / pictures without the band cull / HUD layout deferred`);"),
    ("${pad(s.rd, 4)}`));",
     "${pad(s.rd, 4)} ${pad(s.nc || 0, 4)}   ${s.hr ? 'no' : 'yes'}`));"),
    ("caddie set-up held after ${st.n} swaps (${st.held} slices put off)`); }",
     "caddie set-up held after ${st.n} swaps (${st.held} slices put off)`); try { const q = HUDQ.n; L.push(`  band cull kept through a switch + hidden HUD put off (SWIPE2) ${SWIPE2 ? 'on' : 'off (?noswipe2)'}: pictures without the cull a switch ${md(W.map(s => s.nc || 0))} (most ${Math.max(...W.map(s => s.nc || 0))}) · quiet class batches ${HBW.quiet}, held pictures kept culled ${HBW.kept}, check reads ${HBW.vr}, band found moved by a read ${HBW.n.miss}, cull dropped ${HBW.n.off} times · HUD refreshes in a switch's 1.5 s: ${W.reduce((a, s) => a + (s.hr || 0), 0)} (in ${W.filter(s => s.hr).length} of the switches) · put off ${q.def}, run later: quiet ${q.quiet} / after the Play press ${q.press} / at the round's start ${q.play} / at once before another refresh ${q.now}`); } catch (e) {} /* SWIPE2 */ }"),
    ("S.n++; S.js += js;",
     "S.n++; if (S.h1 === undefined) S.h1 = HUDQ.n.real; S.hr = HUDQ.n.real - S.h1; /* SWIPE2: real HUD refreshes in the window */ S.js += js;"),
    ("if (drew && !cov) { if (S.lp) {",
     "if (drew && !cov) { if (!HBC.on) S.nc = (S.nc || 0) + 1; /* SWIPE2 */ if (S.lp) {"),
])
print('v2_86_swipe2: applied')
