#!/usr/bin/env python3
r"""v3.50 (?tintfast, a test link for Neil's tablet; off for everyone else. Neil 28 Dec 09:19 'Yes do it'): change A of
v3.48 on its own. The ground's fragment shader asked at every pixel 'are the look uniforms neutral?' (three vec3
compares) and 'is the tint neutral?'; with the link a float uniform gmode (2 the full grade, 1 the short tint, 0 none)
is worked out from the same uniforms, as the float32 the chip gets, whenever they are sent. The same pixels.
In v3.48's run A alone was +0.5 ms at 9 of 13 stands, but the two changes together showed nothing; this run measures A
by itself with twice the samples: ?prof&probe=ground&tintfast times, at each stand, the frame with the old shader
against the frame as it is, back to back, six rounds. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def edit(path, pairs):
    p = os.path.join(R, path); s = open(p, encoding='utf-8').read(); o = s
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (path, a[:80], s.count(a)); s = s.replace(a, b)
    if s != o: open(p, 'w', encoding='utf-8').write(s)
edit('js/gm-flags.js', [("const SHADOW_PLAIN = true; /* (v3.05: ?shadowhatch is gone) */",
    "const TINT_FAST = /[?&]tintfast\\b/.test(location.search); /* v3.50 test link (tools/patches/v3_50_tint_fast.py): the ground shader's grade test once a frame, not at every pixel; the same pixels */\nconst SHADOW_PLAIN = true; /* (v3.05: ?shadowhatch is gone) */")])
edit('js/gm-course.js', [
    ("const LOOK_FS = 'if(gx!=vec3(1.0,1.0,0.0)||smul!=vec3(1.0)||gall!=vec3(1.0)){",
     "const GF = { fO: 'if(gx!=vec3(1.0,1.0,0.0)||smul!=vec3(1.0)||gall!=vec3(1.0)){', fN: 'if(gmode>1.5){', tO: 'if(gmul!=vec3(1.0)){', tN: 'if(gmode>0.5){' }; /* TINT_FAST (v3.50): the old and new text of the two tests (the probe swaps them back) */\n"
     "function gfMode(U) { const ne = (v, a, b, c) => Math.fround(v.x) !== a || Math.fround(v.y) !== b || Math.fround(v.z) !== c; return { get value() { return U.gx && (ne(U.gx.value, 1, 1, 0) || ne(U.smul.value, 1, 1, 1) || ne(U.gall.value, 1, 1, 1)) ? 2 : ne(U.gmul.value, 1, 1, 1) ? 1 : 0; } }; } /* TINT_FAST: the shader's own two tests, on the numbers as the chip gets them (float32), read whenever three sends the uniform */\n"
     "const LOOK_FS = 'if(gx!=vec3(1.0,1.0,0.0)||smul!=vec3(1.0)||gall!=vec3(1.0)){"),
    ("fragmentShader: `uniform sampler2D map; uniform sampler2D detail; uniform sampler2D gmap; uniform vec4 gbox; uniform vec3 gmul; ${LOOK_COURSE ?",
     "fragmentShader: `uniform sampler2D map; uniform sampler2D detail; uniform sampler2D gmap; uniform vec4 gbox; uniform vec3 gmul; ${TINT_FAST ? 'uniform float gmode; ' : ''}${LOOK_COURSE ?"),
    ("c*=mix(1.0,0.66+0.38*d,k); } ${LOOK_COURSE ? LOOK_FS : ''}if(gmul!=vec3(1.0)){ float gw=",
     "c*=mix(1.0,0.66+0.38*d,k); } ${LOOK_COURSE ? (TINT_FAST ? LOOK_FS.replace(GF.fO, GF.fN) : LOOK_FS) : ''}${TINT_FAST ? GF.tN : GF.tO} float gw="),
    ("  GMATS.push(m); if (MEM_LEAK) m.addEventListener('dispose', gmatGone);", "  if (TINT_FAST) m.uniforms.gmode = gfMode(m.uniforms); /* v3.50 */\n  GMATS.push(m); if (MEM_LEAK) m.addEventListener('dispose', gmatGone);")])
edit('js/gm-prof.js', [
    ("PRB_G = ['g_nodetail', 'g_nograde', 'g_aniso1'];", "PRB_G = TINT_FAST ? ['g_old'] : ['g_nodetail', 'g_nograde', 'g_aniso1']; if (PRB && PRB_GROUND && TINT_FAST) PRB.rounds = 6; /* v3.50: one comparison, twice the rounds */"),
    ("let fs = m.fragmentShader; const n0 = fs.length; if (kind === 'g_nodetail')",
     "let fs = m.fragmentShader; const n0 = fs.length; if (kind === 'g_old') fs = fs.replace(GF.fN, GF.fO).replace(GF.tN, GF.tO); /* TINT_FAST (v3.50): the two tests back to their old text */ else if (kind === 'g_nodetail')"),
    ("const PRB_CFG = PRB_GROUND ? ['all', 'empty', 'ground', 'flat'].concat(PRB_G, 'all') :", "const PRB_CFG = PRB_GROUND ? (TINT_FAST ? ['all', 'empty'] : ['all', 'empty', 'ground', 'flat']).concat(PRB_G, 'all') :"),
    ("{ const gv = k === 'g_nodetail' || k === 'g_nograde', want =", "{ const gv = k === 'g_nodetail' || k === 'g_nograde' || k === 'g_old', want ="),
    ("(k.charCodeAt(0) === 111 && k.charCodeAt(1) === 95 ? prbLayer2(o) : prbLayer(o)) !== want) return; if (k === 'flat' || gv)",
     "((k.charCodeAt(0) === 111 && k.charCodeAt(1) === 95 ? prbLayer2(o) : prbLayer(o)) !== want && !(k === 'g_old' && o.userData && o.userData.sky)) /* (g_old: the outer ground too, it has the same shader) */) return; if (k === 'flat' || gv)"),
    ("  if (PRB_GROUND) { const nm = {",
     "  if (PRB_GROUND && TINT_FAST) { /* v3.50: (the frame with the old shader) less (the frame as it is) = what the change saves */\n"
     "    L.push('  ?probe=ground with ?tintfast: ms the ground shader saves with its grade test once a frame, against the old shader, measured back to back at each stand (bigger = faster; negative = slower). In brackets: ground meshes switched back for the comparison (0 = it did not apply)');\n"
     "    for (const R of B.runs) { const o = R.o; L.push(`  ${p('@' + ((R.t - t0) / 1000).toFixed(0) + 's', 6)} ${R.key.padEnd(20).slice(0, 20)} ${R.vw.padEnd(15).slice(0, 15)} ${p(+(R.pr || 0).toFixed(2), 5)} full ${p(f(o.all), 5)} read ${p(f(o.emp), 4)} | saved ${p(f(-o.g.g_old), 5)} [${R.S.g_old ? R.S.g_old.sw : 0}] | spread ${f(o.spread)} rounds ${R.round}${R.why ? ' (cut short: ' + R.why + ')' : ''}`); }\n"
     "    const v = B.runs.map(R => -R.o.g.g_old).filter(isFinite); L.push('  across the stands: median saved ' + f(prbMed(v)) + ' ms · faster at ' + v.filter(x => x > 0).length + ' of ' + v.length + ' stands · full ' + f(prbMed(B.runs.map(R => R.o.all).filter(isFinite))) + ' ms'); return; }\n"
     "  if (PRB_GROUND) { const nm = {")])
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.50: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.50'", h, count=1))
print('ok')
