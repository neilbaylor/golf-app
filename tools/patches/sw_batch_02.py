"""sw_batch_02 (Neil 1 Jan: the always-on switches go, with the code only their off side ran): 76 switches declared in the page (src/index.html) and huntTrees() (the all-at-once wrapper nobody calls)
Made with tools/switch_cut.js --keep-notes, proved with tools/switch_proof.js (the old source compiled with the switches set = the new source compiled),
then what nothing uses any more by hand. Applies on v4.29 after the batches before it. Run again: no change."""
import os, subprocess
R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
if '''const HOME_SHORT = true''' in open(os.path.join(R, 'src/index.html'), encoding='utf-8').read(): subprocess.check_call(['git', 'apply', 'tools/patches/sw_batch_02.diff'], cwd=R)
