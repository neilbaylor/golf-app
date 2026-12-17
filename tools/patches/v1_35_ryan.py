r"""v1.35 (Neil 17 Dec: "He can replace Piggy in the game. Give him Piggy's hat"): Ryan takes Piggy's place in the crew.
The golfer keeps the internal id 'piggy' (the same slot in CHARS, so the same place in the picker, tour field and MP tiles): saved picks
(G.who), tour saves (tp_season: S.who and the field are ids), MP rooms (who) and the course records (records.json saves the golfer as
g: 'piggy') all keep working and now show Ryan. Only what players see changes:
- his art (drawn by tools/avatar/ryan.py v2: a low, broad, round shaved head with a soft shine and a faint stubble band at the sides,
  a short trimmed mid ginger-brown beard, strawberry blond at the chin and moustache, light brown brows, blue-grey eyes, the crew's
  grin ($RYAN_SMILE=B: a closed smile); a navy quarter-zip with a burgundy collar inside; on the course Piggy's own black cap with its tilted iced strawberry drink,
  v877) in avatars/ryan/, embedded under the id 'piggy' by tools/crew_integrate.py (Piggy's old art: git history only);
- his stats line (Neil 17 Dec): right hand, hits it straight; Power Good, Accuracy Great, Short Game Average, Putting Good;
- his caddie and round lines (VOICE / ROUND_LINES): friendly, steady, a straight hitter (same keys and counts as Piggy's);
- the records' seed crew (server.js REC_CREW): ['piggy', 'Ryan'];
- a seeded record row already saved as "Piggy" playing as Piggy (n 'Piggy', g 'piggy', v874's seed) reads "Ryan" on the boards
  (RYAN_REC_N, display only: records.json is not changed).
Re-runnable: each edit is skipped when its new text is already there.
usage: python3 tools/patches/v1_35_ryan.py && python3 tools/avatar/ryan.py && python3 tools/crew_integrate.py && python3 tools/build.py"""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]

def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:80], s.count(a))
    f.write_text(s.replace(a, b, 1))

# ---- the crew art embed: Ryan's art (avatars/ryan/) under the id 'piggy'
CI = 'tools/crew_integrate.py'
edit(CI, "(Hunter, Sean, Sherbo, Darren, Henry, Nyz, Marsh, Piggy, Mae, JT, McCarthy) from avatars/<who>/.",
         "(Hunter, Sean, Sherbo, Darren, Henry, Nyz, Marsh, Ryan, Mae, JT, McCarthy) from avatars/<who>/\n"
         "(v1.35: Ryan replaced Piggy and keeps the id 'piggy': his art is avatars/ryan/, embedded as 'piggy').")
edit(CI, "'piggy': 'piggy/avatar-hat.svg'", "'piggy': 'ryan/avatar-hat.svg'")
edit(CI, "'piggy': 'piggy/avatar.svg'", "'piggy': 'ryan/avatar.svg'")
edit(CI, "M,B=tables(open(C+who+'/av-presets.js').read())", "M,B=tables(open(C+GAME[who].split('/')[0]+'/av-presets.js').read())")
edit(CI, "on the course\n", "on the course (Ryan, id piggy: Piggy's black cap with the iced strawberry drink)\n")

# ---- CHARS (gm-scenery): his stats line, in Piggy's slot
SC = 'src/js/gm-scenery.js'
edit(SC, "  piggy:  { name: 'Piggy',  lefty: false, pow: 1, acc: 0, sg: 2, putt: 1, shape: 'draw' }, /* PIGGY (Neil 16 Nov): his stats line. Cocky grinder: draws it, great short game, good putter */",
         "  piggy:  { name: 'Ryan',   lefty: false, pow: 1, acc: 2, sg: 0, putt: 1, shape: 'straight' }, /* RYAN (v1.35, Neil 17 Dec): he replaces Piggy and keeps the id 'piggy' (saved picks, tour saves, MP and the course records stay his). Right hand, hits it straight; power good, accuracy great, short game average, putting good */")

# ---- VOICE / ROUND_LINES (gm-caddie): friendly and steady, a straight hitter who trusts his aim
CA = 'src/js/gm-caddie.js'
edit(CA, r"""  piggy: { /* PIGGY: cocky, swagger, playful, never mean; draws it, and a wizard round the greens */
    greet: ['Relax. I\'ve got this.'], clubRight: ['{club}. Obviously.', '{club}. Too easy.'], clubBold: ['{club}? Watch and learn.', 'Easy {club}. I\'m that good.'], clubShort: ['{club}… I\'ll find a way.', 'Short? I\'ll get it up and down anyway.'],
    lefty: ['Lefty? I\'d still beat you.'], righty: ['Back to winning.'],
    water: ['Meant to do that. Obviously.', 'Fish needed a ball.', 'Ball\'s fine. I\'m fine.'], trees: ['Tree got lucky.', 'Wanted a look from the woods.'], sand: ['Sand. My office.', 'Bunker? Best spot on the course.'],
    stiff: ['Stiff. You\'re welcome.', 'Tap-in. Told you.'], green: ['On. Now watch this.', 'Green. Start writing the birdie.'], pured: ['Pured. Like I said.', 'That\'s the one I promised.', 'Little draw. Just like I drew it up.'], fairway: ['Fairway. Easy.', 'Drew it right in there.'],
    rough: ['Rough? I\'ll still get it up and down.', 'Bit wild. Still beating you.', 'Grass is long. So is my highlight reel.'], holed: ['Told you!', 'Cash it in.', 'Never in doubt. Ever.'], lip: ['Lipped. The hole flinched.', 'That\'s robbery.'], hop: ['Too much juice. My bad.', 'Hot. I\'ll save it.'],
    gimme: ['That\'s good.', 'I\'m picking it up.'], mulligan: ['Practice swing. Didn\'t count.', 'One more. Just for style.'], restart: ['From the top. Fine.'],
    style: ['Looking good. Like me.', 'Fancy. I approve.', 'Nice. Suits me.'],
    preSand: ['Sand. {D} out. I\'ll hole it.', 'Splash it close. Easy.'], preDeep: ['Buried. {club}, and watch the magic.', 'Deep stuff. Still getting up and down.'], preRough: ['Bit of a lie. {club}, {D} yards.', 'Rough. I\'ve escaped worse.'],
    preGreen: ['Putter. My favourite toy.'], pre: ['{D} yards. {club}. Little draw.', 'Turn it over, {name}.', '{club}. Watch this.', 'Right to left. Easy.'],
    home: ['Pick me. I\'m the best one here.', 'Short game? Mine\'s the best.', 'I\'ll draw it and get it up and down.', 'Go on. Pick the winner.'], picked: ['Obviously.', 'Smart pick.'],""",
r"""  piggy: { /* RYAN (v1.35, id 'piggy'): friendly and steady, smiling; hits it straight and trusts his aim; the sand is not his favourite */
    greet: ['Morning! Let\'s play.'], clubRight: ['{club}. Right on.', '{club}. That\'s the one.'], clubBold: ['{club}? Need to catch it.', '{club}. Bit ambitious. Let\'s go.'], clubShort: ['{club}… that won\'t get there.', 'Gonna be short with the {club}.'],
    lefty: ['Lefty? Let\'s see.'], righty: ['That\'s better.'],
    water: ['Found the water. Next.', 'Wet one. Reload.', 'Splash. Fair enough.'], trees: ['Trees. Punch it out.', 'Bit of timber. No panic.'], sand: ['Sand. Not my favourite.', 'Beach. Just get it out.'],
    stiff: ['Stiff! Lovely.', 'That\'s tap-in range.'], green: ['On the green. Good.', 'Green. Putter time.'], pured: ['Dead straight. Love it.', 'Right at it.', 'Flush. Never left the line.'], fairway: ['Middle of the fairway.', 'Straight down the pipe.'],
    rough: ['Bit of rough. Still fine.', 'Just missed it. No bother.', 'Long grass. Play it smart.'], holed: ['In! Get in!', 'Drained it.', 'That\'s going in. Yes!'], lip: ['Lipped out. Ugh.', 'So close.'], hop: ['Bit firm.', 'Too much on it.'],
    gimme: ['That\'s good.', 'Picking it up.'], mulligan: ['One more try.', 'Mulligan. Let\'s fix that.'], restart: ['From the top!'],
    style: ['Looking sharp.', 'Nice. I like it.', 'Good look.'],
    preSand: ['Sand. {D} out, just get it on.', 'Open the face. Nice and easy.'], preDeep: ['Buried. {club}, back in play.', 'Thick stuff. Just get it out.'], preRough: ['Rough. {club}, {D} yards.', 'Swing through it, {name}.'],
    preGreen: ['Putter. Read it, roll it.'], pre: ['{D} yards. {club}. Straight at it.', 'Pick a target, {name}.', '{club}. Smooth.', 'Straight down the middle.'],
    home: ['Pick me. I hit it straight.', 'Fairways and greens. That\'s me.', 'Let\'s go have a good round.', 'No hooks, no slices. Pick me.'], picked: ['Let\'s do it!', 'Good choice.'],""")
edit(CA, r"""  piggy:  { roundGood: ['Told you. Under par.', 'Sign it. Frame it. Me.'], roundOk: ['Short game carried me. Again.', 'Not my best. Still beat somebody.'], roundBad: ['The course owes me one.', 'Bad day. Still the best short game here.'] },""",
         r"""  piggy:  { roundGood: ['Under par! Fairways and greens.', 'What a round. Straight all day.'], roundOk: ['Solid round. I\'ll take it.', 'Not bad. Hit it straight.'], roundBad: ['Tough one. Good fun though.', 'We go again tomorrow.'] }, /* RYAN (v1.35, id 'piggy'): happy whatever the score */""")

# ---- the course records: a seeded row saved as Piggy playing as Piggy reads Ryan (display only; records.json is untouched)
HM = 'src/js/gm-home.js'
edit(HM, "  const gname = g => (CHARS[g] || CHARS.neil).name;\n",
         "  const gname = g => (CHARS[g] || CHARS.neil).name;\n"
         "  const RYAN_REC_N = true; /* v1.35: Ryan replaced Piggy (id 'piggy'): a record saved by v874's seed as \"Piggy\" with Piggy (n 'Piggy', g 'piggy') shows his name now. Display only: records.json keeps its rows */\n"
         "  const recN = e => RYAN_REC_N && e && e.n === 'Piggy' && e.g === 'piggy' ? gname('piggy') : e.n;\n")
edit(HM, "<span class=\"nt\">${esc(e.n || 'You')}</span>", "<span class=\"nt\">${esc(recN(e) || 'You')}</span>")
edit(HM, "<span class=\"who\">${esc(e.n)} · ${day(e.d)}</span>", "<span class=\"who\">${esc(recN(e))} · ${day(e.d)}</span>")
edit(HM, "`Course Record ${e.s} by ${e.n}. View all`", "`Course Record ${e.s} by ${recN(e)}. View all`")

# ---- the records' seed crew (server.js)
edit('server.js', "['piggy', 'Piggy']", "['piggy', 'Ryan']")

# ---- build label
H = R / 'src/index.html'; s = H.read_text(); H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.35'", s))
print('v1.35 Ryan patched')
