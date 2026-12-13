"""v953 (Neil 13 Dec, tablet): the tee sign's writing sharper at a distance. Its 512 canvas is
shown ~80-120 px wide, so the GPU reads a small mipmap (soft text). TEE_SIGN_SHARP samples
one level sharper (a texture LOD bias in the sign's own shader): same texture, same draw,
one sample. null = as v952."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/gm-scenery.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, "function teeSign() { /* TEE_SIGN */",
 "const TEE_SIGN_SHARP = { bias: -1 }; /* v953 (Neil 13 Dec): the sign's mipmap read one level sharper (see teeSign). null = as v952 */\n"
 "function teeSign() { /* TEE_SIGN */")
edit(P, "face = new THREE.Mesh(new THREE.PlaneGeometry(bw, bw), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .4 })); face.position.y = C.post + bw / 2; grp.add(face);",
 "face = new THREE.Mesh(new THREE.PlaneGeometry(bw, bw), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .4 })); face.position.y = C.post + bw / 2; grp.add(face);"
 " if (TEE_SIGN_SHARP) { const fm = face.material, bs = (+TEE_SIGN_SHARP.bias).toFixed(2); fm.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', 'vec4 texelColor = texture2D( map, vUv, ' + bs + ' ); texelColor = mapTexelToLinear( texelColor ); diffuseColor *= texelColor;'); }; fm.customProgramCacheKey = () => 'teeSignSharp' + bs; } /* TEE_SIGN_SHARP */")
s = P.read_text()
