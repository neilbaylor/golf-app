"""sw_batch_03 (Neil 1 Jan: the always-on switches go, with the code only their off side ran): 143 switches (gm-flags.js: 110 plain true, 32 settings kept with their values; PV_MORE from the page), an unused caddie helper (land) and four unused locals in the tutorial
Made with tools/switch_cut.js --keep-notes, proved with tools/switch_proof.js (the old source compiled with the switches set = the new source compiled),
then what nothing uses any more by hand. Applies on main (v4.30) after the batches before it. Run again: no change."""
import os, subprocess
R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
if '''const CADDIE_FAST = true''' in open(os.path.join(R, 'src/js/gm-flags.js'), encoding='utf-8').read(): subprocess.check_call(['git', 'apply', 'tools/patches/sw_batch_03.diff'], cwd=R)
