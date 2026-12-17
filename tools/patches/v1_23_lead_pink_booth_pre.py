# v1.23 (Neil 16 Dec):
# 1. "Leader shouldn't be in yellow here, same color as the button", "Let's do the pink": the board's Day 1 Leader /
#    Winner banner is pink with white text (was the buttons' yellow).
# 2. "After chip and fern day 2 at the hunt it didn't do the normal course chip transition in the first hole": the crest
#    transition from the booth waits up to 1.5 s for the hole; on Day 2 at the same course as you're on (the Hunt both
#    days), its first hole was never prebuilt (the home set builds every OTHER course's first hole), so it was still
#    building and the plain Teeing screen showed instead. Now while the booth is up, the event's first hole is built
#    ahead even when it's the course you're on (SEA_PRE), and the wait is up to 3 s.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'; LP = R / 'src/js/gm-loop.js'
edit(SJ, '<div class="sea-dsp" style="font-size:13px;opacity:.75">${fin ? \'Winner\' : \'Day 1 Leader\'}</div>', '<div class="sea-dsp" style="font-size:13px">${fin ? \'Winner\' : \'Day 1 Leader\'}</div>')
edit(SJ, "#season .sea-lead{display:flex;align-items:center;gap:12px;background:#ffd23f;", "#season .sea-lead{display:flex;align-items:center;gap:12px;background:#ff5fa2;color:#fff;text-shadow:0 1.5px 0 rgba(29,42,26,.35);")
edit(SJ, "function scrBooth(day) { musNext = musTalk();", "function scrBooth(day) { try { window.__seaNext = ev().cid; if (typeof HOLESYS !== 'undefined') HOLESYS.ahead(); } catch (er) {} /* v1.23 SEA_PRE: the event's first hole built while the booth plays */ musNext = musTalk();")
edit(SJ, "if (busy && performance.now() - tq < 1500) return setTimeout(go, 80);", "if (busy && performance.now() - tq < 3000) return setTimeout(go, 80); /* (v1.23: 1.5 -> 3 s) */")
edit(LP, "    if (BOOT_ALL && !home) for (const id in COURSE_DEF) {", "    if (home && typeof window !== 'undefined' && window.__seaNext === CID && CID !== 'tut') need.add(keyOf(CID, NINE.first(CID))); /* v1.23 SEA_PRE: the tour's next round is on the course you're on: its first hole too */\n    if (BOOT_ALL && !home) for (const id in COURSE_DEF) {")
H = R / 'src/index.html'; H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.23'", H.read_text()))
print('v1_23_lead_pink_booth_pre: ok')
