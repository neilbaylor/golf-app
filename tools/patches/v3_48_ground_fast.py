#!/usr/bin/env python3
r"""v3.48 (?groundfast, a test link for Neil's tablet; off for everyone else. Neil 28 Dec 08:17 'Yes build them'): two
changes to the ground's fragment shader that leave every pixel as it was.
A  the colour grade's on/off test once a frame, not at every pixel: the shader asked 'are the look uniforms neutral?'
   (three vec3 compares) and 'is the tint neutral?' per pixel; now a float uniform gmode (2 the full grade, 1 the short
   tint, 0 none) is worked out from the same uniforms, rounded to the float the chip gets, whenever they are sent.
B  the grass-detail read out of its branch: 'if(k>0.002){ read; c*=mix(1,f,k); }' becomes the read always, with k
   taken as 0 where it was skipped (mix(1,f,0) is exactly 1).
(The planned one-channel grass-detail texture was dropped: the texture is 256 px square, there is nothing to gain.)
?prof&probe=ground&groundfast times, at each stand, the frame with the old shader, with only A and with only B against
the frame as it is (both), back to back. The ground batches and the outer ground carry the same shader text.
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def edit(path, pairs):
    p = os.path.join(R, path); s = open(p, encoding='utf-8').read(); o = s
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (path, a[:80], s.count(a)); s = s.replace(a, b)
    if s != o: open(p, 'w', encoding='utf-8').write(s)
edit('js/gm-flags.js', [("const SHADOW_PLAIN = true; /* (v3.05: ?shadowhatch is gone) */",
    "const GROUND_FAST = /[?&]groundfast\\b/.test(location.search); /* v3.48 test link (tools/patches/v3_48_ground_fast.py): the ground's shader with its grade test once a frame and its detail read out of a branch; the same pixels */\nconst SHADOW_PLAIN = true; /* (v3.05: ?shadowhatch is gone) */")])
edit('js/gm-course.js', [
    ("const LOOK_FS = 'if(gx!=vec3(1.0,1.0,0.0)||smul!=vec3(1.0)||gall!=vec3(1.0)){",
     "const GF = { bO: 'if(k>0.002){ float d=texture2D(detail,vW*0.42).r; c*=mix(1.0,0.66+0.38*d,k); }', bN: '{ float d=texture2D(detail,vW*0.42).r; c*=mix(1.0,0.66+0.38*d,k>0.002?k:0.0); }', fO: 'if(gx!=vec3(1.0,1.0,0.0)||smul!=vec3(1.0)||gall!=vec3(1.0)){', fN: 'if(gmode>1.5){', tO: 'if(gmul!=vec3(1.0)){', tN: 'if(gmode>0.5){' }; /* GROUND_FAST (v3.48): the old and new text of the two steps (the probe swaps them back one at a time) */\n"
     "function gfMode(U) { const ne = (v, a, b, c) => Math.fround(v.x) !== a || Math.fround(v.y) !== b || Math.fround(v.z) !== c; return { get value() { return U.gx && (ne(U.gx.value, 1, 1, 0) || ne(U.smul.value, 1, 1, 1) || ne(U.gall.value, 1, 1, 1)) ? 2 : ne(U.gmul.value, 1, 1, 1) ? 1 : 0; } }; } /* GROUND_FAST: the shader's own two tests, on the numbers as the chip gets them (float32), read whenever three sends the uniform */\n"
     "const LOOK_FS = 'if(gx!=vec3(1.0,1.0,0.0)||smul!=vec3(1.0)||gall!=vec3(1.0)){"),
    ("fragmentShader: `uniform sampler2D map; uniform sampler2D detail; uniform sampler2D gmap; uniform vec4 gbox; uniform vec3 gmul; ${LOOK_COURSE ?",
     "fragmentShader: `uniform sampler2D map; uniform sampler2D detail; uniform sampler2D gmap; uniform vec4 gbox; uniform vec3 gmul; ${GROUND_FAST ? 'uniform float gmode; ' : ''}${LOOK_COURSE ?"),
    ("${ART ? ART_FS0 : ''}if(k>0.002){ float d=texture2D(detail,vW*0.42).r; c*=mix(1.0,0.66+0.38*d,k); } ${LOOK_COURSE ? LOOK_FS : ''}if(gmul!=vec3(1.0)){ float gw=",
     "${ART ? ART_FS0 : ''}${GROUND_FAST ? GF.bN : GF.bO} ${LOOK_COURSE ? (GROUND_FAST ? LOOK_FS.replace(GF.fO, GF.fN) : LOOK_FS) : ''}${GROUND_FAST ? GF.tN : GF.tO} float gw="),
    ("  GMATS.push(m); if (MEM_LEAK) m.addEventListener('dispose', gmatGone);", "  if (GROUND_FAST) m.uniforms.gmode = gfMode(m.uniforms); /* v3.48 */\n  GMATS.push(m); if (MEM_LEAK) m.addEventListener('dispose', gmatGone);")])
edit('js/gm-prof.js', [
    ("PRB_G = ['g_nodetail', 'g_nograde', 'g_aniso1'];", "PRB_G = GROUND_FAST ? ['g_old', 'g_onlyA', 'g_onlyB'] : ['g_nodetail', 'g_nograde', 'g_aniso1'];"),
    ("let fs = m.fragmentShader; const n0 = fs.length; if (kind === 'g_nodetail')",
     "let fs = m.fragmentShader; const n0 = fs.length; if (kind === 'g_old' || kind === 'g_onlyA' || kind === 'g_onlyB') { if (kind !== 'g_onlyA') fs = fs.replace(GF.fN, GF.fO).replace(GF.tN, GF.tO); if (kind !== 'g_onlyB') fs = fs.replace(GF.bN, GF.bO); } /* GROUND_FAST (v3.48): a step back to its old text */ else if (kind === 'g_nodetail')"),
    ("const PRB_CFG = PRB_GROUND ? ['all', 'empty', 'ground', 'flat'].concat(PRB_G, 'all') :", "const PRB_CFG = PRB_GROUND ? (GROUND_FAST ? ['all', 'empty'] : ['all', 'empty', 'ground', 'flat']).concat(PRB_G, 'all') :"),
    ("{ const gv = k === 'g_nodetail' || k === 'g_nograde', want =", "{ const gv = k === 'g_nodetail' || k === 'g_nograde' || k === 'g_old' || k === 'g_onlyA' || k === 'g_onlyB', want ="),
    ("(k.charCodeAt(0) === 111 && k.charCodeAt(1) === 95 ? prbLayer2(o) : prbLayer(o)) !== want) return; if (k === 'flat' || gv)",
     "((k.charCodeAt(0) === 111 && k.charCodeAt(1) === 95 ? prbLayer2(o) : prbLayer(o)) !== want && !(gv && o.userData && o.userData.sky)) /* (a shader step: the outer ground too, it has the same shader) */) return; if (k === 'flat' || gv)"),
    ("  if (PRB_GROUND) { const nm = {",
     "  if (PRB_GROUND && GROUND_FAST) { const nm = { g_old: 'both changes', g_onlyB: 'the grade test once a frame (A)', g_onlyA: 'the detail read out of its branch (B)' }, kk = ['g_old', 'g_onlyB', 'g_onlyA']; /* v3.48: (the frame with only B) less (the frame with both) = what A saves, and so on */\n"
     "    L.push('  ?probe=ground with ?groundfast: ms the new ground shader saves against the old one, measured back to back at each stand (bigger = faster; negative = slower). In brackets: ground meshes switched back for the comparison (0 = it did not apply)');\n"
     "    for (const R of B.runs) { const o = R.o; L.push(`  ${p('@' + ((R.t - t0) / 1000).toFixed(0) + 's', 6)} ${R.key.padEnd(20).slice(0, 20)} ${R.vw.padEnd(15).slice(0, 15)} ${p(+(R.pr || 0).toFixed(2), 5)} full ${p(f(o.all), 5)} read ${p(f(o.emp), 4)} | ` + kk.map(k => `${nm[k]} ${f(-o.g[k])} [${R.S[k] ? R.S[k].sw : 0}]`).join(' · ') + ` | spread ${f(o.spread)} rounds ${R.round}${R.why ? ' (cut short: ' + R.why + ')' : ''}`); }\n"
     "    const md3 = fn => prbMed(B.runs.map(fn).filter(isFinite)); L.push('  across the stands (medians): full ' + f(md3(R => R.o.all)) + ' ms · ' + kk.map(k => `${nm[k]} ${f(md3(R => -R.o.g[k]))}`).join(' · ')); return; }\n"
     "  if (PRB_GROUND) { const nm = {")])
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.48: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.48'", h, count=1))
print('ok')
