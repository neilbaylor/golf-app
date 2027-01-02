"""sw_dead_01 (Neil 1 Jan: what the deleted switches were the last user of): the caddie speed-up objects F3 and F4 (every part was true): 9 parts folded at 86 + 13 reads, the objects, the old eager carry table PHYS.carryTable and augFairwayAim() (only its sliced twin is called)
Made with tools/switch_cut.js and by hand, proved where the tool can with tools/switch_proof.js (the old source compiled with the switches set = the new source compiled),
then what nothing uses any more by hand. Applies on main (v4.30) after the batches before it. Run again: no change."""
import os, subprocess
R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
if '''__SP.F3 = () => ({ lazy: true''' in open(os.path.join(R, 'src/js/gm-flags.js'), encoding='utf-8').read(): subprocess.check_call(['git', 'apply', 'tools/patches/sw_dead_01.diff'], cwd=R)
