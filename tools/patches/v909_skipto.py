# v909 (Neil 12 Dec 15:09-15:11):
#  - SREF_FLY ("After my second shot in the tutorial I see like a dashed line I think where I was aimed. What is that?"): the aim view's dashed straight
#    line (ball to target, shown when the shot curves) stayed on screen through the whole flight when a shot was swung from the aim view - in any
#    round, not just the tutorial. It's now hidden when the ball leaves, with the tracer and rings. false = as v908.
#  - TUT_SKIP_NAME ("Instead of you'll go straight to the first tee, let's say you'll go straight to [short course name aka Palisade CC]. Also less
#    margin above you'll go straight and more below it"): "You'll go straight to Palisade CC." (the course they picked, by its picker name:
#    Toronto Hunt, Peach National, Palisade CC, Coniferous Club ...); that line 4 px closer to the title and 6 px further from the buttons.
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'

def sub(path, pairs):
    s = path.read_text()
    for old, new, n in pairs:
        assert s.count(old) == n, (path.name, old[:90], s.count(old))
        s = s.replace(old, new)
    path.write_text(s)

sub(R / 'js/gm-flags.js', [
("const TUT_SKIP_HOME = true;", "const SREF_FLY = true; /* v909 (Neil 12 Dec 15:09, the dashed line left on screen after a shot): the aim view's dashed straight line hides when the ball leaves. false = as v908 */\nconst TUT_SKIP_NAME = true; /* v909 (Neil 12 Dec 15:11): the Skip card says \"You'll go straight to <course>\" (its picker name, e.g. Palisade CC), sat closer to the title. false = \"the first tee\", as v908 */\nconst TUT_SKIP_HOME = true;", 1),
])
sub(R / 'js/gm-swing.js', [
("tracer.visible = tracerInk.visible = trShadow.visible = false; rings.visible = false;", "tracer.visible = tracerInk.visible = trShadow.visible = false; rings.visible = false; if (SREF_FLY) straightRef.visible = false; /* SREF_FLY (v909) */", 2),
])
sub(R / 'js/tut.js', [
("#tutO .rdy~.lrn+.btnT{margin-top:18px}' : ''}", "#tutO .rdy~.lrn+.btnT{margin-top:18px}' : ''}${TUT_SKIP_NAME ? ' #tutO .cardW p.skTo{margin:-4px 0 6px}' : ''}", 1),
("  function askSkip() {", "  const skipTo = () => { try { const c = COURSE_DEF[store.get('course', 'hunt')] ? store.get('course', 'hunt') : 'hunt'; return (typeof CSEL_NAME !== 'undefined' && CSEL_NAME[c]) || (COURSES.find(x => x.id === c) || COURSE_DEF[c] || {}).name || 'the course'; } catch (e) { return 'the course'; } }; /* TUT_SKIP_NAME (v909): where Skip goes, by its picker name (as tutExit picks it) */\\n  function askSkip() {", 1),
("<p>${TUT_TO_COURSE ? \\\"You'll go straight to the first tee.\\\"", "<p${TUT_SKIP_NAME ? ' class=\\\"skTo\\\"' : ''}>${TUT_SKIP_NAME ? \\\"You'll go straight to \\\" + skipTo() + '.' : TUT_TO_COURSE ? \\\"You'll go straight to the first tee.\\\"", 1),
])
f = R / 'index.html'; s = f.read_text(); assert "BUILD = 'v908'" in s; f.write_text(s.replace("BUILD = 'v908'", "BUILD = 'v909'"))
print('v909')
