"""sw_batch_10 (Neil 1 Jan: the always-on switches go, with the code only their off side ran): 120 switches declared in gm-mp.js and season.js; chatFloat() (it only returned) and its calls, floatRO, HUB_BOARD (nothing reads them)
Made with tools/switch_cut.js --keep-notes, proved with tools/switch_proof.js (the old source compiled with the switches set = the new source compiled),
then what nothing uses any more by hand. Applies on main (v4.30) after the batches before it. Run again: no change."""
import os, subprocess
R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
if '''const MP_BTN_PINK = true''' in open(os.path.join(R, 'src/js/gm-mp.js'), encoding='utf-8').read(): subprocess.check_call(['git', 'apply', 'tools/patches/sw_batch_10.diff'], cwd=R)
