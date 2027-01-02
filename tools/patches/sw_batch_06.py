"""sw_batch_06 (Neil 1 Jan: the always-on switches go, with the code only their off side ran): 116 switches declared in gm-course.js; pvDigMesh, fcD2, buildBridges(), buildScenery(), the hole warm-up draw warm() (nothing calls them), the 1-px FLUSH1 canvas nothing draws into, two unused locals
Made with tools/switch_cut.js --keep-notes, proved with tools/switch_proof.js (the old source compiled with the switches set = the new source compiled),
then what nothing uses any more by hand. Applies on main (v4.30) after the batches before it. Run again: no change."""
import os, subprocess
R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
if '''const BUNKER_PRUNE = true''' in open(os.path.join(R, 'src/js/gm-course.js'), encoding='utf-8').read(): subprocess.check_call(['git', 'apply', 'tools/patches/sw_batch_06.diff'], cwd=R)
