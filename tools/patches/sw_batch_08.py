"""sw_batch_08 (Neil 1 Jan: the always-on switches go, with the code only their off side ran): 98 switches declared in gm-shot.js; quads() (only its sliced twin is called) and the unused helper cstep
Made with tools/switch_cut.js --keep-notes, proved with tools/switch_proof.js (the old source compiled with the switches set = the new source compiled),
then what nothing uses any more by hand. Applies on main (v4.30) after the batches before it. Run again: no change."""
import os, subprocess
R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
if '''const COMET_FAST = true''' in open(os.path.join(R, 'src/js/gm-shot.js'), encoding='utf-8').read(): subprocess.check_call(['git', 'apply', 'tools/patches/sw_batch_08.diff'], cwd=R)
