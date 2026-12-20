#!/usr/bin/env python3
"""v1.58: Course 6 (id `countydown`), holes 1-4, behind CD_ON, reached only by its link (#countydown, #countydown-hole-N).
Not on the picker, not in rooms, no course records (CD_PUBLIC = false). Its data, src/js/countydown.js, is written by
tools/countydown/build_cd.py (OSM out geom + the 2021 NI coastal LiDAR DTM) and loads only on that link.
Its look reuses the data courses' systems: COURSE_TINT (links sky and turf), FESCUE (the marram dunes), LAB.islands
(gorse, gorse in bloom, heather; the revetment's rocks), LAB.bunkerLip mops (bearded bunkers), LAB.waste (the beach and
the dune blow-outs, played as sand), the Hunt's lake sheet (the sea to the horizon), plus two small additions:
CD_OUTER (the land round the map tinted dune olive-gold) and CD_BACK (a painted mountain backdrop to the south-west,
one draw). Idempotent: each edit is skipped when its result is already there."""
import os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = lambda *a: os.path.join(ROOT, *a)

def edit(p, a, b, n=1):
    s = open(p, encoding='utf-8').read()
    if b in s: return False
    c = s.count(a)
    assert c == n, f'{p}: expected {n} of {a[:80]!r}, found {c}'
    s = s.replace(a, b); open(p, 'w', encoding='utf-8').write(s); return True

IDX = P('src', 'index.html'); FL = P('src', 'js', 'gm-flags.js'); HO = P('src', 'js', 'gm-holes.js'); CO = P('src', 'js', 'gm-course.js')
SC = P('src', 'js', 'gm-scenery.js'); SH = P('src', 'js', 'gm-shot.js'); HM = P('src', 'js', 'gm-home.js'); MP = P('src', 'js', 'gm-mp.js')
assert os.path.exists(P('src', 'js', 'countydown.js')), 'src/js/countydown.js missing: python3 tools/countydown/build_cd.py src/js/countydown.js'

# ---- index.html: the flags, the link, the data file on its link only ----
edit(IDX, "riviera|riviera-hole-\\d+|pinevalley|pinevalley-hole-\\d+)$/.test(at)) at = '';",
          "riviera|riviera-hole-\\d+|pinevalley|pinevalley-hole-\\d+|countydown|countydown-hole-\\d+)$/.test(at)) at = '';")
edit(IDX, '"pinevalley": "%%pinevalley%%", ', '"pinevalley": "%%pinevalley%%", "countydown": "%%countydown%%", ')
edit(IDX, "/* ---- perf-huntosler (smoothness during play on Toronto Hunt and OslerBrook): rollback flags; each false = as v868 ---- */",
     "const CD_ON = true; /* Course 6, id `countydown` (Neil 20 Dec: 'Let's start with those 4 holes and we'll refine until we're happy then add the other 14'): holes 1-4 from the 2021 NI 3D Coastal Survey LiDAR DTM (Open Government Licence) and OSM (out geom), by tools/countydown/build_cd.py. Reached ONLY by its link (#countydown, #countydown-hole-N): not on the picker, not prebuilt, not in rooms, no course records. Its data (CD_HOLES, CD_LOGO) ships as countydown.<hash>.js, loaded only on that link. false = no such course (the link opens the game as usual) */\n"
     "const CD_PUBLIC = false; /* (the picker, rooms and records: later, once Neil is happy) */\n"
     "const CD_RX = /^#countydown(?:-hole-(\\d+))?$/;\n"
     "const CD_NAME = 'Course 6 (WIP)'; /* a stand-in: Neil picks the name and draws the crest (CD_LOGO is a plain placeholder roundel). The real course's name is never shown */\n"
     "const CD_FLAG = '#c62a36'; /* Neil 20 Dec (his photo 06_FLAG_red_dunes_sea): 'Let's do the flag like that. No logo for now': a plain solid red flag (no crest, no number) on a plain white pin, wherever its flag is drawn */\n"
     "const CD_SIGN = '#2f4a5c'; /* its tee sign's colour (stand-in: the placeholder crest's slate blue), white writing */\n"
     "const CD_OUTER = [1.3, 1.0, .62]; /* the land round the map (past the painted course): its green pixels multiplied toward the dunes' olive-gold. null = the usual green */\n"
     "const CD_BACK = true; /* the mountains across the bay to the south-west: one painted arc of card (1 draw, 96 tris), the summits at their bearings and heights from the course, the town, the red-brick hotel and its spire and the clubhouse along the shore. Painted, not from a DEM (no mountain DEM was reachable). false = none */\n"
     "/* ---- perf-huntosler (smoothness during play on Toronto Hunt and OslerBrook): rollback flags; each false = as v868 ---- */")
edit(IDX, "|| (RIV_LIVE && RIV_RX.test(at)) || (PV_LIVE && PV_RX.test(at)))) history.replaceState(null, '', location.pathname + location.search + at); } catch (e) {}",
          "|| (RIV_LIVE && RIV_RX.test(at)) || (PV_LIVE && PV_RX.test(at)) || (CD_ON && CD_RX.test(at)))) history.replaceState(null, '', location.pathname + location.search + at); } catch (e) {}")
edit(IDX, "&& !(PV_LIVE && PV_RX.test(location.hash.toLowerCase())); if (inv ||",
          "&& !(PV_LIVE && PV_RX.test(location.hash.toLowerCase())) && !(CD_ON && CD_RX.test(location.hash.toLowerCase())); if (inv ||")
edit(IDX, "})(); /* Pine Valley: in the boot only on its own boot (else on demand, __pvLoad) */</script>",
          "})(); /* Pine Valley: in the boot only on its own boot (else on demand, __pvLoad) */\n"
          "(function () { var h = location.hash, at = ''; try { at = !h && sessionStorage.getItem('tp_at') || ''; } catch (e) {} if (/^#countydown(?:-hole-\\d+)?$/.test(h || at)) { window.__cdBoot = true; document.write('<script src=\"' + __splitN.countydown + '\" onerror=\"__splitFail()\"><\\/script>'); } })(); /* CD_ON: Course 6's data, only on its own link */</script>")
s = open(IDX, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.58'", s, count=1)
if s2 != s: open(IDX, 'w', encoding='utf-8').write(s2)

# ---- gm-flags: the link, the greens ----
edit(FL, "/* PV_LIVE: opened by a Pine Valley link */\n", "/* PV_LIVE: opened by a Pine Valley link */\nconst CD_M = CD_ON ? CD_RX.exec(location.hash) : null; /* CD_ON: opened by Course 6's link */\n")
edit(FL, "riviera: { gk: .75, ks: .7, flat: 6, out: 14, hole: { 2: { out: 24 }, 18: { out: 24 } } } };",
          "riviera: { gk: .75, ks: .7, flat: 6, out: 14, hole: { 2: { out: 24 }, 18: { out: 24 } } }, ...(CD_ON ? { countydown: { gk: .85, ks: .75, flat: 6, out: 14 } } : {}) }; /* (CD_ON: Course 6's greens, on top of each hole's data softening: lidar medians 2.6-5.3% -> about 2.5-3%) */")

# ---- gm-holes: the course, its holes, its link ----
edit(HO, "holeMeta(normHole(PV_HOLES[k], 'pinevalley'))) /* (PV_MORE) */ }; }\n};",
          "holeMeta(normHole(PV_HOLES[k], 'pinevalley'))) /* (PV_MORE) */ }; }\n"
          "  if (CD_ON && CD_M) { const CL = typeof CD_LOGO === 'string' ? CD_LOGO : tutLogo(); COURSE_DEF.countydown = { id: 'countydown', name: CD_NAME, dev: !CD_PUBLIC, lazy: false, obGrey: false, logo: CL, flag: () => { const im = new Image(); im.src = CL; return { img: im, w: 150, oval: false, white: false, col: CD_FLAG, plain: true }; }, holes: () => typeof CD_HOLES === 'undefined' ? CD_CARD.map(h => ({ ...h })) : Object.keys(CD_HOLES).map(k => holeMeta(normHole(CD_HOLES[k], 'countydown'))) }; } /* CD_ON: a dev course (not on the picker, not prebuilt, no rooms, no records) */\n};")
edit(HO, "const PV_IN = n =>", "const CD_CARD = [{ n: 1, par: 5, yds: 523, hcp: '–' }, { n: 2, par: 4, yds: 424, hcp: '–' }, { n: 3, par: 4, yds: 475, hcp: '–' }, { n: 4, par: 3, yds: 215, hcp: '–' }]; /* CD_ON: the White tees (Neil 20 Dec, the Championship Links card: 74.0 / 131), par and yards (no stroke index on the card: a dash) until CD_HOLES is here */\nconst PV_IN = n =>")
edit(HO, "__SP.$96b5572c = () => { setCourse(PV_M && COURSE_DEF.pinevalley ? 'pinevalley' :",
          "__SP.$96b5572c = () => { setCourse(CD_M && COURSE_DEF.countydown ? 'countydown' : /* (CD_ON) */ PV_M && COURSE_DEF.pinevalley ? 'pinevalley' :")
edit(HO, "__SP.$4edb1901 = () => { HOLE_N = (() => { if (PV_M && CID === 'pinevalley')",
          "__SP.$4edb1901 = () => { HOLE_N = (() => { if (CD_M && CID === 'countydown') { const k = CD_M[1] ? HOLES.findIndex(h => h.n === +CD_M[1]) : 0; return k >= 0 ? k + 1 : 1; } /* CD_ON */ if (PV_M && CID === 'pinevalley')")
edit(HO, "|| (PV_LIVE && PV_RX.test(location.hash)))) history.replaceState(null, '', location.pathname + location.search); } catch (e) {}\n}; /* HOLE_URL: read, then off the address */",
          "|| (PV_LIVE && PV_RX.test(location.hash)) || (CD_ON && CD_RX.test(location.hash)))) history.replaceState(null, '', location.pathname + location.search); } catch (e) {}\n}; /* HOLE_URL: read, then off the address */")
edit(HO, "const holeHash = i => CID === 'pinevalley' ?", "const holeHash = i => CID === 'countydown' ? (i === 1 ? 'countydown' : 'countydown-hole-' + HOLES[i - 1].n) /* CD_ON */ : CID === 'pinevalley' ?")
edit(HO, "(OSLER_DEV && CID === 'osler') || CID === 'riviera' || CID === 'pinevalley' ? HOLES.length + (HOLES.length > 1 ? ' holes' : ' hole')",
          "(OSLER_DEV && CID === 'osler') || CID === 'riviera' || CID === 'pinevalley' || CID === 'countydown' ? HOLES.length + (HOLES.length > 1 ? ' holes' : ' hole')")
edit(HO, "lc.hidden = !(CID === 'hunt' || CID === 'osler'); } }",
          "lc.hidden = !(CID === 'hunt' || CID === 'osler' || CID === 'countydown'); lc.textContent = CID === 'countydown' ? 'Contains public sector information licensed under the Open Government Licence v3.0' : 'Contains information licensed under the Open Government Licence – Ontario'; } } /* (CD_ON: Course 6's ground is the NI coastal survey's lidar, under the UK OGL) */")
edit(HO, "function* holeAUGDg(cid, n) { /* holeAUGD as build steps (HOLESYS, BDH_CHUNK) */\n",
          "function* holeAUGDg(cid, n) { /* holeAUGD as build steps (HOLESYS, BDH_CHUNK) */\n  if (CD_ON && cid === 'countydown') return typeof CD_HOLES !== 'undefined' && CD_HOLES[n] ? yield* buildDataHoleG(normHole(CD_HOLES[n], 'countydown')) : null; /* CD_ON (its data is in its own boot) */\n")
edit(HO, "function holeAUGD(cid, n) { /* a course's hole number, built from its data (null: the Hunt's hand-tuned hole 1) */\n",
          "function holeAUGD(cid, n) { /* a course's hole number, built from its data (null: the Hunt's hand-tuned hole 1) */\n  if (CD_ON && cid === 'countydown') return typeof CD_HOLES !== 'undefined' && CD_HOLES[n] ? buildDataHole(normHole(CD_HOLES[n], 'countydown')) : null; /* CD_ON */\n")
edit(HO, "mkLake(HUNT_COAST_ON && coastFor(n) ? [...HUNT_LAKE[n].slice(0, 5), coastFor(n).lake + .25] : HUNT_LAKE[n]) : null, /* (HUNT_COAST_ON: at the lidar's lake level) */",
          "mkLake(HUNT_COAST_ON && coastFor(n) ? [...HUNT_LAKE[n].slice(0, 5), coastFor(n).lake + .25] : HUNT_LAKE[n]) : CD_ON && course === 'countydown' && j.lake ? mkLake(j.lake) : null, /* (HUNT_COAST_ON: at the lidar's lake level) */ /* (CD_ON: the sea, its line along the waterline, from the builder) */")

# ---- gm-course: its sky and turf, the land round the map, the backdrop, a GL reload comes back to it, its triangle ceiling ----
edit(CO, "...(PV_TINT ? { pinevalley: PV_TINT } : {}) });",
          "...(PV_TINT ? { pinevalley: PV_TINT } : {}), ...(CD_ON ? { countydown: { sky: ['#7b82b4', '#c3a2b6', '#f2c48f', '#fde3ac'], fog: 0xf1dcb4, g: [1.03, .9, .64], light: { hemi: 0xffdcb4, ground: 0x5d6a3c, hi: .58, sun: 0xffbf78, si: 1.1 }, cloud: ['#ffe4c8', 'rgba(140,116,170,.55)', 'rgba(255,196,140,.55)'], sea: [0x3f6f95, 0xecc597] } } : {}) }); /* (CD_ON, CD_SKY: Course 6 at golden hour, Neil 20 Dec 'Can we do the sky colors more like the video?': dusky blue-violet overhead to a peach-gold glow low over the sea, a warm haze; its own low warm light (hemi, sun), peach-and-lavender clouds, the bay's blues warming to the glow; firm links turf, browner than the parkland courses) */")
edit(CO, "if (LAB_RIVBACK && AUGD.LAB && AUGD.LAB.backdrop) labRivBackdrop(); /* LAB_RIVBACK */",
          "if (LAB_RIVBACK && AUGD.LAB && AUGD.LAB.backdrop) labRivBackdrop(); /* LAB_RIVBACK */ if (CD_ON && AUGD.course === 'countydown') { if (CD_OUTER) { outer.material.userData.gmulOwn = new THREE.Vector3(CD_OUTER[0], CD_OUTER[1], CD_OUTER[2]); outer.material.uniforms.gmul.value.copy(outer.material.userData.gmulOwn); } if (CD_BACK && AUGD.LAB && AUGD.LAB.mourne) cdMourne(); } /* CD_OUTER, CD_BACK */")
edit(CO, "for (const m of GMATS) m.uniforms.gmul.value.copy(this.cur); } };", "for (const m of GMATS) m.uniforms.gmul.value.copy(m.userData.gmulOwn || this.cur); } }; /* (CD_OUTER: a ground that keeps its own multiply, the land round Course 6's map) */")
edit(CO, "['hunt', 'augusta', 'riviera', 'pinevalley', 'osler'].includes(CID)) { const n = HOLES[0].n",
          "['hunt', 'augusta', 'riviera', 'pinevalley', 'osler', 'countydown'].includes(CID)) { const n = HOLES[0].n")
edit(CO, "const LOD_CAP = { hunt: 363e3, augusta: 473e3, osler: 245e3, riviera: 473e3, pinevalley: 271e3, top: 473e3 };",
          "const LOD_CAP = { hunt: 363e3, augusta: 473e3, osler: 245e3, riviera: 473e3, pinevalley: 271e3, countydown: 473e3, top: 473e3 };")

# ---- gm-scenery: the tee sign; the backdrop's painting ----
edit(SC, "...(PV_SIGN ? { pinevalley: '#ffffff' } : {}) }); /* (PV_SIGN) */", "...(PV_SIGN ? { pinevalley: '#ffffff' } : {}), ...(CD_ON ? { countydown: '#ffffff' } : {}) }); /* (PV_SIGN) (CD_ON) */")
edit(SC, "...(PV_SIGN ? { pinevalley: '#5e1420' } : {}) /* PV_SIGN */ } });", "...(PV_SIGN ? { pinevalley: '#5e1420' } : {}) /* PV_SIGN */, ...(CD_ON && CD_SIGN ? { countydown: CD_SIGN } : {}) /* CD_SIGN */ } });")
edit(SC, "tc = inv ? inv.fg : PV_SIGN && CID === 'pinevalley' ? '#ffffff' : '#fffaf0';", "tc = inv ? inv.fg : (PV_SIGN && CID === 'pinevalley') || (CD_ON && CID === 'countydown') ? '#ffffff' : '#fffaf0';")
edit(SC, "function labRivBackdrop() {", r"""function cdMourne() { /* CD_BACK: the mountains across the bay (Course 6), into HS with the hole. One arc of card at r yd round the hole's middle spanning the bearings a[0]..a[1], drawn at true angular size (a summit e degrees up stands r * tan(e) above the sea), the land at its foot the town along the shore; pre-hazed, no fog, no ink. Every hole paints the same picture (compass bearings from the course), so MEM_SHARE keeps one texture */
  const d = AUGD, M = d.LAB.mourne, R = M.r || 2100, a0 = M.a[0], a1 = M.a[1], eTop = M.top || 10, brg = M.brg || 0, cv = d.PIN ? (d.PIN[1] ?? d.PIN.v ?? 300) / 2 : 150, y0 = d.lake ? d.lake.y : (d.hFar ?? 0) - 3;
  const W = 2048, H = 320, MS = MEM_SHARE && MEMS.get('cdMtn');
  const pc = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); let sd = 977; const Rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647; x.lineJoin = x.lineCap = 'round';
    const px = az => (az - a0) / (a1 - a0) * W, ty = e => Math.tan(e * Math.PI / 180) / Math.tan(eTop * Math.PI / 180), py = e => H - 1 - ty(e) * (H - 16);
    const elev = (az, lyr) => { let e = 0; for (const [pa, pe, pw, l] of M.pk) { if ((l || 0) !== lyr) continue; const t = (az - pa) / pw; e = Math.max(e, pe * Math.exp(-t * t * (1 + .3 * Math.abs(t)))); } return e; }; /* each summit a soft peak, its shoulders running into its neighbours' */
    const ridge = (lyr, rough) => { const P = []; for (let X = 0; X <= W; X += 4) { const az = a0 + (a1 - a0) * X / W, e = elev(az, lyr); P.push([X, py(e * (1 + rough * (Math.sin(X * .045) * .5 + Math.sin(X * .13 + 1) * .3 + Math.sin(X * .31 + 2) * .2)))]); } return P; };
    const fillR = (P, col) => { x.beginPath(); x.moveTo(0, H); for (const [X, Y] of P) x.lineTo(X, Y); x.lineTo(W, H); x.closePath(); x.fillStyle = col; x.fill(); };
    fillR(ridge(1, .02), '#a7a3bf'); /* the far range: lavender-blue haze */
    const near = ridge(0, .025), pkTop = py(M.pk.reduce((a, p) => Math.max(a, p[1]), 0)); { const g = x.createLinearGradient(0, pkTop, 0, H); g.addColorStop(0, '#7a7f9e'); g.addColorStop(.45, '#748070'); g.addColorStop(.8, '#62764a'); g.addColorStop(1, '#56693e'); fillR(near, g); } /* the massif: hazy blue-violet tops, greener slopes nearer the foot (aerial perspective) */
    { x.fillStyle = 'rgba(66,86,52,.95)'; x.beginPath(); x.moveTo(0, H); for (let X = 0; X <= W; X += 3) { const az = a0 + (a1 - a0) * X / W, on = elev(az, 0) > 1.2; x.lineTo(X, H - 9 - (on ? 9 + 6 * Math.abs(Math.sin(X * .21)) + 4 * Math.abs(Math.sin(X * .53)) : 2)); } x.lineTo(W, H); x.closePath(); x.fill(); } /* the forest along the mountains' foot */
    x.strokeStyle = 'rgba(52,62,74,.55)'; x.lineWidth = 1.6; x.beginPath(); near.forEach(([X, Y], i) => i ? x.lineTo(X, Y) : x.moveTo(X, Y)); x.stroke(); /* a soft inked skyline */
    { const pk = M.pk.reduce((a, p) => p[1] > a[1] ? p : a, M.pk[0]), cx = px(pk[0]), cy = py(pk[1]) + 2; x.fillStyle = 'rgba(255,246,236,.9)'; for (const [dx, dy, r] of [[-26, 4, 11], [-12, -2, 14], [4, -4, 15], [20, 0, 12], [34, 5, 9], [-38, 8, 7]]) { x.beginPath(); x.arc(cx + dx, cy + dy, r, 0, 7); x.fill(); } x.fillStyle = 'rgba(176,160,190,.45)'; x.fillRect(cx - 46, cy + 6, 92, 5); } /* the cloud cap on the highest summit */
    const gl = H - 7; x.fillStyle = '#8b9474'; x.fillRect(0, gl - 6, W, H - gl + 6); /* the shore's low land */
    const [t0, t1] = M.town || [a0, a0]; for (let X = px(t0); X < px(t1); X += 5 + Rn() * 6) { const w = 5 + Rn() * 7, h = 4 + Rn() * 5; x.fillStyle = ['#e6e0d3', '#ddd6c8', '#efe9dd', '#d4cdbf'][Math.floor(Rn() * 4)]; x.fillRect(X, gl - h, w, h + 2); x.fillStyle = ['#7c7f86', '#8a7a70', '#6f747b'][Math.floor(Rn() * 3)]; x.fillRect(X - .5, gl - h - 2, w + 1, 2); if (Rn() < .3) { x.fillStyle = '#6f7d5a'; x.beginPath(); x.arc(X + Rn() * 6, gl - 3, 2.5 + Rn() * 2.5, 0, 7); x.fill(); } } /* the town: pale houses, slate roofs, garden trees */
    if (M.club != null) { const X = px(M.club), w = 30, h = 9; x.fillStyle = '#f3f1ea'; x.fillRect(X - w / 2, gl - h, w, h + 2); x.fillStyle = '#b8443a'; x.beginPath(); x.moveTo(X - w / 2 - 2, gl - h); x.lineTo(X - w / 2 + 5, gl - h - 6); x.lineTo(X + w / 2 - 5, gl - h - 6); x.lineTo(X + w / 2 + 2, gl - h); x.closePath(); x.fill(); x.fillStyle = 'rgba(70,80,90,.5)'; for (let k = 0; k < 5; k++) x.fillRect(X - w / 2 + 3 + k * 5.6, gl - h + 3, 2, 2.5); } /* the clubhouse: white, red roof */
    if (M.hotel != null) { const X = px(M.hotel), w = 64, h = 15; x.fillStyle = '#9b4e3a'; x.fillRect(X - w / 2, gl - h, w, h + 2); x.fillStyle = '#7d3a2b'; for (let k = 0; k < 4; k++) { const gx = X - w / 2 + 6 + k * (w - 12) / 3; x.beginPath(); x.moveTo(gx - 6, gl - h); x.lineTo(gx, gl - h - 7); x.lineTo(gx + 6, gl - h); x.closePath(); x.fill(); } x.fillStyle = 'rgba(240,232,214,.75)'; for (let k = 0; k < 9; k++) x.fillRect(X - w / 2 + 4 + k * 6.6, gl - h + 5, 2.4, 3); x.fillStyle = '#6b6f76'; x.fillRect(X - w / 2 - 1, gl - h - 1, w + 2, 1.5); x.fillStyle = '#8a4434'; x.fillRect(X - 3, gl - h - 12, 6, 12); x.fillStyle = '#5e6168'; x.beginPath(); x.moveTo(X - 3.5, gl - h - 12); x.lineTo(X, gl - h - 30); x.lineTo(X + 3.5, gl - h - 12); x.closePath(); x.fill(); } /* the red-brick hotel by the links: its gables and its spire */
    return c; };
  const tex = MS ? MS.t : new THREE.CanvasTexture(pc()); if (!MS) { tex.anisotropy = 4; if (MEM_SHARE) { SHARED.add(tex); MEMS.set('cdMtn', { t: tex }); } memFree(tex, pc, !MEM_SHARE); } /* MEM_SHARE / MEM_FREE */
  const N = 48, top = R * Math.tan(eTop * Math.PI / 180), pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) { const az = a0 + (a1 - a0) * i / N, t = (az - brg) * Math.PI / 180, X = Math.sin(t) * R, Z = -(cv + Math.cos(t) * R); pos.push(X, y0 - 2, Z, X, y0 - 2 + top, Z); uv.push(i / N, 0, i / N, 1); }
  for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .02, depthWrite: true, side: THREE.DoubleSide, fog: false })); m.frustumCulled = false; m.userData.ink = false; m.name = 'cdMourne'; HS.add(m); }
function labRivBackdrop() {""")

edit(SC, "{ const A = FLAG_ART, im = A && A.img; if (im && im.complete && im.naturalWidth) {", "{ const A = FLAG_ART, im = A && A.img; if (!(A && A.plain) && im && im.complete && im.naturalWidth) { /* (CD_FLAG: a plain flag, no crest) */")
edit(SC, "    const NUM = String(HOLE.n), two = NUM.length > 1;", "    if (FLAG_ART && FLAG_ART.plain) return; /* (CD_FLAG: a plain flag, no number) */\n    const NUM = String(HOLE.n), two = NUM.length > 1;")
edit(SC, "if (ptW) { const m = PV_CREST && ptPV && FLAG_ART && FLAG_ART.col ? ptPV :", "if (ptW) { const m = FLAG_ART && FLAG_ART.plain ? ptW : /* (CD_FLAG: a plain white pin) */ PV_CREST && ptPV && FLAG_ART && FLAG_ART.col ? ptPV :")

# ---- the sea to the horizon (Neil 20 Dec: 'The water on the right of 1 just seems to end?'), the golden-hour sky and light, the bunkers' ragged bearded rims, the tees flush ----
edit(CO, "h = r ? (CO && (_ch = coastRingH(CO, pu, pv, d, hl)) != null) ? _ch :",
         "h = CD_ON && r && K && AUGD.course === 'countydown' && (ks > 0 || AUGD.hAt(pu, pv) < K.y) ? Math.min(hl, K.y - 1.5) /* CD_SEA: Course 6's land round the map stays under the sea wherever the lidar has sea, and everywhere past the shore's line */ : r ? (CO && (_ch = coastRingH(CO, pu, pv, d, hl)) != null) ? _ch :")
edit(SC, "near = new THREE.Color(LAKE_OPT === 'A' ? 0x5aa8d8 : 0x2f7fb8), farC = new THREE.Color(LAKE_OPT === 'A' ? 0xa6cfe4 : 0x5f9fc8)",
         "CDS = CD_ON && AUGD.course === 'countydown' && COURSE_TINT && COURSE_TINT.countydown && COURSE_TINT.countydown.sea, near = new THREE.Color(CDS ? CDS[0] : LAKE_OPT === 'A' ? 0x5aa8d8 : 0x2f7fb8), farC = new THREE.Color(CDS ? CDS[1] : LAKE_OPT === 'A' ? 0xa6cfe4 : 0x5f9fc8) /* (CD_SEA: the bay's own blues, warming to the low sun's glow at the horizon) */")
edit(SC, "    { /* far off to the north-east the shore swings out", "    if (!(CD_ON && AUGD.course === 'countydown')) { /* (CD_SEA: not the Hunt's headland) */ /* far off to the north-east the shore swings out")
edit(HO, "function lieAug(u, v) { const A = AUGD;\n",
         "function lieAug(u, v) { const A = AUGD;\n  if (CD_ON && A.course === 'countydown' && A.lake && A.lake.s(u, v) > -120 && groundHeight(u, v) < A.lake.y - .1) return 'water'; /* CD_SEA: below the sea's level on the shore side: the sea (no water outline: the bay's one sheet shows there) */\n")
edit(SC, "cg.fillStyle = '#fff'; puffs.forEach(([x, y, r]) => { cg.beginPath(); cg.arc(x, y, r, 0, 7); cg.fill(); });",
         "const CDC = CD_ON && AUGD && AUGD.course === 'countydown' && COURSE_TINT && COURSE_TINT.countydown && COURSE_TINT.countydown.cloud; /* CD_SKY: golden-hour clouds */ cg.fillStyle = CDC ? CDC[0] : '#fff'; puffs.forEach(([x, y, r]) => { cg.beginPath(); cg.arc(x, y, r, 0, 7); cg.fill(); }); if (CDC) { cg.fillStyle = CDC[2]; puffs.forEach(([x, y, r]) => { cg.beginPath(); cg.arc(x - 3, y - 5, r * .72, Math.PI, 0); cg.fill(); }); } /* (CD_SKY: lit peach tops) */")
edit(SC, "cg.fillStyle = 'rgba(150,200,235,.45)';", "cg.fillStyle = CDC ? CDC[1] : 'rgba(150,200,235,.45)';")
edit(CO, "this.cur = new THREE.Vector3(...(t ? t.g : [1, 1, 1]));",
         "this.cur = new THREE.Vector3(...(t ? t.g : [1, 1, 1])); { const Lt = t && t.light; hemiL.color.set(Lt ? Lt.hemi : 0xfff3dc); hemiL.groundColor.set(Lt ? Lt.ground : 0x4f7d35); hemiL.intensity = Lt ? Lt.hi : .55; sun.color.set(Lt ? Lt.sun : 0xffe4b8); sun.intensity = Lt ? Lt.si : 1; } /* CD_SKY: a course's own light (only Course 6 has one; every other course gets the start-up light, as before) */")
edit(CO, "if (b.sm) { g.save(); g.lineJoin = 'round'; path(bp); g.lineWidth = (OSB ? 2.8",
         "if (b.sm && CD_ON && AUGD && AUGD.course === 'countydown') cdBunkRim(g, bp, X, Y, ppy, Math.round(b.c[0] * 13 + b.c[1] * 7) + 4100); /* CD_BEARD: Course 6's ragged, bearded rim (no clean green ring) */ else if (b.sm) { g.save(); g.lineJoin = 'round'; path(bp); g.lineWidth = (OSB ? 2.8")
edit(CO, "  path(tee); g.fillStyle = '#98d85a'; g.fill(); g.save(); path(tee); g.clip(); const tv0 = Math.min(...tee.map(p => p[1])), tv1 = Math.max(...tee.map(p => p[1])); for (let v = tv0, k = 0; v < tv1; v += 2.5, k++) { g.fillStyle = k % 2 ? '#8ccd50' : '#a3e063'; g.fillRect(0, Y(v + 2.5), MAP.W, 2.5 * ppy + 1); } g.restore(); sketch(tee, 2.4, .8); }",
         "  const CDT = CD_ON && AUGD && AUGD.course === 'countydown'; /* CD_TEE: Course 6's tees mown flush with the links round them: softer stripes, no inked box */ path(tee); g.fillStyle = CDT ? '#8cc456' : '#98d85a'; g.fill(); g.save(); path(tee); g.clip(); const tv0 = Math.min(...tee.map(p => p[1])), tv1 = Math.max(...tee.map(p => p[1])); for (let v = tv0, k = 0; v < tv1; v += 2.5, k++) { g.fillStyle = CDT ? (k % 2 ? '#86bd52' : '#93ca5c') : k % 2 ? '#8ccd50' : '#a3e063'; g.fillRect(0, Y(v + 2.5), MAP.W, 2.5 * ppy + 1); } g.restore(); if (!CDT) sketch(tee, 2.4, .8); else { path(tee); g.lineWidth = .7 * ppy; g.strokeStyle = 'rgba(74,92,46,.35)'; g.stroke(); } }")
edit(SC, "function cdMourne() {", r"""function cdBunkRim(g, P, X, Y, ppy, sd) { /* CD_BEARD: a Course 6 bunker's rim painted ragged: the eroded lip's soft shadow, then wisps of marram and fescue from the turf out over the sand edge (gold, straw, olive, a little heather), with gaps; the outline itself (the lie) stays the OSM one */
  const R = rng(sd), n = P.length; let A = 0; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; } const o = A > 0 ? 1 : -1, C = ['rgba(198,174,106,.8)', 'rgba(170,152,90,.75)', 'rgba(216,196,130,.75)', 'rgba(118,116,62,.7)', 'rgba(150,140,80,.75)', 'rgba(132,96,70,.55)'];
  g.save(); g.lineJoin = g.lineCap = 'round'; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.closePath(); g.lineWidth = 2.4 * ppy; g.strokeStyle = 'rgba(96,88,46,.38)'; g.stroke(); g.lineWidth = 1.1 * ppy; g.strokeStyle = 'rgba(150,136,78,.55)'; g.stroke();
  for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-6) continue; const tu = (b[0] - a[0]) / L, tv = (b[1] - a[1]) / L, nu = o * tv, nv = -o * tu;
    for (let d = 0; d < L; d += .3) { if (R() < .16) continue; const u = a[0] + tu * d, v = a[1] + tv * d, out = .7 + R() * .9, inn = -.2 - R() * .6, s = (R() - .5) * .9; g.beginPath(); g.moveTo(X(u + nu * out), Y(v + nv * out)); g.quadraticCurveTo(X(u + nu * (out + inn) * .5 + tu * s * .3), Y(v + nv * (out + inn) * .5 + tv * s * .3), X(u + nu * inn + tu * s), Y(v + nv * inn + tv * s)); g.lineWidth = (.1 + R() * .16) * ppy; g.strokeStyle = C[(R() * C.length) | 0]; g.stroke(); } }
  g.restore(); }
function cdMourne() {""")

# ---- gm-shot: the holed card's course line ----
edit(SH, "(CID === 'lab' || CID === 'pinevalley') && AUGD && AUGD.realName ? AUGD.realName : COURSES.find(c =>",
         "(CID === 'lab' || CID === 'pinevalley') && AUGD && AUGD.realName ? AUGD.realName : CD_ON && CID === 'countydown' ? COURSE_NAME : COURSES.find(c =>", n=2)

# ---- gm-home: home from it is the plain page; the intro's credit ----
edit(HM, "(PV_M && CID === 'pinevalley' && !PV_PUBLIC /* PV_LIVE: home from it is the plain page, as the lab's (PV_PUBLIC: home as from the others) */)",
         "(PV_M && CID === 'pinevalley' && !PV_PUBLIC /* PV_LIVE: home from it is the plain page, as the lab's (PV_PUBLIC: home as from the others) */) || (CD_M && CID === 'countydown' && !CD_PUBLIC) /* CD_ON: as the lab's */")
edit(HM, ": CID === 'pinevalley' ? `<div class=\"cred\"><small>all live from</small>${PV_CREST ? PV_NAME : 'Pine Valley'}</div>` /* PV_LIVE */",
         ": CID === 'countydown' ? `<div class=\"cred\"><small>all live from</small>${CD_NAME}</div>` /* CD_ON */ : CID === 'pinevalley' ? `<div class=\"cred\"><small>all live from</small>${PV_CREST ? PV_NAME : 'Pine Valley'}</div>` /* PV_LIVE */")

# ---- gm-mp: no rooms ----
edit(MP, "|| (CID === 'pinevalley' && !PV_PUBLIC) /* PV_LIVE: no rooms (PV_PUBLIC: rooms) */",
         "|| (CID === 'pinevalley' && !PV_PUBLIC) /* PV_LIVE: no rooms (PV_PUBLIC: rooms) */ || (CID === 'countydown' && !CD_PUBLIC) /* CD_ON: no rooms */")

edit(MP, "&& !(PV_LIVE && PV_RX.test(h.toLowerCase()))", "&& !(PV_LIVE && PV_RX.test(h.toLowerCase())) && !(CD_ON && CD_RX.test(h.toLowerCase()))") # (CD_ON: #countydown is ten letters: never read as a room code)

# ---- server.js / sw.js: its hashed file ----
edit(P('server.js'), "HASHED = /^\\/(game|crew|hunt|aug|osler|tut|pinevalley|riviera|lab|season|gm-[a-z0-9]+)\\.[0-9a-f]{10}\\.js$/;",
     "HASHED = /^\\/(game|crew|hunt|aug|osler|tut|pinevalley|riviera|countydown|lab|season|gm-[a-z0-9]+)\\.[0-9a-f]{10}\\.js$/;")
edit(P('sw.js'), "NAMES = /\\b(?:game|crew|hunt|aug|osler|tut|riviera|pinevalley|season|gm-[a-z0-9]+)\\.[0-9a-f]{10}\\.js\\b/g;",
     "NAMES = /\\b(?:game|crew|hunt|aug|osler|tut|riviera|pinevalley|countydown|season|gm-[a-z0-9]+)\\.[0-9a-f]{10}\\.js\\b/g;")
print('v1.58 countydown: applied')
