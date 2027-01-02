"""sw_dead_02 (Neil 1 Jan: what the deleted switches were the last user of): one style rule for #mpChatBtn.mpFloat: the class was only set by chatFloat(), deleted in batch 10
Made with tools/switch_cut.js and by hand, proved where the tool can with tools/switch_proof.js (the old source compiled with the switches set = the new source compiled),
then what nothing uses any more by hand. Applies on main (v4.30) after the batches before it. Run again: no change."""
import os, subprocess
R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
if '''#mpChatBtn.mpFloat{''' in open(os.path.join(R, 'src/index.html'), encoding='utf-8').read(): subprocess.check_call(['git', 'apply', 'tools/patches/sw_dead_02.diff'], cwd=R)
