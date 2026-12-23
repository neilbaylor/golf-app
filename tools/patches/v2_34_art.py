#!/usr/bin/env python3
"""ART (Neil 23 Dec 10:35 'improve course art for each course ... no more triangles if we can'; 11:43 'I prefer the old trees but the rest looks better'): colour and shader only, one entry a course in ART (a removed entry = that course as v2.33).
sky: the course's own sky colours laid from the real horizon up (they were laid down the screen, so the pale horizon end sat behind the ground): e = tan of the elevation where the top colour starts, at = the stops' places.
water (Peach National, OslerBrook, Coniferous): the ground map's blue pixels: no grass strokes on them, sky light toward the far side, drawn glints and swell that drift (still with reduced motion). No triangles, no maps to remake. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); p = os.path.join(R, 'src/js/gm-course.js'); s = open(p, encoding='utf-8').read()
def edit(a, b):
    global s
    if b in s: return
    assert s.count(a) == 1, (s.count(a), a[:100]); s = s.replace(a, b)
ART = r"""/* ART:begin */
const ART = { /* ART (Neil 23 Dec 10:35): each course's sky and water, colour and shader only (see tools/patches/v2_34_art.py; the trees stay as they were, Neil 23 Dec 11:43). Take a course out = as v2.32 */
  hunt: { sky: { e: .46, at: [0, .5, .82, 1] } },
  augusta: { sky: { e: .46, at: [0, .55, .85, 1] }, water: [.34, 1] },
  riviera: { sky: { e: .46, at: [0, .52, .84, 1] } },
  osler: { sky: { e: .46, at: [0, .5, .82, 1] }, water: [.1, 1] },
  pinevalley: { sky: { e: .46, at: [0, .4, .68, .88, 1] }, water: [.4, .7] },
  countydown: { sky: { e: .46, at: [0, .36, .64, .82, .94, 1] } } };
const ARTU = { w: { x: 0, y: 0, z: 0, w: 0 }, s: { x: 1, y: 1, z: 1 }, a: null, hook: false }; /* the uniforms' own values, shared by every material */
const ART_FS0 = 'float aw=0.0; if(artW.x>0.0){ aw=smoothstep(0.015,0.07,c.b-c.g)*step(c.r,c.g+0.02); k*=1.0-aw; } '; /* water: no grass strokes on it */
const ART_FS1 = 'if(aw>0.0){ float far=smoothstep(12.0,240.0,vD); vec3 wc=mix(c,artS,artW.x*far); vec2 q=vec2(vW.x*0.055+artW.z,vW.y*0.16+artW.z*0.35); float g1=sin(q.x*6.283+1.7*sin(q.y*3.1))*sin(q.y*6.283+1.3*sin(q.x*2.3)+artW.z*2.0); float g2=sin(q.x*17.0-artW.z*3.0+2.0*sin(q.y*5.0))*sin(q.y*15.0+1.1*sin(q.x*7.0)); wc*=1.0+0.07*step(0.25,g1)-0.05*step(0.35,-g1); wc=mix(wc,mix(artS,vec3(1.0),0.5),artW.y*0.55*smoothstep(0.80,0.88,g2)*smoothstep(0.0,0.5,g1+0.35)*smoothstep(260.0,60.0,vD)); c=mix(c,wc,aw); } '; /* water: sky light on the far side, broad swell tones and small drawn glints */
function artSky(cid, st) { const A = ART && ART[cid] && ART[cid].sky; if (!A) return st; const at = A.at; if (!at) return st; return Array.isArray(st[0]) ? st.map((q, i) => [at[i] != null ? at[i] : q[0], q[1]]) : st.map((c, i) => [at[i], c]); }
function artApply(cid) { /* a course's touches into the shared uniforms */
  if (!ART) return; const A = ART[cid] || {}; ARTU.a = A; const W = A.water, sk = (COURSE_TINT && COURSE_TINT[cid] || {}).sky; ARTU.w.x = W ? W[0] : 0; ARTU.w.y = W ? W[1] : 0;
  if (W && sk) { const c = new THREE.Color(Array.isArray(sk[0]) ? sk[Math.min(2, sk.length - 1)][1] : sk[2]); ARTU.s.x = c.r; ARTU.s.y = c.g; ARTU.s.z = c.b; }
  if (!ARTU.hook) { ARTU.hook = true; const p = scene.onBeforeRender; scene.onBeforeRender = function (r, sc, cam, rt) { artFrame(cam); return p.call(this, r, sc, cam, rt); }; } }
const _artV = new THREE.Vector3();
function artFrame(cam) { /* the sky's place for this camera (three's background keeps its own texture transform: no cost), the water's drift */
  const b = scene.background, A = ARTU.a, S = A && A.sky, t = RM ? 0 : (performance.now() / 1000) % 3600; ARTU.w.z = t * .05; if (!b || !b.isTexture) return;
  if (!S) { if (b.repeat.y !== 1) { b.repeat.y = 1; b.offset.y = 0; } return; } cam.getWorldDirection(_artV); const tf = Math.tan(cam.fov * Math.PI / 360), h = Math.sqrt(Math.max(1e-6, 1 - _artV.y * _artV.y)), vh = .5 - .5 * _artV.y / h / tf, sp = S.e / (2 * tf); b.repeat.y = 1 / sp; b.offset.y = -vh / sp; }
/* ART:end */"""
edit("const GMATS = [];\n", ART + "\nconst GMATS = [];\n")
edit("SKY.draw(t ? t.sky : ['#8fc6ec', '#c9e2ef', '#ece9dc', '#f7eedb']); if (scene.fog)", "SKY.draw(artSky(cid, t ? t.sky : ['#8fc6ec', '#c9e2ef', '#ece9dc', '#f7eedb'])); artApply(cid); /* ART */ if (scene.fog)")
edit("if (LOOK_COURSE) lookU(m); } } }; /* (LOOK_COURSE) */", "if (LOOK_COURSE) lookU(m); if (m.uniforms.artW) { m.uniforms.artW.value = ARTU.w; m.uniforms.artS.value = ARTU.s; } } } }; /* (LOOK_COURSE) */")
edit("gall: { value: new THREE.Vector3(1, 1, 1) } } : {}, cut ? {", "gall: { value: new THREE.Vector3(1, 1, 1) } } : {}, ART ? { artW: { value: ARTU.w }, artS: { value: ARTU.s } } : {}, cut ? {")
edit("uniform vec3 smul; uniform vec3 gall; ' : ''}varying vec2 vUv; varying vec2 vW; varying float vD;\n      #include <fog_pars_fragment>", "uniform vec3 smul; uniform vec3 gall; ' : ''}${ART ? 'uniform vec4 artW; uniform vec3 artS; ' : ''}varying vec2 vUv; varying vec2 vW; varying float vD;\n      #include <fog_pars_fragment>")
edit("if(k>0.002){ float d=texture2D(detail,vW*0.42).r; c*=mix(1.0,0.66+0.38*d,k); }", "${ART ? ART_FS0 : ''}if(k>0.002){ float d=texture2D(detail,vW*0.42).r; c*=mix(1.0,0.66+0.38*d,k); }")
edit("c=mix(c,c*gmul,gw); } gl_FragColor=vec4(c,1.0);\n      #include <fog_fragment>", "c=mix(c,c*gmul,gw); } ${ART ? ART_FS1 : ''}gl_FragColor=vec4(c,1.0);\n      #include <fog_fragment>")
open(p, 'w', encoding='utf-8').write(s)
q = os.path.join(R, 'src/index.html'); t = open(q, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.34'", t, count=1)
if u != t: open(q, 'w', encoding='utf-8').write(u)
print('ART applied')
