"""sw_batch_01 (Neil 1 Jan: the always-on switches go, with the code only their off side ran): 67 switches declared in gm-caddie.js and gm-swing.js (47 plain true, 20 settings kept with their values), red2() and the old drawn strike-ball dimples (DIMPLES)
Made with tools/switch_cut.js --keep-notes, proved with tools/switch_proof.js (the old source compiled with the switches set = the new source compiled),
then what nothing uses any more by hand. Applies on v4.26 after the batches before it. Run again: no change."""
import os, subprocess
R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
if '''const ALL_RED = true''' in open(os.path.join(R, 'src/js/gm-caddie.js'), encoding='utf-8').read(): subprocess.check_call(['git', 'apply', 'tools/patches/sw_batch_01.diff'], cwd=R)
