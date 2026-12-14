"""GROW_CAM (grass/cull agent, 14 Dec): a fix for GROW_GPU (v912). growMat's vertex shader measured each ground-cover instance's
distance as length(aGc.xyz - cameraPosition), but three r128 uploads cameraPosition only for ShaderMaterial, Phong, Toon and Standard
materials (or one with an envMap: WebGLRenderer.setProgram). The cut-out ground cover is MeshBasicMaterial (the grass tufts, the lab's
waste tufts, OslerBrook's reeds and cattails, any basic-material group with a draw limit), so its programs kept cameraPosition at
(0, 0, 0): the grow-in was measured from the world origin (the tee), and every such instance further than its draw limit from the tee
was scaled to nothing. Since v912 the tufts and reeds showed near the tee and in the fly-over (FADE_K x2.5) and were missing through
most of every hole. Now growMat reads its own uniform, uGrowCam: one shared vector, set from the camera's world position once a frame
at the top of updateCull (which runs before every frame's draw: play, fly-over, pin cam, card and the home fly-over all draw through
the one camera). Toon-material groups (cameraPosition already right) get the same number. The same shaders count (one per material).
The look is v911's (FAR_GROW: full size within the draw limit, growing in over its last fifth). Neil's call.
GROW_CAM = false: as v0.17 (cameraPosition).
Usage: python3 v0_18_grow_cam.py [repo root]"""
import pathlib, re, sys
R = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2]
CRS = R / 'src/js/gm-course.js'
PAGE = R / 'src/index.html'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))

# 1. the switch and the shared uniform (gm-course.js, before growMat)
A1 = "function growMat(src) { /* GROW_GPU: the copy of a ground-cover material"
edit(CRS, A1,
 "const GROW_CAM = true; /* GROW_CAM (Neil 14 Dec, the missing tufts): GROW_GPU's grow-in measures from the camera through our own uniform (uGrowCam, set each frame in updateCull); three r128 never uploads cameraPosition to a MeshBasicMaterial's program, so the grass tufts, lab tufts, reeds and cattails were measured from the world origin and vanished past their draw limit from the tee. false = as v0.17 */\n"
 "const GCU = { u: null }; function gcU() { return GCU.u || (GCU.u = { value: new THREE.Vector3() }); } /* GROW_CAM: the one shared uniform (the camera's world position) */\n"
 + A1)

# 2. growMat: the uniform in place of cameraPosition
edit(CRS, "  m.onBeforeCompile = function (sh, r) { ob.call(src, sh, r); sh.uniforms.uGrowK = FADE_K; const v = sh.vertexShader",
          "  m.onBeforeCompile = function (sh, r) { ob.call(src, sh, r); sh.uniforms.uGrowK = FADE_K; if (GROW_CAM) sh.uniforms.uGrowCam = gcU(); /* GROW_CAM */ const v = sh.vertexShader")
edit(CRS, "'attribute vec4 aGc;\\nattribute float aGf;\\nuniform float uGrowK;\\nvoid main() {\\n#ifdef USE_INSTANCING\\nmat4 gIM = instanceMatrix;\\n{ float gd = length(aGc.xyz - cameraPosition), ",
          "'attribute vec4 aGc;\\nattribute float aGf;\\nuniform float uGrowK;\\n' + (GROW_CAM ? 'uniform vec3 uGrowCam;\\n' : '') + 'void main() {\\n#ifdef USE_INSTANCING\\nmat4 gIM = instanceMatrix;\\n{ float gd = length(aGc.xyz - ' + (GROW_CAM ? 'uGrowCam' : 'cameraPosition') + '), ")

# 3. updateCull: the camera's world position, every pass (before its early return)
edit(CRS, "  camera.updateMatrixWorld(); const e = camera.matrixWorld.elements; let same = true;\n",
          "  camera.updateMatrixWorld(); const e = camera.matrixWorld.elements; let same = true;\n  if (GROW_CAM) gcU().value.setFromMatrixPosition(camera.matrixWorld); /* GROW_CAM: the camera this frame draws with */\n")

# 4. the build label
h = PAGE.read_text(); PAGE.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.18'", h))
