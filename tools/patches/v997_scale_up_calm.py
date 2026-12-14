"""v997 (Neil 13 Dec, from the gameplay agent's list): render-scale step-ups no longer happen on the result card (its glide
was taking the resize hitch, and Neil's tablet log shows most of the step-up / back-down churn there); they wait for the
address, aim or putt view. Step-downs are unchanged. SCALE_UP_NOCARD = false: as v996."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
LP = R / 'src/js/gm-loop.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(LP, "if (G.view !== 'flight') return true; const r = SC.resEl || (SC.resEl = $('#result')); return !!r && !r.hidden; } catch (e) { return false; } }",
 "if (G.view !== 'flight') return true; if (SCALE_UP_NOCARD) return false; const r = SC.resEl || (SC.resEl = $('#result')); return !!r && !r.hidden; } catch (e) { return false; } } const SCALE_UP_NOCARD = true; /* v997 (Neil 13 Dec): the result card isn't a calm moment for a step up (the resize hitched its glide); address, aim and putt still are. false = as v996 */")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v997'", h))
