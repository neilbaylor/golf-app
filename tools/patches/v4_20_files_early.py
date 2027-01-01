"""v4.20 (31 Dec). FILES_EARLY + GREENS_EARLY, only with the link ?filesearly until a tablet and an iPhone have run it: the opening holes' kept
maps and greens are read from the page's head, beside the scripts, so the builds under the loading screen no longer wait for them, and a green
whose file is in is used at once (not painted, then swapped on the home screen). Needs three greens looked at on this device first, so the
second visit with the link is the one that counts.
MAP_MEND, for everyone: a damaged kept map is thrown away and fetched again (it was painted on every visit from then on).
Run again: no change."""
import os, subprocess
R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
if 'MAP_MEND' not in open(os.path.join(R, 'src/js/gm-scenery.js'), encoding='utf-8').read():
    subprocess.check_call(['git', 'apply', 'tools/patches/v4_20_files_early.diff'], cwd=R)
