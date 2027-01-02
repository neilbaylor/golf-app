"""sw_batch_07 (Neil 1 Jan: the always-on switches go, with the code only their off side ran): 93 switches declared in gm-scenery.js and in the tutorial and Turtle Bay code kept as text; labPostPaint() and labPVPaint() (only their sliced twins are called); two unused locals in the tutorial
Made with tools/switch_cut.js --keep-notes, proved with tools/switch_proof.js (the old source compiled with the switches set = the new source compiled),
then what nothing uses any more by hand. Applies on main (v4.30) after the batches before it. Run again: no change."""
import os, subprocess
R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
if '''const TREES_SLICE = true''' in open(os.path.join(R, 'src/js/gm-scenery.js'), encoding='utf-8').read(): subprocess.check_call(['git', 'apply', 'tools/patches/sw_batch_07.diff'], cwd=R)
