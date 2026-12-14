"""perf (13 Dec): G_SHAPE. The game state G started with 31 properties and the code adds ~60 more as play goes on (G.preview, G.parPend,
G.camEndT, the caddie's G.cfUp / G.cfLong ...), each the first time its moment comes; the caddie's look-ahead (ofPut) also deletes the ones it
added. Every add or delete gives G a new hidden class, and V8's optimised code that reads G (updateCull, the tracer, the swing maths, the
caddie, setDist ...: they rely on G's shape staying put) is thrown away all at once ('dependent prototype chain changed' in a --log-deopt run:
5 such batches in 2 holes, at the strike and as the cards show), then runs slower until it is compiled again; updateCull's long loop meanwhile
goes in and out of on-stack-replacement code (40 'exit from OSR'd inner loop' deopts in 2 holes). G is now made with every property it ever
gets, the late ones set to undefined (reading one gives undefined, as before when it was missing), so its shape never changes. The only code
that could tell 'missing' from 'undefined' is the look-ahead's own snapshot (k in G), which now puts back undefined instead of deleting: the
same values read afterwards. G_SHAPE = false: as v0.03."""
import pathlib, re, sys
R = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/gm-scenery.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
# every property the code adds to G after it is made (all the G.x = ... in the game's source, plus the look-ahead's OF_KEYS and the planner's PL_SN)
LATE = ['_dotDrawn', 'pfT', 'cfTry', 'treeGrace', 'h2wB', 'teePlan', 'h2w', 'caddieShort', 'caddieLong', 'caddieTree', 'caddieFl', 'sgRob', 'fullRun',
        'upReach', 'pfMiss', 'cfLoss', 'fitT', 'drun', 'modeManual', 'autoPunch', 'ofT', 'shortWarn', 'flopTry', 'ta', 'taOK', 'ttT', 'chT', '_wa', '_vigO',
        'bowPerC', 'ffR', 'ffFlyR', '_rdG', '_ffShown', 'ff', 'lastSwing', 'lieRoll', 'ffTipTO', '_rdF', 'gimmeAdd', 'log', 'parPend', 'resTO', 'preview',
        '_pv', 'camEndT', 'cfUp', 'cfLong', 'upReachT', 'pHold', 'drop', 'camHold', 'wHold', 'fatS', 'layClr', 'skipT', 'tmT']
EARLY = ['mode', 'puttMax', 'view', 'aimT', 'aimGoal', 'ball', 'dir', 'D', 'club', 'curve', 'spinX', 'height', 'dotX', 'dotY', 'who', 'lefty', 'wind',
         'stroke', 'lie', 'Feff', 'prev', 'shot', 'knob', 'aimUsed', 'mood', 'moodT', 'camTween', 'shake', 'firstSwing', 'aimed', 'coachAim']
DBL = ['aimT', 'D', 'curve', 'spinX', 'height', 'dotX', 'dotY', 'Feff', 'moodT', 'shake', 'puttMax'] # numbers that take fractions in play: their fields made fractional (V8 "double") at the start, as they'd become with the first fraction
shaped = ', '.join(f'{k}: o.{k}' for k in EARLY) + ', ' + ', '.join(f'{k}: undefined' for k in LATE)
edit(P, "/* ================= GAME STATE ================= */\n__SP.G = () => ({ mode: 'full', puttMax: 10,",
 "/* ================= GAME STATE ================= */\n"
 "const G_SHAPE = true; /* G_SHAPE (perf, 13 Dec): G is made with every property the game ever gives it (the late ones undefined), so its hidden class never changes and the optimised code reading it isn't thrown away mid-round (see gShape). Same values read. false = as v0.03 */\n"
 f"const G_DBL = {DBL!r}; /* G_SHAPE */\n"
 "function gShape(o) { if (!G_SHAPE) return o; /* G_SHAPE: one literal (one shape, all fields in the object); the values made below, the rest undefined (= missing, as read) */\n"
 f"  const s = {{ {shaped} }};\n"
 "  for (const k of G_DBL) { const v = s[k]; if (typeof v !== 'number') continue; s[k] = .5; s[k] = v; } /* the number fields that take fractions are made fraction fields now (the same value put back): the first fraction in play changed G's hidden class too, and threw the same code away (G.Feff, G.aimT ...) */\n"
 "  for (const k in o) if (!(k in s)) s[k] = o[k]; return s; } /* (a property added to the literal below later and not listed here still comes across) */\n"
 "__SP.G = () => gShape({ mode: 'full', puttMax: 10,")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.04'", h))
