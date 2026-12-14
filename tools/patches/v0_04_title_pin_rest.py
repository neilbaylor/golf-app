"""perf (13 Dec): TITLE_PIN_REST. The splash title's pin (TITLE_PIN, an inline script) runs its own requestAnimationFrame loop for the life of
the page. Once Play is pressed #boot gets 'done' and the loop has nothing to do (it skips the title's box read), but it still ran every
frame of every round: its own animation-frame callback, two class checks and a new frame request (traced in a round at 4x CPU: 523 calls,
0.33 ms each, 2.2% of the main thread's script time over the hole). The loop now stops while #boot has 'done' and starts again when 'done'
comes off (a class observer on #boot); its first run back does what the paused runs would have (a window that changed width meanwhile resets
the pin, as before). The title is hidden all that time: the same pixels. TITLE_PIN_REST = false: as v0.03."""
import pathlib, re, sys
R = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2]
H = R / 'src/index.html'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(H, "if (b.classList.contains('fontOk') && !b.classList.contains('done') && !cov()) { var y = t.getBoundingClientRect().top - off; if (y0 === null) y0 = y; var d = Math.round((y0 - y) * 2) / 2; if (d !== off) { off = d; t.style.translate = d ? '0 ' + d + 'px' : ''; } } } catch (e) {} requestAnimationFrame(tick); };\n"
 "    requestAnimationFrame(tick); if (window.ResizeObserver) {",
 "if (b.classList.contains('fontOk') && !b.classList.contains('done') && !cov()) { var y = t.getBoundingClientRect().top - off; if (y0 === null) y0 = y; var d = Math.round((y0 - y) * 2) / 2; if (d !== off) { off = d; t.style.translate = d ? '0 ' + d + 'px' : ''; } } } catch (e) {} if (TITLE_PIN_REST && b.classList.contains('done')) { rest = true; return; } /* TITLE_PIN_REST: in a round, no frame loop */ requestAnimationFrame(tick); };\n"
 "    var TITLE_PIN_REST = true, rest = false; /* TITLE_PIN_REST (perf, 13 Dec): the loop stops while #boot has 'done' (a round: it had nothing to do there but still ran every frame) and starts again when 'done' comes off. false = as v0.03 */ if (TITLE_PIN_REST && window.MutationObserver) new MutationObserver(function () { if (rest && !b.classList.contains('done')) { rest = false; requestAnimationFrame(tick); } }).observe(b, { attributes: true, attributeFilter: ['class'] }); else TITLE_PIN_REST = false;\n"
 "    requestAnimationFrame(tick); if (window.ResizeObserver) {")
h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.04'", h))
