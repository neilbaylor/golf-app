# v1.38 CHIP_FLY + TPTV_MID (Neil 17 Dec: "Let's get rid of the mid-hole TPTV updates and instead Chip can say those things
# on the next hole flyover. Aka let's give Chip more lines, especially about other players, and remove the TPTV updates mid hole").
#   TPTV_MID = false: the mid-hole TPTV ticker (and its sting, SND.tptv) is off; the code stays (true = as v1.37).
#   CHIP_FLY: Chip's fly-over line is about the hole just finished (Neil, on the samples: "He should still talk about you the
#     most but not always about you"). About 60% lead with you: your hole (eagle, birdie, bounce-back, par, bogey, double), a run
#     (birdies, pars, bogeys, a hot 5 holes), a climb or a slide, where you stand (leading / tied / back, the golfer just ahead or
#     behind), or his v1.36 line now and then (not the same one twice in a round). The rest lead with the field's news (a new
#     leader, a tie at the top, a lead stretched, a leader's bogey, eagles, birdie runs, doubles, climbs and slides, who's in
#     the clubhouse, who passed or caught you; a quiet word on the leader or your chaser when nothing moved), mostly with a short
#     tag about you. Big field news (a new leader, an eagle) wins half the time even on "your" turn; never the same subject three
#     fly-overs running. Facts come from the same board the card shows (board(): the field's holes drawn when the event started,
#     each group as far round as its tee time). News is only the hole just played: a hole with no fly-over (a jump, a fly-over
#     seen already, the day's first hole, the playoff) drops it. No template twice in a round; lines <= CHIP_FLY.max letters
#     (3 lines on the card). null = Chip's v1.36 lines only.
#   (Tour only: the fly-over card is tour-only (liveOk); multiplayer never sees it.)
import re
def edit(p, a, b):
    s = open(p).read()
    if b in s: return
    assert s.count(a) == 1, (p, a[:60])
    open(p, 'w').write(s.replace(a, b))
P = 'src/js/season.js'

# 1. the ticker off mid-hole (kept: TPTV_MID = true brings it back; the test handle SEASON.tk still shows one)
edit(P, "const TPTV_C = { ms: 2750, yds: 40 };",
        "const TPTV_MID = false; /* v1.38 (Neil 17 Dec: \"remove the TPTV updates mid hole\"): no mid-hole ticker (nor its sting); Chip says the news on the next fly-over (CHIP_FLY). true = as v1.37 */\nconst TPTV_C = { ms: 2750, yds: 40 };")
edit(P, "function ticker(before) { if (!TPTV_ON) return;", "function ticker(before) { if (!TPTV_ON || !TPTV_MID) return;")

# 2. chipSays can be given the day's progress (the sample / tests); the game passes nothing (myToday())
edit(P, "function chipSays(R) { const me = R.find(r => r.me)", "function chipSays(R, T = myToday()) { const me = R.find(r => r.me)")
edit(P, "  if (myToday().m === 0) return S.live.day === 1 ? `Here we go!", "  if (T.m === 0) return S.live.day === 1 ? `Here we go!")
edit(P, "done = (S.live.day - 1) * n + myToday().m,", "done = (S.live.day - 1) * n + T.m,")
edit(P, "stage = fr < .35 ? 0 : fr < .7 ? 1 : 2, left = n - myToday().m;", "stage = fr < .35 ? 0 : fr < .7 ? 1 : 2, left = n - T.m;")

# 3. the fly-over card asks chipFly
edit(P, "flyType(c, chipSays(R), FLY_IN_MS);", "flyType(c, CHIP_FLY ? chipFly(R) : chipSays(R), FLY_IN_MS);")

JS = r"""
const CHIP_FLY = { max: 96, two: 34, quiet: .5, me: .95, big: .6, old: .2, tag: .7 }; /* v1.38 CHIP_FLY (Neil 17 Dec: "instead Chip can say those things on the next hole flyover ... give Chip more lines, especially about other players"; on the samples: "He should still talk about you the most but not always about you"): his fly-over line is about what happened on the hole just finished. Most lead with you (your hole, a streak, a climb or a slide, your gap to the lead or to whoever's near you, his v1.36 line now and then: old); the rest lead with the field's news (a new leader, an eagle, a double, a big climb, a finish), often with a short tag about you. me: the chance it's about you when there's news out there too; big: that chance when the field's news is big (a new leader, an eagle) and yours isn't; never the same subject three fly-overs running. max: letters at most (the card's footer, 3 lines); two: the least a second field item scores; quiet: a line on the leader when the field's quiet and it's the field's turn; tag: the chance of a short tag about you after a line. null = his v1.36 lines only */
let chipM = null, chipSimM = null; /* the round's memory: { key, m, d (your day at the last fly-over), used (templates said), about (golfer: the hole he was last news), hk, line } */
const chAt = s => s === 0 ? 'at even par' : 'at ' + tp(s), chNow = s => s === 0 ? 'even par' : tp(s), chTo = s => s === 0 ? 'back to even' : 'to ' + tp(s), chDn = s => s === 0 ? 'to even par' : 'to ' + tp(s), chPl = r => r.pos === 1 ? (r.lbl.startsWith('T') ? 'a share of the lead' : 'the lead') : r.lbl.startsWith('T') ? 'a tie for ' + ord(r.pos) : ord(r.pos), chN = k => ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][k] || String(k), chCap = s => s.charAt(0).toUpperCase() + s.slice(1), chIn = r => r.pos > 1 && r.lbl.startsWith('T') ? 'in ' + chPl(r) : chPl(r);
const CHIP_T = { /* x: W (the golfer's name), he, s (total), r (row), k, wd (a double...), O (who he caught), N (your name), today */
  lnew: [x => `${x.W} takes the lead ${chAt(x.s)}!`, x => `New leader! It's ${x.W}, ${chAt(x.s)}.`, x => `${x.W} moves to the top of the board ${chAt(x.s)}.`, x => `Look who's out front. It's ${x.W}, ${chAt(x.s)}!`, x => `${x.W} grabs the lead ${chAt(x.s)}. Here we go!`, x => `There's a new name on top: ${x.W}, ${chAt(x.s)}.`],
  lpassme: [x => `${x.W} passes ${x.N} for the lead!`, x => `${x.W} jumps past ${x.N}. New leader ${chAt(x.s)}.`, x => `${x.W} takes the lead away from ${x.N}!`, x => `${x.N} loses the top spot. ${x.W} leads ${chAt(x.s)}.`],
  lnewx: [x => `${chCap(x.how)} for ${x.W}, and ${x.he} takes the lead ${chAt(x.s)}!`, x => `${x.W} grabs the lead with ${x.how}!`, x => x.me0 ? `${chCap(x.how)} for ${x.W}! ${chCap(x.he)} passes ${x.N} for the lead.` : `${chCap(x.how)}, and ${x.W} is your new leader ${chAt(x.s)}.`],
  ltie2: [x => `${x.W} catches ${x.O} at the top!`, x => `It's a tie for the lead: ${x.W} and ${x.O}, ${chAt(x.s)}.`, x => `${x.W} pulls level with ${x.O} for the lead.`, x => `${x.W} draws even with ${x.O}. We have a tie at the top!`],
  ltie3: [x => `${x.W} makes it a ${chN(x.k)}-way tie for the lead!`, x => `A ${chN(x.k)}-way tie at the top, ${chAt(x.s)}!`, x => `${x.W} joins the crowd at the top. ${chCap(chN(x.k))} tied ${chAt(x.s)}.`],
  lext: [x => `${x.W} pulls ${x.k} clear of the field.`, x => `${x.W} stretches the lead to ${x.k}.`, x => `${x.W} won't slow down. ${x.k} clear now.`, x => `${x.W} adds to the lead. ${x.k} clear ${chAt(x.s)}.`, x => x.k >= 3 ? `${x.W} is starting to run away with it. ${x.k} clear!` : null],
  lbog: [x => x.open ? `A bogey for ${x.W}! The door's open.` : `A rare bogey for ${x.W}. Still ${x.k} clear.`, x => `${x.W} drops a shot at the top, ${chAt(x.s)} now.`, x => x.open ? `${x.W} slips! The lead is up for grabs.` : null, x => `${x.W} gives one back. ${chCap(chAt(x.s))} now.`],
  llost: [x => `A bogey costs ${x.W} the lead.`, x => `${x.W} drops a shot and loses the top spot.`, x => `${x.W} bogeys and slips off the top.`],
  alb: [x => `An albatross for ${x.W}! You don't see that every day.`, x => `Albatross! ${x.W} just did something special.`],
  eagle: [x => `Eagle for ${x.W}! ${chCap(x.he)}'s ${chAt(x.s)} now.`, x => `${x.W} makes eagle! What a hole.`, x => `Wow, an eagle for ${x.W}. Up to ${chPl(x.r)}.`, x => `Big eagle for ${x.W}. That'll get the crowd going!`, x => `${x.W} eagles and jumps to ${chPl(x.r)}!`],
  run3: [x => `${x.W} has ${chN(x.k)} birdies in a row!`, x => `${x.W} is on fire: ${chN(x.k)} straight birdies.`, x => `Another one! That's ${chN(x.k)} in a row for ${x.W}.`, x => `${x.W} can't miss. ${chCap(chN(x.k))} birdies running!`, x => `${chCap(chN(x.k))} straight birdies for ${x.W}. ${chCap(x.he)}'s ${chAt(x.s)}.`],
  run2: [x => `Back-to-back birdies for ${x.W}.`, x => `${x.W} birdies again. ${chCap(x.he)}'s ${chAt(x.s)}.`, x => `Two in a row for ${x.W}!`, x => `${x.W} is rolling. Two straight birdies.`, x => `${x.W} makes it back-to-back birdies, ${chAt(x.s)}.`],
  bird: [x => `${x.W} birdies to get ${chTo(x.s)}.`, x => `A birdie for ${x.W}, ${chAt(x.s)} now.`, x => `${x.W} picks up a shot, up to ${chPl(x.r)}.`, x => `${x.W} rolls in a birdie. ${chCap(chPl(x.r))} now.`, x => `Birdie for ${x.W}! ${chCap(x.he)}'s ${chAt(x.s)}.`, x => `${x.W} keeps it going with a birdie.`],
  hot: [x => `${x.W} is ${x.k} under over the last 5.`, x => `Nobody's hotter than ${x.W}: ${x.k} under in 5 holes.`, x => `${x.W} is heating up. ${x.k} under in the last 5.`, x => `Keep an eye on ${x.W}. ${x.k} under over the last 5!`],
  big: [x => `Ouch. ${chCap(x.wd)} for ${x.W}.`, x => `A tough hole for ${x.W}: ${x.wd}.`, x => `${x.W} makes ${x.wd} and slides ${chDn(x.s)}.`, x => `That one got away from ${x.W}. ${chCap(x.wd)}.`, x => `${x.W} will want that one back. ${chCap(x.wd)}.`],
  brun: [x => `Back-to-back bogeys for ${x.W}.`, x => `${x.W} has dropped shots on ${chN(x.k)} straight holes.`, x => `A rough patch for ${x.W}: ${chN(x.k)} bogeys in a row.`],
  bog3: [x => `${x.W} drops a shot, ${chAt(x.s)} now.`, x => `A bogey for ${x.W}. ${chCap(x.he)}'s ${chAt(x.s)}.`, x => `${x.W} gives one back, ${chAt(x.s)}.`, x => `A slip from ${x.W}. Down to ${chPl(x.r)}.`],
  cold: [x => `A rough stretch for ${x.W}: ${x.k} over in 5.`, x => `${x.W} has dropped ${x.k} shots in 5 holes.`, x => `${x.W} needs a birdie. ${x.k} over the last 5.`],
  up: [x => `${x.W} is flying up the board. Up to ${chPl(x.r)}.`, x => `${x.W} climbs ${x.k} spots to ${chPl(x.r)}.`, x => `Here comes ${x.W}! Up to ${chPl(x.r)}.`, x => `${x.W} is on the move, up ${x.k} places.`],
  down: [x => `${x.W} slides to ${chPl(x.r)}.`, x => `${x.W} drops ${x.k} spots, down to ${chPl(x.r)}.`, x => `A tough stretch for ${x.W}. Down to ${chPl(x.r)}.`],
  clubL: [x => `${x.W} posts ${chNow(x.s)}. That's the number to beat.`, x => `${x.W} is in the clubhouse with the lead, ${chAt(x.s)}.`, x => `${x.W} signs for ${chNow(x.s)}. Who can catch that?`],
  club: [x => `${x.W} is in the clubhouse ${chAt(x.s)}.`, x => `${x.W} finishes up ${chAt(x.s)}.`, x => x.day === 1 ? `${x.W} wraps up Day 1 ${chAt(x.s)}.` : x.today !== x.s ? `${x.W} shoots ${chNow(x.today)} today, ${chNow(x.s)} for the week.` : `${x.W} signs for ${chNow(x.s)}.`],
  passme: [x => `${x.W} slips past ${x.N} into ${chPl(x.r)}.`, x => `${x.W} jumps ahead of ${x.N}, ${chAt(x.s)}.`, x => `${x.W} moves past ${x.N}, up to ${chPl(x.r)}.`],
  tieme: [x => `${x.W} is tied with ${x.N} ${chAt(x.s)}.`, x => `${x.W} pulls level with ${x.N}.`, x => `${x.N} and ${x.W}, both ${chAt(x.s)}. Game on!`],
  chase: [x => `${x.W} is ${x.k} back of ${x.N} now.`, x => `${x.W} won't go away. Just ${x.k} back of ${x.N}.`, x => `${x.W} is closing in, ${x.k} back.`],
  mlead: [x => `${x.N} takes the lead ${chAt(x.s)}!`, x => `${x.N} goes to the top of the board!`, x => `${x.N} is your new leader, ${chAt(x.s)}.`],
  mtie: [x => `${x.N} joins the lead ${chAt(x.s)}.`, x => `${x.N} has a share of the lead now!`],
  mtop3: [x => `${x.N} climbs into ${chPl(x.r)}.`, x => `${x.N} moves up to ${chPl(x.r)}. Nice.`],
  y_eagle: [x => `Eagle! ${x.N} is ${chAt(x.s)}. That's how you do it.`, x => `What a hole from ${x.N}! Eagle, and up to ${chPl(x.r)}.`, x => `${x.N} makes eagle! The crowd loved that one.`, x => `Eagle for ${x.N}. Now we're talking!`, x => `${x.N} eagles, and the board just got interesting.`],
  y_bird: [x => `Nice birdie, ${x.N}. ${chCap(chAt(x.s))} now.`, x => `A birdie for ${x.N}. That'll feel good.`, x => `${x.N} birdies and moves ${chTo(x.s)}.`, x => `Good birdie from ${x.N}. Keep that putter warm.`, x => `${x.N} rolls one in for birdie!`, x => `Birdie, ${x.N}! That's the stuff.`, x => `${x.N} picks up a shot. Lovely.`],
  y_brun: [x => `${x.N} has ${chN(x.k)} birdies in a row. Stay hot!`, x => x.k === 2 ? `Back-to-back birdies for ${x.N}. ${chCap(x.he)}'s rolling!` : null, x => `${x.N} can't miss right now. ${chCap(chN(x.k))} straight birdies!`, x => `${chCap(chN(x.k))} in a row for ${x.N}. Keep it going!`],
  y_bounce: [x => `${x.N} bounces right back with a birdie!`, x => `Bogey, then birdie. ${x.N} answers right away.`, x => `That's the response we wanted. Birdie for ${x.N}.`],
  y_par: [x => `Solid par for ${x.N}.`, x => `A steady par. ${x.N} stays ${chAt(x.s)}.`, x => `${x.N} takes the par and moves on.`, x => `Par for ${x.N}. Nothing wrong with that.`, x => `${x.N} grinds out a par.`, x => `Another par on the card for ${x.N}.`, x => `${x.N} keeps it clean with a par.`],
  y_parrun: [x => `${chCap(chN(x.k))} pars in a row for ${x.N}. Steady stuff.`, x => `${x.N} is a machine out there. ${chCap(chN(x.k))} straight pars.`, x => `Par after par for ${x.N}. A birdie's coming.`],
  y_bog: [x => `A bogey for ${x.N}. Shake it off.`, x => x.left > 3 ? `${x.N} drops one. Plenty of golf left.` : null, x => `${x.N} gives one back. ${chCap(chAt(x.s))} now.`, x => `Bogey for ${x.N}. Time to bounce back.`, x => `That one stung. ${x.N} drops ${chDn(x.s)}.`, x => `${x.N} slips a shot. Next hole, fresh start.`],
  y_bogrun: [x => `${chCap(chN(x.k))} bogeys in a row for ${x.N}. Time to stop the slide.`, x => `A rough patch for ${x.N}. Let's steady the ship.`, x => `${x.N} needs a good hole now. That's ${chN(x.k)} bogeys running.`],
  y_dbl: [x => `Ouch. ${chCap(x.wd)} for ${x.N}. Deep breath.`, x => `${x.N} will want that one back.`, x => `A tough hole for ${x.N}: ${x.wd}. Shake it off.`, x => x.left > 3 ? `${x.N} makes ${x.wd}. Plenty of time to get it back.` : null],
  y_hot: [x => `${x.N} is ${x.k} under over the last 5. Heating up!`, x => `Nobody's hotter than ${x.N} right now. ${x.k} under in 5.`, x => `${x.N} is on a heater: ${x.k} under over the last 5 holes.`],
  y_climb: [x => `${x.N} climbs ${x.k} spots to ${chPl(x.r)}.`, x => `Up the board goes ${x.N}. ${chCap(chPl(x.r))} now.`, x => `${x.N} is on the move, up to ${chPl(x.r)}.`, x => `Look at ${x.N} go. Up ${x.k} places!`],
  y_slide: [x => `${x.N} slips to ${chPl(x.r)}. Still time.`, x => `${x.N} drops to ${chPl(x.r)}. A birdie would help.`, x => `Down to ${chPl(x.r)} for ${x.N}. Time to regroup.`],
  y_lead: [x => `${x.N} leads by ${x.k}. ${x.B} is the closest.`, x => `${x.N} is still on top, ${x.k} clear of ${x.B}.`, x => `${x.k} clear for ${x.N}. ${x.B} is the one chasing.`, x => `Front-runner ${x.N}, ${x.k} ahead. Can ${x.he} keep it up?`, x => x.left >= 2 ? `${x.N} has the lead. ${chCap(chN(x.left))} holes to protect it.` : null],
  y_tie: [x => `${x.N} shares the lead with ${x.O}.`, x => `${x.N} and ${x.O}, tied at the top. This is fun!`, x => `Neck and neck: ${x.N} and ${x.O}, both ${chAt(x.s)}.`],
  y_back: [x => `${x.N} is ${x.k} back of ${x.L}.`, x => x.k >= 2 ? `${x.k} shots between ${x.N} and ${x.L}.` : null, x => `${x.N} sits ${chIn(x.r)}, ${x.k} back.`, x => `${x.L} leads. ${x.N} is ${x.k} back and hunting.`, x => `Chasing ${x.L}: ${x.N} is ${x.k} back.`, x => x.left >= 2 && x.k >= 2 && x.left <= 9 && x.k <= x.left ? `${x.N} has ${chN(x.left)} holes to find ${x.k} shots on ${x.L}.` : null, x => x.A ? `${x.A} is just 1 ahead of ${x.N}.` : null, x => x.Bn ? `Watch your back, ${x.N}. ${x.Bn} is 1 behind.` : null],
  qchase: [x => `${x.W} is the closest chaser, ${x.k} back.`, x => `Keep an eye on ${x.W}, ${x.k} back.`, x => `${x.W} is still hanging around, ${x.k} back.`, x => `${x.W} leads the chase, ${x.k} back.`, x => `${x.W} is ${x.k} back and waiting for a slip.`],
  qtie: [x => `${x.W} is right there with ${x.N} at the top.`, x => `${x.W} won't let go. Still tied with ${x.N}.`, x => `Still all square at the top: ${x.N} and ${x.W}.`, x => `${x.W} is matching ${x.N} shot for shot.`, x => `Nobody's giving an inch. ${x.W} and ${x.N}, still tied.`],
  qtop: [x => x.k === 2 ? `${x.W} and ${x.O} still share the lead, ${chAt(x.s)}.` : `Still a ${chN(x.k)}-way tie at the top, ${chAt(x.s)}.`, x => x.k === 2 ? `Still a tie at the top: ${x.W} and ${x.O}.` : `${x.W} and ${chN(x.k - 1)} others still share the lead.`, x => x.k === 2 ? `${x.W} and ${x.O}, still level at the top.` : `${chCap(chN(x.k))} golfers still tied for the lead.`],
  quiet: [x => `Quiet hole out there. ${x.W} still leads ${chAt(x.s)}.`, x => `No change at the top. ${x.W} holds on ${chAt(x.s)}.`, x => `${x.W} is still the one to catch, ${chAt(x.s)}.`, x => `${x.W} is still out front ${chAt(x.s)}.`, x => `${x.W} still leads. Nobody's blinked yet.`, x => `Still ${x.W} on top, ${chAt(x.s)}.`, x => `${x.W} is keeping everyone at arm's length.`, x => `Nothing changes up top. It's still ${x.W}.`] };
const CHIP_KG = { y_hot: 's', y_brun: 's', y_climb: 'm', y_slide: 'm', y_parrun: 'p', y_lead: 'st', y_tie: 'st', y_back: 'st', hot: 's', run2: 's', run3: 's', cold: 'c', brun: 'c', up: 'm', down: 'm', passme: 'y', tieme: 'y', bird: 'b', bog3: 'b' }; /* kinds of news: one of a kind on a golfer per 3 holes */
function chipEvents(day, R0, R1, m = 9) { /* what moved on the board between R0 (your last fly-over) and R1 (now), each { k: template set, w, p: how big, x } */
  const F = S.f, n = F.n, E = [], A = {}, N = S.name; R0.forEach(r => { A[r.w] = r; }); const me0 = A[S.who], me1 = R1.find(r => r.me), top = R => R.filter(r => r.tot === R[0].tot), T0 = top(R0), T1 = top(R1), L0 = R0[0], L1 = R1[0];
  const X = (r, o) => ({ W: nm(r.w), he: PRN(r.w).s, s: r.tot, r, N, day, today: r.today, ...o }), add = (k, r, p, o) => E.push({ k, w: r.w, p, x: X(r, o) });
  if (T1.length === 1 && !L1.me && !(T0.length === 1 && L0.w === L1.w)) { const was = T0.some(r => r.me) && T0.length <= 3; add(was ? 'lpassme' : 'lnew', L1, was ? 100 : 98); } /* (you lost it: you led, or shared it with one or two; not the whole field level at the start) */
  else if (T1.length > 1 && !(T1.length === T0.length && L0.tot === L1.tot)) { const nw = T1.filter(r => !r.me && !T0.some(q => q.w === r.w) && r.tot < A[r.w].tot); /* (the one who climbed into it; a leader's bogey into a tie is lbog's) */ if (nw.length === 1) { const o = T1.filter(r => r !== nw[0]); add(T1.length === 2 ? 'ltie2' : 'ltie3', nw[0], T1.some(r => r.me) ? 92 : 88, { O: nm(o[0].w), k: T1.length }); } }
  else if (T1.length === 1 && !L1.me && T0.length === 1 && L0.w === L1.w) { const g1 = R1[1].tot - L1.tot, g0 = R0[1].tot - L0.tot; if (g1 > g0 && g1 >= 2) add('lext', L1, 56 + 4 * g1, { k: g1 }); }
  if (T1.length === 1 && L1.me && !(T0.length === 1 && L0.me)) add('mlead', me1, 80); else if (T1.length > 1 && T1.includes(me1) && !T0.includes(me0)) add('mtie', me1, 70); else if (me1.pos <= 3 && me0.pos > 3 && me1.pos > 1) add('mtop3', me1, 44);
  if (T1.length === 1 && L1.me && T0.length === 1 && L0.me) { const g1 = R1[1].tot - me1.tot, g0 = R0[1].tot - me0.tot; if (g1 < g0 && g1 <= 2) add('chase', R1[1], 62, { k: g1 }); }
  for (const r of R1) { if (r.me) continue; const r0 = A[r.w], H = F.g[r.w].d[day - 1], th0 = r0.thru, th1 = r.thru; if (th1 <= th0) continue;
    const pl = H.slice(th0, th1), d = H[th1 - 1], lo = Math.min(...pl), hi = Math.max(...pl), back = r.tot - L1.tot; let run = 0, bad = 0; for (let i = th1 - 1; i >= 0 && H[i] <= -1; i--) run++; for (let i = th1 - 1; i >= 0 && H[i] >= 1; i--) bad++; const w5 = th1 >= 5 ? sum(H.slice(th1 - 5, th1)) : 0;
    if (lo <= -3) add('alb', r, 97); else if (lo === -2) add('eagle', r, 90 + (r.pos <= 3 ? 4 : 0)); else if (run >= 3) add('run3', r, 76 + 4 * Math.min(3, run - 3), { k: run }); else if (run === 2 && r.pos <= 8) add('run2', r, 54 + (r.pos <= 3 ? 6 : 0)); else if (d <= -1 && (r.pos <= 3 || back <= 1 || (r.pos <= 5 && r0.pos > 5))) add('bird', r, 32 + (r.pos <= 3 && r0.pos > 3 ? 8 : 0));
    if (w5 <= -3 && d <= -1 && run < 3) add('hot', r, 64, { k: -w5 });
    if (hi >= 2) add('big', r, (r0.pos <= 6 ? 48 : 38) + (r0.pos <= 3 ? 14 : 0), { wd: poW(hi, 2) }); else if (d >= 1 && r0.pos === 1 && T0.length === 1) { const g1 = Math.min(...R1.filter(q => q !== r).map(q => q.tot)) - r.tot; if (g1 < 0) add('llost', r, 70); else add('lbog', r, 72, { open: g1 <= 1, k: g1 }); } else if (d >= 1 && bad >= 2 && r0.pos <= 6) add('brun', r, 42, { k: bad }); else if (d >= 1 && r0.pos <= 3 && R0.filter(q => q.tot === r0.tot).length <= 3) add('bog3', r, 36);
    if (w5 >= 3 && d >= 1 && r0.pos <= 8 && hi < 2) add('cold', r, 40, { k: w5 });
    if (Math.min(th1, m) < 4) {} else if (r0.pos - r.pos >= 3 && r.pos <= 5) add('up', r, 44 + 3 * (r0.pos - r.pos), { k: r0.pos - r.pos }); else if (r.pos - r0.pos >= 3 && r0.pos <= 5 && r.pos > 5) add('down', r, 38, { k: r.pos - r0.pos });
    if (th1 >= n && th0 < n) { const ld = r.tot === L1.tot; add(ld ? 'clubL' : 'club', r, ld ? 84 : r.pos <= 3 ? 58 : r.pos <= 6 ? 36 : 26); }
    if (r0.tot >= me0.tot && r.tot < me1.tot && r.pos > 1) add('passme', r, 40); else if (r0.tot !== me0.tot && r.tot === me1.tot && me1.pos > 1) add('tieme', r, 34); }
  const ld = E.find(e => e.k === 'lnew' || e.k === 'lpassme'), hw = ld && E.find(e => e.w === ld.w && /^(alb|eagle|run3)$/.test(e.k)); if (hw) E.push({ k: 'lnewx', w: ld.w, p: 101, x: { ...ld.x, me0: ld.k === 'lpassme', how: hw.k === 'alb' ? 'an albatross' : hw.k === 'eagle' ? 'an eagle' : chN(hw.x.k) + ' straight birdies' } }); /* (how he took it, in the same breath) */
  return E; }
function chipPick(e, M, max) { const T = CHIP_T[e.k] || [], u = M.used[e.k] || [], ok = []; T.forEach((f, i) => { if (u.includes(i)) return; const t = f(e.x); if (t && t.length <= max) ok.push([i, t]); }); return ok.length ? ok[Math.floor(Math.random() * ok.length)] : null; } /* a template not said yet this round, short enough */
function chipMe(day, R0, R1, T) { /* your news: the hole you just played, a run, a climb or a slide, where you stand (and the golfers either side of you) */
  const E = [], me0 = R0.find(r => r.me), me1 = R1.find(r => r.me), L1 = R1[0], H = T.h || [], md = me1.today - me0.today, left = S.f.n - T.m, top = R1.filter(r => r.tot === L1.tot), tail = f => { let k = 0; for (let i = H.length - 1; i >= 0 && f(H[i]); i--) k++; return k; }, run = tail(v => v <= -1), bad = tail(v => v >= 1), pars = tail(v => v === 0), w5 = H.length >= 5 ? sum(H.slice(-5)) : 0;
  const ah = R1.filter(r => !r.me && r.tot === me1.tot - 1 && r.pos > 1)[0], bh = R1.filter(r => !r.me && r.tot === me1.tot + 1)[0];
  const x = { N: S.name, he: prn().s, s: me1.tot, r: me1, left, L: nm(L1.w), k: me1.tot - L1.tot, A: ah && nm(ah.w), Bn: bh && nm(bh.w) }, add = (k, p, o) => E.push({ k, w: S.who, p, x: { ...x, ...o } });
  if (md <= -2) add('y_eagle', 95); else if (md === -1) { if (H.length >= 2 && H[H.length - 2] >= 1) add('y_bounce', 72); else if (run >= 2) add('y_brun', 74 + 3 * Math.min(3, run - 2), { k: run }); else add('y_bird', 52); }
  else if (md === 0) { if (pars >= 4) add('y_parrun', 46, { k: pars }); add('y_par', 28); } else if (md === 1) add(bad >= 2 ? 'y_bogrun' : 'y_bog', bad >= 2 ? 60 : 50, { k: bad }); else add('y_dbl', 64, { wd: poW(md, 2) });
  if (w5 <= -3 && md <= -1 && run < 3) add('y_hot', 66, { k: -w5 });
  if (T.m >= 3 && me0.pos - me1.pos >= 2 && me1.pos > 1 && !(me1.pos <= 3 && me0.pos > 3)) add('y_climb', 58, { k: me0.pos - me1.pos }); else if (T.m >= 3 && me1.pos - me0.pos >= 3) add('y_slide', 48, { k: me1.pos - me0.pos });
  if (top.length === 1 && L1.me) add('y_lead', 34, { k: R1[1].tot - me1.tot, B: nm(R1[1].w) }); else if (top.length > 1 && top.includes(me1)) add('y_tie', 40, { O: nm(top.find(r => !r.me).w) }); else add('y_back', 32);
  return E; }
function chipTag(R1, named) { /* a short word on where you stand, after a line (named: after the field's news) */
  const me = R1.find(r => r.me), L1 = R1[0], top = R1.filter(r => r.tot === L1.tot), N = S.name, k = me.tot - L1.tot, ah = R1.filter(r => !r.me && r.tot === me.tot - 1 && r.pos > 1)[0], bh = R1.filter(r => !r.me && r.tot === me.tot + 1)[0];
  const A = top.length === 1 && L1.me ? (named ? [`${N} leads by ${R1[1].tot - me.tot}.`, `${N} is still ${R1[1].tot - me.tot} clear.`] : [`Still ${R1[1].tot - me.tot} clear.`, `${R1[1].tot - me.tot} clear of ${nm(R1[1].w)}.`])
    : top.includes(me) ? (named ? [`${N} shares the lead.`, `${N} is tied for the lead.`] : [`Tied with ${nm(top.find(r => !r.me).w)} at the top.`, 'A share of the lead.'])
    : (named ? [`${N} is ${k} back.`, `${N} sits ${chIn(me)}, ${k} back.`] : [`${k} back of ${nm(L1.w)} now.`, `${chCap(chPl(me))}, ${k} back.`, ah ? `${nm(ah.w)} is just 1 ahead.` : null, bh ? `${nm(bh.w)} is 1 behind.` : null].filter(Boolean));
  return A[Math.floor(Math.random() * A.length)]; }
function chipLine(day, R0, R1, T, M) { /* Chip's fly-over line: about you most of the time (your hole, a run, your place, his v1.36 line), else the field's news (with a tag about you, or a second item); the playoff maths at the end of Day 2 */
  const C = CHIP_FLY, me = R1.find(r => r.me), L1 = R1[0], solo = R1.filter(r => r.tot === L1.tot).length === 1, back = me.tot - L1.tot, left = S.f.n - T.m, said = [], use = (e, p) => { (M.used[e.k] = M.used[e.k] || []).push(p[0]); M.about[e.w] = T.m; M.kw[kw(e)] = T.m; said.push(e); return p[1]; };
  const kw = e => e.w + ':' + (CHIP_KG[e.k] || e.k), kwOk = e => !CHIP_KG[e.k] || !(M.kw[kw(e)] >= T.m - 3); M.kw = M.kw || {}; M.subj = M.subj || []; /* (the same kind of news on the same golfer: not again within 3 holes) */
  const isMe = e => e.w === S.who || /^(passme|tieme|chase)$/.test(e.k), sj = M.subj.slice(-2), twice = f => sj.length === 2 && f(sj[0]) && f(sj[1]);
  const E = chipEvents(day, R0, R1, T.m).concat(chipMe(day, R0, R1, T)).filter(kwOk); E.forEach(e => { e.q = e.p + Math.random() * 10 - (!isMe(e) && M.about[e.w] === T.m - 1 && e.p < 80 ? 20 : 0); }); E.sort((a, b) => b.q - a.q);
  const Fd = E.filter(e => !isMe(e) && !twice(w => w === e.w)), Y = E.filter(isMe), crit = day === 2 && me.pos !== 1 && left >= 1 && left <= 3 && back <= 2 ? chipSays(R1, T).replace(/^(\d+) back/, `${S.name} is $1 back`) : '';
  const bigF = Fd.length && Fd[0].p >= 88, bigY = Y.length && Y[0].p >= 80, top = R1.filter(r => r.tot === L1.tot), ch = R1.find(r => !r.me), qe = solo && !L1.me ? { k: 'quiet', w: L1.w, p: 0, x: { W: nm(L1.w), s: L1.tot } } : ch && top.includes(me) ? (top.length > 1 ? { k: 'qtie', w: ch.w, p: 0, x: { W: nm(ch.w), N: S.name } } : { k: 'qchase', w: ch.w, p: 0, x: { W: nm(ch.w), k: ch.tot - me.tot } }) : top.length > 1 ? { k: 'qtop', w: top[0].w, p: 0, x: { W: nm(top[0].w), O: nm(top[1].w), k: top.length, s: L1.tot } } : null, quietOk = qe && !twice(w => w === qe.w); /* (a field line when the field's quiet: the leader holds on, or the one chasing you) */
  let mine = twice(w => w === 'me') ? !(Fd.length || quietOk) : twice(w => w !== 'me') ? true : !Fd.length ? Math.random() < 1 - C.quiet * (quietOk ? .5 : 0) : bigF && !bigY ? Math.random() < C.big : Math.random() < C.me; /* (never the same subject three in a row) */
  let s = '';
  if (!mine) { for (const e of Fd) { const p = chipPick(e, M, C.max); if (p) { s = use(e, p); break; } } if (!s && quietOk) { const p = chipPick(qe, M, C.max); s = use(qe, p || [-1, qe.k === 'quiet' ? `${nm(L1.w)} still leads ${chAt(L1.tot)}.` : qe.k === 'qchase' ? `${qe.x.W} is ${qe.x.k} back.` : 'Still tied at the top.']); } /* (the plain fact when his quiet lines are all said) */ if (!s) mine = true; }
  M.subj.push(mine ? 'me' : said[0].w); const fit = t => t && s.length + 1 + t.length <= C.max;
  if (mine) { if (crit) { const e = Y.find(e => e.p >= 50), p = e && chipPick(e, M, C.max - crit.length - 1); return p ? use(e, p) + ' ' + crit : crit; } /* (the last holes of Day 2, close: the playoff maths) */
    if (!(Y[0] && Y[0].p >= 65) && Math.random() < C.old) { const o = chipSays(R1, T); M.olds = M.olds || []; if (!M.olds.includes(o)) { M.olds.push(o); return o; } } /* (his v1.36 line, now and then; not the same one twice in a round) */
    for (const e of Y) { const p = chipPick(e, M, C.max); if (p) { s = use(e, p); break; } } if (!s) return chipSays(R1, T);
    const e1 = said[0]; if (!/^y_(eagle|bird|brun|bounce|par|parrun|bog|bogrun|dbl|hot|climb|slide)$/.test(e1.k)) return s; /* (a tag only after your hole or your run) */ const tg = chipTag(R1, false); return s.length < 60 && Math.random() < C.tag && fit(tg) && !s.includes(tg) ? s + ' ' + tg : s; }
  const e1 = said[0]; if (crit) return fit(crit) ? s + ' ' + crit : e1.p >= 85 ? s : crit;
  if (Math.random() < C.tag && !/^q(chase|tie)/.test(e1.k)) { const tg = chipTag(R1, true); if (s.length < 66 && fit(tg)) return s + ' ' + tg; }
  for (const e of Fd) { if (e === e1 || e.w === e1.w || e.k === e1.k || e.p < C.two) continue; const p = chipPick(e, M, C.max - s.length - 1); if (p) return s + ' ' + use(e, p); }
  if (/^q/.test(e1.k)) return s; const tg = chipTag(R1, true); return s.length < 66 && fit(tg) ? s + ' ' + tg : s; }
function chipFly(R) { if (!S.live || S.live.po) return chipSays(R); const t = { ...myToday(), h: (ROUND.holes || []).map(h => h.strokes - h.par) }, day = S.live.day, key = (S.live.at || 0) + ':' + day, hk = key + ':' + t.m; /* the fly-over's line, once a hole; news only from the hole just played */
  if (!chipM || chipM.key !== key || t.m === 0) chipM = { key, m: -1, d: 0, used: {}, about: {}, hk: '', line: '' }; const M = chipM; if (M.hk === hk && M.line) return M.line;
  let line = ''; try { if (t.m > 0 && M.m === t.m - 1) line = chipLine(day, board(day, M.m, M.d), R, t, M); } catch (e) { console.error(e); line = ''; } /* (a hole with no fly-over, a jump: no news, so nothing stale) */
  if (!line) line = chipSays(R, t); M.m = t.m; M.d = t.d; M.hk = hk; M.line = line; return line; }
function chipSim(day, m, d, md) { if (!chipSimM || m <= 1) chipSimM = { used: {}, about: {}, h: [] }; chipSimM.h.push(md); const lv = S.live; S.live = { ...(lv || {}), day }; try { const R1 = board(day, m, d), R0 = board(day, m - 1, d - md), T = { m, d, h: chipSimM.h.slice() }; return chipLine(day, R0, R1, T, chipSimM) || chipSays(R1, T); } finally { S.live = lv; } } /* (the sample and tests: your day after m holes at d, md on the last; no save) */
"""
s = open(P).read()
if 'const CHIP_FLY = {' not in s:
    a = "let flyRAF = 0, flyTO = 0; const FLY_IN_MS"
    assert s.count(a) == 1
    s = s.replace(a, JS.strip('\n') + '\n' + a, 1); open(P, 'w').write(s)

# 4. test handles
edit(P, "window.SEASON = { tk: (w, m) => { tkPend = { who: w, msg: m }; tkArm(); }, /* (v1.12: test handle) */",
        "window.SEASON = { tk: (w, m) => { tkPend = { who: w, msg: m }; tkArm(); }, /* (v1.12: test handle) */ chip: { sim: chipSim, get m() { return chipM; }, get sm() { return chipSimM; }, old: (R, T) => chipSays(R, T), ev: (day, R0, R1) => chipEvents(day, R0, R1) }, /* (v1.38 CHIP_FLY: test handles) */")

H = 'src/index.html'
s = open(H).read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.38'", s, count=1)
if s2 != s: open(H, 'w').write(s2)
