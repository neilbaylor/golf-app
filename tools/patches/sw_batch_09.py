"""sw_batch_09 (Neil 1 Jan: the always-on switches go, with the code only their off side ran): 123 switches declared in gm-loop.js and gm-home.js; the home picker tick() that only returned and flip() nobody calls, tkSync, tkAt, hpos, HOLESYS dispose(), SCALE_GAIN + medOf (nothing reads them), one unused local
Made with tools/switch_cut.js --keep-notes, proved with tools/switch_proof.js (the old source compiled with the switches set = the new source compiled),
then what nothing uses any more by hand. Applies on main (v4.30) after the batches before it. Run again: no change."""
import os, subprocess
R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
if '''const PREWARM_CALM = true''' in open(os.path.join(R, 'src/js/gm-loop.js'), encoding='utf-8').read(): subprocess.check_call(['git', 'apply', 'tools/patches/sw_batch_09.diff'], cwd=R)
