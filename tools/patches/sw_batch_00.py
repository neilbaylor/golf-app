"""sw_batch_00: tools only. tools/switch_cut.js learns NAME=on (a settings object, number or text that is always there: only the "is it there?" tests and
their off side are folded, the values stay), name()=true (a function that now only returns that), --keep-notes (the why of a switch stays as a note,
without its way-back wording), and three fixes (a bracketed branch keeps its brackets, { NAME } shorthand, ?? is not ||). tools/switch_proof.js proves
NAME=on by compiling both sides with the name as a number and then as a text. Run again: no change."""
import os, subprocess
R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
if 'NAME=on' not in open(os.path.join(R, 'tools/switch_cut.js'), encoding='utf-8').read(): subprocess.check_call(['git', 'apply', 'tools/patches/sw_batch_00.diff'], cwd=R)
