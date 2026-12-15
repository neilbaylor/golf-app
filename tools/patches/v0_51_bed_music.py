# v0.51 (Neil 15 Dec 12:28: "i think the tptv music is too slow"): a new TPTV bed under Chip & Fern (booth, interview),
# Neil's Suno track "Sports Talk Bed" (112 BPM, was Soft Groove at ~68). Cut here as a 64-beat seamless loop
# (5.7585 s -> 39.9389 s of the song, one-beat equal-power crossfade into the bar before the start), with the loop files'
# usual 0.5 s of its own end before and 1 s of its start after; levelled to -16 LUFS, AAC 96k 48 kHz.
# The cut file is kept in tools/music_bed_v051.m4a and copied over src/music/bed.m4a.
import json, re, shutil, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
L = 34.180396
shutil.copyfile(R / 'tools/music_bed_v051.m4a', R / 'src/music/bed.m4a')
sh = R / 'src/js/gm-shot.js'; s = sh.read_text()
s2 = re.sub(r"bed: \{ k: 'loop', pre: \.5, L: [0-9.]+, v: \.6 \}", "bed: { k: 'loop', pre: .5, L: %s, v: .6 }" % L, s)
assert s2.count("bed: { k: 'loop', pre: .5, L: %s, v: .6 }" % L) == 1; sh.write_text(s2)
mi = R / 'tools/music_info.json'; info = json.loads(mi.read_text()); info['bed'] = { 'L': L, 'full': round(L + 1.5, 6), 'lufs': -16.0, 'gain_db': -0.5, 'src': 'Sports Talk Bed (Suno), 112 BPM, v0.51' }
mi.write_text(json.dumps(info, indent=1) + '\n')
p = R / 'src/index.html'; h = p.read_text(); p.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.51'", h))
print('v0_51_bed_music: ok')
