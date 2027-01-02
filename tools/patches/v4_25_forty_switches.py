"""v4.25 (Neil 1 Jan 10:45, "Yes"): the 40 switches that were off are gone, with everything only they ran: functions nobody calls any more, calls that
did nothing (the old cartoon sounds), styles, notes. Made with tools/switch_cut.js and proved with tools/switch_proof.js (the old source compiled with
the switches off = the new source compiled), then the rest by hand. Kept for Neil to see: HUNT_OPINE, AUG_OPINE, CD_FINE_LIGHT. Run again: no change."""
import os, subprocess
R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
if 'TAP_REAIM' in open(os.path.join(R, 'src/js/gm-home.js'), encoding='utf-8').read(): subprocess.check_call(['git', 'apply', 'tools/patches/v4_25_forty_switches.diff'], cwd=R)
