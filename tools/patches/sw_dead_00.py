"""sw_dead_00: tools only. tools/switch_cut.js learns NAME.part=true (one part of a settings object that is only ever that: its reads are folded;
proof: tools/switch_proof.js takes the same argument, esbuild's own define). Run again: no change."""
import os, subprocess
R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
if 'NAME.part=true' not in open(os.path.join(R, 'tools/switch_cut.js'), encoding='utf-8').read(): subprocess.check_call(['git', 'apply', 'tools/patches/sw_dead_00.diff'], cwd=R)
