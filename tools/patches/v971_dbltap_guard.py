"""v971 (Neil 13 Dec: v968 didn't stop it): iPhone Safari ignores touch-action on absolutely positioned elements for the
double-tap zoom (WebKit bug 218015, open since 2020), and the whole game (#app, the canvas, the HUD) is absolutely
positioned, so no CSS reaches it. DBLTAP_GUARD: a second tap that ends within 320 ms and 40 px of the first has its
touchend default cancelled (that is what starts the zoom). The game reads pointer events, which have already fired; a
button, link or [data-go] tapped that way still gets its click (sent here). Text fields are left alone, and an already
zoomed page can still double-tap back out. null = as v970."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
H = R / 'src/index.html'
s = H.read_text()
a = "document.addEventListener('touchmove', function (e) { if ((e.touches && e.touches.length > 1) || (e.scale && e.scale !== 1)) stop(e); }, { passive: false }); } catch (e) {} })();"
b = ("document.addEventListener('touchmove', function (e) { if ((e.touches && e.touches.length > 1) || (e.scale && e.scale !== 1)) stop(e); }, { passive: false });"
     " var DBLTAP_GUARD = { ms: 320, px: 40 }; /* v971 (Neil 13 Dec): WebKit bug 218015, touch-action is ignored on absolutely positioned elements for double-tap zoom: the second tap's touchend default is cancelled (its click sent here for buttons, links and [data-go]). null = as v970 */"
     " if (DBLTAP_GUARD) { var lt = 0, lx = 0, ly = 0; document.addEventListener('touchend', function (e) { if (e.touches && e.touches.length) return; var t = e.changedTouches && e.changedTouches[0]; if (!t) return; var now = performance.now(), el = e.target, near = now - lt < DBLTAP_GUARD.ms && Math.abs(t.clientX - lx) < DBLTAP_GUARD.px && Math.abs(t.clientY - ly) < DBLTAP_GUARD.px; lt = near ? 0 : now; lx = t.clientX; ly = t.clientY;"
     " if (!near || !e.cancelable || zoomed() || (el && el.closest && el.closest('input,textarea,select,[contenteditable]'))) return; e.preventDefault(); var b = el && el.closest && el.closest('button,a,[role=button],[data-go],label,summary'); if (b && !b.disabled) try { b.click(); } catch (er) {} }, { passive: false, capture: true }); }"
     " } catch (e) {} })();")
if b not in s:
    assert s.count(a) == 1; s = s.replace(a, b)
s = re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v971'", s); H.write_text(s)
