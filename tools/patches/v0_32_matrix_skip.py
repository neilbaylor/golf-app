"""MATRIX_SKIP (perf agent, 14 Dec; Neil approved from the profile-led scan): three r128's Object3D.updateMatrixWorld composes every
auto-updating object's matrix from its position / quaternion / scale and multiplies every object's world matrix by its parent's, for the
whole scene, every frame (the scene root is auto-updating, so it forces every world matrix below it), though most objects never move.
updateMatrixWorld is replaced (on Object3D.prototype, from the game's own script: three.min.js is untouched) by one that gives every
object the same matrices but redoes only what changed:
  - an auto-updating object composes its matrix again only when its position, quaternion or scale differ from the ones it last composed
    from, or its matrix was written by hand since (three would compose over that write);
  - an object that does not auto-update takes its matrix as it is (written by hand, compose / decompose, applyMatrix4, updateMatrix(),
    a matrixAutoUpdate toggle): its world matrix is made again whenever that matrix changed, even without matrixWorldNeedsUpdate;
  - the world matrix is made again when its matrix changed, matrixWorldNeedsUpdate is set, the object has a new parent (re-parented,
    added, removed) or its parent's world matrix was made again, exactly as three's force flag (children follow);
  - an object with its own updateMatrix (an instance or class override) has it run every frame, as three does;
  - switching matrixAutoUpdate back on composes again at once, as three does;
  - a call from outside the scene's own pass (camera.updateMatrixWorld(), the fly-over cameras') remakes, for an object with a parent,
    its whole subtree as three does (its parent may have moved since); on an object that neither auto-updates nor is flagged it runs
    three's own function for that call (three remakes only what auto-updates below it), counted in MSK.own (0 in every test);
  - remove() and clear() make a child forget its parent, so put back under the same parent it is remade.
A position / quaternion / scale component that changes only the sign of a zero counts as changed (compose would carry the sign), so the
matrices are the same bit for bit; the one case left is a hand-written matrix that differs from the last one only in the sign of a zero.
Checked: a lockstep fuzz against three r128 itself (two copies of three, the same random edits: moves, hand-written matrices, compose /
decompose, applyMatrix4, lookAt, updateMatrix, matrixAutoUpdate toggles, add / attach / remove / clear / re-parent, clone / copy, direct
updateMatrixWorld / updateWorldMatrix / getWorldPosition calls, frames; ~1.4 billion matrix values compared, every object after every
edit): no difference; and in the game, every world matrix after every updateMatrixWorld call compared with Object.is against three's rules.
Each object keeps 26 numbers (its last position / quaternion / scale and its last local matrix) and its last parent, made on its first
pass, so objects made later and moved between groups are covered. Cameras (Camera's own updateMatrixWorld calls this one, then its
inverse as before), sprites, InstancedMesh (instanceMatrix is never touched here), the tracer, the ball, the golfer rig, confetti, birds,
geese, flags, the pin cam and the fly-over cameras all go through it. Not covered: code that writes an object's matrixWorld itself
(three overwrites such a write on the next frame; this keeps it): nothing in the game does. MATRIX_SKIP = false: three's own, as v0.30.
Usage: python3 v0_32_matrix_skip.py [repo root]"""
import pathlib, re, sys
R = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2]
FLAGS = R / 'src/js/gm-flags.js'
PAGE = R / 'src/index.html'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))

A1 = "__SP.TUT_ON = () => (!!TUT_M); /* the tutorial is being played (its page, or in place) */\n"
edit(FLAGS, A1, A1 +
 "const MATRIX_SKIP = true; /* MATRIX_SKIP (perf, Neil 14 Dec: measured in play: about a third less updateMatrixWorld CPU, tens of microseconds a frame): three's updateMatrixWorld composed every moving-or-not object's matrix and multiplied every world matrix, the whole scene, every frame; ours (on Object3D.prototype, three.min.js untouched) makes the same matrices but redoes only what changed: a matrix when its position / quaternion / scale (or the matrix itself, written by hand) changed, a world matrix when its matrix, its parent or its parent's world matrix changed or matrixWorldNeedsUpdate is set. Objects that don't auto-update, hand-written matrices, updateMatrix(), applyMatrix4, lookAt, re-parenting and objects made later are covered; an object's own updateMatrix still runs every frame. The same matrices, bit for bit (a hand-written matrix that differs only in a zero's sign aside). false = three's own, as v0.30 */\n"
 "const MSK = { umw: THREE.Object3D.prototype.updateMatrixWorld, rm: THREE.Object3D.prototype.remove, clr: THREE.Object3D.prototype.clear, on: false, own: 0 }; /* MATRIX_SKIP: three's own updateMatrixWorld, remove and clear, whether ours is in, and how many calls took three's own rules (own) */\n"
 "const MSK_UM = THREE.Object3D.prototype.updateMatrix; /* MATRIX_SKIP: three's own updateMatrix (an object with another runs it every frame, as three does) */\n"
 "function mskNe(a, b) { return a !== b || (a === 0 && 1 / a !== 1 / b); } /* MATRIX_SKIP: not the same number (a zero of the other sign counts as changed: compose would carry that sign) */\n"
 "function mskUMW(force) { /* MATRIX_SKIP: Object3D.updateMatrixWorld, the same results (its own pass down the tree hands each child 2: forced, or 1) */\n"
 "  let f = force === 2; const au = this.matrixAutoUpdate;\n"
 "  if (!f && force !== 1) { if (force || au || this.matrixWorldNeedsUpdate) f = !!force || this.parent !== null; /* (a call from outside: three makes this world matrix and every one below again; ours does too for one with a parent, whose world matrix may have moved since; the scene's own pass skips what is unchanged) */\n"
 "    else { const O = THREE.Object3D.prototype; MSK.own++; O.updateMatrixWorld = MSK.umw; try { MSK.umw.call(this, force); } finally { O.updateMatrixWorld = mskUMW; } return; } } /* (one that doesn't auto-update and isn't flagged: three remakes only what auto-updates below it: three's own rules for this one call; the next pass sees what changed) */\n"
 "  let c = this.__mc; const me = this.matrix.elements; let d = false;\n"
 "  if (c === undefined) { c = this.__mc = new Float64Array(26).fill(NaN); this.__mp = undefined; } /* (first pass: [0-9] the position / quaternion / scale last composed from, NaN none; [10-25] the matrix as last seen; __mp the parent last seen) */\n"
 "  if (au && this.updateMatrix !== MSK_UM) { this.updateMatrix(); c[0] = NaN; d = true; } /* (its own updateMatrix: run every frame, as three) */\n"
 "  else if (au) { const p = this.position, q = this.quaternion, s = this.scale; let k = mskNe(c[0], p.x) || mskNe(c[1], p.y) || mskNe(c[2], p.z) || mskNe(c[3], q._x) || mskNe(c[4], q._y) || mskNe(c[5], q._z) || mskNe(c[6], q._w) || mskNe(c[7], s.x) || mskNe(c[8], s.y) || mskNe(c[9], s.z); /* (mskNe: a zero of the other sign counts as changed) */\n"
 "    if (!k) for (let i = 0; i < 16; i++) if (c[10 + i] !== me[i]) { k = true; break; } /* (its matrix written by hand since: three composes over it) */\n"
 "    if (k) { c[0] = p.x; c[1] = p.y; c[2] = p.z; c[3] = q._x; c[4] = q._y; c[5] = q._z; c[6] = q._w; c[7] = s.x; c[8] = s.y; c[9] = s.z; this.matrix.compose(p, q, s); d = true; } }\n"
 "  else { c[0] = NaN; for (let i = 0; i < 16; i++) if (c[10 + i] !== me[i]) { d = true; break; } } /* (not auto-updating: its matrix as it is, its world matrix made again when it changed; auto-updating again later composes at once, as three) */\n"
 "  if (d) { for (let i = 0; i < 16; i++) c[10 + i] = me[i]; this.matrixWorldNeedsUpdate = true; }\n"
 "  const pa = this.parent; if (pa !== this.__mp) { this.__mp = pa; f = true; } /* (a new parent, or none: its world matrix again, and its children's) */\n"
 "  if (this.matrixWorldNeedsUpdate || f) { if (pa === null) this.matrixWorld.copy(this.matrix); else this.matrixWorld.multiplyMatrices(pa.matrixWorld, this.matrix); this.matrixWorldNeedsUpdate = false; f = true; }\n"
 "  const ch = this.children, fk = f ? 2 : 1; for (let i = 0, l = ch.length; i < l; i++) ch[i].updateMatrixWorld(fk); }\n"
 "function mskRm(o) { if (arguments.length === 1 && o && o.parent === this && o.__mc !== undefined) o.__mp = undefined; return MSK.rm.apply(this, arguments); } /* MATRIX_SKIP: one taken out forgets its parent, so put back under the same one later its world matrix is made again (its parent may have moved meanwhile); several at once come back here one by one */\n"
 "function mskClr() { const ch = this.children; for (let i = 0; i < ch.length; i++) if (ch[i].__mc !== undefined) ch[i].__mp = undefined; return MSK.clr.call(this); } /* MATRIX_SKIP: the same for clear() */\n"
 "function mskIn() { const O = THREE.Object3D.prototype; if (O.updateMatrixWorld !== mskUMW) { O.updateMatrixWorld = mskUMW; O.remove = mskRm; O.clear = mskClr; } MSK.on = true; return true; } /* MATRIX_SKIP: ours in, as this file loads (before the start-up makes any object) */\n"
 "const MSK_IN = MATRIX_SKIP && mskIn();\n")

h = PAGE.read_text(); PAGE.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.32'", h))
