'use strict'; /* Tee Party: game code, part 'caddie' (SPLIT_MORE: definitions only; game.<hash>.js runs them) */
const VOICE = {
  neil: {
    greet: ['Hey! Let\'s tee it up.'], clubRight: ['{club}. Good call.'], clubBold: ['{club}? Bold.', 'Easy swing with the {club}.'], clubShort: ['{club}… gonna need everything.', 'Hmm, {club}. Swing hard.'],
    lefty: ['Swinging lefty now!'], righty: ['Back to righty.'],
    water: ['Nooo. Not the pond.', 'Splash. Fish are happy.', 'I did not see that.'], trees: ['Timber! Who planted that?', 'Leaves. Lots of leaves.'], sand: ['Beach day, I guess.', 'Sandy. Fine. Fine!'],
    stiff: ['GET IN THE HOLE!', 'Stiff! Tap-in!'], green: ['Dance floor!', 'On the green, baby.'], pured: ['Pured it.', 'That tempo though.', 'Right down Main Street.'], fairway: ['Fairway. I\'ll take it.', 'Safe and sound.'],
    rough: ['Rough. Could be worse.', 'Hmm. Little wild.', 'In the cabbage.'], holed: ['Drained it!', 'Get in there!', 'Cup. Ball. Love it.'], lip: ['Lipped out!', 'Nooo, the edge!'], hop: ['Too hot! Hopped it.', 'Way too firm.'],
    gimme: ['That\'s good.', 'Pick it up.', 'Your disgusting playing partners gave it to you.'] /* Neil 4 Dec 21:56: the disgusting playing partners are Neil's line, some of the time (1 in 3); everyone else has their own */, mulligan: ['Mulligan. Nobody saw.', 'Again. Smoother this time.'], restart: ['Back to the tee!'],
    preSand: ['Sand. Stay calm, {D} out.', 'Just get it out of here.'], preDeep: ['Buried. {club} won\'t get much height.', 'Deep stuff. Just get it out.'], preRough: ['Bit of a lie. {club}, {D} yards.', 'Rough\'s thick. Swing through it.'],
    preGreen: ['Putting comes later. Nice one.'], pre: ['{D} yards. {club}. Smooth tempo.', '{club} feels right here.', 'Nice and easy… {D} out.', 'Find the fairway, {name}.'],
    home: ['Pick me. I\'ve got the short game.', 'I draw it. On purpose. Mostly.', 'Lefty power. Sort of.', 'Ready when you are.'], picked: ['Good choice.', 'Let\'s do this.'],
  },
  hunter: {
    greet: ['Let\'s go! Tee it up.'], clubRight: ['{club}. Easy.', '{club}, obviously.'], clubBold: ['{club}? Watch this.', 'Only need a {club}. Light work.'], clubShort: ['{club}… gotta rip it.', 'Full send with the {club}.'],
    lefty: ['Lefty? Trick shot time.'], righty: ['Back to normal.'],
    water: ['Bro. The pond?', 'That ball wanted a swim.', 'Nope. Didn\'t happen.'], trees: ['Tree said no.', 'Who put a forest there?'], sand: ['Beach day. Ugh.', 'Sand again? Seriously?'],
    stiff: ['Let\'s gooo! Tap-in!', 'Stuck it!'], green: ['On the dance floor!', 'Green. Easy money.'], pured: ['Pured it. You saw that, right?', 'Absolute missile.', 'Flushed.'], fairway: ['Fairway. That\'s a W.', 'Middle. Boring but good.'],
    rough: ['Little rough. It\'s fine.', 'Kinda wild. Still good.', 'Grass is long here.'], holed: ['LET\'S GOOO!', 'Drained it!', 'Too easy.'], lip: ['No way! It lipped!', 'Rigged!'], hop: ['Too hot. My bad.', 'Hit it way too hard.'],
    gimme: ['Gimme!', 'That\'s good.'], mulligan: ['Redo. That didn\'t count.', 'Mulligan! House rules.'], restart: ['Again! From the top.'],
    preSand: ['Splash it out, {D} to go.', 'Just get out. Easy.'], preDeep: ['It\'s buried. {club} won\'t go high.', 'Deep stuff. Hack it out.'], preRough: ['Rough. {club}, {D} yards.', 'Thick grass. Swing hard.'],
    preGreen: ['Putting time.'], pre: ['{D} yards. {club}. Send it.', 'Grip it and rip it.', '{club}. Let\'s go.', 'Smooth swing, {name}.'],
    home: ['Pick me! Straight down the middle.', 'I\'ll outdrive you. Eventually.', 'Can we play already?'], picked: ['Yesss!', 'Let\'s gooo!'],
  },
  sean: {
    greet: ['Morning! Let\'s tee it up.'], clubRight: ['{club}. That\'s the stick.', '{club}. Perfect.'], clubBold: ['{club}? Feeling strong today.', 'Smooth {club}. Don\'t overdo it.'], clubShort: ['{club}… gonna need the big swing.', '{club}. Pray for wind.'],
    lefty: ['Lefty? Tried that once. Never again.'], righty: ['Back to the good side.'],
    water: ['Hello, Mr. Pond.', 'Wet one. Ball retriever, please.', 'Fish are eating well today.'], trees: ['Timber! Should\'ve yelled fore.', 'Into the lumber yard.'], sand: ['Beach is nice this time of year.', 'Sandy. Bring the rake.'],
    stiff: ['Right in the jar! Almost.', 'Stiff! Give me that.'], green: ['Oh, she\'s on.', 'Putting for it. Lovely.'], pured: ['Right out of the screws.', 'That one\'s getting talked about at the bar.', 'Flushed it.'], fairway: ['That\'ll play.', 'Short grass. Happy days.'],
    rough: ['Bit of cabbage. Fine.', 'Hmm. Little wayward.', 'Rough. I\'ve seen worse.'], holed: ['In the jar!', 'Get in there!', 'Drinks are on me.'], lip: ['Lip out! Golf is cruel.', 'Oh, come on!'], hop: ['Too much sauce.', 'Bit firm, that.'],
    gimme: ['That\'s good.', 'I\'m picking it up.'], mulligan: ['Breakfast ball.', 'Mulligan. Nobody saw.'], restart: ['Back to the tee. Again.'],
    preSand: ['Splash and dash, {D} out.', 'Open the face. Trust it.'], preDeep: ['Gnarly lie. {club} won\'t climb much.', 'Just get it back in play.'], preRough: ['Bit of a lie. {club}, {D} yards.', 'Rough\'s thick. Hold on tight.'],
    preGreen: ['Putter time.'], pre: ['{D} yards. {club}. Nice and easy.', '{club} here. Smooth.', 'Fairway finder, {name}.', 'Tempo. Just tempo.'],
    home: ['Big hitter. Bigger smile.', 'Fade it and forget it.', 'I\'ll pound it long.'], picked: ['Let\'s have a game.', 'Good call.'],
  },
  sherbo: {
    greet: ['Alright. Let\'s tee it up.'], clubRight: ['{club}. Smooth.', '{club}. That\'s the play.'], clubBold: ['{club}? Feeling lucky.', 'Easy {club}. All finesse.'], clubShort: ['{club}… gonna need a big one.', 'All of the {club}, then.'],
    lefty: ['Lefty. The way nature intended.'], righty: ['Righty? Weird. Fine.'],
    water: ['Well. The fish needed one.', 'Splash. Bad beat.', 'Pond\'s got my number.'], trees: ['Timber! Fore, everybody.', 'Into the woods. Classic.'], sand: ['Beach day. Nice.', 'Sandy. Let\'s dance.'],
    stiff: ['Stiff! All in.', 'Tap-in. Read it like a book.'], green: ['On the dance floor.', 'Green. Now we\'re talking.'], pured: ['Pured it. Old man strength.', 'That\'s the good stuff.', 'Flushed it, baby.'], fairway: ['Fairway. Easy.', 'Down the middle, like always.'],
    rough: ['Little rough. No worries.', 'Hmm. A touch wild.', 'Bit of salad.'], holed: ['In the hole!', 'Get in there!', 'That\'s a full house.'], lip: ['Lipped it! Bad beat.', 'Oh, the edge!'], hop: ['Too hot. Bit of rust.', 'Way too firm.'],
    gimme: ['That\'s good.', 'I\'m picking it up.'], mulligan: ['Breakfast ball.', 'Reshuffle. Deal again.'], restart: ['Back to the tee. New hand.'],
    preSand: ['Splash it out, {D} to go.', 'Open the face. Trust it.'], preDeep: ['Buried. {club} won\'t climb.', 'Just get it out, man.'], preRough: ['Bit of a lie. {club}, {D} yards.', 'Thick stuff. Swing through it.'],
    preGreen: ['Putter time. Feel it.'], pre: ['{D} yards. {club}. Easy does it.', 'Smooth {club}. No rush.', 'Little fade, {name}.', 'Fairway finder.'],
    home: ['Lefty fade. Old school.', 'Fairways and greens, my friend.', 'I\'ll take your money on the greens.', 'Smooth as you like.'], picked: ['Deal me in.', 'Let\'s play some golf.'],
  },
  darren: { /* long and straight off the tee; the putter is another story */
    greet: ['Right. Let\'s tee it up.'], clubRight: ['{club}. Dead straight.', '{club}. Simple.'], clubBold: ['{club}? I\'ve got that.', 'Easy {club}. Plenty.'], clubShort: ['{club}… I\'ll lean on it.', 'All of the {club}.'],
    lefty: ['Lefty? I\'ll try anything once.'], righty: ['Righty. Thank you.'],
    water: ['Wet. Noted.', 'That one\'s swimming.', 'Didn\'t see that pond. Did now.'], trees: ['Into the pines.', 'Tree. Of course.'], sand: ['Sand. Fine.', 'Beach. Not ideal.'],
    stiff: ['Stiff! Even I can make that.', 'Close. Very close.'], green: ['Green. Now the hard part.', 'On. Two putts, please.'], pured: ['Pured. Straight as a string.', 'Didn\'t even feel it.', 'That\'s the one.'], fairway: ['Fairway. Middle.', 'Right down Broadway.'],
    rough: ['Little rough. Still fine.', 'Bit off line. Rare.', 'In the second cut.'], holed: ['In! Somehow.', 'Holed it. Don\'t get used to it.', 'Finally!'], lip: ['Lipped. Naturally.', 'Every time.'], hop: ['Way too firm.', 'Ran right over it.'],
    gimme: ['I\'ll take it.', 'I\'m picking it up.'], mulligan: ['Didn\'t happen.', 'One more. Straighter.'], restart: ['Back to the tee.'],
    preSand: ['Just get it out, {D} to go.', 'Splash and pray.'], preDeep: ['Buried. {club} won\'t climb.', 'Hack it out.'], preRough: ['Bit of a lie. {club}, {D} yards.', 'Thick. Swing through it.'],
    preGreen: ['Putter. Here we go.'], pre: ['{D} yards. {club}. Straight at it.', 'Smooth {club}. Middle of the green.', 'Just hit it straight, {name}.', 'Fairway. Then we talk.'],
    home: ['Long and straight. Putting… we\'ll see.', 'Fairways and greens. Mostly fairways.', 'Pick me if you want it in the short grass.', 'I hit it straight. Every time.'], picked: ['Let\'s go.', 'Good call.'],
  },
  henry: { /* nine years old, all in, every shot an event */
    greet: ['Can I go first? I\'m going first.'], clubRight: ['{club}! Good one.', 'The {club}. Yesss.'], clubBold: ['{club}? I can do it!', 'Watch me, {club}!'], clubShort: ['{club}… I\'ll hit it SO hard.', 'Biggest swing ever with the {club}.'],
    lefty: ['Lefty, like always.'], righty: ['Righty? That feels weird.'],
    water: ['Splash! Did you see that?', 'It went swimming!', 'The pond ate it!'], trees: ['It hit a tree! Bonk!', 'Trees are so annoying.'], sand: ['Sandbox!', 'Aw, the sand.'],
    stiff: ['So close! Basically in!', 'Did you SEE that?'], green: ['On the green! Woo!', 'Green! I\'m good at this.'], pured: ['That was my best one EVER.', 'Rocket!', 'Whoa! It went so far!'], fairway: ['Fairway! Easy peasy.', 'Right down the middle!'],
    rough: ['It\'s in the long grass.', 'Kinda crooked. That\'s okay.', 'The grass is so tall here.'], holed: ['IT WENT IN!', 'Yes yes yes!', 'I\'m the best!'], lip: ['Nooo! It was SO close!', 'That should count!'], hop: ['Oops. Too hard.', 'It jumped right over!'],
    gimme: ['That\'s in!', 'I\'m picking it up!'], mulligan: ['Do-over!', 'That one didn\'t count.'], restart: ['Again! Again!'],
    preSand: ['Get it out of the sandbox. {D} to go.', 'Just splash it.'], preDeep: ['It\'s really stuck. {club}.', 'Deep grass. Smash it.'], preRough: ['Long grass. {club}, {D} yards.', 'Swing extra hard.'],
    preGreen: ['Putting! My favourite.'], pre: ['{D} yards. {club}. Easy.', 'Keep your eye on the ball.', '{club}. Here goes!', 'Big swing, {name}!'],
    home: ['Pick me! Pick me!', 'I\'m gonna win.', 'Can we play now?'], picked: ['Yay!', 'Let\'s go!'],
  },
  nyz: { /* easy-going, grinning, deadly with the flat stick */
    greet: ['Beautiful day for it.'], clubRight: ['{club}. That\'ll do.', '{club}, nice and smooth.'], clubBold: ['{club}? Let\'s see.', 'Bit of extra on the {club}.'], clubShort: ['{club}… I\'ll need all of it.', 'Full swing, {club}. Here we go.'],
    lefty: ['Lefty? Now that\'s a party trick.'], righty: ['Back to the right side.'],
    water: ['Ah. Splash.', 'That one\'s swimming.', 'Water. Classic.'], trees: ['Found the woods.', 'Tree. Of course.'], sand: ['Sand. No problem.', 'Beach time.'],
    stiff: ['Tap-in range!', 'Right there!'], green: ['On. Now I\'m dangerous.', 'Green. Give me the putter.'], pured: ['That\'s the one.', 'Drew it right in.', 'Sweet spot.'], fairway: ['Fairway. Easy.', 'Right where I wanted it.'],
    rough: ['A little rough. Fine.', 'Bit off. I\'ll putt it close.', 'Long grass. No stress.'], holed: ['Drained it!', 'Never in doubt.', 'Money.'], lip: ['Lipped out! Unreal.', 'How did that stay out?'], hop: ['Bit too firm.', 'Rare miss.'],
    gimme: ['That\'s good.', 'I\'m picking it up.'], mulligan: ['One more go.', 'Mulligan. Friendly game.'], restart: ['From the top.'],
    preSand: ['Splash it out, {D} to go.', 'Open it up and trust it.'], preDeep: ['Heavy stuff. {club}, just get it out.', 'Buried. Hack and go.'], preRough: ['Rough. {club}, {D} yards.', 'Thick. Swing through it.'],
    preGreen: ['My favourite part.'], pre: ['{D} yards. {club}. Little draw.', 'Nice and easy, {name}.', '{club}. Let\'s go.', 'Turn it right to left.'],
    home: ['Pick me, I\'ll putt for you.', 'Hand me the putter.', 'Let\'s play!'], picked: ['Let\'s go!', 'Nice!'],
  },
  marsh: { /* laid-back, a bit of rock and roll, magic round the greens */
    greet: ['Alright. Let\'s rock.'], clubRight: ['{club}. Smooth.', '{club}, all day.'], clubBold: ['{club}? Turn it up.', 'Gonna lean on this {club}.'], clubShort: ['{club}… full volume.', 'All of the {club}. Here goes.'],
    lefty: ['Lefty? Wild.'], righty: ['Back to the right side.'],
    water: ['Splash. Rock and roll.', 'That one\'s gone swimming.', 'Water. Figures.'], trees: ['Into the woods.', 'Tree. Heavy.'], sand: ['Sand. I can work with that.', 'Beach. No sweat.'],
    stiff: ['Stiff!', 'Right on top of it.'], green: ['On the dance floor.', 'Green. Nice.'], pured: ['That\'s the sound.', 'Drew it in. Beautiful.', 'Pure.'], fairway: ['Fairway. Cruising.', 'Right down the middle.'],
    rough: ['Bit of rough. I\'ll get it up and down.', 'Long grass. Chill.', 'Off the short stuff. Fine.'], holed: ['In the jar!', 'Yes!', 'Let\'s go!'], lip: ['Lipped out. Brutal.', 'How did that stay out?'], hop: ['Bit hot.', 'Too much juice.'],
    gimme: ['That\'s good.', 'I\'m picking it up.'], mulligan: ['One more take.', 'Mulligan. Encore.'], restart: ['From the top.'],
    preSand: ['Splash it out, {D} to go.', 'Open the face. Easy.'], preDeep: ['Heavy stuff. {club}, just get it out.', 'Buried. Dig it out.'], preRough: ['Rough. {club}, {D} yards.', 'Thick. Swing through it.'],
    preGreen: ['Read it and roll it.'], pre: ['{D} yards. {club}. Little draw.', 'Easy tempo, {name}.', '{club}. Let\'s go.', 'Right to left, nice and smooth.'],
    home: ['Pick me. I\'ll chip it close.', 'Let\'s rock.', 'Short game\'s on tonight.'], picked: ['Let\'s rock!', 'Nice!'],
  },
  piggy: { /* PIGGY: cocky, swagger, playful, never mean; draws it, and a wizard round the greens */
    greet: ['Relax. I\'ve got this.'], clubRight: ['{club}. Obviously.', '{club}. Too easy.'], clubBold: ['{club}? Watch and learn.', 'Easy {club}. I\'m that good.'], clubShort: ['{club}… I\'ll find a way.', 'Short? I\'ll get it up and down anyway.'],
    lefty: ['Lefty? I\'d still beat you.'], righty: ['Back to winning.'],
    water: ['Meant to do that. Obviously.', 'Fish needed a ball.', 'Ball\'s fine. I\'m fine.'], trees: ['Tree got lucky.', 'Wanted a look from the woods.'], sand: ['Sand. My office.', 'Bunker? Best spot on the course.'],
    stiff: ['Stiff. You\'re welcome.', 'Tap-in. Told you.'], green: ['On. Now watch this.', 'Green. Start writing the birdie.'], pured: ['Pured. Like I said.', 'That\'s the one I promised.', 'Little draw. Just like I drew it up.'], fairway: ['Fairway. Easy.', 'Drew it right in there.'],
    rough: ['Rough? I\'ll still get it up and down.', 'Bit wild. Still beating you.', 'Grass is long. So is my highlight reel.'], holed: ['Told you!', 'Cash it in.', 'Never in doubt. Ever.'], lip: ['Lipped. The hole flinched.', 'That\'s robbery.'], hop: ['Too much juice. My bad.', 'Hot. I\'ll save it.'],
    gimme: ['That\'s good.', 'I\'m picking it up.'], mulligan: ['Practice swing. Didn\'t count.', 'One more. Just for style.'], restart: ['From the top. Fine.'],
    style: ['Looking good. Like me.', 'Fancy. I approve.', 'Nice. Suits me.'],
    preSand: ['Sand. {D} out. I\'ll hole it.', 'Splash it close. Easy.'], preDeep: ['Buried. {club}, and watch the magic.', 'Deep stuff. Still getting up and down.'], preRough: ['Bit of a lie. {club}, {D} yards.', 'Rough. I\'ve escaped worse.'],
    preGreen: ['Putter. My favourite toy.'], pre: ['{D} yards. {club}. Little draw.', 'Turn it over, {name}.', '{club}. Watch this.', 'Right to left. Easy.'],
    home: ['Pick me. I\'m the best one here.', 'Short game? Mine\'s the best.', 'I\'ll draw it and get it up and down.', 'Go on. Pick the winner.'], picked: ['Obviously.', 'Smart pick.'],
  },
  mae: { /* MAE: six, cheerful and proud, loves putting, happy to play with her big brother Henry; a miss is never a big deal */
    greet: ['Hi! I\'m ready!'], clubRight: ['{club}! Okay!', 'I like the {club}.'], clubBold: ['{club}? I\'m strong!', 'I can do it with the {club}!'], clubShort: ['{club}… I\'ll swing really hard.', 'Big swing with the {club}!'],
    lefty: ['Lefty? Like Henry!'], righty: ['Back to my side.'],
    water: ['Uh oh. It went swimming.', 'Bye bye, ball!', 'Splash!'], trees: ['It bonked a tree!', 'Silly tree.'], sand: ['The sandbox!', 'Sand! I like sand.'],
    stiff: ['So close! Almost in!', 'Right by the hole!'], green: ['On the green! Putting time!', 'Yay, the green!'], pured: ['That was a good one!', 'Did you see that?', 'Straight like an arrow!'], fairway: ['Straight! Like I said.', 'Right in the middle!'],
    rough: ['It\'s in the tall grass.', 'Oopsie. That\'s okay.', 'The grass is so tall!'], holed: ['It went in! I\'m the best putter!', 'In the hole!', 'Yay!'], lip: ['Nooo! Almost!', 'It peeked in and came out!'], hop: ['Oops. Too hard.', 'It jumped over!'],
    gimme: ['That\'s in!', 'I\'m picking it up!'], mulligan: ['Do-over!', 'That one was practice.'], restart: ['Again!'],
    preSand: ['Out of the sandbox. {D} to go.', 'Splash it out!'], preDeep: ['It\'s really stuck. {club}.', 'Hit it hard, {name}!'], preRough: ['Tall grass. {club}, {D} yards.', 'Swing big!'],
    preGreen: ['Putting! My favourite!', 'I\'m good at putting.'], pre: ['{D} yards. {club}. Straight!', 'Eye on the ball.', '{club}. Here I go!', 'Nice and straight, {name}.'],
    home1: 'I hit a-booms!', home: ['I hit a-booms!', 'Pick me! I\'m good at putting.', 'Can I play with Henry?', 'I hit it straight!', 'Me! Me! Me!'] /* "I hit a-booms" (Neil 30 Nov) */, picked: ['Yay!', 'Thank you!'],
  },
};
/* end of round: something to say however it went (good: under/level par, ok: within about a bogey a hole, bad: worse) */
const ROUND_LINES = {
  neil:   { roundGood: ['Under par! Frame that card.', 'Now THAT was a round.'], roundOk: ['Not bad. Not bad at all.', 'Solid round. Beer time.'], roundBad: ['Rough day. Same time tomorrow?', 'We don\'t talk about that one.'] },
  hunter: { roundGood: ['Too easy. Told you.', 'Lowest round ever? Probably.'], roundOk: ['Decent. Next time I\'m going low.', 'Not my best. Not my worst.'], roundBad: ['That course is rigged.', 'Rematch. Right now.'] },
  sean:   { roundGood: ['Drinks are on me. Lovely round.', 'That\'s one for the bar.'], roundOk: ['Respectable. I\'ll take it.', 'Could\'ve been worse.'], roundBad: ['Let\'s just say the scenery was nice.', 'I\'ll blame the greens.'] },
  sherbo: { roundGood: ['Still got it.', 'Old dog, old tricks. Under par.'], roundOk: ['A fair day\'s golf.', 'Steady as she goes.'], roundBad: ['Golf. It humbles us all.', 'Tomorrow\'s another round.'] },
  darren: { roundGood: ['Long and straight. Green jacket stuff.', 'That\'s a Masters round.'], roundOk: ['Hit it great. Putter let me down.', 'Not bad. Those putts though.'], roundBad: ['Ball striking good. Scoring… less so.', 'Gonna go hit a bucket.'] },
  henry:  { roundGood: ['I WON! Did I win? I won!', 'Best round EVER!'], roundOk: ['That was fun! Again?', 'I did pretty good!'], roundBad: ['Golf is hard. Again!', 'That doesn\'t count. Again!'] },
  marsh:  { roundGood: ['Under par. Rock and roll.', 'That round was a banger.'], roundOk: ['Solid. Short game saved me.', 'Not bad at all.'], roundBad: ['Rough gig. Same time next week?', 'Off key today.'] },
  nyz:    { roundGood: ['Putter was hot today.', 'Under par. Never in doubt.'], roundOk: ['Good round. Putted well.', 'I\'ll take that.'], roundBad: ['Even the putter couldn\'t save that.', 'Shake it off. Next one.'] },
  piggy:  { roundGood: ['Told you. Under par.', 'Sign it. Frame it. Me.'], roundOk: ['Short game carried me. Again.', 'Not my best. Still beat somebody.'], roundBad: ['The course owes me one.', 'Bad day. Still the best short game here.'] },
  mae:    { roundGood: ['I did SO good!', 'Best putter ever! That\'s me!'], roundOk: ['That was fun! Again?', 'I made good putts!'], roundBad: ['Golf is tricky. Again!', 'Again! Again!'] } }; /* MAE: a bad round is "again!" */
__SP.$b6421f35 = () => { for (const k in ROUND_LINES) if (VOICE[k]) Object.assign(VOICE[k], ROUND_LINES[k]);
};
__SP.$9fb6d2a8 = () => { if (CADDIE_LINES) Object.assign(VOICE.neil, { ob: ['Out of bounds. Reload.', 'That\'s gone. White stakes.', 'OB. Deep breath.'], fringe: ['Just off the green. Fine.', 'Fringe. Putter\'s out.', 'On the collar. Close enough.'], pine: ['Pine straw. Playable.', 'In the straw. We can work with that.'], deep: ['Deep stuff. Ugh.', 'Buried in the thick.', 'That\'s the deep rough.'] });
}; /* everyone falls back to these (no golfer has their own yet) */
__SP.$67e14b7e = () => { if (FESCUE) Object.assign(VOICE.neil, { fescue: ['Into the fescue. Find it first.', 'The tall stuff. Ugh.', 'Lost in the hay.', 'Fescue. That\'s a hack-out.'], preFescue: ['Fescue. Take your medicine.', 'Deep in the hay. {club}, just hack it out.', 'No hero shots from here. {club}.', 'It\'s sitting down in there. Get it back to the short grass.'] });
}; /* FESCUE: everyone falls back to these */
__SP.$a9b37781 = () => { VOICE.neil.pickup = ['Your playing partners are sick of watching you. Pick it up.', 'That\'s a triple. Pocket it.', 'Mercy rule. Pick it up.', 'Pick it up. We\'ve all seen enough.'];
}; /* MAX_TRIPLE: everyone falls back to these (line() uses Neil's set when a golfer has none) */
const ALL_RED = true; /* Neil (11-16 20:04): "I saw white stakes on 8 at the hunt by the green. Let's make all white stakes red": every course's boundary is played as red stakes (a penalty area: drop where it crossed, +1, as the game already plays all of them), so every stake is red, the result card says IN THE HAZARD and the caddie talks red stakes. false = only Hunt 2 (HUNT2_RED) */
function red2() { return ALL_RED || (HUNT2_RED && CID === 'hunt' && HOLE && HOLE.n === 2); }
__SP.$b8b321a9 = () => { if (ALL_RED) LIES.ob.name = 'In the hazard';
}; /* ALL_RED (Neil 11-16 21:10, "we still say out of bounds"): the landing stamp (IN THE HAZARD!), the HUD lie tag and every other LIES.ob.name read say hazard too */ /* Hunt 2: its OB is played as red stakes (a penalty area) */
function line(key, ok) {
  let set = (VOICE[G.who] && VOICE[G.who][key]) || VOICE.neil[key] || [''];
  if (key === 'ob' && red2()) set = ['In the hazard. Take a drop.', 'That\'s gone. Red stakes.', 'Red stakes. Deep breath.']; /* Hunt 2 plays its OB as red stakes (HUNT2_RED) */
  if (CADDIE_LINES && ok) { const f = set.filter(ok); if (f.length) set = f; } /* only the lines that fit this shot (all of them if none do) */
  return set[Math.floor(Math.random() * set.length)].replace(/\{club\}/g, G.mode === 'putt' ? 'Putter' : club().name).replace(/\{D\}/g, Math.round(G.D)).replace(/\{name\}/g, CHARS[G.who].name);
}
__SP.$3e351162 = () => { if (!CHARS[G.who]) G.who = 'neil';
};
const handFor = who => CHARS[who].lefty; /* every round starts with each golfer's own hand: a flip mid-round isn't saved */
__SP.$110d694a = () => { G.lefty = handFor(G.who);
};
const right = d => ({ u: d.v, v: -d.u });
const club = () => CLUBS[G.club];
const SAND_EASY = true; /* Neil 17 Nov 14:36 (v415): "make bunker shots less punishing, it's too easy to blade them". The explosion's perfect tempo window .066 -> .085 (a pitch is .1034), swing flaws cost less (risk 1.45 -> 1.2, tight .82 -> .9); it only blades or chunks when the tempo is well off (.26 past the window, was .17), a blade from sand flies 10% hot with some spin left (was 18%, a third of the spin) and a chunk goes 60% (was half). Flops unchanged. false = v414 */
// ---- shot types. rate = backswing meter speed, tempo = target back:down ratio, perf = ± perfect window (log) ----
__SP.MODES = () => ({
  full:  { name: 'Full',  rate: 2.2,  tempo: 4.25, perf: 0.0846 },
  power: { name: 'Power', rate: 2.3,  tempo: 4.25, perf: 0.0846 * .87, tight: .87 },
  punch: { name: 'Punch', rate: 2.0,  tempo: 4.0,  perf: 0.094 },
  pitch: { name: 'Pitch', rate: 1.55, tempo: 3.4,  perf: 0.1034 },
  chip:  { name: 'Chip',  rate: 1.35, tempo: 3.2,  perf: 0.1128 },
  flop:  { name: 'Flop',  rate: 1.45, tempo: 3.4,  perf: 0.066, tight: .82, risk: 1.45 }, /* risk: swing flaws cost more, and a bad tempo blades or chunks it */
  sand:  SAND_EASY ? { name: 'Sand', rate: 1.5, tempo: 3.4, perf: 0.085, tight: .9, risk: 1.2 } : { name: 'Sand',  rate: 1.5,  tempo: 3.4,  perf: 0.066, tight: .82, risk: 1.45 }, /* the explosion: as touchy as a flop (and a mistimed one blades or chunks it). SAND_EASY: a wider window, smaller penalties */
  putt:  { name: 'Putt',  rate: 1.25, tempo: 3.1,  perf: .6, tight: PUTT_TOUCH ? PUTT_TOUCH.tight : 3 } });
const SG_TEMPO_UP = { chip: 4.3, pitch: 4.3, sand: 4.5, punch: 4.25, flop: 4.3, putt: 3.3 }; /* v472 (Neil 23:06): "Make punch 4.25, pitch and flop should be 4.3. Putt 3.3" (were 4.0, 3.4, 3.4, 3.1) */ /* v471 (Neil 23:05, "What is chip? We have pitch and bunker"): there is no chip mode to pick any more (modeAllowed: chip is off), so tonight's chip changes never reached a shot: the short shot is the PITCH. It now gets the same 4.3 (was 3.4) */ /* v470 (Neil 11-18 22:52: "Speed chip and bunker tempo up even another 6%"): 4.05 -> 4.3, 4.25 -> 4.5 */ /* v468 (Neil 11-18 22:48: "I still get quick too much on them. Even faster tempo. Another 9%"): 3.7 -> 4.05, 3.9 -> 4.25 (a full swing is 4.25) */ /* v467 (Neil 11-18 22:44: "tempo is also still too slow for a good one. Speed it up"): 3.4 -> 3.7 and 3.6 -> 3.9, ~9% quicker again */ /* Neil (11-18 18:23): chips and bunker splashes "expecting too slow of a tempo, just slightly". Target ratio (backswing / downswing) chip 3.2 -> 3.4, sand 3.4 -> 3.6, about 6% quicker; window widths unchanged. null = as v444 */
__SP.$44ca34ef = () => { if (SG_TEMPO_UP) for (const k in SG_TEMPO_UP) MODES[k].tempo = SG_TEMPO_UP[k];
};
const BLADE_EASE2 = { sand: .04, other: .04 }; /* BLADE_EASE2 (Neil 3 Dec 12:09, "a bit too easy to get bladed now on sand and flop, make it slightly more forgiving"): on top of BLADE_EASE, a quick swing has to be another ~4% further off the tempo before it blades (bunker splash: .32 -> .36 past the perfect window; flop: .21 -> .25). Chunks (too slow) unchanged. null = as v784 */
const BLADE_EASE = { sand: .06, other: .04 }; /* Neil (11-18 22:50): "Too easy to get bladed. Just a bit": a too-quick swing blades it only once it's further off the tempo (bunker splash: .26 -> .32 past the perfect window; flop: .17 -> .21; log-ratio units, ~6% and ~4% more of a miss). Chunks (too slow) unchanged. null = as v468 */
const PUTT_TAB_OFF = true; /* Neil 11-20 21:38: only say PUTT when putting from off the green. false = PUTT tab on every putt */
const MODE_ON_DIAL = true; /* Neil (11-20 21:19, picked option C on the design canvas): the PITCH / POWER / BUNKER / FLOP / PUNCH chip sits as a tab on top of the swing dial instead of under the yardage, so the speech bubble never drops to make room. false = under the yardage, as v473 */
__SP.$f037da95 = () => { try { if (MODE_ON_DIAL) { const m = document.getElementById('distMode'), w = document.getElementById('dialWrap'); if (m && w) { w.appendChild(m); m.classList.add('onDial'); } } } catch (e) {}
};
const SG_PERF = { chip: 1.15, pitch: 1.15, sand: 1.15 }; /* (v471: the pitch too) */ /* Neil (11-18 22:44): chips and bunker shots "still too hard... make a touch more forgiving": their PERFECT tempo window 15% wider (the good band beyond it moves out with it). null = as v466 */
__SP.$67de2179 = () => { if (SG_PERF) for (const k in SG_PERF) MODES[k].perf *= SG_PERF[k];
};
__SP.SWING_EASE = () => (SWING_EASE2 ? { pitch: 1.25, flop: 1.25, sand: 1.25, full: .92, power: .92, punch: .92 } : { pitch: 1.1, flop: 1.1, sand: 1.1, full: .95, power: .95, punch: .95 });
const swingEase = (m = G.mode) => SWING_EASE && SWING_EASE[m] || 1; /* Neil 11-22: pitch, flop and greenside bunker swings 10% more forgiving, full swings (full, power, punch) 5% less: the perfect tempo window, the good band past it and the dead-straight swipe window all scale (null = as v522) */
const MODE_ORDER = ['power', 'full', 'punch', 'pitch', 'flop', 'sand', 'putt'];
/* CLUB_DIFF (Neil): the longer the club, the harder a good shot. Each club scales the tempo window (perfect and good bands) and the dead-straight line window;
   the 7 iron keeps today's window, the driver is the tightest (88% of today), the lob wedge the most forgiving (110%). Golfer attributes still multiply on top. Full swings only (full, power, punch):
   pitch, flop and bunker shots keep their own windows, and putting is unchanged. false = every club the same (v353) */
const CLUB_DIFF = true;
/* CLUB_K is the curve's shape; CLUB_K_SPREAD is the one knob that sets how far it reaches from 1 (Neil 10:12: the driver gets 88% of today's window, so .4):
   Dr .88, 3W .904, 5W .928, 4H .948, 5i .964, 6i .982, 7i 1, 8i 1.016, 9i 1.032, PW 1.048, GW 1.064, SW 1.08, LW 1.10 */
const CLUB_K = { Dr: .7, '3w': .76, '5w': .82, '4h': .87, '5i': .91, '6i': .955, '7i': 1, '8i': 1.04, '9i': 1.08, PW: 1.12, GW: 1.16, SW: 1.2, LW: 1.25 }, CLUB_K_SPREAD = .4, CLUB_K_MODES = ['full', 'power', 'punch'];
const clubK = (m = G.mode, c = CLUBS[G.club]) => CLUB_DIFF && c && CLUB_K_MODES.includes(m) ? 1 + ((CLUB_K[c.id] || 1) - 1) * CLUB_K_SPREAD : 1;
// yards from the ball to the edge of the green (0 on it)
function greenGap(u = G.ball.u, v = G.ball.v) { if (GREEN.sm) return outlineGap(u, v, GREEN); const e = GREEN, du = u - e.c[0], dv = v - e.c[1], cs = F3.memo ? elCS(e) : Math.cos(-e.rot), sn = F3.memo ? e._sn : Math.sin(-e.rot); const x = (du * cs - dv * sn) / e.rx, y = (du * sn + dv * cs) / e.ry, d = Math.hypot(x, y) / shapeR(Math.atan2(y, x), e.s); return Math.max(0, (d - 1) * Math.min(e.rx, e.ry)); }
const canPutt = (lie = G.lie) => lie === 'green' || ((lie === 'fringe' || lie === 'fairway' || lie === 'rough') && greenGap() <= 10); /* off the green you may putt from within 10 yds (not from sand or deep rough); the caddie only hands you the putter on the green or fringe */
// which shot types to offer right now (chip is retired for now; power hides near the green)
const modesHere = () => MODE_ORDER.filter(m => (m !== 'sand' || G.lie === 'sand') && (m !== 'putt' || canPutt()) && (m !== 'power' || (!canPutt() && greenGap() > 100)));
const PITCH_MIN = { 9: 10, 10: 7, 11: 5, 12: 5 }, PITCH_MAX = { 9: 60, 10: 55, 11: 50, 12: 45 }, CHIP_MAX = { 9: 35, 10: 30, 11: 25, 12: 20 }, SAND_MAX = { 11: 35, 12: 28 };
function modeAllowed(m, i, lie = G.lie) {
  if (lie === 'green') return m === 'putt';
  if (FESCUE && lie === 'fescue' && m !== 'putt' && (m === 'power' || i < FESCUE_LONGEST)) return false; /* FESCUE: no woods, no power swing */
  if (DRIVER_TEE_ONLY && i === 0 && m !== 'putt' && lie !== 'tee') return false; /* DRIVER_TEE_ONLY: the driver only off a tee */
  if (m === 'putt') return i === 12 && canPutt(lie);
  if (m === 'chip') return false;
  if (m === 'full') return true;
  if (m === 'power') return i <= 10;
  if (m === 'punch') return i >= 1 && i <= 10;
  if (m === 'pitch') return i in PITCH_MAX;
  if (m === 'chip') return i in CHIP_MAX;
  if (m === 'flop') return i === 12;
  if (m === 'sand') return lie === 'sand' && i in SAND_MAX;
  return false;
}
const PUTT_AT = .72; // the putt target always sits 72% of the way back (a shorter pull for the same roll)
function puttScale(pd) { return Math.max(.5, pd) / PUTT_AT; } // putt meter top, yards
// chips (pitch, flop): like putts, a full chip sits 80% of the way back so the pink "pull to here" line always shows; pulling past it hits it further
const SAND_CARRY = true; /* ROLLBACK: false -> as v353 (SAND_TOTAL on). Neil (11:21): "No, green side bunker shots should also be carry." With it on SAND_TOTAL is off: the splash's meter is where it LANDS (no finish fit over the green, so SAND_FIT/SAND_FIX2 don't run), the line ends at the landing like every other shot, the header says 'Carry', and the caddie's default fits the carry onto the target (CADDIE_CARRY). SAND_SPIN and SAND_CUT physics unchanged */
__SP.SAND_TOTAL = () => (!SAND_CARRY); /* (v353: true) ROLLBACK: false -> the sand meter is the carry again (before v304) */
const SAND_FIT = true; /* ROLLBACK: false -> planShot fits the sand carry with the flat launch and the raw speed table again (before v326). 12's ping-pong: the fit ignored the lie slope (a downhill lie flies 10-13 deg lower and releases ~8 yd) and, under ~11 yd carry, the table's linear tail disagreed with launch()'s secant, so a perfect splash flew 30% long */
const CHIP_AT = .8, isChip = (m = G.mode) => m === 'pitch' || m === 'flop';
const meterTop = (i, m = G.mode) => modeRange(i, m)[1] / (isChip(m) ? CHIP_AT : 1);
const dmax = () => isChip() ? G.Feff * CHIP_AT : G.Feff; // furthest target you can set
// [min, max] yards a club covers in a shot type (top = what a full meter gives; lie trims it, except explosion shots)
function modeRange(i, m = G.mode, f = LIES[G.lie].f || 1) {
  const full = CLUBS[i].full;
  switch (m) {
    case 'power': return [Math.round(full * f * .88 * 1.05 * att('pow')), Math.round(full * f * 1.05 * att('pow'))];
    case 'punch': return [Math.round(full * f * .5 * att('pow')), Math.round(full * f * .78 * att('pow'))];
    case 'pitch': return [PITCH_MIN[i] || 5, Math.round(PITCH_MAX[i] * Math.max(f, .85))];
    case 'chip': return [5, Math.round(CHIP_MAX[i] * Math.max(f, .85))];
    case 'flop': return [7, 30];
    case 'sand': return [5, SAND_MAX[i]];
    case 'putt': return [.5, G.puttMax || 10];
    default: return [Math.round((CLUBS[i].min || full * .88) * f * att('pow')), Math.round(full * f * att('pow'))];
  }
}
const clubMin = (i) => modeRange(i, 'full')[0];
const dmin = () => modeRange(G.club, G.mode)[0];
function fringePuttOk(pd) { if (pd > FRINGE_PUTT.max) return false; const b = G.ball, n = Math.ceil(pd / .75); for (let i = 1; i < n; i++) { const k = i / n, l = lieAt(b.u + (PIN.u - b.u) * k, b.v + (PIN.v - b.v) * k); if (l === 'green') return true; if (l !== 'fringe' && l !== 'fairway') return false; } return true; } /* FRINGE_PUTT: near enough, and only fringe or fairway on the way onto the green (every 0.75 yd, done once it reaches the green) */
function autoMode() { return drainG(autoModeG()); }
function* autoModeG() { // what a sensible caddie would hand you for this lie and distance (CADDIE_FAST3: a generator, with pauses between the club pick's flights)
  const pd = pinDist();
  if (G.lie === 'green' || (G.lie === 'fringe' && !(FRINGE_PUTT && !fringePuttOk(pd)))) { G.puttMax = puttScale(pd); return ['putt', 12]; } /* FRINGE_PUTT */
  if (G.lie === 'sand' && pd <= 36) return ['sand', pd <= 26 ? 12 : 11];
  if (pd <= PITCH_MAX[9] || pd < clubMin(12)) return ['pitch', pd <= 42 ? 12 : pd <= 47 ? 11 : pd <= 52 ? 10 : 9]; // never hand over a club whose shortest full swing flies the green
  return ['full', yield* pickClubG()];
}
function setMode(m, keepClub) {
  if (!keepClub && !modeAllowed(m, G.club)) { const pd = pinDist(), opts = CLUBS.map((c, i) => i).filter(i => modeAllowed(m, i)); if (!opts.length) return; G.club = opts.slice().reverse().find(i => modeRange(i, m)[1] >= pd) ?? opts[0]; } // most loft that still reaches
  if (m === 'putt') G.puttMax = puttScale(pinDist());
  G.mode = m; applyModeTempo(); setClub(G.club); if ((m === 'putt' || shortGame()) && !tutFrameLock()) { aimFrame = null; puttView(); if (G.view === 'aim') startCamTween(.7); }
}
const pinDist = () => Math.hypot(PIN.u - G.ball.u, PIN.v - G.ball.v);
const targetUV = () => ({ u: G.ball.u + G.dir.u * G.D, v: G.ball.v + G.dir.v * G.D });
const shapeMaxBow = D => 0.13 * D; // bigger range: proper hooks and slices
function apexFor(D, h) { return (12 + club().loft * .36 + D * .045) * (1 + .32 * h); }
// aim curve (middle ring) and strike spin are separate; they add together or cancel out
const noCurve = () => G.mode === 'putt' || G.mode === 'chip' || Math.hypot(PIN.u - G.ball.u, PIN.v - G.ball.v) <= (G.mode === 'punch' ? 50 : 70); // no curve on chips; inside 70 yds (50 for a punch): straight shots only
const totalCurve = () => G.mode === 'putt' ? 0 : clamp((noCurve() ? 0 : G.curve) - G.spinX * .8, -1.6, 1.6); // with no curve allowed the handle is hidden (strike spin still shapes it)
function shapeName(c = totalCurve(), h = G.height) {
  const L = c < -.18, Rt = c > .18, strong = Math.abs(c) > .65;
  const isDraw = G.lefty ? Rt : L, isFade = G.lefty ? L : Rt;
  const cw = isDraw ? (strong ? 'Big Draw' : 'Draw') : isFade ? (strong ? 'Big Fade' : 'Fade') : '';
  const hw = h > .3 ? 'High' : h < -.3 ? 'Low' : '';
  if (!cw && !hw) return 'Straight'; if (!cw && h < -.6) return 'Stinger'; if (!cw) return hw; return (hw ? hw + ' ' : '') + cw;
}
const HUNT_TEE_PLAN = true; /* ROLLBACK: false -> as v385. Neil (16 Nov 20:02): "Let's have 2 on the hunt caddy aim you like 225 off the tee near the left fairway bunker. Driver there is too risky. Same with 8 at the hunt, 220 down the left there." With it on, the caddie's default off the tee (a re-tee too) on the Hunt's 2nd and 8th is a lay-up: not the driver but the shortest club that gets there for this golfer's power (TP_ROLL: the run-out it allows for when it picks), aimed at TEE_PLAN's spot, where it FINISHES on the fairway's left side (2: 225 yds, short of the left fairway bunker; 8: 220 yds). The landing target is that spot less the run-out a perfect calm strike of the plan really has (one roll of the plan's own flight), then the usual carry fit (caddieFitG: slope and wind). Can't get there: the longest non-driver club, full, down the same line. Any other club you pick (not the driver) aims down the same line; the driver gets v385's aim. The caddie says why (preLayup) */
__SP.$fd5ec2ee = () => { if (HUNT_TEE_PLAN) VOICE.neil.preLayup = ['Driver brings trouble in. {club}, left side.', 'Lay it back to {Y}, left side by the bunker.', 'Leave the driver. {club} down the left.', '{club} to {Y}. Left side, nice and easy.'];
}; /* HUNT_TEE_PLAN: everyone falls back to these ('bunker' only where the plan's spot has one) */
const TEE_PLAN = { 2: { u: -32, v: 222.6, yd: 225, bunker: true, alt: { u: -50, v: 197, yd: 200 } }, 8: { u: -57, v: 212.5, yd: 220 } }, /* alt: when the plan's line clips the corner's crowns for this golfer (a lower flight, the wind, or a launch 4% low), the shorter lay-up down the left whose line passes left of them */ TP_ROLL = [0, 18, 15, 12, 10, 9, 8, 7, 6, 5, 4, 3, 3]; /* TP_ROLL: yds a perfect full swing of each club runs out on a firm fairway, only for the club pick (the aim uses the plan's real run-out) */
function teePlan() { return HUNT_TEE_PLAN && CID === 'hunt' && HOLE && TEE_PLAN[HOLE.n] && G.lie === 'tee' && G.ball && Math.hypot(G.ball.u, G.ball.v) < 15 ? TEE_PLAN[HOLE.n] : null; } /* the opening tee shot (or a re-tee) on a planned hole */
function teePlanClub(tp) { const yd = Math.hypot(tp.u - G.ball.u, tp.v - G.ball.v); for (let i = 8; i >= 1; i--) if (modeRange(i, 'full')[1] >= yd - TP_ROLL[i]) return i; return 1; } /* the shortest non-driver club whose full carry plus its run-out gets there; else the 3 wood */
function* teePlanLandG(tp, F) { /* HUNT_TEE_PLAN: where to LAND it so a perfect strike runs out to the spot: the spot less the club's run-out (TP_ROLL) */
  const b = G.ball, du = tp.u - b.u, dv = tp.v - b.v, L = Math.hypot(du, dv) || 1, c0 = L - (TP_ROLL[G.club] || 0), k = Math.min(c0, F) / L; let T = { u: b.u + du * k, v: b.v + dv * k };
  if (c0 > F) { const fw = AUGD ? (F3.slice ? yield* augFairwayAimG(b, tp.u, tp.v, F) : augFairwayAim(b, tp.u, tp.v, F)) : null; return fw || T; } /* can't get there: full, onto the fairway at its reach, the side of the plan's line (down the line itself it runs into the dogleg's corner) */
  return T; } /* (the spot less this club's TP_ROLL run-out: teePlanCheckG measures the real finish in the wind and refits if it's off) */
const CADDIE_WIND_WIDE = true; /* ROLLBACK: false -> as v390. The wind fit (caddieCarryG's fitTo) aims off at most 0.1 rad (about 16 yds at 160): in a 20 mph crosswind on Hunt 3 a perfect strike of the caddie's default still drifted OB. With it on, only when the fit ran into that cap and a perfect strike in the wind still finishes wet, OB or in a tree, it fits once more allowing 0.25 rad and keeps that if it lands nearer the spot. CADDIE_TREE_SAFE still looks at the result, so a wider aim-off can't put the marker under a crown */
const MISS_SAFE = { minRad: .035, short: .955, push: .035 };
__SP.$f558e2d5 = () => { window.__MISS = MISS_SAFE;
}; /* (tests) */ /* Neil (11-18 22:32): "Sometimes the caddy aims me so far in one direction for the wind that a slightly odd shot hits the trees". The wind fit can aim up to ~14 degrees off and CADDIE_TREE_SAFE only checked a PERFECT strike. When the fit moved the aim more than 2 degrees, two near misses are flown in the same wind: one ~8% short (speed x .955: less time in the wind, so less drift back) and one pushed 2 degrees further toward the aim-off side. If either hits a crown, the caddie gives back some of the fit (3/4, 1/2, 1/4, none) as CADDIE_TREE_SAFE already does, keeping the most that's clear. null = perfect strike only, as v465 */
const CADDIE_TREE_SAFE = true; /* ROLLBACK: false -> as v390. Neil (21:57, MP, Hunt 3): "3 tee caddie aimed us all in the trees." The caddie's slope/wind fit (CADDIE_CARRY with CADDIE_WIND_SHOWN) aims off for the wind: on Hunt 3's par 3 a stiff crosswind slid the marker 15-25 yds sideways into the crowns right of the green, and a headwind's longer fit put it behind the green under the trees, with the calm-air tracer flying into them (red) - for everyone in the room, who all get the same wind. With it on, when the fit leaves the marker under a crown or turns the tracer red where the plan before the fit was clear, the caddie gives back some of the fit (3/4, 1/2, 1/4, none): the most that keeps the marker clear of every crown, the tracer white, and a perfect strike in the wind finishing clear of trees, water and OB. If none does, the fit stands as before. And off the tee, when the line to the pin itself clips a tree before any fit (Neil 22:40: Hunt 3, 'trees on the left, pin on the left'), the caddie aims at the first clear spot on the green from the pin toward its middle (0.35, 0.7, the middle), fitted like any spot; none clear: as before (AUTO_PUNCH may punch it) */
function caddieWv() { try { const W = CADDIE_WIND ? (CADDIE_WIND_SHOWN ? (WSNAP || G.wind) : WIND.base) : null; if (W && W.mph > .5) return { x: Math.cos(W.ang) * W.mph * .447, z: -Math.sin(W.ang) * W.mph * .447 }; } catch (e) {} return null; } /* the wind caddieCarryG fits in (WIND exists from the first hole on) */
const underCrown = (u, v, m = .5) => TREES.some(t => Math.abs(t.u - u) < t.r + m && Math.abs(t.v - v) < t.r + m && Math.hypot(t.u - u, t.v - v) < t.r + m);
const wvKey = wv => wv ? wv.x.toFixed(5) + ',' + wv.z.toFixed(5) : '-';
function windEnd(wv) { return drainG(windEndG(wv)); }
function* windEndG(wv) { /* a perfect strike of the current plan in wind wv: where it finishes (one flight, one roll) */
  const pl = planShot(), c = G.caddieFl, re = c && c.pl === pl && c.wk === wvKey(wv), fl = re ? c.fl : perfectFlight(pl, wv), A = fl.pts[fl.pts.length - 1]; if (CADDIE_FAST5 && !re && p5(fl.pts.length * 4)) yield; if (re ? c.tree : (yield* fthG(fl.pts))) return { tree: true }; /* re: the flight caddieCarryG just flew for this very plan in this wind */
  if (F3.slice && !re) yield; const gd = yield* PHYS.groundG({ pts: fl.pts, v: fl.v, spin: fl.spin, sand: G.lie === 'sand' }, lieAt, groundHW, gradUV, 1 / 120, true, CADDIE_FAST), Z = gd.pts[gd.pts.length - 1] || A;
  return { u: Z.x, v: -Z.z, lu: A.x, lv: -A.z, wet: gd.events.some(e => e.type === 'water') || lieAt(Z.x, -Z.z) === 'ob' }; }
function* latHitG(deg) { /* TREE_LAT: does a calm, otherwise perfect strike started deg degrees left or right of the line hit a crown? */
  const pl = planShot(); perfectFlight(pl, null); if (!pl.pfSp) return false; const spin = shotSpec(club(), G.mode, G.height, 1, G.D, G.Feff).spin * (pl.spinMul || 1), r = deg * Math.PI / 180;
  for (const sg of [-1, 1]) { yield; const fl = PHYS.fly({ p: pl.p, yaw: pl.yaw + pl.yawc + sg * r, launch: pl.launchL, spin, tilt: pl.tiltL, speed: pl.pfSp * (pl.speedMul || 1) }, groundHW); liftPts(fl.pts); if (yield* fthG(fl.pts)) return true; }
  return false; }
function* missSafeG(d0, wv) { /* MISS_SAFE: with the aim moved off by the wind fit, two near misses in the same wind (a little short, and pushed a little further toward the side it aimed off to) must miss the trees too */
  if (!MISS_SAFE || !G.ball) return true; let dy = Math.atan2(G.dir.u, G.dir.v) - Math.atan2(d0.u, d0.v); dy = Math.atan2(Math.sin(dy), Math.cos(dy)); if (Math.abs(dy) < MISS_SAFE.minRad) return true; /* (aimed straight at it, or nearly: nothing to guard) */
  const pl = planShot(); perfectFlight(pl, wv); if (!pl.pfSp) return true; const spin = shotSpec(club(), G.mode, G.height, 1, G.D, G.Feff).spin * (pl.spinMul || 1), W = wv ? { wind: { x: wv.x * (pl.pfWs ?? 1), z: wv.z * (pl.pfWs ?? 1) } } : {};
  for (const [kS, push] of [[MISS_SAFE.short, 0], [1, Math.sign(dy) * MISS_SAFE.push]]) { yield; const fl = PHYS.fly({ p: pl.p, yaw: pl.yaw + pl.yawc + push, launch: pl.launchL, spin, tilt: pl.tiltL, speed: pl.pfSp * (pl.speedMul || 1) * kS, ...W }, groundHW); liftPts(fl.pts); if (yield* fthG(fl.pts)) return false; }
  return true; }
function* treeSafeG(d0, D0, atPin) { /* CADDIE_TREE_SAFE: d0, D0: the aim before the fit; atPin: it was aimed at the pin */
  if (!G.ball || G.mode === 'putt' || G.mode === 'sand') return; const b = G.ball, d1 = { ...G.dir }, D1 = G.D, T1 = { u: b.u + d1.u * D1, v: b.v + d1.v * D1 }, T0 = { u: b.u + d0.u * D0, v: b.v + d0.v * D0 };
  let red1 = false; yield* ptG(); try { red1 = !!planShot().tree; } catch (e) { return; } if (!red1 && !G.caddieTree && !underCrown(T1.u, T1.v)) { let ok = true; try { ok = yield* missSafeG(d0, caddieWv()); } catch (e) {} if (ok) return; } /* the usual case: costs one look (G.caddieTree: a perfect strike in the wind hits a tree, from the fit's own flight) */
  const wv = caddieWv(), put = k => { const u = T0.u + (T1.u - T0.u) * k, v = T0.v + (T1.v - T0.v) * k, du = u - b.u, dv = v - b.v, L = Math.hypot(du, dv) || 1; G.dir = { u: du / L, v: dv / L }; G.D = clamp(L, dmin(), dmax()); };
  const clear = function* () { const T = { u: b.u + G.dir.u * G.D, v: b.v + G.dir.v * G.D }; if (underCrown(T.u, T.v)) return false; yield* psG(); yield* ptG(); if (planShot().tree) return false; const E = F3.slice ? yield* windEndG(wv) : windEnd(wv); yield; if (E.tree || E.wet || underCrown(E.u, E.v)) return false; return yield* missSafeG(d0, wv); }; /* (MISS_SAFE: and the near misses) */ /* marker clear, tracer white, a perfect strike in the wind finishes clear */
  try { put(0); yield* psG(); yield* ptG(); const red0 = !!planShot().tree; if (!red0 && Math.hypot(T1.u - T0.u, T1.v - T0.v) >= 1) for (const k of [.75, .5, .25, 0]) { put(k); if (yield* clear()) return; } /* the fit did it: give back what it takes */
    if (red0 && atPin && G.lie === 'tee' && GREEN && GREEN.c) for (const t of [.35, .7, 1]) { /* the line to the pin itself clips a tree (a tucked pin on a par 3): a clear spot on the green, from the pin toward its middle, fitted like any spot */
      const cu = PIN.u + (GREEN.c[0] - PIN.u) * t, cv = PIN.v + (GREEN.c[1] - PIN.v) * t, du = cu - b.u, dv = cv - b.v, L = Math.hypot(du, dv) || 1; G.dir = { u: du / L, v: dv / L }; G.D = clamp(L, dmin(), dmax()); yield* caddieFitG(false); if (yield* clear()) return; }
  } catch (e) {}
  G.dir = d1; G.D = D1; }
function* teePlanAltG(tp, F, off) { /* off: the plan can't finish on its spot (in a crosswind the line that would hold it runs over the corner's crowns, so the fit leaves it to drift) */ /* HUNT_TEE_PLAN: the plan's own line red (a perfect calm strike clips a crown) or its wind flight hitting one (G.caddieTree): plan the alt spot the same way and keep it if it's clear of both */
  let hard = !!G.caddieTree; try { hard = hard || !!planShot().tree; if (!hard) hard = !!(F3.slice ? yield* caddieEndG(1, .96, true) : caddieEnd(1, .96, true)).tree; } catch (e) { return; } if (!hard && !off) return; /* hard: the plan's line meets a crown; off: it's clear but finishes off its spot */ /* (.96: a touch lower launch, as launch() deals out even on a pure strike, clips a crown: the line is too tight) */
  const b = G.ball, d0 = { ...G.dir }, D0 = G.D, c0 = G.caddieTree, a = tp.alt;
  try { const T = yield* teePlanLandG(a, F), du = T.u - b.u, dv = T.v - b.v, L = Math.hypot(du, dv) || 1; G.dir = { u: du / L, v: dv / L }; G.D = clamp(L, dmin(), F); yield* caddieFitG(false); const ok = yield* teePlanCheckG(a); yield* psG();
    if ((ok || hard) && !G.caddieTree && !planShot().tree) { /* a clear alt beats a line into the trees wherever it finishes; beats a clear plan only if it finishes on its own spot */ if (G.teePlan) { G.teePlan.yd = a.yd; G.teePlan.bunker = !!a.bunker; } return; } } catch (e) {}
  G.dir = d0; G.D = D0; G.caddieTree = c0; }
function* teePlanCheckG(tp) { /* HUNT_TEE_PLAN: the carry fit lands it on its spot in the shot's wind, but a crosswind runs it on sideways: roll a perfect strike in that wind, and if it doesn't finish on this hole's fairway (3 yds in from the edge) move the landing by the miss and fit once more; the better of the two stays */
  const b = G.ball, own = (u, v) => !AUGD || !AUGD.own || AUGD.own.some(q => inPB(u, v, q)), fw = (u, v) => lieAt(u, v) === 'fairway' && own(u, v), safe = (u, v) => fw(u, v) && [0, 1, 2, 3, 4, 5, 6, 7].every(k => fw(u + Math.sin(k * .7854) * 3, v + Math.cos(k * .7854) * 3));
  const wv = caddieWv();
  const fin = function* () { const E = F3.slice ? yield* windEndG(wv) : windEnd(wv); if (E.tree) return { tree: true, s: 1e9 }; const s = Math.hypot(E.u - tp.u, E.v - tp.v); return { ...E, ok: !E.wet && s < 6 && safe(E.u, E.v), s }; }; /* (ok: on this hole's fairway and within 6 yds of the spot) */
  try { const E = yield* fin(); yield; if (E.ok) return true; if (E.tree) return false; if (!E.wet && G.D >= dmax() - .05 && Math.hypot(E.u - b.u, E.v - b.v) < Math.hypot(tp.u - b.u, tp.v - b.v) && safe(E.u, E.v)) return true; /* full power and short of it (into the wind) on the fairway: a refit can't help */ const d0 = { ...G.dir }, D0 = G.D, T = { u: E.lu + tp.u - E.u, v: E.lv + tp.v - E.v }, du = T.u - b.u, dv = T.v - b.v, L = Math.hypot(du, dv) || 1;
    G.dir = { u: du / L, v: dv / L }; G.D = clamp(L, dmin(), dmax()); yield* caddieFitG(false); yield* psG(); const E2 = yield* fin(); yield;
    if (!(E2.ok || (!E2.tree && E2.s < E.s))) { G.dir = d0; G.D = D0; } return !!E2.ok; } catch (e) { return false; } } /* -> the plan finishes where it should (teePlanAltG tries the alt if not) */
const HUNT2_WIND_RIGHT = true; /* ROLLBACK: false -> as v400. Neil (17 Nov 07:11, option 2): "aim further right in a left-pushing wind, accepting the line clips the trees on mis-hits." Hunt 2's tee plan (225, left side) in a wind pushing the ball LEFT: holding the spot needs the start line aimed right, over the dogleg corner's crowns, and CADDIE_TREE_SAFE gave that wind allowance back (or the refit flew into the crowns and was dropped), so a perfect strike drifted to the bunker's lip (Neil's 20 seeded strikes in 9 mph: 1 fairway, 9 rough, 4 sand, 6 trees). With it on, only there (Hunt 2's opening tee shot with the plan's club, a left-pushing crosswind over 1 mph across the plan's line): when a PERFECT strike flown in that wind (its real, lifted flight) is clear of every tree and finishes on the 225 spot's fairway (within 6 yds of it, 2 yds in from the edge, no sand within 6 yds: the left half, clear of the bunker), that aim is kept even if the calm tracer runs over the crowns. When the check's refit didn't get there, the aim is turned toward the spot by the miss of the plan's own wind flight. Three aims are tried, stopping at the first that holds: 0.5 deg less allowance (about 2 yds left of the spot, more room from the crowns), the full allowance, 1 deg less. Each costs one wind flight and roll, plus one more wind flight launched 0.66 deg low (the low end of the launch scatter launch() deals out even on a pure strike), which must also clear every crown. None holds: as before (the 200 alt, the give-back). The held aim's calm line is drawn white, not red, and AUTO_PUNCH leaves it alone (a drag or a club change ends the hold) */
function h2wCase(tp) { if (!HUNT2_WIND_RIGHT || !tp || tp !== TEE_PLAN[2] || HOLE.n !== 2 || G.mode !== 'full') return false; const wv = caddieWv(); if (!wv) return false; const b = G.ball, du = tp.u - b.u, dv = tp.v - b.v, L = Math.hypot(du, dv) || 1; return (wv.x * -dv - wv.z * du) / L > .447; } /* the wind's component toward the left of the tee-to-spot line, over 1 mph (wv: x = u, z = -v) */
function h2wHeld() { const H = G.h2w; return !!(HUNT2_WIND_RIGHT && H && H.ball === G.ball && H.u === G.dir.u && H.v === G.dir.v && H.D === G.D && H.club === G.club && H.mode === G.mode); } /* the caddie's held aim, untouched since */
function h2wLowHit(wv) { const pl = planShot(); perfectFlight(pl, wv); const spin = shotSpec(club(), G.mode, G.height, 1, G.D, G.Feff).spin * (pl.spinMul || 1), ws = pl.pfWs ?? 1, fl = PHYS.fly({ p: pl.p, yaw: pl.yaw + pl.yawc, launch: pl.launchL - .66 * (MODES[G.mode].risk || 1), spin, tilt: pl.tiltL, speed: pl.pfSp * (pl.speedMul || 1), wind: { x: wv.x * ws, z: wv.z * ws } }, groundHW); liftPts(fl.pts); return !!firstTreeHit(fl.pts); } /* HUNT2_WIND_RIGHT: the same perfect strike in the wind, launched at the low end launch() deals out even on a pure strike (0.66 deg down): does it clip a crown? (perfectFlight first: its speed and wind scale, memoised) */
function* h2wAimG(tp, ok) { /* HUNT2_WIND_RIGHT: -> true when the aim is held (the alt and the give-back are skipped) */
  const b = G.ball, d0 = { ...G.dir }, D0 = G.D, c0 = G.caddieTree, wv = caddieWv(), own = (u, v) => !AUGD || !AUGD.own || AUGD.own.some(q => inPB(u, v, q)), fw = (u, v) => lieAt(u, v) === 'fairway' && own(u, v), ring = (u, v, r, f) => [0, 1, 2, 3, 4, 5, 6, 7].every(k => f(u + Math.sin(k * .7854) * r, v + Math.cos(k * .7854) * r));
  const good = E => !E.tree && !E.wet && Math.hypot(E.u - tp.u, E.v - tp.v) < 6 && fw(E.u, E.v) && ring(E.u, E.v, 2, fw) && ring(E.u, E.v, 6, (u, v) => lieAt(u, v) !== 'sand'); /* on the spot's fairway: within 6 yds of it, 2 yds in from the edge (the fairway narrows past the spot), no sand within 6 yds */
  try { let aS = Math.atan2(d0.u, d0.v), DS = D0;
    if (!ok || G.caddieTree) { /* the check didn't get there: turn the aim toward the spot by the miss of the plan's own wind flight (already flown: only its roll is new) */
      const E = F3.slice ? yield* windEndG(wv) : windEnd(wv); yield; if (E.tree || E.wet) return false; /* no clear finish to steer from: as before */
      const da = Math.atan2(tp.u - b.u, tp.v - b.v) - Math.atan2(E.u - b.u, E.v - b.v); if (Math.abs(da) > .12) return false; /* (more than ~7 deg off: not this case) */
      aS += da; DS = D0 * Math.hypot(tp.u - b.u, tp.v - b.v) / (Math.hypot(E.u - b.u, E.v - b.v) || 1); }
    for (const dl of [.5, 0, 1]) { const a = aS - dl * Math.PI / 180; G.dir = { u: Math.sin(a), v: Math.cos(a) }; G.D = clamp(DS, dmin(), dmax()); yield* psG(); /* aS: the aim that holds the spot; 0.5 deg less of the allowance first (about 2 yds left of it, more room from the crowns its start line runs past), then all of it, then 1 deg less */
      const E2 = F3.slice ? yield* windEndG(wv) : windEnd(wv); yield; if (!good(E2)) continue; if (h2wLowHit(wv)) continue; yield; /* the finish on the spot's fairway, and the wind flight clear even launched a touch low */
      const T = targetUV(); if (underCrown(T.u, T.v)) continue; G.caddieTree = false; G.h2w = { ball: G.ball, u: G.dir.u, v: G.dir.v, D: G.D, club: G.club, mode: G.mode }; return true; } /* (the marker itself never under a crown) */
  } catch (e) {}
  G.dir = d0; G.D = D0; G.caddieTree = c0; return false; }
function* h2wRescueG(tp, F) { /* HUNT2_WIND_RIGHT (main, 17 Nov: the same left-wind problem): no aim held the spot, and a perfect strike of the plan as it now stands, in the wind, ends in a tree or OB (v401: the 3 woods at 8-14 mph, most golfers in a left-and-into wind). Then the first clear one of: the 200 alt with this club, then (only while the caddie sets the shot up: a club you pick is never changed) one, two, three clubs shorter down the left (at the alt, or onto the fairway at its reach). Clear: a perfect strike in the wind clear of every crown (launched a touch low too), finishing out of the trees, water and OB, the marker not under a crown. None: as before */
  const wv = caddieWv(), bad = E => E.tree || E.wet || lieAt(E.u, E.v) === 'trees', a = tp.alt; if (!a) return false;
  const E0 = F3.slice ? yield* windEndG(wv) : windEnd(wv); yield; if (!bad(E0)) return false; /* (the usual case: one roll of a flight already flown) */
  const s0 = { club: G.club, mode: G.mode, Feff: G.Feff, dir: G.dir, D: G.D, ct: G.caddieTree, tp: G.teePlan ? { ...G.teePlan } : null };
  const clear = function* () { yield* psG(); const E = F3.slice ? yield* windEndG(wv) : windEnd(wv); yield; if (bad(E) || h2wLowHit(wv)) return null; const T = targetUV(); return underCrown(T.u, T.v) ? null : E; };
  const take = E => { G.caddieTree = false; if (G.teePlan) { G.teePlan.club = G.club; G.teePlan.yd = G.club === s0.club ? a.yd : Math.round(Math.hypot(E.u - G.ball.u, E.v - G.ball.v) / 5) * 5; G.teePlan.bunker = false; } let red = false; try { red = !!planShot().tree; } catch (e) {} if (red) G.h2w = { ball: G.ball, u: G.dir.u, v: G.dir.v, D: G.D, club: G.club, mode: G.mode }; return true; }; /* (a calm line over the crowns is held like the right aim: white, no punch) */
  const plan = function* (Fc) { const T = yield* teePlanLandG(a, Fc), b = G.ball, du = T.u - b.u, dv = T.v - b.v, L = Math.hypot(du, dv) || 1; G.dir = { u: du / L, v: dv / L }; G.D = clamp(L, dmin(), Fc); yield* caddieFitG(false); yield* teePlanCheckG(a); return yield* clear(); };
  try { let E = yield* plan(F); if (E) return take(E);
    if (G.h2wB === G.ball) for (let i = s0.club + 1; i <= s0.club + 3 && i < CLUBS.length; i++) { if (!modeAllowed('full', i)) continue; G.club = i; G.mode = 'full'; applyModeTempo(); G.Feff = meterTop(i, 'full'); E = yield* plan(dmax()); if (E) return take(E); }
  } catch (e) {}
  G.club = s0.club; G.mode = s0.mode; applyModeTempo(); G.Feff = s0.Feff; G.dir = s0.dir; G.D = s0.D; G.caddieTree = s0.ct; G.teePlan = s0.tp; return false; }
const TEE_DRIVER_MORE = true; /* Neil 11-22 (OslerBrook 4, a 433-yd dogleg: Piggy got a 3 wood, though a driver can finish safely in the fairway at the corner, as Sean's, Darren's and Neil's do): the driver gets four of this hole's safe spots (was two: only its two farthest, both past the corner in the fescue, were tried before the 3 wood), so a driver that can finish safe anywhere in its reach is kept; the lay-up still comes when none can (false = as v548) */
const TEE_FINISH = true; /* ROLLBACK: false -> as v404. Neil (17 Nov 08:57): "Can we check that on every hole? That we give good initial aim. Doesn't always need to be max driver." Off the tee the caddie fitted only where the ball LANDS: on Hunt 1 and 7 the driver's run-out took half the field through the end of the fairway, on Augusta 13 the long hitters' line to the dogleg's corner ran through the crowns, on Augusta 3, 1 and 18 it ran back or drifted into a fairway bunker, on Hunt 2 a little launch scatter clipped the corner crown (the calm check passed). With it on, once the caddie has set up a tee shot (a club or shot type you pick is never changed), it checks the default: a perfect strike in the shown wind (the fit's own flight) must FINISH on this hole's fairway 2.5 yds in from the edge, still on it 8 yds back and 5 on along its run-out, no sand within 4 yds (a par 3: on this green, 1.5 in); the calm tracer must be white (Hunt 2 in a left-pushing wind: a red calm line is held white, as HUNT2_WIND_RIGHT does); and the same strike launched at the ends and middles of the scatter launch() deals out even on a pure strike (0.7 and 0.35 deg high and low) must clear every crown. Two shortcuts keep it cheap: when every spot the run-out can reach is safe the roll isn't flown, and when no crown is within 4 yds of the flight's ground track the scatter flights aren't. Most defaults pass and that is all it costs. When it fails: a par 3 is refitted so the finish, not the landing, sits on the pin (else the middle of the green); a par 4/5 tries finish-first lay-ups: Hunt 2 and 8 first try Neil's own spots (225/200, 220) with the plan's club and up to three shorter, then, like every other hole, this hole's safe fairway spots (cached per hole: arcs 150-310 yds out), two per club in its reach, the driver first. Each is landed short by the club's run-out, fitted in the wind (as caddieCarryG fits, warm-started from the last fit's allowance), refitted once by the finish's miss, and checked the same way; at most 7 (Hunt 2/8: 8). The first that passes wins (the longest club, the farthest spot); none: the one that finishes in the best lie if it beats the default by a class with a white line and clear of the crowns under scatter, else the default as before. No randomness (MP rooms stay in step) */
const TA = { S: null }, TA_ROLL = [20, 17, 15, 13, 11, 10]; /* TA_ROLL: a rough guide to each club's run-out relative to the default's measured one (the refit measures the real one) */
const taOwn = (u, v) => !AUGD || !AUGD.own || AUGD.own.some(q => inPB(u, v, q));
const taGood = (u, v, p3) => { const l = lieAt(u, v); return l === 'green' || l === 'fringe' ? Math.hypot(u - PIN.u, v - PIN.v) < 45 : !p3 && l === 'fairway' && taOwn(u, v); }; /* (green/fringe: this hole's, near its pin) */
const taRing = (u, v, r, f) => { for (let k = 0; k < 8; k++) if (!f(u + Math.sin(k * .7854) * r, v + Math.cos(k * .7854) * r)) return false; return true; };
const taRun = (E, r) => { if (E.lu == null) return true; const du = E.u - E.lu, dv = E.v - E.lv, L = Math.hypot(du, dv); if (L < .5) return true; const p3 = HOLE.par === 3; for (const k of [-r * 1.6, r]) { const u = E.u + du / L * k, v = E.v + dv / L * k; if (!taGood(u, v, p3) || lieAt(u, v) === 'sand') return false; } return true; }; /* r yds back and on along the run-out are still on it (the launch scatter moves the finish along the line more than across it) */
const taSafe = (u, v, p3, m) => taGood(u, v, p3) && taRing(u, v, m, (a, c) => taGood(a, c, p3)) && taRing(u, v, m + 1.5, (a, c) => lieAt(a, c) !== 'sand') && !underCrown(u, v, 1);
function taCls(E, p3) { if (!E || E.tree) return 4; if (E.wet) return 5; if (E.est) return 0; if (taSafe(E.u, E.v, p3, p3 ? 1.5 : 2.5) && taRun(E, p3 ? 3 : 5)) return 0; if (taGood(E.u, E.v, p3)) return 1; const l = lieAt(E.u, E.v); return l === 'rough' || l === 'fairway' || (PINE_ROUGH && l === 'pine') ? 2 : 3; } /* 0 safe, 1 on it near the edge, 2 rough (or short of a par 3's green), 3 sand/deep/pine/fescue, 4 trees, 5 water/OB */
function* taVarHitG(wv, dl) { const pl = planShot(); perfectFlight(pl, wv); yield; const spin = shotSpec(club(), G.mode, G.height, 1, G.D, G.Feff).spin * (pl.spinMul || 1), ws = pl.pfWs ?? 1, fl = PHYS.fly({ p: pl.p, yaw: pl.yaw + pl.yawc, launch: pl.launchL + dl * (MODES[G.mode].risk || 1), spin, tilt: pl.tiltL, speed: pl.pfSp * (pl.speedMul || 1), ...(wv ? { wind: { x: wv.x * ws, z: wv.z * ws } } : {}) }, groundHW); yield; liftPts(fl.pts); return !!(yield* fthG(fl.pts)); } /* (pauses: a sliced setup keeps each piece short) */ /* the perfect strike in the wind launched dl deg higher/lower (as h2wLowHit): does it clip a crown? */
function* taEndG(wv, p3) { /* windEnd, but when every spot the run-out can reach is safe (from 10 yds behind the landing to 45 on, 3.5 either side: a par 3's green 25 on, 2 either side) the roll isn't needed: the finish is called safe, put 20 yds on */
  const pl = planShot(), c = G.caddieFl, re = c && c.pl === pl && c.wk === wvKey(wv), fl = re ? c.fl : perfectFlight(pl, wv); if (CADDIE_FAST5 && !re && p5(fl.pts.length * 4)) yield; if (re ? c.tree : (yield* fthG(fl.pts))) return { tree: true };
  const A = fl.pts[fl.pts.length - 1], hl = Math.hypot(fl.v.x, fl.v.z) || 1, hu = fl.v.x / hl, hv = -fl.v.z / hl, R = p3 ? 25 : 45, W = p3 ? 2 : 3.5; let ok = true;
  for (let s = -10; s <= R && ok; s += 5) for (const w of [-W, 0, W]) { if (!taGood(A.x + hu * s + hv * w, -A.z + hv * s - hu * w, p3)) { ok = false; break; } } /* (taGood is fairway, green or fringe only: never sand) */
  if (ok) return { u: A.x + hu * 20 * (p3 ? .4 : 1), v: -A.z + hv * 20 * (p3 ? .4 : 1), lu: A.x, lv: -A.z, est: true };
  return F3.slice ? yield* windEndG(wv) : windEnd(wv); }
function taClear2D(pts) { /* no crown within 4 yds of the flight's ground track (plus its own reach): no launch angle can reach one, and the launch scatter's sideways drift is well inside that, so its flights needn't be flown */
  let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const a of pts) { u0 = Math.min(u0, a.x); u1 = Math.max(u1, a.x); v0 = Math.min(v0, -a.z); v1 = Math.max(v1, -a.z); }
  for (const t of TREES) { const R = (t.rh || t.r * 1.6) + 4.3; if (t.u < u0 - R || t.u > u1 + R || t.v < v0 - R || t.v > v1 + R) continue;
    for (let i0 = 0; i0 < pts.length - 1; i0 += 8) { const a = pts[i0], q = pts[Math.min(i0 + 8, pts.length - 1)], ax = a.x, av = -a.z, bx = q.x - ax, bv = -q.z - av, L2 = bx * bx + bv * bv, k = L2 > 1e-9 ? clamp(((t.u - ax) * bx + (t.v - av) * bv) / L2, 0, 1) : 0; if (Math.hypot(t.u - ax - bx * k, t.v - av - bv * k) < R) return false; } }
  return true; }
function* taCheckG(wv, p3, redOk) { /* -> { s: taCls of the finish (3.5 for a red calm line; a crown clipped by the launch scatter: 1.5 for a safe finish, else 2 worse), E, red }. redOk: a red calm line is allowed (Hunt 2 in a left-pushing wind, as HUNT2_WIND_RIGHT holds it) */
  let red = false; yield* ptG(); try { red = !!planShot().tree && !(HUNT2_WIND_RIGHT && h2wHeld()); } catch (e) { return { s: 9 }; } yield;
  const E = yield* taEndG(wv, p3); yield; let s = Math.max(taCls(E, p3), red && !redOk ? 3.5 : 0); if (s >= 3) return { s, E, red };
  let hit = false; try { if (!taClear2D(perfectFlight(planShot(), wv).pts)) { for (const dl of [-.7, .7, -.35, .35]) { hit = yield* taVarHitG(wv, dl); yield; if (hit) break; } /* (both ends and halfway: a crown near the landing can catch the middle of the range and miss both ends) */ } } catch (e) {}
  if (hit) s = s ? s + 2 : 1.5; return { s, E, red, hit }; }
function* taSpotsG() { /* the safe fairway spots from this ball (cached per hole, pin and ball): along arcs 150-310 yds out, +-50 deg of the pin's line, the middle of each run of safe fairway (3 yds in, no sand within 4.5, no crown over it) at least 5 yds wide */
  const b = G.ball, c = TA.S; if (c && c.H === HOLE && c.T === TREES && c.A === AUGD && c.bu === b.u && c.bv === b.v && c.pu === PIN.u && c.pv === PIN.v) return c.S;
  const a0 = Math.atan2(PIN.u - b.u, PIN.v - b.v), pd = pinDist(), st = .6 * Math.PI / 180, S = [];
  for (let R = 150; R <= Math.min(310, pd - 25); R += 6) { yield; let run = null;
    for (let k = -84; k <= 85; k++) { if (k % 20 === 0) yield; const a = a0 + k * st, on = k <= 84 && taSafe(b.u + Math.sin(a) * R, b.v + Math.cos(a) * R, false, 3);
      if (on) { if (!run) run = { lo: a, hi: a }; else run.hi = a; }
      else if (run) { const w = (run.hi - run.lo) * R, m = (run.lo + run.hi) / 2; if (w >= 5) S.push({ u: b.u + Math.sin(m) * R, v: b.v + Math.cos(m) * R, R, w }); run = null; } } }
  S.sort((x, y) => y.R - x.R || y.w - x.w); TA.S = { H: HOLE, T: TREES, A: AUGD, bu: b.u, bv: b.v, pu: PIN.u, pv: PIN.v, S }; return S; }
const TREE_MARGIN_ON = false;
/* tm582: measured on 720 tee setups, it turns the aim on ~5% of them (Osler 4 Neil calm: 3 deg left) but real and wild strikes hit no fewer trees and find ~1 pt fewer fairways where it acts: off until Neil asks for it */ __SP.TREE_MARGIN = () => (TREE_MARGIN_ON && { deg: 6, lv: [1, .75, .5], near: 120, step: .5, max: 6, sd: 2.5, fw: .01 }); /* Neil 11-24 (Osler 4: "tee caddie aimed me dangerously close to tree on right"): the tee aim only had to clear the crowns for a perfect strike (and its launch height scatter), so on Osler 4 the driver line passed ~4.7 yds from the crown of the tree beside the tee: a start line just 4 deg right clipped it. With it on, once the tee shot is set up (a club or shot type you pick is never changed), the caddie also flies the perfect strike in the shown wind started deg degrees left and right (a push or pull) and, if either clips a crown in the first near yds (a tree by the tee or along the chute: the landing area's own trees are TEE_FINISH's business), it turns the aim away from that side in step-degree steps (at most max) while the shot still FINISHES as safely as before (TEE_FINISH's own check: this hole's fairway, in from the edge, no sand, a white tracer; a par 3: the green) as long as an ordinary miss is no less likely to stay on the fairway (the finish swung round the ball by -4..+4 deg, weighted as a spread of sd deg: this hole's fairway, a par 3's green; at most fw less than the default), and takes the aim with the most room (misses of deg, then 0.75 and 0.5 of it, clear of those crowns on both sides), the nearest one first. The landing area is never given up for it. false/null = as before */
const TEE_TURN = { step: .5, max: 8 }; /* Neil 11-24 (Osler 4, Sherbo in a 6 mph wind from 30 deg: the default driver line ran into the tree beside the tee, every strike, and TEE_FINISH's lay-ups found nothing better so it kept it): when the default tee shot's PERFECT strike in the shown wind ends in a tree (TEE_FINISH's own check), the caddie also turns the aim, step degrees at a time, alternately left and right, up to max, and takes the first line whose perfect strike clears every crown and finishes safe by TEE_FINISH's check (this hole's fairway in from the edge, no sand, a white tracer; a par 3: the green); if none is safe, the one that finishes in the best lie that isn't a tree, water or OB. Nothing changes when the default's perfect strike is clear. null = as before */
function* teeTurnG() { /* TEE_TURN: -> true when it turned the caddie's tee aim */
  const R = TEE_TURN; G.ttT = null; if (!R || G.lie !== 'tee' || !G.ball || G.modeManual || G.mode !== 'full' || !HOLE) return false;
  if (G.taOK && G.taOK === G.ball) return false; /* (TEE_FINISH just found this default safe) */ const wv = caddieWv(), p3 = HOLE.par === 3, r0 = yield* taCheckG(wv, p3, false); if (!(r0.E && r0.E.tree)) return false; /* (its perfect strike is clear: as before) */
  const d0 = G.dir, a0 = Math.atan2(d0.u, d0.v); let best = null;
  for (let k = 1; k * R.step <= R.max && !(best && best.r.s === 0); k++) for (const sg of [1, -1]) { const a = a0 + sg * k * R.step * Math.PI / 180; G.dir = { u: Math.sin(a), v: Math.cos(a) }; yield* psG(); const r = yield* taCheckG(wv, p3, false); if (!r.E || r.E.tree || r.s >= 4) continue; if (!best || r.s < best.r.s) best = { r, dir: G.dir, k: sg * k }; if (r.s === 0) break; }
  if (!best || best.r.s >= 3.5) { G.dir = d0; yield* psG(); G.ttT = { k: 0 }; return false; } /* (no clear line that's better than a tree: as before) */
  G.dir = best.dir; yield* psG(); G.caddieTree = false; G.ttT = { k: best.k * R.step, s: best.r.s }; return true; }
function* tmHitG(wv, dy) { /* TREE_MARGIN: the perfect strike in wind wv, started dy rad off the plan's line: does it clip a crown? */
  const pl = planShot(); perfectFlight(pl, wv); yield; const spin = shotSpec(club(), G.mode, G.height, 1, G.D, G.Feff).spin * (pl.spinMul || 1), ws = pl.pfWs ?? 1, fl = PHYS.fly({ p: pl.p, yaw: pl.yaw + pl.yawc + dy, launch: pl.launchL, spin, tilt: pl.tiltL, speed: pl.pfSp * (pl.speedMul || 1), ...(wv ? { wind: { x: wv.x * ws, z: wv.z * ws } } : {}) }, groundHW); yield; const b = G.ball, nr = TREE_MARGIN.near, pts = fl.pts.filter(q => Math.hypot(q.x - b.u, -q.z - b.v) <= nr + 2); liftPts(pts); return pts.length > 1 && !!(yield* fthG(pts)); } /* (only the first near yds of it) */
function* treeMarginG() { /* TREE_MARGIN: -> true when it turned the caddie's tee aim */
  const R = TREE_MARGIN; G.tmT = null; if (!R || G.lie !== 'tee' || !G.ball || G.modeManual || G.mode !== 'full' || !HOLE || (HUNT2_WIND_RIGHT && G.h2w)) return false;
  const wv = caddieWv(), p3 = HOLE.par === 3, n = R.lv.length, side = function* (sg) { for (let i = 0; i < n; i++) { if (!(yield* tmHitG(wv, sg * R.deg * R.lv[i] * Math.PI / 180))) return n - i; } return 0; }; /* room on one side: n = a miss of deg clears, ... 0 = even half of it clips */
  const lev = function* () { const a = yield* side(-1), b = yield* side(1); return { m: Math.min(a, b), a, b }; };
  const l0 = yield* lev(); if (l0.m >= n) return false; /* (both sides clear at deg: two flights, nothing to do) */
  const r0 = yield* taCheckG(wv, p3, false); if (r0.s >= 3) return false; const b = G.ball, fwp = E => { if (!E || E.tree || E.wet || E.u == null) return 0; const du = E.u - b.u, dv = E.v - b.v; let f = 0, W = 0; for (let k = -4; k <= 4; k++) { const a = k * Math.PI / 180, w = Math.exp(-k * k / (2 * R.sd * R.sd)), c = Math.cos(a), s = Math.sin(a); W += w; if (taGood(b.u + du * c + dv * s, b.v - du * s + dv * c, p3)) f += w; } return f / W; }, f0 = fwp(r0.E); /* (how likely an ordinary miss still finishes on it: the finish swung round the ball) */ /* (the default itself isn't safe: TEE_FINISH's call stands) */
  const d0 = G.dir, a0 = Math.atan2(d0.u, d0.v), y0 = planShot().yaw; let ys = 1; { G.dir = { u: Math.sin(a0 + .01), v: Math.cos(a0 + .01) }; yield* psG(); ys = Math.sign(planShot().yaw - y0) || 1; G.dir = d0; yield* psG(); } /* (which way the aim turns the launch) */
  const away = l0.a === l0.b ? [1, -1] : [(l0.a < l0.b ? 1 : -1) * ys]; let best = { m: l0.m, k: 0, dir: d0, a: l0.a, b: l0.b };
  for (const sg of away) for (let k = 1; k * R.step <= R.max; k++) { const a = a0 + sg * k * R.step * Math.PI / 180; G.dir = { u: Math.sin(a), v: Math.cos(a) }; yield* psG(); const r = yield* taCheckG(wv, p3, false); if (r.s > r0.s || r.red || fwp(r.E) < f0 - R.fw) break; /* (the finish got worse, or the line red: no further this way) */
    const l = yield* lev(); if (l.m > best.m) best = { m: l.m, k: sg * k, dir: G.dir, a: l.a, b: l.b }; if (l.m >= n) break; }
  G.tmT = { m0: l0.m, m: best.m, deg: best.k * R.step }; G.dir = best.dir; yield* psG(); if (!best.k) return false;
  G.caddieTree = false; return true; }
function* teeFinishG() { /* TEE_FINISH: -> true when it changed the caddie's default */
  if (!TEE_FINISH) return false; G.ta = null; G.taOK = null; if (G.lie !== 'tee' || !G.ball || G.modeManual || !HOLE || !(G.mode === 'full' || (G.mode === 'punch' && G.autoPunch))) return false;
  const p3 = HOLE.par === 3, wv = caddieWv(), b = G.ball, tp = HUNT_TEE_PLAN ? teePlan() : null, h2 = () => HUNT2_WIND_RIGHT && !!tp && h2wCase(tp); /* h2: Hunt 2 in a left-pushing wind: a red calm line is held there, as HUNT2_WIND_RIGHT does */
  const r0 = G.mode === 'full' ? yield* taCheckG(wv, p3, h2()) : { s: 6 }; if (r0.s === 0) { G.taOK = G.ball; /* (TEE_TURN: this default is safe, no need to look again) */ if (r0.red && !h2wHeld()) G.h2w = { ball: G.ball, u: G.dir.u, v: G.dir.v, D: G.D, club: G.club, mode: G.mode }; return false; } /* (an auto punch off the tee: a full swing that holds is better) (a red line that passes is Hunt 2's, held as HUNT2_WIND_RIGHT holds it) */
  const snap = () => ({ club: G.club, mode: G.mode, Feff: G.Feff, dir: G.dir, D: G.D, ct: G.caddieTree, fl: G.caddieFl, sh: G.caddieShort, lg: G.caddieLong, fitT: G.fitT });
  const put = q => { G.club = q.club; G.mode = q.mode; applyModeTempo(); G.Feff = q.Feff; G.dir = q.dir; G.D = q.D; G.caddieTree = q.ct; G.caddieFl = q.fl; G.caddieShort = q.sh; G.caddieLong = q.lg; G.fitT = q.fitT; };
  let K = null; /* K: the last fit's wind allowance (aim angle and length over the landing's), so the next fit starts near its answer */ if (r0.E && !r0.E.tree && r0.E.lu != null) { const T = targetUV(); K = { a: Math.atan2(T.u - b.u, T.v - b.v) - Math.atan2(r0.E.lu - b.u, r0.E.lv - b.v), k: G.D / (Math.hypot(r0.E.lu - b.u, r0.E.lv - b.v) || 1) }; } /* (the default's own allowance to start from) */
  const s0 = snap(), d0 = r0.E && !r0.E.tree ? Math.hypot(r0.E.u - b.u, r0.E.v - b.v) : 0; let best = null; const C = [];
  const aimAt = (T, D) => { const du = T.u - b.u, dv = T.v - b.v, L = Math.hypot(du, dv) || 1; G.dir = { u: du / L, v: dv / L }; G.D = clamp(D ?? L, dmin(), dmax()); };
  const fitL = function* (L) { /* as caddieCarryG's fit (fitTo): aim and length so a perfect strike in the shown wind LANDS on L, the aim at most 0.1 rad off L's line; warm-started from K, 3 flights at most (a 4th, the plain aim, when all three meet a tree) */
    const aT = Math.atan2(L.u - b.u, L.v - b.v), dT = Math.hypot(L.u - b.u, L.v - b.v); let a = clamp(aT + (K ? K.a : 0), aT - .1, aT + .1), D = dT * (K ? K.k : 1), bst = null;
    for (let k = 0; k < 4; k++) { if (k === 3) { if (!bst.th) break; a = aT; D = dT; } /* (all three into a tree: the plain aim at L too, as fitTo starts from) */ G.dir = { u: Math.sin(a), v: Math.cos(a) }; G.D = clamp(D, dmin(), dmax()); yield* psG(); try { PHYS.speedFromTable(tableCache.tbl, G.D); } catch (e) {} yield; /* (a new club's carry-table rows get a slice of their own) */ if (!wv) yield* ptG(); const pl = planShot(), fl = !wv && pl.pf ? pl.pf : perfectFlight(pl, wv); yield; const P = fl.pts[fl.pts.length - 1], eu = P.x, ev = -P.z, th = !!(yield* fthG(fl.pts)), e = Math.hypot(eu - L.u, ev - L.v) + (th ? 40 : 0); yield; /* (scored as fitTo scores: a tree +40) */
      if (!bst || e < bst.e) bst = { e, dir: G.dir, D: G.D, pl, fl, a, eu, ev, th }; const ed = Math.hypot(eu - b.u, ev - b.v); if (k === 3 || e < .5 || ed < .5) break; a = clamp(a + aT - Math.atan2(eu - b.u, ev - b.v), aT - .1, aT + .1); D = G.D * dT / ed; }
    G.dir = bst.dir; G.D = bst.D; K = { a: bst.a - Math.atan2(bst.eu - b.u, bst.ev - b.v), k: bst.D / (Math.hypot(bst.eu - b.u, bst.ev - b.v) || 1) }; G.caddieShort = G.caddieLong = false; G.caddieTree = bst.th; G.caddieFl = { pl: bst.pl, fl: bst.fl, tree: G.caddieTree, wk: wvKey(wv) }; }; /* (windEnd reuses this flight) */
  const refit = function* (r, S) { /* once more, landing moved by the finish's miss of S; the better of the two stays */
    if (r.s === 0 || (r.red && !h2()) || !r.E || r.E.tree || r.E.wet || r.E.lu == null || Math.hypot(r.E.u - S.u, r.E.v - S.v) < 3) return r; /* (a red line: moving the landing by the finish's miss won't clear it) */ const q = snap();
    yield* fitL({ u: r.E.lu + S.u - r.E.u, v: r.E.lv + S.v - r.E.v }); const r2 = yield* taCheckG(wv, p3, h2()); if (r2.s < r.s) return r2; put(q); return r; };
  const take = (r, i, S) => { const d = r.E && !r.E.tree && r.E.u != null ? Math.hypot(r.E.u - b.u, r.E.v - b.v) : 0; const c = { s: r.s, d, st: snap(), i, S, red: !!r.red, hit: !!r.hit }; if (!best || c.s < best.s || (c.s === best.s && c.d > best.d + 2)) best = c; return r.s === 0; };
  try {
    if (p3) { if (r0.E && !r0.E.tree && !r0.E.wet && !(DOWN_RUN && G.drun && G.drun.ball === b)) { /* (DOWN_RUN: its plan already puts the finish on the pin, weighed over a spread of strikes: a refit for the perfect one alone would undo that) */ let r = yield* refit(r0, { u: PIN.u, v: PIN.v }); if (r !== r0) take(r, G.club, null); if (r.s && GREEN && GREEN.c) { put(s0); r = yield* refit(r0, { u: GREEN.c[0], v: GREEN.c[1] }); if (r !== r0) take(r, G.club, null); } } } /* a par 3: the finish on the pin, else on the middle of the green */
    else {
      const c0 = G.mode === 'full' ? G.club : G.autoPunch.club, E0 = r0.E, rho0 = E0 && !E0.tree && E0.lu != null ? clamp(Math.hypot(E0.u - E0.lu, E0.v - E0.lv), 4, 40) : TA_ROLL[Math.min(c0, 5)];
      const clubs = []; for (let i = c0; i <= Math.min(c0 + 3, 5); i++) if (modeAllowed('full', i)) clubs.push(i); const rrOf = i => rho0 * TA_ROLL[Math.min(i, 5)] / TA_ROLL[Math.min(c0, 5)]; let n = 0; const cap = (tp ? 8 : 7) + (TEE_DRIVER_MORE ? 2 : 0);
      const run = function* (P) { for (const [i, S] of P) { if (n++ >= cap) return true; const R = Math.hypot(S.u - b.u, S.v - b.v), rr = rrOf(i); /* each: landed short of S by the run-out, fitted, checked, refitted once */
          G.club = i; G.mode = 'full'; applyModeTempo(); G.Feff = meterTop(i, 'full'); const L = Math.max(R - rr, 1); yield* fitL({ u: b.u + (S.u - b.u) * L / R, v: b.v + (S.v - b.v) * L / R });
          let r = yield* taCheckG(wv, false, h2()); r = yield* refit(r, S); C.push([i, Math.round(R), r.s]); if (take(r, i, S)) return true; } return false; };
      const P = []; if (tp) for (const i of clubs) for (const S of [tp, tp.alt]) if (S && !(i === c0 && G.mode === 'full' && S === tp)) P.push([i, S]); /* Neil's plan spots first, every club */
      if (!(yield* run(P))) { const spots = yield* taSpotsG(), P2 = []; for (const i of clubs) { const rr = rrOf(i), [lo, hi] = modeRange(i, 'full'); let m = 0, last = null; /* then this hole's own spots in each club's reach: two a club, the farthest first */
        for (const S of spots) { if (m >= (TEE_DRIVER_MORE && i === 0 ? 4 : 2)) break; const R = Math.hypot(S.u - b.u, S.v - b.v); if (R < lo * .92 + rr || R > hi * 1.1 + rr) continue; if (last && Math.abs(last.R - R) < 10 && Math.hypot(last.u - S.u, last.v - S.v) < 8) continue; last = { R, u: S.u, v: S.v }; m++; P2.push([i, S]); } }
        yield* run(P2); } }
  } catch (e) { teeFinishG.err = String(e); }
  teeFinishG.tr = C; /* (what it tried, for the tests) */
  if (best && (best.s === 0 || (best.s < r0.s - .4 && !best.hit && best.s < 3.5))) { /* (a fallback must be clear of the trees, launch scatter and all, with a white line) */ put(best.st); G.autoPunch = null; G.h2w = best.red && h2() ? { ball: G.ball, u: G.dir.u, v: G.dir.v, D: G.D, club: G.club, mode: G.mode } : null; /* (a red calm line on Hunt 2 in a left-pushing wind is held: white, no punch) */ const k = p3 ? 'p3' : best.i !== s0.club || s0.mode !== 'full' ? 'club' : 'aim'; G.ta = { k, ball: b, club: G.club, s: best.s, s0: r0.s, yd: Math.round(best.d / 5) * 5, say: !p3 && !tp && best.i > 0 && (s0.mode !== 'full' || s0.club === 0) && best.i !== s0.club };
    if (tp && G.teePlan) { G.teePlan.club = G.club; G.teePlan.yd = best.S && best.S.yd && best.i === s0.club ? best.S.yd : Math.round(best.d / 5) * 5; G.teePlan.bunker = !!(best.S && best.S.bunker && best.i === s0.club); }
    return true; }
  put(s0); G.ta = { k: 'keep', ball: b, club: G.club, s: r0.s, s0: r0.s }; return false; }
__SP.$3a81566c = () => { if (TEE_FINISH) { VOICE.neil.preLayupG = ['Driver brings trouble in. {club} to {Y}.', 'Leave the driver. {club}, find the short grass.', '{club} to {Y}. Nice and easy.', 'Short grass wins. {club} to {Y}.']; window.__TA = { get tr() { return teeFinishG.tr; }, get err() { return teeFinishG.err; }, spots: () => drainG(taSpotsG()), cls: (E, p3) => taCls(E, p3) }; }
}; /* TEE_FINISH: everyone falls back to these lines; test hook */
__SP.$03cfc5b5 = () => { if (HUNT_TEE_PLAN) window.__TP = { windEnd: () => windEnd(caddieWv()), plan: () => teePlan(), club: tp => teePlanClub(tp), TEE_PLAN, TP_ROLL, bunkers: () => BUNKERS, own: (u, v) => !!(AUGD && AUGD.own && AUGD.own.some(q => inPB(u, v, q))) };
}; /* test hook */
function pickClub() { return drainG(pickClubG()); }
const CADDIE_POW = true; /* CADDIE_POW (Neil 30 Nov 15:54-15:56, "does the caddie take into account player power?", then yes to "make the club choice use each golfer's own carries"): the club the caddie hands you is picked from this golfer's real carries (power level in), calm and in the wind. Before, power was on both sides of the sums and cancelled, so everyone got a Good hitter's club: a Great hitter at 150 got an eased 8 iron, not the 9. false = as v725 */
const cPow = () => CADDIE_POW ? att('pow') : 1;
function* pickClubG() {
  const pd = pinDist(), f = LIES[G.lie].f || 1;
  if (TEE_FINISH && G.lie === 'tee' && G.ta && G.ta.ball === G.ball) return G.ta.club; /* TEE_FINISH: the club the caddie's tee check settled on (the club sheet's caddie mark, a club tap's comment) */
  if (DOWN_RUN && G.drun && G.drun.ball === G.ball) return G.drun.club; /* DOWN_RUN: the club its run-out check settled on (the club sheet's caddie mark, a club tap's comment) */
  if (G.lie === 'tee' && pd > 215) { const tp = HUNT_TEE_PLAN && teePlan(); return tp ? teePlanClub(tp) : 0; } /* HUNT_TEE_PLAN: the lay-up club */
  const lo = FESCUE && G.lie === 'fescue' ? FESCUE_LONGEST : DRIVER_TEE_ONLY && G.lie !== 'tee' ? 1 : 0; /* FESCUE: never a wood; DRIVER_TEE_ONLY: no driver off the tee box */
  if (CLUB_WIND) { let c0 = G.lie === 'tee' ? 0 : Math.max(1, lo); for (let i = CLUBS.length - 1; i >= lo; i--) if (CLUBS[i].full * f * cPow() >= pd * .98) { c0 = i; break; } return yield* clubWindG(c0, lo, pd); } /* CLUB_WIND: the calm pick, then plays-like */
  for (let i = CLUBS.length - 1; i >= lo; i--) if (CLUBS[i].full * f * cPow() >= pd * .98) return i; // shortest club that reaches
  return G.lie === 'tee' ? 0 : Math.max(1, lo);
}
/* CLUB_WIND / PUNCH_CLUB: how far a perfect, full-power strike of club i in shot type m really carries from here towards T, in the wind on the HUD (as the fit sees it) and down onto a plane at T's height.
   Each club's calm launch speed (what the meter's top gives on the level) is found once (a few flights) and kept; then one flight per call. Returns { c: carry along the line, lat: drift right, C: the meter's top } */
__SP.PL = () => ({ sp: new Map(), memo: null });
function plWind() { try { const W = CADDIE_WIND ? (CADDIE_WIND_SHOWN ? (WSNAP || G.wind) : WIND.base) : null; if (W && W.mph > .5) return { x: Math.cos(W.ang) * W.mph * .447, z: -Math.sin(W.ang) * W.mph * .447 }; } catch (e) {} return null; } /* (the same wind caddieCarryG fits in) */
function plCarry(i, m, T, wv, real = false) { return drainG(plCarryG(i, m, T, wv, real)); }
function* plCarryG(i, m, T, wv, real = false) { /* real (PUNCH_CLUB): over the real ground (a low punch meets the slopes on the way), not onto the plane at T's height. (CADDIE_FAST3: a generator: pauses between its flights, with the club and shot type already handed back) */
  const b = G.ball, m0 = G.mode, c0 = G.club; let cl, C, s8, s1, tilt; G.mode = m; G.club = i; /* shotSpec and the curve read the shot type and club in hand: borrowed for the sums, put back below */
  try { cl = CLUBS[i]; C = modeRange(i, m)[1]; s8 = shotSpec(cl, m, 0, .8, C, C); s1 = shotSpec(cl, m, 0, 1, C, C); tilt = totalCurve() * TILT_PER_CURVE; } finally { G.mode = m0; G.club = c0; }
  { const P0 = { x: 0, y: 0, z: 0 };
    const k = [i, m, C, s8.launch.toFixed(3), s8.spin.toFixed(0), Math.round(tilt / 5)].join('|'); let S = PL.sp.get(k);
    if (!S) { let sp = 18 + C * .2, f0 = null, L = null; for (let j = 0; j < 6; j++) { if (F3.slice && j) yield; f0 = PHYS.fly({ p: P0, yaw: 0, launch: s8.launch, spin: s8.spin, tilt: Math.round(tilt / 5) * 5, speed: sp }, () => 0, 1 / 120); L = f0.pts[f0.pts.length - 1]; const c = Math.hypot(L.x, L.z); if (Math.abs(c - C) < .3 || c < 1) break; sp *= Math.pow(C / c, .8); } /* the speed the meter's top fires (as the carry table and launch's secant find it) */
      S = { sp, ws: windScale(f0, P0, m), yc: Math.atan2(L.x, -L.z) }; if (PL.sp.size > 300) PL.sp.clear(); PL.sp.set(k, S); } /* ws: launch()'s wind scale for this flight (WIND_SHAPE); yc: how far the curve takes it off line (the plan aims off by it) */
    if (F3.slice) yield; const tee = G.lie === 'tee', p = { x: b.u, y: groundHW(b.u, -b.v), z: -b.v }, aT = Math.atan2(T.u - b.u, T.v - b.v), d = { u: Math.sin(aT), v: Math.cos(aT) }, sl = tee ? { up: 0, side: 0 } : lieSlope(b.u, b.v, d), hT = groundHW(T.u, -T.v), yaw = aT - S.yc;
    const fl = PHYS.fly({ p, yaw, launch: Math.max(3, s8.launch + sl.up * .85), spin: s1.spin * (1 + sl.up * .02), tilt: tilt - sl.side * 2.2, speed: S.sp * (1 - sl.up * .006), ...(wv ? { wind: { x: wv.x * S.ws, z: wv.z * S.ws } } : {}) }, real ? groundHW : () => hT, 1 / 120), L = fl.pts[fl.pts.length - 1], dx = L.x - p.x, dz = L.z - p.z; /* the perfect strike (its stance's launch, spin, tilt and speed), as perfectFlight flies it */
    return { c: dx * d.u - dz * d.v, lat: dx * d.v + dz * d.u, C }; } }
function clubWind(c0, lo, pd) { return drainG(clubWindG(c0, lo, pd)); }
function* clubWindG(c0, lo, pd) { /* CLUB_WIND: the shortest club whose plays-like full carry reaches the pin (2-3 flights). Outside a setup (the club sheet's caddie mark, a club tap's comment) it answers what the setup picked */
  const b = G.ball, key = [b.u, b.v, PIN.u, PIN.v, G.lie, G.who, HOLE].join('|'); if (!WSNAP && PL.memo && PL.memo.k === key && PL.memo.h === HOLE) return PL.memo.c;
  const wv = plWind(), need = pd * .98 * (CADDIE_POW ? 1 : att('pow')), last = CLUBS.length - 1, /* need: as the calm rule (the club's listed carry x the lie reaches 98% of the way), so with no wind on level ground it picks what it always did; this golfer's power scales both sides */ P = new Map(), at = function* (i) { if (!P.has(i)) P.set(i, (yield* plCarryG(i, 'full', PIN, wv)).c); return P.get(i); };
  let c = c0; try {
    const r = (yield* at(c0)) / modeRange(c0, 'full')[1]; /* this club's plays-like / meter ratio: about the same for its neighbours */
    let j = lo; for (let i = last; i >= lo; i--) if (modeRange(i, 'full')[1] * r >= need) { j = i; break; } /* the likely club */
    for (let n = 0; n < 4; n++) { if ((yield* at(j)) < need) { if (j > lo) { j--; continue; } break; } /* short: one more club (at most 3-4 flights in all) */
      if (j < last && !P.has(j + 1) && modeRange(j + 1, 'full')[1] * (yield* at(j)) / modeRange(j, 'full')[1] >= need * .97) { if ((yield* at(j + 1)) >= need) { j++; continue; } } break; } /* it reaches: if one less might too (by this club's own ratio), fly it */
    c = j; } catch (e) { c = c0; }
  PL.memo = { k: key, h: HOLE, c, P }; return c; }
/* CLUB_WIND: autoAim aims at b + dir x D with D clamped to the club's calm range (and calls a pin past its top out of reach: a lay-up). A club picked on plays-like
   distance often has the pin outside that range (into the wind: past the pin; downwind: short of it), so the fit would land it there. When the club in hand is one
   clubWind flew from this spot and it reaches the pin plays-like but the calm range doesn't hold it, aim at the pin itself and let the fit (CADDIE_CARRY) find the meter yardage */
function cwPin() { const M = PL.memo, b = G.ball; if (!M || !M.P || !b || G.mode !== 'full' || G.lie === 'green' || (G.lie === 'tee' && HOLE.par !== 3) || M.h !== HOLE || M.k !== [b.u, b.v, PIN.u, PIN.v, G.lie, G.who, HOLE].join('|')) return false; /* (off a par 4/5 tee the tee plan and the dogleg rules aim it, as ever) */
  const pd = pinDist(); if (pd >= dmin() && pd <= dmax()) return false; if (!M.P.has(G.club)) { try { M.P.set(G.club, plCarry(G.club, 'full', PIN, plWind()).c); } catch (e) { return false; } } /* (one flight: a club the pick didn't fly, e.g. the fit's one-club step) */
  return M.P.get(G.club) >= pd * .98 * (CADDIE_POW ? 1 : att('pow')); }
function* cwAimG() { const b = G.ball, du = PIN.u - b.u, dv = PIN.v - b.v, L = Math.hypot(du, dv) || 1; G.dir = { u: du / L, v: dv / L }; G.D = L; /* the target is the pin (unclamped for the fit, which fits the meter yardage inside the club's range) */
  const fd0 = { ...G.dir }, fD0 = G.D; /* (CADDIE_TREE_SAFE, merged by main: the aim before the fit) */ yield* caddieFitG(true); const F = dmax(), lo = dmin(); if (G.D > F + .01) { G.caddieShort = true; G.upReach = false; } /* (UP_REACH: out of reach as before: the plain one-club step) */ else if (G.D < lo - .01) G.caddieLong = true; /* the fit couldn't beat the unclamped aim: even at the top of the range it's short (or at the bottom, long): CADDIE_CARRY's one-club step takes it from there */
  G.D = clamp(G.D, lo, F); if (G.fitT && G.fitT.ball === G.ball) G.fitT.D = G.D; if (CADDIE_TREE_SAFE) yield* treeSafeG(fd0, fD0, true); } /* (PUNCH_CLUB's record of what the fit left) (CADDIE_TREE_SAFE also guards these windy pin-aimed shots) */
/* Augusta's default landing spot: along the arc the club reaches, the stretch of fairway nearest the line the caddie would take, aimed at its middle;
   if none is in reach at full length, step it back (a lay-up) */
function augFairwayAimF(b, tu, tv, F) { return drainG(augFairwayAimFG(b, tu, tv, F)); }
function* augFairwayAimFG(b, tu, tv, F) { /* AIM_SAND (front nine): along the club's arc, the runs of this hole's own fairway that aren't sand (>= 10 yd wide); the one whose middle is nearest the hole's centre line, aimed at that middle; stepped back if none is in reach (a lay-up) */
  const a0 = Math.atan2(tu - b.u, tv - b.v), ok = (u, v) => AUGD.own.some(q => inPB(u, v, q)) && lieAt(u, v) !== 'sand', C = AUGD.CL, st = .5 * Math.PI / 180;
  const dCL = (u, v) => { let m = 1e9; for (let i = 1; i < C.length; i++) { const A = C[i - 1], B = C[i], bx = B[0] - A[0], by = B[1] - A[1], t = clamp(((u - A[0]) * bx + (v - A[1]) * by) / (bx * bx + by * by || 1), 0, 1); m = Math.min(m, Math.hypot(u - A[0] - bx * t, v - A[1] - by * t)); } return m; };
  for (let R = F; R >= F * .6; R -= F * .05) { if (F3.slice && R < F) yield; let best = null, run = null; /* (CADDIE_FAST3: a pause point per arc) */
    for (let k = -120; k <= 121; k++) { const a = a0 + k * st, on = k <= 120 && ok(b.u + Math.sin(a) * R, b.v + Math.cos(a) * R);
      if (on) { if (!run) run = { lo: a, hi: a }; else run.hi = a; }
      else if (run) { const m = (run.lo + run.hi) / 2, w = (run.hi - run.lo) * R, u = b.u + Math.sin(m) * R, v = b.v + Math.cos(m) * R, d = dCL(u, v); if (w >= 10 && (!best || d < best.d)) best = { u, v, d }; run = null; } }
    if (best) return best; }
  return null; }
function augFairwayAim(b, tu, tv, F) { return drainG(augFairwayAimG(b, tu, tv, F)); }
function* augFairwayAimG(b, tu, tv, F) {
  if (AIM_SAND && AUG_FRONT && HOLE.n < 10) { const f = yield* augFairwayAimFG(b, tu, tv, F); if (f) return f; } /* AIM_SAND: the front nine's own rule (above) */
  const a0 = Math.atan2(tu - b.u, tv - b.v), on = (u, v) => AUGD.own.some(q => inPB(u, v, q)); /* this hole's own fairway */
  for (let R = F; R >= F * .6; R -= F * .05) { if (F3.slice) yield; let best = null; /* (CADDIE_FAST3: a pause point per arc) */
    for (let s = -1; s <= 1; s += 2) for (let k = 0; k <= 120; k++) { const a = a0 + s * k * .5 * Math.PI / 180; if (!on(b.u + Math.sin(a) * R, b.v + Math.cos(a) * R)) continue;
      let lo = a, hi = a; while (hi - a < .9 && on(b.u + Math.sin(hi + .004) * R, b.v + Math.cos(hi + .004) * R)) hi += .004; while (a - lo < .9 && on(b.u + Math.sin(lo - .004) * R, b.v + Math.cos(lo - .004) * R)) lo -= .004;
      const m = (lo + hi) / 2, w = (hi - lo) * R; if (w >= 8 && (!best || k < best.k)) best = { k, u: b.u + Math.sin(m) * R, v: b.v + Math.cos(m) * R }; break; }
    if (best) return best; }
  return null; }
function* autoAimG() {
  const b = G.ball, F = dmax(), pd = pinDist(); let tu, tv; const tp = HUNT_TEE_PLAN && G.club > 0 && G.mode !== 'putt' ? teePlan() : null; if (HUNT_TEE_PLAN) G.teePlan = null; if (HUNT2_WIND_RIGHT) G.h2w = null;
  if (tp) { const T = yield* teePlanLandG(tp, F); tu = T.u; tv = T.v; G.teePlan = { n: HOLE.n, club: G.club, yd: tp.yd, bunker: !!tp.bunker }; } /* HUNT_TEE_PLAN: the lay-up's landing spot (any club but the driver) */
  else if (pd <= F * 1.0 || (PF2X.reach && (isChip() || (CHIP_FIT && G.mode === 'sand')) && G.lie !== 'tee' && pd <= F * 1.6)) { /* (CHIP_FIT: a greenside splash past the meter's top lands short and runs up too: at the pin, not a lay-up) */ tu = PIN.u; tv = PIN.v; if (pd > F) G.pfT = true; /* PITCH_FIT2: a pitch lands short and runs up: past the meter's top (a bad lie's shorter range) is still at the pin */
    if (AUGD && G.lie === 'tee' && HOLE.par >= 4 && pd > F * .8) { const hit = (u, v) => { const lz = lieAt(u, v); return lz === 'ob' || lz === 'water' || TREES.some(t => Math.abs(t.u - u) < t.r && Math.abs(t.v - v) < t.r && Math.hypot(t.u - u, t.v - v) < t.r * .85); }, clear = (a, R) => { const su = Math.sin(a), sv = Math.cos(a); for (let s = 25; s < R - 4; s += 2) if (hit(b.u + su * s, b.v + sv * s)) return false; return true; }, a0 = Math.atan2(PIN.u - b.u, PIN.v - b.v); /* a par 4 whose pin is just in reach (Hunt 8's dogleg): if the straight line crosses trees, OB or water, take the middle of the widest clear window onto this hole's own fairway, a little short so it stays on it */
      if (!clear(a0, pd - 12)) { const on = (u, v) => AUGD.own.some(q => inPB(u, v, q)); let pick = null;
        for (let R = F * .88; R >= F * .68 && !pick; R -= F * .04) { if (F3.slice) yield; /* (CADDIE_FAST3) */ let run = null, best = null; for (let k = -80; k <= 81; k++) { const a = a0 + k * .5 * Math.PI / 180, ok = k <= 80 && on(b.u + Math.sin(a) * R, b.v + Math.cos(a) * R) && on(b.u + Math.sin(a) * (R + 12), b.v + Math.cos(a) * (R + 12)) && clear(a, R); /* lands on it and is still on it after the roll */ if (ok) { if (!run) run = { lo: a, hi: a }; else run.hi = a; } else if (run) { const w = run.hi - run.lo, m = (run.lo + run.hi) / 2; if (w * R >= 6 && (!best || w > best.w + .02 || (Math.abs(w - best.w) <= .02 && Math.abs(m - a0) < Math.abs(best.m - a0)))) best = { w, m }; run = null; } }
          if (best) pick = { u: b.u + Math.sin(best.m) * R, v: b.v + Math.cos(best.m) * R }; }
        if (pick) { tu = pick.u; tv = pick.v; } } } }
  else { let best = null; for (let v = Math.max(b.v, 0); v <= PIN.v + 10; v += .25) { const u = centerU(v); if (Math.hypot(u - b.u, v - b.v) >= F) { best = { u, v }; break; } } if (!best) best = PIN; tu = best.u; tv = best.v;
    if (AUGD) { const fw = F3.slice ? yield* augFairwayAimG(b, tu, tv, F) : augFairwayAim(b, tu, tv, F); if (fw) { tu = fw.u; tv = fw.v; } } } /* Augusta: land it on the fairway, not across a dogleg's trees */
  const du = tu - b.u, dv = tv - b.v, L = Math.hypot(du, dv) || 1; G.dir = { u: du / L, v: dv / L }; G.D = pd <= F || tp ? clamp(L, dmin(), F) : F; /* (HUNT_TEE_PLAN: the lay-up's own length) (L is the fairway spot's distance when the dogleg rule moved it) */
  const fd0 = { ...G.dir }, fD0 = G.D; /* (CADDIE_TREE_SAFE: the aim before the fit) */
  if (CADDIE_ELEV || AIM_ROLLFIT) yield* caddieFitG(tu === PIN.u && tv === PIN.v);
  const tpOk = tp && CADDIE_CARRY ? yield* teePlanCheckG(tp) : true; /* HUNT_TEE_PLAN: the finish, in the wind */
  const h2w = tp && CADDIE_CARRY && h2wCase(tp) ? yield* h2wAimG(tp, tpOk) : false; /* HUNT2_WIND_RIGHT: Hunt 2 in a left-pushing wind: the aim that holds the spot, kept */
  if (tp && tp.alt && CADDIE_CARRY && !h2w) yield* teePlanAltG(tp, F, !tpOk); /* HUNT_TEE_PLAN: the line clips a tree: the shorter lay-up, if it's clear */
  if (CADDIE_TREE_SAFE && (CADDIE_ELEV || AIM_ROLLFIT) && !h2w) yield* treeSafeG(fd0, fD0, tu === PIN.u && tv === PIN.v);
  if (tp && CADDIE_CARRY && !h2w && h2wCase(tp)) yield* h2wRescueG(tp, F); /* HUNT2_WIND_RIGHT: still into the trees or OB in the wind: the alt, then a shorter club down the left */
}
function autoAim() { return runG(autoAimG()); }
/* AIM_SAFE: is the current plan wet? Aimed at OB/water, planned to fly onto it, a perfect strike finishing in it, or, across what this lie
   does to a good strike (its short end, a touch higher or lower), a tree knocking it down into it (a crown hanging over the white stakes) */
function* caddieWetG() {
  const W = l => l === 'water' || l === 'ob', T = targetUV(); if (W(lieAt(T.u, T.v))) return true;
  const e0 = F3.slice ? yield* caddieEndG() : caddieEnd(); yield; if (W(e0.lie) || W(e0.landLie) || (e0.tree && W(e0.flyLie))) return true;
  const L = LIES[G.lie] || {}, rr = L.r && G.mode !== 'sand' ? L.r / L.f : 0, V = [[1, .96], [1, 1.04]]; if (rr) V.push([1 - rr / 2, 1], [1 - rr, 1], [1 - rr / 2, .96], [1 - rr / 2, 1.04]);
  if (F3.memo && !treesNearWet()) return false; /* CADDIE_FAST3: on this hole no tree can knock a ball onto water or OB, so these looks can't find one */
  for (const [cf, lm] of V) { const e = F3.slice ? yield* caddieEndG(cf, lm, CADDIE_FAST) : caddieEnd(cf, lm, CADDIE_FAST); yield; if (e.tree && W(e.lie)) return true; } return false; } /* CADDIE_FAST: only a tree knock-down counts here, so these stop after the tree test */
function caddieWet() { return runG(caddieWetG()); }
__SP._wetT = () => (new WeakMap());
function treesNearWet() { /* CADDIE_FAST3: could a tree knock a ball down onto water or OB anywhere on this hole? false only when it provably can't: a knock-down lands within the tree's hit reach + 2.5 yds of its trunk, and every water/OB lie needs the point inside that outline's box (traced holes with no bluff or hazard function); else true (look as before) */
  const T = TREES, A = AUGD; let c = _wetT.get(T); if (c && c.A === A) return c.v; let v = true;
  if (A && !A.bluff && !A.haz && Array.isArray(A.water) && Array.isArray(A.ob)) { const Q = A.water.concat(A.ob); v = T.some(t => { const r = (t.rh || t.r * 1.6) + .3 + 2.5 + .05; return Q.some(q => q.b[0] <= t.u + r && q.b[1] >= t.u - r && q.b[2] <= t.v + r && q.b[3] >= t.v - r); }); }
  _wetT.set(T, { A, v }); return v; } /* CADDIE_FAST2: the generator (yield = a point where a sliced setup may pause), run straight through */
/* AIM_SAFE: the default must not finish wet when a dry option exists */
function* aimSafeG() {
  if (G.lie === 'tee' || G.lie === 'green' || G.mode === 'putt') return false;
  const wet = E => E.lie === 'water' || E.lie === 'ob'; try { if (!(yield* caddieWetG())) return false; } catch (e) { return false; }
  const b = G.ball, m0 = G.mode, c0 = G.club, d0 = { ...G.dir }, D0 = G.D, F0 = G.Feff, aP = Math.atan2(PIN.u - b.u, PIN.v - b.v), PEN = { fairway: 0, green: 0, fringe: 0, rough: 12, pine: 18, deep: 20, fescue: 24, sand: 25, trees: 25 }; /* (fescue: FESCUE) */
  const put = (m, c, a, D) => { G.mode = m; G.club = c; applyModeTempo(); G.Feff = meterTop(c, m); G.dir = { u: Math.sin(a), v: Math.cos(a) }; G.D = clamp(D, dmin(), dmax()); };
  const opts = [[m0, c0]]; if (m0 !== 'punch' && m0 !== 'sand' && m0 !== 'chip') opts.push(['punch', modeAllowed('punch', c0) ? c0 : 7]);
  if (AIM_GO && (m0 === 'full' || m0 === 'power') && G.lie !== 'fescue') { try { const pdist = Math.hypot(PIN.u - b.u, PIN.v - b.v); for (const c of [c0 - 1, c0 - 2]) { if (c < 1 || !modeAllowed(m0, c)) continue; put(m0, c, aP, pdist); yield* psG(); const e = F3.slice ? yield* caddieEndG() : caddieEnd(); yield; if (wet(e) || Math.hypot(e.u - PIN.u, e.v - PIN.v) > 25) continue; if (!(yield* caddieWetG())) { return true; } } } catch (e) {} put(m0, c0, Math.atan2(d0.u, d0.v), D0); } /* AIM_GO (Neil 30 Nov 22:02, Augusta 15's second shot: "I could have easily gotten there in two but it aimed me way right"): the club picked to just reach the pin (98% of the distance, plays-like) could finish short in the pond, and AIM_SAFE then swung the same club 15 degrees right to a lay-up. Before laying up it now tries one, then two, more club at the pin itself (the meter fit to the pin's distance); if a perfect strike finishes dry within 25 yds of the pin and stays dry across the strike's range, that's the plan. Only from a full or power swing, never a wood from fescue, never the driver off the deck. false = as v738 */
  let best = null; const C = [];
  try { for (let o = -120; o <= 120; o += 15) for (const [m, c] of opts) for (const k of [1, .6]) { const a = aP + o * Math.PI / 180; put(m, c, a, (m === m0 ? D0 : dmax()) * k); if (k < 1 && G.D <= dmin() + .01) continue;
      yield* psG(); const e = F3.slice ? yield* caddieEndG() : caddieEnd(); yield; if (wet(e)) continue; C.push({ m, c, a, D: G.D, s: Math.hypot(e.u - PIN.u, e.v - PIN.v) + (PEN[e.lie] ?? 15) + (e.tree ? 20 : 0) }); }
    C.sort((x, y) => x.s - y.s); for (const q of C) { put(q.m, q.c, q.a, q.D); if (!(yield* caddieWetG())) { best = q; break; } } } catch (e) { best = null; } /* ranked on a perfect strike, then the best one that stays dry across the lie's range */
  if (best) { put(best.m, best.c, best.a, best.D); return true; }
  G.mode = m0; G.club = c0; applyModeTempo(); G.Feff = F0; G.dir = d0; G.D = D0; return false; }
function aimSafe() { return runG(aimSafeG()); }
function shortWarn() { /* CADDIE_SHORT_WARN: clear line, but the lie's short end clips a tree */
  if (!['rough', 'deep', 'pine', 'fescue'].includes(G.lie) || G.mode === 'putt' || G.mode === 'sand') return false;
  try { if (planShot().tree) return false; const L = LIES[G.lie], rr = L.r / L.f; return !!caddieEnd(1 - rr, 1, true).tree; } catch (e) { return false; } }
/* AUTO_PUNCH: the line clips a tree: a punch to the same target, if one gets under it. Returns true when it switched */
function* autoPunchG(say = false) {
  if (!G.ball || G.modeManual || G.mode === 'punch' || G.mode === 'putt' || G.mode === 'sand' || G.lie === 'green') return false;
  yield* ptG(); try { if (!planShot().tree) return false; } catch (e) { return false; }
  if (HUNT2_WIND_RIGHT && h2wHeld()) return false; /* HUNT2_WIND_RIGHT: the calm line clips the corner, the wind flight doesn't */
  const m0 = G.mode, c0 = G.club, F0 = G.Feff, D = G.D;
  if (PUNCH_CLUB && !say && (yield* punchClubG(m0, c0))) return true; /* PUNCH_CLUB: sized for the punch's own flight (else as before, below) */
  for (let i = CLUBS.length - 1; i >= 0; i--) { if (!modeAllowed('punch', i)) continue; const [lo, hi] = modeRange(i, 'punch'); if (D < lo - .01 || D > hi + .01) continue;
    G.mode = 'punch'; G.club = i; applyModeTempo(); G.Feff = meterTop(i, 'punch'); yield* psG(); yield* ptG(); let clear = false; try { clear = !planShot().tree; } catch (e) {} yield;
    if (clear) { G.autoPunch = { mode: m0, club: c0 }; tracerDirty = true; if (say) AV.say(line('autoPunch'), { mood: 'neutral', force: true }); return true; } }
  G.mode = m0; G.club = c0; applyModeTempo(); G.Feff = F0; G.D = D; return false; }
function autoPunch(say = false) { return runG(autoPunchG(say)); }
function* punchClubG(m0, c0) { /* PUNCH_CLUB: the most lofted club whose punch, in the wind and over the real ground (plCarry), reaches the spot the fit aimed at with a clear line; then a short fit of that punch (as caddieCarryG fits: a perfect strike in the shown wind lands on the spot), kept while its line stays clear. If no punch gets there, the clear one that gets nearest (the longest reach first, fitted the same way) */
  const T = G.fitT, b = G.ball, tr = punchClubG.tr = []; if (!T || T.ball !== b || T.dir !== G.dir || T.D !== G.D || T.club !== G.club || T.mode !== G.mode) { tr.push('stale'); return false; } /* (tr: what it tried, for the tests) */ /* only straight after the fit (not after a tree escape or AIM_SAFE moved it) */
  const F0 = G.Feff, d0 = G.dir, D0 = G.D, wv = plWind(), aT = Math.atan2(T.u - b.u, T.v - b.v), dT = Math.hypot(T.u - b.u, T.v - b.v), far = [];
  const put = (i, a, D) => { G.mode = 'punch'; G.club = i; applyModeTempo(); G.Feff = meterTop(i, 'punch'); G.dir = { u: Math.sin(a), v: Math.cos(a) }; G.D = clamp(D, dmin(), dmax()); };
  const red = () => { try { return !!planShot().tree; } catch (e) { return true; } }, land = () => { const pl = planShot(), fl = wv ? perfectFlight(pl, wv) : pl.pf || perfectFlight(pl), A = fl.pts[fl.pts.length - 1]; return { u: A.x, v: -A.z }; };
  const tryG = function* (i, e, D) { /* this club's punch from the estimate D: false if its line is red, else fitted (each step's line still clear) and kept */
    put(i, aT - Math.atan2(e.lat, e.c), D); yield* psG(); yield* ptG(); if (red()) { tr.push([i, Math.round(D), 'red']); yield; return false; } yield; tr.push([i, Math.round(D), 'clear']);
    let best = { dir: G.dir, D: G.D, s: 1e9 };
    for (let k = 0; k < 3; k++) { if (!wv) yield* ptG(); const E = land(); yield; const s = Math.hypot(E.u - T.u, E.v - T.v); if (s < best.s) best = { dir: G.dir, D: G.D, s }; tr.push(['fit', k, Math.round(G.D * 10) / 10, Math.round(s * 10) / 10]); if (s < .6 || k === 2) break;
      const ed = Math.hypot(E.u - b.u, E.v - b.v); if (ed < .5) break; const a = clamp(Math.atan2(G.dir.u, G.dir.v) + aT - Math.atan2(E.u - b.u, E.v - b.v), aT - .25, aT + .25), D2 = G.D * dT / ed, Dp = G.D;
      G.dir = { u: Math.sin(a), v: Math.cos(a) }; G.D = clamp(D2, dmin(), dmax()); yield* psG(); if (red() || (G.D === Dp && Math.abs(D2 - Dp) > .5)) { G.dir = best.dir; G.D = best.D; break; } } /* (red, or pinned at the end of its range: stop at the best clear one) */
    G.dir = best.dir; G.D = best.D; G.autoPunch = { mode: m0, club: c0 }; tracerDirty = true; return true; };
  try { for (let i = CLUBS.length - 1; i >= 0; i--) { if (!modeAllowed('punch', i)) continue; const [lo, hi] = modeRange(i, 'punch'); if (dT < lo * .6 || dT > hi * 1.6) continue; /* (nowhere near its range) */
      const e = F3.slice ? yield* plCarryG(i, 'punch', T, wv, true) : plCarry(i, 'punch', T, wv, true); yield; const r = e.c / e.C; if (!(r > .3)) continue; const D = dT / r; if (D > hi + .5) { far.push({ i, e, c: hi * r }); continue; } if (D < lo - .5) continue; /* the meter yardage that lands it on the spot: out of this club's punch range (far: can't get there even at the top) */
      if (yield* tryG(i, e, D)) return true; }
    far.sort((x, y) => y.c - x.c); for (const q of far.slice(0, 3)) if (yield* tryG(q.i, q.e, 1e9)) return true; /* no punch gets there: the nearest clear one (up to 3 looked at) */
  } catch (e) { punchClubG.err = String(e); }
  G.mode = m0; G.club = c0; applyModeTempo(); G.Feff = F0; G.dir = d0; G.D = D0; return false; }
/* AUTO_PUNCH: after a target drag. Switch to a punch if the line went red; back to the club it replaced if that one is clear again */
function autoPunchDrag() {
  if (!AUTO_PUNCH || G.modeManual || !G.ball || G.view === 'flight') return;
  const A = G.autoPunch;
  if (A && G.mode === 'punch') { const m0 = G.mode, c0 = G.club, F0 = G.Feff, D = G.D; G.mode = A.mode; G.club = A.club; applyModeTempo(); G.Feff = meterTop(A.club, A.mode);
    let back = D >= dmin() - .01 && D <= dmax() + .01; if (back) try { back = !planShot().tree; } catch (e) { back = false; }
    if (back) { G.autoPunch = null; updateHUD(); tracerDirty = true; return; }
    G.mode = m0; G.club = c0; applyModeTempo(); G.Feff = F0; G.D = D; return; }
  if (autoPunch(true)) { updateHUD(); tracerDirty = true; } }
/* CADDIE_ELEV / AIM_ROLLFIT: where a perfect, calm strike of the current plan finishes, fired the way launch() fires it (no randomness, a clean lie) */
let _ceMemo = { pl: null, M: null }; /* CADDIE_FAST: the answers for the latest plan object (one slot: the repeats come back to back, and a WeakMap of short-lived plans slows every GC) */
const drainG = g => { let r; while (!(r = g.next()).done); return r.value; }; /* CADDIE_FAST3: a caddie generator run straight through (no lazy-plan bookkeeping: for helpers inside a run) */
function caddieEnd(cf = 1, lm = 1, treeOnly = false) { return drainG(caddieEndG(cf, lm, treeOnly)); } /* CADDIE_FAST3: as below, straight through */
function* caddieEndG(cf = 1, lm = 1, treeOnly = false) { /* cf, lm: carry and launch-angle multipliers (AIM_SAFE tries the lie's range). treeOnly (CADDIE_FAST): the caller only reads e.tree / e.lie when e.tree, so with no tree hit it skips the roll */
  if (!CADDIE_FAST) return yield* caddieEnd0G(planShot(), cf, lm, false);
  const pl = planShot(), tb = tableCache.tbl, tg = G.treeGrace; if (CADDIE_FAST2) _ceMemo = pl.ce || (pl.ce = { pl, M: new Map(), T: TREES, A: AUGD, Gr: GREEN, H: HOLE, pu: PIN.u, pv: PIN.v }); /* CADDIE_FAST2: each plan keeps its own answers */ { const c = _ceMemo; if (c.pl !== pl || c.T !== TREES || c.A !== AUGD || c.Gr !== GREEN || c.H !== HOLE || c.pu !== PIN.u || c.pv !== PIN.v) _ceMemo = { pl, M: new Map(), T: TREES, A: AUGD, Gr: GREEN, H: HOLE, pu: PIN.u, pv: PIN.v }; } const M = _ceMemo.M; /* (and the same hole, ground and pin: a plan can outlive a hole or pin change) */
  const k = [cf, lm, G.D, G.mode, G.club, G.height, G.Feff, G.lie, G.curve, G.spinX, G.lefty, G.ball.u, G.ball.v].join('|'), m = M.get(k); /* every input caddieEnd reads besides the plan: exact values */
  if (m && m.tb === tb && m.tg === tg && (m.full || (treeOnly && m.part))) return m.full || m.part;
  const e = yield* caddieEnd0G(pl, cf, lm, treeOnly), r = m && m.tb === tb && m.tg === tg ? m : { tb, tg, full: null, part: null }; if (e.part) r.part = e; else r.full = e; M.set(k, r); return e; }
function caddieEnd0(pl, cf, lm, treeOnly) { return drainG(caddieEnd0G(pl, cf, lm, treeOnly)); }
function* caddieEnd0G(pl, cf, lm, treeOnly) { /* (CADDIE_FAST3: pause points between the flight and the roll, and in the roll) */
  const cl = club(); let carry = G.D * cf; if (G.mode === 'chip') carry *= pl.cf || .45; if (G.mode === 'sand' && SAND_TOTAL) carry *= pl.cf || 1;
  if (CADDIE_FAST5 && CADDIE_FAST2 && cf === 1 && lm === 1 && pl === planCache) yield* ptG();
  const reuse = CADDIE_FAST2 && cf === 1 && lm === 1 && pl.pf && pl.pfHit !== undefined; /* CADDIE_FAST2: a perfect strike of this plan is the one it already flew (TRACER_TREE), tree test and all */
  const gP = pl.gP || groundHW, o = { p: pl.p, yaw: pl.yaw + pl.yawc, launch: pl.launch, spin: pl.spin, tilt: pl.tilt }; let sp = reuse ? 0 : PHYS.speedFromTable(tableCache.tbl, carry);
  const sx = F3.memo && !reuse ? (pl.sx || (pl.sx = new Map())) : null, sh = sx && sx.get(carry), tb0 = tableCache.tbl; /* CADDIE_FAST3: the launch-speed fit for this carry, from this table, is done once per plan (perfectFlight's own included) */
  if (sh && sh.tb === tb0) sp = sh.sp; else if (sx && pl.pfSp !== undefined && pl.pfC === carry && pl.pfTb === tb0) sp = pl.pfSp;
  else if (!reuse) { const f0 = PHYS.fly({ ...o, speed: sp }, gP, 1 / 120), L0 = f0.pts[f0.pts.length - 1], c0 = Math.hypot(L0.x - pl.p.x, L0.z - pl.p.z); if (c0 > 1) sp *= Math.pow(carry / c0, .85); if (sx) sx.set(carry, { tb: tb0, sp }); } /* the secant launch() takes (on the plan's own ground) */
  if (CADDIE_FAST5 && !reuse && p5(600)) yield; const fl = reuse ? pl.pf : PHYS.fly({ p: pl.p, yaw: pl.yaw + pl.yawc, launch: pl.launchL * lm, spin: shotSpec(cl, G.mode, G.height, 1, G.D, G.Feff).spin * (pl.spinMul || 1), tilt: pl.tiltL, speed: sp * (pl.speedMul || 1) }, groundHW); if (reuse) {} else if (CADDIE_FAST && !treesNear(fl.pts)) liftPts([fl.pts[fl.pts.length - 1]]); else liftPts(fl.pts); /* ...then the real flight over the real ground. CADDIE_FAST: with no tree near the flight the tree test never looks at a height, so only the landing point (where the roll starts) is lifted */
  if (CADDIE_FAST5 && !reuse && p5(fl.pts.length * 4)) yield; const A = fl.pts[fl.pts.length - 1], land = { u: A.x, v: -A.z }, th = reuse ? pl.pfHit : (yield* fthG(fl.pts));
  if (treeOnly && !th) return { tree: false, part: true }; /* CADDIE_FAST: no tree in the way, and the caller asks nothing else */
  if (th) { const ku = th.x - Math.sin(pl.yaw) * 2.5, kv = -(th.z + Math.cos(pl.yaw) * 2.5), kl = lieAt(ku, kv); return { u: ku, v: kv, lie: kl === 'water' || kl === 'ob' ? kl : 'trees', tree: true, land: { u: th.x, v: -th.z }, landLie: 'trees', flyLie: lieAt(land.u, land.v) }; } /* knocked down 2.5 yds back, as launch() does: under a crown that hangs over the white stakes, that's OB */
  const landLie = lieAt(land.u, land.v); if (landLie === 'water') return { ...land, lie: 'water', land, landLie };
  if (F3.slice) yield; const gd = yield* PHYS.groundG({ pts: fl.pts, v: fl.v, spin: fl.spin, sand: G.lie === 'sand' }, lieAt, groundHW, gradUV, 1 / 120, true, CADDIE_FAST), E = gd.pts[gd.pts.length - 1] || A;
  return { u: E.x, v: -E.z, lie: gd.events.some(e => e.type === 'water') ? 'water' : gd.lie, land, landLie, holed: !!gd.holed }; }
/* CADDIE_CARRY: fit the default so a perfect strike, over the real ground and (CADDIE_WIND) in the prevailing wind, LANDS on the target the caddie picked. A few flights, no roll */
/* PITCH_FIT2: the landing spot for a pitch or greenside splash at the pin. A cheap run-out model (v401's: the plan's landing, moved, rolled on a plane tilted like the green from there to the pin) searched ALONG the line: s = how far along it lands, a(s) = how far along it stops; bracket a(s) = pd, then secant/halving (a jump, e.g. landing on the bank vs the green, ends on the closer side); the break is aimed off sideways as it goes. Then one fit to that spot and the real run-out over the real green; up to PF2.RF refits while it misses by more than PF2.TOL. PF2X.lie: off a lie with a range, a perfect strike carries (1 - q) of the meter on average, so the plan (the top of the range) is fitted to land 1/(1 - q) as far, and its real finish is read back by that shorter landing (measured: the finish moves 1.05 yds per yd of landing). Returns the fitTo result (or null: leave it to the plain fit) and sets G.pfMiss (yds the chosen plan stops past the pin, - short) */
const PITCH_HOLD = null; /* (tried 11-23, off: protecting a light uphill pitch needs the landing ~5 yds deeper, which leaves a good strike well past the pin; Neil: don't punish good chips. Was { rise: .12, marg: .15, past: 4, minRise: .8, sand: true }) */ /* see pitchFit2G (null = as v561) */
function* pitchFit2G(E0, fitTo, T0) { G.pfT = true; /* (the guard looks at this setup) */
  const b = G.ball, f0 = E0.fl, A0 = f0.pts[f0.pts.length - 1], sand = G.lie === 'sand', pd = Math.hypot(PIN.u - b.u, PIN.v - b.v) || 1, fu = (PIN.u - b.u) / pd, fv = (PIN.v - b.v) / pd;
  const al = (u, v) => (u - b.u) * fu + (v - b.v) * fv, sd = (u, v) => (u - b.u) * fv - (v - b.v) * fu, at2 = (s, l) => ({ u: b.u + fu * s + fv * l, v: b.v + fv * s - fu * l }); /* along / across the line, and back */
  const vh0 = Math.hypot(f0.v.x, f0.v.z), sA = Math.hypot(A0.x - b.u, -A0.z - b.v) || 1, LI = LIES[G.lie] || {}, q = PF2X.lie && LI.r && G.mode !== 'sand' ? .5 * (SAND_CUT && sand ? .25 : 1) * LI.r / LI.f : 0;
  const rollAt = function* (L) { const h0 = groundHW(L.u, -L.v); let gu = 0, gv = 0;
    for (const k of [.2, .5, .8]) { const g = gradUV(L.u + (PIN.u - L.u) * k, L.v + (PIN.v - L.v) * k); gu += g.u / 3; gv += g.v / 3; }
    const du = L.u - b.u, dv = L.v - b.v, l = Math.hypot(du, dv) || 1, ks = PF2X.vscale ? Math.sqrt(clamp(l / sA, .25, 4)) : 1, sp = vh0 * ks; /* (vscale: a shorter carry comes down slower: speed ~ sqrt(carry)) */
    const gd = yield* PHYS.groundG({ pts: [{ t: 0, x: L.u, y: h0, z: -L.v }], v: { x: du / l * sp, y: f0.v.y * ks, z: -dv / l * sp }, spin: f0.spin, sand }, lieAt, (x, w) => h0 + gu * (x - L.u) + gv * (-w - L.v), () => ({ u: gu, v: gv }), 1 / 120, true, CADDIE_FAST), Z = gd.pts[gd.pts.length - 1];
    return !Z || gd.events.some(e => e.type === 'water') ? null : { u: Z.x, v: -Z.z }; };
  let lat = sd(A0.x, -A0.z), s = al(A0.x, -A0.z) * (1 - q), lo = null, hi = null, bS = null, bL = 0, bestE = 1e9;
  for (let k = 0; k < PF2.N; k++) { yield; const Z = yield* rollAt(at2(s, lat)); let r;
    if (!Z) r = { s, a: pd + 10 }; /* (runs into water: as if long) */
    else { r = { s, a: al(Z.u, Z.v) }; const e = Math.hypot(PIN.u - Z.u, PIN.v - Z.v); if (e < bestE) { bestE = e; bS = s; bL = lat; } lat -= sd(Z.u, Z.v) * .9; if (e < .5) break; }
    if (r.a < pd) { if (!lo || r.s > lo.s) lo = r; } else if (!hi || r.s < hi.s) hi = r;
    let n; if (lo && hi) { const w = hi.s - lo.s; if (w < .5) break; n = clamp(lo.s + (pd - lo.a) * w / ((hi.a - lo.a) || 1), lo.s + w * .15, hi.s - w * .15); }
    else if (lo) n = lo.s + clamp(pd - lo.a, .4, pd * .6) * .9; else n = hi.s - clamp(hi.a - pd, .4, pd * .6) * .9;
    n = clamp(n, 1, pd + 8); if (Math.abs(n - s) < .05) break; s = n; }
  if (bS == null) return null;
  const gain = lo && hi && hi.a - lo.a > .1 ? clamp((hi.s - lo.s) / (hi.a - lo.a), .25, 1.2) : .85; /* yds of landing per yd of finish, from the model's bracket */
  const real = function* (E) { if (E.tree) return null; const fl = E.fl, gd = yield* PHYS.groundG({ pts: fl.pts, v: fl.v, spin: fl.spin, sand }, lieAt, groundHW, gradUV, 1 / 120, true, CADDIE_FAST), Z = gd.pts[gd.pts.length - 1]; if (!Z || gd.events.some(e => e.type === 'water') || gd.lie === 'ob' || gd.lie === 'water') return null; E.Z = { u: Z.x, v: -Z.z }; return { holed: !!gd.holed, pen: ['water', 'ob', 'sand', 'trees'].includes(gd.lie) ? 20 : 0 }; };
  const C = [], chk = function* (best) { yield; const R = yield* real(best.E), Z = best.E.Z, s = al(best.E.u, best.E.v) * (1 - q); let f = null, z = 0, err = 1e9; /* s, f: the landing and the finish of a perfect strike (the middle of the lie's range) */
    if (R) { f = al(Z.u, Z.v) - (R.holed && !q ? 0 : q * s / (1 - q) * 1.05); z = sd(Z.u, Z.v); err = R.holed && !q ? 0 : Math.hypot(f - pd, z) + R.pen; } C.push({ a: best.a, D: best.D, best, err, s, f, l: sd(best.E.u, best.E.v), z }); };
  let best = yield* fitTo(at2(bS / (1 - q), bL), E0, .1, 2); yield* chk(best); /* (2 flights at most: the real check takes it from there) */
  const Fm = dmax() - .05, Lm = dmin() + .05, stuck = c => (c.f < pd && c.D >= Fm) || (c.f > pd && c.D <= Lm); /* short at the top of the meter (or long at its bottom): no refit or other target can get closer with this wedge (PF2X.club's next one can) */
  for (let j = 0; j < PF2.RF; j++) { const c = C[C.length - 1]; if (c.err <= PF2.TOL + q * c.s || c.f == null || stuck(c) || (j && c.err > C[j - 1].err - .3)) break; /* refit by the real landing->finish pairs (bracketed secant), else by the model's gain (not when it already sits inside the lie's own spread, q of the carry, or the last refit didn't help) */
    let rl = null, rh = null; for (const x of C) if (x.f != null) { if (x.f < pd) { if (!rl || x.s > rl.s) rl = x; } else if (!rh || x.s < rh.s) rh = x; }
    let n; if (rl && rh && rh.s - rl.s > .15) { const w = rh.s - rl.s; n = clamp(rl.s + (pd - rl.f) * w / ((rh.f - rl.f) || 1), rl.s + w * .15, rh.s - w * .15); } else n = c.s + (pd - c.f) * gain;
    best = yield* fitTo(at2(clamp(n, 1, pd + 8) / (1 - q), c.l - c.z * .9), best.E, .1, 1); yield* chk(best); } /* (one flight per refit: the check reads where it really landed) */
  { const c = C.reduce((x, y) => y.err < x.err ? y : x); if (c.err > 5 && !(c.f != null && stuck(c))) { const b0 = yield* fitTo(T0, E0); yield* chk(b0); } } /* nothing near (a tree in the way, a jump in the run-out): v401's carry to the pin as well, the best finish wins */
  let w = C.reduce((x, y) => y.err < x.err ? y : x);
  if (PITCH_HOLD && (PITCH_HOLD.sand || !sand) && w.f != null && w.best && w.best.E && !w.best.E.tree) { /* PITCH_HOLD (Neil 11-23, Augusta 3: an ok uphill pitch came up way short): when the landing sits just over the top of a bank the green is raised on, a strike a little light lands on the bank's face and rolls back down. The bank is found on the real ground along the line (the last stretch rising more than PITCH_HOLD.rise yd per yd before the landing); the landing must be PITCH_HOLD.marg of the carry past its top, so a strike that much light still lands on top. Only if a perfect strike then stops no more than PITCH_HOLD.past past the pin (a good shot isn't punished), else the plan stays as it was */
    const H = PITCH_HOLD, lL = sd(w.best.E.u, w.best.E.v), sL = al(w.best.E.u, w.best.E.v), hAt = x => { const P = at2(x, lL * x / (sL || 1)); return groundHW(P.u, -P.v); };
    let top = null; for (let x = Math.max(2, sL * .4); x <= sL + 1; x += .5) if ((hAt(x + .5) - hAt(x - .5)) > H.rise) top = x + .5;
    const need = top == null ? 0 : top + H.marg * sL;
    if (top != null && sL < need && hAt(sL) - hAt(0) > H.minRise) { const nb = yield* fitTo(at2(need / (1 - q), lL), w.best.E, .1, 2); yield* chk(nb); const c = C[C.length - 1]; if (c.f != null && c.f - pd <= H.past && c.f > pd - 2) { w = c; G.pHold = +(need - sL).toFixed(1); } } }
  G.dir = { u: Math.sin(w.a), v: Math.cos(w.a) }; G.D = w.D; G.pfMiss = w.f == null ? null : w.f - pd; return w.best; }
/* CHIP_FIT: best = PITCH_FIT2's plan (G.dir, G.D) for a pitch or greenside splash at the pin. Looks at what a perfect strike's spread does with it (calm look-aheads, scaled by the wind's carry ratio) and, if the spread runs off the green or far past/short, re-picks the meter yardage on a grid of real look-aheads. Returns the fitTo result for the plan it leaves (its own wind flight: caddieFl stays true), sets G.cfLoss (the expected miss + off-green yds of the spread) and G.cfLong (its mean yds past the pin); G.pfMiss stays PITCH_FIT2's (its wedge step reads it as before) */
function* chipFitG(best, fitTo, wv) { G.cfLoss = null; G.cfLong = 0; if (!best || !best.E || best.E.tree || !G.ball) return best;
  const b = G.ball, pd = Math.hypot(PIN.u - b.u, PIN.v - b.v) || 1, fu = (PIN.u - b.u) / pd, fv = (PIN.v - b.v) / pd, al = (u, v) => (u - b.u) * fu + (v - b.v) * fv, sd = (u, v) => (u - b.u) * fv - (v - b.v) * fu;
  const LI = LIES[G.lie] || {}, sand = G.mode === 'sand', rr = LI.r && !sand ? LI.r / LI.f : 0, J = (LI.f || 1) < 1 && !sand ? CF.JL : CF.J; /* (a splash's lie range is priced in: launch() divides it back out) */
  const D0 = G.D, a0 = Math.atan2(G.dir.u, G.dir.v), dlo = dmin(), dhi = dmax(), ks = []; { const up = CHIP_UP && groundHW(PIN.u, -PIN.v) - groundHW(b.u, -b.v) > CHIP_UP.rise ? CHIP_UP.k : 0; G.cfUp = up; const n = rr ? 6 : 3 + (up ? 1 : 0), x0 = 1 - rr - J - up, x1 = 1 + J; /* CHIP_UP: up to a raised green, a strike a little light is in the spread too */ for (let k = 0; k < n; k++) ks.push(x0 + (x1 - x0) * (k + .5) / n); } /* a perfect strike's carry factors */
  const lossOf = e => e.bad ? CF.BAD : e.holed ? 0 : Math.hypot(e.a - pd, e.z) + (CF.PEN[e.lie] ?? 4);
  const M = new Map(), P = [], ev = function* (x) { const k = Math.round(x * 4000); let e = M.get(k); if (e) return e; G.D = D0; G.dir = { u: Math.sin(a0), v: Math.cos(a0) }; const E = yield* caddieEndG(x); yield; /* x: the carry, as a share of the plan's */
    e = { x, bad: !!E.tree || E.lie === 'water' || E.lie === 'ob', a: al(E.u, E.v), z: sd(E.u, E.v), lie: E.lie, holed: !!E.holed }; e.L = lossOf(e); M.set(k, e); P.push(e); P.sort((p, q) => p.x - q.x); return e; };
  const at = x => { let i = 0; while (i < P.length && P[i].x < x) i++; if (i === 0) return P[0]; if (i === P.length) return P[P.length - 1]; const p = P[i - 1], q = P[i], t = (x - p.x) / ((q.x - p.x) || 1), n = t < .5 ? p : q; /* between two look-aheads: the finish in between (the lie of the nearer), or the nearer one across water, OB or a tree */
    if (p.bad || q.bad || p.holed || q.holed) return n; const e = { x, bad: false, holed: false, a: p.a + (q.a - p.a) * t, z: p.z + (q.z - p.z) * t, lie: n.lie }; e.L = lossOf(e); return e; };
  let w = 1; if (wv) { const c = yield* caddieEndG(1); if (c && c.land && !c.tree) { const l0 = al(c.land.u, c.land.v), l1 = al(best.E.u, best.E.v); if (l0 > 1) w = clamp(l1 / l0, .8, 1.25); } } /* the wind's carry ratio (its finish ~ the calm finish of that much carry) */
  const xs = D => ks.map(k => D * k * w / D0), lossD = D => { const X = xs(D); let s = 0; for (const x of X) s += at(x).L; return s / X.length; };
  { const X = xs(D0), e0 = yield* ev(X[0]), Z = best.E.Z, e1 = Z && !rr ? { bad: false, holed: false, a: al(Z.u, Z.v), z: sd(Z.u, Z.v), lie: lieAt(Z.u, Z.v) } : yield* ev(X[X.length - 1]), ok = e => !e.bad && (e.holed || (e.lie === 'green' && Math.hypot(e.a - pd, e.z) <= CF.SK)); if (!e1.L) e1.L = lossOf(e1); /* (a clean lie: the top of the spread is PITCH_FIT2's own real check, E.Z, already rolled) */
    if (ok(e0) && ok(e1)) { G.cfLoss = (e0.L + e1.L) / 2; G.cfLong = (e0.a + e1.a) / 2 - pd; G.D = D0; G.dir = { u: Math.sin(a0), v: Math.cos(a0) }; return best; } } /* the whole spread holds the green near the pin: PITCH_FIT2's plan stands */
  const Dl = Math.max(dlo, D0 * CF.lo), Dh = Math.max(Dl, Math.min(dhi, D0 * CF.hi)), cand = D => { const C = [D0]; for (let k = 0; k <= 40; k++) C.push(Dl + (Dh - Dl) * k / 40); return C; };
  { const x0 = xs(Dl)[0], x1 = xs(Dh)[ks.length - 1]; for (let k = 0; k < CF.N1; k++) yield* ev(x0 + (x1 - x0) * k / (CF.N1 - 1)); }
  let D1 = D0, L1 = 1e9; for (const D of cand()) { const L = lossD(D); if (L < L1 - 1e-9) { L1 = L; D1 = D; } }
  { const X = xs(D1), x0 = X[0], x1 = X[X.length - 1]; for (let k = 0; k < CF.N2; k++) yield* ev(x0 + (x1 - x0) * k / (CF.N2 - 1)); } /* a finer look across the best one's spread */
  let D2 = D0, L2 = lossD(D0); const L0 = L2; for (const D of cand()) { const L = lossD(D); if (L < L2 - 1e-9) { L2 = L; D2 = D; } }
  G.dir = { u: Math.sin(a0), v: Math.cos(a0) }; G.D = D0;
  if (!(L2 < L0 - CF.M) || Math.abs(D2 - D0) < .05) { G.cfLoss = L0; { let s = 0; for (const x of xs(D0)) s += at(x).a; G.cfLong = s / ks.length - pd; } return best; } /* nothing better: the plan stands */
  let zm = 0, am = 0; for (const x of xs(D2)) { const e = at(x); if (!e.bad) { zm += e.z; am += e.a; } } zm /= ks.length; am /= ks.length; /* the spread's middle, sideways: aim off it */ G.cfLong = am - pd;
  const a2 = a0 - clamp(zm / Math.max(3, am), -.1, .1); G.dir = { u: Math.sin(a2), v: Math.cos(a2) }; G.D = clamp(D2, dlo, dhi); yield* psG();
  const B = yield* fitTo(PIN, null, .1, 0); if (B.E.tree) { G.dir = { u: Math.sin(a0), v: Math.cos(a0) }; G.D = D0; G.cfLoss = L0; return best; } /* (the new line clips a tree: keep PITCH_FIT2's) */
  G.cfLoss = L2; return B; }
function sgGeo() { /* CHIP_UP2 / CHIP_DOWN: the ground on the line to the pin: the bank where it first meets the green (its rise from the low point in the 8 yds before it to 1 yd onto it), the pin's rise from the ball, and the green's slope from that edge to the pin */
  const b = G.ball, pd = Math.hypot(PIN.u - b.u, PIN.v - b.v) || 1, fu = (PIN.u - b.u) / pd, fv = (PIN.v - b.v) / pd, H = []; let sg = null; for (let s = 0; s <= pd + .01; s += .5) { const u = b.u + fu * s, v = b.v + fv * s; H.push(groundHW(u, -v)); if (lieAt(u, v) === 'green') { sg = s; break; } } if (sg == null) return null;
  const i = H.length - 1, hp = groundHW(PIN.u, -PIN.v); let mn = 1e9; for (let j = Math.max(0, i - 16); j <= i; j++) mn = Math.min(mn, H[j]); return { bank: groundHW(b.u + fu * (sg + 1), -(b.v + fv * (sg + 1))) - mn, rise: hp - H[0], gs: (hp - H[i]) / Math.max(1, pd - sg) }; }
function* sgSetG(R, hold) { /* CADDIE_FLOP: the plan's strike set from its own look-aheads (as sgRobG): { P: the perfect strike, l3: 3% light, L: the weighted mean miss } */
  const b = G.ball, pd = Math.hypot(PIN.u - b.u, PIN.v - b.v) || 1, fu = (PIN.u - b.u) / pd, fv = (PIN.v - b.v) / pd, D0 = G.D, p0 = pOfD(D0), W = (SG_POWER_WIN && SG_POWER_WIN[G.mode]) || .009, LI = LIES[G.lie] || {}, rr = LI.r && G.mode !== 'sand' ? LI.r / LI.f : 0, lf = 1 - rr / 2;
  const ev = function* (p) { const e = yield* caddieEndG(clamp(dOfP(clamp(p, 0, 1.1)) * lf / D0, .2, 2)); yield; const bad = !!e.tree || e.lie === 'water' || e.lie === 'ob'; return { bad, on: !bad && (e.holed || e.lie === 'green'), m: bad ? 0 : (e.u - b.u) * fu + (e.v - b.v) * fv - pd, d: bad ? 99 : e.holed ? 0 : Math.hypot(PIN.u - e.u, PIN.v - e.v), lie: e.lie }; }, cost = e => e.bad ? CF.BAD : e.d + (CF.PEN[e.lie] ?? 4);
  const P = yield* ev(p0), dp = i => Math.max(R.rel[i] * p0, W + .004), l3 = yield* ev(p0 - dp(0)); if (hold && P.on && l3.on) return { P, l3, L: null, hold: true }; /* (hold: the caller only needs to know the pitch holds: two looks) */
  let L = R.wp * cost(P), wt = R.wp; for (let i = 0; i < R.rel.length; i++) for (const sg of [-1, 1]) { const e = i === 0 && sg < 0 ? l3 : yield* ev(p0 + sg * dp(i)); L += R.w[i] * cost(e); wt += R.w[i]; } return { P, l3, L: L / wt }; }
function* caddieFlopG() { /* CADDIE_FLOP: see the flag. Returns with the pitch untouched unless the flop is clearly better */
  const R = CADDIE_FLOP, b = G.ball; G.flopTry = null; if (!b || G.mode !== 'pitch' || G.club !== 12 || G.lie === 'sand' || G.lie === 'green' || !modeAllowed('flop', 12)) return; const pd = Math.hypot(PIN.u - b.u, PIN.v - b.v); if (pd < R.min || pd > R.max) return;
  const g = sgGeo(); if (!g) return; let sg = null; { const fu = (PIN.u - b.u) / (pd || 1), fv = (PIN.v - b.v) / (pd || 1); for (let s = 0; s <= pd + .01; s += .5) if (lieAt(b.u + fu * s, b.v + fv * s) === 'green') { sg = s; break; } } if (sg == null) return;
  const why = g.rise > R.rise || g.bank >= R.bank ? 'up' : pd - sg <= R.room ? 'short' : null; if (!why) return; /* (a raised green, or short-sided) */
  const A = yield* sgSetG(R, true); if (A.hold) return; /* the pitch holds the green perfect and a little light: it stays */
  const k0 = { mode: G.mode, club: G.club, D: G.D, dir: { ...G.dir }, Feff: G.Feff, pfMiss: G.pfMiss, cfLoss: G.cfLoss, cfLong: G.cfLong, cfUp: G.cfUp, sgRob: G.sgRob, cfTry: G.cfTry, pfT: G.pfT, cs: G.caddieShort, cl: G.caddieLong };
  G.mode = 'flop'; applyModeTempo(); yield* setClubG(12); const B = G.mode === 'flop' ? yield* sgSetG(R) : null;
  G.flopTry = { why, pitch: +A.L.toFixed(2), flop: B ? +B.L.toFixed(2) : null };
  if (B && B.P.on && Math.abs(B.P.m) <= R.P && B.l3 && B.l3.on && B.L < A.L - R.M) { G.flopTry.on = 1; return; } /* the flop: clearly better */
  G.mode = 'pitch'; applyModeTempo(); yield* setClubG(12); G.mode = k0.mode; G.club = k0.club; applyModeTempo(); G.Feff = k0.Feff; G.pfMiss = k0.pfMiss; G.cfLoss = k0.cfLoss; G.cfLong = k0.cfLong; G.cfUp = k0.cfUp; G.sgRob = k0.sgRob; G.cfTry = k0.cfTry; G.pfT = k0.pfT; G.caddieShort = k0.cs; G.caddieLong = k0.cl; if (G.D !== k0.D || G.dir.u !== k0.dir.u || G.dir.v !== k0.dir.v) { G.D = k0.D; G.dir = k0.dir; yield* psG(); } updateHUD(); tracerDirty = true; } /* back to the pitch as it was planned */
function sgGeoFast() { /* FULL_RUNOUT: sgGeo for a long line, cheaper: the green's edge found in 2-yd steps then refined to .5, heights only in the 8 yds before it */
  const b = G.ball, pd = Math.hypot(PIN.u - b.u, PIN.v - b.v) || 1, fu = (PIN.u - b.u) / pd, fv = (PIN.v - b.v) / pd, at = s => ({ u: b.u + fu * s, v: b.v + fv * s }), gr = s => { const q = at(s); return lieAt(q.u, q.v) === 'green'; }; let s = 0; while (s <= pd + .01 && !gr(s)) s += 2; if (s > pd + .01) return null;
  let sg = s; for (let x = Math.max(0, s - 1.5); x < s; x += .5) if (gr(x)) { sg = x; break; } const h = x => { const q = at(x); return groundHW(q.u, -q.v); }, hp = groundHW(PIN.u, -PIN.v); let mn = 1e9; for (let x = Math.max(0, sg - 8); x <= sg + .01; x += .5) mn = Math.min(mn, h(x)); return { bank: h(sg + 1) - mn, rise: hp - h(0), gs: (hp - h(sg)) / Math.max(1, pd - sg) }; }
function* sgRobG(R, up) { /* CHIP_UP2 (up) / CHIP_DOWN: re-pick the meter's aim from the plan's own look-aheads (the plan as it stands, the carry scaled: as CHIP_FIT), a perfect strike and R.rel light and heavy ones */
  const b = G.ball, pd = Math.hypot(PIN.u - b.u, PIN.v - b.v) || 1, fu = (PIN.u - b.u) / pd, fv = (PIN.v - b.v) / pd, D0 = G.D, lo = dmin(), F = dmax(), p0 = pOfD(D0), W = (SG_POWER_WIN && SG_POWER_WIN[G.mode]) || .009, LI = LIES[G.lie] || {}, rr = LI.r && G.mode !== 'sand' ? LI.r / LI.f * (SAND_CUT && G.lie === 'sand' ? .25 : 1) : 0, lf = 1 - rr / 2; /* lf: off a lie with a range, the middle of it */
  const aD = up && G.cfUp && CHIP_UP && CHIP_UP.aim && !(SAND_NO_UPAIM && G.mode === 'sand') ? CHIP_UP.aim : 0, /* (SAND_NO_UPAIM) */ ev = function* (p) { if (R.qz) p = p0 * (1 + Math.round((p / p0 - 1) / R.qz) * R.qz); /* (qz: strikes snapped to a grid of the power, so nearby aims share look-aheads) */ const e = yield* caddieEndG(clamp(dOfP(clamp(p, 0, 1.1)) * lf / D0, .2, 2)); yield; const bad = !!e.tree || e.lie === 'water' || e.lie === 'ob'; return { bad, on: !bad && (e.holed || e.lie === 'green'), m: bad ? 0 : (e.u - b.u) * fu + (e.v - b.v) * fv - pd, d: bad ? 99 : e.holed ? 0 : Math.hypot(PIN.u - e.u, PIN.v - e.v), lie: e.lie }; };
  const score = function* (a, ok0, B) { const p = clamp(p0 * (1 + a), 0, 1), P = yield* ev(p); if (ok0 && !ok0(P)) return { a, p, P, L: 1e9, all: false, cut: true }; let wT = R.wp || 0; for (let i = 0; i < R.rel.length; i++) wT += R.w[i] * ((R.wl ?? 1) + (R.wh ?? 1)); /* (B: a bound: once this aim's loss can't come in under it (every look adds >= 0), the rest isn't looked at) */ let L = R.wp ? R.wp * (P.bad ? CF.BAD : P.d + (CF.PEN[P.lie] ?? 4)) : 0, wt = R.wp || 0, all = true; if (B != null && L / wT >= B) return { a, p, P, L: 1e9, all: false, cut: true }; /* (ok0: an aim whose perfect strike can't be taken isn't looked at further; R.wp: the perfect strike's own weight in the loss) */ for (let i = 0; i < R.rel.length; i++) for (const sg of [-1, 1]) { const k = R.w[i] * (sg < 0 ? R.wl ?? 1 : R.wh ?? 1); if (!k) continue; const e = yield* ev(p + sg * Math.max(R.rel[i] * p, W + .004)); if (!e.on || e.d > CF.SK) all = false; L += k * (e.bad ? CF.BAD : e.d + (CF.PEN[e.lie] ?? 4)); wt += k; if (B != null && L / wT >= B) return { a, p, P, L: 1e9, all: false, cut: true }; } return { a, p, P, L: L / wt, all }; }; /* (a strike inside the power window plays as perfect: never looked at) */
  const S = [yield* score(aD)], okP = P => P.on && (Math.abs(P.m) <= R.P || Math.abs(P.m) <= Math.abs(S[0].P.m) + .1); if (!(S[0].P.on && Math.abs(S[0].P.m) <= R.P && S[0].all)) { const cand = []; if (R.scan) { const m0 = S[0].P.m, dr = (S[0].P.on && Math.abs(m0) <= 1) || !m0 ? (up ? 1 : -1) : -Math.sign(m0); let pv = S[0].P.on ? Math.abs(m0) : 1e9; for (const a of R.a.filter(a => (a - aD) * dr > 0).sort((x, y) => Math.abs(x - aD) - Math.abs(y - aD))) { const P = yield* ev(clamp(p0 * (1 + a), 0, 1)); if (S[0].P.on ? !okP(P) : !P.on) { if (S[0].P.on) break; continue; } cand.push({ a }); if (Math.abs(P.m) > pv + .5 && Math.abs(P.m) > 1) break; pv = Math.min(pv, Math.abs(P.m)); } } /* (scan: from the plan's aim, one way only: toward the pin when a perfect strike misses by 1+ yd, else the way that saves the risky strike (up: more, down: less), stopping at the first aim a perfect strike can't take or once it gets clearly worse) */ else for (const a of R.a) if (a !== aD) { const P = yield* ev(clamp(p0 * (1 + a), 0, 1)); if (S[0].P.on ? !okP(P) : !P.on) continue; cand.push({ a, c: P.bad ? CF.BAD : P.d + (CF.PEN[P.lie] ?? 4) }); } if (R.K && !R.scan) { cand.sort((x, y) => x.c - y.c); cand.length = Math.min(cand.length, R.K); } let bB = S[0].P.on ? S[0].L - R.M : null; for (const x of cand) { const r = yield* score(x.a, null, R.scan ? bB : null); S.push(r); if (bB != null && !r.cut && r.L < bB) bB = r.L; } } /* every aim's perfect strike first (one look each); only those that can be taken, and (K) the K whose perfect strike finishes nearest, get their light and heavy strikes looked at */ const d = S[0], /* (the plan as it stands: if a perfect strike is near and every light/heavy one holds the green within CF.SK of the pin, nothing to fix: no more looks) */ ok = x => x.P.on && (Math.abs(x.P.m) <= R.P || Math.abs(x.P.m) <= Math.abs(d.P.m) + .1);
  let w = d; for (const x of S) if (ok(x) && x.L < w.L - 1e-9) w = x; if (ok(d) && !(w.L < d.L - R.M)) w = d; if (!ok(d) && !ok(w)) w = d; /* (a perfect strike off the green as it stands: any aim that keeps it on, the best spread of those) */
  G.sgRob = { up, a: w.a, aD, L0: +d.L.toFixed(2), L: +w.L.toFixed(2), m0: +d.P.m.toFixed(2), m: +w.P.m.toFixed(2) }; if (w.a) { G.D = clamp(dOfP(w.p), lo, F); yield* psG(); } else G.D = D0; }
function* caddieCarryG(atPin) { G.sgRob = null; G.fullRun = null; G.upReach = false; /* (CHIP_UP2 / CHIP_DOWN's last pick: test hook only) */
  if (!G.ball || G.mode === 'putt' || (G.mode === 'sand' && !SAND_CARRY) || G.lie === 'green') return; /* SAND_CARRY: bunker splashes are fitted too */
  const b = G.ball, F = dmax(), lo = dmin(), a0 = Math.atan2(G.dir.u, G.dir.v), D0 = G.D, T0 = { u: b.u + G.dir.u * D0, v: b.v + G.dir.v * D0 };
  let wv = null; try { const W = CADDIE_WIND ? (CADDIE_WIND_SHOWN ? (WSNAP || G.wind) : WIND.base) : null; if (W && W.mph > .5) wv = { x: Math.cos(W.ang) * W.mph * .447, z: -Math.sin(W.ang) * W.mph * .447 }; } catch (e) {} /* (WIND exists from the first hole on) */
  const put = (a, D) => { G.dir = { u: Math.sin(a), v: Math.cos(a) }; G.D = clamp(D, lo, F); };
  const land = () => { const pl = planShot(), fl = !wv && pl.pf ? pl.pf : perfectFlight(pl, wv), th = CADDIE_FAST2 && !(F3.lazy && wv) && fl === pl.pf && pl.pfHit !== undefined ? pl.pfHit : firstTreeHit(fl.pts), /* (CADDIE_FAST3: a wind flight is never the calm one, so the calm one isn't worked out to check) */ A = fl.pts[fl.pts.length - 1], u = A.x, v = -A.z; return { u, v, tree: !!th, lie: lieAt(u, v), fl }; };
  const landG = function* () { if (!CADDIE_FAST5) return land(); if (!wv) yield* ptG(); const pl = planShot(), fl = !wv && pl.pf ? pl.pf : perfectFlight(pl, wv); if (p5(fl.pts.length * 4)) yield; const th = CADDIE_FAST2 && !(F3.lazy && wv) && fl === pl.pf && pl.pfHit !== undefined ? pl.pfHit : yield* fthG(fl.pts), A = fl.pts[fl.pts.length - 1], u = A.x, v = -A.z; return { u, v, tree: !!th, lie: lieAt(u, v), fl }; }; /* CADDIE_FAST5: land() with pauses (the perfect strike, then its tree test in pieces) */
  const fitTo = function* (T, E, cap = .1, kn = 4) { /* (kn: flights at most, PITCH_FIT2) */ /* aim and power so the landing sits on T (a few flights; E: the landing of the plan as it stands, if known) */
    const aT = Math.atan2(T.u - b.u, T.v - b.v), dT = Math.hypot(T.u - b.u, T.v - b.v), sc = E => Math.hypot(E.u - T.u, E.v - T.v) + (E.tree ? 40 : 0) + (E.lie === 'water' || E.lie === 'ob' ? 25 : 0);
    let a = Math.atan2(G.dir.u, G.dir.v), D = G.D; E = E || (yield* landG()); const s0 = sc(E); let best = { a, D, s: s0, E };
    for (let k = 0; k < kn && best.s > .5; k++) { const ed = Math.hypot(E.u - b.u, E.v - b.v); if (ed < .5) break;
      a = clamp(a + aT - Math.atan2(E.u - b.u, E.v - b.v), aT - cap, aT + cap); D = clamp(D * dT / ed, lo, F); put(a, D); yield* psG(); E = yield* landG(); yield; const s = sc(E); if (s < best.s) best = { a, D: G.D, s, E }; }
    put(best.a, best.D); return best; };
  try { placeBall(); /* the plan launches from the ball's resting height */
    yield; yield* psG(); const E0 = yield* landG(), s00 = Math.hypot(E0.u - T0.u, E0.v - T0.v) + (E0.tree ? 40 : 0) + (E0.lie === 'water' || E0.lie === 'ob' ? 25 : 0);
    const pr = CADDIE_PITCH_ROLL && atPin && (isChip() || G.mode === 'chip' || G.mode === 'sand'); /* pitches, flops and (Neil 12:19) bunker splashes */
    let best = null; if (PITCH_FIT2) G.pfMiss = null; if (CHIP_FIT) G.cfLoss = null;
    if (pr && PF2X.search && !E0.tree) { G.cfUp = 0; best = yield* pitchFit2G(E0, fitTo, T0); if (CHIP_FIT) best = yield* chipFitG(best, fitTo, wv); G.sgRob = null; { const gg = CHIP_UP2 || CHIP_DOWN ? sgGeo() : null, up = !!(CHIP_UP2 && (G.cfUp || (gg && gg.bank >= CHIP_UP2.bank))), dn = !up && !G.cfUp && !!(CHIP_DOWN && gg && (gg.rise <= CHIP_DOWN.rise || gg.gs <= CHIP_DOWN.gs)); /* CHIP_UP2 / CHIP_DOWN */ if (up || dn) yield* sgRobG(up ? CHIP_UP2 : CHIP_DOWN, up); else if (CHIP_UP && CHIP_UP.aim && G.cfUp && !(SAND_NO_UPAIM && G.mode === 'sand')) { G.D = clamp(dOfP(clamp(pOfD(G.D) * (1 + CHIP_UP.aim), 0, 1)), lo, F); yield* psG(); } } } /* PITCH_FIT2 (CHIP_FIT: then the strike's spread) */
    else if (pr && CADDIE_PITCH_SLOPE && !E0.tree) { /* CADDIE_PITCH_SLOPE: find the landing spot L whose run-out stops at the pin, with a cheap roll model: the plan's own landing (speed, spin) moved to L and rolled on a plane tilted like the green on the line from L to the pin (3 slope samples), the real lies, no ground lookups while it rolls. A few cheap model steps, then one fit to L and one check from the real landing */
      const f0 = E0.fl, A0 = f0.pts[f0.pts.length - 1], sp0 = Math.hypot(f0.v.x, f0.v.z), sand = G.lie === 'sand';
      const rollAt = function* (L, fl) { const h0 = groundHW(L.u, -L.v); let gu = 0, gv = 0;
        for (const k of [.2, .5, .8]) { const g = gradUV(L.u + (PIN.u - L.u) * k, L.v + (PIN.v - L.v) * k); gu += g.u / 3; gv += g.v / 3; }
        let f = fl; if (!f) { const du = L.u - b.u, dv = L.v - b.v, l = Math.hypot(du, dv) || 1; f = { pts: [{ t: 0, x: L.u, y: h0, z: -L.v }], v: { x: du / l * sp0, y: f0.v.y, z: -dv / l * sp0 }, spin: f0.spin }; } /* the same landing speed and spin, heading from the ball to L */
        const gd = yield* PHYS.groundG({ pts: f.pts, v: f.v, spin: f.spin, sand }, lieAt, (x, w) => h0 + gu * (x - L.u) + gv * (-w - L.v), () => ({ u: gu, v: gv }), 1 / 120, true, CADDIE_FAST), Z = gd.pts[gd.pts.length - 1];
        return !Z || gd.events.some(e => e.type === 'water') ? null : { u: Z.x, v: -Z.z }; }; /* where it stops */
      let L = { u: A0.x, v: -A0.z }, bestL = null, bestE = 1e9;
      for (let k = 0; k < 5; k++) { yield; const Z = yield* rollAt(L); if (!Z) break; const eu = PIN.u - Z.u, ev = PIN.v - Z.v, e = Math.hypot(eu, ev); if (e < bestE) { bestE = e; bestL = { ...L }; } if (e < .4) break; L = { u: L.u + eu * .8, v: L.v + ev * .8 }; } /* step the landing by most of the miss */
      if (bestL) { /* then the check, with the real run-out over the real green (one roll per candidate): the fitted landing, one refit if it still misses, and plain carry to the pin; the best finish wins */
        const real = function* (E) { if (E.tree) return 1e9; const fl = E.fl, gd = yield* PHYS.groundG({ pts: fl.pts, v: fl.v, spin: fl.spin, sand }, lieAt, groundHW, gradUV, 1 / 120, true, CADDIE_FAST), Z = gd.pts[gd.pts.length - 1]; if (!Z || gd.events.some(e => e.type === 'water')) return 1e9; E.Z = { u: Z.x, v: -Z.z }; return gd.holed ? 0 : Math.hypot(PIN.u - E.Z.u, PIN.v - E.Z.v) + (['water', 'ob', 'sand', 'trees'].includes(gd.lie) ? 20 : 0); };
        const C = []; best = yield* fitTo(bestL, E0); yield; C.push({ a: best.a, D: best.D, best, err: yield* real(best.E) });
        if (C[0].err > 1.5 && best.E.Z) { const eu = PIN.u - best.E.Z.u, ev = PIN.v - best.E.Z.v; best = yield* fitTo({ u: best.E.u + eu * .8, v: best.E.v + ev * .8 }, best.E); yield; C.push({ a: best.a, D: best.D, best, err: yield* real(best.E) }); }
        if (Math.min(...C.map(c => c.err)) > 1.5) { put(a0, D0); const b0 = yield* fitTo(T0, E0); yield; C.push({ a: b0.a, D: b0.D, best: b0, err: yield* real(b0.E) }); } /* (carry to the pin, for comparison) */
        const w = C.reduce((x, y) => y.err < x.err ? y : x); put(w.a, w.D); best = w.best; } }
    if (!best) best = yield* fitTo(T0, E0);
    if (CADDIE_WIND_WIDE && wv && !pr && best.s > 3 && Math.abs(best.a - Math.atan2(T0.u - b.u, T0.v - b.v)) > .095) { const Z = F3.slice ? yield* windEndG(wv) : windEnd(wv); yield; if (Z.tree || Z.wet) { const b0 = best, w = yield* fitTo(T0, best.E, .25); if (!w.E.tree && w.E.lie !== 'water' && w.E.lie !== 'ob' && w.s < b0.s - .5) best = w; else { best = b0; put(b0.a, b0.D); } } } /* CADDIE_WIND_WIDE: the aim-off ran into its cap and a perfect strike still finishes wet or in a tree: let it aim off further */
    if (pr && !CADDIE_PITCH_SLOPE && !best.E.tree) { /* CADDIE_PITCH_ROLL: land it short so a perfect strike rolls out to the pin, the roll worked out on a level plane (the real lies, no slope) */
      const du = (PIN.u - b.u) / (Math.hypot(PIN.u - b.u, PIN.v - b.v) || 1), dv = (PIN.v - b.v) / (Math.hypot(PIN.u - b.u, PIN.v - b.v) || 1);
      const roll = E => { const fl = E.fl, A = fl.pts[fl.pts.length - 1], h = groundHW(A.x, A.z), gd = PHYS.ground({ pts: fl.pts, v: fl.v, spin: fl.spin, sand: G.lie === 'sand' }, lieAt, () => h, () => ({ u: 0, v: 0 }), 1 / 120, true, CADDIE_FAST), Z = gd.pts[gd.pts.length - 1] || A; return gd.events.some(e => e.type === 'water') ? null : (Z.x - A.x) * du + (-Z.z + A.z) * dv; }; /* yds it runs on along the line */
      const r = roll(best.E); if (r != null && Math.abs(r) > .5) best = yield* fitTo({ u: PIN.u - du * r, v: PIN.v - dv * r }, best.E); } /* one level roll look-ahead, one refit (the run-out barely changes with a few yards less carry) */
    if (best.s >= s00 - .3 && !pr) { best = { a: a0, D: D0, s: s00, E: E0 }; put(a0, D0); G.D = D0; } /* no better than as it stood: leave it */
    if (CADDIE_TREE_SAFE) G.caddieTree = !!(best.E && best.E.tree); /* CADDIE_TREE_SAFE: the fit's own wind flight hits a tree (known for free) */
    if (CADDIE_TREE_SAFE || HUNT_TEE_PLAN) G.caddieFl = best.E && best.E.fl ? { pl: planShot(), fl: best.E.fl, tree: !!best.E.tree, wk: wvKey(wv) } : null; /* windEnd reuses this flight for the same plan */
    if (atPin && G.mode === 'full' && !best.E.tree) { const dT = Math.hypot(T0.u - b.u, T0.v - b.v), ed = Math.hypot(best.E.u - b.u, best.E.v - b.v) * Math.cos(Math.atan2(best.E.u - b.u, best.E.v - b.v) - a0); /* how far along the line it lands */
      if (G.D >= F - .05 && ed < dT - 3) G.caddieShort = true; else if (UP_REACH && G.club >= UP_REACH.club && G.lie !== 'sand' && G.D >= F - .05 && ed < dT - UP_REACH.tol && groundHW(PIN.u, -PIN.v) - groundHW(b.u, -b.v) >= UP_REACH.rise) { G.caddieShort = true; G.upReach = { need: G.D * dT / Math.max(1, ed) }; } /* UP_REACH: up to a raised green, a little short at full power: one more club is looked at (upReachG) */ else if (G.D <= lo + .05 && ed > dT + 3) G.caddieLong = true; }
    if (FULL_RUNOUT && atPin && G.mode === 'full' && G.club >= 9 && !best.E.tree && (!(LIES[G.lie] && LIES[G.lie].r) || (FULL_RUNOUT_ROUGH && G.lie !== 'sand' && G.D >= lo - .01 && G.D <= F + .01))) { /* (a clean lie only: off a lie with a range the strike's own spread is several times the run-out) (FULL_RUNOUT_ROUGH: off rough too, up to a raised green only, the middle of the lie's range looked at; not when the fit left the yardage outside the club's range: the one-club step reads that) */ const R = FULL_RUNOUT, rq = LIES[G.lie] && LIES[G.lie].r ? .5 * LIES[G.lie].r / LIES[G.lie].f : 0, pd = Math.hypot(PIN.u - b.u, PIN.v - b.v), g = pd >= R.min && pd <= R.max ? sgGeoFast() : null; if (g) yield; if (g && (g.rise > R.rise || g.bank >= R.bank || (!rq && (g.rise <= R.drise || g.gs <= R.gs)))) { /* FULL_RUNOUT */
      const est = function* (E) { yield* psG(); if (rq) { const pl = planShot(), pf = pl.pf || perfectFlight(pl), A = pf.pts[pf.pts.length - 1], m = yield* caddieEndG(1 - rq); yield; if (!m || m.tree || !m.land || m.lie === 'water' || m.lie === 'ob') return null; const k = clamp(Math.hypot(m.land.u - b.u, m.land.v - b.v) / (Math.hypot(A.x - b.u, -A.z - b.v) || 1), .5, 1), lu = b.u + (E.u - b.u) * k, lv = b.v + (E.v - b.v) * k, mu = lu + m.u - m.land.u, mv = lv + m.v - m.land.v, ml = lieAt(mu, mv); return { ru: m.u - m.land.u, rv: m.v - m.land.v, k, d: Math.hypot(PIN.u - mu, PIN.v - mv), on: ml === 'green' }; } /* FULL_RUNOUT_ROUGH: a perfect strike off rough carries the middle of the lie's range (k of the plan's carry: its calm landing over the plan's own calm flight, no extra roll): its landing in the wind and its own run-out */ const e = yield* caddieEndG(1); yield; if (!e || e.tree || !e.land || e.lie === 'water' || e.lie === 'ob') return null; const u = E.u + e.u - e.land.u, v = E.v + e.v - e.land.v, l = lieAt(u, v); return { ru: e.u - e.land.u, rv: e.v - e.land.v, d: e.holed ? 0 : Math.hypot(PIN.u - u, PIN.v - v), on: !!e.holed || l === 'green' }; }; /* the finish: the (wind) landing E plus the calm look-ahead's run-out */
      const pc0 = planCache, tc0 = tableCache, f2t = new Map(F2.tab), f2p = new Map(F2.plan), dir0 = G.dir, D00 = G.D, C = [{ a: Math.atan2(G.dir.u, G.dir.v), D: G.D, B: best }]; C[0].f = yield* est(best.E); let c = C[0]; /* (pc0 .. f2p: the plan and table caches as they stand, put back if the plan stays) */
      for (let k = 0; k < R.K && c.f && !(rq && c.f.d < .5); k++) { const B = yield* fitTo(c.f.k ? { u: b.u + (PIN.u - c.f.ru - b.u) / c.f.k, v: b.v + (PIN.v - c.f.rv - b.v) / c.f.k } : { u: PIN.u - c.f.ru, v: PIN.v - c.f.rv }, null, .1, 2); if (B.E.tree || B.E.lie === 'water' || B.E.lie === 'ob') break; c = { a: B.a, D: B.D, B, f: yield* est(B.E) }; C.push(c); if (rq && !(c.f && C[C.length - 2].f && c.f.d < C[C.length - 2].f.d - .3)) break; } /* land it short of / past the pin by the run-out */ /* (FULL_RUNOUT_ROUGH: no refit once it's within .5 yd, or when the last one didn't help) */
      let w = C[0]; for (const x of C) if (x.f && x.f.on && x.f.d < (w.f && w.f.on ? w.f.d - R.M : 1e9)) w = x;
      G.fullRun = { n: C.length, d0: C[0].f ? +C[0].f.d.toFixed(2) : null, d: w.f ? +w.f.d.toFixed(2) : null, moved: w !== C[0] }; if (w === C[0]) { G.dir = dir0; G.D = D00; planCache = pc0; tableCache = tc0; F2.tab.clear(); for (const [k, v] of f2t) F2.tab.set(k, v); F2.plan.clear(); for (const [k, v] of f2p) F2.plan.set(k, v); } else { put(w.a, w.D); yield* psG(); } if (w !== C[0]) { best = w.B; if (CADDIE_TREE_SAFE) G.caddieTree = false; if (CADDIE_TREE_SAFE || HUNT_TEE_PLAN) G.caddieFl = best.E && best.E.fl ? { pl: planShot(), fl: best.E.fl, tree: false, wk: wvKey(wv) } : null; } } }
  } catch (e) { caddieCarry.err = String(e); G.dir = { u: Math.sin(a0), v: Math.cos(a0) }; G.D = D0; } }
function* upReachG() { /* UP_REACH: one more club only if a perfect strike with it is predicted to finish nearer the pin (its finish in the wind, windEndG; off a lie with a range, the middle of it: the landing scaled and its own run-out, from calm look-aheads), else the club as picked */
  const fin = function* () { yield* psG(); const b = G.ball, L = LIES[G.lie] || {}, rq = L.r && G.mode !== 'sand' ? .5 * L.r / L.f : 0, w = yield* windEndG(caddieWv()); yield; if (!w || w.tree || w.wet) return 1e9; let u = w.u, v = w.v; /* (windEndG: this plan's own wind flight and roll) */
    if (rq) { const e = yield* caddieEndG(1); yield; const m = e && !e.tree && e.land ? yield* caddieEndG(1 - rq) : null; yield; if (!m || m.tree || !m.land || m.lie === 'water' || m.lie === 'ob') return 1e9; const k = clamp(Math.hypot(m.land.u - b.u, m.land.v - b.v) / (Math.hypot(e.land.u - b.u, e.land.v - b.v) || 1), .5, 1); u = b.u + (w.lu - b.u) * k + m.u - m.land.u; v = b.v + (w.lv - b.v) * k + m.v - m.land.v; } /* off a lie with a range: the middle of it (its landing, its own run-out) */
    return Math.hypot(PIN.u - u, PIN.v - v) + (lieAt(u, v) === 'green' ? 0 : UP_REACH.off); };
  const c0 = G.club, R = UP_REACH, [lo1, hi1] = modeRange(c0 - 1, 'full'), need = G.upReach.need;
  const d0 = yield* fin(), k0 = { club: G.club, Feff: G.Feff, D: G.D, dir: G.dir }, pc0 = planCache, tc0 = tableCache, f2t = new Map(F2.tab), f2p = new Map(F2.plan); let d1 = 1e9; /* the next club at the yardage it needs (at its shortest when that's below its full swing's range), looked at in place (no fit), everything put back */
  G.club = c0 - 1; G.Feff = meterTop(c0 - 1); G.D = clamp(need, lo1, hi1); try { d1 = yield* fin(); } finally { G.club = k0.club; G.Feff = k0.Feff; G.D = k0.D; G.dir = k0.dir; planCache = pc0; tableCache = tc0; }
  const on = d1 < d0 - R.M; G.upReachT = { need: +need.toFixed(1), lo1, d0: +d0.toFixed(2), d1: +d1.toFixed(2), on: on ? 1 : 0 }; if (on) yield* setClubG(c0 - 1); else { F2.tab.clear(); for (const [k, v] of f2t) F2.tab.set(k, v); F2.plan.clear(); for (const [k, v] of f2p) F2.plan.set(k, v); } } /* (taken: the next club's carry table, just built, is kept for its fit) */
function caddieCarry(atPin) { return runG(caddieCarryG(atPin)); }
function drCls(E) { if (!E || E.tree) return 6; if (E.wet) return 7; const l = lieAt(E.u, E.v); return l === 'green' ? 0 : l === 'fringe' ? 1 : l === 'fairway' ? 2 : l === 'rough' || (PINE_ROUGH && l === 'pine') ? 3 : l === 'trees' ? 6 : l === 'water' || l === 'ob' ? 7 : 4; } /* DOWN_RUN: where a finish lies, best first: green, fringe, fairway, rough, sand/deep/pine/fescue, trees, water/OB */
function* downRunG() { /* DOWN_RUN: -> true when it changed the caddie's club or plan */
  const R = DOWN_RUN; G.drun = null; if (!R || !G.ball || G.modeManual || G.mode !== 'full' || !HOLE || G.lie === 'green' || !GREEN) return false;
  if (G.lie === 'tee' ? HOLE.par !== 3 : !!(LIES[G.lie] && LIES[G.lie].r) && !(R.rough && G.lie === 'rough')) return false; /* a par 3's tee shot, or an approach off a clean lie (tee, fairway) or (rough) the rough */
  const LQ = LIES[G.lie] || {}, lq = LQ.r ? .5 * LQ.r / LQ.f : 0; /* off the rough a perfect strike carries the middle of the lie's range: 1 - lq of the plan's (clean) carry, so that is the strike looked at */
  const b = G.ball, pd = pinDist(); if (pd < R.min) return false; const fu = (PIN.u - b.u) / (pd || 1), fv = (PIN.v - b.v) / (pd || 1), al = (u, v) => (u - b.u) * fu + (v - b.v) * fv;
  const wv = caddieWv(), drop = groundHeight(b.u, b.v) - groundHeight(PIN.u, PIN.v);
  const endK = function* (k) { if (k === 1) { const E = yield* windEndG(wv); yield; return E; } const D0 = G.D; G.D = D0 * k; yield* psG(); try { PHYS.speedFromTable(tableCache.tbl, G.D); } catch (e) {} yield; let E; try { E = yield* windEndG(wv); } finally { G.D = D0; } yield* psG(); return E; }; /* the finish of a strike of k x the plan's meter yardage (unclamped), in the shown wind */
  const fin = function* () { yield* ptG(); let red = false; try { red = !!planShot().tree; } catch (e) { red = true; } const E = yield* endK(1 - lq); if (E.tree) return { E, s: 1e4, c: 6 }; const c = drCls(E), d = Math.hypot(E.u - PIN.u, E.v - PIN.v), T = targetUV(); return { E, c, d, s: c * 100 + d + (red || underCrown(T.u, T.v) ? 1e3 : 0) }; }; /* scored on where a perfect strike in the shown wind FINISHES (its real roll): the lie first, then the yds from the pin; a red calm line or a marker under a crown never wins */
  let r0; try { r0 = yield* fin(); } catch (e) { return false; } const E0 = r0.E; if (E0.tree || E0.lu == null) return false; /* (into a tree: the tree rules' business) */
  if (Math.hypot(E0.lu - PIN.u, E0.lv - PIN.v) > Math.max(R.near, pd * .1)) return false; /* only a plan that lands at the pin (not a lay-up or a fairway spot) */
  const past = al(E0.u, E0.v) - pd; if (!(past > R.past && (r0.c > 0 || (past >= R.rm && drop >= R.drop)))) return false; /* it runs on past the pin and off the green (or a long way past a pin below the ball) */
  const snap = () => ({ club: G.club, mode: G.mode, Feff: G.Feff, dir: G.dir, D: G.D, ct: G.caddieTree, fl: G.caddieFl, sh: G.caddieShort, lg: G.caddieLong });
  const put = q => { G.club = q.club; G.mode = q.mode; applyModeTempo(); G.Feff = q.Feff; G.dir = q.dir; G.D = q.D; G.caddieTree = q.ct; G.caddieFl = q.fl; G.caddieShort = q.sh; G.caddieLong = q.lg; };
  const s0 = snap(), c0 = G.club, rho = { u: E0.u - E0.lu, v: E0.v - E0.lv }, kr = Math.hypot(E0.lu - b.u, E0.lv - b.v) / (G.D || 1); /* rho: the default's run-out; kr: its landing yds per meter yd (wind, drop) */
  let K = null; { const T = targetUV(); K = { a: Math.atan2(T.u - b.u, T.v - b.v) - Math.atan2(E0.lu - b.u, E0.lv - b.v), k: G.D / (Math.hypot(E0.lu - b.u, E0.lv - b.v) || 1) }; } /* the default's own wind allowance, to start each fit from */
  const fitL = function* (L) { /* aim and length so a perfect strike in the shown wind LANDS on L (as TEE_FINISH's fit: aim off at most 0.1 rad, 3 flights at most) */
    const aT = Math.atan2(L.u - b.u, L.v - b.v), dT = Math.hypot(L.u - b.u, L.v - b.v); let a = clamp(aT + K.a, aT - .1, aT + .1), D = dT * K.k, bst = null;
    for (let k = 0; k < 3; k++) { G.dir = { u: Math.sin(a), v: Math.cos(a) }; G.D = clamp(D, dmin(), dmax()); yield* psG(); try { PHYS.speedFromTable(tableCache.tbl, G.D); } catch (e) {} yield; if (!wv) yield* ptG(); const pl = planShot(), fl = !wv && pl.pf ? pl.pf : perfectFlight(pl, wv); yield; const P = fl.pts[fl.pts.length - 1], eu = P.x, ev = -P.z, th = !!(yield* fthG(fl.pts)), e = Math.hypot(eu - L.u, ev - L.v) + (th ? 40 : 0); yield;
      if (!bst || e < bst.e) bst = { e, dir: G.dir, D: G.D, pl, fl, a, eu, ev, th }; const ed = Math.hypot(eu - b.u, ev - b.v); if (e < .5 || ed < .5) break; const Dp = G.D; a = clamp(a + aT - Math.atan2(eu - b.u, ev - b.v), aT - .1, aT + .1); D = G.D * dT / ed; if (clamp(D, dmin(), dmax()) === Dp && Math.abs(a - bst.a) < 1e-4) break; } /* (pinned at the end of its range: no more flights) */
    G.dir = bst.dir; G.D = bst.D; yield* psG(); G.caddieShort = G.caddieLong = false; G.caddieTree = bst.th; G.caddieFl = { pl: planShot(), fl: bst.fl, tree: bst.th, wk: wvKey(wv) }; }; /* (windEndG reuses this flight) */
  const pen = E => E.tree ? R.pen[6] + 30 : R.pen[drCls(E)] + Math.hypot(E.u - PIN.u, E.v - PIN.v); /* (the spread's score: a lie's cost in yds, plus the yds from the pin) */
  const C = [], tr = [[c0, 'def', r0.c, +r0.d.toFixed(1)]];
  try { for (let i = c0; i <= Math.min(c0 + R.clubs, CLUBS.length - 1); i++) { if (!modeAllowed('full', i)) continue; const [lo, hi] = modeRange(i, 'full'); if (hi * kr + Math.hypot(rho.u, rho.v) * 1.3 < pd - R.near) break; /* (can't get there even with the run-out: nor can a shorter one) */
      G.club = i; G.mode = 'full'; applyModeTempo(); G.Feff = meterTop(i, 'full'); let L = { u: PIN.u - rho.u + fu * lq * pd, v: PIN.v - rho.v + fv * lq * pd }, ok = false; /* (off the rough the plan's own landing is lq of the way past the middle strike's) */
      for (let j = 0; j < R.fits; j++) { yield* fitL(L); const q = yield* fin(); tr.push([i, j, q.c, +(q.d || 0).toFixed(1), +G.D.toFixed(1)]); if (q.s < 1e3) { C.push({ s: q.s, p: pen(q.E), st: snap(), i }); if (q.c === 0 && q.d < R.ok) ok = true; } if (q.E.tree || q.E.lu == null || q.d < 1.5) break; { const m = al(q.E.u, q.E.v) - pd; if ((m > 0 && G.D <= dmin() + .05) || (m < 0 && G.D >= dmax() - .05)) break; } /* (pinned at the end of its range: a refit can't move it) */ L = LQ.r ? { u: L.u + PIN.u - q.E.u, v: L.v + PIN.v - q.E.v } : { u: q.E.lu + PIN.u - q.E.u, v: q.E.lv + PIN.v - q.E.v }; } /* landed short by the run-out, then once more by the finish's miss */
      if (ok) break; } /* (on the green near the pin: no need to look at a shorter club) */
  } catch (e) { downRunG.err = String(e); C.length = 0; }
  const spread = function* (st, p0) { put(st); yield* psG(); const D0 = G.D; let s = R.wp * p0; for (const [k, w] of R.sp) { G.D = D0 * (1 - lq) * (1 + (k - 1) * (1 + lq * 10)); yield* psG(); try { PHYS.speedFromTable(tableCache.tbl, G.D); } catch (e) {} yield; /* (its carry-table rows get a slice of their own) */ const E = yield* windEndG(wv); yield; s += w * pen(E); } G.D = D0; return s; }; /* a perfect strike's finish and the light and heavy ones in sp (the meter yardage, unclamped; off the rough, around the middle of its range, spread wider): the plan has to hold up to an ordinary strike too */
  let best = null; try { C.sort((x, y) => x.p - y.p); const top = C.filter(c => c.p < pen(E0) - R.M).slice(0, R.top); /* (only a plan whose perfect strike already finishes clearly better) */
    if (top.length) { const sd0 = yield* spread(s0, pen(E0)); tr.push(['spread', +sd0.toFixed(1)]); for (const c of top) { c.sd = yield* spread(c.st, c.p); tr.push([c.i, 'spread', +c.p.toFixed(1), +c.sd.toFixed(1)]); if (c.sd < sd0 - R.M && (!best || c.sd < best.sd)) best = c; } } } catch (e) { downRunG.err = String(e); best = null; }
  downRunG.tr = tr;
  if (best) { put(best.st); yield* psG(); G.drun = { ball: G.ball, club: G.club, c0, s: +best.sd.toFixed(1), p: +best.p.toFixed(1), d0: +r0.d.toFixed(1), c0s: r0.c }; return true; }
  put(s0); yield* psG(); return false; }
__SP.$cd9224c3 = () => { if (DOWN_RUN) window.__DR = { get tr() { return downRunG.tr; }, get err() { return downRunG.err; } };
}; /* DOWN_RUN: test hook */
function* caddieFitG(atPin) {
  G.caddieShort = false; G.caddieLong = false; G.caddieTree = false; G.caddieFl = null; if (CADDIE_CARRY) { const T = PUNCH_CLUB && G.ball ? targetUV() : null; yield* caddieCarryG(atPin); if (T) G.fitT = { ...T, atPin, ball: G.ball, dir: G.dir, D: G.D, club: G.club, mode: G.mode }; return; } /* PUNCH_CLUB: the spot this fit aimed the shot at, and what it left (a later move, e.g. a tree escape, makes it stale) */ if (atPin ? !CADDIE_ELEV : !AIM_ROLLFIT) return; if (!G.ball || G.mode === 'putt' || G.mode === 'sand' || G.lie === 'green') return;
  const b = G.ball, F = dmax(), lo = dmin(), a0 = Math.atan2(G.dir.u, G.dir.v), D0 = G.D, bad = l => l === 'water' || l === 'ob' || l === 'sand' || l === 'trees';
  const put = (a, D) => { G.dir = { u: Math.sin(a), v: Math.cos(a) }; G.D = clamp(D, lo, F); };
  try { placeBall(); /* the plan launches from the ball's resting height: set it for this spot first */
    if (atPin) { /* CADDIE_ELEV: finish at the pin */
      const pd = Math.hypot(PIN.u - b.u, PIN.v - b.v), aP = Math.atan2(PIN.u - b.u, PIN.v - b.v), sc = E => E.holed ? 0 : Math.hypot(E.u - PIN.u, E.v - PIN.v) + (E.tree || bad(E.lie) ? 40 : 0) + (bad(E.landLie) ? 25 : 0);
      let E = caddieEnd(), a = a0, D = D0; const s0 = sc(E), E0 = E; let best = { a, D, s: s0, E };
      for (let k = 0; k < 4 && best.s > .5; k++) { const ed = Math.hypot(E.u - b.u, E.v - b.v); if (ed < .5) break;
        a = clamp(a + aP - Math.atan2(E.u - b.u, E.v - b.v), aP - .1, aP + .1); D = clamp(D * pd / ed, lo, F); put(a, D); E = caddieEnd(); const s = sc(E); if (s < best.s) best = { a, D: G.D, s, E }; }
      if (best.s < s0 - .3) put(best.a, best.D); else { best = { a: a0, D: D0, E: E0 }; G.dir = { u: Math.sin(a0), v: Math.cos(a0) }; G.D = D0; }
      if (G.mode === 'full' && best.D >= F - .05 && !best.E.holed && Math.hypot(best.E.u - b.u, best.E.v - b.v) < pd - 3) G.caddieShort = true; /* full power still finishes short */
      return; }
    /* AIM_ROLLFIT: a fairway spot: the finish has to sit on the fairway (this hole's own, on a traced course) 3 yds in from the edge */
    const own = AUGD && AUGD.own ? (u, v) => AUGD.own.some(q => inPB(u, v, q)) : () => true, fw = (u, v) => { const l = lieAt(u, v); return l === 'green' || l === 'fringe' || (l === 'fairway' && own(u, v)); };
    const safe = (u, v, m) => fw(u, v) && [0, 1, 2, 3, 4, 5, 6, 7].every(k => fw(u + Math.sin(k * .7854) * m, v + Math.cos(k * .7854) * m)), ok = E => !E.tree && !bad(E.lie) && (E.holed || safe(E.u, E.v, 3));
    const near = E => { for (let r = 1.5; r <= 45; r += 1.5) { let bs = null, bd = 1e9; for (let k = 0; k < 24; k++) { const u = E.u + Math.sin(k * .2618) * r, v = E.v + Math.cos(k * .2618) * r; if (!safe(u, v, 3.5)) continue; const d = Math.hypot(u - PIN.u, v - PIN.v); if (d < bd) { bd = d; bs = { u, v }; } } if (bs) return { ...bs, r }; } return null; }; /* nearest safe spot (the ring's one nearest the hole) */
    let E = caddieEnd(); if (ok(E)) return;
    let S = near(E); const r0 = S ? S.r : 99; let best = null, bestR = r0, T = { u: b.u + G.dir.u * G.D, v: b.v + G.dir.v * G.D };
    for (let k = 0; k < 4 && S; k++) { T = { u: T.u + S.u - E.u, v: T.v + S.v - E.v }; const a = Math.atan2(T.u - b.u, T.v - b.v); if (Math.abs(a - a0) > .45) break;
      put(a, Math.hypot(T.u - b.u, T.v - b.v)); E = caddieEnd(); if (ok(E)) { best = { a, D: G.D }; break; } S = near(E); if (S && S.r < bestR) { bestR = S.r; best = { a, D: G.D }; } }
    if (best) put(best.a, best.D); else { G.dir = { u: Math.sin(a0), v: Math.cos(a0) }; G.D = D0; }
  } catch (e) { caddieFit.err = String(e); G.dir = { u: Math.sin(a0), v: Math.cos(a0) }; G.D = D0; } }
function caddieFit(atPin) { return runG(caddieFitG(atPin)); }
function* setClubG(i, reaim = true) {
  if (FESCUE && G.lie === 'fescue' && G.mode !== 'putt' && i < FESCUE_LONGEST) i = FESCUE_LONGEST; /* FESCUE: one more club up never reaches a wood */
  if (DRIVER_TEE_ONLY && G.lie !== 'tee' && G.mode !== 'putt' && i < 1) i = 1; /* DRIVER_TEE_ONLY: club up from the 3 wood stops at the 3 wood */
  G.club = i; if (!modeAllowed(G.mode, i)) { G.mode = G.lie === 'green' ? 'putt' : 'full'; applyModeTempo(); } else if (CLUB_DIFF) applyModeTempo(); /* CLUB_DIFF: each club has its own tempo window */
  G.Feff = meterTop(i, G.mode);
  if (reaim) { if (CLUB_WIND && cwPin()) yield* cwAimG(); else yield* autoAimG(); } else G.D = clamp(G.D, dmin(), dmax()); /* CLUB_WIND: a club picked on plays-like whose calm range doesn't hold the pin is aimed at the pin itself */
  updateHUD(); tracerDirty = true;
  if (G.view === 'aim' && !G.drop && typeof startCamTween === 'function' && !tutFrameLock()) { aimFrame = null; startCamTween(.7); }
}
function setClub(i, reaim = true) { return runG(setClubG(i, reaim)); }
const WIND_CALMER = true; /* Neil (11-17 07:22): "Let's make strong wind not happen too often. Most times it should be 10 mi/h or less." Each hole's prevailing wind = 2 + 14*r^2.2 mph (one random draw, as before, so MP rooms stay in step): about 80% of holes 10 mph or less, about 20% 11-16 (9% at 14 or more), average about 6; the Hunt's 1st, off the lake, 10 (was 12). Gusts and drift unchanged. false = 4-14 uniform, the Hunt's 1st 12 */
/* wind: each hole has a prevailing wind that stays put; it breathes a little all the time (a few degrees, a mph or two) and now and then gusts,
   always from about the same quarter. The shot takes whatever is blowing at the moment it's struck */
const OSLER1_WIND = true; /* the first hole's fixed 10 mph 'off the lake' wind (Hunt 1's) doesn't apply on OslerBrook: its hole 1 rolls a wind like any other hole. false = as v433 */
const OSLER3_WIND = true; /* osler5 (Neil 18 Nov, his club: OslerBrook 3 plays "into the prevailing winds"): hole 3's wind blows in the player's face, 6 in 10 within 20 deg of straight in, else quartering (35-55 deg). Strength as on any hole; no new random draws (MP stays in step). false = as before */
const PREVAIL_WIND = true; /* Neil (18 Nov 09:32-09:39): each course's prevailing wind. A hole's wind is still one roll (strength as before); its direction comes from the course's mix of directions it blows FROM (true compass): OslerBrook and Augusta W (half within 30 deg, the rest anywhere else), the Hunt W 45% / NE 25% (within 30 deg) / the rest anywhere else; OslerBrook 3 keeps OSLER3_WIND. Every hole 1 rolls too (no fixed 'off the lake' 10 mph). The rolled angle is remapped: no new random draws, a room's phones stay in step. false = as v434. Re-apply: opine/patch_wind.py */
const PREVAIL = { osler: [[270, .5]], augusta: [[270, .5]], hunt: [[270, .45], [45, .25]] }, PREVAIL_BRG = { hunt: { 1: 32.4, 2: 314.3, 3: 335.2, 4: 163.1, 5: 339.0, 6: 216.6, 7: 150.9, 8: 225.3, 9: 119.8 }, augusta: { 1: 305.9, 2: 169.7, 3: 311.3, 4: 269.2, 5: 164.5, 6: 14.1, 7: 114.0, 8: 349.8, 9: 125.5, 10: 186.0, 11: 219.4, 12: 213.6, 13: 327.0, 14: 89.5, 15: 285.2, 16: 335.5, 17: 105.3, 18: 17.9 } }; /* PREVAIL: [compass FROM, share within 30 deg]; PREVAIL_BRG: each hole's tee-to-pin bearing, true north (Hunt: its builder, hole 1 from osm.json + 1.2 deg grid convergence; Augusta: the OSM builder; OslerBrook: its data, +0.5 deg) */
function prevailFrom(q, L, b) { let from = null, c = 0; for (const [d, p] of L) { if (q < c + p) { from = d + ((q - c) / p - .5) * 60; break; } c += p; } if (from == null) { const x = L[0][0] + 30, ex = L.map(([d]) => (((d - 30 - x) % 360) + 360) % 360).sort((u, v) => u - v); let pos = (q - c) / (1 - c) * (360 - 60 * L.length); for (const o of ex) if (pos >= o) pos += 60; from = x + pos; } return (b - 90 - from) * Math.PI / 180; } /* RIV_WIND: prevailAng's rule for a given mix and bearing */
function prevailAng(q, cid, n) { /* PREVAIL_WIND: q in [0, 1) (the hole's own uniform roll) -> the wind's angle in the hole's frame (null: no table for it) */
  const L = PREVAIL[cid]; let b = PREVAIL_BRG[cid] ? PREVAIL_BRG[cid][n] : null;
  if (cid === 'osler') { const F = typeof OSLER_HOLES === 'object' && OSLER_HOLES[n] && OSLER_HOLES[n].meta && OSLER_HOLES[n].meta.frame; b = F ? F.bearing_deg_grid + .5 : null; }
  if (RIV_WIND && cid === 'riviera') { const F = typeof RIV_HOLES === 'object' && RIV_HOLES[n] && RIV_HOLES[n].meta && RIV_HOLES[n].meta.frame_riv; b = F ? F.bearing_deg_grid - .8 : null; return F ? prevailFrom(q, [[245, .5]], b) : null; } /* RIV_WIND (UTM 11N grid -> true: -0.8 deg) */
  if (!L || b == null) return null; let from = null, c = 0;
  for (const [d, p] of L) { if (q < c + p) { from = d + ((q - c) / p - .5) * 60; break; } c += p; }
  if (from == null) { const x = L[0][0] + 30, ex = L.map(([d]) => (((d - 30 - x) % 360) + 360) % 360).sort((u, v) => u - v); let pos = (q - c) / (1 - c) * (360 - 60 * L.length); for (const o of ex) if (pos >= o) pos += 60; from = x + pos; } /* the rest: evenly round the circle outside the arcs */
  return (b - 90 - from) * Math.PI / 180; }
__SP.WIND = () => ((() => { let R = Math.random; const ph = [0, 0, 0, 0].map(() => R() * 6.283); /* (R: MP hook, see rng) */ let base = { mph: 12, ang: Math.PI * .95 }, T = 0, g = { at: 14 + R() * 18, t: -1, dur: 0, amp: 0, da: 0 }, shown = null;
  const env = () => { if (g.t < 0) return 0; const up = 1.2, down = 1.8; return g.t < up ? g.t / up : g.t < up + g.dur ? 1 : Math.max(0, 1 - (g.t - up - g.dur) / down); };
  function update(dt) { T += dt;
    if (TUT_CALM && CID === 'tut') { g.t = -1; g.at = T + 15; } /* TUT_CALM: no gusts */
    if (g.t < 0 && T > g.at) { g.t = 0; g.dur = 1.5 + R() * 2.5; g.amp = (2.5 + R() * 4.5) * Math.min(1.2, .45 + base.mph / 14); g.da = (R() - .5) * .25; try { if (SOUND) SND.gust(g.dur, base.mph); } catch (e) {} } /* SND_WIND: most gusts are heard through the pines (its own random numbers: the wind's seeded R is untouched) */
    if (g.t >= 0) { g.t += dt; if (g.t > 3 + g.dur) { g.t = -1; g.at = T + 15 + R() * 25; } }
    const e = env(), tw = 6.283;
    G.wind = { mph: Math.max(WIND_MIN, base.mph * (1 + .1 * Math.sin(T * tw / 33 + ph[2]) + .05 * Math.sin(T * tw / 11 + ph[3])) + g.amp * e), ang: base.ang + .15 * Math.sin(T * tw / 47 + ph[0]) + .07 * Math.sin(T * tw / 19 + ph[1]) + g.da * e };
    if (TUT_CALM && CID === 'tut') G.wind.mph = WIND_MIN; /* TUT_CALM (WIND_MIN: 1 mph, never 0) */
    const m = Math.round(G.wind.mph); if (m !== shown) { shown = m; const el = document.getElementById('windNum'); if (el) el.innerHTML = `${m}<small>mph</small>`; } if (!MENU.on && G.dir) updateWindArrow(); } /* only ever called from the frame loop, after MENU exists */
  function hole(n) { base = CID === 'tut' ? { mph: TUT_CALM ? WIND_MIN : 3, ang: Math.PI * .9 } /* TUT_HOLE: a light breeze, so the tutorial's shots go where they're aimed */ : n === 1 && !PREVAIL_WIND && !(OSLER1_WIND && CID === 'osler') ? { mph: WIND_CALMER ? 10 : 12, ang: Math.PI * .95 } : { mph: WIND_CALMER ? Math.round(2 + 14 * Math.pow(R(), 2.2)) : Math.round(4 + R() * 10), ang: R() * 6.283 }; if (PREVAIL_WIND && HOLE && !(OSLER3_WIND && CID === 'osler' && HOLE.n === 3)) { const a = prevailAng(base.ang / 6.283, CID, HOLE.n); if (a != null) base.ang = a; } /* PREVAIL_WIND */ if (OSLER3_WIND && CID === 'osler' && HOLE && HOLE.n === 3) { const q = base.ang / 6.283, side = q < .8 ? -1 : 1; base.ang = Math.PI * 1.5 + (q < .6 ? (q / .6 - .5) * .7 : side * (.61 + ((q - .6) % .2) / .2 * .35)); } /* OSLER3_WIND */ shown = null; G.wind = { mph: Math.max(WIND_MIN, base.mph), ang: base.ang }; flag.aim(base); } /* no update() here: it runs at boot, before MENU and the HUD exist */ /* the Hunt's 1st: off the lake, as it always was */
  return { update, hole, gusting: () => g.t >= 0, rng(f) { R = f || Math.random; } /* MP hook: a room seeds each hole's wind */, get base() { return base; } /* base: the hole's prevailing wind (CADDIE_WIND) */ }; })());
function newWind() {} /* retired: the wind no longer re-rolls every shot (WIND keeps the hole's prevailing wind, with drift and gusts) */
/* CART PATHS: a ball that comes to rest on a cart path gets a free drop at the nearest spot off it that's no nearer the hole, silently (Neil: no message). */
function cartGap(u, v) { const L = AUGD ? (AUGD.PATHS || []).map(P => [P, 2.2]) : [[PATH, 2.4], [PATH2, 2.2]]; let m = 1e9;
  for (const [P, w] of L) for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], bx = b[0] - a[0], by = b[1] - a[1], t = clamp(((u - a[0]) * bx + (v - a[1]) * by) / (bx * bx + by * by || 1), 0, 1); m = Math.min(m, Math.hypot(u - a[0] - bx * t, v - a[1] - by * t) - (w + .9) / 2); }
  return m; } /* yards from the painted edge of the nearest path (negative: on it) */
function cartDrop(u, v) { if (cartGap(u, v) > 0) return null;
  const d0 = Math.hypot(u - PIN.u, v - PIN.v), ok = L => L !== 'water' && L !== 'ob' && L !== 'sand' && L !== 'green';
  for (let r = .5; r <= 12; r += .5) { let best = null; for (let k = 0; k < 32; k++) { const a = k / 32 * 6.283185, cu = u + Math.cos(a) * r, cv = v + Math.sin(a) * r;
      if (cartGap(cu, cv) < .4 || Math.hypot(cu - PIN.u, cv - PIN.v) < d0 - .01 || !ok(lieAt(cu, cv))) continue; const dd = Math.hypot(cu - PIN.u, cv - PIN.v); if (!best || dd < best.dd) best = { u: cu, v: cv, dd }; }
    if (best) return best; }
  return null; }
const PRE_LINE_LIVE = true; /* ROLLBACK: false -> as v387. The caddie's pre-shot line names {club} when it's said; a new setup that lands later (MP: the next turn arriving after the 'next' tap's line, a gust re-picking the club; a test harness moving the ball) used to leave that line up naming a club no longer in hand. With it on a pre-shot line still on screen (or queued) is taken down when a new setup starts, and on your own MP turn a fresh one is said for the club now in hand */
let PRE_HUSHED = false;
function hushPre() { PRE_HUSHED = false; if (!PRE_LINE_LIVE) return; try { PRE_HUSHED = AV.hushPre(); } catch (e) {} } /* (AV exists from boot on; a setup before it has nothing to take down) */
function setupShot(u, v, lie) { hushPre(); caddieCancel(); WSNAP = { ...G.wind }; try { setupShotW(u, v, lie); } finally { WSNAP = null; } }
function setupShotW(u, v, lie) { if (CADDIE_FAST2) { HUD_HOLD++; try { setupShot0(u, v, lie); } finally { HUD_HOLD--; } updateHUD(); return; } setupShot0(u, v, lie); }
/* PITCH_FIT2 guard: does the plan as it stands end in trouble? The red tracer, the fit's own wind flight on a crown, or a perfect strike (calm: the top, middle, three quarters and short end of the lie's range; the wind: the top) knocked down by a tree or finishing in water or OB */
function* pfBadG() { if (!G.ball || G.mode === 'putt') return false; const W = l => l === 'water' || l === 'ob';
  yield* ptG(); if (planShot().tree || G.caddieTree) return true;
  const b = G.ball, P = PIN, pd = Math.hypot(P.u - b.u, P.v - b.v) || 1, fu = (P.u - b.u) / pd, fv = (P.v - b.v) / pd; let wetNear = false; /* water or OB anywhere a pitch on this line could finish (the line to 15 yds past the pin, 12 yds either side): else the range looks only need the tree test (no roll) */
  for (let s = 0; s <= pd + 15 && !wetNear; s += 3) for (let l = -12; l <= 12; l += 4) { const z = lieAt(b.u + fu * s + fv * l, b.v + fv * s - fu * l); if (W(z)) { wetNear = true; break; } }
  const e1 = yield* caddieEndG(1, 1, !wetNear); if (e1.tree || W(e1.lie) || W(e1.landLie)) return true;
  const L = LIES[G.lie] || {}; if (L.r && G.mode !== 'sand') for (const cf of [1 - .5 * L.r / L.f, 1 - .75 * L.r / L.f, 1 - L.r / L.f]) { const e2 = yield* caddieEndG(cf, 1, !wetNear); if (e2.tree || W(e2.lie) || W(e2.landLie)) return true; }
  const wv = wetNear ? caddieWv() : null; if (wv) { const Z = yield* windEndG(wv); if (Z.tree || Z.wet) return true; }
  return false; }
/* TREE_FIT: the ball is in or beside the trees and the plan's line is red, or the lie's spread clips a crown: pick a clear escape that stays clear across a good strike's spread. Returns true when it changed the plan */
function* treeFitG() { if (!G.ball || G.mode === 'putt' || G.mode === 'sand' || G.lie === 'green' || G.lie === 'tee' || G.modeManual) return false;
  const b = G.ball; if (!TREES.some(t => Math.abs(t.u - b.u) < treeExt(t) + TF.NEAR && Math.abs(t.v - b.v) < treeExt(t) + TF.NEAR && Math.hypot(t.u - b.u, t.v - b.v) < treeExt(t) + TF.NEAR)) return false;
  const L = LIES[G.lie] || {}, rr = L.r ? L.r / L.f : 0, V = rr ? [[1 - rr / 2, .96], [1 - rr / 2, 1.04], [1 - rr, 1]] : [[1, .96], [1, 1.04]]; /* a good strike's spread: the lie's range (middle and short end), a touch lower and higher (the launch jitter) */
  let lat = TF.LAT; const clear = function* () { let red = true; try { yield* ptG(); red = !!planShot().tree; } catch (e) {} yield; if (red) return false; for (const [cf, lm] of V) { const e = yield* caddieEndG(cf, lm, true); yield; if (e.tree) return false; } if (lat && (yield* latHitG(lat))) return false; return true; }; /* (treeOnly looks: no roll unless a tree is hit) (TREE_LAT: and a strike a little off line either way) */
  if (!G.caddieTree && (yield* clear())) return false; /* the usual case: the line and its spread are clear */
  const m0 = G.mode, c0 = G.club, d0 = { ...G.dir }, D0 = G.D, F0 = G.Feff, ap0 = G.autoPunch, aP = Math.atan2(PIN.u - b.u, PIN.v - b.v), pd = Math.hypot(PIN.u - b.u, PIN.v - b.v), wv = caddieWv();
  const put = (m, c, a, D) => { G.mode = m; G.club = c; applyModeTempo(); G.Feff = meterTop(c, m); G.dir = { u: Math.sin(a), v: Math.cos(a) }; G.D = clamp(D, dmin(), dmax()); };
  const opts = [[m0, c0]]; { let cp = -1; for (let i = 10; i >= 1; i--) if (modeAllowed('punch', i) && modeRange(i, 'punch')[1] >= Math.min(pd, modeRange(1, 'punch')[1])) { cp = i; break; } if (cp < 0) cp = 1; if (!(m0 === 'punch' && c0 === cp)) opts.push(['punch', cp]); const cl = Math.max(1, cp - 2); if (cl !== cp && modeAllowed('punch', cl)) opts.push(['punch', cl]); } /* the club in hand, a punch that reaches (the most lofted), and a lower one */
  const C = []; for (const o of TF.OFF) for (const [m, c] of opts) for (const k of TF.K) { const R = modeRange(c, m), D = Math.max(R[0], Math.min(R[1], pd) * k), adv = Math.min(D, pd) * Math.cos(o * Math.PI / 180); C.push({ m, c, a: aP + o * Math.PI / 180, D, adv: adv - Math.abs(o) * .05 - (m === m0 && c === c0 ? 0 : .5) }); }
  C.sort((x, y) => y.adv - x.adv);
  const RANK = l => TF.PEN[l] ?? 10, held = []; let n = 0;
  for (let pass = 0; pass < 2; pass++) { if (pass) { if (held.length || !lat) break; lat = null; n = 0; put(m0, c0, Math.atan2(d0.u, d0.v), D0); G.Feff = F0; G.autoPunch = ap0; if (!G.caddieTree && (yield* clear())) { G.mode = m0; G.club = c0; applyModeTempo(); G.Feff = F0; G.dir = d0; G.D = D0; G.autoPunch = ap0; return false; } } /* TREE_LAT: nothing holds a little off line either way: the plan in hand if it's clear on a straight strike (as v758), else v758's search */
  try { for (const q of C) { if (n++ >= TF.TRY || held.length >= TF.KEEP) break; put(q.m, q.c, q.a, q.D); if (q.D < dmin() - .01) continue; const T = targetUV(), lt = lieAt(T.u, T.v); if (lt === 'water' || lt === 'ob') continue;
      yield* psG(); if (!(yield* clear())) continue; if (yield* caddieWetG()) continue; /* AIM_SAFE's own look: never wet across the lie's range */
      const e = yield* caddieEndG(1 - rr / 2, 1, false); yield; if (e.tree || e.lie === 'water' || e.lie === 'ob') continue;
      if (wv) { const Z = yield* windEndG(wv); yield; if (Z.tree || Z.wet) continue; } /* (and in the wind, a perfect strike) */
      const und = underCrown(e.u, e.v), s = Math.hypot(PIN.u - e.u, PIN.v - e.v) + RANK(e.lie) + (und ? 30 : 0); held.push({ ...q, D: G.D, s }); }
  } catch (e) { treeFitG.err = String(e); } }
  if (held.length) { const w = held.reduce((x, y) => y.s < x.s ? y : x); put(w.m, w.c, w.a, w.D); if (w.m !== m0 || w.c !== c0) G.autoPunch = w.m === 'punch' && m0 !== 'punch' ? { mode: m0, club: c0 } : ap0; tracerDirty = true; return true; }
  G.mode = m0; G.club = c0; applyModeTempo(); G.Feff = F0; G.dir = d0; G.D = D0; G.autoPunch = ap0; return false; }
function* setupShotG(u, v, lie, pfOff = false) { if (CADDIE_FAST5) P5W = 0; /* CADDIE_FAST5 */ if (PITCH_FIT2) { PF2X = pfOff ? PF2_OFF : PF2; G.pfT = false; } if (CHIP_FIT) G.cfTry = -1; /* (CHIP_FIT: the wedge PITCH_FIT2's step tried, so it isn't tried twice) */ /* (pfOff: the guard's second look, as v413) */
  if (TREE_UNSTICK) { G.treeGrace = null; if (lie !== 'tee') { const n = treeFree(u, v); if (n) { u = n.u; v = n.v; if (lie) lie = lieAt(u, v); } } }
  G.ball = { u, v }; G.lie = lie || lieAt(u, v); if (G.lie === 'water') G.lie = 'rough'; if (HUNT2_WIND_RIGHT) G.h2wB = G.ball; /* HUNT2_WIND_RIGHT: the caddie's own setup (it may hand you a shorter club) */
  G.curve = curveDefault(); G.spinX = 0; G.height = 0; if (CARD_FAST2 && F3.slice) yield; /* CARD_FAST2 */ const [m, ci] = F3.slice ? yield* autoModeG() : autoMode(); G.mode = m; applyModeTempo(); yield* setClubG(ci); if ((CADDIE_ELEV || CADDIE_CARRY) && G.caddieShort && G.club > 0) { if (UP_REACH && G.upReach) yield* upReachG(); else yield* setClubG(G.club - 1); } /* CADDIE_ELEV: can't get there at full power (uphill): one more club */ else if (CADDIE_CARRY && G.caddieLong && G.club < CLUBS.length - 1 && modeAllowed(G.mode, G.club + 1)) yield* setClubG(G.club + 1); /* CADDIE_CARRY: still flies past at its shortest full swing (downhill, downwind): one less */ if (PF2X.club && G.mode === 'pitch' && G.pfMiss != null && Math.abs(G.pfMiss) > PF2.CM) { const c0 = G.club, m0 = G.pfMiss, c1 = c0 + (m0 > 0 ? 1 : -1), L0c = CHIP_FIT ? (G.cfTry = c1, G.cfLoss) : null; if (c1 >= 9 && c1 <= 12 && modeAllowed('pitch', c1)) { yield* setClubG(c1); if (G.mode !== 'pitch' || G.pfMiss == null || Math.abs(G.pfMiss) > Math.abs(m0) - .5 || (G.pfMiss < 0 && G.D >= dmax() - .05) || (L0c != null && (G.cfLoss == null || G.cfLoss > L0c - CF.CM))) yield* setClubG(c0); /* (CHIP_FIT: and only if the strike's whole spread does clearly better) */ } } /* PITCH_FIT2: the best pitch with this wedge still stops PF2.CM+ yds past (or short of) the pin: try one more (or less) lofted wedge, and keep it if it stops closer (and isn't short at the top of its meter: off a bad lie that one can come up well short) */ if (CHIP_FIT && G.mode === 'pitch' && G.cfLoss != null && G.cfLoss > CF.CL && G.cfLong > 0 && G.cfTry !== G.club + 1 && G.club < 12 && modeAllowed('pitch', G.club + 1)) { const c0 = G.club, L0 = G.cfLoss; yield* setClubG(c0 + 1); if (G.mode !== 'pitch' || G.cfLoss == null || G.cfLoss > L0 - CF.CM) yield* setClubG(c0); } /* CHIP_FIT: the best this wedge's spread can do is still CF.CL+ yds off on average: the next more lofted wedge (only when the spread runs past the pin: more loft stops it sooner, it can't get a short one there), kept if it does clearly better */ if (DOWN_RUN && (yield* downRunG())) placeBall(); /* DOWN_RUN: a plan that runs on off the green: club down / land it short */ placeBall(); if (TREE_UNSTICK && (yield* treeEscapeG())) placeBall(); const safeMoved = AIM_SAFE && (yield* aimSafeG()); if (safeMoved) placeBall(); G.modeManual = false; G.autoPunch = null; if (AUTO_PUNCH && (yield* autoPunchG())) placeBall(); if (TREE_FIT && (yield* treeFitG())) placeBall(); /* TREE_FIT: still red (or the strike's spread clips a crown): a clear escape that holds */ if (PITCH_FIT2 && PF2X === PF2 && G.pfT && (yield* pfBadG())) { yield* setupShotG(u, v, lie, true); return; } /* PITCH_FIT2 guard: never a wet, OB or tree-blocked plan over v413's default: set up again as v413 */ G.shortWarn = CADDIE_SHORT_WARN && !safeMoved && !G.autoPunch && shortWarn(); if (HUNT2_WIND_RIGHT) G.h2wB = null; updateHUD(); tracerDirty = true; puttView();
  if (CADDIE_FLOP) yield* caddieFlopG(); /* CADDIE_FLOP: only when the pitch really can't hold */
  if (TEE_FINISH && G.lie === 'tee' && (yield* teeFinishG())) { placeBall(); updateHUD(); tracerDirty = true; }
  if (TEE_TURN && G.lie === 'tee' && (yield* teeTurnG())) { placeBall(); updateHUD(); tracerDirty = true; } /* TEE_TURN: the default's perfect strike ends in a tree: turn away from it */
  if (TREE_MARGIN && G.lie === 'tee' && (yield* treeMarginG())) { placeBall(); updateHUD(); tracerDirty = true; } /* TREE_MARGIN: room either side for an ordinary miss */ /* TEE_FINISH: the default tee shot has to finish safe (else a lay-up that does) */
}
function setupShot0(u, v, lie) { return runG(setupShotG(u, v, lie)); }
/* TREE_UNSTICK: a ball never rests inside a trunk or a crown that comes down to the grass: out to the nearest free spot (straight out from the trunk, else round it), never into water or OB */
function treeFree(u, v) {
  const y = groundHeight(u, v) + BALL_R, near = TREES.filter(t => Math.abs(t.u - u) < treeExt(t) + 1 && Math.abs(t.v - v) < treeExt(t) + 1);
  const inside = (a, b) => { const yy = groundHeight(a, b) + BALL_R; return near.find(t => treeHit(t, a, b, yy)); };
  const t0 = near.find(t => treeHit(t, u, v, y)); if (!t0) return null;
  const a0 = Math.atan2(u - t0.u, v - t0.v);
  for (let r = .25; r <= treeExt(t0) + 2; r += .25) for (const da of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.14]) {
    const a = a0 + da, cu = u + Math.sin(a) * r, cv = v + Math.cos(a) * r, l = lieAt(cu, cv);
    if (l !== 'water' && l !== 'ob' && !inside(cu, cv)) return { u: cu, v: cv }; }
  return null; }
/* TREE_UNSTICK: the caddie never aims you into a tree a few yards in front. If the shot it picked would hit one inside ESC yds, take the
   nearest clear way out: a punch down the same line, then lines further and further round (shorter if the long one ends in water/OB).
   Only if every one of those is blocked does the tree you're sitting under let you out (G.treeGrace); then the best of the rest */
function* treeEscapeG() {
  const b = G.ball, ESC = 12; if (G.lie === 'tee' || G.lie === 'green' || G.mode === 'putt') return false;
  if (!TREES.some(t => Math.abs(t.u - b.u) < treeExt(t) + ESC + 2 && Math.abs(t.v - b.v) < treeExt(t) + ESC + 2)) return false;
  const hitD = () => { const pl = planShot(), h = firstTreeHit(pl.f.pts); return h ? Math.hypot(h.x - pl.p.x, h.z - pl.p.z) : 1e9; };
  const h0 = hitD(); if (h0 >= ESC) return false;
  const m0 = G.mode, c0 = G.club, d0 = { ...G.dir }, D0 = G.D, base = Math.atan2(d0.u, d0.v);
  const opts = [[m0, c0]]; if (m0 !== 'punch' && m0 !== 'sand') opts.push(['punch', modeAllowed('punch', c0) ? c0 : 10]);
  const offs = [0]; for (let a = 10; a <= 120; a += 10) offs.push(a, -a);
  const put = (m, c, a, D) => { G.mode = m; G.club = c; applyModeTempo(); G.Feff = meterTop(c, m); G.dir = { u: Math.sin(a), v: Math.cos(a) }; G.D = clamp(D, dmin(), dmax()); };
  let best = { m: m0, c: c0, a: base, D: D0, hd: h0 };
  const scan = function* () { for (const o of offs) for (const [m, c] of opts) { if (!o && m === m0 && c === c0 && !G.treeGrace) continue; const a = base + o * Math.PI / 180;
      for (const k of o ? [1, .7, .45] : [1]) { put(m, c, a, D0 * k); const tu = b.u + G.dir.u * G.D, tv = b.v + G.dir.v * G.D, l = lieAt(tu, tv); if (l === 'water' || l === 'ob') continue;
        yield* psG(); const hd = hitD(); yield; if (AIM_SAFE && hd >= ESC && (yield* caddieWetG())) continue; /* AIM_SAFE: never out to a wet finish (across the lie's range) */
        if (!best || hd > best.hd) best = { m, c, a, D: G.D, hd }; if (hd >= ESC) return true; } } return false; };
  let ok = yield* scan();
  if (!ok) { const mine = TREES.filter(t => Math.abs(t.u - b.u) < treeExt(t) + 3 && Math.abs(t.v - b.v) < treeExt(t) + 3 && (Math.hypot(t.u - b.u, t.v - b.v) < 3 || [.25, .45, .65, .85].some(f => crownAt(t, b.u, b.v, (t.gy ?? (t.gy = groundHeight(t.u, t.v))) + t.h * f, 0)))); /* the trees you're under (or right beside) */
    if (mine.length) { G.treeGrace = { u: b.u, v: b.v, trees: mine }; best = null; ok = yield* scan(); } }
  if (!ok && best) put(best.m, best.c, best.a, best.D);
  if (!ok && !best) { put(m0, c0, base, D0); return false; }
  return true; }
function treeEscape() { return runG(treeEscapeG()); }
__SP._UP = () => (new THREE.Vector3(0, 1, 0));
__SP._fwd = () => (new THREE.Vector3());
__SP._ax = () => (new THREE.Vector3());
__SP._bSide = () => (new THREE.Vector3());
__SP._bM = () => (new THREE.Matrix4());
__SP._bAim = () => ({ u: NaN, v: NaN });
function ballAim() { _bAim.u = G.dir.u; _bAim.v = G.dir.v; if (BALL_SKIN !== 'triple') { ball.quaternion.setFromUnitVectors(_UP, _fwd.set(G.dir.u, 0, -G.dir.v).normalize()); return; } const f = _fwd.set(G.dir.u, 0, -G.dir.v).normalize(); _bSide.crossVectors(_UP, f); ball.quaternion.setFromRotationMatrix(_bM.makeBasis(f, _bSide, _UP)); } /* BALL_SKIN triple: local x = the aim, y = sideways (the pole), z = up */
function placeBall() { ballInCup(false); if (FESCUE) fescueAtBall();
  const p = W(G.ball.u, G.ball.v); const onTee = G.lie === 'tee', gh = groundHeight(G.ball.u, G.ball.v);
  ball.position.set(p.x, gh + BALL_R + (onTee ? .07 : 0) - (G.lie === 'rough' ? .03 : G.lie === 'deep' ? .05 : G.lie === 'fescue' ? .062 : G.lie === 'pine' ? .012 : 0) - (G.lie === 'sand' ? .025 : 0), p.z); ball.userData.restY = ball.position.y; ball.userData.k = 1;
  ballAim(); ball.scale.set(1, 1, 1); // stripe faces down the line like an alignment mark
  peg.visible = onTee; peg.position.set(p.x, gh + .05, p.z); ballShadow.position.set(p.x, gh + .012, p.z); ballShadow.visible = true;
}
/* ================= HUD ================= */
__SP.lieIcons = () => ({
  tee: `<rect width="42" height="30" fill="#8fd3ff"/><path d="M0 20 Q21 15 42 20 V30 H0Z" fill="#98d85a" stroke="#1d2a1a" stroke-width="1.5"/><path d="M19 22 L21 13 L23 22" fill="${PINK}" stroke="#1d2a1a" stroke-width="1.5"/><circle cx="21" cy="10" r="4" fill="#fff" stroke="#1d2a1a" stroke-width="1.8"/>`,
  fairway: `<rect width="42" height="30" fill="#86c94b"/><path d="M0 8H42M0 16H42M0 24H42" stroke="#93d556" stroke-width="4"/><circle cx="21" cy="17" r="4.5" fill="#fff" stroke="#1d2a1a" stroke-width="1.8"/>`,
  fringe: `<rect width="42" height="30" fill="#8fd255"/><circle cx="21" cy="17" r="4.5" fill="#fff" stroke="#1d2a1a" stroke-width="1.8"/>`,
  deep: `<rect width="42" height="30" fill="#3f7f2c"/><circle cx="21" cy="21" r="4.5" fill="#fff" stroke="#1d2a1a" stroke-width="1.8"/><path d="M5 30 L7 9 M10 30 L13 11 M15 30 L16 13 M19 30 L19 15 M23 30 L24 14 M27 30 L27 10 M31 30 L33 12 M36 30 L38 9" stroke="#1d2a1a" stroke-width="2" stroke-linecap="round"/><path d="M5 30 L7 9 M10 30 L13 11 M23 30 L24 14 M27 30 L27 10 M36 30 L38 9" stroke="#5fae3c" stroke-width="1" stroke-linecap="round"/>`,
  rough: `<rect width="42" height="30" fill="#5fa23d"/><circle cx="21" cy="19" r="4.5" fill="#fff" stroke="#1d2a1a" stroke-width="1.8"/><path d="M8 30 L10 16 M13 30 L16 18 M27 30 L26 15 M31 30 L34 17 M17 30 L18 22 M24 30 L24 22" stroke="#1d2a1a" stroke-width="2" stroke-linecap="round"/><path d="M8 30 L10 16 M13 30 L16 18 M27 30 L26 15 M31 30 L34 17" stroke="#6cbf48" stroke-width="1" stroke-linecap="round"/>`,
  pine: `<rect width="42" height="30" fill="#c08045"/><g fill="none" stroke-linecap="round"><path d="M2 6 L13 9 M6 14 L17 11 M24 4 L35 8 M30 13 L41 10 M3 22 L12 27 M27 21 L38 24 M15 27 L25 28 M9 3 L16 1 M20 9 L26 14" stroke="#7a5222" stroke-width="1.6"/><path d="M4 9 L14 5 M18 6 L27 9 M33 3 L40 7 M1 17 L9 19 M31 17 L38 14 M7 27 L16 23 M23 24 L30 29 M12 19 L8 12" stroke="#f4d08a" stroke-width="1.2"/></g><g transform="rotate(-35 35 24)"><ellipse cx="35" cy="24" rx="3.1" ry="4.4" fill="#6e3f1d" stroke="#1d2a1a" stroke-width="1.2"/><path d="M33.2 23 Q35 21.6 36.8 23 M33.2 25.6 Q35 24.2 36.8 25.6" stroke="#c07d3f" stroke-width=".9" fill="none"/></g><circle cx="20" cy="17" r="4.5" fill="#fff" stroke="#1d2a1a" stroke-width="1.8"/>`,
  fescue: `<rect width="42" height="30" fill="#b9a656"/><path d="M0 22 Q21 19 42 22 V30 H0Z" fill="#6f8a3a"/><circle cx="21" cy="22" r="4.5" fill="#fff" stroke="#1d2a1a" stroke-width="1.8"/><g fill="none" stroke-linecap="round"><path d="M3 30 Q4 16 9 5 M8 30 Q9 18 15 8 M13 30 Q15 20 20 6 M18 30 Q19 21 16 11 M25 30 Q26 18 31 6 M29 30 Q31 19 37 8 M34 30 Q35 20 40 9 M39 30 Q39 22 36 14" stroke="#1d2a1a" stroke-width="2.1"/><path d="M3 30 Q4 16 9 5 M13 30 Q15 20 20 6 M25 30 Q26 18 31 6 M34 30 Q35 20 40 9" stroke="#ecd38c" stroke-width="1.1"/><path d="M8 30 Q9 18 15 8 M18 30 Q19 21 16 11 M29 30 Q31 19 37 8 M39 30 Q39 22 36 14" stroke="#c9a956" stroke-width="1.1"/></g><g fill="#f3e1a4" stroke="#1d2a1a" stroke-width=".7"><ellipse cx="9.5" cy="4.5" rx="1.3" ry="2.4" transform="rotate(25 9.5 4.5)"/><ellipse cx="20.5" cy="5.5" rx="1.3" ry="2.4" transform="rotate(20 20.5 5.5)"/><ellipse cx="31.5" cy="5.5" rx="1.3" ry="2.4" transform="rotate(25 31.5 5.5)"/><ellipse cx="40.3" cy="8.5" rx="1.2" ry="2.2" transform="rotate(30 40.3 8.5)"/></g>`, /* FESCUE */
  sand: `<rect width="42" height="30" fill="#f5dc93"/><g fill="#c9a24e"><circle cx="8" cy="8" r="1"/><circle cx="33" cy="6" r="1"/><circle cx="12" cy="24" r="1"/><circle cx="35" cy="22" r="1"/><circle cx="26" cy="12" r="1"/></g><circle cx="21" cy="19" r="4.5" fill="#fff" stroke="#1d2a1a" stroke-width="1.8"/>`,
  green: `<rect width="42" height="30" fill="#a9ea6d"/><path d="M26 25 V5" stroke="#1d2a1a" stroke-width="1.8"/><path d="M26 5 L36 9 L26 13Z" fill="${SUN}" stroke="#1d2a1a" stroke-width="1.5"/><ellipse cx="26" cy="25" rx="3" ry="1.4" fill="#1d2a1a"/><circle cx="13" cy="21" r="3.5" fill="#fff" stroke="#1d2a1a" stroke-width="1.6"/>`
});
const HUD_BALL = true;
/* Neil 4 Dec 22:00, 'when we show a ball in the hud it should be the ball from the game': the lie pictures' ball is the game's triple-track ball (an ink line between two pink rails, running along the aim, as it looks from behind). false = a plain white ball, as v821 */ __SP.$d067291a = () => { if (HUD_BALL) { const ballSvg = (cx, cy, r, w) => { const q = x => Math.sqrt(Math.max(0, r * r - x * x)), f = n => +n.toFixed(2), band = (x0, x1, c) => `<rect x="${f(cx + x0 * r)}" y="${f(cy - q(Math.max(Math.abs(x0), Math.abs(x1)) * r))}" width="${f((x1 - x0) * r)}" height="${f(2 * q(Math.max(Math.abs(x0), Math.abs(x1)) * r))}" fill="${c}"/>`; return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff"/>${band(-.1, .1, '#1d2a1a')}${band(-.5, -.32, '#ff4f9a')}${band(.32, .5, '#ff4f9a')}<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#1d2a1a" stroke-width="${w}"/>`; }; for (const k in lieIcons) lieIcons[k] = lieIcons[k].replace(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)" fill="#fff" stroke="#1d2a1a" stroke-width="([\d.]+)"\/>/g, (m, x, y, r, w) => ballSvg(+x, +y, +(r * 1.1).toFixed(2), +w)); lieIcons.tee = lieIcons.tee.replace(`<path d="M19 22 L21 13 L23 22" fill="${PINK}"`, '<path d="M19 22 L21 13 L23 22" fill="#fff"'); }
}; /* (Neil 22:12: the ball 10% bigger; a white tee, not pink) */
let handTO;
__SP.HP = () => ({ r: document.getElementById('hpR'), l: document.getElementById('hpL'), rf: document.getElementById('hpRF'), lf: document.getElementById('hpLF') });
function setHand(open) {
  // compositor-only: the short badge never changes size; the full word fades/slides in over it
  // all four pills are rendered once; switching only flips classes, so nothing re-rasterises mid-animation
  const L = G.lefty;
  if (open) { clearTimeout(handTO); HP.rf.classList.toggle('on', !L); HP.lf.classList.toggle('on', L); handTO = setTimeout(() => { HP.rf.classList.remove('on'); HP.lf.classList.remove('on'); }, 1700); }
  HP.r.classList.toggle('on', !L); HP.l.classList.toggle('on', L);
}
function setDistLbl(t, later) {
  const el = $('#distLbl'), tt = $('#distLblT'); if (t != null) { if (tt.textContent === t) return; tt.textContent = t; } el.style.fontSize = ''; /* null: just refit (the elevation readout changed) */ if (later && STRIKE_FAST) { DL_LATER = true; return; } DL_LATER = false; /* STRIKE_FAST: later = fitted at the frame's end (dlLater) */
  if (HUD_FAST) { const k = ['L', el.innerHTML, el.style.paddingLeft, HUDW && HUDW.d === el.parentNode ? HUDW.dw : el.parentNode.clientWidth, innerWidth, innerHeight, devicePixelRatio, document.fonts.status].join('|'); let fs = FIT_C.get(k); /* HUD_FAST: this label at this width fitted before: the same size, without stepping down a pixel (and a layout) at a time */
    if (fs === undefined) { const fits = f => { el.style.fontSize = f === 17 ? '' : f + 'px'; return !(el.scrollWidth > el.parentNode.clientWidth + 1); }; /* the size the loop below stops at: the largest of 17..13 that fits, else 12 (a wider text never fits where a narrower one doesn't) */
      if (fits(17)) fs = 17; else { let lo = 12, hi = 16; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (m > 12 && fits(m)) lo = m; else hi = m - 1; } fs = lo; } FIT_C.set(k, fs); if (FIT_C.size > 400) FIT_C.clear(); }
    el.style.fontSize = fs === 17 ? '' : fs + 'px'; return; }
  let fs = 17; while (fs > 12 && el.scrollWidth > el.parentNode.clientWidth + 1) { fs -= 1; el.style.fontSize = fs + 'px'; }
}
// the lie card never wraps a line: the slope note stays on one line and shrinks a little if it has to
function fitLieSlope(later) { const el = $('#lieSlope'); el.style.fontSize = ''; if (!el.textContent) { LS_LATER = false; return; } if ((later || HUD_LATER) && HUD_FAST3) { LS_LATER = true; return; } LS_LATER = false; /* HUD_FAST3: fitted at the frame's end */ const max = (HUDW && HUDW.l === $('#lie') ? HUDW.lw : $('#lie').clientWidth) - 12; let f = 11;
  if (HUD_FAST) { const k = ['S', el.innerHTML, max, innerWidth, innerHeight, devicePixelRatio, document.fonts.status].join('|'), c = FIT_C.get(k); if (c !== undefined) { if (c !== 11) el.style.fontSize = c + 'px'; return; } /* HUD_FAST: fitted before at this width: the same size, without the steps */
    while (el.scrollWidth > max && f > 8.5) { f -= .5; el.style.fontSize = f + 'px'; } FIT_C.set(k, f); return; }
  while (el.scrollWidth > max && f > 8.5) { f -= .5; el.style.fontSize = f + 'px'; } }
let HUD_HOLD = 0; /* CADDIE_FAST2: setupShot draws the HUD once, at its end */
function runG(g) { if (F3.lazy) return plRun(() => { let r; while (!(r = g.next()).done); return r.value; }); let r; while (!(r = g.next()).done); return r.value; } /* (CADDIE_FAST3: with lazy plans) */ /* CADDIE_FAST2: run a caddie generator straight through */
/* CADDIE_SLICE (CADDIE_FAST2): the next shot's caddie work (club, aim fit, tree escape, AIM_SAFE, auto punch) runs a slice per frame (6 ms of work, so a frame with the last piece stays near 8 ms) while the camera glides to the ball. The aim line, the HUD and the caddie's line wait for the final pick, so nothing shows a guess; a swing, a drag of the target, opening the aim view, a club or shot-type pick, or any strike (MP included: launch() asks first) finishes it at once. Other callers (MP turns, auto-hit, tests) still set up in one go */
const CADDIE_SLICE = true;
const CJ = { g: null };
let WSNAP = null; /* ROLLBACK: false -> setupShot all in one go. WSNAP: the wind on the HUD when this setup started (CADDIE_WIND_SHOWN) */
const CJ_END = {};
function* cjEndG(g) { yield* g; if (F4.end) { if (PT_PL && PT_PL.lz) { if (CADDIE_FAST5) yield* plForceG(PT_PL, true); else void PT_PL.ptree; yield; } if (planCache && planCache.lz && G.mode !== 'putt') { if (CADDIE_FAST5) yield* plForceG(planCache, true); else void planCache.tree; yield; } } yield CJ_END; } /* (CADDIE_FAST4 end: the plans plSettle and the next frame's line read, finished in slices of their own: the same quiet force they'd get there) */ /* CADDIE_FAST3: a sliced setup ends with one more pause, so the HUD refresh (caddieDone) gets a frame's slice of its own */
function caddieStep(ms, free = 0) { if (!CJ.g) return; if (CJ.wait && ms < 1e8) { CJ.wait = false; return; } /* CARD_FAST: the set-up's slices start a frame after the shot card's frame */ const t0 = performance.now(); let n = 0, tp = t0, el = 0; try { do { const r = CJ.g.next(); if (r.done) { caddieDone(); return; } if (r.value === CJ_END && n && ms < 1e8) return; n++; const t = performance.now(); el = t - t0; if (free) { CJ.mx = Math.max(CJ.mx || 0, t - tp); tp = t; } } while (el < ms || (free > ms && el + (AIM_NOSYNC && AIMQ.rush ? 0 : CJ.mx) < free)); /* (AIM_NOSYNC: while the player waits, on to the end of the frame's share, no look-ahead) */ } /* (CADDIE_FREE: past ms, on into the frame's free time while the next step (as big as the largest yet) still fits) */ catch (e) { CJ.g = null; WSNAP = null; HUD_HOLD--; cjLazyEnd(); console.error(e); } }
function cjLazyEnd() { if (F3.lazy && PL_LAZY > 0 && --PL_LAZY === 0) plSettle(); } /* CADDIE_FAST3: a sliced setup holds lazy plans from its start to its end */
function caddieDone() { CJ.g = null; WSNAP = null; HUD_HOLD--; cjLazyEnd(); if (HUD_FAST3 && STRIKE_FAST) { HUD_LATER = true; try { updateHUD(); } finally { HUD_LATER = false; } } else updateHUD(); tracerDirty = true; /* (HUD_FAST3: its fits at the frame's end) */ if (G.view !== 'flight' && !(typeof FLY === 'object' && FLY.on) && !(HOME_CADDIE_SLICE && MENU.on)) tracer.visible = tracerInk.visible = rings.visible = true; /* (HOME_CADDIE_SLICE: no tracer behind the home screen) */ try { previewRetarget(); } catch (e) { console.error(e); } if (CJ.after) { const f = CJ.after; CJ.after = null; try { f(); } catch (e) { console.error(e); } } /* PRE_WAIT: a pre-shot line that waited for this pick */ if (AIM_NOSYNC) { AIMQ.rush = false; if (AIMQ.g) { const g = AIMQ.g; AIMQ.g = null; if (G.view === 'aim' || G.view === 'swing') try { dragTarget({ g }); } catch (e) { console.error(e); } } } /* AIM_NOSYNC: the held drag, now */ }
function cadFree() { if (!CADDIE_FREE || FLY.on || MENU.on || INTRO.on || G.view === 'flight' || !$('#result').hidden) return 0; if (AIM_NOSYNC && AIMQ.rush) { let iv = 1000 / 60; try { iv = HOLESYS.fb.iv; } catch (e) {} return Math.max(HOLESYS.cadB(), AIM_NOSYNC.k * iv); } /* AIM_NOSYNC: the player is waiting on it */ return HOLESYS.cadB(); } /* CADDIE_FREE: nothing covers the set-up: the frame's free time (0: the floor) */
const AIM_NOSYNC = { k: .9 }; /* AIM_NOSYNC (Neil's v783 tablet log: 77-108 ms freezes as the aim view opened; perfagent: a tap into the aim view or a target drag finished the caddie's sliced set-up in one go inside the touch (113-198 ms at 4x CPU)). Now the aim view opens at once and the set-up finishes over the next frames, each running its steps up to k of a refresh (the player is waiting on it: a few slightly long frames, not one long freeze); a target drag that comes meanwhile is held (its ground point, taken under the finger at that moment) and applied the moment the set-up ends, so the target lands where the finger is. The strike and club picks still finish it at once. null = as v786 */
const AIMQ = { g: null, rush: false }; /* AIM_NOSYNC: the held drag's ground point; rush: the player is waiting on the set-up */
function caddieSync() { if (CJ.g) caddieStep(1e9); } /* finish it now (a strike, a drag, a pick) */
function caddieCancel() { CJ.after = null; /* PRE_WAIT */ if (CJ.g) { try { CJ.g.return(); } catch (e) {} CJ.g = null; WSNAP = null; HUD_HOLD--; cjLazyEnd(); } } /* a new setup replaces it */
function setupShotSliced(u, v, lie, first = 6) { if (!(CADDIE_FAST2 && CADDIE_SLICE)) { setupShot(u, v, lie); return; } /* (CARD_FAST: first = the first slice's ms) */ hushPre(); caddieCancel(); if (AIM_NOSYNC) { AIMQ.g = null; AIMQ.rush = false; } /* (AIM_NOSYNC: a held drag was for the old set-up) */ HUD_HOLD++; if (F3.lazy) PL_LAZY++; WSNAP = { ...G.wind }; if (CADDIE_FREE) CJ.mx = (CJ.mx || 0) * .75; /* (CADDIE_FREE: the largest step, carried over, fading) */ CJ.g = F3.slice ? cjEndG(setupShotG(u, v, lie)) : setupShotG(u, v, lie); tracer.visible = tracerInk.visible = rings.visible = false; CJ.wait = false; caddieStep(first); if (CARD_FAST && first === 0 && CJ.g) CJ.wait = true; }
