"""v1.26 (Neil 16 Dec: "Add a new player McCarthy"): McCarthy joins the crew (MCC_LIVE). His art (drawn from Neil's photos by
tools/avatar/mccarthy.py: full ginger beard, blonder at the chin, ginger brows, short swept brown hair, blue-grey eyes, light heather
hoodie; on the course his cream A-frame cap with a navy brim and a navy crest over "1912") goes in avatars/mccarthy/ and is embedded
by tools/crew_integrate.py; his stats line in CHARS, his lines in VOICE / ROUND_LINES, and the records' seed crew (REC_CREW).
Every golfer list (home picker, intro board, MP tiles, scorecards, tour field) is built from CHARS, so MCC_LIVE = false keeps him off
the roster exactly as v1.25 (a saved pick of McCarthy falls back to Neil).
Re-runnable: each edit is skipped when its new text is already there.
usage: python3 tools/patches/v1_26_mccarthy.py && python3 tools/crew_integrate.py && python3 tools/build.py"""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]

def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:80], s.count(a))
    f.write_text(s.replace(a, b, 1))

# ---- the crew art embed: McCarthy's hat art in-game, his no-hat art on the home screen
CI = 'tools/crew_integrate.py'
edit(CI, "(Hunter, Sean, Sherbo, Darren, Henry, Nyz, Marsh, Piggy, Mae, JT)", "(Hunter, Sean, Sherbo, Darren, Henry, Nyz, Marsh, Piggy, Mae, JT, McCarthy)")
edit(CI, "'jt': 'jt/avatar-hat.svg'}   # what they wear (Mae: her mouse-ear headband; JT: his navy cap) on the course",
         "'jt': 'jt/avatar-hat.svg', 'mccarthy': 'mccarthy/avatar-hat.svg'}   # what they wear (Mae: her mouse-ear headband; JT: his navy cap; McCarthy: his cream 1912 cap) on the course")
edit(CI, "'jt': 'jt/avatar.svg'}       # home screen: no hats", "'jt': 'jt/avatar.svg', 'mccarthy': 'mccarthy/avatar.svg'}       # home screen: no hats")
edit(CI, "for who in ['hunter','sean','sherbo','darren','henry','nyz','marsh','piggy','mae','jt']:",
         "for who in ['hunter','sean','sherbo','darren','henry','nyz','marsh','piggy','mae','jt','mccarthy']:")

# ---- CHARS (gm-scenery): his stats line
SC = 'src/js/gm-scenery.js'
edit(SC, "const JT_LIVE = true;\n",
     "const JT_LIVE = true;\n"
     "/* MCC_LIVE (Neil 16 Dec, \"Add a new player McCarthy\"): McCarthy joins the crew: his stats line in CHARS, his lines in VOICE / ROUND_LINES and his art (crew_integrate.py). Every golfer list is built from CHARS, so false keeps him off the roster exactly as v1.25 (a saved pick of McCarthy falls back to Neil). */\n"
     "const MCC_LIVE = true;\n")
edit(SC, "  ...(JT_LIVE ? { jt: { name: 'JT', lefty: false, pow: 2, acc: 1, sg: 1, putt: 0, shape: 'fade' } } : {}) });",
         "  ...(JT_LIVE ? { jt: { name: 'JT', lefty: false, pow: 2, acc: 1, sg: 1, putt: 0, shape: 'fade' } } : {}),\n"
         "  ...(MCC_LIVE ? { mccarthy: { name: 'McCarthy', lefty: false, pow: 1, acc: 0, sg: 1, putt: 2, shape: 'fade' } } : {}) }); /* McCarthy (Neil 16 Dec): right hand, fades it; power good, accuracy average, short game good, putting great */")

# ---- VOICE / ROUND_LINES (gm-caddie): friendly, upbeat, trusts his putter
CA = 'src/js/gm-caddie.js'
edit(CA, "    home: ['Pick me. I\\'ll hit it a mile.', 'Big fade. Every time.', 'Let\\'s have some fun out there.'], picked: ['Let\\'s go!', 'Good call.'],\n  },\n};",
     "    home: ['Pick me. I\\'ll hit it a mile.', 'Big fade. Every time.', 'Let\\'s have some fun out there.'], picked: ['Let\\'s go!', 'Good call.'],\n  },\n"
     "  mccarthy: { /* McCARTHY (v1.26): warm, upbeat, grinning; a steady fade and a putter he trusts on anything */\n"
     "    greet: ['Hey! Great day for it.'], clubRight: ['{club}. Perfect.', '{club}. That\\'s the one.'], clubBold: ['{club}? I can get there.', '{club}. Bit of a rip.'], clubShort: ['{club}… gonna need a good one.', 'All of the {club}.'],\n"
     "    lefty: ['Lefty? Why not.'], righty: ['That\\'s more like it.'],\n"
     "    water: ['Ah, wet one. Moving on.', 'Splash. Shake it off.', 'Water. Okay, okay.'], trees: ['Timber! We\\'ll get out.', 'In the trees. No panic.'], sand: ['Beach day. Fine.', 'Sand. I can work with it.'],\n"
     "    stiff: ['Ooh, that\\'s close!', 'Kick-in range. Lovely.'], green: ['On the dance floor.', 'Green. Putter time.'], pured: ['Oh, that\\'s pure.', 'Little fade, right on line.', 'Felt like nothing. Great sign.'], fairway: ['Fairway. Easy.', 'Right where I wanted it.'],\n"
     "    rough: ['Bit of rough. No bother.', 'Faded a touch much. All good.', 'Long grass. Still a shot.'], holed: ['In! Ha, love it!', 'Get in the hole!', 'Never in doubt.'], lip: ['Lipped out! Come on!', 'So close. Next one.'], hop: ['Bit brave.', 'Too much pace.'],\n"
     "    gimme: ['That\\'s good.', 'Picking that up.'], mulligan: ['One more go.', 'Mulligan. Friendly game.'], restart: ['From the top!'],\n"
     "    preSand: ['Splash it, {D} to go.', 'Open face, nice and easy.'], preDeep: ['Buried. {club}, just get it out.', 'Thick stuff. Back in play.'], preRough: ['Rough. {club}, {D} yards.', 'Swing through it, {name}.'],\n"
     "    preGreen: ['Putter. My favourite club.', 'Read it, roll it.'], pre: ['{D} yards. {club}. Little fade.', 'Start it left, let it come back.', '{club}. Smooth, {name}.', 'Nice and easy.'],\n"
     "    home: ['Pick me. I\\'ll roll a few in.', 'Best putter here. Just saying.', 'Let\\'s go have some fun.'], picked: ['Let\\'s go!', 'Great pick.'],\n"
     "  },\n};")
edit(CA, "  jt:     { roundGood: ['Under par! What a day.', 'The fade was on all day.'], roundOk: ['Good round. Hit it great.', 'Solid day out. I\\'ll take it.'], roundBad: ['Tough one. Still a great day out.', 'Next time. Love this game.'] } }; /* JT: easygoing whatever the score */",
     "  jt:     { roundGood: ['Under par! What a day.', 'The fade was on all day.'], roundOk: ['Good round. Hit it great.', 'Solid day out. I\\'ll take it.'], roundBad: ['Tough one. Still a great day out.', 'Next time. Love this game.'] }, /* JT: easygoing whatever the score */\n"
     "  mccarthy: { roundGood: ['Under par! Putter was hot.', 'Now that\\'s a round.'], roundOk: ['Not bad! Rolled a few in.', 'Solid. I\\'ll take that.'], roundBad: ['Rough one. Good laughs though.', 'Same time tomorrow?'] } }; /* McCARTHY (v1.26): happy whatever the score */")

# ---- the tour's "Who's playing?" tiles: a name longer than six letters (McCarthy) gets a smaller size instead of an ellipsis (a class, no :has)
SE = 'src/js/season.js'
edit(SE, "<img src=\"${face(w)}\" alt=\"\"><span>${esc(cname(w))}</span></button>`",
         "<img src=\"${face(w)}\" alt=\"\"><span${cname(w).length > 6 ? ' class=\"sea-gl\"' : ''}>${esc(cname(w))}</span></button>`")
edit(SE, "#season .sea-g span{font-size:min(16px,4vw);line-height:1;padding-top:4px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n",
         "#season .sea-g span{font-size:min(16px,4vw);line-height:1;padding-top:4px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n"
         "#season .sea-g span.sea-gl{font-size:min(12.5px,2.9vw);letter-spacing:-.02em;padding-top:5.5px;padding-bottom:1.5px} /* v1.26: a long name (McCarthy) fits its tile */\n")

# ---- the records' seed crew (server.js)
edit('server.js', "['mae', 'Mae'], ['jt', 'JT']];", "['mae', 'Mae'], ['jt', 'JT'], ['mccarthy', 'McCarthy']];")

# ---- build label
H = R / 'src/index.html'; s = H.read_text(); H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.26'", s))
print('v1.26 McCarthy patched')
