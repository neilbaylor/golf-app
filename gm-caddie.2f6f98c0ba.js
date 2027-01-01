//# allFunctionsCalledOnLoad
'use strict'; const VOICE = {
  neil: {
    greet: ['Hey! Let\'s tee it up.'],
    lefty: ['Swinging lefty now!'], righty: ['Back to righty.'],
    water: ['Nooo. Not the water.', 'Splash. Fish are happy.', 'I did not see that.'], trees: ['Timber! Who planted that?', 'Leaves. Lots of leaves.'], sand: ['Beach day, I guess.', 'Sandy. Fine. Fine!'],
    stiff: ['Look at that!', 'Stuck it.', 'Tap-in!'], green: ['Dance floor!', 'On the green, baby.'], pured: ['Pured it.', 'That tempo though.', 'Right down Main Street.'], fairway: ['Fairway. I\'ll take it.', 'Safe and sound.'],
    rough: ['Rough. Could be worse.', 'Hmm. Little wild.', 'In the cabbage.'], holed: ['Drained it!', 'Get in there!', 'Cup. Ball. Love it.'], lip: ['Lipped out!', 'Nooo, the edge!'], hop: ['Too hot! Hopped it.', 'Way too firm.'],
    gimme: ['That\'s good.', 'Pick it up.', 'Your disgusting playing partners gave it to you.'] , mulligan: ['Mulligan. Nobody saw.', 'Again. Smoother this time.'], restart: ['Back to the tee!'],
    home: ['Pick me. I\'ve got the short game.', 'I draw it. On purpose. Mostly.', 'Lefty power. Sort of.', 'Ready when you are.'], picked: ['Good choice.', 'Let\'s do this.'],
  },
  hunter: {
    greet: ['Let\'s go! Tee it up.'],
    lefty: ['Lefty? Trick shot time.'], righty: ['Back to normal.'],
    water: ['Bro. The water?', 'That ball wanted a swim.', 'Nope. Didn\'t happen.'], trees: ['Tree said no.', 'Who put a forest there?'], sand: ['Beach day. Ugh.', 'Sand? Seriously?'],
    stiff: ['Stuck it!', 'Let\'s gooo! Tap-in!'], green: ['On the dance floor!', 'Green. Easy money.'], pured: ['Pured it. You saw that, right?', 'Absolute missile.', 'Flushed.'], fairway: ['Fairway. That\'s a W.', 'Middle. Boring but good.'],
    rough: ['Little rough. It\'s fine.', 'Kinda wild. Still good.', 'Grass is long here.'], holed: ['LET\'S GOOO!', 'Drained it!', 'Too easy.'], lip: ['No way! It lipped!', 'Rigged!'], hop: ['Too hot. My bad.', 'Hit it way too hard.'],
    gimme: ['Gimme!', 'That\'s good.'], mulligan: ['Redo. That didn\'t count.', 'Mulligan! House rules.'], restart: ['Again! From the top.'],
    home: ['Pick me! Straight down the middle.', 'I\'ll outdrive you. Eventually.', 'Can we play already?'], picked: ['Yesss!', 'Let\'s gooo!'],
  },
  sean: {
    greet: ['Morning! Let\'s tee it up.'],
    lefty: ['Lefty? Tried that once. Never again.'], righty: ['Back to the good side.'],
    water: ['Wet one. Ball retriever, please.', 'Fish are eating well today.'], trees: ['Timber! Should\'ve yelled fore.', 'Into the lumber yard.'], sand: ['Beach is nice this time of year.', 'Sandy. Bring the rake.'],
    stiff: ['Oh, that\'s close.', 'Tap-in. Give me that.'], green: ['Oh, she\'s on.', 'Putting for it. Lovely.'], pured: ['Right out of the screws.', 'That one\'s getting talked about at the bar.', 'Flushed it.'], fairway: ['That\'ll play.', 'Short grass. Happy days.'],
    rough: ['Bit of cabbage. Fine.', 'Hmm. Little wayward.', 'Rough. I\'ve seen worse.'], holed: ['In the jar!', 'Get in there!', 'Drinks are on me.'], lip: ['Lip out! Golf is cruel.', 'Oh, come on!'], hop: ['Too much sauce.', 'Bit firm, that.'],
    gimme: ['That\'s good.', 'I\'m picking it up.'], mulligan: ['Breakfast ball.', 'Mulligan. Nobody saw.'], restart: ['Back to the tee. Again.'],
    home: ['Big hitter. Bigger smile.', 'Fade it and forget it.', 'I\'ll pound it long.'], picked: ['Let\'s have a game.', 'Good call.'],
  },
  sherbo: {
    greet: ['Alright. Let\'s tee it up.'],
    lefty: ['Lefty. The way nature intended.'], righty: ['Righty? Weird. Fine.'],
    water: ['Well. The fish needed one.', 'Splash. Bad beat.'], trees: ['Timber! Fore, everybody.', 'Into the woods. Classic.'], sand: ['Beach day. Nice.', 'Sandy. Let\'s dance.'],
    stiff: ['Stuck it. All in.', 'Tap-in.'], green: ['On the dance floor.', 'Green. Now we\'re talking.'], pured: ['Pured it. Old man strength.', 'That\'s the good stuff.', 'Flushed it, baby.'], fairway: ['Fairway. Easy.', 'Right down the middle.'],
    rough: ['Little rough. No worries.', 'Hmm. A touch wild.', 'Bit of salad.'], holed: ['In the hole!', 'Get in there!', 'That\'s a full house.'], lip: ['Lipped it! Bad beat.', 'Oh, the edge!'], hop: ['Too hot. Bit of rust.', 'Way too firm.'],
    gimme: ['That\'s good.', 'I\'m picking it up.'], mulligan: ['Breakfast ball.', 'Reshuffle. Deal again.'], restart: ['Back to the tee. New hand.'],
    home: ['Lefty fade. Old school.', 'Fairways and greens, my friend.', 'I\'ll take your money on the greens.', 'Smooth as you like.'], picked: ['Deal me in.', 'Let\'s play some golf.'],
  },
  darren: { 
    greet: ['Right. Let\'s tee it up.'],
    lefty: ['Lefty? I\'ll try anything once.'], righty: ['Righty. Thank you.'],
    water: ['Wet. Noted.', 'That one\'s swimming.'], trees: ['Into the trees.', 'Tree. Of course.'], sand: ['Sand. Fine.', 'Beach. Not ideal.'],
    stiff: ['Stiff! Even I can make that.', 'Close. Very close.'], green: ['Green. Now the hard part.', 'On. Two putts, please.'], pured: ['Pured.', 'Didn\'t even feel it.', 'That\'s the one.'], fairway: ['Fairway. Good.', 'Right down Broadway.'],
    rough: ['Little rough. Still fine.', 'Bit off line. Rare.', 'In the second cut.'], holed: ['In! Somehow.', 'Holed it. Don\'t get used to it.', 'Finally!'], lip: ['Lipped. Naturally.', 'Every time.'], hop: ['Way too firm.', 'Ran right over it.'],
    gimme: ['I\'ll take it.', 'I\'m picking it up.'], mulligan: ['Didn\'t happen.', 'One more. Straighter.'], restart: ['Back to the tee.'],
    home: ['Long and straight. Putting\u2026 we\'ll see.', 'Fairways and greens. Mostly fairways.', 'Pick me if you want it in the short grass.', 'I hit it straight. Every time.'], picked: ['Let\'s go.', 'Good call.'],
  },
  henry: { 
    greet: ['Can I go first? I\'m going first.'],
    lefty: ['Lefty, like always.'], righty: ['Righty? That feels weird.'],
    water: ['Splash! Did you see that?', 'It went swimming!', 'The water ate it!'], trees: ['It hit a tree! Bonk!', 'Trees are so annoying.'], sand: ['Sandbox!', 'Aw, the sand.'],
    stiff: ['Did you SEE that?', 'It\'s basically in!'], green: ['On the green! Woo!', 'Green! I\'m good at this.'], pured: ['That was my best one EVER.', 'Rocket!', 'Whoa! It went so far!'], fairway: ['Fairway! Easy peasy.', 'Right down the middle!'],
    rough: ['It\'s in the long grass.', 'Kinda crooked. That\'s okay.', 'The grass is so tall here.'], holed: ['IT WENT IN!', 'Yes yes yes!', 'I\'m the best!'], lip: ['Nooo! It was SO close!', 'That should count!'], hop: ['Oops. Too hard.', 'It jumped right over!'],
    gimme: ['That\'s in!', 'I\'m picking it up!'], mulligan: ['Do-over!', 'That one didn\'t count.'], restart: ['Again! Again!'],
    home: ['Pick me! Pick me!', 'I\'m gonna win.', 'Can we play now?'], picked: ['Yay!', 'Let\'s go!'],
  },
  nyz: { 
    greet: ['Beautiful day for it.'],
    lefty: ['Lefty? Now that\'s a party trick.'], righty: ['Back to the right side.'],
    water: ['Ah. Splash.', 'That one\'s swimming.', 'Water. Classic.'], trees: ['Found the woods.', 'Tree. Of course.'], sand: ['Sand. No problem.', 'Beach time.'],
    stiff: ['Right there!', 'Tap-in!'], green: ['On. Now I\'m dangerous.', 'Green. Give me the putter.'], pured: ['That\'s the one.', 'Sweet spot.'], fairway: ['Fairway. Easy.', 'Right where I wanted it.'],
    rough: ['A little rough. Fine.', 'Long grass. No stress.'], holed: ['Drained it!', 'Never in doubt.', 'Money.'], lip: ['Lipped out! Unreal.', 'How did that stay out?'], hop: ['Bit too firm.', 'Rare miss.'],
    gimme: ['That\'s good.', 'I\'m picking it up.'], mulligan: ['One more go.', 'Mulligan. Friendly game.'], restart: ['From the top.'],
    home: ['Pick me, I\'ll putt for you.', 'Hand me the putter.', 'Let\'s play!'], picked: ['Let\'s go!', 'Nice!'],
  },
  marsh: { 
    greet: ['Alright. Let\'s rock.'],
    lefty: ['Lefty? Wild.'], righty: ['Back to the right side.'],
    water: ['Splash. Rock and roll.', 'That one\'s gone swimming.', 'Water. Figures.'], trees: ['Into the woods.', 'Tree. Heavy.'], sand: ['Sand. I can work with that.', 'Beach. No sweat.'],
    stiff: ['Stiff!', 'Right on top of it.'], green: ['On the dance floor.', 'Green. Nice.'], pured: ['That\'s the sound.', 'Pure.'], fairway: ['Fairway. Cruising.', 'Right down the middle.'],
    rough: ['Bit of rough.', 'Long grass. Chill.', 'Off the short stuff. Fine.'], holed: ['In the jar!', 'Yes!', 'Let\'s go!'], lip: ['Lipped out. Brutal.', 'How did that stay out?'], hop: ['Bit hot.', 'Too much juice.'],
    gimme: ['That\'s good.', 'I\'m picking it up.'], mulligan: ['One more take.', 'Mulligan. Encore.'], restart: ['From the top.'],
    home: ['Pick me. I\'ll chip it close.', 'Let\'s rock.', 'Short game\'s on tonight.'], picked: ['Let\'s rock!', 'Nice!'],
  },
  piggy: { 
    greet: ['Morning! Let\'s play.'],
    lefty: ['Lefty? Let\'s see.'], righty: ['That\'s better.'],
    water: ['Found the water. Next.', 'Wet one. Reload.', 'Splash. Fair enough.'], trees: ['Trees. Punch it out.', 'Bit of timber. No panic.'], sand: ['Sand. Not my favourite.', 'Beach. Just get it out.'],
    stiff: ['That\'s close. Lovely.', 'That\'s a tap-in.'], green: ['On the green. Good.', 'Green. Putter time.'], pured: ['Flush.', 'Love that.'], fairway: ['Fairway. Good.', 'Middle of the fairway.'],
    rough: ['Bit of rough. Still fine.', 'Just missed it. No bother.', 'Long grass. Play it smart.'], holed: ['In! Get in!', 'Drained it.'], lip: ['Lipped out. Ugh.', 'So close.'], hop: ['Bit firm.', 'Too much on it.'],
    gimme: ['That\'s good.', 'Picking it up.'], mulligan: ['One more try.', 'Mulligan. Let\'s fix that.'], restart: ['From the top!'],
    style: ['Looking sharp.', 'Nice. I like it.', 'Good look.'],
    home: ['Pick me. I hit it straight.', 'Fairways and greens. That\'s me.', 'Let\'s go have a good round.', 'No hooks, no slices. Pick me.'], picked: ['Let\'s do it!', 'Good choice.'],
  },
  mae: { 
    greet: ['Hi! I\'m ready!'],
    lefty: ['Lefty? Like Henry!'], righty: ['Back to my side.'],
    water: ['Uh oh. It went swimming.', 'Bye bye, ball!', 'Splash!'], trees: ['It bonked a tree!', 'Silly tree.'], sand: ['The sandbox!', 'Sand! I like sand.'],
    stiff: ['Right by the hole!', 'It\'s almost in!'], green: ['On the green! Putting time!', 'Yay, the green!'], pured: ['That was a good one!', 'Did you see that?'], fairway: ['On the short grass!', 'Right in the middle!'],
    rough: ['It\'s in the tall grass.', 'Oopsie. That\'s okay.', 'The grass is so tall!'], holed: ['It went in! I\'m the best putter!', 'In the hole!', 'Yay!'], lip: ['Nooo! Almost!', 'It peeked in and came out!'], hop: ['Oops. Too hard.', 'It jumped over!'],
    gimme: ['That\'s in!', 'I\'m picking it up!'], mulligan: ['Do-over!', 'That one was practice.'], restart: ['Again!'],
    home1: 'I hit a-booms!', home: ['I hit a-booms!', 'Pick me! I\'m good at putting.', 'Can I play with Henry?', 'I hit it straight!', 'Me! Me! Me!'] , picked: ['Yay!', 'Thank you!'],
  },
  jt: { 
    greet: ['Morning! Let\'s have some fun.'],
    lefty: ['Lefty? Sure, let\'s try it.'], righty: ['Back to my side.'],
    water: ['Splash. On to the next one.', 'That one\'s swimming.', 'Water. It happens.'], trees: ['Found the trees. All good.', 'Bit of timber. We\'ll get out.'], sand: ['Sand. No problem.', 'Beach. I can work with that.'],
    stiff: ['Stuck it close.', 'Right there! Tap-in.'], green: ['On the green. Lovely.', 'Green. Nice.'], pured: ['Pured.', 'Hit that one good.'], fairway: ['Fairway. Nice.', 'Middle. Happy with that.'],
    rough: ['Little rough. We\'re fine.', 'Long grass. Still got a shot.'], holed: ['In! Let\'s go!', 'Get in there!', 'Love it!'], lip: ['Lipped out. So close.', 'Ooh, nearly!'], hop: ['Bit firm.', 'Too much on that one.'],
    gimme: ['That\'s good.', 'I\'m picking it up.'], mulligan: ['One more. Nice and easy.', 'Mulligan. Friendly game.'], restart: ['From the top.'],
    home: ['Pick me. I\'ll hit it a mile.', 'Big fade. Every time.', 'Let\'s have some fun out there.'], picked: ['Let\'s go!', 'Good call.'],
  },
  mccarthy: { 
    greet: ['Hey! Great day for it.'],
    lefty: ['Lefty? Why not.'], righty: ['That\'s more like it.'],
    water: ['Ah, wet one. Moving on.', 'Splash. Shake it off.', 'Water. Okay, okay.'], trees: ['Timber! We\'ll get out.', 'In the trees. No panic.'], sand: ['Beach day. Fine.', 'Sand. I can work with it.'],
    stiff: ['Ooh, that\'s close!', 'Kick-in range. Lovely.'], green: ['On the dance floor.', 'Green. Putter time.'], pured: ['Oh, that\'s pure.', 'Felt like nothing. Great sign.'], fairway: ['Fairway. Easy.', 'Right where I wanted it.'],
    rough: ['Bit of rough. No bother.', 'Long grass. Still a shot.'], holed: ['In! Ha, love it!', 'Get in the hole!', 'Never in doubt.'], lip: ['Lipped out! Come on!', 'So close. Next one.'], hop: ['Bit brave.', 'Too much pace.'],
    gimme: ['That\'s good.', 'Picking that up.'], mulligan: ['One more go.', 'Mulligan. Friendly game.'], restart: ['From the top!'],
    home: ['Pick me. I\'ll roll a few in.', 'Best putter here. Just saying.', 'Let\'s go have some fun.'], picked: ['Let\'s go!', 'Great pick.'],
  },
};

const ROUND_LINES = {
  neil:   { roundGood: ['Under par! Frame that card.', 'Now THAT was a round.'], roundOk: ['Not bad. Not bad at all.', 'Solid round. Beer time.'], roundBad: ['Rough day. Same time tomorrow?', 'We don\'t talk about that one.'] },
  hunter: { roundGood: ['Too easy. Told you.', 'Lowest round ever? Probably.'], roundOk: ['Decent. Next time I\'m going low.', 'Not my best. Not my worst.'], roundBad: ['That course is rigged.', 'Rematch. Right now.'] },
  sean:   { roundGood: ['Drinks are on me. Lovely round.', 'That\'s one for the bar.'], roundOk: ['Respectable. I\'ll take it.', 'Could\'ve been worse.'], roundBad: ['Let\'s just say the scenery was nice.', 'I\'ll blame the greens.'] },
  sherbo: { roundGood: ['Still got it.', 'Old dog, old tricks. Under par.'], roundOk: ['A fair day\'s golf.', 'Steady as she goes.'], roundBad: ['Golf. It humbles us all.', 'Tomorrow\'s another round.'] },
  darren: { roundGood: ['Long and straight. Peach Underwear stuff.', 'Play like that and I win The Peach.'], roundOk: ['Hit it great. Putter let me down.', 'Not bad. Those putts though.'], roundBad: ['Ball striking good. Scoring\u2026 less so.', 'Gonna go hit a bucket.'] },
  henry:  { roundGood: ['I WON! Did I win? I won!', 'Best round EVER!'], roundOk: ['That was fun! Again?', 'I did pretty good!'], roundBad: ['Golf is hard. Again!', 'That doesn\'t count. Again!'] },
  marsh:  { roundGood: ['Under par. Rock and roll.', 'That round was a banger.'], roundOk: ['Solid. Short game saved me.', 'Not bad at all.'], roundBad: ['Rough gig. Same time next week?', 'Off key today.'] },
  nyz:    { roundGood: ['Putter was hot today.', 'Under par. Never in doubt.'], roundOk: ['Good round. Putted well.', 'I\'ll take that.'], roundBad: ['Even the putter couldn\'t save that.', 'Shake it off. Next one.'] },
  piggy:  { roundGood: ['Under par! Fairways and greens.', 'What a round. Straight all day.'], roundOk: ['Solid round. I\'ll take it.', 'Not bad. Hit it straight.'], roundBad: ['Tough one. Good fun though.', 'We go again tomorrow.'] }, 
  mae:    { roundGood: ['I did SO good!', 'Best putter ever! That\'s me!'], roundOk: ['That was fun! Again?', 'I made good putts!'], roundBad: ['Golf is tricky. Again!', 'Again! Again!'] }, 
  jt:     { roundGood: ['Under par! What a day.', 'The fade was on all day.'], roundOk: ['Good round. Hit it great.', 'Solid day out. I\'ll take it.'], roundBad: ['Tough one. Still a great day out.', 'Next time. Love this game.'] }, 
  mccarthy: { roundGood: ['Under par! Putter was hot.', 'Now that\'s a round.'], roundOk: ['Not bad! Rolled a few in.', 'Solid. I\'ll take that.'], roundBad: ['Rough one. Good laughs though.', 'Same time tomorrow?'] } }; 
__SP.$b6421f35 = () => { for (const k in ROUND_LINES) if (VOICE[k]) Object.assign(VOICE[k], ROUND_LINES[k]);
};
__SP.$9fb6d2a8 = () => { if (CADDIE_LINES) Object.assign(VOICE.neil, { ob: ['Out of bounds. Reload.', 'That\'s gone. White stakes.', 'OB. Deep breath.'], fringe: ['Just off the green. Fine.', 'Fringe. Putter\'s out.', 'On the collar. Close enough.'], pine: ['Pine straw. Playable.', 'In the straw. We can work with that.'], deep: ['Deep stuff. Ugh.', 'Buried in the thick.', 'That\'s the deep rough.'] });
}; 
__SP.$67e14b7e = () => { if (FESCUE) Object.assign(VOICE.neil, { fescue: ['Into the fescue. Find it first.', 'The tall stuff. Ugh.', 'Lost in the hay.', 'Fescue. That\'s a hack-out.'], preFescue: ['Fescue. Take your medicine.', 'Deep in the hay. {club}, just hack it out.', 'No hero shots from here. {club}.', 'It\'s sitting down in there. Get it back to the short grass.'] });
}; 
__SP.$a9b37781 = () => { VOICE.neil.pickup = ['Your playing partners are sick of watching you. Pick it up.', 'That\'s a triple. Pocket it.', 'Mercy rule. Pick it up.', 'Pick it up. We\'ve all seen enough.'];
}; 
const ALL_RED = true; 
function red2() { return ALL_RED || (HUNT2_RED && CID === 'hunt' && HOLE && HOLE.n === 2); }
__SP.$b8b321a9 = () => { if (ALL_RED) LIES.ob.name = 'In the hazard';
};  
const LINES2 = true; 
const sayYd = y => LINES2 ? (y >= 100 ? Math.round(y / 10) * 10 : Math.round(y / 5) * 5) : Math.round(y); 
const KID = () => G.who === 'henry' || G.who === 'mae';
const SAY2 = { 
  s: [['Breaks {L}, just a touch.', 'A little break to the {L}.', 'Moves {L} a bit.'], ['It goes {L} a tiny bit!', 'A little bit {L}!']],
  m: [['Good bit of break to the {L}.', 'That\'s moving {L}. Give it room.', 'Plenty of break to the {L}.'], ['It goes {L} a bunch!', 'It\'s going to curve {L}!']],
  b: [['Big break to the {L}.', 'Swings hard to the {L}.', 'Swings a long way {L}.'], ['Whoa, it goes {L} a LOT!', 'Big curve to the {L}!']],
  two: [['Breaks both ways. Finishes to the {L}.', 'Double breaker. {L} at the hole.'], ['It goes both ways! Then {L}!']],
  flat: [['Looks straight.', 'Not much in this one.'], ['It\'s straight! Easy!']],
  up: [['Uphill, give it some.', 'Uphill, so hit it firm.'], ['Uphill! Hit it harder!']], down: [['Quick downhill.', 'Downhill, nice and soft.'], ['Downhill! Soft hands!']],
  up1: [['A touch uphill.', 'Slightly uphill.', 'Uphill a little.'], ['A little bit uphill!']], down1: [['A touch downhill.', 'Slightly downhill.', 'Downhill a little.'], ['A little bit downhill!']], 
  deep: [['Buried. Just get it back in play.', 'It\'s sitting down. Won\'t go far from here.'], ['It\'s really stuck in there.']], fescue: [['Deep in the hay. Just get it out.', 'Take your medicine here.'], ['I can hardly see it! Just get it out.']],
  deepN: [['It\'s sitting down in there.', 'Buried in there.'], ['It\'s really stuck in there.']], fescueN: [['Deep in the hay.'], ['I can hardly see it!']], 
  wShort: [['Water short. Make sure you carry it.', 'Don\'t leave it short. That\'s water.'], ['Don\'t hit it in the water!']], wLong: [['Water behind the green. Don\'t go long.', 'Anything long is wet.'], ['There\'s water behind it!']],
  into: [['Into the wind. It\'ll play long.', 'Wind\'s in your face on this one.'], ['The wind is pushing at me!']], down2: [['Wind\'s behind you. It\'ll fly.', 'Helping wind here.'], ['The wind\'s going to help!']],
  climb: [['Big climb to the green. It\'ll play long.'], ['It\'s way up there!']], drop: [['Way downhill. It\'ll play short.'], ['It\'s way down there!']],
  clubBold: [['{club}? That\'s plenty of club.', 'Easy swing with the {club}.'], ['{club}? That\'s a big one!']], clubShort: [['{club}? You\'ll be short of it.', 'You\'ll need all of that {club}, and then some.'], ['{club}? I\'ll swing SO hard.']] };
const say2 = (k, L) => { const a = SAY2[k][KID() ? 1 : 0], t = a[Math.floor(Math.random() * a.length)].replace(/\{L\}/g, L || '').replace(/\{club\}/g, G.mode === 'putt' ? 'Putter' : club().name); return t.replace(/(^|[.!?] )([a-z])/g, (m, p, c) => p + c.toUpperCase()); };

const SAY2S = {
  s: [['Moves {L} a bit.'], ['A little bit {L}!']],
  m: [['That\'s moving {L}.', 'Good break {L}.'], ['It curves {L}!']],
  b: [['Swings hard {L}.', 'Big break {L}.'], ['Big curve {L}!']],
  two: [['Both ways, then {L}.', 'Both ways, {L}.'], ['Both ways! Then {L}!', 'Both ways, {L}!']],
  up: [['Uphill, hit it firm.'], ['Uphill! Harder!']], down: [['Quick downhill.'], ['Downhill! Soft!']],
  down1: [[], ['A bit downhill!']] };
const BUBA = { m: null };
function bubAlts(t) { 
  if (!BUBBLE_COPY || !LINES2) return []; let M = BUBA.m;
  if (!M) { M = BUBA.m = new Map(); const cap = x => x.replace(/(^|[.!?] )([a-z])/g, (m, p, c) => p + c.toUpperCase()), put = (full, A) => { const B = A.filter((x, i) => x !== full && A.indexOf(x) === i); if (B.length && !M.has(full)) M.set(full, B); };
    for (const kid of [0, 1]) { const V = (k, L) => SAY2[k][kid].map(x => cap(x.replace(/\{L\}/g, L))), Sh = (k, L) => ((SAY2S[k] || [])[kid] || []).map(x => cap(x.replace(/\{L\}/g, L)));
      const tier = (a, A, b, B, hillFirst) => { const o = []; for (const x of [a, ...A]) for (const y of [b, ...B]) o.push(hillFirst ? y + ' ' + x : x + ' ' + y); return o.sort((p, q) => q.length - p.length); }; 
      for (const L of ['left', 'right']) for (const k of ['two', 'b', 'm', 's']) { const A = Sh(k, L); for (const a of V(k, L)) { put(a, A);
        for (const h of ['up1', 'down1']) { const B = Sh(h, ''); for (const b of V(h, '')) put(a + ' ' + b, tier(a, A, b, B, false)); } 
        for (const h of ['up', 'down']) { const B = Sh(h, ''); for (const b of V(h, '')) put(b + ' ' + a, tier(a, A, b, B, true)); } } } 
      for (const h of ['up', 'down', 'up1', 'down1']) { const B = Sh(h, ''); for (const b of V(h, '')) put(b, B); } } }
  return M.get(t) || []; }

function puttRead() { 
  const b = G.ball, du = PIN.u - b.u, dv = PIN.v - b.v, d = Math.hypot(du, dv); if (!(d > .3)) return null; const fu = du / d, fv = dv / d, ru = fv, rv = -fu, a = Math.atan2(fu, fv);
  const v0 = puttPace(b.u, b.v, a, d * 1.03 + .2), P = rollPutt(b.u, b.v, fu * v0, fv * v0).pts; let off = 0, al = 0; for (const p of P) { const x = p.x - b.u, y = -p.z - b.v, s = x * fu + y * fv; if (s < al) continue; al = s; off = x * ru + y * rv; if (s >= d - .02) break; } if (al < d * .98 && al > .3) off *= Math.pow(d / al, 2); 
  let c1 = 0, c2 = 0, n1 = 0, n2 = 0; for (let i = 0; i < 24; i++) { const t = (i + .5) / 24, g = gradUV(b.u + du * t, b.v + dv * t), c = -(g.u * ru + g.v * rv); if (t < .5) { c1 += c; n1++; } else { c2 += c; n2++; } }
  return { d: d * 3, off, a: c1 / n1, b: c2 / n2, up: (groundHeight(PIN.u, PIN.v) - groundHeight(b.u, b.v)) / d }; }
function puttLine() { 
  const r = puttRead(); if (!r || r.d < 4) return ''; const o = Math.abs(r.off) * 36, L = r.off < 0 ? 'left' : 'right', dh = Math.abs(r.up) * r.d * 12, steep = Math.abs(r.up) >= .025 && dh >= 4 && r.d >= 8, mild = !steep && Math.abs(r.up) >= .008 && dh >= 3 && r.d >= 8; let t = ''; 
  if (Math.sign(r.a) !== Math.sign(r.b) && Math.min(Math.abs(r.a), Math.abs(r.b)) >= .012 && r.d >= 15 && o < 30) t = say2('two', r.b < 0 ? 'left' : 'right'); else if (o >= 30) t = say2('b', L); else if (o >= 10) t = say2('m', L); else if (o >= 3) t = say2('s', L); else if (r.d >= 12 && !steep && !mild) return say2('flat');
  if (mild) return (t ? t + ' ' : '') + say2(r.up > 0 ? 'up1' : 'down1'); if (!steep) return t; return say2(r.up > 0 ? 'up' : 'down') + (t ? ' ' + t : ''); }
const SAID2 = { k: '', m: {} }; 
const once2 = k => { const h = CID + ':' + HOLE_N, b = G.ball.u.toFixed(1) + ',' + G.ball.v.toFixed(1); if (SAID2.k !== h || (G.stroke === 1 && G.lie === 'tee' && SAID2.b !== b)) { SAID2.k = h; SAID2.m = {}; SAID2.b = b; } if (SAID2.m[k] && SAID2.m[k] !== b) return ''; SAID2.m[k] = b; return say2(k); }; 
function shotLine() { 
  if (G.lie === 'deep' || G.lie === 'fescue') { const t = targetUV(), far = ['full', 'power', 'punch'].includes(G.mode) && Math.hypot(t.u - PIN.u, t.v - PIN.v) >= 15; return say2(G.lie + (far ? '' : 'N')); }  if (G.mode !== 'full' && G.mode !== 'power') return ''; const b = G.ball, t = targetUV(), pd = Math.hypot(PIN.u - b.u, PIN.v - b.v), at = Math.hypot(t.u - PIN.u, t.v - PIN.v) < 15, W = windRel().along;
  if (at && pd > 70) { const fu = (PIN.u - b.u) / pd, fv = (PIN.v - b.v) / pd, on = s => { const l = lieAt(b.u + fu * s, b.v + fv * s); return l === 'green' || l === 'fringe'; }, wet = (s0, s1) => { for (let s = s0; s <= s1; s += 1.5) if (lieAt(b.u + fu * s, b.v + fv * s) === 'water') return true; return false; }; let f = pd, k = pd; while (f > 5 && on(f - 1)) f--; while (k < pd + 60 && on(k + 1)) k++;
    if (wet(f - 18, f - 1)) return once2('wShort'); if (wet(k + 1, k + 14)) return once2('wLong'); }
  if (G.D >= 100) { if (W <= -12) return once2('into'); if (W >= 12) return once2('down2'); }
  if (at && pd > 70) { const h = groundHeight(PIN.u, PIN.v) - groundHeight(b.u, b.v); if (h >= 9) return once2('climb'); if (h <= -11) return once2('drop'); } return ''; }
const midFwy = at => { const f = Math.atan2(PIN.u - at.u, PIN.v - at.v), ru = Math.cos(f), rv = -Math.sin(f); return [-9, 9].every(k => lieAt(at.u + ru * k, at.v + rv * k) === 'fairway'); }; 
const fits2 = at => { if (!LINES2 || !at) return undefined; const m = midFwy(at); return s => m || !/middle|main street|broadway|the pipe|wanted it/i.test(s); };
const onPace = left => !ON_PACE || G.stroke + left <= HOLE.par; 
const holedLine = () => (ON_PACE ? !onPace(0) : LINES2 && G.stroke >= HOLE.par + 2) ? '' : line('holed'); 
function line(key, ok) {
  let set = (VOICE[G.who] && VOICE[G.who][key]) || VOICE.neil[key] || [''];
  if (key === 'ob' && red2()) set = ['In the hazard. Take a drop.', 'That\'s gone. Red stakes.', 'Red stakes. Deep breath.']; 
  if (LINES2 && SAY2[key] && (key === 'clubBold' || key === 'clubShort')) return say2(key); if (LINES2 && key === 'clubRight') return '';  if (CADDIE_LINES && ok) { const f = set.filter(ok); if (f.length) set = f; else if (LINES2) return ''; } 
  return set[Math.floor(Math.random() * set.length)].replace(/\{club\}/g, G.mode === 'putt' ? 'Putter' : club().name).replace(/\{D\}/g, sayYd(G.D)).replace(/\{name\}/g, CHARS[G.who].name);
}
__SP.$3e351162 = () => { if (!CHARS[G.who]) G.who = 'neil';
};
const handFor = who => CHARS[who].lefty; 
__SP.$110d694a = () => { G.lefty = handFor(G.who);
};
const right = d => ({ u: d.v, v: -d.u });
const club = () => CLUBS[G.club];
const SAND_EASY = true; 

__SP.MODES = () => ({
  full:  { name: 'Full',  rate: 2.2,  tempo: 4.25, perf: 0.0846 },
  power: { name: 'Power', rate: 2.3,  tempo: 4.25, perf: 0.0846 * .87, tight: .87 },
  punch: { name: 'Punch', rate: 2.0,  tempo: 4.0,  perf: 0.094 },
  pitch: { name: 'Pitch', rate: 1.55, tempo: 3.4,  perf: 0.1034 },
  chip:  { name: 'Chip',  rate: 1.35, tempo: 3.2,  perf: 0.1128 },
  flop:  { name: 'Flop',  rate: 1.45, tempo: 3.4,  perf: 0.066, tight: .82, risk: 1.45 }, 
  sand:  SAND_EASY ? { name: 'Sand', rate: 1.5, tempo: 3.4, perf: 0.085, tight: .9, risk: 1.2 } : { name: 'Sand',  rate: 1.5,  tempo: 3.4,  perf: 0.066, tight: .82, risk: 1.45 }, 
  putt:  { name: 'Putt',  rate: 1.25, tempo: 3.1,  perf: .6, tight: PUTT_TOUCH ? PUTT_TOUCH.tight : 3 } });
const SG_TEMPO_UP = { chip: 4.3, pitch: 4.3, sand: 4.5, punch: 4.25, flop: 4.3, putt: 3.3 };      
__SP.$44ca34ef = () => { if (SG_TEMPO_UP) for (const k in SG_TEMPO_UP) MODES[k].tempo = SG_TEMPO_UP[k];
};
const BLADE_EASE2 = { sand: .04, other: .04 }; 
const BLADE_EASE = { sand: .06, other: .04 }; 
const PUTT_TAB_OFF = true; 
const MODE_ON_DIAL = true; 
__SP.$f037da95 = () => { try { if (MODE_ON_DIAL) { const m = document.getElementById('distMode'), w = document.getElementById('dialWrap'); if (m && w) { w.appendChild(m); m.classList.add('onDial'); } } } catch (e) {}
};
const SG_PERF = { chip: 1.15, pitch: 1.15, sand: 1.15 };  
__SP.$67de2179 = () => { if (SG_PERF) for (const k in SG_PERF) MODES[k].perf *= SG_PERF[k];
};
__SP.SWING_EASE = () => (SWING_EASE2 ? { pitch: 1.25, flop: 1.25, sand: 1.25, full: .92, power: .92, punch: .92 } : { pitch: 1.1, flop: 1.1, sand: 1.1, full: .95, power: .95, punch: .95 });
const swingEase = (m = G.mode) => SWING_EASE && SWING_EASE[m] || 1; 
const MODE_ORDER = ['power', 'full', 'punch', 'pitch', 'flop', 'sand', 'putt'];



const CLUB_DIFF = true;


const CLUB_K = { Dr: .7, '3w': .76, '5w': .82, '4h': .87, '5i': .91, '6i': .955, '7i': 1, '8i': 1.04, '9i': 1.08, PW: 1.12, GW: 1.16, SW: 1.2, LW: 1.25 }, CLUB_K_SPREAD = .4, CLUB_K_MODES = ['full', 'power', 'punch'];
const clubK = (m = G.mode, c = CLUBS[G.club]) => CLUB_DIFF && c && CLUB_K_MODES.includes(m) ? 1 + ((CLUB_K[c.id] || 1) - 1) * CLUB_K_SPREAD : 1;

function greenGap(u = G.ball.u, v = G.ball.v) { if (GREEN.sm) return outlineGap(u, v, GREEN); const e = GREEN, du = u - e.c[0], dv = v - e.c[1], cs = F3.memo ? elCS(e) : Math.cos(-e.rot), sn = F3.memo ? e._sn : Math.sin(-e.rot); const x = (du * cs - dv * sn) / e.rx, y = (du * sn + dv * cs) / e.ry, d = Math.hypot(x, y) / shapeR(Math.atan2(y, x), e.s); return Math.max(0, (d - 1) * Math.min(e.rx, e.ry)); }
const canPutt = (lie = G.lie) => lie === 'green' || ((lie === 'fringe' || lie === 'fairway' || lie === 'rough') && greenGap() <= 10); 

const modesHere = () => MODE_ORDER.filter(m => (m !== 'sand' || G.lie === 'sand') && (m !== 'putt' || canPutt()) && (m !== 'power' || (!canPutt() && greenGap() > 100)));
const PITCH_MIN = { 9: 10, 10: 7, 11: 5, 12: 5 }, PITCH_MAX = { 9: 60, 10: 55, 11: 50, 12: 45 }, CHIP_MAX = { 9: 35, 10: 30, 11: 25, 12: 20 }, SAND_MAX = { 11: 35, 12: 28 };
function modeAllowed(m, i, lie = G.lie) {
  if (lie === 'green') return m === 'putt';
  if (FESCUE && lie === 'fescue' && m !== 'putt' && (m === 'power' || i < FESCUE_LONGEST)) return false; 
  if (DRIVER_TEE_ONLY && i === 0 && m !== 'putt' && lie !== 'tee') return false; 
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
const PUTT_AT = .72; 
function puttScale(pd) { return Math.max(.5, pd) / PUTT_AT; } 

const SAND_CARRY = true; 
__SP.SAND_TOTAL = () => (!SAND_CARRY); 
const SAND_FIT = true; 
const CHIP_AT = .8, isChip = (m = G.mode) => m === 'pitch' || m === 'flop';
const meterTop = (i, m = G.mode) => modeRange(i, m)[1] / (isChip(m) ? CHIP_AT : 1);
const dmax = () => isChip() ? G.Feff * CHIP_AT : G.Feff; 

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
function fringePuttOk(pd) { if (pd > FRINGE_PUTT.max) return false; const b = G.ball, n = Math.ceil(pd / .75); for (let i = 1; i < n; i++) { const k = i / n, l = lieAt(b.u + (PIN.u - b.u) * k, b.v + (PIN.v - b.v) * k); if (l === 'green') return true; if (l !== 'fringe' && l !== 'fairway') return false; } return true; } 
function autoMode() { return drainG(autoModeG()); }
function* autoModeG() { 
  const pd = pinDist();
  if (G.lie === 'green' || (G.lie === 'fringe' && !(FRINGE_PUTT && !fringePuttOk(pd)))) { G.puttMax = puttScale(pd); return ['putt', 12]; } 
  if (G.lie === 'sand' && pd <= 36) return ['sand', pd <= 26 ? 12 : 11];
  if (pd <= PITCH_MAX[9] || pd < clubMin(12)) return ['pitch', pd <= 42 ? 12 : pd <= 47 ? 11 : pd <= 52 ? 10 : 9]; 
  return ['full', yield* pickClubG()];
}
function setMode(m, keepClub) {
  if (!keepClub && !modeAllowed(m, G.club)) { const pd = pinDist(), opts = CLUBS.map((c, i) => i).filter(i => modeAllowed(m, i)); if (!opts.length) return; G.club = opts.slice().reverse().find(i => modeRange(i, m)[1] >= pd) ?? opts[0]; } 
  if (m === 'putt') G.puttMax = puttScale(pinDist());
  G.mode = m; applyModeTempo(); setClub(G.club); if ((m === 'putt' || shortGame()) && !tutFrameLock()) { aimFrame = null; puttView(); if (G.view === 'aim') startCamTween(.7); }
}
const pinDist = () => Math.hypot(PIN.u - G.ball.u, PIN.v - G.ball.v);
const targetUV = () => ({ u: G.ball.u + G.dir.u * G.D, v: G.ball.v + G.dir.v * G.D });
const shapeMaxBow = D => 0.13 * D; 
function apexFor(D, h) { return (12 + club().loft * .36 + D * .045) * (1 + .32 * h); }

const noCurve = () => G.mode === 'putt' || G.mode === 'chip' || Math.hypot(PIN.u - G.ball.u, PIN.v - G.ball.v) <= (G.mode === 'punch' ? 50 : 70); 
const totalCurve = () => G.mode === 'putt' ? 0 : clamp((noCurve() ? 0 : G.curve) - G.spinX * .8, -1.6, 1.6); 
const HOOK_SLICE = true;
function shapeName(c = totalCurve(), h = G.height) {
  const L = c < -.18, Rt = c > .18, strong = Math.abs(c) > .65;
  const isDraw = G.lefty ? Rt : L, isFade = G.lefty ? L : Rt;
  const cw = isDraw ? (strong ? (HOOK_SLICE ? 'Hook' : 'Big Draw') : 'Draw') : isFade ? (strong ? (HOOK_SLICE ? 'Slice' : 'Big Fade') : 'Fade') : ''; 
  const hw = h > .3 ? 'High' : h < -.3 ? 'Low' : '';
  if (!cw && !hw) return 'Straight'; if (!cw && h < -.6) return 'Stinger'; if (!cw) return hw; return (hw ? hw + ' ' : '') + cw;
}
const PP_WORD = { deg: 1.5 }; 
function actShape(th, smk, sd, hs) { const w = shapeName(totalCurve() - th * smk * 1.6 / TILT_PER_CURVE, G.height); if (!(Math.abs(sd) >= PP_WORD.deg)) return w; const cw = w.replace(/^(High|Low|Stinger)\s*/, ''); return (sd * hs > 0 ? 'Push' : 'Pull') + (cw && cw !== 'Straight' ? ' ' + cw : ''); } 
const H1_AIM = { deg: 1, white: true }; 
const HUNT_TEE_PLAN = true; 
__SP.$fd5ec2ee = () => { if (HUNT_TEE_PLAN) VOICE.neil.preLayup = ['Driver brings trouble in. {club}, left side.', 'Lay it back to {Y}, left side by the bunker.', 'Leave the driver. {club} down the left.'];
}; 
const TEE_PLAN = { 2: { u: -32, v: 222.6, yd: 225, bunker: true, alt: { u: -50, v: 197, yd: 200 } }, 8: { u: -57, v: 212.5, yd: 220 } },  TP_ROLL = [0, 18, 15, 12, 10, 9, 8, 7, 6, 5, 4, 3, 3]; 
function teePlan() { return HUNT_TEE_PLAN && CID === 'hunt' && HOLE && TEE_PLAN[HOLE.n] && G.lie === 'tee' && G.ball && Math.hypot(G.ball.u, G.ball.v) < 15 ? TEE_PLAN[HOLE.n] : null; } 
function teePlanClub(tp) { const yd = Math.hypot(tp.u - G.ball.u, tp.v - G.ball.v); for (let i = 8; i >= 1; i--) if (modeRange(i, 'full')[1] >= yd - TP_ROLL[i]) return i; return 1; } 
function* teePlanLandG(tp, F) { 
  const b = G.ball, du = tp.u - b.u, dv = tp.v - b.v, L = Math.hypot(du, dv) || 1, c0 = L - (TP_ROLL[G.club] || 0), k = Math.min(c0, F) / L; let T = { u: b.u + du * k, v: b.v + dv * k };
  if (c0 > F) { const fw = AUGD ? (F3.slice ? yield* augFairwayAimG(b, tp.u, tp.v, F) : augFairwayAim(b, tp.u, tp.v, F)) : null; return fw || T; } 
  return T; } 
const CADDIE_WIND_WIDE = true; 
const MISS_SAFE = { minRad: .035, short: .955, push: .035 };
__SP.$f558e2d5 = () => { window.__MISS = MISS_SAFE;
};  
const CADDIE_TREE_SAFE = true; 
function caddieWv() { try { const W = CADDIE_WIND ? (CADDIE_WIND_SHOWN ? (WSNAP || G.wind) : WIND.base) : null; if (W && W.mph > .5) return { x: Math.cos(W.ang) * W.mph * .447, z: -Math.sin(W.ang) * W.mph * .447 }; } catch (e) {} return null; } 
const underCrown = (u, v, m = .5) => TREES.some(t => Math.abs(t.u - u) < t.r + m && Math.abs(t.v - v) < t.r + m && Math.hypot(t.u - u, t.v - v) < t.r + m);
const wvKey = wv => wv ? wv.x.toFixed(5) + ',' + wv.z.toFixed(5) : '-';
function windEnd(wv) { return drainG(windEndG(wv)); }
function* windEndG(wv) { 
  const pl = planShot(), c = G.caddieFl, re = c && c.pl === pl && c.wk === wvKey(wv), fl = re ? c.fl : perfectFlight(pl, wv), A = fl.pts[fl.pts.length - 1]; if (CADDIE_FAST5 && !re && p5(fl.pts.length * 4)) yield; if (re ? c.tree : (yield* fthG(fl.pts))) return { tree: true }; 
  if (F3.slice && !re) yield; const gd = yield* PHYS.groundG({ pts: fl.pts, v: fl.v, spin: fl.spin, sand: G.lie === 'sand' }, lieAt, groundHW, gradUV, 1 / 120, true, CADDIE_FAST), Z = gd.pts[gd.pts.length - 1] || A;
  return { u: Z.x, v: -Z.z, lu: A.x, lv: -A.z, wet: gd.events.some(e => e.type === 'water') || lieAt(Z.x, -Z.z) === 'ob' }; }
function* latHitG(deg) { 
  const pl = planShot(); perfectFlight(pl, null); if (!pl.pfSp) return false; const spin = shotSpec(club(), G.mode, G.height, 1, G.D, G.Feff).spin * (pl.spinMul || 1), r = deg * Math.PI / 180;
  for (const sg of [-1, 1]) { yield; const fl = PHYS.fly({ p: pl.p, yaw: pl.yaw + pl.yawc + sg * r, launch: pl.launchL, spin, tilt: pl.tiltL, speed: pl.pfSp * (pl.speedMul || 1) }, groundHW); liftPts(fl.pts); if (yield* fthG(fl.pts)) return true; }
  return false; }
function* missSafeG(d0, wv) { 
  if (!MISS_SAFE || !G.ball) return true; let dy = Math.atan2(G.dir.u, G.dir.v) - Math.atan2(d0.u, d0.v); dy = Math.atan2(Math.sin(dy), Math.cos(dy)); if (Math.abs(dy) < MISS_SAFE.minRad) return true; 
  const pl = planShot(); perfectFlight(pl, wv); if (!pl.pfSp) return true; const spin = shotSpec(club(), G.mode, G.height, 1, G.D, G.Feff).spin * (pl.spinMul || 1), W = wv ? { wind: { x: wv.x * (pl.pfWs ?? 1), z: wv.z * (pl.pfWs ?? 1) } } : {};
  for (const [kS, push] of [[MISS_SAFE.short, 0], [1, Math.sign(dy) * MISS_SAFE.push]]) { yield; const fl = PHYS.fly({ p: pl.p, yaw: pl.yaw + pl.yawc + push, launch: pl.launchL, spin, tilt: pl.tiltL, speed: pl.pfSp * (pl.speedMul || 1) * kS, ...W }, groundHW); liftPts(fl.pts); if (yield* fthG(fl.pts)) return false; }
  return true; }
const LAYUP_CLEAR = { min: .55, stepR: .05, stepA: 1.5, maxA: 36 }; 
function* treeSafeG(d0, D0, atPin) { 
  if (!G.ball || G.mode === 'putt' || G.mode === 'sand') return; const b = G.ball, d1 = { ...G.dir }, D1 = G.D, T1 = { u: b.u + d1.u * D1, v: b.v + d1.v * D1 }, T0 = { u: b.u + d0.u * D0, v: b.v + d0.v * D0 };
  let red1 = false; yield* ptG(); try { red1 = !!planShot().tree; } catch (e) { return; } if (!red1 && !G.caddieTree && !underCrown(T1.u, T1.v)) { let ok = true; try { ok = yield* missSafeG(d0, caddieWv()); } catch (e) {} if (ok) return; } 
  const wv = caddieWv(), put = k => { const u = T0.u + (T1.u - T0.u) * k, v = T0.v + (T1.v - T0.v) * k, du = u - b.u, dv = v - b.v, L = Math.hypot(du, dv) || 1; G.dir = { u: du / L, v: dv / L }; G.D = clamp(L, dmin(), dmax()); };
  const clear = function* () { const T = { u: b.u + G.dir.u * G.D, v: b.v + G.dir.v * G.D }; if (underCrown(T.u, T.v)) return false; yield* psG(); yield* ptG(); if (planShot().tree) return false; const E = F3.slice ? yield* windEndG(wv) : windEnd(wv); yield; if (E.tree || E.wet || underCrown(E.u, E.v)) return false; return yield* missSafeG(d0, wv); };  
  try { put(0); yield* psG(); yield* ptG(); const red0 = !!planShot().tree; if (!red0 && Math.hypot(T1.u - T0.u, T1.v - T0.v) >= 1) for (const k of [.75, .5, .25, 0]) { put(k); if (yield* clear()) return; } 
    if (red0 && atPin && G.lie === 'tee' && GREEN && GREEN.c) for (const t of [.35, .7, 1]) { 
      const cu = PIN.u + (GREEN.c[0] - PIN.u) * t, cv = PIN.v + (GREEN.c[1] - PIN.v) * t, du = cu - b.u, dv = cv - b.v, L = Math.hypot(du, dv) || 1; G.dir = { u: du / L, v: dv / L }; G.D = clamp(L, dmin(), dmax()); yield* caddieFitG(false); if (yield* clear()) return; }
    if (LAYUP_CLEAR && red0 && !atPin && G.lie !== 'tee' && ['full', 'power'].includes(G.mode)) { 
      const LC = LAYUP_CLEAR, F = dmax(), a0 = Math.atan2(T0.u - b.u, T0.v - b.v), own = (u, v) => AUGD && AUGD.own ? AUGD.own.some(q => inPB(u, v, q)) : lieAt(u, v) === 'fairway'; let n = 0;
      for (let R = Math.min(F, D0); R >= F * LC.min; R -= F * LC.stepR) for (let k = 0; k <= LC.maxA / LC.stepA; k++) for (const sg of k ? [-1, 1] : [1]) { const a = a0 + sg * k * LC.stepA * Math.PI / 180, u = b.u + Math.sin(a) * R, v = b.v + Math.cos(a) * R; if (!own(u, v) || underCrown(u, v)) continue;
        G.dir = { u: Math.sin(a), v: Math.cos(a) }; G.D = clamp(R, dmin(), F); if (++n % 3 === 0) yield; yield* psG(); yield* ptG(); if (planShot().tree) continue; yield* caddieFitG(false); if (yield* clear()) { G.layClr = { R: Math.round(R), deg: +(sg * k * LC.stepA).toFixed(1), n }; return; } } }
  } catch (e) {}
  G.dir = d1; G.D = D1; }
function* teePlanAltG(tp, F, off) {  
  let hard = !!G.caddieTree; try { hard = hard || !!planShot().tree; if (!hard) hard = !!(F3.slice ? yield* caddieEndG(1, .96, true) : caddieEnd(1, .96, true)).tree; } catch (e) { return; } if (!hard && !off) return;  
  const b = G.ball, d0 = { ...G.dir }, D0 = G.D, c0 = G.caddieTree, a = tp.alt;
  try { const T = yield* teePlanLandG(a, F), du = T.u - b.u, dv = T.v - b.v, L = Math.hypot(du, dv) || 1; G.dir = { u: du / L, v: dv / L }; G.D = clamp(L, dmin(), F); yield* caddieFitG(false); const ok = yield* teePlanCheckG(a); yield* psG();
    if ((ok || hard) && !G.caddieTree && !planShot().tree) {  if (G.teePlan) { G.teePlan.yd = a.yd; G.teePlan.bunker = !!a.bunker; } return; } } catch (e) {}
  G.dir = d0; G.D = D0; G.caddieTree = c0; }
function* teePlanCheckG(tp) { 
  const b = G.ball, own = (u, v) => !AUGD || !AUGD.own || AUGD.own.some(q => inPB(u, v, q)), fw = (u, v) => lieAt(u, v) === 'fairway' && own(u, v), safe = (u, v) => fw(u, v) && [0, 1, 2, 3, 4, 5, 6, 7].every(k => fw(u + Math.sin(k * .7854) * 3, v + Math.cos(k * .7854) * 3));
  const wv = caddieWv();
  const fin = function* () { const E = F3.slice ? yield* windEndG(wv) : windEnd(wv); if (E.tree) return { tree: true, s: 1e9 }; const s = Math.hypot(E.u - tp.u, E.v - tp.v); return { ...E, ok: !E.wet && s < 6 && safe(E.u, E.v), s }; }; 
  try { const E = yield* fin(); yield; if (E.ok) return true; if (E.tree) return false; if (!E.wet && G.D >= dmax() - .05 && Math.hypot(E.u - b.u, E.v - b.v) < Math.hypot(tp.u - b.u, tp.v - b.v) && safe(E.u, E.v)) return true;  const d0 = { ...G.dir }, D0 = G.D, T = { u: E.lu + tp.u - E.u, v: E.lv + tp.v - E.v }, du = T.u - b.u, dv = T.v - b.v, L = Math.hypot(du, dv) || 1;
    G.dir = { u: du / L, v: dv / L }; G.D = clamp(L, dmin(), dmax()); yield* caddieFitG(false); yield* psG(); const E2 = yield* fin(); yield;
    if (!(E2.ok || (!E2.tree && E2.s < E.s))) { G.dir = d0; G.D = D0; } return !!E2.ok; } catch (e) { return false; } } 
const HUNT2_WIND_RIGHT = true; 
function h2wCase(tp) { if (!HUNT2_WIND_RIGHT || !tp || tp !== TEE_PLAN[2] || HOLE.n !== 2 || G.mode !== 'full') return false; const wv = caddieWv(); if (!wv) return false; const b = G.ball, du = tp.u - b.u, dv = tp.v - b.v, L = Math.hypot(du, dv) || 1; return (wv.x * -dv - wv.z * du) / L > .447; } 
function h2wHeld() { const H = G.h2w; return !!(HUNT2_WIND_RIGHT && H && H.ball === G.ball && H.u === G.dir.u && H.v === G.dir.v && H.D === G.D && H.club === G.club && H.mode === G.mode); } 
function h2wLowHit(wv) { const pl = planShot(); perfectFlight(pl, wv); const spin = shotSpec(club(), G.mode, G.height, 1, G.D, G.Feff).spin * (pl.spinMul || 1), ws = pl.pfWs ?? 1, fl = PHYS.fly({ p: pl.p, yaw: pl.yaw + pl.yawc, launch: pl.launchL - .66 * (MODES[G.mode].risk || 1), spin, tilt: pl.tiltL, speed: pl.pfSp * (pl.speedMul || 1), wind: { x: wv.x * ws, z: wv.z * ws } }, groundHW); liftPts(fl.pts); return !!firstTreeHit(fl.pts); } 
function* h2wAimG(tp, ok) { 
  const b = G.ball, d0 = { ...G.dir }, D0 = G.D, c0 = G.caddieTree, wv = caddieWv(), own = (u, v) => !AUGD || !AUGD.own || AUGD.own.some(q => inPB(u, v, q)), fw = (u, v) => lieAt(u, v) === 'fairway' && own(u, v), ring = (u, v, r, f) => [0, 1, 2, 3, 4, 5, 6, 7].every(k => f(u + Math.sin(k * .7854) * r, v + Math.cos(k * .7854) * r));
  const good = E => !E.tree && !E.wet && Math.hypot(E.u - tp.u, E.v - tp.v) < 6 && fw(E.u, E.v) && ring(E.u, E.v, 2, fw) && ring(E.u, E.v, 6, (u, v) => lieAt(u, v) !== 'sand'); 
  try { let aS = Math.atan2(d0.u, d0.v), DS = D0;
    if (!ok || G.caddieTree) { 
      const E = F3.slice ? yield* windEndG(wv) : windEnd(wv); yield; if (E.tree || E.wet) return false; 
      const da = Math.atan2(tp.u - b.u, tp.v - b.v) - Math.atan2(E.u - b.u, E.v - b.v); if (Math.abs(da) > .12) return false; 
      aS += da; DS = D0 * Math.hypot(tp.u - b.u, tp.v - b.v) / (Math.hypot(E.u - b.u, E.v - b.v) || 1); }
    for (const dl of [.5, 0, 1]) { const a = aS - dl * Math.PI / 180; G.dir = { u: Math.sin(a), v: Math.cos(a) }; G.D = clamp(DS, dmin(), dmax()); yield* psG(); 
      const E2 = F3.slice ? yield* windEndG(wv) : windEnd(wv); yield; if (!good(E2)) continue; if (h2wLowHit(wv)) continue; yield; 
      const T = targetUV(); if (underCrown(T.u, T.v)) continue; G.caddieTree = false; G.h2w = { ball: G.ball, u: G.dir.u, v: G.dir.v, D: G.D, club: G.club, mode: G.mode }; return true; } 
  } catch (e) {}
  G.dir = d0; G.D = D0; G.caddieTree = c0; return false; }
function* h2wRescueG(tp, F) { 
  const wv = caddieWv(), bad = E => E.tree || E.wet || lieAt(E.u, E.v) === 'trees', a = tp.alt; if (!a) return false;
  const E0 = F3.slice ? yield* windEndG(wv) : windEnd(wv); yield; if (!bad(E0)) return false; 
  const s0 = { club: G.club, mode: G.mode, Feff: G.Feff, dir: G.dir, D: G.D, ct: G.caddieTree, tp: G.teePlan ? { ...G.teePlan } : null };
  const clear = function* () { yield* psG(); const E = F3.slice ? yield* windEndG(wv) : windEnd(wv); yield; if (bad(E) || h2wLowHit(wv)) return null; const T = targetUV(); return underCrown(T.u, T.v) ? null : E; };
  const take = E => { G.caddieTree = false; if (G.teePlan) { G.teePlan.club = G.club; G.teePlan.yd = G.club === s0.club ? a.yd : Math.round(Math.hypot(E.u - G.ball.u, E.v - G.ball.v) / 5) * 5; G.teePlan.bunker = false; } let red = false; try { red = !!planShot().tree; } catch (e) {} if (red) G.h2w = { ball: G.ball, u: G.dir.u, v: G.dir.v, D: G.D, club: G.club, mode: G.mode }; return true; }; 
  const plan = function* (Fc) { const T = yield* teePlanLandG(a, Fc), b = G.ball, du = T.u - b.u, dv = T.v - b.v, L = Math.hypot(du, dv) || 1; G.dir = { u: du / L, v: dv / L }; G.D = clamp(L, dmin(), Fc); yield* caddieFitG(false); yield* teePlanCheckG(a); return yield* clear(); };
  try { let E = yield* plan(F); if (E) return take(E);
    if (G.h2wB === G.ball) for (let i = s0.club + 1; i <= s0.club + 3 && i < CLUBS.length; i++) { if (!modeAllowed('full', i)) continue; G.club = i; G.mode = 'full'; applyModeTempo(); G.Feff = meterTop(i, 'full'); E = yield* plan(dmax()); if (E) return take(E); }
  } catch (e) {}
  G.club = s0.club; G.mode = s0.mode; applyModeTempo(); G.Feff = s0.Feff; G.dir = s0.dir; G.D = s0.D; G.caddieTree = s0.ct; G.teePlan = s0.tp; return false; }
const TEE_DRIVER_MORE = true; 
const TEE_FINISH = true; 
const TA = { S: null }, TA_ROLL = [20, 17, 15, 13, 11, 10]; 
const taOwn = (u, v) => !AUGD || !AUGD.own || AUGD.own.some(q => inPB(u, v, q));
const taGood = (u, v, p3) => { const l = lieAt(u, v); return l === 'green' || l === 'fringe' ? Math.hypot(u - PIN.u, v - PIN.v) < 45 : !p3 && l === 'fairway' && taOwn(u, v); }; 
const taRing = (u, v, r, f) => { for (let k = 0; k < 8; k++) if (!f(u + Math.sin(k * .7854) * r, v + Math.cos(k * .7854) * r)) return false; return true; };
const taRun = (E, r) => { if (E.lu == null) return true; const du = E.u - E.lu, dv = E.v - E.lv, L = Math.hypot(du, dv); if (L < .5) return true; const p3 = HOLE.par === 3; for (const k of [-r * 1.6, r]) { const u = E.u + du / L * k, v = E.v + dv / L * k; if (!taGood(u, v, p3) || lieAt(u, v) === 'sand') return false; } return true; }; 
const taSafe = (u, v, p3, m) => taGood(u, v, p3) && taRing(u, v, m, (a, c) => taGood(a, c, p3)) && taRing(u, v, m + 1.5, (a, c) => lieAt(a, c) !== 'sand') && !underCrown(u, v, 1);
function taCls(E, p3) { if (!E || E.tree) return 4; if (E.wet) return 5; if (E.est) return 0; if (taSafe(E.u, E.v, p3, p3 ? 1.5 : 2.5) && taRun(E, p3 ? 3 : 5)) return 0; if (taGood(E.u, E.v, p3)) return 1; const l = lieAt(E.u, E.v); return l === 'rough' || l === 'fairway' || (PINE_ROUGH && l === 'pine') ? 2 : 3; } 
function* taVarHitG(wv, dl) { const pl = planShot(); perfectFlight(pl, wv); yield; const spin = shotSpec(club(), G.mode, G.height, 1, G.D, G.Feff).spin * (pl.spinMul || 1), ws = pl.pfWs ?? 1, fl = PHYS.fly({ p: pl.p, yaw: pl.yaw + pl.yawc, launch: pl.launchL + dl * (MODES[G.mode].risk || 1), spin, tilt: pl.tiltL, speed: pl.pfSp * (pl.speedMul || 1), ...(wv ? { wind: { x: wv.x * ws, z: wv.z * ws } } : {}) }, groundHW); yield; liftPts(fl.pts); return !!(yield* fthG(fl.pts)); }  
function* taEndG(wv, p3) { 
  const pl = planShot(), c = G.caddieFl, re = c && c.pl === pl && c.wk === wvKey(wv), fl = re ? c.fl : perfectFlight(pl, wv); if (CADDIE_FAST5 && !re && p5(fl.pts.length * 4)) yield; if (re ? c.tree : (yield* fthG(fl.pts))) return { tree: true };
  const A = fl.pts[fl.pts.length - 1], hl = Math.hypot(fl.v.x, fl.v.z) || 1, hu = fl.v.x / hl, hv = -fl.v.z / hl, R = p3 ? 25 : 45, W = p3 ? 2 : 3.5; let ok = true;
  for (let s = -10; s <= R && ok; s += 5) for (const w of [-W, 0, W]) { if (!taGood(A.x + hu * s + hv * w, -A.z + hv * s - hu * w, p3)) { ok = false; break; } } 
  if (ok) return { u: A.x + hu * 20 * (p3 ? .4 : 1), v: -A.z + hv * 20 * (p3 ? .4 : 1), lu: A.x, lv: -A.z, est: true };
  return F3.slice ? yield* windEndG(wv) : windEnd(wv); }
function taClear2D(pts) { 
  let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const a of pts) { u0 = Math.min(u0, a.x); u1 = Math.max(u1, a.x); v0 = Math.min(v0, -a.z); v1 = Math.max(v1, -a.z); }
  for (const t of TREES) { const R = (t.rh || t.r * 1.6) + 4.3; if (t.u < u0 - R || t.u > u1 + R || t.v < v0 - R || t.v > v1 + R) continue;
    for (let i0 = 0; i0 < pts.length - 1; i0 += 8) { const a = pts[i0], q = pts[Math.min(i0 + 8, pts.length - 1)], ax = a.x, av = -a.z, bx = q.x - ax, bv = -q.z - av, L2 = bx * bx + bv * bv, k = L2 > 1e-9 ? clamp(((t.u - ax) * bx + (t.v - av) * bv) / L2, 0, 1) : 0; if (Math.hypot(t.u - ax - bx * k, t.v - av - bv * k) < R) return false; } }
  return true; }
function* taCheckG(wv, p3, redOk) { 
  let red = false; yield* ptG(); try { red = !!planShot().tree && !(HUNT2_WIND_RIGHT && h2wHeld()); } catch (e) { return { s: 9 }; } yield;
  const E = yield* taEndG(wv, p3); yield; let s = Math.max(taCls(E, p3), red && !redOk ? 3.5 : 0); if (s >= 3) return { s, E, red };
  let hit = false; try { if (!taClear2D(perfectFlight(planShot(), wv).pts)) { for (const dl of [-.7, .7, -.35, .35]) { hit = yield* taVarHitG(wv, dl); yield; if (hit) break; }  } } catch (e) {}
  if (hit) s = s ? s + 2 : 1.5;
  if (TEE_CHUTE && G.lie === 'tee' && G.mode === 'full' && !hit && s < 3) { let ch = false; try { const rad = TEE_CHUTE.deg * Math.PI / 180; for (const tk of [1, 0]) { for (const dy of [rad, -rad]) if (yield* chuteHitG(wv, dy, tk)) { ch = true; break; } if (ch) break; } } catch (e) {} if (ch) { s = s ? s + 2 : 1.5; hit = true; } return { s, E, red, hit, chute: ch }; } 
  return { s, E, red, hit }; }
function* taSpotsG() { 
  const b = G.ball, c = TA.S; if (c && c.H === HOLE && c.T === TREES && c.A === AUGD && c.bu === b.u && c.bv === b.v && c.pu === PIN.u && c.pv === PIN.v) return c.S;
  const a0 = Math.atan2(PIN.u - b.u, PIN.v - b.v), pd = pinDist(), st = .6 * Math.PI / 180, S = [];
  for (let R = 150; R <= Math.min(310, pd - 25); R += 6) { yield; let run = null;
    for (let k = -84; k <= 85; k++) { if (k % 20 === 0) yield; const a = a0 + k * st, on = k <= 84 && taSafe(b.u + Math.sin(a) * R, b.v + Math.cos(a) * R, false, 3);
      if (on) { if (!run) run = { lo: a, hi: a }; else run.hi = a; }
      else if (run) { const w = (run.hi - run.lo) * R, m = (run.lo + run.hi) / 2; if (w >= 5) S.push({ u: b.u + Math.sin(m) * R, v: b.v + Math.cos(m) * R, R, w }); run = null; } } }
  S.sort((x, y) => y.R - x.R || y.w - x.w); TA.S = { H: HOLE, T: TREES, A: AUGD, bu: b.u, bv: b.v, pu: PIN.u, pv: PIN.v, S }; return S; }
const TREE_MARGIN_ON = false;
 __SP.TREE_MARGIN = () => (TREE_MARGIN_ON && { deg: 6, lv: [1, .75, .5], near: 120, step: .5, max: 6, sd: 2.5, fw: .01 }); 
const TEE_TURN = { step: .5, max: 8 }; 
function* teeTurnG() { 
  const R = TEE_TURN; G.ttT = null; if (!R || G.lie !== 'tee' || !G.ball || G.modeManual || G.mode !== 'full' || !HOLE) return false;
  if (G.taOK && G.taOK === G.ball) return false;  const wv = caddieWv(), p3 = HOLE.par === 3, r0 = yield* taCheckG(wv, p3, false); if (!(r0.E && r0.E.tree)) return false; 
  const d0 = G.dir, a0 = Math.atan2(d0.u, d0.v); let best = null;
  for (let k = 1; k * R.step <= R.max && !(best && best.r.s === 0); k++) for (const sg of [1, -1]) { const a = a0 + sg * k * R.step * Math.PI / 180; G.dir = { u: Math.sin(a), v: Math.cos(a) }; yield* psG(); const r = yield* taCheckG(wv, p3, false); if (!r.E || r.E.tree || r.s >= 4) continue; if (!best || r.s < best.r.s) best = { r, dir: G.dir, k: sg * k }; if (r.s === 0) break; }
  if (!best || best.r.s >= 3.5) { G.dir = d0; yield* psG(); G.ttT = { k: 0 }; return false; } 
  G.dir = best.dir; yield* psG(); G.caddieTree = false; G.ttT = { k: best.k * R.step, s: best.r.s }; return true; }
function* tmHitG(wv, dy) { 
  const pl = planShot(); perfectFlight(pl, wv); yield; const spin = shotSpec(club(), G.mode, G.height, 1, G.D, G.Feff).spin * (pl.spinMul || 1), ws = pl.pfWs ?? 1, fl = PHYS.fly({ p: pl.p, yaw: pl.yaw + pl.yawc + dy, launch: pl.launchL, spin, tilt: pl.tiltL, speed: pl.pfSp * (pl.speedMul || 1), ...(wv ? { wind: { x: wv.x * ws, z: wv.z * ws } } : {}) }, groundHW); yield; const b = G.ball, nr = TREE_MARGIN.near, pts = fl.pts.filter(q => Math.hypot(q.x - b.u, -q.z - b.v) <= nr + 2); liftPts(pts); return pts.length > 1 && !!(yield* fthG(pts)); } 
const TEE_CHUTE = { deg: 3, near: 70, step: .5, max: 8 }; 
function* chuteHitG(wv, dy, tk) { 
  const pl = planShot(); perfectFlight(pl, wv); yield; const spin = shotSpec(club(), G.mode, G.height, 1, G.D, G.Feff).spin * (pl.spinMul || 1), ws = pl.pfWs ?? 1, fl = PHYS.fly({ p: pl.p, yaw: pl.yaw + pl.yawc + dy, launch: pl.launchL, spin, tilt: pl.tiltL * tk, speed: pl.pfSp * (pl.speedMul || 1), ...(wv ? { wind: { x: wv.x * ws, z: wv.z * ws } } : {}) }, groundHW); yield;
  const b = G.ball, nr = TEE_CHUTE.near, pts = fl.pts.filter(q => Math.hypot(q.x - b.u, -q.z - b.v) <= nr + 2); liftPts(pts); return pts.length > 1 && !!(yield* fthG(pts)); }
function* teeChuteG() { 
  const R = TEE_CHUTE; G.chT = null; if (!R || G.lie !== 'tee' || !G.ball || G.modeManual || G.mode !== 'full' || !HOLE || (HUNT2_WIND_RIGHT && G.h2w)) return false;
  const wv = caddieWv(), rad = R.deg * Math.PI / 180, p3 = HOLE.par === 3;
  const sides = function* () { let l = false, r = false; for (const tk of [1, 0]) { if (!r && (yield* chuteHitG(wv, rad, tk))) r = true; if (!l && (yield* chuteHitG(wv, -rad, tk))) l = true; } return { l, r }; }; 
  const s0 = yield* sides(); if (s0.l === s0.r) return false; 
  const base = r => r.chute ? (r.s === 1.5 ? 0 : r.s - 2) : r.s, r0 = yield* taCheckG(wv, p3, false), lim = Math.max(base(r0), 3); const d0 = G.dir,  a0 = Math.atan2(d0.u, d0.v), y0 = planShot().yaw; let ys = 1;
  { G.dir = { u: Math.sin(a0 + .01), v: Math.cos(a0 + .01) }; yield* psG(); ys = Math.sign(planShot().yaw - y0) || 1; G.dir = d0; yield* psG(); } 
  const sg = (s0.r ? -1 : 1) * ys; 
  for (let k = 1; k * R.step <= R.max; k++) { const a = a0 + sg * k * R.step * Math.PI / 180; G.dir = { u: Math.sin(a), v: Math.cos(a) }; yield* psG(); const r = yield* taCheckG(wv, p3, false); if (r.red || base(r) > lim) break; 
    const s = yield* sides(); if (s0.r ? !s.r && !s.l : !s.l && !s.r) { G.chT = { deg: +(sg * k * R.step).toFixed(1), s0: r0.s, s: r.s }; G.caddieTree = false; return true; } }
  G.dir = d0; yield* psG(); return false; }
const HAZ_AIM = { mu: .5, sdW: 1.9, sdA: 1.1, sdS: 1.6, k: [.88, 1], kw: [.3, .7], step: .5, max: 4, fan: 14, minP: .006, gain: .01, pen: 1.4, dk: .0045, p3: false, lie: { fairway: 0, green: 0, fringe: .05, tee: 0, rough: .22, pine: .3, deep: .4, fescue: .45, sand: .4, trees: .6 } }; 
function hzSpread() { 
  const H = HAZ_AIM, kc = clubK('full', CLUBS[0]) / clubK('full', CLUBS[G.club]), sh = ME().shape; if (sh !== 'draw' && sh !== 'fade') return { mu: 0, sL: H.sdS * kc, sR: H.sdS * kc };
  const r = (sh === 'fade' ? 1 : -1) * (G.lefty ? -1 : 1); return { mu: r * H.mu * kc, sL: (r > 0 ? H.sdA : H.sdW) * kc, sR: (r > 0 ? H.sdW : H.sdA) * kc }; } 
function* hazAimG() { 
  const H = HAZ_AIM; G.hzT = null; if (!H || G.lie !== 'tee' || !G.ball || G.modeManual || G.mode !== 'full' || !HOLE || (HOLE.par === 3 && !H.p3) || (HUNT2_WIND_RIGHT && G.h2w)) return false;
  const b = G.ball, T = targetUV(), pen = (u, v) => { const l = lieAt(u, v); return l === 'water' || l === 'ob'; }, at = (du, dv, a, k) => { const r = a * .017453293, c = Math.cos(r) * k, s = Math.sin(r) * k; return [b.u + du * c + dv * s, b.v - du * s + dv * c]; }; 
  { const du = T.u - b.u, dv = T.v - b.v, ex = 1 + 25 / (Math.hypot(du, dv) || 1); let any = false; for (let a = -H.fan; a <= H.fan && !any; a++) for (const k of [H.k[0], 1, ex]) { const p = at(du, dv, a, k); if (pen(p[0], p[1])) { any = true; break; } } if (!any) return false; } 
  yield; const wv = caddieWv(), p3 = HOLE.par === 3; yield* ptG(); if (planShot().tree) return false; const E0 = F3.slice ? yield* windEndG(wv) : windEnd(wv); if (!E0 || E0.tree || E0.wet || E0.u == null) return false; const r0 = { E: E0, s: taCls(E0, p3) }; if (r0.s >= 3) return false; 
  const S = hzSpread(), nS = Math.ceil((Math.abs(S.mu) + 3 * Math.max(S.sL, S.sR)) / H.step), nD = Math.round(H.max / H.step), W = []; let ws = 0;
  for (let i = -nS; i <= nS; i++) { const a = i * H.step, s = a < S.mu ? S.sL : S.sR, w = Math.exp(-(a - S.mu) * (a - S.mu) / (2 * s * s)); W.push(w); ws += w; }
  const look = function* (E, nd) { 
    const Lu = E.lu ?? E.u, Lv = E.lv ?? E.v, P = [[Lu - b.u, Lv - b.v], [(Lu + E.u) / 2 - b.u, (Lv + E.v) / 2 - b.v], [E.u - b.u, E.v - b.v]], n = nS + nd, C = new Float64Array(2 * n + 1), Q = new Float64Array(2 * n + 1);
    for (let i = -n; i <= n; i++) { const a = i * H.step; let c = 0, q = 0; for (let j = 0; j < H.k.length; j++) { const k = H.k[j]; let x = -1; for (const d of P) { const p = at(d[0], d[1], a, k); if (pen(p[0], p[1])) { x = H.pen; q += H.kw[j]; break; } } if (x < 0) { const p = at(P[2][0], P[2][1], a, k); x = (H.lie[lieAt(p[0], p[1])] ?? .3) + (underCrown(p[0], p[1]) ? H.lie.trees : 0); } c += H.kw[j] * x; } C[i + n] = c; Q[i + n] = q; if (((i + n) & 15) === 15) yield; }
    const e0 = Math.hypot(E.u - PIN.u, E.v - PIN.v), out = []; for (let d = -nd; d <= nd; d++) { let c = 0, q = 0; for (let i = -nS; i <= nS; i++) { const w = W[i + nS] / ws; c += w * C[d + i + n]; q += w * Q[d + i + n]; } const e = at(P[2][0], P[2][1], d * H.step, 1); const l = at(Lu - b.u, Lv - b.v, d * H.step, 1); out.push({ d: d * H.step, c: c + H.dk * (Math.hypot(e[0] - PIN.u, e[1] - PIN.v) - e0), q, E: { u: e[0], v: e[1], lu: l[0], lv: l[1] } }); } return out; };
  const R0 = yield* look(r0.E, nD), base = R0[nD]; if (base.q < H.minP) return false;
  const cand = R0.filter(x => x.d && x.q < base.q && base.c - x.c >= H.gain && taCls(x.E, p3) <= r0.s).sort((x, y) => x.c - y.c || Math.abs(x.d) - Math.abs(y.d)); if (!cand.length) { G.hzT = { deg: 0, p0: +base.q.toFixed(3) }; return false; } 
  const d0 = G.dir, a0 = Math.atan2(d0.u, d0.v);
  for (const x of cand.slice(0, 2)) { const a = a0 + x.d * .017453293; G.dir = { u: Math.sin(a), v: Math.cos(a) }; yield* psG(); const r = yield* taCheckG(wv, p3, false); if (r.red || !r.E || r.E.tree || r.E.wet || r.E.u == null || r.s > r0.s) continue; 
    const m = (yield* look(r.E, 0))[0]; if (m.q < base.q && base.c - m.c >= H.gain * .5) { G.hzT = { deg: x.d, p0: +base.q.toFixed(3), p1: +m.q.toFixed(3), c0: +base.c.toFixed(3), c1: +m.c.toFixed(3) }; G.caddieTree = false; return true; } } 
  G.dir = d0; yield* psG(); G.hzT = { deg: 0, p0: +base.q.toFixed(3), tried: Math.min(2, cand.length) }; return false; }
function* treeMarginG() { 
  const R = TREE_MARGIN; G.tmT = null; if (!R || G.lie !== 'tee' || !G.ball || G.modeManual || G.mode !== 'full' || !HOLE || (HUNT2_WIND_RIGHT && G.h2w)) return false;
  const wv = caddieWv(), p3 = HOLE.par === 3, n = R.lv.length, side = function* (sg) { for (let i = 0; i < n; i++) { if (!(yield* tmHitG(wv, sg * R.deg * R.lv[i] * Math.PI / 180))) return n - i; } return 0; }; 
  const lev = function* () { const a = yield* side(-1), b = yield* side(1); return { m: Math.min(a, b), a, b }; };
  const l0 = yield* lev(); if (l0.m >= n) return false; 
  const r0 = yield* taCheckG(wv, p3, false); if (r0.s >= 3) return false; const b = G.ball, fwp = E => { if (!E || E.tree || E.wet || E.u == null) return 0; const du = E.u - b.u, dv = E.v - b.v; let f = 0, W = 0; for (let k = -4; k <= 4; k++) { const a = k * Math.PI / 180, w = Math.exp(-k * k / (2 * R.sd * R.sd)), c = Math.cos(a), s = Math.sin(a); W += w; if (taGood(b.u + du * c + dv * s, b.v - du * s + dv * c, p3)) f += w; } return f / W; }, f0 = fwp(r0.E);  
  const d0 = G.dir, a0 = Math.atan2(d0.u, d0.v), y0 = planShot().yaw; let ys = 1; { G.dir = { u: Math.sin(a0 + .01), v: Math.cos(a0 + .01) }; yield* psG(); ys = Math.sign(planShot().yaw - y0) || 1; G.dir = d0; yield* psG(); } 
  const away = l0.a === l0.b ? [1, -1] : [(l0.a < l0.b ? 1 : -1) * ys]; let best = { m: l0.m, k: 0, dir: d0, a: l0.a, b: l0.b };
  for (const sg of away) for (let k = 1; k * R.step <= R.max; k++) { const a = a0 + sg * k * R.step * Math.PI / 180; G.dir = { u: Math.sin(a), v: Math.cos(a) }; yield* psG(); const r = yield* taCheckG(wv, p3, false); if (r.s > r0.s || r.red || fwp(r.E) < f0 - R.fw) break; 
    const l = yield* lev(); if (l.m > best.m) best = { m: l.m, k: sg * k, dir: G.dir, a: l.a, b: l.b }; if (l.m >= n) break; }
  G.tmT = { m0: l0.m, m: best.m, deg: best.k * R.step }; G.dir = best.dir; yield* psG(); if (!best.k) return false;
  G.caddieTree = false; return true; }
function* teeFinishG() { 
  if (!TEE_FINISH) return false; G.ta = null; G.taOK = null; if (G.lie !== 'tee' || !G.ball || G.modeManual || !HOLE || !(G.mode === 'full' || (G.mode === 'punch' && G.autoPunch))) return false;
  const p3 = HOLE.par === 3, wv = caddieWv(), b = G.ball, tp = HUNT_TEE_PLAN ? teePlan() : null, h2 = () => HUNT2_WIND_RIGHT && !!tp && h2wCase(tp); 
  const r0 = G.mode === 'full' ? yield* taCheckG(wv, p3, h2()) : { s: 6 }; if (r0.s === 0) { G.taOK = G.ball;  if (r0.red && !h2wHeld()) G.h2w = { ball: G.ball, u: G.dir.u, v: G.dir.v, D: G.D, club: G.club, mode: G.mode }; return false; } 
  const snap = () => ({ club: G.club, mode: G.mode, Feff: G.Feff, dir: G.dir, D: G.D, ct: G.caddieTree, fl: G.caddieFl, sh: G.caddieShort, lg: G.caddieLong, fitT: G.fitT });
  const put = q => { G.club = q.club; G.mode = q.mode; applyModeTempo(); G.Feff = q.Feff; G.dir = q.dir; G.D = q.D; G.caddieTree = q.ct; G.caddieFl = q.fl; G.caddieShort = q.sh; G.caddieLong = q.lg; G.fitT = q.fitT; };
  let K = null;  if (r0.E && !r0.E.tree && r0.E.lu != null) { const T = targetUV(); K = { a: Math.atan2(T.u - b.u, T.v - b.v) - Math.atan2(r0.E.lu - b.u, r0.E.lv - b.v), k: G.D / (Math.hypot(r0.E.lu - b.u, r0.E.lv - b.v) || 1) }; } 
  const s0 = snap(), d0 = r0.E && !r0.E.tree ? Math.hypot(r0.E.u - b.u, r0.E.v - b.v) : 0; let best = null; const C = [];
  const aimAt = (T, D) => { const du = T.u - b.u, dv = T.v - b.v, L = Math.hypot(du, dv) || 1; G.dir = { u: du / L, v: dv / L }; G.D = clamp(D ?? L, dmin(), dmax()); };
  const fitL = function* (L) { 
    const aT = Math.atan2(L.u - b.u, L.v - b.v), dT = Math.hypot(L.u - b.u, L.v - b.v); let a = clamp(aT + (K ? K.a : 0), aT - .1, aT + .1), D = dT * (K ? K.k : 1), bst = null;
    for (let k = 0; k < 4; k++) { if (k === 3) { if (!bst.th) break; a = aT; D = dT; }  G.dir = { u: Math.sin(a), v: Math.cos(a) }; G.D = clamp(D, dmin(), dmax()); yield* psG(); try { PHYS.speedFromTable(tableCache.tbl, G.D); } catch (e) {} yield;  if (!wv) yield* ptG(); const pl = planShot(), fl = !wv && pl.pf ? pl.pf : perfectFlight(pl, wv); yield; const P = fl.pts[fl.pts.length - 1], eu = P.x, ev = -P.z, th = !!(yield* fthG(fl.pts)), e = Math.hypot(eu - L.u, ev - L.v) + (th ? 40 : 0); yield; 
      if (!bst || e < bst.e) bst = { e, dir: G.dir, D: G.D, pl, fl, a, eu, ev, th }; const ed = Math.hypot(eu - b.u, ev - b.v); if (k === 3 || e < .5 || ed < .5) break; a = clamp(a + aT - Math.atan2(eu - b.u, ev - b.v), aT - .1, aT + .1); D = G.D * dT / ed; }
    G.dir = bst.dir; G.D = bst.D; K = { a: bst.a - Math.atan2(bst.eu - b.u, bst.ev - b.v), k: bst.D / (Math.hypot(bst.eu - b.u, bst.ev - b.v) || 1) }; G.caddieShort = G.caddieLong = false; G.caddieTree = bst.th; G.caddieFl = { pl: bst.pl, fl: bst.fl, tree: G.caddieTree, wk: wvKey(wv) }; }; 
  const refit = function* (r, S) { 
    if (r.s === 0 || (r.red && !h2()) || !r.E || r.E.tree || r.E.wet || r.E.lu == null || Math.hypot(r.E.u - S.u, r.E.v - S.v) < 3) return r;  const q = snap();
    yield* fitL({ u: r.E.lu + S.u - r.E.u, v: r.E.lv + S.v - r.E.v }); const r2 = yield* taCheckG(wv, p3, h2()); if (r2.s < r.s) return r2; put(q); return r; };
  const take = (r, i, S) => { const d = r.E && !r.E.tree && r.E.u != null ? Math.hypot(r.E.u - b.u, r.E.v - b.v) : 0; const c = { s: r.s, d, st: snap(), i, S, red: !!r.red, hit: !!r.hit }; if (!best || c.s < best.s || (c.s === best.s && c.d > best.d + 2)) best = c; return r.s === 0; };
  try {
    if (p3) { if (r0.E && !r0.E.tree && !r0.E.wet && !(DOWN_RUN && G.drun && G.drun.ball === b)) {  let r = yield* refit(r0, { u: PIN.u, v: PIN.v }); if (r !== r0) take(r, G.club, null); if (r.s && GREEN && GREEN.c) { put(s0); r = yield* refit(r0, { u: GREEN.c[0], v: GREEN.c[1] }); if (r !== r0) take(r, G.club, null); } } } 
    else {
      const c0 = G.mode === 'full' ? G.club : G.autoPunch.club, E0 = r0.E, rho0 = E0 && !E0.tree && E0.lu != null ? clamp(Math.hypot(E0.u - E0.lu, E0.v - E0.lv), 4, 40) : TA_ROLL[Math.min(c0, 5)];
      const clubs = []; for (let i = c0; i <= Math.min(c0 + 3, 5); i++) if (modeAllowed('full', i)) clubs.push(i); const rrOf = i => rho0 * TA_ROLL[Math.min(i, 5)] / TA_ROLL[Math.min(c0, 5)]; let n = 0; const cap = (tp ? 8 : 7) + (TEE_DRIVER_MORE ? 2 : 0);
      const run = function* (P) { for (const [i, S] of P) { if (n++ >= cap) return true; const R = Math.hypot(S.u - b.u, S.v - b.v), rr = rrOf(i); 
          G.club = i; G.mode = 'full'; applyModeTempo(); G.Feff = meterTop(i, 'full'); const L = Math.max(R - rr, 1); yield* fitL({ u: b.u + (S.u - b.u) * L / R, v: b.v + (S.v - b.v) * L / R });
          let r = yield* taCheckG(wv, false, h2()); r = yield* refit(r, S); C.push([i, Math.round(R), r.s]); if (take(r, i, S)) return true; } return false; };
      const P = []; if (tp) for (const i of clubs) for (const S of [tp, tp.alt]) if (S && !(i === c0 && G.mode === 'full' && S === tp)) P.push([i, S]); 
      if (!(yield* run(P))) { const spots = yield* taSpotsG(), P2 = []; for (const i of clubs) { const rr = rrOf(i), [lo, hi] = modeRange(i, 'full'); let m = 0, last = null; 
        for (const S of spots) { if (m >= (TEE_DRIVER_MORE && i === 0 ? 4 : 2)) break; const R = Math.hypot(S.u - b.u, S.v - b.v); if (R < lo * .92 + rr || R > hi * 1.1 + rr) continue; if (last && Math.abs(last.R - R) < 10 && Math.hypot(last.u - S.u, last.v - S.v) < 8) continue; last = { R, u: S.u, v: S.v }; m++; P2.push([i, S]); } }
        yield* run(P2); } }
  } catch (e) { teeFinishG.err = String(e); }
  teeFinishG.tr = C; 
  if (best && (best.s === 0 || (best.s < r0.s - .4 && !best.hit && best.s < 3.5))) {  put(best.st); G.autoPunch = null; G.h2w = best.red && h2() ? { ball: G.ball, u: G.dir.u, v: G.dir.v, D: G.D, club: G.club, mode: G.mode } : null;  const k = p3 ? 'p3' : best.i !== s0.club || s0.mode !== 'full' ? 'club' : 'aim'; G.ta = { k, ball: b, club: G.club, s: best.s, s0: r0.s, yd: Math.round(best.d / 5) * 5, say: !p3 && !tp && best.i > 0 && (s0.mode !== 'full' || s0.club === 0) && best.i !== s0.club };
    if (tp && G.teePlan) { G.teePlan.club = G.club; G.teePlan.yd = best.S && best.S.yd && best.i === s0.club ? best.S.yd : Math.round(best.d / 5) * 5; G.teePlan.bunker = !!(best.S && best.S.bunker && best.i === s0.club); }
    return true; }
  put(s0); G.ta = { k: 'keep', ball: b, club: G.club, s: r0.s, s0: r0.s }; return false; }
__SP.$3a81566c = () => { if (TEE_FINISH) { VOICE.neil.preLayupG = ['Driver brings trouble in. {club} to {Y}.', 'Leave the driver. {club} to {Y}.', 'Short grass wins. {club} to {Y}.']; window.__TA = { get tr() { return teeFinishG.tr; }, get err() { return teeFinishG.err; }, spots: () => drainG(taSpotsG()), cls: (E, p3) => taCls(E, p3) }; }
}; 
__SP.$03cfc5b5 = () => { if (HUNT_TEE_PLAN) window.__TP = { windEnd: () => windEnd(caddieWv()), plan: () => teePlan(), club: tp => teePlanClub(tp), TEE_PLAN, TP_ROLL, bunkers: () => BUNKERS, own: (u, v) => !!(AUGD && AUGD.own && AUGD.own.some(q => inPB(u, v, q))) };
}; 
function pickClub() { return drainG(pickClubG()); }
const CADDIE_POW = true; 
const cPow = () => CADDIE_POW ? att('pow') : 1;
function* pickClubG() {
  const pd = pinDist(), f = LIES[G.lie].f || 1;
  if (TEE_FINISH && G.lie === 'tee' && G.ta && G.ta.ball === G.ball) return G.ta.club; 
  if (DOWN_RUN && G.drun && G.drun.ball === G.ball) return G.drun.club; 
  if (G.lie === 'tee' && pd > 215) { const tp = HUNT_TEE_PLAN && teePlan(); return tp ? teePlanClub(tp) : 0; } 
  const lo = FESCUE && G.lie === 'fescue' ? FESCUE_LONGEST : DRIVER_TEE_ONLY && G.lie !== 'tee' ? 1 : 0; 
  if (CLUB_WIND) { let c0 = G.lie === 'tee' ? 0 : Math.max(1, lo); for (let i = CLUBS.length - 1; i >= lo; i--) if (CLUBS[i].full * f * cPow() >= pd * .98) { c0 = i; break; } return yield* clubWindG(c0, lo, pd); } 
  for (let i = CLUBS.length - 1; i >= lo; i--) if (CLUBS[i].full * f * cPow() >= pd * .98) return i; 
  return G.lie === 'tee' ? 0 : Math.max(1, lo);
}


__SP.PL = () => ({ sp: new Map(), memo: null });
function plWind() { try { const W = CADDIE_WIND ? (CADDIE_WIND_SHOWN ? (WSNAP || G.wind) : WIND.base) : null; if (W && W.mph > .5) return { x: Math.cos(W.ang) * W.mph * .447, z: -Math.sin(W.ang) * W.mph * .447 }; } catch (e) {} return null; } 
function plCarry(i, m, T, wv, real = false) { return drainG(plCarryG(i, m, T, wv, real)); }
function* plCarryG(i, m, T, wv, real = false) { 
  const b = G.ball, m0 = G.mode, c0 = G.club; let cl, C, s8, s1, tilt; G.mode = m; G.club = i; 
  try { cl = CLUBS[i]; C = modeRange(i, m)[1]; s8 = shotSpec(cl, m, 0, .8, C, C); s1 = shotSpec(cl, m, 0, 1, C, C); tilt = totalCurve() * TILT_PER_CURVE; } finally { G.mode = m0; G.club = c0; }
  { const P0 = { x: 0, y: 0, z: 0 };
    const k = [i, m, C, s8.launch.toFixed(3), s8.spin.toFixed(0), Math.round(tilt / 5)].join('|'); let S = PL.sp.get(k);
    if (!S) { let sp = 18 + C * .2, f0 = null, L = null; for (let j = 0; j < 6; j++) { if (F3.slice && j) yield; f0 = PHYS.fly({ p: P0, yaw: 0, launch: s8.launch, spin: s8.spin, tilt: Math.round(tilt / 5) * 5, speed: sp }, () => 0, 1 / 120); L = f0.pts[f0.pts.length - 1]; const c = Math.hypot(L.x, L.z); if (Math.abs(c - C) < .3 || c < 1) break; sp *= Math.pow(C / c, .8); } 
      S = { sp, ws: windScale(f0, P0, m), yc: Math.atan2(L.x, -L.z) }; if (PL.sp.size > 300) PL.sp.clear(); PL.sp.set(k, S); } 
    if (F3.slice) yield; const tee = G.lie === 'tee', p = { x: b.u, y: groundHW(b.u, -b.v), z: -b.v }, aT = Math.atan2(T.u - b.u, T.v - b.v), d = { u: Math.sin(aT), v: Math.cos(aT) }, sl = tee ? { up: 0, side: 0 } : lieSlope(b.u, b.v, d), hT = groundHW(T.u, -T.v), yaw = aT - S.yc;
    const fl = PHYS.fly({ p, yaw, launch: Math.max(3, s8.launch + sl.up * .85), spin: s1.spin * (1 + sl.up * .02), tilt: tilt - sl.side * 2.2, speed: S.sp * (1 - sl.up * .006), ...(wv ? { wind: { x: wv.x * S.ws, z: wv.z * S.ws } } : {}) }, real ? groundHW : () => hT, 1 / 120), L = fl.pts[fl.pts.length - 1], dx = L.x - p.x, dz = L.z - p.z; 
    return { c: dx * d.u - dz * d.v, lat: dx * d.v + dz * d.u, C }; } }
function clubWind(c0, lo, pd) { return drainG(clubWindG(c0, lo, pd)); }
function* clubWindG(c0, lo, pd) { 
  const b = G.ball, key = [b.u, b.v, PIN.u, PIN.v, G.lie, G.who, HOLE].join('|'); if (!WSNAP && PL.memo && PL.memo.k === key && PL.memo.h === HOLE) return PL.memo.c;
  const wv = plWind(), need = pd * .98 * (CADDIE_POW ? 1 : att('pow')), last = CLUBS.length - 1,  P = new Map(), at = function* (i) { if (!P.has(i)) P.set(i, (yield* plCarryG(i, 'full', PIN, wv)).c); return P.get(i); };
  let c = c0; try {
    const r = (yield* at(c0)) / modeRange(c0, 'full')[1]; 
    let j = lo; for (let i = last; i >= lo; i--) if (modeRange(i, 'full')[1] * r >= need) { j = i; break; } 
    for (let n = 0; n < 4; n++) { if ((yield* at(j)) < need) { if (j > lo) { j--; continue; } break; } 
      if (j < last && !P.has(j + 1) && modeRange(j + 1, 'full')[1] * (yield* at(j)) / modeRange(j, 'full')[1] >= need * .97) { if ((yield* at(j + 1)) >= need) { j++; continue; } } break; } 
    c = j; } catch (e) { c = c0; }
  PL.memo = { k: key, h: HOLE, c, P }; return c; }



function cwPin() { const M = PL.memo, b = G.ball; if (!M || !M.P || !b || G.mode !== 'full' || G.lie === 'green' || (G.lie === 'tee' && HOLE.par !== 3) || M.h !== HOLE || M.k !== [b.u, b.v, PIN.u, PIN.v, G.lie, G.who, HOLE].join('|')) return false; 
  const pd = pinDist(); if (pd >= dmin() && pd <= dmax()) return false; if (!M.P.has(G.club)) { try { M.P.set(G.club, plCarry(G.club, 'full', PIN, plWind()).c); } catch (e) { return false; } } 
  return M.P.get(G.club) >= pd * .98 * (CADDIE_POW ? 1 : att('pow')); }
function* cwAimG() { const b = G.ball, du = PIN.u - b.u, dv = PIN.v - b.v, L = Math.hypot(du, dv) || 1; G.dir = { u: du / L, v: dv / L }; G.D = L; 
  const fd0 = { ...G.dir }, fD0 = G.D;  yield* caddieFitG(true); const F = dmax(), lo = dmin(); if (G.D > F + .01) { G.caddieShort = true; G.upReach = false; }  else if (G.D < lo - .01) G.caddieLong = true; 
  G.D = clamp(G.D, lo, F); if (G.fitT && G.fitT.ball === G.ball) G.fitT.D = G.D; if (CADDIE_TREE_SAFE) yield* treeSafeG(fd0, fD0, true); } 


function augFairwayAimF(b, tu, tv, F) { return drainG(augFairwayAimFG(b, tu, tv, F)); }
function* augFairwayAimFG(b, tu, tv, F) { 
  const a0 = Math.atan2(tu - b.u, tv - b.v), ok = (u, v) => AUGD.own.some(q => inPB(u, v, q)) && lieAt(u, v) !== 'sand', C = AUGD.CL, st = .5 * Math.PI / 180;
  const dCL = (u, v) => { let m = 1e9; for (let i = 1; i < C.length; i++) { const A = C[i - 1], B = C[i], bx = B[0] - A[0], by = B[1] - A[1], t = clamp(((u - A[0]) * bx + (v - A[1]) * by) / (bx * bx + by * by || 1), 0, 1); m = Math.min(m, Math.hypot(u - A[0] - bx * t, v - A[1] - by * t)); } return m; };
  for (let R = F; R >= F * .6; R -= F * .05) { if (F3.slice && R < F) yield; let best = null, run = null; 
    for (let k = -120; k <= 121; k++) { const a = a0 + k * st, on = k <= 120 && ok(b.u + Math.sin(a) * R, b.v + Math.cos(a) * R);
      if (on) { if (!run) run = { lo: a, hi: a }; else run.hi = a; }
      else if (run) { const m = (run.lo + run.hi) / 2, w = (run.hi - run.lo) * R, u = b.u + Math.sin(m) * R, v = b.v + Math.cos(m) * R, d = dCL(u, v); if (w >= 10 && (!best || d < best.d)) best = { u, v, d }; run = null; } }
    if (best) return best; }
  return null; }
function augFairwayAim(b, tu, tv, F) { return drainG(augFairwayAimG(b, tu, tv, F)); }
function* augFairwayAimG(b, tu, tv, F) {
  if (AIM_SAND && AUG_FRONT && HOLE.n < 10) { const f = yield* augFairwayAimFG(b, tu, tv, F); if (f) return f; } 
  const a0 = Math.atan2(tu - b.u, tv - b.v), on = (u, v) => AUGD.own.some(q => inPB(u, v, q)); 
  for (let R = F; R >= F * .6; R -= F * .05) { if (F3.slice) yield; let best = null; 
    for (let s = -1; s <= 1; s += 2) for (let k = 0; k <= 120; k++) { const a = a0 + s * k * .5 * Math.PI / 180; if (!on(b.u + Math.sin(a) * R, b.v + Math.cos(a) * R)) continue;
      let lo = a, hi = a; while (hi - a < .9 && on(b.u + Math.sin(hi + .004) * R, b.v + Math.cos(hi + .004) * R)) hi += .004; while (a - lo < .9 && on(b.u + Math.sin(lo - .004) * R, b.v + Math.cos(lo - .004) * R)) lo -= .004;
      const m = (lo + hi) / 2, w = (hi - lo) * R; if (w >= 8 && (!best || k < best.k)) best = { k, u: b.u + Math.sin(m) * R, v: b.v + Math.cos(m) * R }; break; }
    if (best) return best; }
  return null; }
const CADDIE_CU_MEMO = true; 
const _cuW = []; 
function cuWalk(v0) { for (let i = _cuW.length - 1; i >= 0; i--) { const w = _cuW[i]; if (w.v0 === v0 && w.A === AUGD && w.L === FWL && w.R === FWR && w.a === FW_V0 && w.b === FW_V1 && w.Gr === GREEN) return w.us; } const w = { v0, A: AUGD, L: FWL, R: FWR, a: FW_V0, b: FW_V1, Gr: GREEN, us: [] }; _cuW.push(w); if (_cuW.length > 6) _cuW.shift(); return w.us; }
function* autoAimG() {
  const b = G.ball, F = dmax(), pd = pinDist(); let tu, tv; const tp = HUNT_TEE_PLAN && G.club > 0 && G.mode !== 'putt' ? teePlan() : null; if (HUNT_TEE_PLAN) G.teePlan = null; if (HUNT2_WIND_RIGHT) G.h2w = null;
  if (tp) { const T = yield* teePlanLandG(tp, F); tu = T.u; tv = T.v; G.teePlan = { n: HOLE.n, club: G.club, yd: tp.yd, bunker: !!tp.bunker }; } 
  else if (pd <= F * 1.0 || (PF2X.reach && (isChip() || (CHIP_FIT && G.mode === 'sand')) && G.lie !== 'tee' && pd <= F * 1.6)) {  tu = PIN.u; tv = PIN.v; if (pd > F) G.pfT = true; 
    if (AUGD && G.lie === 'tee' && HOLE.par >= 4 && pd > F * .8) { const hit = (u, v) => { const lz = lieAt(u, v); return lz === 'ob' || lz === 'water' || TREES.some(t => Math.abs(t.u - u) < t.r && Math.abs(t.v - v) < t.r && Math.hypot(t.u - u, t.v - v) < t.r * .85); }, clear = (a, R) => { const su = Math.sin(a), sv = Math.cos(a); for (let s = 25; s < R - 4; s += 2) if (hit(b.u + su * s, b.v + sv * s)) return false; return true; }, a0 = Math.atan2(PIN.u - b.u, PIN.v - b.v); 
      if (!clear(a0, pd - 12)) { const on = (u, v) => AUGD.own.some(q => inPB(u, v, q)); let pick = null;
        for (let R = F * .88; R >= F * .68 && !pick; R -= F * .04) { if (F3.slice) yield;  let run = null, best = null; for (let k = -80; k <= 81; k++) { const a = a0 + k * .5 * Math.PI / 180, ok = k <= 80 && on(b.u + Math.sin(a) * R, b.v + Math.cos(a) * R) && on(b.u + Math.sin(a) * (R + 12), b.v + Math.cos(a) * (R + 12)) && clear(a, R);  if (ok) { if (!run) run = { lo: a, hi: a }; else run.hi = a; } else if (run) { const w = run.hi - run.lo, m = (run.lo + run.hi) / 2; if (w * R >= 6 && (!best || w > best.w + .02 || (Math.abs(w - best.w) <= .02 && Math.abs(m - a0) < Math.abs(best.m - a0)))) best = { w, m }; run = null; } }
          if (best) pick = { u: b.u + Math.sin(best.m) * R, v: b.v + Math.cos(best.m) * R }; }
        if (pick) { tu = pick.u; tv = pick.v; } } } }
  else { let best = null; const v0 = Math.max(b.v, 0), M = CADDIE_CU_MEMO ? cuWalk(v0) : null; let k = 0; for (let v = v0; v <= PIN.v + 10; v += .25, k++) { const u = M ? (k < M.length ? M[k] : (M[k] = centerU(v))) : centerU(v);  if (Math.hypot(u - b.u, v - b.v) >= F) { best = { u, v }; break; } } if (!best) best = PIN; tu = best.u; tv = best.v;
    if (AUGD) { const fw = F3.slice ? yield* augFairwayAimG(b, tu, tv, F) : augFairwayAim(b, tu, tv, F); if (fw) { tu = fw.u; tv = fw.v; } } } 
  const du = tu - b.u, dv = tv - b.v, L = Math.hypot(du, dv) || 1; G.dir = { u: du / L, v: dv / L }; G.D = pd <= F || tp ? clamp(L, dmin(), F) : F; 
  const fd0 = { ...G.dir }, fD0 = G.D; 
  if (CADDIE_ELEV || AIM_ROLLFIT) yield* caddieFitG(tu === PIN.u && tv === PIN.v);
  const tpOk = tp && CADDIE_CARRY ? yield* teePlanCheckG(tp) : true; 
  const h2w = tp && CADDIE_CARRY && h2wCase(tp) ? yield* h2wAimG(tp, tpOk) : false; 
  if (tp && tp.alt && CADDIE_CARRY && !h2w) yield* teePlanAltG(tp, F, !tpOk); 
  if (CADDIE_TREE_SAFE && (CADDIE_ELEV || AIM_ROLLFIT) && !h2w) yield* treeSafeG(fd0, fD0, tu === PIN.u && tv === PIN.v);
  if (tp && CADDIE_CARRY && !h2w && h2wCase(tp)) yield* h2wRescueG(tp, F); 
  if (CADDIE_FAT && !tp && tu === PIN.u && tv === PIN.v) yield* fatSideG(pd); 
}
function* potOutG() { 
  G.potT = null; if (CID !== 'countydown' || !G.ball || G.modeManual) return false; const b = G.ball, pl0 = planShot(); if (!potFace(G.dir, shotSpec(club(), G.mode, G.height, .8, G.D, G.Feff).launch + pl0.lie.up * .85)) return false;
  const PEN = { fairway: 0, green: -8, fringe: -4, rough: 10, pine: 18, deep: 20, fescue: 30, sand: 32, trees: 40, water: 90, ob: 90 }, BADS = { fescue: 1, sand: 1, deep: 1, water: 2, ob: 2 }, val = E => { const du = E.u - b.u, dv = E.v - b.v, l = Math.hypot(du, dv) || 1; let s = Math.hypot(E.u - PIN.u, E.v - PIN.v) + (PEN[E.lie] ?? 15) + (E.tree ? 40 : 0); if (l > 45) for (const k of [-10, 10]) s += 9 * (BADS[lieAt(E.u + dv / l * k, E.v - du / l * k)] || 0); return s; },  s0 = ofSnap(), a0 = Math.atan2(PIN.u - b.u, PIN.v - b.v), pd = pinDist();
  const e0 = yield* caddieEndG(); yield; const v0 = val(e0); let best = null; const opts = [[G.mode, G.club]]; for (const c of pd <= 45 ? [10, 11, 12] : [8, 9, 10, 11, 12]) for (const m of pd <= 45 ? ['sand', 'pitch'] : ['full']) if (modeAllowed(m, c) && !(m === G.mode && c === G.club)) opts.push([m, c]);
  for (const o of [0, 20, -20, 40, -40, 60, -60, 90, -90, 130, -130, 180]) for (const [m, c] of opts) { const a = a0 + o * Math.PI / 180; G.mode = m; G.club = c; applyModeTempo(); G.Feff = meterTop(c, m); G.dir = { u: Math.sin(a), v: Math.cos(a) }; G.D = clamp(Math.abs(o) > 50 ? dmax() : Math.min(pd, dmax()), dmin(), dmax());
    if (potFace(G.dir, shotSpec(club(), G.mode, G.height, .8, G.D, G.Feff).launch + lieSlope(b.u, b.v, G.dir).up * .85)) continue; yield* psG(); yield* ptG(); const e = yield* caddieEndG(); yield; const v = val(e); if (!best || v < best.v) best = { v, m, c, D: G.D, dir: G.dir, Feff: G.Feff, o }; }
  if (best && best.v < v0 - CD_POTS.gain) { G.mode = best.m; G.club = best.c; applyModeTempo(); G.Feff = best.Feff; G.dir = best.dir; G.D = best.D; yield* psG(); yield* ptG(); G.potT = { o: best.o, was: +v0.toFixed(1), now: +best.v.toFixed(1) }; return true; }
  ofPut(s0); yield* psG(); yield* ptG(); G.potT = { kept: true }; return false; }
const CADDIE_FAT = { d0: 120, d1: 200, k: .4, max: 4 }; 
function* fatSideG(pd) { const b = G.ball, C = GREEN && GREEN.c; if (!b || !C || !['full', 'power', 'punch'].includes(G.mode) || G.lie === 'green') return;
  const cu = C[0] - PIN.u, cv = C[1] - PIN.v, dc = Math.hypot(cu, cv), f = clamp((pd - CADDIE_FAT.d0) / (CADDIE_FAT.d1 - CADDIE_FAT.d0), 0, 1), s = Math.min(CADDIE_FAT.max, dc * CADDIE_FAT.k) * f; if (s < .5 || dc < 1) return;
  const d1 = { ...G.dir }, D1 = G.D, T = { u: b.u + d1.u * D1 + cu / dc * s, v: b.v + d1.v * D1 + cv / dc * s }, du = T.u - b.u, dv = T.v - b.v, L = Math.hypot(du, dv) || 1;
  G.dir = { u: du / L, v: dv / L }; G.D = clamp(L, dmin(), dmax()); try { yield* psG(); yield* ptG(); if (planShot().tree || underCrown(T.u, T.v)) { G.dir = d1; G.D = D1; yield* psG(); yield* ptG(); return; } } catch (e) { G.dir = d1; G.D = D1; return; }
  if (G.fitT && G.fitT.ball === G.ball) { G.fitT.dir = G.dir; G.fitT.D = G.D; } G.fatS = s; }
function autoAim() { return runG(autoAimG()); }


function* caddieWetG() {
  const W = l => l === 'water' || l === 'ob', T = targetUV(); if (W(lieAt(T.u, T.v))) return true;
  const e0 = F3.slice ? yield* caddieEndG() : caddieEnd(); yield; if (W(e0.lie) || W(e0.landLie) || (e0.tree && W(e0.flyLie))) return true;
  const L = LIES[G.lie] || {}, rr = L.r && G.mode !== 'sand' ? L.r / L.f : 0, V = [[1, .96], [1, 1.04]]; if (rr) V.push([1 - rr / 2, 1], [1 - rr, 1], [1 - rr / 2, .96], [1 - rr / 2, 1.04]);
  if (F3.memo && !treesNearWet()) return false; 
  for (const [cf, lm] of V) { const e = F3.slice ? yield* caddieEndG(cf, lm, CADDIE_FAST) : caddieEnd(cf, lm, CADDIE_FAST); yield; if (e.tree && W(e.lie)) return true; } return false; } 
function caddieWet() { return runG(caddieWetG()); }
__SP._wetT = () => (new WeakMap());
function treesNearWet() { 
  const T = TREES, A = AUGD; let c = _wetT.get(T); if (c && c.A === A) return c.v; let v = true;
  if (A && !A.bluff && !A.haz && Array.isArray(A.water) && Array.isArray(A.ob)) { const Q = A.water.concat(A.ob); v = T.some(t => { const r = (t.rh || t.r * 1.6) + .3 + 2.5 + .05; return Q.some(q => q.b[0] <= t.u + r && q.b[1] >= t.u - r && q.b[2] <= t.v + r && q.b[3] >= t.v - r); }); }
  _wetT.set(T, { A, v }); return v; } 

function* aimSafeG() {
  if (G.lie === 'tee' || G.lie === 'green' || G.mode === 'putt') return false;
  const wet = E => E.lie === 'water' || E.lie === 'ob'; try { if (!(yield* caddieWetG())) return false; } catch (e) { return false; }
  const b = G.ball, m0 = G.mode, c0 = G.club, d0 = { ...G.dir }, D0 = G.D, F0 = G.Feff, aP = Math.atan2(PIN.u - b.u, PIN.v - b.v), PEN = { fairway: 0, green: 0, fringe: 0, rough: 12, pine: 18, deep: 20, fescue: 24, sand: 25, trees: 25 }; 
  const put = (m, c, a, D) => { G.mode = m; G.club = c; applyModeTempo(); G.Feff = meterTop(c, m); G.dir = { u: Math.sin(a), v: Math.cos(a) }; G.D = clamp(D, dmin(), dmax()); };
  const opts = [[m0, c0]]; if (m0 !== 'punch' && m0 !== 'sand' && m0 !== 'chip') opts.push(['punch', modeAllowed('punch', c0) ? c0 : 7]);
  if (AIM_GO && (m0 === 'full' || m0 === 'power') && G.lie !== 'fescue') { try { const pdist = Math.hypot(PIN.u - b.u, PIN.v - b.v); for (const c of [c0 - 1, c0 - 2]) { if (c < 1 || !modeAllowed(m0, c)) continue; put(m0, c, aP, pdist); yield* psG(); const e = F3.slice ? yield* caddieEndG() : caddieEnd(); yield; if (wet(e) || Math.hypot(e.u - PIN.u, e.v - PIN.v) > 25) continue; if (!(yield* caddieWetG())) { return true; } } } catch (e) {} put(m0, c0, Math.atan2(d0.u, d0.v), D0); } 
  let best = null; const C = [];
  try { for (let o = -120; o <= 120; o += 15) for (const [m, c] of opts) for (const k of [1, .6]) { const a = aP + o * Math.PI / 180; put(m, c, a, (m === m0 ? D0 : dmax()) * k); if (k < 1 && G.D <= dmin() + .01) continue;
      yield* psG(); const e = F3.slice ? yield* caddieEndG() : caddieEnd(); yield; if (wet(e)) continue; C.push({ m, c, a, D: G.D, s: Math.hypot(e.u - PIN.u, e.v - PIN.v) + (PEN[e.lie] ?? 15) + (e.tree ? 20 : 0) }); }
    C.sort((x, y) => x.s - y.s); for (const q of C) { put(q.m, q.c, q.a, q.D); if (!(yield* caddieWetG())) { best = q; break; } } } catch (e) { best = null; } 
  if (best) { put(best.m, best.c, best.a, best.D); return true; }
  G.mode = m0; G.club = c0; applyModeTempo(); G.Feff = F0; G.dir = d0; G.D = D0; return false; }
function aimSafe() { return runG(aimSafeG()); }
function shortWarn() { 
  if (!['rough', 'deep', 'pine', 'fescue'].includes(G.lie) || G.mode === 'putt' || G.mode === 'sand') return false;
  try { if (planShot().tree) return false; const L = LIES[G.lie], rr = L.r / L.f; return !!caddieEnd(1 - rr, 1, true).tree; } catch (e) { return false; } }

function* autoPunchG(say = false) {
  if (!G.ball || G.modeManual || G.mode === 'punch' || G.mode === 'putt' || G.mode === 'sand' || G.lie === 'green') return false;
  yield* ptG(); try { if (!planShot().tree) return false; } catch (e) { return false; }
  if (HUNT2_WIND_RIGHT && h2wHeld()) return false; 
  const m0 = G.mode, c0 = G.club, F0 = G.Feff, D = G.D;
  if (PUNCH_CLUB && !say && (yield* punchClubG(m0, c0))) return true; 
  for (let i = CLUBS.length - 1; i >= 0; i--) { if (!modeAllowed('punch', i)) continue; const [lo, hi] = modeRange(i, 'punch'); if (D < lo - .01 || D > hi + .01) continue;
    G.mode = 'punch'; G.club = i; applyModeTempo(); G.Feff = meterTop(i, 'punch'); yield* psG(); yield* ptG(); let clear = false; try { clear = !planShot().tree; } catch (e) {} yield;
    if (clear) { G.autoPunch = { mode: m0, club: c0 }; tracerDirty = true; if (say) AV.say(line('autoPunch'), { mood: 'neutral', force: true }); return true; } }
  G.mode = m0; G.club = c0; applyModeTempo(); G.Feff = F0; G.D = D; return false; }
function autoPunch(say = false) { return runG(autoPunchG(say)); }
function* punchClubG(m0, c0) { 
  const T = G.fitT, b = G.ball, tr = punchClubG.tr = []; if (!T || T.ball !== b || T.dir !== G.dir || T.D !== G.D || T.club !== G.club || T.mode !== G.mode) { tr.push('stale'); return false; }  
  const F0 = G.Feff, d0 = G.dir, D0 = G.D, wv = plWind(), aT = Math.atan2(T.u - b.u, T.v - b.v), dT = Math.hypot(T.u - b.u, T.v - b.v), far = [];
  const put = (i, a, D) => { G.mode = 'punch'; G.club = i; applyModeTempo(); G.Feff = meterTop(i, 'punch'); G.dir = { u: Math.sin(a), v: Math.cos(a) }; G.D = clamp(D, dmin(), dmax()); };
  const red = () => { try { return !!planShot().tree; } catch (e) { return true; } }, land = () => { const pl = planShot(), fl = wv ? perfectFlight(pl, wv) : pl.pf || perfectFlight(pl), A = fl.pts[fl.pts.length - 1]; return { u: A.x, v: -A.z }; };
  const tryG = function* (i, e, D) { 
    put(i, aT - Math.atan2(e.lat, e.c), D); yield* psG(); yield* ptG(); if (red()) { tr.push([i, Math.round(D), 'red']); yield; return false; } yield; tr.push([i, Math.round(D), 'clear']);
    let best = { dir: G.dir, D: G.D, s: 1e9 };
    for (let k = 0; k < 3; k++) { if (!wv) yield* ptG(); const E = land(); yield; const s = Math.hypot(E.u - T.u, E.v - T.v); if (s < best.s) best = { dir: G.dir, D: G.D, s }; tr.push(['fit', k, Math.round(G.D * 10) / 10, Math.round(s * 10) / 10]); if (s < .6 || k === 2) break;
      const ed = Math.hypot(E.u - b.u, E.v - b.v); if (ed < .5) break; const a = clamp(Math.atan2(G.dir.u, G.dir.v) + aT - Math.atan2(E.u - b.u, E.v - b.v), aT - .25, aT + .25), D2 = G.D * dT / ed, Dp = G.D;
      G.dir = { u: Math.sin(a), v: Math.cos(a) }; G.D = clamp(D2, dmin(), dmax()); yield* psG(); if (red() || (G.D === Dp && Math.abs(D2 - Dp) > .5)) { G.dir = best.dir; G.D = best.D; break; } } 
    G.dir = best.dir; G.D = best.D; G.autoPunch = { mode: m0, club: c0 }; tracerDirty = true; return true; };
  try { for (let i = CLUBS.length - 1; i >= 0; i--) { if (!modeAllowed('punch', i)) continue; const [lo, hi] = modeRange(i, 'punch'); if (dT < lo * .6 || dT > hi * 1.6) continue; 
      const e = F3.slice ? yield* plCarryG(i, 'punch', T, wv, true) : plCarry(i, 'punch', T, wv, true); yield; const r = e.c / e.C; if (!(r > .3)) continue; const D = dT / r; if (D > hi + .5) { far.push({ i, e, c: hi * r }); continue; } if (D < lo - .5) continue; 
      if (yield* tryG(i, e, D)) return true; }
    far.sort((x, y) => y.c - x.c); for (const q of far.slice(0, 3)) if (yield* tryG(q.i, q.e, 1e9)) return true; 
  } catch (e) { punchClubG.err = String(e); }
  G.mode = m0; G.club = c0; applyModeTempo(); G.Feff = F0; G.dir = d0; G.D = D0; return false; }

function autoPunchDrag() {
  if (!AUTO_PUNCH || G.modeManual || !G.ball || G.view === 'flight') return;
  const A = G.autoPunch;
  if (A && G.mode === 'punch') { const m0 = G.mode, c0 = G.club, F0 = G.Feff, D = G.D; G.mode = A.mode; G.club = A.club; applyModeTempo(); G.Feff = meterTop(A.club, A.mode);
    let back = D >= dmin() - .01 && D <= dmax() + .01; if (back) try { back = !planShot().tree; } catch (e) { back = false; }
    if (back) { G.autoPunch = null; updateHUD(); tracerDirty = true; return; }
    G.mode = m0; G.club = c0; applyModeTempo(); G.Feff = F0; G.D = D; return; }
  if (autoPunch(true)) { updateHUD(); tracerDirty = true; } }

let _ceMemo = { pl: null, M: null }; 
const drainG = g => { let r; while (!(r = g.next()).done); return r.value; }; 
function caddieEnd(cf = 1, lm = 1, treeOnly = false) { return drainG(caddieEndG(cf, lm, treeOnly)); } 
function* caddieEndG(cf = 1, lm = 1, treeOnly = false) { 
  if (!CADDIE_FAST) return yield* caddieEnd0G(planShot(), cf, lm, false);
  const pl = planShot(), tb = tableCache.tbl, tg = G.treeGrace; if (CADDIE_FAST2) _ceMemo = pl.ce || (pl.ce = { pl, M: new Map(), T: TREES, A: AUGD, Gr: GREEN, H: HOLE, pu: PIN.u, pv: PIN.v });  { const c = _ceMemo; if (c.pl !== pl || c.T !== TREES || c.A !== AUGD || c.Gr !== GREEN || c.H !== HOLE || c.pu !== PIN.u || c.pv !== PIN.v) _ceMemo = { pl, M: new Map(), T: TREES, A: AUGD, Gr: GREEN, H: HOLE, pu: PIN.u, pv: PIN.v }; } const M = _ceMemo.M; 
  const k = [cf, lm, G.D, G.mode, G.club, G.height, G.Feff, G.lie, G.curve, G.spinX, G.lefty, G.ball.u, G.ball.v].join('|'), m = M.get(k); 
  if (m && m.tb === tb && m.tg === tg && (m.full || (treeOnly && m.part))) return m.full || m.part;
  const e = yield* caddieEnd0G(pl, cf, lm, treeOnly), r = m && m.tb === tb && m.tg === tg ? m : { tb, tg, full: null, part: null }; if (e.part) r.part = e; else r.full = e; M.set(k, r); return e; }
function caddieEnd0(pl, cf, lm, treeOnly) { return drainG(caddieEnd0G(pl, cf, lm, treeOnly)); }
function* caddieEnd0G(pl, cf, lm, treeOnly) { 
  const cl = club(); let carry = G.D * cf; if (G.mode === 'chip') carry *= pl.cf || .45; if (G.mode === 'sand' && SAND_TOTAL) carry *= pl.cf || 1;
  if (CADDIE_FAST5 && CADDIE_FAST2 && cf === 1 && lm === 1 && pl === planCache) yield* ptG();
  const reuse = CADDIE_FAST2 && cf === 1 && lm === 1 && pl.pf && pl.pfHit !== undefined; 
  const gP = pl.gP || groundHW, o = { p: pl.p, yaw: pl.yaw + pl.yawc, launch: pl.launch, spin: pl.spin, tilt: pl.tilt }; let sp = reuse ? 0 : PHYS.speedFromTable(tableCache.tbl, carry);
  const sx = F3.memo && !reuse ? (pl.sx || (pl.sx = new Map())) : null, sh = sx && sx.get(carry), tb0 = tableCache.tbl; 
  if (sh && sh.tb === tb0) sp = sh.sp; else if (sx && pl.pfSp !== undefined && pl.pfC === carry && pl.pfTb === tb0) sp = pl.pfSp;
  else if (!reuse) { const f0 = PHYS.fly({ ...o, speed: sp }, gP, 1 / 120), L0 = f0.pts[f0.pts.length - 1], c0 = Math.hypot(L0.x - pl.p.x, L0.z - pl.p.z); if (c0 > 1) sp *= Math.pow(carry / c0, .85); if (sx) sx.set(carry, { tb: tb0, sp }); } 
  if (CADDIE_FAST5 && !reuse && p5(600)) yield; const fl = reuse ? pl.pf : PHYS.fly({ p: pl.p, yaw: pl.yaw + pl.yawc, launch: pl.launchL * lm, spin: shotSpec(cl, G.mode, G.height, 1, G.D, G.Feff).spin * (pl.spinMul || 1), tilt: pl.tiltL, speed: sp * (pl.speedMul || 1) }, groundHW); if (reuse) {} else if (CADDIE_FAST && !treesNear(fl.pts)) liftPts([fl.pts[fl.pts.length - 1]]); else liftPts(fl.pts); 
  if (CADDIE_FAST5 && !reuse && p5(fl.pts.length * 4)) yield; const A = fl.pts[fl.pts.length - 1], land = { u: A.x, v: -A.z }, th = reuse ? pl.pfHit : (yield* fthG(fl.pts));
  if (treeOnly && !th) return { tree: false, part: true }; 
  if (th) { const ku = th.x - Math.sin(pl.yaw) * 2.5, kv = -(th.z + Math.cos(pl.yaw) * 2.5), kl = lieAt(ku, kv); return { u: ku, v: kv, lie: kl === 'water' || kl === 'ob' ? kl : 'trees', tree: true, land: { u: th.x, v: -th.z }, landLie: 'trees', flyLie: lieAt(land.u, land.v) }; } 
  const landLie = lieAt(land.u, land.v); if (landLie === 'water') return { ...land, lie: 'water', land, landLie };
  if (F3.slice) yield; const gd = yield* PHYS.groundG({ pts: fl.pts, v: fl.v, spin: fl.spin, sand: G.lie === 'sand' }, lieAt, groundHW, gradUV, 1 / 120, true, CADDIE_FAST), E = gd.pts[gd.pts.length - 1] || A;
  return { u: E.x, v: -E.z, lie: gd.events.some(e => e.type === 'water') ? 'water' : gd.lie, land, landLie, holed: !!gd.holed }; }


const PITCH_HOLD = null;  
function* pitchFit2G(E0, fitTo, T0) { G.pfT = true; 
  const b = G.ball, f0 = E0.fl, A0 = f0.pts[f0.pts.length - 1], sand = G.lie === 'sand', pd = Math.hypot(PIN.u - b.u, PIN.v - b.v) || 1, fu = (PIN.u - b.u) / pd, fv = (PIN.v - b.v) / pd;
  const al = (u, v) => (u - b.u) * fu + (v - b.v) * fv, sd = (u, v) => (u - b.u) * fv - (v - b.v) * fu, at2 = (s, l) => ({ u: b.u + fu * s + fv * l, v: b.v + fv * s - fu * l }); 
  const vh0 = Math.hypot(f0.v.x, f0.v.z), sA = Math.hypot(A0.x - b.u, -A0.z - b.v) || 1, LI = LIES[G.lie] || {}, q = PF2X.lie && LI.r && G.mode !== 'sand' ? .5 * (SAND_CUT && sand ? .25 : 1) * LI.r / LI.f : 0;
  const rollAt = function* (L) { const h0 = groundHW(L.u, -L.v); let gu = 0, gv = 0;
    for (const k of [.2, .5, .8]) { const g = gradUV(L.u + (PIN.u - L.u) * k, L.v + (PIN.v - L.v) * k); gu += g.u / 3; gv += g.v / 3; }
    const du = L.u - b.u, dv = L.v - b.v, l = Math.hypot(du, dv) || 1, ks = PF2X.vscale ? Math.sqrt(clamp(l / sA, .25, 4)) : 1, sp = vh0 * ks; 
    const gd = yield* PHYS.groundG({ pts: [{ t: 0, x: L.u, y: h0, z: -L.v }], v: { x: du / l * sp, y: f0.v.y * ks, z: -dv / l * sp }, spin: f0.spin, sand }, lieAt, (x, w) => h0 + gu * (x - L.u) + gv * (-w - L.v), () => ({ u: gu, v: gv }), 1 / 120, true, CADDIE_FAST), Z = gd.pts[gd.pts.length - 1];
    return !Z || gd.events.some(e => e.type === 'water') ? null : { u: Z.x, v: -Z.z }; };
  let lat = sd(A0.x, -A0.z), s = al(A0.x, -A0.z) * (1 - q), lo = null, hi = null, bS = null, bL = 0, bestE = 1e9;
  for (let k = 0; k < PF2.N; k++) { yield; const Z = yield* rollAt(at2(s, lat)); let r;
    if (!Z) r = { s, a: pd + 10 }; 
    else { r = { s, a: al(Z.u, Z.v) }; const e = Math.hypot(PIN.u - Z.u, PIN.v - Z.v); if (e < bestE) { bestE = e; bS = s; bL = lat; } lat -= sd(Z.u, Z.v) * .9; if (e < .5) break; }
    if (r.a < pd) { if (!lo || r.s > lo.s) lo = r; } else if (!hi || r.s < hi.s) hi = r;
    let n; if (lo && hi) { const w = hi.s - lo.s; if (w < .5) break; n = clamp(lo.s + (pd - lo.a) * w / ((hi.a - lo.a) || 1), lo.s + w * .15, hi.s - w * .15); }
    else if (lo) n = lo.s + clamp(pd - lo.a, .4, pd * .6) * .9; else n = hi.s - clamp(hi.a - pd, .4, pd * .6) * .9;
    n = clamp(n, 1, pd + 8); if (Math.abs(n - s) < .05) break; s = n; }
  if (bS == null) return null;
  const gain = lo && hi && hi.a - lo.a > .1 ? clamp((hi.s - lo.s) / (hi.a - lo.a), .25, 1.2) : .85; 
  const real = function* (E) { if (E.tree) return null; const fl = E.fl, gd = yield* PHYS.groundG({ pts: fl.pts, v: fl.v, spin: fl.spin, sand }, lieAt, groundHW, gradUV, 1 / 120, true, CADDIE_FAST), Z = gd.pts[gd.pts.length - 1]; if (!Z || gd.events.some(e => e.type === 'water') || gd.lie === 'ob' || gd.lie === 'water') return null; E.Z = { u: Z.x, v: -Z.z }; return { holed: !!gd.holed, pen: ['water', 'ob', 'sand', 'trees'].includes(gd.lie) ? 20 : 0 }; };
  const C = [], chk = function* (best) { yield; const R = yield* real(best.E), Z = best.E.Z, s = al(best.E.u, best.E.v) * (1 - q); let f = null, z = 0, err = 1e9; 
    if (R) { f = al(Z.u, Z.v) - (R.holed && !q ? 0 : q * s / (1 - q) * 1.05); z = sd(Z.u, Z.v); err = R.holed && !q ? 0 : Math.hypot(f - pd, z) + R.pen; } C.push({ a: best.a, D: best.D, best, err, s, f, l: sd(best.E.u, best.E.v), z }); };
  let best = yield* fitTo(at2(bS / (1 - q), bL), E0, .1, 2); yield* chk(best); 
  const Fm = dmax() - .05, Lm = dmin() + .05, stuck = c => (c.f < pd && c.D >= Fm) || (c.f > pd && c.D <= Lm); 
  for (let j = 0; j < PF2.RF; j++) { const c = C[C.length - 1]; if (c.err <= PF2.TOL + q * c.s || c.f == null || stuck(c) || (j && c.err > C[j - 1].err - .3)) break; 
    let rl = null, rh = null; for (const x of C) if (x.f != null) { if (x.f < pd) { if (!rl || x.s > rl.s) rl = x; } else if (!rh || x.s < rh.s) rh = x; }
    let n; if (rl && rh && rh.s - rl.s > .15) { const w = rh.s - rl.s; n = clamp(rl.s + (pd - rl.f) * w / ((rh.f - rl.f) || 1), rl.s + w * .15, rh.s - w * .15); } else n = c.s + (pd - c.f) * gain;
    best = yield* fitTo(at2(clamp(n, 1, pd + 8) / (1 - q), c.l - c.z * .9), best.E, .1, 1); yield* chk(best); } 
  { const c = C.reduce((x, y) => y.err < x.err ? y : x); if (c.err > 5 && !(c.f != null && stuck(c))) { const b0 = yield* fitTo(T0, E0); yield* chk(b0); } } 
  let w = C.reduce((x, y) => y.err < x.err ? y : x);
  if (PITCH_HOLD && (PITCH_HOLD.sand || !sand) && w.f != null && w.best && w.best.E && !w.best.E.tree) { 
    const H = PITCH_HOLD, lL = sd(w.best.E.u, w.best.E.v), sL = al(w.best.E.u, w.best.E.v), hAt = x => { const P = at2(x, lL * x / (sL || 1)); return groundHW(P.u, -P.v); };
    let top = null; for (let x = Math.max(2, sL * .4); x <= sL + 1; x += .5) if ((hAt(x + .5) - hAt(x - .5)) > H.rise) top = x + .5;
    const need = top == null ? 0 : top + H.marg * sL;
    if (top != null && sL < need && hAt(sL) - hAt(0) > H.minRise) { const nb = yield* fitTo(at2(need / (1 - q), lL), w.best.E, .1, 2); yield* chk(nb); const c = C[C.length - 1]; if (c.f != null && c.f - pd <= H.past && c.f > pd - 2) { w = c; G.pHold = +(need - sL).toFixed(1); } } }
  G.dir = { u: Math.sin(w.a), v: Math.cos(w.a) }; G.D = w.D; G.pfMiss = w.f == null ? null : w.f - pd; return w.best; }

function* chipFitG(best, fitTo, wv) { G.cfLoss = null; G.cfLong = 0; if (!best || !best.E || best.E.tree || !G.ball) return best;
  const b = G.ball, pd = Math.hypot(PIN.u - b.u, PIN.v - b.v) || 1, fu = (PIN.u - b.u) / pd, fv = (PIN.v - b.v) / pd, al = (u, v) => (u - b.u) * fu + (v - b.v) * fv, sd = (u, v) => (u - b.u) * fv - (v - b.v) * fu;
  const LI = LIES[G.lie] || {}, sand = G.mode === 'sand', rr = LI.r && !sand ? LI.r / LI.f : 0, J = (LI.f || 1) < 1 && !sand ? CF.JL : CF.J; 
  const D0 = G.D, a0 = Math.atan2(G.dir.u, G.dir.v), dlo = dmin(), dhi = dmax(), ks = []; { const up = CHIP_UP && groundHW(PIN.u, -PIN.v) - groundHW(b.u, -b.v) > CHIP_UP.rise ? CHIP_UP.k : 0; G.cfUp = up; const n = rr ? 6 : 3 + (up ? 1 : 0), x0 = 1 - rr - J - up, x1 = 1 + J;  for (let k = 0; k < n; k++) ks.push(x0 + (x1 - x0) * (k + .5) / n); } 
  const lossOf = e => e.bad ? CF.BAD : e.holed ? 0 : Math.hypot(e.a - pd, e.z) + (CF.PEN[e.lie] ?? 4);
  const M = new Map(), P = [], ev = function* (x) { const k = Math.round(x * 4000); let e = M.get(k); if (e) return e; G.D = D0; G.dir = { u: Math.sin(a0), v: Math.cos(a0) }; const E = yield* caddieEndG(x); yield; 
    e = { x, bad: !!E.tree || E.lie === 'water' || E.lie === 'ob', a: al(E.u, E.v), z: sd(E.u, E.v), lie: E.lie, holed: !!E.holed }; e.L = lossOf(e); M.set(k, e); P.push(e); P.sort((p, q) => p.x - q.x); return e; };
  const at = x => { let i = 0; while (i < P.length && P[i].x < x) i++; if (i === 0) return P[0]; if (i === P.length) return P[P.length - 1]; const p = P[i - 1], q = P[i], t = (x - p.x) / ((q.x - p.x) || 1), n = t < .5 ? p : q; 
    if (p.bad || q.bad || p.holed || q.holed) return n; const e = { x, bad: false, holed: false, a: p.a + (q.a - p.a) * t, z: p.z + (q.z - p.z) * t, lie: n.lie }; e.L = lossOf(e); return e; };
  let w = 1; if (wv) { const c = yield* caddieEndG(1); if (c && c.land && !c.tree) { const l0 = al(c.land.u, c.land.v), l1 = al(best.E.u, best.E.v); if (l0 > 1) w = clamp(l1 / l0, .8, 1.25); } } 
  const xs = D => ks.map(k => D * k * w / D0), lossD = D => { const X = xs(D); let s = 0; for (const x of X) s += at(x).L; return s / X.length; };
  { const X = xs(D0), e0 = yield* ev(X[0]), Z = best.E.Z, e1 = Z && !rr ? { bad: false, holed: false, a: al(Z.u, Z.v), z: sd(Z.u, Z.v), lie: lieAt(Z.u, Z.v) } : yield* ev(X[X.length - 1]), ok = e => !e.bad && (e.holed || (e.lie === 'green' && Math.hypot(e.a - pd, e.z) <= CF.SK)); if (!e1.L) e1.L = lossOf(e1); 
    if (ok(e0) && ok(e1)) { G.cfLoss = (e0.L + e1.L) / 2; G.cfLong = (e0.a + e1.a) / 2 - pd; G.D = D0; G.dir = { u: Math.sin(a0), v: Math.cos(a0) }; return best; } } 
  const Dl = Math.max(dlo, D0 * CF.lo), Dh = Math.max(Dl, Math.min(dhi, D0 * CF.hi)), cand = D => { const C = [D0]; for (let k = 0; k <= 40; k++) C.push(Dl + (Dh - Dl) * k / 40); return C; };
  { const x0 = xs(Dl)[0], x1 = xs(Dh)[ks.length - 1]; for (let k = 0; k < CF.N1; k++) yield* ev(x0 + (x1 - x0) * k / (CF.N1 - 1)); }
  let D1 = D0, L1 = 1e9; for (const D of cand()) { const L = lossD(D); if (L < L1 - 1e-9) { L1 = L; D1 = D; } }
  { const X = xs(D1), x0 = X[0], x1 = X[X.length - 1]; for (let k = 0; k < CF.N2; k++) yield* ev(x0 + (x1 - x0) * k / (CF.N2 - 1)); } 
  let D2 = D0, L2 = lossD(D0); const L0 = L2; for (const D of cand()) { const L = lossD(D); if (L < L2 - 1e-9) { L2 = L; D2 = D; } }
  G.dir = { u: Math.sin(a0), v: Math.cos(a0) }; G.D = D0;
  if (!(L2 < L0 - CF.M) || Math.abs(D2 - D0) < .05) { G.cfLoss = L0; { let s = 0; for (const x of xs(D0)) s += at(x).a; G.cfLong = s / ks.length - pd; } return best; } 
  let zm = 0, am = 0; for (const x of xs(D2)) { const e = at(x); if (!e.bad) { zm += e.z; am += e.a; } } zm /= ks.length; am /= ks.length;  G.cfLong = am - pd;
  const a2 = a0 - clamp(zm / Math.max(3, am), -.1, .1); G.dir = { u: Math.sin(a2), v: Math.cos(a2) }; G.D = clamp(D2, dlo, dhi); yield* psG();
  const B = yield* fitTo(PIN, null, .1, 0); if (B.E.tree) { G.dir = { u: Math.sin(a0), v: Math.cos(a0) }; G.D = D0; G.cfLoss = L0; return best; } 
  G.cfLoss = L2; return B; }
function sgGeo() { 
  const b = G.ball, pd = Math.hypot(PIN.u - b.u, PIN.v - b.v) || 1, fu = (PIN.u - b.u) / pd, fv = (PIN.v - b.v) / pd, H = []; let sg = null; for (let s = 0; s <= pd + .01; s += .5) { const u = b.u + fu * s, v = b.v + fv * s; H.push(groundHW(u, -v)); if (lieAt(u, v) === 'green') { sg = s; break; } } if (sg == null) return null;
  const i = H.length - 1, hp = groundHW(PIN.u, -PIN.v); let mn = 1e9; for (let j = Math.max(0, i - 16); j <= i; j++) mn = Math.min(mn, H[j]); return { bank: groundHW(b.u + fu * (sg + 1), -(b.v + fv * (sg + 1))) - mn, rise: hp - H[0], gs: (hp - H[i]) / Math.max(1, pd - sg) }; }
function* sgSetG(R, hold) { 
  const b = G.ball, pd = Math.hypot(PIN.u - b.u, PIN.v - b.v) || 1, fu = (PIN.u - b.u) / pd, fv = (PIN.v - b.v) / pd, D0 = G.D, p0 = pOfD(D0), W = (SG_POWER_WIN && SG_POWER_WIN[G.mode]) || .009, LI = LIES[G.lie] || {}, rr = LI.r && G.mode !== 'sand' ? LI.r / LI.f : 0, lf = 1 - rr / 2;
  const ev = function* (p) { const e = yield* caddieEndG(clamp(dOfP(clamp(p, 0, 1.1)) * lf / D0, .2, 2)); yield; const bad = !!e.tree || e.lie === 'water' || e.lie === 'ob'; return { bad, on: !bad && (e.holed || e.lie === 'green'), m: bad ? 0 : (e.u - b.u) * fu + (e.v - b.v) * fv - pd, d: bad ? 99 : e.holed ? 0 : Math.hypot(PIN.u - e.u, PIN.v - e.v), lie: e.lie }; }, cost = e => e.bad ? CF.BAD : e.d + (CF.PEN[e.lie] ?? 4);
  const P = yield* ev(p0), dp = i => Math.max(R.rel[i] * p0, W + .004), l3 = yield* ev(p0 - dp(0)); if (hold && P.on && l3.on) return { P, l3, L: null, hold: true }; 
  let L = R.wp * cost(P), wt = R.wp; for (let i = 0; i < R.rel.length; i++) for (const sg of [-1, 1]) { const e = i === 0 && sg < 0 ? l3 : yield* ev(p0 + sg * dp(i)); L += R.w[i] * cost(e); wt += R.w[i]; } return { P, l3, L: L / wt }; }
function* caddieFlopG() { 
  const R = CADDIE_FLOP, b = G.ball; G.flopTry = null; if (!b || G.mode !== 'pitch' || G.club !== 12 || G.lie === 'sand' || G.lie === 'green' || !modeAllowed('flop', 12)) return; const pd = Math.hypot(PIN.u - b.u, PIN.v - b.v); if (pd < R.min || pd > R.max) return;
  const g = sgGeo(); if (!g) return; let sg = null; { const fu = (PIN.u - b.u) / (pd || 1), fv = (PIN.v - b.v) / (pd || 1); for (let s = 0; s <= pd + .01; s += .5) if (lieAt(b.u + fu * s, b.v + fv * s) === 'green') { sg = s; break; } } if (sg == null) return;
  const why = g.rise > R.rise || g.bank >= R.bank ? 'up' : pd - sg <= R.room ? 'short' : null; if (!why) return; 
  const A = yield* sgSetG(R, true); if (A.hold) return; 
  const k0 = { mode: G.mode, club: G.club, D: G.D, dir: { ...G.dir }, Feff: G.Feff, pfMiss: G.pfMiss, cfLoss: G.cfLoss, cfLong: G.cfLong, cfUp: G.cfUp, sgRob: G.sgRob, cfTry: G.cfTry, pfT: G.pfT, cs: G.caddieShort, cl: G.caddieLong };
  G.mode = 'flop'; applyModeTempo(); yield* setClubG(12); const B = G.mode === 'flop' ? yield* sgSetG(R) : null;
  G.flopTry = { why, pitch: +A.L.toFixed(2), flop: B ? +B.L.toFixed(2) : null };
  if (B && B.P.on && Math.abs(B.P.m) <= R.P && B.l3 && B.l3.on && B.L < A.L - R.M) { G.flopTry.on = 1; return; } 
  G.mode = 'pitch'; applyModeTempo(); yield* setClubG(12); G.mode = k0.mode; G.club = k0.club; applyModeTempo(); G.Feff = k0.Feff; G.pfMiss = k0.pfMiss; G.cfLoss = k0.cfLoss; G.cfLong = k0.cfLong; G.cfUp = k0.cfUp; G.sgRob = k0.sgRob; G.cfTry = k0.cfTry; G.pfT = k0.pfT; G.caddieShort = k0.cs; G.caddieLong = k0.cl; if (G.D !== k0.D || G.dir.u !== k0.dir.u || G.dir.v !== k0.dir.v) { G.D = k0.D; G.dir = k0.dir; yield* psG(); } updateHUD(); tracerDirty = true; } 
function sgGeoFast() { 
  const b = G.ball, pd = Math.hypot(PIN.u - b.u, PIN.v - b.v) || 1, fu = (PIN.u - b.u) / pd, fv = (PIN.v - b.v) / pd, at = s => ({ u: b.u + fu * s, v: b.v + fv * s }), gr = s => { const q = at(s); return lieAt(q.u, q.v) === 'green'; }; let s = 0; while (s <= pd + .01 && !gr(s)) s += 2; if (s > pd + .01) return null;
  let sg = s; for (let x = Math.max(0, s - 1.5); x < s; x += .5) if (gr(x)) { sg = x; break; } const h = x => { const q = at(x); return groundHW(q.u, -q.v); }, hp = groundHW(PIN.u, -PIN.v); let mn = 1e9; for (let x = Math.max(0, sg - 8); x <= sg + .01; x += .5) mn = Math.min(mn, h(x)); return { bank: h(sg + 1) - mn, rise: hp - h(0), gs: (hp - h(sg)) / Math.max(1, pd - sg) }; }
function* sgRobG(R, up) { 
  const b = G.ball, pd = Math.hypot(PIN.u - b.u, PIN.v - b.v) || 1, fu = (PIN.u - b.u) / pd, fv = (PIN.v - b.v) / pd, D0 = G.D, lo = dmin(), F = dmax(), p0 = pOfD(D0), W = (SG_POWER_WIN && SG_POWER_WIN[G.mode]) || .009, LI = LIES[G.lie] || {}, rr = LI.r && G.mode !== 'sand' ? LI.r / LI.f * (SAND_CUT && G.lie === 'sand' ? .25 : 1) : 0, lf = 1 - rr / 2; 
  const aD = up && G.cfUp && CHIP_UP && CHIP_UP.aim && !(SAND_NO_UPAIM && G.mode === 'sand') ? CHIP_UP.aim : 0,  ev = function* (p) { if (R.qz) p = p0 * (1 + Math.round((p / p0 - 1) / R.qz) * R.qz);  const e = yield* caddieEndG(clamp(dOfP(clamp(p, 0, 1.1)) * lf / D0, .2, 2)); yield; const bad = !!e.tree || e.lie === 'water' || e.lie === 'ob'; return { bad, on: !bad && (e.holed || e.lie === 'green'), m: bad ? 0 : (e.u - b.u) * fu + (e.v - b.v) * fv - pd, d: bad ? 99 : e.holed ? 0 : Math.hypot(PIN.u - e.u, PIN.v - e.v), lie: e.lie }; };
  const score = function* (a, ok0, B) { const p = clamp(p0 * (1 + a), 0, 1), P = yield* ev(p); if (ok0 && !ok0(P)) return { a, p, P, L: 1e9, all: false, cut: true }; let wT = R.wp || 0; for (let i = 0; i < R.rel.length; i++) wT += R.w[i] * ((R.wl ?? 1) + (R.wh ?? 1));  let L = R.wp ? R.wp * (P.bad ? CF.BAD : P.d + (CF.PEN[P.lie] ?? 4)) : 0, wt = R.wp || 0, all = true; if (B != null && L / wT >= B) return { a, p, P, L: 1e9, all: false, cut: true };  for (let i = 0; i < R.rel.length; i++) for (const sg of [-1, 1]) { const k = R.w[i] * (sg < 0 ? R.wl ?? 1 : R.wh ?? 1); if (!k) continue; const e = yield* ev(p + sg * Math.max(R.rel[i] * p, W + .004)); if (!e.on || e.d > CF.SK) all = false; L += k * (e.bad ? CF.BAD : e.d + (CF.PEN[e.lie] ?? 4)); wt += k; if (B != null && L / wT >= B) return { a, p, P, L: 1e9, all: false, cut: true }; } return { a, p, P, L: L / wt, all }; }; 
  const S = [yield* score(aD)], okP = P => P.on && (Math.abs(P.m) <= R.P || Math.abs(P.m) <= Math.abs(S[0].P.m) + .1); if (!(S[0].P.on && Math.abs(S[0].P.m) <= R.P && S[0].all)) { const cand = []; if (R.scan) { const m0 = S[0].P.m, dr = (S[0].P.on && Math.abs(m0) <= 1) || !m0 ? (up ? 1 : -1) : -Math.sign(m0); let pv = S[0].P.on ? Math.abs(m0) : 1e9; for (const a of R.a.filter(a => (a - aD) * dr > 0).sort((x, y) => Math.abs(x - aD) - Math.abs(y - aD))) { const P = yield* ev(clamp(p0 * (1 + a), 0, 1)); if (S[0].P.on ? !okP(P) : !P.on) { if (S[0].P.on) break; continue; } cand.push({ a }); if (Math.abs(P.m) > pv + .5 && Math.abs(P.m) > 1) break; pv = Math.min(pv, Math.abs(P.m)); } }  else for (const a of R.a) if (a !== aD) { const P = yield* ev(clamp(p0 * (1 + a), 0, 1)); if (S[0].P.on ? !okP(P) : !P.on) continue; cand.push({ a, c: P.bad ? CF.BAD : P.d + (CF.PEN[P.lie] ?? 4) }); } if (R.K && !R.scan) { cand.sort((x, y) => x.c - y.c); cand.length = Math.min(cand.length, R.K); } let bB = S[0].P.on ? S[0].L - R.M : null; for (const x of cand) { const r = yield* score(x.a, null, R.scan ? bB : null); S.push(r); if (bB != null && !r.cut && r.L < bB) bB = r.L; } }  const d = S[0],  ok = x => x.P.on && (Math.abs(x.P.m) <= R.P || Math.abs(x.P.m) <= Math.abs(d.P.m) + .1);
  let w = d; for (const x of S) if (ok(x) && x.L < w.L - 1e-9) w = x; if (ok(d) && !(w.L < d.L - R.M)) w = d; if (!ok(d) && !ok(w)) w = d; 
  G.sgRob = { up, a: w.a, aD, L0: +d.L.toFixed(2), L: +w.L.toFixed(2), m0: +d.P.m.toFixed(2), m: +w.P.m.toFixed(2) }; if (w.a) { G.D = clamp(dOfP(w.p), lo, F); yield* psG(); } else G.D = D0; }
function* caddieCarryG(atPin) { G.sgRob = null; G.fullRun = null; G.upReach = false; 
  if (!G.ball || G.mode === 'putt' || (G.mode === 'sand' && !SAND_CARRY) || G.lie === 'green') return; 
  const b = G.ball, F = dmax(), lo = dmin(), a0 = Math.atan2(G.dir.u, G.dir.v), D0 = G.D, T0 = { u: b.u + G.dir.u * D0, v: b.v + G.dir.v * D0 };
  let wv = null; try { const W = CADDIE_WIND ? (CADDIE_WIND_SHOWN ? (WSNAP || G.wind) : WIND.base) : null; if (W && W.mph > .5) wv = { x: Math.cos(W.ang) * W.mph * .447, z: -Math.sin(W.ang) * W.mph * .447 }; } catch (e) {} 
  const put = (a, D) => { G.dir = { u: Math.sin(a), v: Math.cos(a) }; G.D = clamp(D, lo, F); };
  const land = () => { const pl = planShot(), fl = !wv && pl.pf ? pl.pf : perfectFlight(pl, wv), th = CADDIE_FAST2 && !(F3.lazy && wv) && fl === pl.pf && pl.pfHit !== undefined ? pl.pfHit : firstTreeHit(fl.pts),  A = fl.pts[fl.pts.length - 1], u = A.x, v = -A.z; return { u, v, tree: !!th, lie: lieAt(u, v), fl }; };
  const landG = function* () { if (!CADDIE_FAST5) return land(); if (!wv) yield* ptG(); const pl = planShot(), fl = !wv && pl.pf ? pl.pf : perfectFlight(pl, wv); if (p5(fl.pts.length * 4)) yield; const th = CADDIE_FAST2 && !(F3.lazy && wv) && fl === pl.pf && pl.pfHit !== undefined ? pl.pfHit : yield* fthG(fl.pts), A = fl.pts[fl.pts.length - 1], u = A.x, v = -A.z; return { u, v, tree: !!th, lie: lieAt(u, v), fl }; }; 
  const fitTo = function* (T, E, cap = .1, kn = 4) {  
    const aT = Math.atan2(T.u - b.u, T.v - b.v), dT = Math.hypot(T.u - b.u, T.v - b.v), sc = E => Math.hypot(E.u - T.u, E.v - T.v) + (E.tree ? 40 : 0) + (E.lie === 'water' || E.lie === 'ob' ? 25 : 0);
    let a = Math.atan2(G.dir.u, G.dir.v), D = G.D; E = E || (yield* landG()); const s0 = sc(E); let best = { a, D, s: s0, E };
    for (let k = 0; k < kn && best.s > .5; k++) { const ed = Math.hypot(E.u - b.u, E.v - b.v); if (ed < .5) break;
      a = clamp(a + aT - Math.atan2(E.u - b.u, E.v - b.v), aT - cap, aT + cap); D = clamp(D * dT / ed, lo, F); put(a, D); yield* psG(); E = yield* landG(); yield; const s = sc(E); if (s < best.s) best = { a, D: G.D, s, E }; }
    put(best.a, best.D); return best; };
  try { placeBall(); 
    yield; yield* psG(); const E0 = yield* landG(), s00 = Math.hypot(E0.u - T0.u, E0.v - T0.v) + (E0.tree ? 40 : 0) + (E0.lie === 'water' || E0.lie === 'ob' ? 25 : 0);
    const pr = CADDIE_PITCH_ROLL && atPin && (isChip() || G.mode === 'chip' || G.mode === 'sand'); 
    let best = null; if (PITCH_FIT2) G.pfMiss = null; if (CHIP_FIT) G.cfLoss = null;
    if (pr && PF2X.search && !E0.tree) { G.cfUp = 0; best = yield* pitchFit2G(E0, fitTo, T0); if (CHIP_FIT) best = yield* chipFitG(best, fitTo, wv); G.sgRob = null; { const gg = CHIP_UP2 || CHIP_DOWN ? sgGeo() : null, up = !!(CHIP_UP2 && (G.cfUp || (gg && gg.bank >= CHIP_UP2.bank))), dn = !up && !G.cfUp && !!(CHIP_DOWN && gg && (gg.rise <= CHIP_DOWN.rise || gg.gs <= CHIP_DOWN.gs));  if (up || dn) yield* sgRobG(up ? CHIP_UP2 : CHIP_DOWN, up); else if (CHIP_UP && CHIP_UP.aim && G.cfUp && !(SAND_NO_UPAIM && G.mode === 'sand')) { G.D = clamp(dOfP(clamp(pOfD(G.D) * (1 + CHIP_UP.aim), 0, 1)), lo, F); yield* psG(); } } } 
    else if (pr && CADDIE_PITCH_SLOPE && !E0.tree) { 
      const f0 = E0.fl, A0 = f0.pts[f0.pts.length - 1], sp0 = Math.hypot(f0.v.x, f0.v.z), sand = G.lie === 'sand';
      const rollAt = function* (L, fl) { const h0 = groundHW(L.u, -L.v); let gu = 0, gv = 0;
        for (const k of [.2, .5, .8]) { const g = gradUV(L.u + (PIN.u - L.u) * k, L.v + (PIN.v - L.v) * k); gu += g.u / 3; gv += g.v / 3; }
        let f = fl; if (!f) { const du = L.u - b.u, dv = L.v - b.v, l = Math.hypot(du, dv) || 1; f = { pts: [{ t: 0, x: L.u, y: h0, z: -L.v }], v: { x: du / l * sp0, y: f0.v.y, z: -dv / l * sp0 }, spin: f0.spin }; } 
        const gd = yield* PHYS.groundG({ pts: f.pts, v: f.v, spin: f.spin, sand }, lieAt, (x, w) => h0 + gu * (x - L.u) + gv * (-w - L.v), () => ({ u: gu, v: gv }), 1 / 120, true, CADDIE_FAST), Z = gd.pts[gd.pts.length - 1];
        return !Z || gd.events.some(e => e.type === 'water') ? null : { u: Z.x, v: -Z.z }; }; 
      let L = { u: A0.x, v: -A0.z }, bestL = null, bestE = 1e9;
      for (let k = 0; k < 5; k++) { yield; const Z = yield* rollAt(L); if (!Z) break; const eu = PIN.u - Z.u, ev = PIN.v - Z.v, e = Math.hypot(eu, ev); if (e < bestE) { bestE = e; bestL = { ...L }; } if (e < .4) break; L = { u: L.u + eu * .8, v: L.v + ev * .8 }; } 
      if (bestL) { 
        const real = function* (E) { if (E.tree) return 1e9; const fl = E.fl, gd = yield* PHYS.groundG({ pts: fl.pts, v: fl.v, spin: fl.spin, sand }, lieAt, groundHW, gradUV, 1 / 120, true, CADDIE_FAST), Z = gd.pts[gd.pts.length - 1]; if (!Z || gd.events.some(e => e.type === 'water')) return 1e9; E.Z = { u: Z.x, v: -Z.z }; return gd.holed ? 0 : Math.hypot(PIN.u - E.Z.u, PIN.v - E.Z.v) + (['water', 'ob', 'sand', 'trees'].includes(gd.lie) ? 20 : 0); };
        const C = []; best = yield* fitTo(bestL, E0); yield; C.push({ a: best.a, D: best.D, best, err: yield* real(best.E) });
        if (C[0].err > 1.5 && best.E.Z) { const eu = PIN.u - best.E.Z.u, ev = PIN.v - best.E.Z.v; best = yield* fitTo({ u: best.E.u + eu * .8, v: best.E.v + ev * .8 }, best.E); yield; C.push({ a: best.a, D: best.D, best, err: yield* real(best.E) }); }
        if (Math.min(...C.map(c => c.err)) > 1.5) { put(a0, D0); const b0 = yield* fitTo(T0, E0); yield; C.push({ a: b0.a, D: b0.D, best: b0, err: yield* real(b0.E) }); } 
        const w = C.reduce((x, y) => y.err < x.err ? y : x); put(w.a, w.D); best = w.best; } }
    if (!best) best = yield* fitTo(T0, E0);
    if (CADDIE_WIND_WIDE && wv && !pr && best.s > 3 && Math.abs(best.a - Math.atan2(T0.u - b.u, T0.v - b.v)) > .095) { const Z = F3.slice ? yield* windEndG(wv) : windEnd(wv); yield; if (Z.tree || Z.wet) { const b0 = best, w = yield* fitTo(T0, best.E, .25); if (!w.E.tree && w.E.lie !== 'water' && w.E.lie !== 'ob' && w.s < b0.s - .5) best = w; else { best = b0; put(b0.a, b0.D); } } } 
    if (pr && !CADDIE_PITCH_SLOPE && !best.E.tree) { 
      const du = (PIN.u - b.u) / (Math.hypot(PIN.u - b.u, PIN.v - b.v) || 1), dv = (PIN.v - b.v) / (Math.hypot(PIN.u - b.u, PIN.v - b.v) || 1);
      const roll = E => { const fl = E.fl, A = fl.pts[fl.pts.length - 1], h = groundHW(A.x, A.z), gd = PHYS.ground({ pts: fl.pts, v: fl.v, spin: fl.spin, sand: G.lie === 'sand' }, lieAt, () => h, () => ({ u: 0, v: 0 }), 1 / 120, true, CADDIE_FAST), Z = gd.pts[gd.pts.length - 1] || A; return gd.events.some(e => e.type === 'water') ? null : (Z.x - A.x) * du + (-Z.z + A.z) * dv; }; 
      const r = roll(best.E); if (r != null && Math.abs(r) > .5) best = yield* fitTo({ u: PIN.u - du * r, v: PIN.v - dv * r }, best.E); } 
    if (best.s >= s00 - .3 && !pr) { best = { a: a0, D: D0, s: s00, E: E0 }; put(a0, D0); G.D = D0; } 
    if (CADDIE_TREE_SAFE) G.caddieTree = !!(best.E && best.E.tree); 
    if (CADDIE_TREE_SAFE || HUNT_TEE_PLAN) G.caddieFl = best.E && best.E.fl ? { pl: planShot(), fl: best.E.fl, tree: !!best.E.tree, wk: wvKey(wv) } : null; 
    if (atPin && G.mode === 'full' && !best.E.tree) { const dT = Math.hypot(T0.u - b.u, T0.v - b.v), ed = Math.hypot(best.E.u - b.u, best.E.v - b.v) * Math.cos(Math.atan2(best.E.u - b.u, best.E.v - b.v) - a0); 
      if (G.D >= F - .05 && ed < dT - 3) G.caddieShort = true; else if (UP_REACH && G.club >= UP_REACH.club && G.lie !== 'sand' && G.D >= F - .05 && ed < dT - UP_REACH.tol && groundHW(PIN.u, -PIN.v) - groundHW(b.u, -b.v) >= UP_REACH.rise) { G.caddieShort = true; G.upReach = { need: G.D * dT / Math.max(1, ed) }; }  else if (G.D <= lo + .05 && ed > dT + 3) G.caddieLong = true; }
    if (FULL_RUNOUT && atPin && G.mode === 'full' && G.club >= 9 && !best.E.tree && (!(LIES[G.lie] && LIES[G.lie].r) || (FULL_RUNOUT_ROUGH && G.lie !== 'sand' && G.D >= lo - .01 && G.D <= F + .01))) {  const R = FULL_RUNOUT, rq = LIES[G.lie] && LIES[G.lie].r ? .5 * LIES[G.lie].r / LIES[G.lie].f : 0, pd = Math.hypot(PIN.u - b.u, PIN.v - b.v), g = pd >= R.min && pd <= R.max ? sgGeoFast() : null; if (g) yield; if (g && (g.rise > R.rise || g.bank >= R.bank || (!rq && (g.rise <= R.drise || g.gs <= R.gs)))) { 
      const est = function* (E) { yield* psG(); if (rq) { const pl = planShot(), pf = pl.pf || perfectFlight(pl), A = pf.pts[pf.pts.length - 1], m = yield* caddieEndG(1 - rq); yield; if (!m || m.tree || !m.land || m.lie === 'water' || m.lie === 'ob') return null; const k = clamp(Math.hypot(m.land.u - b.u, m.land.v - b.v) / (Math.hypot(A.x - b.u, -A.z - b.v) || 1), .5, 1), lu = b.u + (E.u - b.u) * k, lv = b.v + (E.v - b.v) * k, mu = lu + m.u - m.land.u, mv = lv + m.v - m.land.v, ml = lieAt(mu, mv); return { ru: m.u - m.land.u, rv: m.v - m.land.v, k, d: Math.hypot(PIN.u - mu, PIN.v - mv), on: ml === 'green' }; }  const e = yield* caddieEndG(1); yield; if (!e || e.tree || !e.land || e.lie === 'water' || e.lie === 'ob') return null; const u = E.u + e.u - e.land.u, v = E.v + e.v - e.land.v, l = lieAt(u, v); return { ru: e.u - e.land.u, rv: e.v - e.land.v, d: e.holed ? 0 : Math.hypot(PIN.u - u, PIN.v - v), on: !!e.holed || l === 'green' }; }; 
      const pc0 = planCache, tc0 = tableCache, f2t = new Map(F2.tab), f2p = new Map(F2.plan), dir0 = G.dir, D00 = G.D, C = [{ a: Math.atan2(G.dir.u, G.dir.v), D: G.D, B: best }]; C[0].f = yield* est(best.E); let c = C[0]; 
      for (let k = 0; k < R.K && c.f && !(rq && c.f.d < .5); k++) { const B = yield* fitTo(c.f.k ? { u: b.u + (PIN.u - c.f.ru - b.u) / c.f.k, v: b.v + (PIN.v - c.f.rv - b.v) / c.f.k } : { u: PIN.u - c.f.ru, v: PIN.v - c.f.rv }, null, .1, 2); if (B.E.tree || B.E.lie === 'water' || B.E.lie === 'ob') break; c = { a: B.a, D: B.D, B, f: yield* est(B.E) }; C.push(c); if (rq && !(c.f && C[C.length - 2].f && c.f.d < C[C.length - 2].f.d - .3)) break; }  
      let w = C[0]; for (const x of C) if (x.f && x.f.on && x.f.d < (w.f && w.f.on ? w.f.d - R.M : 1e9)) w = x;
      G.fullRun = { n: C.length, d0: C[0].f ? +C[0].f.d.toFixed(2) : null, d: w.f ? +w.f.d.toFixed(2) : null, moved: w !== C[0] }; if (w === C[0]) { G.dir = dir0; G.D = D00; planCache = pc0; tableCache = tc0; F2.tab.clear(); for (const [k, v] of f2t) F2.tab.set(k, v); F2.plan.clear(); for (const [k, v] of f2p) F2.plan.set(k, v); } else { put(w.a, w.D); yield* psG(); } if (w !== C[0]) { best = w.B; if (CADDIE_TREE_SAFE) G.caddieTree = false; if (CADDIE_TREE_SAFE || HUNT_TEE_PLAN) G.caddieFl = best.E && best.E.fl ? { pl: planShot(), fl: best.E.fl, tree: false, wk: wvKey(wv) } : null; } } }
  } catch (e) { caddieCarry.err = String(e); G.dir = { u: Math.sin(a0), v: Math.cos(a0) }; G.D = D0; } }
function* upReachG() { 
  const fin = function* () { yield* psG(); const b = G.ball, L = LIES[G.lie] || {}, rq = L.r && G.mode !== 'sand' ? .5 * L.r / L.f : 0, w = yield* windEndG(caddieWv()); yield; if (!w || w.tree || w.wet) return 1e9; let u = w.u, v = w.v; 
    if (rq) { const e = yield* caddieEndG(1); yield; const m = e && !e.tree && e.land ? yield* caddieEndG(1 - rq) : null; yield; if (!m || m.tree || !m.land || m.lie === 'water' || m.lie === 'ob') return 1e9; const k = clamp(Math.hypot(m.land.u - b.u, m.land.v - b.v) / (Math.hypot(e.land.u - b.u, e.land.v - b.v) || 1), .5, 1); u = b.u + (w.lu - b.u) * k + m.u - m.land.u; v = b.v + (w.lv - b.v) * k + m.v - m.land.v; } 
    return Math.hypot(PIN.u - u, PIN.v - v) + (lieAt(u, v) === 'green' ? 0 : UP_REACH.off); };
  const c0 = G.club, R = UP_REACH, [lo1, hi1] = modeRange(c0 - 1, 'full'), need = G.upReach.need;
  const d0 = yield* fin(), k0 = { club: G.club, Feff: G.Feff, D: G.D, dir: G.dir }, pc0 = planCache, tc0 = tableCache, f2t = new Map(F2.tab), f2p = new Map(F2.plan); let d1 = 1e9; 
  G.club = c0 - 1; G.Feff = meterTop(c0 - 1); G.D = clamp(need, lo1, hi1); try { d1 = yield* fin(); } finally { G.club = k0.club; G.Feff = k0.Feff; G.D = k0.D; G.dir = k0.dir; planCache = pc0; tableCache = tc0; }
  const on = d1 < d0 - R.M; G.upReachT = { need: +need.toFixed(1), lo1, d0: +d0.toFixed(2), d1: +d1.toFixed(2), on: on ? 1 : 0 }; if (on) yield* setClubG(c0 - 1); else { F2.tab.clear(); for (const [k, v] of f2t) F2.tab.set(k, v); F2.plan.clear(); for (const [k, v] of f2p) F2.plan.set(k, v); } } 
function caddieCarry(atPin) { return runG(caddieCarryG(atPin)); }
function drCls(E) { if (!E || E.tree) return 6; if (E.wet) return 7; const l = lieAt(E.u, E.v); return l === 'green' ? 0 : l === 'fringe' ? 1 : l === 'fairway' ? 2 : l === 'rough' || (PINE_ROUGH && l === 'pine') ? 3 : l === 'trees' ? 6 : l === 'water' || l === 'ob' ? 7 : 4; } 
function* downRunG() { 
  const R = DOWN_RUN; G.drun = null; if (!R || !G.ball || G.modeManual || G.mode !== 'full' || !HOLE || G.lie === 'green' || !GREEN) return false;
  if (G.lie === 'tee' ? HOLE.par !== 3 : !!(LIES[G.lie] && LIES[G.lie].r) && !(R.rough && G.lie === 'rough')) return false; 
  const LQ = LIES[G.lie] || {}, lq = LQ.r ? .5 * LQ.r / LQ.f : 0; 
  const b = G.ball, pd = pinDist(); if (pd < R.min) return false; const fu = (PIN.u - b.u) / (pd || 1), fv = (PIN.v - b.v) / (pd || 1), al = (u, v) => (u - b.u) * fu + (v - b.v) * fv;
  const wv = caddieWv(), drop = groundHeight(b.u, b.v) - groundHeight(PIN.u, PIN.v);
  const endK = function* (k) { if (k === 1) { const E = yield* windEndG(wv); yield; return E; } const D0 = G.D; G.D = D0 * k; yield* psG(); try { PHYS.speedFromTable(tableCache.tbl, G.D); } catch (e) {} yield; let E; try { E = yield* windEndG(wv); } finally { G.D = D0; } yield* psG(); return E; }; 
  const fin = function* () { yield* ptG(); let red = false; try { red = !!planShot().tree; } catch (e) { red = true; } const E = yield* endK(1 - lq); if (E.tree) return { E, s: 1e4, c: 6 }; const c = drCls(E), d = Math.hypot(E.u - PIN.u, E.v - PIN.v), T = targetUV(); return { E, c, d, s: c * 100 + d + (red || underCrown(T.u, T.v) ? 1e3 : 0) }; }; 
  let r0; try { r0 = yield* fin(); } catch (e) { return false; } const E0 = r0.E; if (E0.tree || E0.lu == null) return false; 
  if (Math.hypot(E0.lu - PIN.u, E0.lv - PIN.v) > Math.max(R.near, pd * .1)) return false; 
  const past = al(E0.u, E0.v) - pd; if (!(past > R.past && (r0.c > 0 || (past >= R.rm && drop >= R.drop)))) return false; 
  const snap = () => ({ club: G.club, mode: G.mode, Feff: G.Feff, dir: G.dir, D: G.D, ct: G.caddieTree, fl: G.caddieFl, sh: G.caddieShort, lg: G.caddieLong });
  const put = q => { G.club = q.club; G.mode = q.mode; applyModeTempo(); G.Feff = q.Feff; G.dir = q.dir; G.D = q.D; G.caddieTree = q.ct; G.caddieFl = q.fl; G.caddieShort = q.sh; G.caddieLong = q.lg; };
  const s0 = snap(), c0 = G.club, rho = { u: E0.u - E0.lu, v: E0.v - E0.lv }, kr = Math.hypot(E0.lu - b.u, E0.lv - b.v) / (G.D || 1); 
  let K = null; { const T = targetUV(); K = { a: Math.atan2(T.u - b.u, T.v - b.v) - Math.atan2(E0.lu - b.u, E0.lv - b.v), k: G.D / (Math.hypot(E0.lu - b.u, E0.lv - b.v) || 1) }; } 
  const fitL = function* (L) { 
    const aT = Math.atan2(L.u - b.u, L.v - b.v), dT = Math.hypot(L.u - b.u, L.v - b.v); let a = clamp(aT + K.a, aT - .1, aT + .1), D = dT * K.k, bst = null;
    for (let k = 0; k < 3; k++) { G.dir = { u: Math.sin(a), v: Math.cos(a) }; G.D = clamp(D, dmin(), dmax()); yield* psG(); try { PHYS.speedFromTable(tableCache.tbl, G.D); } catch (e) {} yield; if (!wv) yield* ptG(); const pl = planShot(), fl = !wv && pl.pf ? pl.pf : perfectFlight(pl, wv); yield; const P = fl.pts[fl.pts.length - 1], eu = P.x, ev = -P.z, th = !!(yield* fthG(fl.pts)), e = Math.hypot(eu - L.u, ev - L.v) + (th ? 40 : 0); yield;
      if (!bst || e < bst.e) bst = { e, dir: G.dir, D: G.D, pl, fl, a, eu, ev, th }; const ed = Math.hypot(eu - b.u, ev - b.v); if (e < .5 || ed < .5) break; const Dp = G.D; a = clamp(a + aT - Math.atan2(eu - b.u, ev - b.v), aT - .1, aT + .1); D = G.D * dT / ed; if (clamp(D, dmin(), dmax()) === Dp && Math.abs(a - bst.a) < 1e-4) break; } 
    G.dir = bst.dir; G.D = bst.D; yield* psG(); G.caddieShort = G.caddieLong = false; G.caddieTree = bst.th; G.caddieFl = { pl: planShot(), fl: bst.fl, tree: bst.th, wk: wvKey(wv) }; }; 
  const pen = E => E.tree ? R.pen[6] + 30 : R.pen[drCls(E)] + Math.hypot(E.u - PIN.u, E.v - PIN.v); 
  const C = [], tr = [[c0, 'def', r0.c, +r0.d.toFixed(1)]];
  try { for (let i = c0; i <= Math.min(c0 + R.clubs, CLUBS.length - 1); i++) { if (!modeAllowed('full', i)) continue; const [lo, hi] = modeRange(i, 'full'); if (hi * kr + Math.hypot(rho.u, rho.v) * 1.3 < pd - R.near) break; 
      G.club = i; G.mode = 'full'; applyModeTempo(); G.Feff = meterTop(i, 'full'); let L = { u: PIN.u - rho.u + fu * lq * pd, v: PIN.v - rho.v + fv * lq * pd }, ok = false; 
      for (let j = 0; j < R.fits; j++) { yield* fitL(L); const q = yield* fin(); tr.push([i, j, q.c, +(q.d || 0).toFixed(1), +G.D.toFixed(1)]); if (q.s < 1e3) { C.push({ s: q.s, p: pen(q.E), st: snap(), i }); if (q.c === 0 && q.d < R.ok) ok = true; } if (q.E.tree || q.E.lu == null || q.d < 1.5) break; { const m = al(q.E.u, q.E.v) - pd; if ((m > 0 && G.D <= dmin() + .05) || (m < 0 && G.D >= dmax() - .05)) break; }  L = LQ.r ? { u: L.u + PIN.u - q.E.u, v: L.v + PIN.v - q.E.v } : { u: q.E.lu + PIN.u - q.E.u, v: q.E.lv + PIN.v - q.E.v }; } 
      if (ok) break; } 
  } catch (e) { downRunG.err = String(e); C.length = 0; }
  const spread = function* (st, p0) { put(st); yield* psG(); const D0 = G.D; let s = R.wp * p0; for (const [k, w] of R.sp) { G.D = D0 * (1 - lq) * (1 + (k - 1) * (1 + lq * 10)); yield* psG(); try { PHYS.speedFromTable(tableCache.tbl, G.D); } catch (e) {} yield;  const E = yield* windEndG(wv); yield; s += w * pen(E); } G.D = D0; return s; }; 
  let best = null; try { C.sort((x, y) => x.p - y.p); const top = C.filter(c => c.p < pen(E0) - R.M).slice(0, R.top); 
    if (top.length) { const sd0 = yield* spread(s0, pen(E0)); tr.push(['spread', +sd0.toFixed(1)]); for (const c of top) { c.sd = yield* spread(c.st, c.p); tr.push([c.i, 'spread', +c.p.toFixed(1), +c.sd.toFixed(1)]); if (c.sd < sd0 - R.M && (!best || c.sd < best.sd)) best = c; } } } catch (e) { downRunG.err = String(e); best = null; }
  downRunG.tr = tr;
  if (best) { put(best.st); yield* psG(); G.drun = { ball: G.ball, club: G.club, c0, s: +best.sd.toFixed(1), p: +best.p.toFixed(1), d0: +r0.d.toFixed(1), c0s: r0.c }; return true; }
  put(s0); yield* psG(); return false; }
__SP.$cd9224c3 = () => { if (DOWN_RUN) window.__DR = { get tr() { return downRunG.tr; }, get err() { return downRunG.err; } };
}; 
const h1CalmRed = () => { try { const pl = planShot(); if (!pl || !pl.pf) return false; return !!(pl.pfHit !== undefined ? pl.pfHit : firstTreeHit(pl.pf.pts)); } catch (e) { return false; } }; 
function* hunt1AimG() { 
  G.h1a = null; if (!H1_AIM || !H1_AIM.deg || CID !== 'hunt' || !HOLE || HOLE.n !== 1 || G.lie !== 'tee' || !G.ball || G.modeManual || G.mode !== 'full' || Math.hypot(G.ball.u, G.ball.v) > 15) return false;
  const wv = caddieWv(), d0 = G.dir, a = Math.atan2(d0.u, d0.v) - H1_AIM.deg * Math.PI / 180; G.dir = { u: Math.sin(a), v: Math.cos(a) }; yield* psG();
  const E = F3.slice ? yield* windEndG(wv) : windEnd(wv); if (!E || E.tree || E.wet || E.u == null || (H1_AIM.white && h1CalmRed())) { G.dir = d0; yield* psG(); G.h1a = { kept: true }; return false; }  
  G.h1a = { deg: -H1_AIM.deg, fin: { u: +E.u.toFixed(1), v: +E.v.toFixed(1) } }; G.caddieTree = false; return true; }
function* caddieFitG(atPin) {
  G.caddieShort = false; G.caddieLong = false; G.caddieTree = false; G.caddieFl = null; if (CADDIE_CARRY) { const T = PUNCH_CLUB && G.ball ? targetUV() : null; yield* caddieCarryG(atPin); if (T) G.fitT = { ...T, atPin, ball: G.ball, dir: G.dir, D: G.D, club: G.club, mode: G.mode }; return; }  if (atPin ? !CADDIE_ELEV : !AIM_ROLLFIT) return; if (!G.ball || G.mode === 'putt' || G.mode === 'sand' || G.lie === 'green') return;
  const b = G.ball, F = dmax(), lo = dmin(), a0 = Math.atan2(G.dir.u, G.dir.v), D0 = G.D, bad = l => l === 'water' || l === 'ob' || l === 'sand' || l === 'trees';
  const put = (a, D) => { G.dir = { u: Math.sin(a), v: Math.cos(a) }; G.D = clamp(D, lo, F); };
  try { placeBall(); 
    if (atPin) { 
      const pd = Math.hypot(PIN.u - b.u, PIN.v - b.v), aP = Math.atan2(PIN.u - b.u, PIN.v - b.v), sc = E => E.holed ? 0 : Math.hypot(E.u - PIN.u, E.v - PIN.v) + (E.tree || bad(E.lie) ? 40 : 0) + (bad(E.landLie) ? 25 : 0);
      let E = caddieEnd(), a = a0, D = D0; const s0 = sc(E), E0 = E; let best = { a, D, s: s0, E };
      for (let k = 0; k < 4 && best.s > .5; k++) { const ed = Math.hypot(E.u - b.u, E.v - b.v); if (ed < .5) break;
        a = clamp(a + aP - Math.atan2(E.u - b.u, E.v - b.v), aP - .1, aP + .1); D = clamp(D * pd / ed, lo, F); put(a, D); E = caddieEnd(); const s = sc(E); if (s < best.s) best = { a, D: G.D, s, E }; }
      if (best.s < s0 - .3) put(best.a, best.D); else { best = { a: a0, D: D0, E: E0 }; G.dir = { u: Math.sin(a0), v: Math.cos(a0) }; G.D = D0; }
      if (G.mode === 'full' && best.D >= F - .05 && !best.E.holed && Math.hypot(best.E.u - b.u, best.E.v - b.v) < pd - 3) G.caddieShort = true; 
      return; }
    
    const own = AUGD && AUGD.own ? (u, v) => AUGD.own.some(q => inPB(u, v, q)) : () => true, fw = (u, v) => { const l = lieAt(u, v); return l === 'green' || l === 'fringe' || (l === 'fairway' && own(u, v)); };
    const safe = (u, v, m) => fw(u, v) && [0, 1, 2, 3, 4, 5, 6, 7].every(k => fw(u + Math.sin(k * .7854) * m, v + Math.cos(k * .7854) * m)), ok = E => !E.tree && !bad(E.lie) && (E.holed || safe(E.u, E.v, 3));
    const near = E => { for (let r = 1.5; r <= 45; r += 1.5) { let bs = null, bd = 1e9; for (let k = 0; k < 24; k++) { const u = E.u + Math.sin(k * .2618) * r, v = E.v + Math.cos(k * .2618) * r; if (!safe(u, v, 3.5)) continue; const d = Math.hypot(u - PIN.u, v - PIN.v); if (d < bd) { bd = d; bs = { u, v }; } } if (bs) return { ...bs, r }; } return null; }; 
    let E = caddieEnd(); if (ok(E)) return;
    let S = near(E); const r0 = S ? S.r : 99; let best = null, bestR = r0, T = { u: b.u + G.dir.u * G.D, v: b.v + G.dir.v * G.D };
    for (let k = 0; k < 4 && S; k++) { T = { u: T.u + S.u - E.u, v: T.v + S.v - E.v }; const a = Math.atan2(T.u - b.u, T.v - b.v); if (Math.abs(a - a0) > .45) break;
      put(a, Math.hypot(T.u - b.u, T.v - b.v)); E = caddieEnd(); if (ok(E)) { best = { a, D: G.D }; break; } S = near(E); if (S && S.r < bestR) { bestR = S.r; best = { a, D: G.D }; } }
    if (best) put(best.a, best.D); else { G.dir = { u: Math.sin(a0), v: Math.cos(a0) }; G.D = D0; }
  } catch (e) { caddieFit.err = String(e); G.dir = { u: Math.sin(a0), v: Math.cos(a0) }; G.D = D0; } }
function caddieFit(atPin) { return runG(caddieFitG(atPin)); }
function* setClubG(i, reaim = true) {
  if (FESCUE && G.lie === 'fescue' && G.mode !== 'putt' && i < FESCUE_LONGEST) i = FESCUE_LONGEST; 
  if (DRIVER_TEE_ONLY && G.lie !== 'tee' && G.mode !== 'putt' && i < 1) i = 1; 
  G.club = i; if (!modeAllowed(G.mode, i)) { G.mode = G.lie === 'green' ? 'putt' : 'full'; applyModeTempo(); } else if (CLUB_DIFF) applyModeTempo(); 
  G.Feff = meterTop(i, G.mode);
  if (reaim) { if (CLUB_WIND && cwPin()) yield* cwAimG(); else yield* autoAimG(); } else G.D = clamp(G.D, dmin(), dmax()); 
  updateHUD(); tracerDirty = true;
  if (G.view === 'aim' && !G.drop && typeof startCamTween === 'function' && !tutFrameLock()) { aimFrame = null; startCamTween(.7); }
}
function setClub(i, reaim = true) { return runG(setClubG(i, reaim)); }
const WIND_CALMER = true; 


const OSLER1_WIND = true; 
const OSLER3_WIND = true; 
const PREVAIL_WIND = true; 
const PREVAIL = { osler: [[270, .5]], augusta: [[270, .5]], hunt: [[270, .45], [45, .25]] }, PREVAIL_BRG = { hunt: { 1: 32.4, 2: 314.3, 3: 335.2, 4: 163.1, 5: 339.0, 6: 216.6, 7: 150.9, 8: 225.3, 9: 119.8 }, augusta: { 1: 305.9, 2: 169.7, 3: 311.3, 4: 269.2, 5: 164.5, 6: 14.1, 7: 114.0, 8: 349.8, 9: 125.5, 10: 186.0, 11: 219.4, 12: 213.6, 13: 327.0, 14: 89.5, 15: 285.2, 16: 335.5, 17: 105.3, 18: 17.9 } }; 
function prevailFrom(q, L, b) { let from = null, c = 0; for (const [d, p] of L) { if (q < c + p) { from = d + ((q - c) / p - .5) * 60; break; } c += p; } if (from == null) { const x = L[0][0] + 30, ex = L.map(([d]) => (((d - 30 - x) % 360) + 360) % 360).sort((u, v) => u - v); let pos = (q - c) / (1 - c) * (360 - 60 * L.length); for (const o of ex) if (pos >= o) pos += 60; from = x + pos; } return (b - 90 - from) * Math.PI / 180; } 
function prevailAng(q, cid, n) { 
  const L = PREVAIL[cid]; let b = PREVAIL_BRG[cid] ? PREVAIL_BRG[cid][n] : null;
  if (cdW(cid)) { const m = typeof CD_HOLES === 'object' && CD_HOLES[n] && CD_HOLES[n].meta; return m && m.bearing_deg != null ? prevailFrom(q, [[CD_WIND.from, CD_WIND.share]], m.bearing_deg) : null; } 
  if (cid === 'osler') { const F = typeof OSLER_HOLES === 'object' && OSLER_HOLES[n] && OSLER_HOLES[n].meta && OSLER_HOLES[n].meta.frame; b = F ? F.bearing_deg_grid + .5 : null; }
  if (RIV_WIND && cid === 'riviera') { const F = typeof RIV_HOLES === 'object' && RIV_HOLES[n] && RIV_HOLES[n].meta && RIV_HOLES[n].meta.frame_riv; b = F ? F.bearing_deg_grid - .8 : null; return F ? prevailFrom(q, [[245, .5]], b) : null; } 
  if (!L || b == null) return null; let from = null, c = 0;
  for (const [d, p] of L) { if (q < c + p) { from = d + ((q - c) / p - .5) * 60; break; } c += p; }
  if (from == null) { const x = L[0][0] + 30, ex = L.map(([d]) => (((d - 30 - x) % 360) + 360) % 360).sort((u, v) => u - v); let pos = (q - c) / (1 - c) * (360 - 60 * L.length); for (const o of ex) if (pos >= o) pos += 60; from = x + pos; } 
  return (b - 90 - from) * Math.PI / 180; }
const CD_WIND = { from: 225, share: .5, mph: r => Math.round(5.5 + 14.5 * Math.pow(r, 1.6)), walk: { step: 3, lo: 4, hi: 20, pull: .25, mid: 11, gust: 4 }, ...CD_BLOW  }; 
const cdW = cid => !!CD_WIND && CD_ON && cid === 'countydown'; 
const WIND_WALK = { step: 3, lo: 2, hi: 16, pull: .25, mid: 7, gust: 3 }; 
const WK = { cur: null, n: null, cid: null, seed: null }; 
function walkMph(seed, cid, n, first) { 
  const W = cdW(cid) ? CD_WIND.walk : WIND_WALK;  let s = (seed ^ 0x5BD1E995 ^ [...String(cid)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261)) >>> 0; const r = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const h0 = n >= first ? first : 1; let m = cid === 'hunt' && h0 === 1 && !PREVAIL_WIND ? (WIND_CALMER ? 10 : 12) : cdW(cid) ? CD_WIND.mph(r())  : Math.round(2 + 14 * Math.pow(r(), 2.2));
  for (let h = h0 + 1; h <= n; h++) { const st = Math.round((r() - .5) * 2 * W.step + (W.mid - m) * W.pull); m = clamp(m + clamp(st, -W.step, W.step), W.lo, W.hi); } return m; }
__SP.WIND = () => ((() => { let R = Math.random; const ph = [0, 0, 0, 0].map(() => R() * 6.283);  let base = { mph: 12, ang: Math.PI * .95 }, T = 0, g = { at: 14 + R() * 18, t: -1, dur: 0, amp: 0, da: 0 }, shown = null;
  const env = () => { if (g.t < 0) return 0; const up = 1.2, down = 1.8; return g.t < up ? g.t / up : g.t < up + g.dur ? 1 : Math.max(0, 1 - (g.t - up - g.dur) / down); };
  function update(dt) { T += dt;
    if (TUT_CALM && CID === 'tut') { g.t = -1; g.at = T + 15; } 
    if (g.t < 0 && T > g.at) { g.t = 0; g.dur = 1.5 + R() * 2.5; g.amp = (2.5 + R() * 4.5) * Math.min(1.2, .45 + base.mph / 14); if (WIND_WALK) g.amp = Math.min(g.amp, cdW(CID) ? CD_WIND.walk.gust : WIND_WALK.gust);   g.da = (R() - .5) * .25; try { if (SOUND) SND.gust(g.dur, base.mph); } catch (e) {} } 
    if (g.t >= 0) { g.t += dt; if (g.t > 3 + g.dur) { g.t = -1; g.at = T + 15 + R() * 25; } }
    const e = env(), tw = 6.283;
    G.wind = { mph: Math.max(WIND_MIN, base.mph * (1 + .1 * Math.sin(T * tw / 33 + ph[2]) + .05 * Math.sin(T * tw / 11 + ph[3])) + g.amp * e), ang: base.ang + .15 * Math.sin(T * tw / 47 + ph[0]) + .07 * Math.sin(T * tw / 19 + ph[1]) + g.da * e };
    if (TUT_CALM && CID === 'tut') G.wind.mph = WIND_MIN; 
    const m = Math.round(G.wind.mph); if (m !== shown) { shown = m; const el = document.getElementById('windNum'); if (el) el.innerHTML = `${m}<small>mph</small>`; } if (!MENU.on && G.dir) updateWindArrow(); } 
  function hole(n) { const prevW = WK.cur, sameHole = WK.n === n && WK.cid === CID; base = CID === 'tut' ? { mph: TUT_CALM ? WIND_MIN : 3, ang: Math.PI * .9 }  : n === 1 && !PREVAIL_WIND && !(OSLER1_WIND && CID === 'osler') ? { mph: WIND_CALMER ? 10 : 12, ang: Math.PI * .95 } : { mph: cdW(CID) ? CD_WIND.mph(R())  : WIND_CALMER ? Math.round(2 + 14 * Math.pow(R(), 2.2)) : Math.round(4 + R() * 10), ang: R() * 6.283 }; if (PREVAIL_WIND && HOLE && !(OSLER3_WIND && CID === 'osler' && HOLE.n === 3)) { const a = prevailAng(base.ang / 6.283, CID, HOLE.n); if (a != null) base.ang = a; }  if (OSLER3_WIND && CID === 'osler' && HOLE && HOLE.n === 3) { const q = base.ang / 6.283, side = q < .8 ? -1 : 1; base.ang = Math.PI * 1.5 + (q < .6 ? (q / .6 - .5) * .7 : side * (.61 + ((q - .6) % .2) / .2 * .35)); }  if (WIND_WALK && CID !== 'tut') { const W = cdW(CID) ? CD_WIND.walk : WIND_WALK , first = NINE.first(CID); if (WK.seed != null) base.mph = walkMph(WK.seed, CID, n, first); else if (sameHole) base.mph = WK.cur; else if (n !== first && prevW != null) { const st = Math.round((Math.random() - .5) * 2 * W.step + (W.mid - prevW) * W.pull); base.mph = clamp(prevW + clamp(st, -W.step, W.step), W.lo, W.hi); } WK.cur = base.mph; WK.n = n; WK.cid = CID; }  shown = null; G.wind = { mph: Math.max(WIND_MIN, base.mph), ang: base.ang }; flag.aim(base); }  
  return { update, hole, gusting: () => g.t >= 0, rng(f, seed) { R = f || Math.random; WK.seed = f && seed != null ? seed >>> 0 : null; } , get base() { return base; }  }; })());
function newWind() {} 

function cartGap(u, v) { const L = AUGD ? (AUGD.PATHS || []).map(P => [P, 2.2]) : [[PATH, 2.4], [PATH2, 2.2]]; let m = 1e9;
  for (const [P, w] of L) for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], bx = b[0] - a[0], by = b[1] - a[1], t = clamp(((u - a[0]) * bx + (v - a[1]) * by) / (bx * bx + by * by || 1), 0, 1); m = Math.min(m, Math.hypot(u - a[0] - bx * t, v - a[1] - by * t) - (w + .9) / 2); }
  return m; } 
function cartDrop(u, v) { if (cartGap(u, v) > 0) return null;
  const d0 = Math.hypot(u - PIN.u, v - PIN.v), ok = L => L !== 'water' && L !== 'ob' && L !== 'sand' && L !== 'green';
  for (let r = .5; r <= 12; r += .5) { let best = null; for (let k = 0; k < 32; k++) { const a = k / 32 * 6.283185, cu = u + Math.cos(a) * r, cv = v + Math.sin(a) * r;
      if (cartGap(cu, cv) < .4 || Math.hypot(cu - PIN.u, cv - PIN.v) < d0 - .01 || !ok(lieAt(cu, cv))) continue; const dd = Math.hypot(cu - PIN.u, cv - PIN.v); if (!best || dd < best.dd) best = { u: cu, v: cv, dd }; }
    if (best) return best; }
  return null; }
const PRE_LINE_LIVE = true; 
let PRE_HUSHED = false;
function hushPre() { PRE_HUSHED = false; if (!PRE_LINE_LIVE) return; try { PRE_HUSHED = AV.hushPre(); } catch (e) {} } 
function setupShot(u, v, lie) { hushPre(); caddieCancel(); WSNAP = { ...G.wind }; try { setupShotW(u, v, lie); } finally { WSNAP = null; } }
function setupShotW(u, v, lie) { if (CADDIE_FAST2) { HUD_HOLD++; try { setupShot0(u, v, lie); } finally { HUD_HOLD--; } updateHUD(); return; } setupShot0(u, v, lie); }

function* pfBadG() { if (!G.ball || G.mode === 'putt') return false; const W = l => l === 'water' || l === 'ob';
  yield* ptG(); if (planShot().tree || G.caddieTree) return true;
  const b = G.ball, P = PIN, pd = Math.hypot(P.u - b.u, P.v - b.v) || 1, fu = (P.u - b.u) / pd, fv = (P.v - b.v) / pd; let wetNear = false; 
  for (let s = 0; s <= pd + 15 && !wetNear; s += 3) for (let l = -12; l <= 12; l += 4) { const z = lieAt(b.u + fu * s + fv * l, b.v + fv * s - fu * l); if (W(z)) { wetNear = true; break; } }
  const e1 = yield* caddieEndG(1, 1, !wetNear); if (e1.tree || W(e1.lie) || W(e1.landLie)) return true;
  const L = LIES[G.lie] || {}; if (L.r && G.mode !== 'sand') for (const cf of [1 - .5 * L.r / L.f, 1 - .75 * L.r / L.f, 1 - L.r / L.f]) { const e2 = yield* caddieEndG(cf, 1, !wetNear); if (e2.tree || W(e2.lie) || W(e2.landLie)) return true; }
  const wv = wetNear ? caddieWv() : null; if (wv) { const Z = yield* windEndG(wv); if (Z.tree || Z.wet) return true; }
  return false; }

const CADDIE_FAR = { deg: 55, red: 25, side: 40, pd: 60 }; 
function* caddieFarG() { 
  G.farT = null; if (!CADDIE_FAR || !G.ball || !HOLE || G.modeManual || G.lie === 'tee' || G.lie === 'green' || !['full', 'power', 'punch'].includes(G.mode)) return false; const b = G.ball, pd = pinDist(); if (pd < CADDIE_FAR.pd) return false;
  yield* ptG(); const red = !!planShot().tree || !!G.caddieTree, cs = (G.dir.u * (PIN.u - b.u) + G.dir.v * (PIN.v - b.v)) / pd, side = cs < Math.cos(CADDIE_FAR.deg * Math.PI / 180); if (!red && !side) return false; 
  const L = LIES[G.lie] || {}, rr = L.r ? L.r / L.f : 0, e = yield* caddieEndG(1 - rr / 2, 1, false); yield; const s0 = Math.hypot(PIN.u - e.u, PIN.v - e.v) + (e.lie === 'water' || e.lie === 'ob' ? 60 : TF.PEN[e.lie] ?? 10) + (e.tree || underCrown(e.u, e.v) ? 30 : 0), t = { red, side, s0: Math.round(s0) }; if (side && !red && pd - Math.hypot(PIN.u - e.u, PIN.v - e.v) > G.D * .6) return false; 
  const ok = yield* treeFitG({ s: s0 - (red ? CADDIE_FAR.red : CADDIE_FAR.side) }); G.farT = { ...t, ok, s: treeFitG.s }; return ok; }
const PUNCH_ROLL = { near: 25, pd: 45, min: 6, wet: 7, K: [.92, .84, .76, .68, .6, .52], turn: 5 }; 
function* punchRollG() { 
  const R = PUNCH_ROLL; G.prT = null; if (!R || !G.ball || !HOLE || G.modeManual || G.mode !== 'punch' || G.lie === 'green') return false;
  const b = G.ball, pd = pinDist(), t0 = targetUV(); if (pd < R.pd || Math.hypot(t0.u - PIN.u, t0.v - PIN.v) > R.near) return false;
  const c0 = G.club, D0 = G.D, d0 = { ...G.dir }, F0 = G.Feff, a0 = Math.atan2(d0.u, d0.v), wv = caddieWv(), L = LIES[G.lie] || {}, rr = L.r ? L.r / L.f : 0, V = rr ? [1, 1 - rr / 2, 1 - rr] : [1, .97];
  const put = (c, a, D) => { G.club = c; applyModeTempo(); G.Feff = meterTop(c, 'punch'); G.dir = { u: Math.sin(a), v: Math.cos(a) }; G.D = D; };
  const wetBy = (u, v) => [0, 1, 2, 3, 4, 5, 6, 7].some(k => { const l = lieAt(u + Math.sin(k * .7854) * R.wet, v + Math.cos(k * .7854) * R.wet); return l === 'water' || l === 'ob'; });
  const look = function* (c, a, D, V) { put(c, a, D); let s = 0, wet = 0, tree = 0, m = null; for (const k of V) { G.D = Math.max(D * k, dmin() * .7); yield* psG(); const E = F3.slice ? yield* windEndG(wv) : windEnd(wv); yield; if (!E || E.tree || E.u == null) { tree++; s += 60; continue; } const l = E.wet ? 'water' : lieAt(E.u, E.v); if (l === 'water' || l === 'ob') { wet++; s += 60; } else if (wetBy(E.u, E.v)) wet++; s += Math.hypot(PIN.u - E.u, PIN.v - E.v) + (TF.PEN[l] ?? 10) + (underCrown(E.u, E.v) ? 30 : 0); if (k === V[V.length > 2 ? 1 : 0]) m = E; } put(c, a, D); return { c, a, D, s: s / V.length, wet, tree, m }; };
  let best = null, lat0 = false; const ok = q => !q.wet && !q.tree;
  try { const q0 = yield* look(c0, a0, D0, V); lat0 = !(yield* latHitG(TF.LAT)); const T = []; for (const k of R.K) { const D = D0 * k; for (const c of [c0, c0 + 1, c0 + 2]) { if (c > c0 && !modeAllowed('punch', c)) break; put(c, a0, D); if (D < dmin() - .01) continue; if (D > dmax() + .01) continue; T.push([c, D]); break; } }
    let n = 0; for (const [c, D] of T) { const q = yield* look(c, a0, D, V); if (ok(q) && (!best || q.s < best.s)) { best = q; n = 0; } else if (best && ++n >= 2) break; } 
    if (best) for (const f of [1.04, .96]) { put(best.c, a0, best.D); const D = best.D * f; if (D < dmin() || D > dmax() || D >= D0) continue; const q = yield* look(best.c, a0, D, V); if (ok(q) && q.s < best.s) { best = q; break; } }
    if (best && best.m) { const r = best.m, side = Math.atan2(PIN.u - b.u, PIN.v - b.v) - Math.atan2(r.u - b.u, r.v - b.v), da = clamp(side, -R.turn * Math.PI / 180, R.turn * Math.PI / 180); if (Math.abs(da) > .01) { const q = yield* look(best.c, a0 + da, best.D, V); if (ok(q) && q.s < best.s - 1) best = q; } } 
    if (best && best.s < q0.s - R.min) { const V5 = rr ? [1, 1 - rr * .25, 1 - rr * .5, 1 - rr * .75, 1 - rr] : [1.02, 1, .98, .96, .94], x0 = yield* look(c0, a0, D0, V5), x1 = yield* look(best.c, best.a, best.D, V5); if (!ok(x1) || x1.s > x0.s - R.min) best = null; else { best.s = x1.s; q0.s = x0.s; } } 
    if (best && best.s < q0.s - R.min) { put(best.c, best.a, best.D); yield* psG(); if (!planShot().tree && !(lat0 && (yield* latHitG(TF.LAT))) && !(yield* caddieWetG())) { G.prT = { ok: 1, s0: +q0.s.toFixed(1), s: +best.s.toFixed(1), D0: Math.round(D0), D: Math.round(best.D), c0, c: best.c }; tracerDirty = true; return true; } }
    G.prT = { ok: 0, s0: +q0.s.toFixed(1), s: best && +best.s.toFixed(1) };
  } catch (e) { punchRollG.err = String(e.stack || e); }
  G.club = c0; applyModeTempo(); G.Feff = F0; G.dir = d0; G.D = D0; yield* psG(); return false; }
function* treeFitG(far) {  treeFitG.s = null; if (!G.ball || G.mode === 'putt' || G.mode === 'sand' || G.lie === 'green' || G.lie === 'tee' || G.modeManual) return false;
  const b = G.ball; if (!far && !TREES.some(t => Math.abs(t.u - b.u) < treeExt(t) + TF.NEAR && Math.abs(t.v - b.v) < treeExt(t) + TF.NEAR && Math.hypot(t.u - b.u, t.v - b.v) < treeExt(t) + TF.NEAR)) return false;
  const L = LIES[G.lie] || {}, rr = L.r ? L.r / L.f : 0, V = rr ? [[1 - rr / 2, .96], [1 - rr / 2, 1.04], [1 - rr, 1]] : [[1, .96], [1, 1.04]]; 
  let lat = TF.LAT; const clear = function* () { let red = true; try { yield* ptG(); red = !!planShot().tree; } catch (e) {} yield; if (red) return false; for (const [cf, lm] of V) { const e = yield* caddieEndG(cf, lm, true); yield; if (e.tree) return false; } if (lat && (yield* latHitG(lat))) return false; return true; }; 
  if (!far && !G.caddieTree && (yield* clear())) return false; 
  const m0 = G.mode, c0 = G.club, d0 = { ...G.dir }, D0 = G.D, F0 = G.Feff, ap0 = G.autoPunch, aP = Math.atan2(PIN.u - b.u, PIN.v - b.v), pd = Math.hypot(PIN.u - b.u, PIN.v - b.v), wv = caddieWv();
  const put = (m, c, a, D) => { G.mode = m; G.club = c; applyModeTempo(); G.Feff = meterTop(c, m); G.dir = { u: Math.sin(a), v: Math.cos(a) }; G.D = clamp(D, dmin(), dmax()); };
  const opts = [[m0, c0]]; { let cp = -1; for (let i = 10; i >= 1; i--) if (modeAllowed('punch', i) && modeRange(i, 'punch')[1] >= Math.min(pd, modeRange(1, 'punch')[1])) { cp = i; break; } if (cp < 0) cp = 1; if (!(m0 === 'punch' && c0 === cp)) opts.push(['punch', cp]); const cl = Math.max(1, cp - 2); if (cl !== cp && modeAllowed('punch', cl)) opts.push(['punch', cl]); } 
  const C = []; for (const o of TF.OFF) for (const [m, c] of opts) for (const k of TF.K) { const R = modeRange(c, m), D = Math.max(R[0], Math.min(R[1], pd) * k), adv = Math.min(D, pd) * Math.cos(o * Math.PI / 180); C.push({ m, c, a: aP + o * Math.PI / 180, D, adv: adv - Math.abs(o) * .05 - (m === m0 && c === c0 ? 0 : .5) }); }
  C.sort((x, y) => y.adv - x.adv);
  const RANK = l => TF.PEN[l] ?? 10, held = []; let n = 0;
  for (let pass = 0; pass < 2; pass++) { if (pass) { if (held.length || !lat) break; lat = null; n = 0; put(m0, c0, Math.atan2(d0.u, d0.v), D0); G.Feff = F0; G.autoPunch = ap0; if (!far && !G.caddieTree && (yield* clear())) { G.mode = m0; G.club = c0; applyModeTempo(); G.Feff = F0; G.dir = d0; G.D = D0; G.autoPunch = ap0; return false; } } 
  try { for (const q of C) { if (n++ >= TF.TRY || held.length >= TF.KEEP) break; put(q.m, q.c, q.a, q.D); if (q.D < dmin() - .01) continue; const T = targetUV(), lt = lieAt(T.u, T.v); if (lt === 'water' || lt === 'ob') continue;
      yield* psG(); if (!(yield* clear())) continue; if (yield* caddieWetG()) continue; 
      const e = yield* caddieEndG(1 - rr / 2, 1, false); yield; if (e.tree || e.lie === 'water' || e.lie === 'ob') continue; if (far && e.lie === 'fairway' && !taGood(e.u, e.v, false)) continue; if (far && [6, 12].some(r => [0, 1, 2, 3, 4, 5, 6, 7].some(k => { const l = lieAt(e.u + Math.sin(k * .7854) * r, e.v + Math.cos(k * .7854) * r); return l === 'water' || l === 'ob'; }))) continue;  if (far) { let bad = false; for (const cf of [1, 1 - rr, 1 - rr - .04]) { const x = yield* caddieEndG(cf, 1, false); yield; if (x.tree || x.lie === 'water' || x.lie === 'ob' || Math.hypot(PIN.u - x.u, PIN.v - x.v) > Math.hypot(PIN.u - e.u, PIN.v - e.v) + 35) { bad = true; break; } } if (bad) continue; } 
      if (wv) { const Z = yield* windEndG(wv); yield; if (Z.tree || Z.wet) continue; } 
      const und = underCrown(e.u, e.v), s = Math.hypot(PIN.u - e.u, PIN.v - e.v) + RANK(e.lie) + (und ? 30 : 0); held.push({ ...q, D: G.D, s }); }
  } catch (e) { treeFitG.err = String(e); } }
  if (held.length) treeFitG.s = Math.min(...held.map(x => x.s));
  if (held.length && (!far || treeFitG.s <= far.s)) { const w = held.reduce((x, y) => y.s < x.s ? y : x); put(w.m, w.c, w.a, w.D); if (w.m !== m0 || w.c !== c0) G.autoPunch = w.m === 'punch' && m0 !== 'punch' ? { mode: m0, club: c0 } : ap0; tracerDirty = true; return true; }
  G.mode = m0; G.club = c0; applyModeTempo(); G.Feff = F0; G.dir = d0; G.D = D0; G.autoPunch = ap0; return false; }
const CADDIE_OWN_FWY = true; 
const CADDIE_OWN_FWY_K = { th: 15, thB: 45, n: 5, m: 3.5 }; 
const OF_KEYS = ['ball', 'lie', 'curve', 'spinX', 'height', 'mode', 'club', 'Feff', 'dir', 'D', 'autoPunch', 'caddieTree', 'caddieFl', 'caddieShort', 'caddieLong', 'fitT', 'upReach', 'upReachT', 'fullRun', 'pfT', 'pfMiss', 'cfLoss', 'cfLong', 'cfUp', 'sgRob', 'teePlan', 'h2w', 'puttMax', 'pHold', 'drun']; 
const ofSnap = () => { const o = {}; for (const k of OF_KEYS) o[k] = k in G ? { v: G[k] } : null; return o; };
const ofPut = o => { for (const k of OF_KEYS) { if (o[k]) G[k] = o[k].v; else delete G[k]; } applyModeTempo(); };
const ofVis = () => ({ p: ball.position.clone(), ry: ball.userData.restY, k: ball.userData.k, q: ball.quaternion.clone(), s: ball.scale.clone(), pv: peg.visible, pp: peg.position.clone(), sp: ballShadow.position.clone(), sv: ballShadow.visible }); 
const ofVisPut = o => { ball.position.copy(o.p); ball.userData.restY = o.ry; ball.userData.k = o.k; ball.quaternion.copy(o.q); ball.scale.copy(o.s); peg.visible = o.pv; peg.position.copy(o.pp); ballShadow.position.copy(o.sp); ballShadow.visible = o.sv; };
function* ofLookG(g) { 
  const real = ofSnap(), rv = ofVis(); let hyp = null, hv = null;
  try { for (;;) { if (hyp) { ofPut(hyp); ofVisPut(hv); } const r = g.next(); if (r.done) return r.value; hyp = ofSnap(); hv = ofVis(); ofPut(real); ofVisPut(rv); yield; } }
  finally { ofPut(real); ofVisPut(rv); } }
function* ofNextG(E) { 
  G.ball = { u: E.u, v: E.v }; G.lie = lieAt(E.u, E.v); if (G.lie === 'water' || G.lie === 'ob') return false; G.curve = curveDefault(); G.spinX = 0; G.height = 0; G.autoPunch = null;
  const [m, ci] = yield* autoModeG(); G.mode = m; applyModeTempo(); let i = ci; if (FESCUE && G.lie === 'fescue' && G.mode !== 'putt' && i < FESCUE_LONGEST) i = FESCUE_LONGEST; if (DRIVER_TEE_ONLY && G.mode !== 'putt' && i < 1) i = 1; G.club = i; if (!modeAllowed(G.mode, i)) G.mode = 'full'; applyModeTempo(); G.Feff = meterTop(i, G.mode); if (CLUB_WIND && cwPin()) yield* cwAimG(); else yield* autoAimG();  yield* psG(); yield* ptG(); if (planShot().tree || G.caddieTree) return false; yield;
  const Z = F3.slice ? yield* windEndG(caddieWv()) : windEnd(caddieWv()); yield; if (Z.tree || Z.wet) return false; const l = lieAt(Z.u, Z.v); if (!(l === 'green' || l === 'fringe' || taGood(Z.u, Z.v, false))) return false; 
  if (TF.LAT && G.mode !== 'putt' && (yield* latHitG(TF.LAT))) return false; return !(yield* caddieWetG()); }
function* ownFwyG() { 
  G.ofT = null; if (!CADDIE_OWN_FWY || !G.ball || !HOLE || HOLE.par < 4 || G.modeManual || G.lie === 'tee' || G.lie === 'green' || G.mode !== 'full') return false; 
  const b = G.ball, lo = FESCUE && G.lie === 'fescue' ? FESCUE_LONGEST : DRIVER_TEE_ONLY ? 1 : 0, pd = pinDist(); if (pd <= modeRange(lo, 'full')[1]) return false; 
  const wv = caddieWv(); let E0; try { E0 = F3.slice ? yield* windEndG(wv) : windEnd(wv); } catch (e) { return false; } yield;
  if (!E0.tree && !E0.wet && taGood(E0.u, E0.v, false)) return false; 
  const bad0 = !!(E0.tree || E0.wet), L0 = bad0 ? 1e9 : Math.hypot(PIN.u - E0.u, PIN.v - E0.v), K = CADDIE_OWN_FWY_K, tr = [], s0 = ofSnap(), pc0 = planCache, tc0 = tableCache, f2t = new Map(F2.tab), f2p = new Map(F2.plan); 
  const LI = LIES[G.lie] || {}, rr = LI.r ? LI.r / LI.f : 0, V = rr ? [[1 - rr / 2, .96], [1 - rr / 2, 1.04], [1 - rr, 1]] : [[1, .96], [1, 1.04]]; 
  const safe = function* () { if (G.caddieTree) return 'wtree'; const T = targetUV(), lt = lieAt(T.u, T.v); if (lt === 'water' || lt === 'ob' || underCrown(T.u, T.v)) return 'mark'; yield* ptG(); if (planShot().tree) return 'red'; yield; for (const [cf, lm] of V) { const e = yield* caddieEndG(cf, lm, true); yield; if (e.tree) return 'spread'; } if (TF.LAT && (yield* latHitG(TF.LAT))) return 'lat'; return (yield* caddieWetG()) ? 'wet' : ''; };  
  const near = function* (E) { for (let r = 1.5; r <= 30; r += 1.5) { yield; let bs = null, bd = 1e9; for (let k = 0; k < 24; k++) { const u = E.u + Math.sin(k * .2618) * r, v = E.v + Math.cos(k * .2618) * r; if (!taSafe(u, v, false, K.m)) continue; const d = Math.hypot(u - PIN.u, v - PIN.v); if (d < bd) { bd = d; bs = { u, v }; } } if (bs) return bs; } return null; }; 
  const r1 = x => x == null || x > 1e8 ? null : Math.round(x * 10) / 10, rep = (why, o) => { G.ofT = { ball: b, c0: s0.club.v, m0: s0.mode.v, L0: r1(L0), E0: bad0 ? (E0.tree ? 'tree' : 'wet') : [r1(E0.u), r1(E0.v), lieAt(E0.u, E0.v), taOwn(E0.u, E0.v)], why, tr, ...o }; };
  let got = null, risk = false;
  try { for (let c = lo, n = 0; c < CLUBS.length && n < K.n && !got; c++) { if (!modeAllowed('full', c)) continue; n++;
      G.mode = 'full'; applyModeTempo(); G.autoPunch = null; yield* setClubG(c); if (G.club !== c || G.mode !== 'full') continue; 
      let E = F3.slice ? yield* windEndG(wv) : windEnd(wv); yield;
      if (!E.tree && !E.wet && taCls(E, false) !== 0 && E.lu != null) { const S = yield* near(E); if (S) { const du = E.lu + S.u - E.u - b.u, dv = E.lv + S.v - E.v - b.v, L = Math.hypot(du, dv) || 1; G.dir = { u: du / L, v: dv / L }; G.D = clamp(L, dmin(), dmax()); yield* caddieFitG(false); yield* psG(); E = F3.slice ? yield* windEndG(wv) : windEnd(wv); yield; } } 
      if (E.tree || E.wet) { risk = true; tr.push([c, E.tree ? 'tree' : 'wet']); continue; } if (taCls(E, false) !== 0) { tr.push([c, 'off']); continue; }
      { const why = yield* safe(); if (why) { risk = true; tr.push([c, why]); continue; } }
      got = { c, L: Math.hypot(PIN.u - E.u, PIN.v - E.v), E: [r1(E.u), r1(E.v)] }; }
    if (got) { const gain = got.L - L0, o = { c: got.c, L: r1(got.L), E: got.E, more: r1(gain) };
      if (bad0 || gain <= K.th) { rep(bad0 ? 'oldTrouble' : 'equal', o); tracerDirty = true; return true; } 
      const cs = ofSnap(); let ok = false; try { ok = yield* ofLookG(ofNextG(E0)); } catch (e) { ok = false; } ofPut(cs); placeBall(); 
      if (!ok && gain <= K.thB) { rep('blocked', o); tracerDirty = true; return true; } 
      rep(ok ? 'gainRoute' : 'far', o); }
    else rep(risk ? 'risk' : 'none', {}); 
  } catch (e) { ownFwyG.err = String(e); rep('err', {}); }
  ofPut(s0); placeBall(); planCache = pc0; tableCache = tc0; F2.tab.clear(); for (const [k, v] of f2t) F2.tab.set(k, v); F2.plan.clear(); for (const [k, v] of f2p) F2.plan.set(k, v);
  return false; }
__SP.$235a4287 = () => { if (CADDIE_OWN_FWY) window.__OF = { get t() { return G.ofT; }, get err() { return ownFwyG.err; }, K: CADDIE_OWN_FWY_K };
}; 
function* psAimG() { 
  G.psA = null; const H = psHole(); if (!H || !H.col || !G.ball || G.lie === 'green' || G.mode === 'putt' || G.mode === 'sand' || (G.lie === 'tee' && HOLE.par > 3)) return false;
  const b = G.ball, pu = PIN.u - b.u, pv = PIN.v - b.v, pd = Math.hypot(pu, pv), fu = pu / pd, fv = pv / pd, wv = caddieWv(); if (pd < 25 || pd > 230 || pd > dmax() * 1.25) return false;
  const fin = function* () { yield* psG(); const E = F3.slice ? yield* windEndG(wv) : windEnd(wv); yield; return E; }, lie = E => E.wet ? 'water' : lieAt(E.u, E.v), no = E => !E || E.tree || E.u == null;
  const bad = E => { if (no(E)) return false; const l = lie(E); return l === 'water' || l === 'sand' || (l !== 'green' && ((E.u - PIN.u) * fu + (E.v - PIN.v) * fv < -3 || Math.hypot(E.u - PIN.u, E.v - PIN.v) > 7)); }, sc = E => { if (no(E)) return 99; const l = lie(E); return Math.hypot(E.u - PIN.u, E.v - PIN.v) + (l === 'green' ? 0 : l === 'fringe' ? 4 : l === 'sand' || l === 'water' ? 40 : 15); };
  const m0 = G.mode, c0 = G.club, d0 = { ...G.dir }, D0 = G.D, F0 = G.Feff, put = (m, c, d, D) => { G.mode = m; G.club = c; applyModeTempo(); G.Feff = meterTop(c, m); G.dir = d; G.D = clamp(D, dmin(), dmax()); };
  const both = function* (E) { const D = G.D; G.D = Math.max(dmin(), D * .96); const S = yield* fin(); G.D = D; return sc(E) + .5 * sc(S); }; let best = null, s0 = 0;
  try { const E0 = yield* fin(); if (!bad(E0)) return false; s0 = yield* both(E0); let cf = -1; for (let c = CLUBS.length - 1; c >= 1; c--) if (modeAllowed('full', c) && meterTop(c, 'full') >= pd + 4) { cf = c; break; }
    const O = [[m0, c0]]; for (const [m, c] of [['full', cf], ['full', cf - 1], [m0, c0 - 1], [m0, c0 + 1]]) if (c >= 1 && c < CLUBS.length && modeAllowed(m, c) && !O.some(o => o[0] === m && o[1] === c)) O.push([m, c]);
    for (const [m, c] of O) for (const k of [0, 3, 6, 9, 12, -4, -8]) { put(m, c, { u: fu, v: fv }, pd + k); if (k > 0 && G.D < pd + k - 1.5) continue; const E = yield* fin(); if (bad(E) || no(E)) continue; const s = yield* both(E); if (!best || s < best.s - .5) best = { m, c, D: G.D, s, k }; }
  } catch (e) { psAimG.err = String(e); best = null; }
  if (best && best.s < s0 - 3) { put(best.m, best.c, { u: fu, v: fv }, best.D); yield* psG(); G.caddieShort = G.caddieLong = false; G.psA = { ball: b, c0, m0, ...best, s0 }; return true; }
  G.mode = m0; G.club = c0; applyModeTempo(); G.Feff = F0; G.dir = d0; G.D = D0; yield* psG(); return false; }
function* setupShotG(u, v, lie, pfOff = false) { TT_EP++;  if (CADDIE_FAST5) P5W = 0;  if (PITCH_FIT2) { PF2X = pfOff ? PF2_OFF : PF2; G.pfT = false; } if (CHIP_FIT) G.cfTry = -1;  
  if (TREE_UNSTICK) { G.treeGrace = null; if (lie !== 'tee') { const n = treeFree(u, v); if (n) { u = n.u; v = n.v; if (lie) lie = lieAt(u, v); } } }
  G.ball = { u, v }; G.lie = lie || lieAt(u, v); if (G.lie === 'water') G.lie = 'rough'; if (HUNT2_WIND_RIGHT) G.h2wB = G.ball; 
  G.curve = curveDefault(); G.spinX = 0; G.height = 0; if (CARD_FAST2 && F3.slice) yield;  const [m, ci] = F3.slice ? yield* autoModeG() : autoMode(); G.mode = m; applyModeTempo(); yield* setClubG(ci); if ((CADDIE_ELEV || CADDIE_CARRY) && G.caddieShort && G.club > 0) { if (UP_REACH && G.upReach) yield* upReachG(); else yield* setClubG(G.club - 1); }  else if (CADDIE_CARRY && G.caddieLong && G.club < CLUBS.length - 1 && modeAllowed(G.mode, G.club + 1)) yield* setClubG(G.club + 1);  if (PF2X.club && G.mode === 'pitch' && G.pfMiss != null && Math.abs(G.pfMiss) > PF2.CM) { const c0 = G.club, m0 = G.pfMiss, c1 = c0 + (m0 > 0 ? 1 : -1), L0c = CHIP_FIT ? (G.cfTry = c1, G.cfLoss) : null; if (c1 >= 9 && c1 <= 12 && modeAllowed('pitch', c1)) { yield* setClubG(c1); if (G.mode !== 'pitch' || G.pfMiss == null || Math.abs(G.pfMiss) > Math.abs(m0) - .5 || (G.pfMiss < 0 && G.D >= dmax() - .05) || (L0c != null && (G.cfLoss == null || G.cfLoss > L0c - CF.CM))) yield* setClubG(c0);  } }  if (CHIP_FIT && G.mode === 'pitch' && G.cfLoss != null && G.cfLoss > CF.CL && G.cfLong > 0 && G.cfTry !== G.club + 1 && G.club < 12 && modeAllowed('pitch', G.club + 1)) { const c0 = G.club, L0 = G.cfLoss; yield* setClubG(c0 + 1); if (G.mode !== 'pitch' || G.cfLoss == null || G.cfLoss > L0 - CF.CM) yield* setClubG(c0); }  if (DOWN_RUN && (yield* downRunG())) placeBall();  placeBall(); if (PEACH_SLOPES && (yield* psAimG())) placeBall();  if (TREE_UNSTICK && (yield* treeEscapeG())) placeBall(); const safeMoved = AIM_SAFE && (yield* aimSafeG()); if (safeMoved) placeBall(); G.modeManual = false; G.autoPunch = null; if (AUTO_PUNCH && (yield* autoPunchG())) placeBall(); if (TREE_FIT && (yield* treeFitG())) placeBall(); if (CADDIE_OWN_FWY && (yield* ownFwyG())) placeBall(); if (CADDIE_FAR && (yield* caddieFarG())) placeBall();  if (PUNCH_ROLL && (yield* punchRollG())) placeBall();    if (PITCH_FIT2 && PF2X === PF2 && G.pfT && (yield* pfBadG())) { yield* setupShotG(u, v, lie, true); return; }  G.shortWarn = CADDIE_SHORT_WARN && !safeMoved && !G.autoPunch && shortWarn(); if (HUNT2_WIND_RIGHT) G.h2wB = null; updateHUD(); tracerDirty = true; puttView();
  if (CD_POTS && CD_POTS.face && G.lie === 'sand' && (yield* potOutG())) { placeBall(); updateHUD(); tracerDirty = true; } 
  if (CADDIE_FLOP) yield* caddieFlopG(); 
  if (TEE_FINISH && G.lie === 'tee' && (yield* teeFinishG())) { placeBall(); updateHUD(); tracerDirty = true; }
  if (TEE_TURN && G.lie === 'tee' && (yield* teeTurnG())) { placeBall(); updateHUD(); tracerDirty = true; } 
  if (TREE_MARGIN && G.lie === 'tee' && (yield* treeMarginG())) { placeBall(); updateHUD(); tracerDirty = true; }
  if (TEE_CHUTE && G.lie === 'tee' && (yield* teeChuteG())) { placeBall(); updateHUD(); tracerDirty = true; }
  if (HAZ_AIM && G.lie === 'tee' && (yield* hazAimG())) { placeBall(); updateHUD(); tracerDirty = true; }
  if (H1_AIM && G.lie === 'tee' && (yield* hunt1AimG())) { placeBall(); updateHUD(); tracerDirty = true; }     
}
function setupShot0(u, v, lie) { return runG(setupShotG(u, v, lie)); }

function treeFree(u, v) {
  const y = groundHeight(u, v) + BALL_R, near = TREES.filter(t => Math.abs(t.u - u) < treeExt(t) + 1 && Math.abs(t.v - v) < treeExt(t) + 1);
  const inside = (a, b) => { const yy = groundHeight(a, b) + BALL_R; return near.find(t => treeHit(t, a, b, yy)); };
  const t0 = near.find(t => treeHit(t, u, v, y)); if (!t0) return null;
  const a0 = Math.atan2(u - t0.u, v - t0.v);
  for (let r = .25; r <= treeExt(t0) + 2; r += .25) for (const da of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.14]) {
    const a = a0 + da, cu = u + Math.sin(a) * r, cv = v + Math.cos(a) * r, l = lieAt(cu, cv);
    if (l !== 'water' && l !== 'ob' && !inside(cu, cv)) return { u: cu, v: cv }; }
  return null; }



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
        yield* psG(); const hd = hitD(); yield; if (AIM_SAFE && hd >= ESC && (yield* caddieWetG())) continue; 
        if (!best || hd > best.hd) best = { m, c, a, D: G.D, hd }; if (hd >= ESC) return true; } } return false; };
  let ok = yield* scan();
  if (!ok) { const mine = TREES.filter(t => Math.abs(t.u - b.u) < treeExt(t) + 3 && Math.abs(t.v - b.v) < treeExt(t) + 3 && (Math.hypot(t.u - b.u, t.v - b.v) < 3 || [.25, .45, .65, .85].some(f => crownAt(t, b.u, b.v, (t.gy ?? (t.gy = groundHeight(t.u, t.v))) + t.h * f, 0)))); 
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
function ballAim() { _bAim.u = G.dir.u; _bAim.v = G.dir.v; if (BALL_SKIN !== 'triple') { ball.quaternion.setFromUnitVectors(_UP, _fwd.set(G.dir.u, 0, -G.dir.v).normalize()); return; } const f = _fwd.set(G.dir.u, 0, -G.dir.v).normalize(); _bSide.crossVectors(_UP, f); ball.quaternion.setFromRotationMatrix(_bM.makeBasis(f, _bSide, _UP)); } 
function placeBall() { ballInCup(false); if (FESCUE) fescueAtBall();
  const p = W(G.ball.u, G.ball.v); const onTee = G.lie === 'tee', gh = groundHeight(G.ball.u, G.ball.v);
  ball.position.set(p.x, gh + BALL_R + (onTee ? .07 : 0) - (G.lie === 'rough' ? .03 : G.lie === 'deep' ? .05 : G.lie === 'fescue' ? .062 : G.lie === 'pine' ? .012 : 0) - (G.lie === 'sand' ? .025 : 0), p.z); ball.userData.restY = ball.position.y; ball.userData.k = 1;
  ballAim(); ball.scale.set(1, 1, 1); 
  peg.visible = onTee; peg.position.set(p.x, gh + .05, p.z); ballShadow.position.set(p.x, gh + .012, p.z); ballShadow.visible = true;
}

__SP.lieIcons = () => ({
  tee: `<rect width="42" height="30" fill="#8fd3ff"/><path d="M0 20 Q21 15 42 20 V30 H0Z" fill="#98d85a" stroke="#1d2a1a" stroke-width="1.5"/><path d="M19 22 L21 13 L23 22" fill="${PINK}" stroke="#1d2a1a" stroke-width="1.5"/><circle cx="21" cy="10" r="4" fill="#fff" stroke="#1d2a1a" stroke-width="1.8"/>`,
  fairway: `<rect width="42" height="30" fill="#86c94b"/><path d="M0 8H42M0 16H42M0 24H42" stroke="#93d556" stroke-width="4"/><circle cx="21" cy="17" r="4.5" fill="#fff" stroke="#1d2a1a" stroke-width="1.8"/>`,
  fringe: `<rect width="42" height="30" fill="#8fd255"/><circle cx="21" cy="17" r="4.5" fill="#fff" stroke="#1d2a1a" stroke-width="1.8"/>`,
  deep: `<rect width="42" height="30" fill="#3f7f2c"/><circle cx="21" cy="21" r="4.5" fill="#fff" stroke="#1d2a1a" stroke-width="1.8"/><path d="M5 30 L7 9 M10 30 L13 11 M15 30 L16 13 M19 30 L19 15 M23 30 L24 14 M27 30 L27 10 M31 30 L33 12 M36 30 L38 9" stroke="#1d2a1a" stroke-width="2" stroke-linecap="round"/><path d="M5 30 L7 9 M10 30 L13 11 M23 30 L24 14 M27 30 L27 10 M36 30 L38 9" stroke="#5fae3c" stroke-width="1" stroke-linecap="round"/>`,
  rough: `<rect width="42" height="30" fill="#5fa23d"/><circle cx="21" cy="19" r="4.5" fill="#fff" stroke="#1d2a1a" stroke-width="1.8"/><path d="M8 30 L10 16 M13 30 L16 18 M27 30 L26 15 M31 30 L34 17 M17 30 L18 22 M24 30 L24 22" stroke="#1d2a1a" stroke-width="2" stroke-linecap="round"/><path d="M8 30 L10 16 M13 30 L16 18 M27 30 L26 15 M31 30 L34 17" stroke="#6cbf48" stroke-width="1" stroke-linecap="round"/>`,
  pine: `<rect width="42" height="30" fill="#c08045"/><g fill="none" stroke-linecap="round"><path d="M2 6 L13 9 M6 14 L17 11 M24 4 L35 8 M30 13 L41 10 M3 22 L12 27 M27 21 L38 24 M15 27 L25 28 M9 3 L16 1 M20 9 L26 14" stroke="#7a5222" stroke-width="1.6"/><path d="M4 9 L14 5 M18 6 L27 9 M33 3 L40 7 M1 17 L9 19 M31 17 L38 14 M7 27 L16 23 M23 24 L30 29 M12 19 L8 12" stroke="#f4d08a" stroke-width="1.2"/></g><g transform="rotate(-35 35 24)"><ellipse cx="35" cy="24" rx="3.1" ry="4.4" fill="#6e3f1d" stroke="#1d2a1a" stroke-width="1.2"/><path d="M33.2 23 Q35 21.6 36.8 23 M33.2 25.6 Q35 24.2 36.8 25.6" stroke="#c07d3f" stroke-width=".9" fill="none"/></g><circle cx="20" cy="17" r="4.5" fill="#fff" stroke="#1d2a1a" stroke-width="1.8"/>`,
  fescue: `<rect width="42" height="30" fill="#b9a656"/><path d="M0 22 Q21 19 42 22 V30 H0Z" fill="#6f8a3a"/><circle cx="21" cy="22" r="4.5" fill="#fff" stroke="#1d2a1a" stroke-width="1.8"/><g fill="none" stroke-linecap="round"><path d="M3 30 Q4 16 9 5 M8 30 Q9 18 15 8 M13 30 Q15 20 20 6 M18 30 Q19 21 16 11 M25 30 Q26 18 31 6 M29 30 Q31 19 37 8 M34 30 Q35 20 40 9 M39 30 Q39 22 36 14" stroke="#1d2a1a" stroke-width="2.1"/><path d="M3 30 Q4 16 9 5 M13 30 Q15 20 20 6 M25 30 Q26 18 31 6 M34 30 Q35 20 40 9" stroke="#ecd38c" stroke-width="1.1"/><path d="M8 30 Q9 18 15 8 M18 30 Q19 21 16 11 M29 30 Q31 19 37 8 M39 30 Q39 22 36 14" stroke="#c9a956" stroke-width="1.1"/></g><g fill="#f3e1a4" stroke="#1d2a1a" stroke-width=".7"><ellipse cx="9.5" cy="4.5" rx="1.3" ry="2.4" transform="rotate(25 9.5 4.5)"/><ellipse cx="20.5" cy="5.5" rx="1.3" ry="2.4" transform="rotate(20 20.5 5.5)"/><ellipse cx="31.5" cy="5.5" rx="1.3" ry="2.4" transform="rotate(25 31.5 5.5)"/><ellipse cx="40.3" cy="8.5" rx="1.2" ry="2.2" transform="rotate(30 40.3 8.5)"/></g>`, 
  sand: `<rect width="42" height="30" fill="#f5dc93"/><g fill="#c9a24e"><circle cx="8" cy="8" r="1"/><circle cx="33" cy="6" r="1"/><circle cx="12" cy="24" r="1"/><circle cx="35" cy="22" r="1"/><circle cx="26" cy="12" r="1"/></g><circle cx="21" cy="19" r="4.5" fill="#fff" stroke="#1d2a1a" stroke-width="1.8"/>`,
  green: `<rect width="42" height="30" fill="#a9ea6d"/><path d="M26 25 V5" stroke="#1d2a1a" stroke-width="1.8"/><path d="M26 5 L36 9 L26 13Z" fill="${SUN}" stroke="#1d2a1a" stroke-width="1.5"/><ellipse cx="26" cy="25" rx="3" ry="1.4" fill="#1d2a1a"/><circle cx="13" cy="21" r="3.5" fill="#fff" stroke="#1d2a1a" stroke-width="1.6"/>`
});
const HUD_BALL = true;
 __SP.$d067291a = () => { if (HUD_BALL) { const ballSvg = (cx, cy, r, w) => { const q = x => Math.sqrt(Math.max(0, r * r - x * x)), f = n => +n.toFixed(2), band = (x0, x1, c) => `<rect x="${f(cx + x0 * r)}" y="${f(cy - q(Math.max(Math.abs(x0), Math.abs(x1)) * r))}" width="${f((x1 - x0) * r)}" height="${f(2 * q(Math.max(Math.abs(x0), Math.abs(x1)) * r))}" fill="${c}"/>`; return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff"/>${band(-.1, .1, '#1d2a1a')}${band(-.5, -.32, '#ff4f9a')}${band(.32, .5, '#ff4f9a')}<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#1d2a1a" stroke-width="${w}"/>`; }; for (const k in lieIcons) lieIcons[k] = lieIcons[k].replace(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)" fill="#fff" stroke="#1d2a1a" stroke-width="([\d.]+)"\/>/g, (m, x, y, r, w) => ballSvg(+x, +y, +(r * 1.1).toFixed(2), +w)); lieIcons.tee = lieIcons.tee.replace(`<path d="M19 22 L21 13 L23 22" fill="${PINK}"`, '<path d="M19 22 L21 13 L23 22" fill="#fff"'); }
}; 
let handTO;
__SP.HP = () => ({ r: document.getElementById('hpR'), l: document.getElementById('hpL'), rf: document.getElementById('hpRF'), lf: document.getElementById('hpLF') });
function setHand(open) {
  
  
  const L = G.lefty;
  if (open) { clearTimeout(handTO); HP.rf.classList.toggle('on', !L); HP.lf.classList.toggle('on', L); handTO = setTimeout(() => { HP.rf.classList.remove('on'); HP.lf.classList.remove('on'); }, 1700); }
  HP.r.classList.toggle('on', !L); HP.l.classList.toggle('on', L);
}
function setDistLbl(t, later) {
  const el = $('#distLbl'), tt = $('#distLblT'); if (t != null) { if (tt.textContent === t) return; tt.textContent = t; } el.style.fontSize = '';  if (later && STRIKE_FAST) { DL_LATER = true; return; } DL_LATER = false; 
  if (HUD_FAST) { const k = ['L', el.innerHTML, el.style.paddingLeft, HUDW && HUDW.d === el.parentNode ? HUDW.dw : el.parentNode.clientWidth, innerWidth, innerHeight, devicePixelRatio, document.fonts.status].join('|'); let fs = FIT_C.get(k); 
    if (fs === undefined) { const fits = f => { el.style.fontSize = f === 17 ? '' : f + 'px'; return !(el.scrollWidth > el.parentNode.clientWidth + 1); }; 
      if (fits(17)) fs = 17; else { let lo = 12, hi = 16; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (m > 12 && fits(m)) lo = m; else hi = m - 1; } fs = lo; } FIT_C.set(k, fs); if (FIT_C.size > 400) FIT_C.clear(); }
    el.style.fontSize = fs === 17 ? '' : fs + 'px'; return; }
  let fs = 17; while (fs > 12 && el.scrollWidth > el.parentNode.clientWidth + 1) { fs -= 1; el.style.fontSize = fs + 'px'; }
}

function fitLieSlope(later) { const el = $('#lieSlope'); el.style.fontSize = ''; if (!el.textContent) { LS_LATER = false; return; } if ((later || HUD_LATER) && HUD_FAST3) { LS_LATER = true; return; } LS_LATER = false;  const max = (HUDW && HUDW.l === $('#lie') ? HUDW.lw : $('#lie').clientWidth) - 12; let f = 11;
  if (HUD_FAST) { const k = ['S', el.innerHTML, max, innerWidth, innerHeight, devicePixelRatio, document.fonts.status].join('|'), c = FIT_C.get(k); if (c !== undefined) { if (c !== 11) el.style.fontSize = c + 'px'; return; } 
    while (el.scrollWidth > max && f > 8.5) { f -= .5; el.style.fontSize = f + 'px'; } FIT_C.set(k, f); return; }
  while (el.scrollWidth > max && f > 8.5) { f -= .5; el.style.fontSize = f + 'px'; } }
let HUD_HOLD = 0; 
function runG(g) { if (F3.lazy) return plRun(() => { let r; while (!(r = g.next()).done); return r.value; }); let r; while (!(r = g.next()).done); return r.value; }  

const CADDIE_SLICE = true;
const CJ = { g: null };
let WSNAP = null; 
const CJ_END = {};
function* cjEndG(g) { yield* g; if (F4.end) { if (PT_PL && PT_PL.lz) { if (CADDIE_FAST5) yield* plForceG(PT_PL, true); else void PT_PL.ptree; yield; } if (planCache && planCache.lz && G.mode !== 'putt') { if (CADDIE_FAST5) yield* plForceG(planCache, true); else void planCache.tree; yield; } } yield CJ_END; }  
function caddieStep(ms, free = 0) { if (!CJ.g) return; if (CJ.wait && ms < 1e8) { CJ.wait = false; return; }  const t0 = performance.now(); let n = 0, tp = t0, el = 0; try { do { const r = CJ.g.next(); if (r.done) { caddieDone(); return; } if (r.value === CJ_END && n && ms < 1e8) return; n++; const t = performance.now(); el = t - t0; if (free) { CJ.mx = Math.max(CJ.mx || 0, t - tp); tp = t; } } while (el < ms || (free > ms && el + (AIM_NOSYNC && AIMQ.rush ? 0 : CJ.mx) < free));  }  catch (e) { CJ.g = null; WSNAP = null; HUD_HOLD--; cjLazyEnd(); console.error(e); } }
function cjLazyEnd() { if (F3.lazy && PL_LAZY > 0 && --PL_LAZY === 0) plSettle(); } 
function caddieDone() { CJ.g = null; WSNAP = null; HUD_HOLD--; cjLazyEnd(); if (HUD_FAST3 && STRIKE_FAST) { HUD_LATER = true; try { updateHUD(); } finally { HUD_LATER = false; } } else updateHUD(); tracerDirty = true;  if (G.view !== 'flight' && !(typeof FLY === 'object' && FLY.on) && !(HOME_CADDIE_SLICE && MENU.on)) tracer.visible = tracerInk.visible = rings.visible = true;  try { previewRetarget(); } catch (e) { console.error(e); } if (CJ.after) { const f = CJ.after; CJ.after = null; try { f(); } catch (e) { console.error(e); } }  if (AIM_NOSYNC) { AIMQ.rush = false; if (AIMQ.g) { const g = AIMQ.g; AIMQ.g = null; if (G.view === 'aim' || G.view === 'swing') try { dragTarget({ g }); } catch (e) { console.error(e); } } }  }
function cadFree() { if (!CADDIE_FREE || FLY.on || MENU.on || INTRO.on || G.view === 'flight' || !$('#result').hidden) return 0; if (AIM_NOSYNC && AIMQ.rush) { let iv = 1000 / 60; try { iv = HOLESYS.fb.iv; } catch (e) {} return Math.max(HOLESYS.cadB(), AIM_NOSYNC.k * iv); }  return HOLESYS.cadB(); } 
const PICKCAM_SLICE = { ms: 1.5, by: .2 }; 
const AIM_NOSYNC = { k: .9 }; 
const AIMQ = { g: null, rush: false }; 
function caddieSync() { if (CJ.g) caddieStep(1e9); } 
function caddieCancel() { CJ.after = null;  if (CJ.g) { try { CJ.g.return(); } catch (e) {} CJ.g = null; WSNAP = null; HUD_HOLD--; cjLazyEnd(); } } 
function setupShotSliced(u, v, lie, first = 6) { if (!(CADDIE_FAST2 && CADDIE_SLICE)) { setupShot(u, v, lie); return; }  hushPre(); caddieCancel(); if (AIM_NOSYNC) { AIMQ.g = null; AIMQ.rush = false; }  HUD_HOLD++; if (F3.lazy) PL_LAZY++; WSNAP = { ...G.wind }; if (CADDIE_FREE) CJ.mx = (CJ.mx || 0) * .75;  CJ.g = F3.slice ? cjEndG(setupShotG(u, v, lie)) : setupShotG(u, v, lie); tracer.visible = tracerInk.visible = rings.visible = false; CJ.wait = false; caddieStep(first); if (CARD_FAST && first === 0 && CJ.g) CJ.wait = true; }
