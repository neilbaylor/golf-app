#!/usr/bin/env python3
"""LINES2 (Neil 23 Dec: 'Sometimes my player will say like 236 down the fairway ... always round'; 'improve the lines ... Especially while putting ... advice on the green about the break'; 'err on the side of saying nothing rather than something dumb'; the read: which way and how much in words, never the aim; the same for every golfer):
 - spoken yards round to 10 (to 5 under 100).
 - putting: the straight putt is rolled on the real green (rollPutt) and the golfer says which way it breaks, a little / a good bit / a lot, and if it's steep up or down; nothing on a short or flat one.
 - before a shot only something worth knowing: trees, a lay-up's reason, a buried lie, water just short of or behind the green, a strong wind along the line, a big climb or drop; otherwise nothing.
 - after a shot: lines that claim something (middle, tap-in, straight) only when it's so; shot-shape claims, 'pond' and the like gone; no celebrating a double bogey. LINES2 false = no read of the green and no pre-shot lines but the caddie's reasons. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b, n=1):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == n, (f, s.count(a), a[:100]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
C, S, H = 'src/js/gm-caddie.js', 'src/js/gm-scenery.js', 'src/js/gm-shot.js'
# --- the choosing
edit(C, "function line(key, ok) {", r"""const LINES2 = true; /* LINES2 (Neil 23 Dec): the golfer speaks only when there's something worth saying: a read of the green while putting (which way, how much, in words; never the aim), what matters before a shot, reactions that are true; spoken yards rounded. false = as v2.47 */
const sayYd = y => LINES2 ? (y >= 100 ? Math.round(y / 10) * 10 : Math.round(y / 5) * 5) : Math.round(y); /* ('Let's always round up or down': 236 is 240) */
const KID = () => G.who === 'henry' || G.who === 'mae';
const SAY2 = { /* [the grown-ups, the kids]; {L}: left or right */
  s: [['Breaks {L}, just a touch.', 'A little break to the {L}.', 'Moves {L} a bit.'], ['It goes {L} a tiny bit!', 'A little bit {L}!']],
  m: [['Good bit of break to the {L}.', 'That\'s moving {L}. Give it room.', 'Plenty of break to the {L}.'], ['It goes {L} a bunch!', 'It\'s going to curve {L}!']],
  b: [['Big break to the {L}.', 'Swings hard to the {L}.', 'Swings a long way {L}.'], ['Whoa, it goes {L} a LOT!', 'Big curve to the {L}!']],
  two: [['Breaks both ways. Finishes to the {L}.', 'Double breaker. {L} at the hole.'], ['It goes both ways! Then {L}!']],
  flat: [['Looks straight.', 'Not much in this one.'], ['It\'s straight! Easy!']],
  up: [['Uphill, give it some.', 'Uphill, so hit it firm.'], ['Uphill! Hit it harder!']], down: [['Quick downhill.', 'Downhill, nice and soft.'], ['Downhill! Soft hands!']],
  deep: [['Buried. Just get it back in play.', 'It\'s sitting down. Won\'t go far from here.'], ['It\'s really stuck in there.']], fescue: [['Deep in the hay. Just get it out.', 'Take your medicine here.'], ['I can hardly see it! Just get it out.']],
  wShort: [['Water short. Make sure you carry it.', 'Don\'t leave it short. That\'s water.'], ['Don\'t hit it in the water!']], wLong: [['Water behind the green. Don\'t go long.', 'Anything long is wet.'], ['There\'s water behind it!']],
  into: [['Into the wind. It\'ll play long.', 'Wind\'s in your face on this one.'], ['The wind is pushing at me!']], down2: [['Wind\'s behind you. It\'ll fly.', 'Helping wind here.'], ['The wind\'s going to help!']],
  climb: [['Big climb to the green. It\'ll play long.'], ['It\'s way up there!']], drop: [['Way downhill. It\'ll play short.'], ['It\'s way down there!']],
  clubBold: [['{club}? That\'s plenty of club.', 'Easy swing with the {club}.'], ['{club}? That\'s a big one!']], clubShort: [['{club}? You\'ll be short of it.', 'You\'ll need all of that {club}, and then some.'], ['{club}? I\'ll swing SO hard.']] };
const say2 = (k, L) => { const a = SAY2[k][KID() ? 1 : 0], t = a[Math.floor(Math.random() * a.length)].replace(/\{L\}/g, L || '').replace(/\{club\}/g, G.mode === 'putt' ? 'Putter' : club().name); return t.replace(/(^|[.!?] )([a-z])/g, (m, p, c) => p + c.toUpperCase()); };
function puttRead() { /* LINES2: what the green does to a putt hit straight at the hole at the right pace: { d ft, off: yds it ends up to the right (-: left) by the hole, a, b: the cross slope of the first and second half, up: the climb per yd } */
  const b = G.ball, du = PIN.u - b.u, dv = PIN.v - b.v, d = Math.hypot(du, dv); if (!(d > .3)) return null; const fu = du / d, fv = dv / d, ru = fv, rv = -fu, a = Math.atan2(fu, fv);
  const v0 = puttPace(b.u, b.v, a, d * 1.03 + .2), P = rollPutt(b.u, b.v, fu * v0, fv * v0).pts; let off = 0, al = 0; for (const p of P) { const x = p.x - b.u, y = -p.z - b.v, s = x * fu + y * fv; if (s < al) continue; al = s; off = x * ru + y * rv; if (s >= d - .02) break; } if (al < d * .98 && al > .3) off *= Math.pow(d / al, 2); /* (it swung away before it got there) */
  let c1 = 0, c2 = 0, n1 = 0, n2 = 0; for (let i = 0; i < 24; i++) { const t = (i + .5) / 24, g = gradUV(b.u + du * t, b.v + dv * t), c = -(g.u * ru + g.v * rv); if (t < .5) { c1 += c; n1++; } else { c2 += c; n2++; } }
  return { d: d * 3, off, a: c1 / n1, b: c2 / n2, up: (groundHeight(PIN.u, PIN.v) - groundHeight(b.u, b.v)) / d }; }
function puttLine() { /* LINES2: the read in words; '' = nothing worth saying */
  const r = puttRead(); if (!r || r.d < 4) return ''; const o = Math.abs(r.off) * 36, L = r.off < 0 ? 'left' : 'right', dh = Math.abs(r.up) * r.d * 12, steep = Math.abs(r.up) >= .025 && dh >= 4 && r.d >= 8; let t = ''; /* o: inches */
  if (Math.sign(r.a) !== Math.sign(r.b) && Math.min(Math.abs(r.a), Math.abs(r.b)) >= .012 && r.d >= 15 && o < 30) t = say2('two', r.b < 0 ? 'left' : 'right'); else if (o >= 30) t = say2('b', L); else if (o >= 10) t = say2('m', L); else if (o >= 3) t = say2('s', L); else if (r.d >= 12 && !steep) return say2('flat');
  if (!steep) return t; return (t ? t + ' ' : '') + say2(r.up > 0 ? 'up' : 'down'); }
const SAID2 = { k: '', m: {} }; /* LINES2: each kind of warning once a hole */
const once2 = k => { const h = CID + ':' + HOLE_N, b = G.ball.u.toFixed(1) + ',' + G.ball.v.toFixed(1); if (SAID2.k !== h || (G.stroke === 1 && G.lie === 'tee' && SAID2.b !== b)) { SAID2.k = h; SAID2.m = {}; SAID2.b = b; } if (SAID2.m[k] && SAID2.m[k] !== b) return ''; SAID2.m[k] = b; return say2(k); }; /* (the same ball again: a set-up run twice) */
function shotLine() { /* LINES2: before a full shot or a pitch: the one thing worth knowing, else '' */
  if (G.lie === 'deep') return say2('deep'); if (G.lie === 'fescue') return say2('fescue'); if (G.mode !== 'full' && G.mode !== 'power') return ''; const b = G.ball, t = targetUV(), pd = Math.hypot(PIN.u - b.u, PIN.v - b.v), at = Math.hypot(t.u - PIN.u, t.v - PIN.v) < 15, W = windRel().along;
  if (at && pd > 70) { const fu = (PIN.u - b.u) / pd, fv = (PIN.v - b.v) / pd, on = s => { const l = lieAt(b.u + fu * s, b.v + fv * s); return l === 'green' || l === 'fringe'; }, wet = (s0, s1) => { for (let s = s0; s <= s1; s += 1.5) if (lieAt(b.u + fu * s, b.v + fv * s) === 'water') return true; return false; }; let f = pd, k = pd; while (f > 5 && on(f - 1)) f--; while (k < pd + 60 && on(k + 1)) k++;
    if (wet(f - 18, f - 1)) return once2('wShort'); if (wet(k + 1, k + 14)) return once2('wLong'); }
  if (G.D >= 100) { if (W <= -12) return once2('into'); if (W >= 12) return once2('down2'); }
  if (at && pd > 70) { const h = groundHeight(PIN.u, PIN.v) - groundHeight(b.u, b.v); if (h >= 9) return once2('climb'); if (h <= -11) return once2('drop'); } return ''; }
const midFwy = at => { const f = Math.atan2(PIN.u - at.u, PIN.v - at.v), ru = Math.cos(f), rv = -Math.sin(f); return [-9, 9].every(k => lieAt(at.u + ru * k, at.v + rv * k) === 'fairway'); }; /* LINES2: 'right down the middle' only with 9 yds of fairway either side */
const fits2 = at => { if (!LINES2 || !at) return undefined; const m = midFwy(at); return s => m || !/middle|main street|broadway|the pipe|wanted it/i.test(s); };
const holedLine = () => LINES2 && G.stroke >= HOLE.par + 2 ? '' : line('holed'); /* (no 'Too easy!' for a double) */
function line(key, ok) {""")
edit(C, "if (CADDIE_LINES && ok) { const f = set.filter(ok); if (f.length) set = f; }", "if (LINES2 && SAY2[key] && (key === 'clubBold' || key === 'clubShort')) return say2(key); if (LINES2 && key === 'clubRight') return ''; /* LINES2 */ if (CADDIE_LINES && ok) { const f = set.filter(ok); if (f.length) set = f; else if (LINES2) return ''; }")
edit(C, ".replace(/\\{D\\}/g, Math.round(G.D))", ".replace(/\\{D\\}/g, sayYd(G.D))")
edit(S, "return line('preLayupG').replace(/\\{Y\\}/g, G.ta.yd);", "return line('preLayupG').replace(/\\{Y\\}/g, LINES2 ? sayYd(G.D) : G.ta.yd);")
edit(S, "s => P.bunker || !/bunker/i.test(s)).replace(/\\{Y\\}/g, P.yd); }", "s => P.bunker || !/bunker/i.test(s)).replace(/\\{Y\\}/g, LINES2 ? sayYd(G.D) : P.yd); }")
edit(S, "  const t = targetUV(), tl = lieAt(t.u, t.v), atGreen = tl === 'green'", "  if (LINES2) return G.mode === 'putt' ? puttLine() : shotLine();\n  const t = targetUV(), tl = lieAt(t.u, t.v), atGreen = tl === 'green'")
edit(S, "  function say(text, opts = {}) {\n", "  function say(text, opts = {}) {\n    if (!text) { if (opts.mood) setMood(opts.mood, opts.moodFor || 2.5); return; } /* LINES2: nothing worth saying: only the face */\n")
edit(H, "const g1 = GREEN_ONE_LINE && G.greenSaid", "const g1 = GREEN_ONE_LINE && !LINES2 /* (the first putt gets its read) */ && G.greenSaid")
edit(H, "AV.say(line('holed'), { mood: 'happy', force: true });", "AV.say(holedLine(), { mood: 'happy', force: true });")
edit(H, "AV.say(line(pinD < 4 ? 'stiff' : 'green'), { mood: 'happy', force: true });", "AV.say(line(pinD < 4 ? 'stiff' : 'green', LINES2 ? s => pinD < 1.2 || !/tap-in|kick-in|basically in|almost in|even i can/i.test(s) : undefined), { mood: 'happy', force: true });")
edit(H, "const ok = kickLine(S); if (ok && k === 'pured'", "const kl = kickLine(S), ft = fits2(L === 'fairway' ? at : null), ok = kl && ft ? s => kl(s) && ft(s) : kl || ft; if (ok && k === 'pured'")
# --- the lines
def voice(a, b): edit(C, a, b)
q = lambda *L: '[' + ', '.join("'" + x.replace("'", "\\'") + "'" for x in L) + ']'
for a, b in [
 (q('Nooo. Not the pond.', 'Splash. Fish are happy.', 'I did not see that.'), q('Nooo. Not the water.', 'Splash. Fish are happy.', 'I did not see that.')),
 (q('GET IN THE HOLE!', 'Stiff! Tap-in!'), q('Look at that!', 'Stuck it.', 'Tap-in!')),
 (q('Bro. The pond?', 'That ball wanted a swim.', "Nope. Didn't happen."), q('Bro. The water?', 'That ball wanted a swim.', "Nope. Didn't happen.")),
 (q('Beach day. Ugh.', 'Sand again? Seriously?'), q('Beach day. Ugh.', 'Sand? Seriously?')),
 (q("Let's gooo! Tap-in!", 'Stuck it!'), q('Stuck it!', "Let's gooo! Tap-in!")),
 (q('Hello, Mr. Pond.', 'Wet one. Ball retriever, please.', 'Fish are eating well today.'), q('Wet one. Ball retriever, please.', 'Fish are eating well today.')),
 (q('Right in the jar! Almost.', 'Stiff! Give me that.'), q('Oh, that\'s close.', 'Tap-in. Give me that.')),
 (q('Well. The fish needed one.', 'Splash. Bad beat.', "Pond's got my number."), q('Well. The fish needed one.', 'Splash. Bad beat.')),
 (q('Stiff! All in.', 'Tap-in. Read it like a book.'), q('Stuck it. All in.', 'Tap-in.')),
 (q('Fairway. Easy.', 'Down the middle, like always.'), q('Fairway. Easy.', 'Right down the middle.')),
 (q('Wet. Noted.', "That one's swimming.", "Didn't see that pond. Did now."), q('Wet. Noted.', "That one's swimming.")),
 (q('Into the pines.', 'Tree. Of course.'), q('Into the trees.', 'Tree. Of course.')),
 (q('Pured. Straight as a string.', "Didn't even feel it.", "That's the one."), q('Pured.', "Didn't even feel it.", "That's the one.")),
 (q('Fairway. Middle.', 'Right down Broadway.'), q('Fairway. Good.', 'Right down Broadway.')),
 (q('Splash! Did you see that?', 'It went swimming!', 'The pond ate it!'), q('Splash! Did you see that?', 'It went swimming!', 'The water ate it!')),
 (q('So close! Basically in!', 'Did you SEE that?'), q('Did you SEE that?', "It's basically in!")),
 (q("That's the one.", 'Drew it right in.', 'Sweet spot.'), q("That's the one.", 'Sweet spot.')),
 (q('A little rough. Fine.', "Bit off. I'll putt it close.", 'Long grass. No stress.'), q('A little rough. Fine.', 'Long grass. No stress.')),
 (q('Tap-in range!', 'Right there!'), q('Right there!', 'Tap-in!')),
 (q("That's the sound.", 'Drew it in. Beautiful.', 'Pure.'), q("That's the sound.", 'Pure.')),
 (q("Bit of rough. I'll get it up and down.", 'Long grass. Chill.', 'Off the short stuff. Fine.'), q('Bit of rough.', 'Long grass. Chill.', 'Off the short stuff. Fine.')),
 (q('Dead straight. Love it.', 'Right at it.', 'Flush. Never left the line.'), q('Flush.', 'Love that.')),
 (q('Middle of the fairway.', 'Straight down the pipe.'), q('Fairway. Good.', 'Middle of the fairway.')),
 (q('In! Get in!', 'Drained it.', "That's going in. Yes!"), q('In! Get in!', 'Drained it.')),
 (q('Stiff! Lovely.', "That's tap-in range."), q("That's close. Lovely.", "That's a tap-in.")),
 (q('That was a good one!', 'Did you see that?', 'Straight like an arrow!'), q('That was a good one!', 'Did you see that?')),
 (q('Straight! Like I said.', 'Right in the middle!'), q('On the short grass!', 'Right in the middle!')),
 (q('So close! Almost in!', 'Right by the hole!'), q('Right by the hole!', "It's almost in!")),
 (q('Faded it right in there.', "That one's going a long way.", 'Pured. Left to right, like always.'), q('Pured.', 'Hit that one good.')),
 (q('Fairway. Nice little fade.', 'Middle. Happy with that.'), q('Fairway. Nice.', 'Middle. Happy with that.')),
 (q("Little rough. We're fine.", 'Bit too much fade. No stress.', 'Long grass. Still got a shot.'), q("Little rough. We're fine.", 'Long grass. Still got a shot.')),
 (q('Right there! Tap-in.', 'Stuck it close.'), q('Stuck it close.', 'Right there! Tap-in.')),
 (q("Oh, that's pure.", 'Little fade, right on line.', 'Felt like nothing. Great sign.'), q("Oh, that's pure.", 'Felt like nothing. Great sign.')),
 (q('Bit of rough. No bother.', 'Faded a touch much. All good.', 'Long grass. Still a shot.'), q('Bit of rough. No bother.', 'Long grass. Still a shot.')),
 (q('Fairway. Easy.', 'Right where I wanted it.'), None),
 (q('Driver brings trouble in. {club} to {Y}.', 'Leave the driver. {club}, find the short grass.', '{club} to {Y}. Nice and easy.', 'Short grass wins. {club} to {Y}.'), q('Driver brings trouble in. {club} to {Y}.', 'Leave the driver. {club} to {Y}.', 'Short grass wins. {club} to {Y}.')),
 (q('Driver brings trouble in. {club}, left side.', 'Lay it back to {Y}, left side by the bunker.', 'Leave the driver. {club} down the left.', '{club} to {Y}. Left side, nice and easy.'), q('Driver brings trouble in. {club}, left side.', 'Lay it back to {Y}, left side by the bunker.', 'Leave the driver. {club} down the left.')),
]:
    if b: voice(a, b)
edit('src/index.html', "#app.hasMode #say{top:calc(128px + env(safe-area-inset-top,0px))}", "#app.hasMode #say{top:calc(128px + env(safe-area-inset-top,0px))}\n#app.putting #say{box-sizing:border-box;max-width:calc(50% - 26px)} /* LINES2: the read of the green stays left of the line, off the hole */")
edit('src/index.html', "html.uiS #app.hasMode #say{", "html.uiS #app.putting #say{box-sizing:border-box;max-width:calc(50% / var(--ui) - 28px)} /* LINES2 */\nhtml.uiS #app.hasMode #say{")
p = os.path.join(R, C); s = open(p, encoding='utf-8').read()
s2 = re.sub(r"(?m)^    preSand: \[.*\], preDeep: \[.*\], preRough: \[.*\],\n", '', s); s2 = re.sub(r"(?m)^    preGreen: \[.*\], pre: \[.*\],\n", '', s2) # (the old pre-shot filler)
s2 = re.sub(r" clubRight: \[.*?\], clubBold: \[.*?\], clubShort: \[.*?\],(?=\n)", '', s2)
if s2 != s: open(p, 'w', encoding='utf-8').write(s2)
p = os.path.join(R, 'src/index.html'); s = open(p, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.48'", s, count=1)
if s2 != s: open(p, 'w', encoding='utf-8').write(s2)
print('LINES2 applied')
