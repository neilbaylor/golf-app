#!/usr/bin/env python3
"""MUS_NEED (Neil 23 Dec 09:27, 'Do 1/2'): the music fetched ahead (MUSIC_PRE, for offline play) is what this player can hear: nothing with the game's sound off (till it's turned on), the home song with it on, and the
tour's tracks (2.9 MB) only once the tour has been opened on this device, from then on ahead as before. After the later holes' data (LATER_DATA), except with the tour open. false = as v2.31. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
C = 'src/js/gm-scenery.js'
edit('src/js/gm-shot.js', "const MUSIC_PRE = { wait: 10000 };", "const MUS_NEED = true; /* MUS_NEED (Neil 23 Dec): MUSIC_PRE fetches only what this player can hear: nothing with the sound off, the tour's tracks once the tour has been opened here. false = everything, as v2.31 */\nconst MUSIC_PRE = { wait: 10000 };")
edit(C, "  if (MUSIC && MUSIC_PRE) (function musPre(n) {", """  const musGot = new Set(); let musRun = false; /* MUS_NEED: fetched (or tried) on this visit; a run under way */
  const musSeaOn = () => { try { return localStorage.getItem('tp_season_on') !== '0' && (localStorage.getItem('tp_sea_seen') === '1' || !!localStorage.getItem('tp_season')); } catch (e) { return false; } };
  const musList = () => (on ? ['home', ...(musSeaOn() ? ['bed', 'board', 'moneyleader', 'seasonover', 'payday', ...(typeof CD_PUBLIC !== 'undefined' && CD_PUBLIC ? ['coastal'] : []), 'peach'] : [])] : []).filter(k => !musGot.has(k) && musUrl(k) && !(MUS_SKIP_OFF && window.__musOff && window.__musOff[k]));
  const musHolesLeft = () => { try { return navigator.onLine !== false && Object.keys(window.__later || {}).some(k => COURSE_DEF[k] && !COURSE_DEF[k].dev && ltrOf(k) && !LTR.d[k]); } catch (e) { return false; } };
  function musAhead() { /* MUS_NEED: one at a time, low priority; the service worker keeps each */
    if (!MUSIC || !MUSIC_PRE || musRun) return; musRun = true; let w = 0; const next = () => { const k = musList()[0]; if (!k) { musRun = false; return; } if (!musTour() && musHolesLeft() && w++ < 40) { setTimeout(next, 1500); return; } musGot.add(k); fetch(musUrl(k), { priority: 'low' }).then(r => r.arrayBuffer()).catch(() => {}).then(() => setTimeout(next, 400)); }; next(); }
  if (MUSIC && MUSIC_PRE) (function musPre(n) {""")
edit(C, "    const go = () => { let sea = true; try { sea = localStorage.getItem('tp_season_on') !== '0'; } catch (e) {}", "    const go = () => { if (MUS_NEED) { musAhead(); return; } let sea = true; try { sea = localStorage.getItem('tp_season_on') !== '0'; } catch (e) {}")
edit(C, "store.set('sound', on); if (on) unlock(); else", "store.set('sound', on); if (on && MUS_NEED) setTimeout(musAhead, 3000); if (on) unlock(); else")
edit(C, "warm(n) { try { musWarm(n); } catch (e) {} }, /* (MUS_BED_WARM) */", "warm(n) { try { musWarm(n); } catch (e) {} }, /* (MUS_BED_WARM) */ tour() { if (!MUS_NEED) return; try { if (localStorage.getItem('tp_sea_seen') !== '1') localStorage.setItem('tp_sea_seen', '1'); } catch (e) {} musAhead(); }, /* MUS_NEED: the tour's open: its music from now on */")
edit('src/js/season.js', "root._typing = null; root._int = null; /* (v0.50: the typing and the interview's timers stop with the screen) */ seaMus(); if (typeof MUS_BED_WARM", "root._typing = null; root._int = null; /* (v0.50: the typing and the interview's timers stop with the screen) */ seaMus(); try { if (typeof SND !== 'undefined' && SND.tour) SND.tour(); } catch (er) {} /* MUS_NEED */ if (typeof MUS_BED_WARM")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.32'", t, count=1)
if u != t: open(p, 'w', encoding='utf-8').write(u)
print('MUS_NEED applied')
