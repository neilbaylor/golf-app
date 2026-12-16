# v1.16 PAR3_CARD (Neil 16 Dec, the end-of-hole card on a par 3 showed Drive 185 yds and Fairway ✓; from the mocks: "i
# like A and B, so tee shot replaces drive, but fairway is still there with the line"): on a par 3 the Drive tile is
# "Tee shot", how close the tee shot finished (13 ft on the green, else in yds; "Ace!" when holed; "—" in a hazard), in
# plain colours; Fairway shows a plain "—". Par 4s and 5s unchanged. PAR3_CARD = false: as v1.15.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
edit(R / 'src/js/gm-flags.js', "const DRIVE_TINT = true;", "const DRIVE_TINT = true;\nconst PAR3_CARD = true; /* v1.16 (Neil 16 Dec): the end-of-hole card on a par 3: \"Tee shot\" (how close it finished) in Drive's place, Fairway a plain \"—\"; false = as v1.15 */")
edit(R / 'src/js/gm-home.js',
 "${st('Drive', drive ? drive + ' yds' : '—', drive ? (DRIVE_TINT && d1.club !== CLUBS[0].name ? (d1.lie === 'fairway' || d1.lie === 'green' || !!d1.holed) : long) : null)}${st('Fairway', fw == null ? '—' : fw ? '✓' : '✗', fw == null ? null : !!fw)}",
 "${PAR3_CARD && HOLE.par === 3 ? `${st('Tee shot', !tee || tee.putt ? '—' : tee.holed ? 'Ace!' : ['water', 'ob', 'ravine', 'bluff', 'barranca'].includes(tee.lie) ? '—' : tee.lie === 'green' ? Math.round(tee.pin * 3) + ' ft' : Math.round(tee.pin) + ' yds', null)}${st('Fairway', '—', null)}` /* v1.16 PAR3_CARD */ : `${st('Drive', drive ? drive + ' yds' : '—', drive ? (DRIVE_TINT && d1.club !== CLUBS[0].name ? (d1.lie === 'fairway' || d1.lie === 'green' || !!d1.holed) : long) : null)}${st('Fairway', fw == null ? '—' : fw ? '✓' : '✗', fw == null ? null : !!fw)}`}")
H = R / 'src/index.html'; H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.16'", H.read_text()))
print('v1_16_par3_card: ok')
