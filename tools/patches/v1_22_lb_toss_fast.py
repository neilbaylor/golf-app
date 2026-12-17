# v1.22 (Neil 16 Dec: "When you throw away the leaderboard modal in tour hub it takes a bit too long for the modal
# backdrop to go away vs other modals"): the toss's own 300 ms flight already hid the card, then lbClose faded the
# backdrop for another 200 ms. A tossed hub leaderboard now closes at once when the throw lands, like the other modals;
# the X and the backdrop tap keep the short fade.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'
edit(SJ, "function lbClose() { const m = root && root.querySelector('.sea-modal.lbm'); if (!m || m._gone) return; m._gone = true; m.classList.add('out'); setTimeout(() => m.remove(), 200); }",
 "function lbClose(now) { const m = root && root.querySelector('.sea-modal.lbm'); if (!m || m._gone) return; m._gone = true; if (now) { m.remove(); return; } m.classList.add('out'); setTimeout(() => m.remove(), 200); } /* (v1.22: now = a toss, already flown off: close at once) */")
edit(SJ, "REC.fling(root, () => root.querySelector('.sea-modal.lbm .sea-lbm'), () => { lbClose()", "REC.fling(root, () => root.querySelector('.sea-modal.lbm .sea-lbm'), () => { lbClose(true)")
H = R / 'src/index.html'; H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.22'", H.read_text()))
print('v1_22_lb_toss_fast: ok')
