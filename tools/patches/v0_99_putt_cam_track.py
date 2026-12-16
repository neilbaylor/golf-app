# v0.99 PROF_CAMJ3 (Neil 15 Dec, ?prof log on v0.97: "It didn't do a full camera shift here but my last putt kinda did
# one"; "And I just saw it again a minute ago"): the catcher caught no step, pitch turn, rise or flip on his putts, so
# whatever the putt camera does is a kind it doesn't look for. Two additions, ?prof only (no gameplay or picture change):
# 1. a putt camera track: every putt from the stroke to 2.5 s after the ball stops (or the next hole), how far the
#    camera rose / dropped from where it started, how far it turned (yaw / pitch, fov), its biggest one-frame step and
#    when, its biggest one-frame picture turn, and the views it went through; the last 8 in the log.
# 2. sideways turns (yaw) caught like the pitch turns (not near straight down, where yaw means nothing).
# PROF_CAMJ3 = false: as v0.98.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
FL = R / 'src/js/gm-flags.js'; PR = R / 'src/js/gm-prof.js'
edit(FL, "const PROF_CAMJ2 = true;", "const PROF_CAMJ3 = true; /* v0.99 (Neil 15 Dec: the putt camera 'kinda' shifting, not caught by the v0.74 catcher): ?prof also logs a camera track for each putt (rise / drop, yaw / pitch / fov, biggest one-frame step and turn, views) and catches sideways turns; ?prof only; false = as v0.98 */\nconst PROF_CAMJ2 = true;")
# the track, after each frame's record
edit(PR, "    CAMJ.tw = T; CAMJ.af = A;\n",
 "    CAMJ.tw = T; CAMJ.af = A;\n"
 "    if (PROF_CAMJ3) { const pt = CAMJ.pt || (CAMJ.pt = { on: null, list: [] }), inP = G.view === 'flight' && !!(G.shot && G.shot.putt); let o = pt.on; /* PROF_CAMJ3: the putt camera track */\n"
 "      if (o && o.hole !== hole) { o.views += '>next hole'; pt.list.push(o); if (pt.list.length > 8) pt.list.shift(); o = pt.on = null; }\n"
 "      if (inP && !o) { let st = 0; try { st = G.stroke; } catch (er) {} o = pt.on = { hole, st, t0: now, tEnd: 0, y0: r.y, w0: r.w, p0: r.p, f0: r.f, dn0: r.dn || 0, rise: 0, drop: 0, yaw: 0, pit: 0, fov: 0, step: 0, stepAt: '', rt: 0, rtAt: '', views: 'flight', vl: 'flight', top: !!(G.shot && G.shot.fromTop) }; }\n"
 "      if (o) { if (!inP && !o.tEnd) o.tEnd = now; const ms = Math.round(now - o.t0); o.rise = Math.max(o.rise, r.y - o.y0); o.drop = Math.max(o.drop, o.y0 - r.y); if (Math.abs(r.p) < 75 && Math.abs(o.p0) < 75) o.yaw = Math.max(o.yaw, Math.abs(((r.w - o.w0 + 540) % 360) - 180)); o.pit = Math.max(o.pit, Math.abs(r.p - o.p0)); o.fov = Math.max(o.fov, Math.abs(r.f - o.f0));\n"
 "        if (CAMJ.len >= 2) { const a1 = cjAt(1), sd = Math.hypot(r.x - a1.x, r.y - a1.y, r.z - a1.z); if (sd > o.step) { o.step = sd; o.stepAt = `${ms}ms ${r.v}`; } } if (Math.abs(r.rt || 0) > o.rt) { o.rt = Math.abs(r.rt); o.rtAt = `${ms}ms ${r.v}`; } if (r.v !== o.vl) { o.views += `>${r.v}@${ms}`; o.vl = r.v; }\n"
 "        if (o.tEnd && now - o.tEnd > 2500) { pt.list.push(o); if (pt.list.length > 8) pt.list.shift(); pt.on = null; } } }\n")
# sideways turns
edit(PR, "let avg = 0, pav = 0; for (let j = 1; j <= 4; j++) { avg += mv(cjAt(j), cjAt(j + 1)) / 4; pav += Math.abs(cjAt(j).p - cjAt(j + 1).p) / 4; }",
         "let avg = 0, pav = 0, wav = 0; const wd = (u, w) => Math.abs(((u.w - w.w + 540) % 360) - 180); for (let j = 1; j <= 4; j++) { avg += mv(cjAt(j), cjAt(j + 1)) / 4; pav += Math.abs(cjAt(j).p - cjAt(j + 1).p) / 4; wav += wd(cjAt(j), cjAt(j + 1)) / 4; } /* (PROF_CAMJ3: wav, the yaw's) */")
edit(PR, "    else if (dp > 4 && dp > 4 * pav + .5) why = `turn ${dp.toFixed(1)} deg`;\n",
         "    else if (dp > 4 && dp > 4 * pav + .5) why = `turn ${dp.toFixed(1)} deg`;\n"
         "    else if (PROF_CAMJ3 && Math.abs(r.p) < 75 && Math.abs(a.p) < 75 && wd(r, a) > 4 && wd(r, a) > 4 * wav + .5) why = `sideways turn ${wd(r, a).toFixed(1)} deg`; /* PROF_CAMJ3 */\n")
# the report
edit(PR, "for (const e of CAMJ.ev) { L.push(e.head); for (const s of e.rows) L.push('  ' + s); } } catch (e) {}",
         "for (const e of CAMJ.ev) { L.push(e.head); for (const s of e.rows) L.push('  ' + s); } } catch (e) {}\n"
         "    try { if (PROF_CAMJ3) { const pt = CAMJ.pt, li = pt ? pt.list.concat(pt.on ? [pt.on] : []) : []; L.push('', `putt cameras (PROF_CAMJ3: each putt from the stroke to 2.5 s after the ball stops; rise / drop yd from where the camera started, yaw / pitch / fov the most it turned, biggest one-frame step and turn and when): ${li.length ? li.length + ' (last 8)' : 'none'}`); for (const o of li) L.push(`  ${o.hole} stroke ${o.st}${o.top ? ' (overhead)' : ''}${o.tEnd ? '' : ' (still going)'} · start ${o.dn0.toFixed(0)} deg from down · rise ${o.rise.toFixed(2)} drop ${o.drop.toFixed(2)} · yaw ${o.yaw.toFixed(1)} pitch ${o.pit.toFixed(1)} fov ${o.fov.toFixed(1)} · step ${o.step.toFixed(2)} yd @${o.stepAt} · turn ${o.rt.toFixed(1)} deg @${o.rtAt || '-'} · ${o.views}`); } } catch (e) {} /* PROF_CAMJ3 */")
H = R / 'src/index.html'; H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.99'", H.read_text()))
print('v0_99_putt_cam_track: ok')
