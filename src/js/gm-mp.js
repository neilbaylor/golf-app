'use strict'; /* Tee Party: game code, part 'mp' (SPLIT_MORE: definitions only; game.<hash>.js runs them) */
/* ================= MULTIPLAYER: take turns (MULTI) =================
   One self-contained section. Rooms live on the server (server.js, WebSocket /mp); this side shows the lobby, plays the round in turns
   and carries the chat. Hooks elsewhere, each marked "MP hook": the head script (invite hash), MULTI/MPX by BUILD, WIND.rng, the table's
   build state in planShot, and one call in the frame loop. Shots: the shooter's phone computes it as usual, seeded; the others replay the
   very same launch() from its inputs + seed (identical flight), and the server keeps the shooter's result. With MULTI off none of it runs. */
/* MP_BTN_PINK: Neil (11-16 15:58): the home MULTIPLAYER button stays pink everywhere. */
/* MP_EMO_LONG: Neil (11-16 16:08): an emoji reaction stays up longer before it fades (3.6 s, held ~2.6 s). */
/* MP_CARD_TOSS: v923 (Neil 12 Dec 18:37): the shared Hole done card can be thrown away = Next hole. */
/* MP_CHAT_COVER: v919 (Neil 12 Dec 17:45, 'Just cover it'): on your turn the open chat covers the chat button and HOME in place; nothing moves. */
/* MP_CD_BTN: v919 (Neil 12 Dec 17:46, option B): the shared card's countdown lives in its button, Next hole in 8 over a draining band. */
try { document.documentElement.classList.add('mpChatCover'); } catch (e) {}
/* MP_CARD_NOHUD: v917 (Neil 12 Dec 17:27): no HUD or swing controls behind the shared Hole done card. */
/* Neil (11-16 16:10): the chat button on your turn sits above the STRIKE ball instead of over the club card. false = bottom right (v374) */ __SP.$ab35a2f0 = () => { try { document.getElementById('app').classList.add('chatL'); } catch (e) {}
};
/* HAS_KID: hudperf (traced at 4x CPU, same page A/B, a text write inside #app each frame as the flight's distance readout does: style 2.82 -> 1.63 ms a frame, the same as with no write at all, 1.66): '#app.chatL:has(#ballView.on) #mpChatBtn' (MP_CHAT_LEFT) asks about any element at any depth in #app, so Chrome treated every text or child change anywhere in #app (the distance readout every flight frame, the caddie's typing, each HUD refresh, the result card) as able to change it, and walked all ~4,000 elements under #app (the home board's ~3,400 too) to restyle #mpChatBtn and, with them, the four handedness badges (the page's :has() rules share one invalidation list). #ballView is always a child of #app (it is never moved), so ':has(> #ballView.on)' matches exactly the same: the rule's selector is set to that at start-up and Chrome then only looks again when #app's own children change. The tutorial's 'body:has(#scrim...)' gets the same (#scrim is always #app's child, #app the body's). The CSS text is untouched. */
__SP.$71d56e06 = () => { try { } catch (e) {}
}; /* HAS_KID */
__SP.$7e48f8c7 = () => { try { if (typeof LIE_ROW_B !== 'undefined' && LIE_ROW_B) document.documentElement.classList.add('lieRowB'); } catch (e) {}
};
__SP.$eafad936 = () => { try { document.documentElement.classList.add('cselFit'); } catch (e) {}
};
/* CSEL_FIT */
/* Neil 4 Dec 15:06: with your chat open on your turn the chat button stays, just above the chat's top-right corner, and tapping it closes the chat (as a tap anywhere does); on a big screen the open chat sits at the bottom like a watcher's (it sat 150 px up, as other sheets do). false = as v819 */ __SP.$40754dfe = () => { try { document.documentElement.classList.add('mpChatTog'); } catch (e) {}
};
/* Neil (11-17 20:03): "Move small chat button below home button": on your turn the chat button rides in the right-hand column, under HOME (the column grows up to make room), so it also slides away with the swing HUD (fly-over, flight, cards). false = above the STRIKE ball (MP_CHAT_LEFT, v423) */ __SP.$fd5f95bc = () => { try { { const c = document.getElementById('mpChatBtn'), h = document.getElementById('homeBtn'); if (c && h) { h.before(c); /* (Neil 20:13: above HOME) */ document.documentElement.classList.add('mpChatHome'); } } } catch (e) {}
};
/* Neil (11-17 20:04): "We don't want chat up during the flyover": during a hole's fly-over the chat panel (watching) and the chat button stay hidden. false = as v423 */ __SP.$3ede4346 = () => { try { document.documentElement.classList.add('mpFlyNoChat'); } catch (e) {}
};
/* MP_BUB_FOLLOW: Neil (11-17 20:05): "Sometimes chat bubble is in wrong spot when player who is hitting changes": a bubble (or typing dots) already up is placed once, on whoever's face it was then; when the turn changes the faces move (the hitter's big avatar, the strip, the panel), so the bubbles on screen move to their golfer's new spot, again once the panel has slid in. */
/* MP_ME_BUB: Neil (11-17 20:22, 2-player chat): "it sits above the chat not above my face": watching, your own bubble sits just over your face (bottom left of the panel, its tail on it), not up on the panel's top line, and your reactions float up from your face (or beside your bubble). */
/* MP_BALL_CHECK: Neil (11-17 20:36): "Sometimes in multiplayer when you chip close you get to the green and not as close I think". The ball's spot travels exactly (the shot's end -> your 'next' -> the server -> your turn), so this is a check, not a fix: when your turn starts on the green more than 1 ft from where your last shot stopped, the console log keeps both spots (Neil 20:43: no toast). */
/* MP_LOAD_CARD: Neil (11-17 20:40): "After you start a multiplayer game it shows the Home Screen while loading. Very confusing. Let's show a loading bar instead"; (20:57) "No blue loader. Just a small loading bar like between holes over top of the lobby": tee off keeps the lobby up, with the small Loading pill (Hole N, par and yards, a filling bar) over it, until hole 1 is ready; the build runs at full speed meanwhile. */
const MP_FF_SHARE = true; /* Neil (11-17 21:04): "if I ff my shot by holding the screen in multiplayer my playing partners don't get the fast forward" / "They should also get fast forward": holding to fast-forward your own shot in the air tells the room (on / off); the others' replay of that shot runs at 3x for as long as you hold (their own hold still works too). Speed only: the flight and where it ends are the same. false = as v426 (needs the server's 'ff' relay) */
/* MP_KB_LIFT: Neil (11-16 16:11): on iOS the chat box rides up above the keyboard as soon as it's focused (visualViewport), not only once you start typing. */
/* MP_CHAT_BLUR: Neil (11-16 14:11): after you send a chat message the text box blurs (keyboard away), watching or not. */
/* mpui (Neil 11-16 20:19-20:24, tested on real iOS and Android phones). Each false = v387 */
/* MP_NO_TOP: the watch panel's top row (HOME + the mute-chat button) is gone: the panel starts with the group strip, or straight with the chat. "Reconnecting…" becomes a small tag on the panel's top edge; a saved mute is cleared (there's no unmute any more). Watchers leave on their own turn (the swing HUD's Home) or at the end-of-round card (Neil: fine) */
/* MP_STRIP_3: the group strip (the pink-bordered golfer tile: AIMING, face, name, score) only with 3+ golfers in the round; with 2 the panel is just the chat, and it follows joins and removals live. A 2-player watcher's bubble for the other golfer, when they aren't the one up, sits over the panel */
/* MP_RES_UP: a watcher's result card sits just above the watch panel (measured: right for the 2-player and 3+ panel heights), never behind it */
/* MP_SIDE_UP: your turn: the WATCHING faces sit just under the top HUD on the right (clear of your golfer's say bubble on the left), not at 40% down the left */
/* MP_TRACER_NEXT: after a shot, the hitter's next-shot tracer (and target rings) shows only once the room says it's their turn next; otherwise it stays hidden until the next golfer's turn sets up theirs */
/* MP_KB_NATIVE (Neil 2 Dec 17:24, "there seems to be a weird snapping/height behaviour"; "can we just let the browser do its thing there?"; "let's just work on the lobby for now"): the lobby's chat box: no moves of our own when it opens the keyboard (the lobby shifted itself up, re-measuring and jumping at 0, 0.3 and 0.65 s and on every keyboard resize, on top of Safari's own scroll). The browser keeps the box in view its own way; once the keyboard has gone, any scroll it left on the page is put back. The chat in a round is unchanged. */
/* MP_CODE_NOFOCUS (Neil 3 Dec 16:44, "when a text input appears my android tablet often focuses it ... multiplayer room code modal"): the room-code box was focused 60 ms after the box opened. iOS ignores that (not in the tap) and a desktop only shows the caret, but Android pops the keyboard over the card. On a touch screen it now waits for a tap on the box; with a mouse it is still focused, ready to type. */
/* MP_CHAT_NOFOCUS (Neil 2 Dec 19:36, "when it's your shot and you hit the chat button, don't auto focus"): on your turn the chat button opens the chat panel but leaves the keyboard down; tap the box to type. */
/* MP_KB_NATIVE_GAME (Neil 2 Dec 19:31, "let's try the same behaviour in game now: get rid of the weird handling and see how the browser handles it"; as MP_KB_NATIVE did for the lobby): the chat box in a round makes no moves of its own when the keyboard opens: its row is no longer docked on top of the keys or lifted (MP_KB_DOCK / MP_KB_INSLOT / MP_KB_LIFT off). The browser keeps the box in view its own way; once the keyboard has gone, any scroll it left on the page is put back. Your own chat bubble still waits for the keyboard to go down. */
/* MP_KB_DOCK: Neil (11-16 20:5x, iMessage style): phones (coarse pointer): while the chat box is focused, only its row (your face, the box, Send) docks right on top of the keyboard: position fixed at the visual viewport's bottom (vv.offsetTop + vv.height - its height), following the visualViewport, and it slides up with the keyboard and back into the panel on blur / send. The rest of the panel stays put (the keyboard may cover its lower part). A pan iOS makes on focus (standalone) is undone once the row is docked. Replaces MP_KB_LIFT's translate there. */
/* MP_KB_INSLOT: Neil (11-18 21:05, screenshot, v452): typing, the row still looked off (in its place, but drawn as its own docked card over the panel's edge), and after the keyboard closed the box "bounced off the bottom". iOS pans the page so the panel is in view above the keys, so the row now simply stays in the panel (no docked card, no pan undo fighting iOS); it's lifted onto the keys only if the keyboard would cover it. The bounce was the panel's slide-in animation replaying when the docked state came off: it no longer replays then. */
/* MP_ME_BUB_WAIT: Neil (11-18 20:58): "It still takes a moment for chat bubble to be in right spot as keyboard closes. Maybe pause showing your new chat message above your player's head until after keyboard is closed in mobile": on a phone, the message you just sent shows over your face only once the keyboard is down (plus 0.12 s to settle; never more than 1.5 s late). Others' bubbles and your reactions are as before. */
/* MP_FLY_HUD1: Neil (11-18 20:53): "In multiplayer player face hud should be on 1st hole flyover": FLY_HUD's golfer-and-score card stays up through the fly-over of the round's first hole too in multiplayer (single player still keeps the first hole's fly-over clear). */
/* MP_KB_VVY: Neil (11-18 20:41, screenshot, v449): the docked chat row jumped to the very top of the screen. On iOS the keyboard pans the page (visualViewport.offsetTop ~340 px) and an element's on-screen rect is measured from what you see, while the fixed row's top is in the page's own frame (MP_KB_DOCK's keys line already added the pan). v449's "stay in your slot" used the slot's on-screen top without the pan, so it landed ~340 px too high. The slot, the starting spot and the way back on close now all add the pan (the way back was the same mistake: why closing slid oddly). */
/* MP_KICK_SNOOZE: Neil (11-18 20:31-20:39, 2 players): left up more than a minute, the "hasn't played in 30 s" box "closed and came right back" after Wait. Wait's 30 s is now timed from the tap on the wall clock (Date.now) and kept per golfer, not per shot: it was the tap's performance.now() against the frame's own timestamp, two clocks iOS can let drift apart (not seen in the desktop test, where it held the full 30 s), and it was keyed to the shot, so anything that touched that state could bring it straight back. */
/* MP_KB_SLOT: Neil (11-18 20:31, screenshot, v448): still "disconnected from the wrapping box". The screenshot shows the whole page already ending at the keyboard (iOS resized it: the panel sits its usual 28 px above the keys), so docking the row 8 px above the keys put it ~20 px below its own slot, over the panel's edge; and on close the panel dropped with the page while the row slid from the old spot. Now the docked row is never lower than its place in the panel: with the page resized it simply stays put (no move at all, and on close it's straight back in the panel); where the keyboard does cover the panel it still docks on the keys as before. */
/* MP_KB_UNPAN: Neil (11-18 19:31, screenshot): typing in multiplayer, the box "drops down a bit" and closing the keyboard is "janky/sticky". iOS reveals a focused box by scrolling whatever holds it, and #app and the page are overflow:hidden boxes it can still scroll (window.scrollY stays 0, so MP_KB_DOCK's pan undo never saw it): the panel stayed lifted over the keys with the docked row a little below its slot, then slid back late. Now any such scroll is put back to 0 while the row is docked, and again as it undocks. */
/* MP_BLUR_FIX: after a send the box lets go for sure: Send no longer re-focuses it (that was the bug: its click handler focused it again right after MP_CHAT_BLUR's blur), the active element is blurred again after the re-render, and a focus that comes back without a touch on the box is dropped. iOS also gets the readonly blink that makes it close the keyboard */
/* MP_SIDE_LEFT: Neil (11-16 21:4x): with MP_SIDE_UP the WATCHING column is on the LEFT under your avatar, below the reach of your golfer's say bubble at its tallest (2 lines, measured), and a friend's chat bubble opens to its right. */
/* MP_AIM_TAG_LIVE: Neil (11-16 21:42): once a golfer has struck, nothing says they're AIMING: the banner shows their shot in the air ("HENRY'S DRIVE") and is gone once it lands; their strip tag is SWINGING in the air, then blank; whoever the room says is up next gets UP NEXT (from the room's next turn, which can arrive under the result card: MP_EARLY_NEXT); AIMING again only once that turn starts. */
/* MP_BUB_ALIGN: Neil (11-16 22:16, "your messages and emojis are a bit misaligned"): every chat bubble, typing dots and emoji tied to the watch panel (yours by your face, a friend's by their tile, or over the panel with 2 golfers) sits on one line just above the panel (above the keyboard strip while it's docked): yours left-aligned with its tail on your face (it used to be centred on it, half off the screen's left edge, over the reactions); a friend's centred on their tile, kept on screen; an emoji centred where a one-line bubble sits, then floats up as before. */
/* LIE_RANGE_99: Neil 5 Dec 13:11 (his tablet: '74-100%' wrapped onto two lines in the lie pill): a range tops out at 99 ('74-99%'); a single figure still reads 100%. */
/* DIAL_LAYER_SCALE: Neil 5 Dec 13:08 (Android tablet: 'the pink line and the power meter appear too far left and misaligned with the main control'): on a tablet the bottom bar is drawn UIS.s times bigger (a CSS scale), and the dial's baked art layers (DIAL_CSS_ANIM's boil and chevrons, and the idle knob layer that copies their box) were placed with on-screen pixel offsets inside that scaled bar, so they landed UIS.s times further from the bar's corner than the dial's svg: the drawn ring and slot sat right of and below where the knob and power arc are drawn. The offsets are now taken back into the bar's own pixels. Phones (scale 1) are unchanged. */
/* WIND_HIDE_PUTT: Neil (11-16 22:15): no wind card while the shot in hand is a putt (putts feel no wind: windScale), single player and multiplayer, your putt or one you're watching. Its space stays (nothing else moves). */
/* MP_CHAT_BOX: Neil (11-16 21:52, "all like one box"): the chat box is one pill with a round pink send arrow inside its right end (iMessage style; the same box in the docked keyboard strip); its text 17 -> 19px (already over iOS's 16px focus-zoom line); chat bubbles 17 -> 18px. */
/* MP_ONE_HOLE_CARD: Neil (11-16 21:30, "At the end"): in multiplayer a golfer holing out gets the normal result card for that shot (the score word, the shot's stats), not the single-player end-of-hole card (the whole hole's shot list); the one end-of-hole card is the group card when everyone has finished. The holes' timing (the 2.6 s hold, NEXT_HOLD, who taps Next hole) is unchanged. */
/* MP_SLOPE_MINE: Neil (11-16 20:45): watching someone else putt, no slope legend (the green's slope key); your own putt keeps it. */
/* MP_BV_MINE: Neil (11-17 19:58): "In multiplayer I can see opponents ball view button": the Ball view button (back from the overhead aim view) shows on your own turn only; watching someone else, it stays hidden (a tap on it was exitAim on their view). */
__SP.$c1e9fba6 = () => { try { const H = document.documentElement; { const L = document.getElementById('lie'), Wd = document.getElementById('wind'); if (L && Wd) { L.appendChild(Wd); H.classList.add('windIn'); } } H.classList.add('windPutt'); H.classList.add('mpChatBox'); H.classList.add('mpSideLeft'); H.classList.add('mpSlopeMine'); H.classList.add('mpBvMine'); H.classList.add('mpNoTop'); H.classList.add('mpSideUp'); } catch (e) {}
};
/* MP_BUBBLE_RECT (perf2): a chat bubble, typing dots or a reaction arriving placed itself by reading its anchor's and the app's boxes right after the frame had already written to the page
 (HUD, dial, avatar), so each one forced a full style + layout pass mid-frame (up to ~57 ms on the test box in a burst of chat). true: the anchors of the bubbles this frame will place
 are read at the very start of the frame, while the layout is still clean, and placed from those (the same boxes: nothing that runs before the chat moves them; a room / turn message
 in the same frame drops them and it reads live as before). Same bubbles, same places, same frame. */
/* MP_TURN_SLICE: perf5 (Neil 17 Nov: "improve multiplayer"): every turn change ran the caddie's whole set-up for the next golfer in one go (turn() called setupShot), on every phone in the room, shooter and watchers alike: one frame of 50-130 ms at 4x CPU each time (a tee shot's TEE_FINISH check, a bad lie's PITCH_FIT2). Now it runs in slices over the next frames, as single player's set-up after a shot does (CADDIE_SLICE): the aim line, ring and HUD wait for the final pick; the shooter's aim isn't streamed until then (no half-made aim goes out); a watcher applies the streamed aim once its own set-up is done (it never fights the caddie's search); a replay, a strike or an auto hit finishes a set-up still running first (launch() and setupShot already do; replay() now does it before it writes the shooter's state, so the replayed state is exactly v414's). A pre-shot line hushed by the new set-up is said again once it's done, not by forcing it through. */
/* MP_FEEL: undo switch: your swing never waits on the network (inbox drained in the frame loop, shots through a de-duped outbox, bubbles a beat after launch) */
/* mplag (Neil 11-16 16:48, "multiplayer lag as low as possible, for free"): six undo switches (server.js: NEXT_HOLD, FLY_SKIP_ALL). All off = exactly as before. Nothing on screen changes but when it happens (MP_FLY_SKIP_ALL: Neil's ask, a Skip for everyone). */
const MP_EARLY_NEXT = true; /* turn hand-off: the shooter reports where the ball ended up as soon as the result card is up (not when it goes), so the round trip happens under the card. Every phone still shows the card exactly as long as before (2.75 s or a tap; a holed card 2.6 s), then the next turn is already there. 'next' carries hold (ms of card left) so the server's idle clock starts when the turn shows. Water / OB still waits for Replay / Drop. false = 'next' after the card, as before */
const MP_AIM_LEAD = 1; /* watching someone aim (no extra bytes): 0 = as before (ease 12/s) | 1 = ease 16/s (~20 ms less lag, no overshoot) | 2 = ease 16/s toward a 60 ms look-ahead from the last two aim samples (~55 ms less lag; can run ~0.6 deg past a stop and settle back) */
/* MP_LOBBY_SCROLL: Neil 11-22: the lobby chat keeps the room's last 30 lines and they scroll (only the lines, never the type box); a send blurs the box, as in a round */
/* MP_LOBBY_CHAT: Neil 11-21 (option B): chat in the waiting room: a card under the (smaller) golfer tiles with the room's last three lines and a send box */
/* MP_REACT_BATCH: mpperf (Neil 11 Dec 21:47): your reactions all play on your screen; on the wire a burst of taps goes as one message with a count every 600 ms (the first at once); others see up to 3 floats and an 'x n' tag. */
/* MP_STRIP_DIFF: mpperf: the strip's score, tag and hidden are written only when they change (they were rewritten on every room / turn / timer / shot message). Same on screen. */
/* MP_OPT_CHAT: your own chat bubble and reaction show at once (the server's echo of them is skipped), when a local copy of the server's checks (length, rate) says it will go through; otherwise as before, on the echo. */
/* MP_FLY_FF_ALL: Neil (11-18 19:34): "If I fast forward fly over in multiplayer it should for everyone": holding to fast-forward the hole's fly-over tells the room (a tiny 'flyff' on / off for that hole); everyone's fly-over runs at 3x (with the 3x badge) while anyone holds. Speed only. */
/* MP_FLY_SKIP_ALL: Neil (11-16): in multiplayer anyone's Skip on the hole's fly-over skips it for everyone, as smoothly as their own Skip (the same glide back to the tee, tips, greet): a tiny 'flyskip' for that hole, relayed once per hole by the server; a phone whose fly-over has ended, or is on another hole, ignores it (one still loading the hole skips it as it starts). */
/* MP_FLY_SHOT_GLIDE: a shot (or AUTO HIT) arriving while this phone's fly-over is still on: the Skip glide back to the tee first (0.9 s), then the shot plays from the tee view like any watched shot. */
/* MP_CATCHUP: Neil 17 Nov (v404): back in an MP round after more than 2 s away (app switch, lock) while the socket stayed up: jump straight to where everyone is now (the hole and turn as they stand; any shot still in the air plays), the way a reconnect does, instead of replaying every shot you missed one by one; and if it's your turn, your 30 s turn clock starts again. */
/* MP_LIVE: connection: a dropped socket retries at once (then 1, 2, 4, 8 s); a socket that died silently (Wi-Fi <-> cell, a phone waking) is found by a tiny ping when nothing has come in for 4 s (no answer in 3 s: reconnect), and checked at once when the page comes back to the front or the network comes back; shots / results sent in the last seconds before a drop are sent again (the server counts each id once). */
const MP_CARD18 = 'C'; /* an 18-hole round's end card: 'A' two nines stacked | 'B' holes down, golfers across | 'C' Out / In tabs | 'D' leaderboard with a running-score line, full card on tap */
/* MP_HOLECARD_9: undo switch (Neil 11-16): the between-holes group card shows the whole nine being played as a scorecard (the course's own hole numbers, OUT / IN, completed holes filled in, this hole marked, running totals). */
/* MP_CONNECT_FIRST: undo switch (Neil 11:24): GO (or a room link) connects first; the code modal stays up with "Connecting…" and the lobby opens only on the server's welcome. Unreachable or no answer in ~6 s: "Can't reach the game server", still home, no room. A page that can't do multiplayer (no server behind it: file://, a sandboxed copy): "Multiplayer works at teeparty.fun". A drop mid-room still reconnects quietly. */
/* MP_AUTO_VARY: Neil (11-20 14:03): AUTO HIT "hit a really good shot... if it always hits a perfect shot, make it randomly an average (even slightly bad) shot to a perfect shot": each AUTO HIT draws how good it is: tempo from inside the perfect window to ~.15 past it (quick or slow), power 95-101% of the plan, a little curve either way, putts 95-102% pace. Drawn on the phone that plays it; the others replay its swing exactly as before. */
/* mp575 (Neil 11-24, "a multiplayer agent: latency and multiplayer bugs"). Each false = as v575 */
/* MP_QUIET_REJOIN: a page load that rejoins its room from sessionStorage (tp_mp: a refresh, or iOS Safari reloading a tab it had put away, hours later) went in as soon as the home screen was up and the
  intro gone, i.e. right on the first tap: a room that had gone opened a fresh lobby under its code (or seated you as a late joiner in whoever's round has the code now, or the code box with
  "taken" / "Can't reach"). Now that quiet rejoin only takes your own seat back: it says rejoin:1 (a new server answers 'gone'); a welcome to a seat that isn't yours (an older server) is left at
  once, unseen; a refusal or no answer is silent. tp_mp also keeps your player id, so a reload after a server restart can take its rebuilt seat back */
/* MP_TEE_COURSE: TEE OFF says which course and nine its pars are for (server.js TEE_CHECK refuses one that raced a course change: "The course just changed. Tap Tee off again") */
const MP_GONE_NEXT = true; /* your phone put away (locked, app switched) with your ball in the air: it tells the room ('vis'), and the shot says how long it flies (dur), so the others move on with the shot's own
  result once it and its card are over (server.js MP_GONE_NEXT) instead of waiting 45 s; back in time, your own report counts as before */
/* MP_READY_ACT: the turn clock starts when your turn is actually on your screen: a hole start counted the hole's build and its fly-over against your 30 s ("hasn't played in 30 s" while you
  were still watching the fly-over on a slower phone). Taking the turn while still building the hole or in its fly-over, the phone pauses its clock (the composer's pause: act hold, capped by HOLD_CAP 45 s) and lets go once the turn is playable; otherwise one 'act' then (as a touch would send). TURN_REMIND's "Still you!" is 20 s from then too (it came ~8 s after a hole's fly-over) */
/* MP_AIM_EDGE: aiming: a change of your own aim goes out at once (at most every 60 ms) instead of on the next 100 ms tick; wind-only updates stay at 100 ms */
/* MP_HASH_STRIP: an old-style invite link, teeparty.fun/#CODE, stayed in the address bar: every reload of that tab (or iOS Safari reloading a tab it had put away) joined the room again,
  opening the room-code box on the first tap, even after you'd left. Like ?room= (MP_SHARE), the #CODE is taken off the address once read (at the MP boot, after everything that reads the hash at load) */
/* DEV_ID: mp_rejoin_v1 (Neil 11 Dec, 'leave then join the same room again says already in the room'): a persistent device id (localStorage tp_dev) in every hello; server.js DEV_SEAT gives this device its own seat back. */
/* LEAVE_ACK: mp_rejoin_v1: Leave keeps the socket open until the server's 'left' (at most 800 ms), so the 'leave' isn't lost to the close. */
/* MP_SHOT_CATCH: a socket that dropped and came back while someone's ball was in the air: hello says the last shot this phone has, and server.js resends the shot in the air if it's newer, so it's
  watched instead of the ball jumping at the next turn */
/* MP_LIVE_BUSY: MP_LIVE's dead-socket check started over whenever its 1 s tick came 2.5 s late ("the page was asleep"), so on a busy page (long frames, a hole building) a silently dead socket
  could go unnoticed for good (the room frozen on that phone). Now only a gap of over 10 s is a sleep (start over); a shorter late tick (2.5-10 s) just doesn't count its stall against the ping (or the connect) in flight. Simulated (livesim.js): 1-3 s stalls: never -> ~13 s; a 4 s stall now and then: p90 30 -> 15 s; no or small stalls: as before */
/* MP_SEND_NOW: the fly-over's Skip and the hitter's tap on their result card ('flyskip', 'go') go out in the tap itself (a capture listener, before the game's own handler), not on a 0 ms timer
  that ran only after the heavy frame that tap starts (the Skip's glide: ~0.9 s late on the test box). A socket write is microseconds; the swing's own touch path is untouched (MP_FEEL) */
const MP_KICK = true; /* undo switch (Neil 12:39-12:40, server.js KICK): a golfer who hasn't played for 30 s on their turn (or is gone that long on it): the others get "<Name> hasn't played in 30 s" with AUTO HIT (this phone plays their shot now: the average auto swing; Neil's name for it), REMOVE and WAIT (shown again 30 s later); their return hides it everywhere. No timed auto-hit: their ring is a "hurry" nudge. A removed golfer goes home with a toast. false = the old countdown ring and auto-hit */
const MP_KICK_STYLE = 'B'; /* (Neil picked B) 'B' a sticker over the watch strip, no backdrop | 'A' the modal over the course */
const MP_EMPTY_END = true; /* undo switch (Neil, server.js EMPTY_END): a round nobody was connected to has ended: a phone coming back to it goes home with "This round ended" (not a stuck, reconnecting room) */
/* MP_GO_SPIN: undo switch (Neil): while connecting, GO is disabled with a small ink spinner inside its right edge (absolutely placed: the label doesn't move), no "Connecting…" line; a failure brings GO back and shows the error as before. */
const MP_MIN2 = true; /* undo switch (Neil 12:24): TEE OFF only with 2+ golfers in the room: dimmed while you're alone, the first open seat's Invite pulses gently (server.js MIN_PLAYERS refuses it too). Only starting is gated. false = anyone can tee off alone */
const MP_AUTH = { gTol: .003, aTol: .02, max: 90 }; /* v1.45 (Neil 18 Dec: "a putt either went in on his screen and not mine, or the other way around ... Whoever was actually hitting, what they saw is what actually happened"): the shooter's phone is the ball's truth. The shot carries its path (air and roll as keyframes, kept within gTol yd on the ground and aTol in the air, at most max a part; the last point exact) and its result; a watcher's replay plays that path and ends on that result, never its own re-simulation's. The room already scored the shooter's. */
const MP_CARD_SELF = { hold: 1200, holed: 1800, word: true }; /* v1.45 (Neil 18 Dec: "In multiplayer only show the post shot popover to the person that hit the shot. Also don't show it after a putt or chip on the green, just like regular game play"): the result card only on the phone that hit, and never after a putt or a chip / pitch / flop / bunker shot that finishes on the green (word: a holed one stamps its score word, BIRDIE! ...). Where a watcher's card used to hold the room's next step, it waits hold ms (holed: holed) with the camera on the ball. */
/* MP_PIN_SEED: undo switch: every phone in a room plays the same Hunt pins (HUNT_PIN_ROT): PINS.seed(the room's seed) before a Hunt hole loads. */
/* TURN_STAMP: undo switch (Neil 11-16): multiplayer, the turn comes to you: a YOUR TURN! stamp with your face (the IN THE HOLE stamp, ~1.2 s, never blocks a tap). */
/* TURN_GLOW: undo switch: multiplayer, your turn: a slow pink pulse round the swing control until your first touch (CSS only, opacity). */
/* TURN_BUZZ: undo switch: multiplayer, your turn: a double buzz (navigator.vibrate via buzz(): Android; iOS Safari has none). */
/* TURN_REMIND: undo switch: multiplayer, still no touch ~20 s into your turn: your golfer says "Still you, <Name>!", a STILL YOUR TURN tag, a stronger glow, a second buzz. (At 30 s the hurry ring is the server's / MP_KICK's.) Every TURN_* step: your phone only, never a watcher, a replay, a proxy shot or single player; any touch on the course or the HUD ends them */
__SP.$df53cdc8 = () => { try { MPX = (() => {
  const K = { /* knobs */
    CODE: 'HUNT', REACT_WIN: 600, REACT_FLOATS: 3, REACT_GAP: 140, /* MP_REACT_BATCH */ AIM_MS: 100, POP_AFTER: 450, ACT_MS: 2000, TYPE_KEEP: 2500, TYPE_IDLE: 6000, TYPE_SHOW: 8000, BUB_MS: 3000, CHAT_MAX: 40, EMO: ['❤️', '😂', '🔥', '👏', '😮', '🙈'],
    AUTO_TEMPO: 1.12, AUTO_P: .985, AUTO_PUTT_P: .96, AUTO_CURVE: 2.4, /* the auto-hit: an average swing (a touch quick, a touch short, a little curve) */
    KICK_AGAIN: 30000, CARD_HOLD: 1700, HOLE_CARD_HOLD: 2600, RETRY: [1000, 2000, 4000, 8000], TURN_MIN: 900, JOIN_MS: 6000, /* JOIN_MS: MP_CONNECT_FIRST's wait for the welcome */
    AIM_MIN: 60, LIVE_SLEEP: 10000, RETRY_LIVE: [150, 1000, 2000, 4000, 8000], LIVE_QUIET: 4000, LIVE_DEAD: 3000, LIVE_OPEN: 8000, LIVE_RESEND: 10000, RES_MS: 2750, /* MP_LIVE: first retry at once; ping after 4 s of quiet, dead after 3 s more; a connect with no answer in 8 s is retried; shots / results of the last 10 s go again after a drop. RES_MS: the result card's own auto carry-on (finishShot) */
  };
  const URLQ = new URLSearchParams(location.search), WSURL = URLQ.get('mp') || (/^https?:$/.test(location.protocol) ? (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/mp' : null);
  const KBD = false; /* MP_KB_DOCK: phones and tablets; ?kbdock forces it for tests */
  const SERVED = !!document.querySelector('link[rel="manifest"][href="/manifest.webmanifest"]') || URLQ.has('mp'); /* MP_CONNECT_FIRST: the page came from the game's own server (its page shell), so /mp is behind it */
  const CAN = !!WSURL && (SERVED), MSG_OFF = 'Multiplayer works at teeparty.fun', MSG_DOWN = ["Can't reach the game server", 'Try again in a moment.'];
  const S = { ws: null, code: '', you: null, sid: null, room: null, T: null, want: false, tries: 0, inRound: false, loaded: false, hole: 0, turnN: -1, turn: null, mine: false, shootAs: null, pend: null,
    Q: [], inbox: [], outbox: [], welcomed: false, launchAt: 0, aim: null, aimT: 0, aimLast: '', actT: 0, logs: {}, resAt: 0, flightN: -1, mute: !!store.get('mpMute', false), draft: '', compOpen: false, typing: false, typeT: 0, typeSent: 0, myWho: G.who, myLefty: G.lefty, timer: null, offline: !WSURL, stats: { shots: 0, replays: 0, mismatch: 0, aimIn: 0, aimOut: 0 }, ends: [] };
  const log = (...a) => { try { console.log('[MP]', ...a); } catch (e) {} };
  const DEV = (() => { const mk = () => { const a = new Uint8Array(16), c = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'; try { crypto.getRandomValues(a); } catch (e) { for (let i = 0; i < 16; i++) a[i] = Math.random() * 256; } return [...a].map(x => c[x % 62]).join(''); }; try { let d = localStorage.getItem('tp_dev'); if (!/^[A-Za-z0-9]{16}$/.test(d || '')) { d = mk(); localStorage.setItem('tp_dev', d); } return d; } catch (e) { return mk(); } })(); /* DEV_ID: this device (or, with storage blocked, this page) */
  const el = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const me = () => S.room && S.room.players.find(p => p.id === S.you), pl = id => S.room && S.room.players.find(p => p.id === id);
  const nm = p => p ? p.name : 'Someone', cps = s => [...s].length;
  const toPar = p => { const sc = (p.scores || []).filter(Boolean), d = sc.reduce((a, h) => a + h.s - h.par, 0); return d > 0 ? '+' + d : d < 0 ? '−' + -d : 'E'; };
  const artCache = {}; let artN = 0;
  function art(who, me) { const k = ++artN, w = AV.has(who) ? who : 'neil'; return softFace(AV.homeArt(w), w, me).replace(/\bid="av/g, `id="m${k}av`).replace(/url\(#av/g, `url(#m${k}av`).replace(/ style="[^"]*"/g, ''); } /* a golfer's no-hat face with its own ids */
  const face = (who, cls = '', me = false) => `<span class="mpFace ${cls}">${art(who, me)}</span>`, faceP = p => face(p.who, '', p.id === S.you); /* v4.07: soft backgrounds, yours blue */

  /* ---------- connection ---------- */
  function connect() {
    if (!WSURL) return status('offline'); if (S.ws && S.ws.readyState <= 1) return;
    let ws; try { ws = new WebSocket(WSURL); } catch (e) { if (S.joining) return joinFail(true); return status('error'); } S.ws = ws; status('connecting'); /* (MP_CONNECT_FIRST: a socket the page may not open at all: no multiplayer here) */
    S.openAt = performance.now(); S.rxAt = S.openAt; S.pingAt = 0;
    ws.onopen = () => { /* (MP_LIVE: the backoff resets on the welcome instead: a socket that opens and dies at once doesn't spin) */ if (S.joining) joinWait(); hello(); }; /* (MP_CONNECT_FIRST: the server is there: a fresh wait for its welcome) */
    ws.onmessage = e => { if (S.ws !== ws) return; S.rxAt = performance.now(); S.pingAt = 0; let m; try { m = JSON.parse(e.data); } catch (er) { return; } if (S.inRound) S.inbox.push(m); else recv(m); }; /* MP_FEEL: in a round, nothing is applied in the socket callback: the frame loop drains the inbox */
    ws.onclose = e => { if (S.ws !== ws) return; if (S.joining) return joinFail(); /* never got in: say so on the code modal (no retries) */ S.ws = null; S.welcomed = false; if (!S.want) return; status('reconnecting'); if (e && e.code === 1012) S.sent = []; else resend(); /* (1012: the server drained for a restart: everything sent had been read, and the new one keeps no ids) */ const d = (K.RETRY_LIVE)[Math.min(S.tries++, (K.RETRY_LIVE).length - 1)]; setTimeout(() => { if (S.want && !S.ws) connect(); }, d); };
    ws.onerror = () => {};
  }
  /* MP_LIVE: a socket that died without telling us (no close ever comes: the room just freezes). Every second: nothing in for LIVE_QUIET -> a ping (the server answers 'pong');
     still nothing LIVE_DEAD later -> drop it and reconnect now. A page that was asleep (this timer late) starts the check over rather than blaming the socket. */
  function drop(why) { const ws = S.ws; if (!ws) return; log('socket dead:', why); S.ws = null; S.welcomed = false; ws.onmessage = null; ws.onclose = null; try { ws.close(); } catch (e) {} if (!S.want) return; status('reconnecting'); resend(); S.tries = Math.max(S.tries, 1); connect(); }
  function liveTick() { const now = performance.now(), gap = now - (S.liveT || now), late = gap > K.LIVE_SLEEP; S.liveT = now; const ws = S.ws; if (!S.want || !ws || (S.joining)) return;
    if (late) { S.pingAt = 0; S.rxAt = Math.max(S.rxAt || 0, now - K.LIVE_QUIET); return; }
    if (gap > 2500) { if (S.pingAt) S.pingAt += gap - 1000; if (S.openAt) S.openAt += gap - 1000; } /* MP_LIVE_BUSY: a busy page (this tick late, but not asleep): the stall doesn't count against the socket */
    if (ws.readyState === 0) { if (now - (S.openAt || now) > K.LIVE_OPEN) drop('no answer to connect'); return; }
    if (ws.readyState !== 1 || !S.welcomed) return;
    if (S.pingAt) { if (now - S.pingAt > K.LIVE_DEAD) drop('no pong'); return; }
    if (now - (S.rxAt || 0) > K.LIVE_QUIET) { S.pingAt = now; send({ t: 'ping', at: Date.now() }); } }
  function liveCheck() { if (!S.want) return; S.liveT = performance.now(); const ws = S.ws; if (!ws || ws.readyState >= 2) { S.ws = null; S.welcomed = false; status('reconnecting'); connect(); return; } /* back to the front / back online: check now (a ping), don't wait for the quiet timer */
    if (ws.readyState === 1 && S.welcomed && !S.pingAt) { S.pingAt = performance.now(); send({ t: 'ping', at: Date.now() }); } }
  document.addEventListener('visibilitychange', () => { const now = performance.now(); if (document.hidden) { S.hidAt = now; return; } if (S.inRound && S.hidAt && now - S.hidAt > 2000) S.catchT = now + 600; S.hidAt = 0; }); /* (600 ms: the messages held while away all come in first) */
  if (MP_GONE_NEXT) { const vis = on => { if (S.inRound && S.welcomed) send({ t: 'vis', on }); }; document.addEventListener('visibilitychange', () => vis(!document.hidden)); window.addEventListener('pagehide', () => vis(false)); } /* MP_GONE_NEXT: put away / back (an older server ignores it) */
  setInterval(liveTick, 1000); document.addEventListener('visibilitychange', () => { if (!document.hidden) liveCheck(); }); window.addEventListener('online', liveCheck); window.addEventListener('pageshow', e => { if (e.persisted) liveCheck(); });
  function resend() { if (!S.sent) return; const now = performance.now(), back = S.sent.filter(x => now - x.at < K.LIVE_RESEND && !S.outbox.includes(x.o)).map(x => x.o); S.sent = []; if (back.length) { S.outbox.unshift(...back); log('resend after drop', back.map(o => o.t + ' ' + o.id).join(', ')); } } /* MP_LIVE: the shots / results that went into a socket that then died; the server drops any id it already has */
  const MP_RESTORE = true; /* ROLLBACK: false -> a reconnect sends only its sid (v355). true: it also sends its player id and its last copy of the room, so a server that has restarted (every deploy) rebuilds the room from it and the round carries on (server.js MP_RESTORE; an old server just ignores the extra fields) */
  const hello = () => send({ t: 'hello', code: S.code, sid: sid(), ...(DEV ? { dev: DEV } : {}), who: S.myWho, name: CHARS[S.myWho] ? CHARS[S.myWho].name : 'Golfer', lefty: S.myLefty, course: MENU.course, ...(MP_RESTORE && S.you && S.room && S.room.code === S.code && S.room.phase !== 'lobby' ? { you: S.you, snap: S.room } : {}), ...(S.rejoin ? { rejoin: 1, ...(S.rejoin.you ? { you: S.rejoin.you } : {}) } : {}), ...(S.inRound ? { shotSeen: S.shotSeen || 0 } : {}) });
  function send(o) { const ws = S.ws; if (!ws || ws.readyState !== 1) return false; ws.send(JSON.stringify(o)); return true; }
  let oid = 0; function sendR(o) { o.id = (S.sid || 'x').slice(0, 6) + '.' + Date.now().toString(36) + '.' + (++oid); S.outbox.push(o); flushOut(); return true; } /* shots and their results: never lost to a blip, the server drops a repeat by id */
  function flushOut() { while (S.outbox.length && S.welcomed && S.ws && S.ws.readyState === 1) { send(S.outbox[0]); { const now = performance.now(); (S.sent || (S.sent = [])).push({ o: S.outbox[0], at: now }); S.sent = S.sent.filter(x => now - x.at < K.LIVE_RESEND); } S.outbox.shift(); } } /* (MP_LIVE: kept a few seconds, in case the socket turns out dead) */
  function drain() { if (!S.inbox.length) return; const q = S.inbox.splice(0); let aim = null; for (const m of q) { if (m.t === 'aim') aim = m; else { if (m.t !== 'chat' && m.t !== 'react' && m.t !== 'typing') CHAT.stale(); recv(m); } } if (aim) recv(aim); } /* MP_BUBBLE_RECT: a room / turn / shot message may move the anchors: the frame-start rects are dropped */ /* only the newest aim matters */
  const sid = () => { try { const j = JSON.parse(sessionStorage.getItem('tp_mp') || 'null'); return j && j.code === S.code ? j.sid : null; } catch (e) { return null; } };
  function remember(on) { try { if (on) sessionStorage.setItem('tp_mp', JSON.stringify({ code: S.code, sid: S.sid, ...(S.you ? { you: S.you } : {}) })); else sessionStorage.removeItem('tp_mp'); } catch (e) {} }
  function status(s) { S.status = s; const t = el('mpConn'); if (t) { t.textContent = s === 'reconnecting' ? 'Reconnecting…' : s === 'connecting' ? 'Connecting…' : ''; t.hidden = !(s === 'reconnecting' || (s === 'connecting' && S.room)); }
    const m = el('mpCodeMsg'); if (m && !el('mpCode').hidden && S.status !== 'idle') { m.classList.remove('stk'); m.classList.toggle('wait', false); m.textContent = s === 'connecting' ? '' : s === 'offline' ? (MSG_OFF) : s === 'error' ? "Can't reach the game server" : s === 'connecting' && !S.room ? ('Connecting…') : ''; } }

  function recv(m) {
    switch (m.t) {
      case 'welcome': if (S.rejoin) { const q = S.rejoin; S.rejoin = null; if (m.sid !== q.sid) { log('rejoin: not my seat any more, leaving', S.code); quietOut(); break; } } /* a quiet rejoin got a new seat (an older server): not ours, gone unseen */
        joinDone(); S.welcomed = true; S.tries = 0; setTimeout(flushOut, 0); if (S.switchTo) { S.code = S.switchTo; store.set('mpCode', S.code); S.switchTo = null; tiles(); } S.you = m.you; S.sid = m.sid; S.T = m.T; remember(true); status('ok'); el('mpCode').hidden = true; room(m.room, true); if (!(m.room && m.room.phase === 'play')) mpHoldDone(); /* MP_REFRESH_COVER: the lobby is up */ try { const n = ((m.room && m.room.players) || []).length; tpa('mp_join', { players: n, new_room: n <= 1, course: m.room && m.room.course }); } catch (e) {} /* ANALYTICS */ break;
      case 'room': room(m.room); break;
      case 'aim': S.aimBuf = { n: m.n, d: m.d }; S.stats.aimIn++; if (m.n === S.curN && m.from === S.turn) { if (MP_AIM_LEAD === 2) { const t = performance.now(); S.aimP = S.aim && S.aimN === m.n ? { d: S.aim, at: S.aimAt } : null; S.aimAt = t; S.aimN = m.n; } S.aim = m.d; } break; /* (MP_AIM_LEAD 2: the sample before, for the look-ahead) */ /* kept per turn: a turn still queued picks up its latest aim when it starts */
      case 'shot': if (S.shotSeen != null && m.n <= S.shotSeen && m.re) break; S.shotSeen = Math.max(S.shotSeen || 0, m.n || 0); S.Q.push({ k: 'shot', m }); break; /* MP_SHOT_CATCH: (a resent one this phone already has is dropped) */
      case 'auto': S.Q.push({ k: 'auto', pid: m.pid }); break;
      case 'auto-cancel': S.Q = S.Q.filter(e => !(e.k === 'auto' && e.pid === m.pid)); break; /* MP_KICK: someone else took over an AUTO HIT this phone hadn't played yet */
      case 'timer': timer(m); break;
      case 'flyff': if (S.room && m.hole === S.room.hole) { S.flyFF = S.flyFF && S.flyFF.hole === m.hole ? S.flyFF : { hole: m.hole, by: {} }; S.flyFF.by[m.from] = !!m.on; } break; /* MP_FLY_FF_ALL: someone is (or stopped) holding fast-forward on this hole's fly-over */
      case 'flyskip': if (S.room && m.hole === S.room.hole) S.flySkip = m.hole; break; /* MP_FLY_SKIP_ALL: someone skipped this hole's fly-over (frame() ends mine) */
      case 'go': if (MP_EARLY_NEXT) { S.goSeen = m.n; if (S.resN === m.n && !$('#result').hidden) S.resHold = Math.min(S.resHold || 0, S.resAt + K.CARD_HOLD); } break; /* MP_EARLY_NEXT: the hitter tapped their card away: here the next turn may now take this card down after 1.7 s (CARD_HOLD), as before when that tap sent 'next' */
      case 'chat': if (!CHAT.echo('m', m.from, m.text)) { CHAT.msg(m.from, m.text); } break; /* (MP_OPT_CHAT: my own was shown when I sent it) */
      case 'typing': CHAT.typing(m.from, m.on); break;
      case 'camff': break;
        case 'ff': if (MP_FF_SHARE) S.ffR = { n: m.n, from: m.from, on: !!m.on }; break; /* MP_FF_SHARE: the shooter is holding fast-forward on this shot */
      case 'react': if (m.from !== S.you) { const k = m.from + m.e, t = performance.now(), B = S.rin || (S.rin = {}), o = B[k], n = m.n > 1 ? Math.min(m.n, 99) : 1, tot = o && t - o.at < K.REACT_WIN * 2.5 ? o.tot + n : n; B[k] = { tot, at: t }; CHAT.react(m.from, m.e, n, tot); } break; /* MP_REACT_BATCH: mine all played as I tapped them (an older server's echo is dropped); theirs: the burst's running count */
      case 'err': log('err', m.code, m.msg); if (S.rejoin && /^(taken|full|code|gone)$/.test(m.code)) { const q = S.rejoin, code = S.code; S.rejoin = null; if (m.code === 'gone' && q.you && !q.again) { joinDone(); S.want = false; const ws = S.ws; S.ws = null; S.welcomed = false; try { ws && ws.close(); } catch (e) {} S.code = ''; S.status = 'idle'; setTimeout(() => { if (!S.code && !S.room) { S.again = true; join(code, true); } }, 3000); break; } quietOut(); break; } /* a quiet rejoin refused: nothing on screen (gone: once more in 3 s, quietly: a server just restarted is given its rooms back by the other phones within a second or so) */
        if (S.joining && /^(taken|full|code)$/.test(m.code)) joinDone(); /* MP_CONNECT_FIRST: refused: the modal shows why (below) */
        if (S.switchTo && /^(taken|full|code|rate)$/.test(m.code)) { S.switchTo = null; tiles(); const x = el('mpCodeMsg'); x.classList.add('stk'); x.innerHTML = '<b></b><small></small>'; /* a room switch that didn't work: still in this room */
          x.firstChild.textContent = m.code === 'taken' ? `${CHARS[m.who] ? CHARS[m.who].name : 'That golfer'} is already in that room` : m.msg; x.lastChild.textContent = `You're still in ${S.code}.`; break; }
        if (m.code === 'taken') { S.want = false; const ws = S.ws; S.ws = null; try { ws && ws.close(); } catch (e) {} remember(false); S.code = ''; LOBBY.hide(); openCode(`${CHARS[m.who] ? CHARS[m.who].name : 'That golfer'} is already in that room`, 'Pick another golfer and try again.'); break; } /* golfers are one per room: change yours on the home wheel */ if (m.code === 'full') { S.want = false; try { S.ws && S.ws.close(); } catch (e) {} S.ws = null; remember(false); S.code = ''; LOBBY.hide(); openCode('That room is full (4 players)', 'Try another room code.'); break; }
        if (m.code === 'code') { S.want = false; try { S.ws && S.ws.close(); } catch (e) {} S.ws = null; remember(false); S.code = ''; LOBBY.hide(); openCode(m.msg); } else if (m.code === 'moved') { S.want = false; toast('Opened on another screen'); } else if (m.msg) toast(m.msg); break;
      case 'left': break;
      case 'removed': removed(); break; /* MP_KICK: the others removed me */
      case 'ended': if (MP_EMPTY_END) removed('This round ended'); break; /* MP_EMPTY_END: the round ended while nobody was in it */
    }
  }

  /* ---------- room state: lobby, round, cards ---------- */
  function room(R, fresh) {
    const was = S.room; S.room = R; if (NINES_PICK) NINE.mp = R.nine || '18'; /* NINES_PICK: in a room, the room's nine */ { const m = R.players.find(p => p.id === S.you); if (m && m.who !== S.myWho) { S.myWho = m.who; S.myLefty = m.who === S.homeWho ? S.homeLefty : handFor(m.who); const f = el('mpMe'); if (f && S.inRound) f.innerHTML = face(m.who, '', true); } } /* my golfer is the room's record of me (a rejoin keeps its seat's golfer) */
    if (R.phase === 'lobby') { S.lobHold = false; el('mpLobby').classList.remove('ld'); if (S.inRound) endRound(); LOBBY.show(); LOBBY.draw(); CARD.hide(); return; }
    if (!S.inRound && !el('mpLobby').hidden && R.phase === 'play') { S.lobHold = true; el('mpLobby').classList.add('ld'); } /* MP_LOAD_CARD: teeing off: the lobby stays until hole 1 is ready (loadHole) */
    if (!S.lobHold) LOBBY.hide();
    if (R.phase === 'play' || R.phase === 'hole' || R.phase === 'done') {
      if (!S.inRound) startRound(R);
      if (R.hole !== S.hole) { S.Q.push({ k: 'hole', n: R.hole, course: R.course }); S.hole = R.hole; S.logs = {}; S.flySkip = 0; S.flyFF = null; }
      if (R.phase === 'play' && R.turn && R.shotN !== S.turnN) { S.Q.push({ k: 'turn', n: R.shotN, R }); S.turnN = R.shotN;
        if (R.turn === S.you && R.tstate === 'aim' && S.waitHold !== R.shotN && (!S.loaded || FLY.on || HOLESYS.busy || S.Q.some(e => e.k === 'hole'))) { S.waitHold = R.shotN; S.waitAt = performance.now(); send({ t: 'act', hold: true }); } } /* MP_READY_ACT: my turn, but this phone is still building the hole or in its fly-over: my clock waits (the composer's pause, capped at the server's HOLD_CAP) until it's playable */
      if (R.phase !== 'play' && (!was || was.phase !== R.phase || fresh)) S.Q.push({ k: 'card', R });
    }
    STRIP.draw(); pump(); hudPar(); if (MP_KICK) { KICK.tick(performance.now()); const A = R.auto; if (A && A.by !== A.pid && R.away === A.pid) { const k = A.pid + ':' + A.by + ':' + R.shotN; if (k !== S.autoKey) { S.autoKey = k; if (A.by !== S.you) toast(`${nm(pl(A.by))} auto-hit for ${A.pid === S.you ? 'you' : nm(pl(A.pid))}`, 2600); } } }
  }
  function startRound(R) { window.__mpIn = true; try { tpa('mp_round_start', { players: (R.players || []).length, course: R.course }); } catch (e) {} /* ANALYTICS */
    S.inRound = true; S.loaded = false; S.hole = 0; S.turnN = -1; S.strN = null; /* (MP_AUTH) */ S.flySkip = 0; S.Q.length = 0; S.shotSeen = null; S.myWho = S.myWho || G.who; S.myLefty = G.lefty;
    clearInterval(S.iv); S.iv = setInterval(() => { if (S.inRound && MENU.on) { drain(); if (S.Q.length) pump(); } }, 250); /* (the frame loop skips the MP hook while the home screen is up) */
    app.classList.add('mp'); CHAT.mount(); el('mpMe').innerHTML = face(S.myWho, '', true); }
  function endRound() { /* back to the lobby (or out of the room): single player exactly as it was */ clearTimeout(S.holdTO); G.camHold = false; S.keepPred = null; if (window.__mpIn) tpa('mp_round_end', { hole: S.hole || null }); window.__mpIn = false; /* ANALYTICS */
    clearInterval(S.iv); S.inRound = false; S.loaded = false; S.Q.length = 0; S.turn = null; S.mine = false; S.shootAs = null; S.pend = null; S.hole = 0; S.turnN = -1;
    app.classList.remove('mp', 'mpWatch', 'mpMine', 'mpComp'); WIND.rng(null); unpin(); CHAT.unmount(); CARD.hide(); if (MP_KICK) KICK.hide(); timer({ ms: null });
    homePick(); applyModeTempo(); hudPar();
    if (!MENU.on) { try { QUIT.home(); } catch (e) { console.error(e); } } }
  function loadHole(n, course) { /* every phone swaps to the room's hole; the wind comes from the room's seed */
    S.loaded = false; const seedH = (S.room.seed ^ Math.imul(n, 0x9E3779B1)) >>> 0, cid = course || S.room.course;
    let fresh = false; if ((cid === 'hunt' || pinRot(cid)) && typeof PINS === 'object') { const ps = pinSeed(); S.pinSeeded = true; if (PINS.seed(undefined, cid) !== ps) { PINS.seed(ps); fresh = true; log('pins seed', ps); } } /* (OSL_PIN_ROT: OslerBrook's too) */ /* MP_PIN_SEED: the room's pins on every phone (a late joiner or a reload with a stale tp_pins too); a hole built with other pins (the home's Hunt 1) is built again */
    const go = () => { setTimeout(mpHoldDone, 0); clearTimeout(S.holdTO); G.camHold = false; S.keepPred = null; WIND.rng(rng(seedH), S.room.seed); if (n === 1) FLY.reset(); BOOT.on = false; if (MENU.on) setHome(false); playHole(); const bt = $('#boot'); if (bt && !bt.hidden) { bt.classList.add('done'); setTimeout(() => { if (!BOOT.on) bt.hidden = true; }, 600); } S.loaded = true; log('hole', n, 'ready'); pump(); };
    const card = !!(MENU.on); /* MP_LOAD_CARD: from the lobby: the lobby stays up with the small Loading pill over it (as between holes) until the hole is ready, built at full speed */
    const goC = () => { if (S.lobHold) { S.lobHold = false; LOBBY.hide(); el('mpLobby').classList.remove('ld'); } go(); };
    if (MENU.on) { MENU.course = cid; } const hold = !!window.__mpHoldDone; HOLESYS.go(cid, NINE.first(cid) + n - 1, [], goC, { pill: !hold && (!MENU.on || card), fresh, card: card && !hold }); /* (MP_REFRESH_COVER: under the splash, no loading pill) */ /* NINES_PICK: the room's hole n is the n-th of its nine */
  }
  const pinSeed = () => (S.room.seed ^ 0x2C1B3C6D) | 0; /* the Hunt's pins: from the room's per-game seed (the server deals a new one at every TEE OFF), kept apart from the wind's */
  function unpin() { if (!S.pinSeeded) return; S.pinSeeded = false; try { PINS.seed(null); } catch (e) {} } /* out of the round: single player's own random pins again */

  /* ---------- the event queue: one thing at a time, never under a flight or a fresh card ---------- */
  function busy(hold) { if (G.view === 'flight' || FLY.on && hold === 'fly') return true; const r = $('#result'); if (!r.hidden && performance.now() - S.resAt < hold) return true; return !!G.drop && S.mine; }
  function catchUp() { /* MP_CATCHUP: keep only what's current: the newest hole, its newest turn, its end-of-hole card, any shot after that turn (still in the air), and auto-hits this phone was asked to play */
    const Q = S.Q; let lt = -1, lh = -1; Q.forEach((e, i) => { if (e.k === 'turn') lt = i; else if (e.k === 'hole') lh = i; });
    const keep = Q.filter((e, i) => e.k === 'auto' || (e.k === 'hole' ? i === lh : e.k === 'turn' ? i === lt && i > lh : e.k === 'shot' ? i > lt && i > lh : e.k === 'card' ? i > lh : true)); log('catch-up', Q.length, '->', keep.length); Q.length = 0; Q.push(...keep);
    const R = S.room; if (R && R.phase === 'play' && R.turn === S.you && R.tstate === 'aim') send({ t: 'act' }); } /* my turn: I'm here (the server's idle clock starts again) */
  function pump() {
    if (S.catchT) { if (performance.now() < S.catchT) return; S.catchT = 0; catchUp(); }
    while (S.Q.length) { const e = S.Q[0];
      if (e.k === 'hole') { if (G.view === 'flight' || HOLESYS.busy || !CARD.done()) return; S.Q.shift(); CARD.hide(); loadHole(e.n, e.course); return; }
      if (!S.loaded) return;
      if (e.k === 'turn') { if (busy(K.CARD_HOLD) || S.pend || (MP_EARLY_NEXT && !$('#result').hidden && performance.now() < (S.resHold || 0)) || performance.now() < (S.qHold || 0)) return; /* (MP_CARD_SELF: qHold) */ S.Q.shift(); turn(e.R); continue; } /* MP_EARLY_NEXT: the turn came early: the card stays up as long as it did */
      if ((e.k === 'shot' || e.k === 'auto') && FLY.on) { FLY.end(true); return; } /* MP_FLY_SHOT_GLIDE: a shot mid fly-over: the Skip glide back to the tee first (FLY.on until it lands), then the shot */
      if (e.k === 'shot') { if (G.view === 'flight') return; S.Q.shift(); replay(e.m); continue; }
      if (e.k === 'auto') { if (G.view === 'flight') return; S.Q.shift(); autoHit(e.pid); continue; }
      if (e.k === 'card') { if (busy(K.HOLE_CARD_HOLD) || S.pend || performance.now() < (S.qHold || 0)) return; S.Q.shift(); CARD.show(e.R); continue; }
      S.Q.shift(); }
  }
  function turn(R) {
    const p = R.players.find(x => x.id === R.turn); if (!p || !p.ball) return; const same = S.keepPred === true && S.turn === p.id && !G.drop && Math.hypot(G.ball.u - p.ball.u, G.ball.v - p.ball.v) < .05; S.keepPred = null; clearTimeout(S.holdTO); G.camHold = false; /* MP_TURN_SMOOTH: same: the golfer who just played goes again, their shot already set up where the ball lies */ S.turn = p.id; S.curN = R.shotN; S.mine = p.id === S.you; S.shootAs = null; S.aim = S.aimBuf && S.aimBuf.n === S.curN && !S.mine ? S.aimBuf.d : null; S.turnAt = performance.now();
    clearTimeout(G.resTO); $('#result').hidden = true; app.classList.remove('resulting', 'flying', 'previewing', 'swinging'); if (G.drop) DROP.close();
    if (G.who !== p.who) { G.who = AV.has(p.who) ? p.who : 'neil'; AV.setChar(G.who); } { const lf = S.mine ? S.myLefty : !!p.lefty; if (!same || G.lefty !== lf) { G.lefty = lf; setHand(false); } }
    G.stroke = p.ball.stroke; G.log = S.logs[p.id] || (S.logs[p.id] = []); G.gimmeAdd = 0;
    if (S.mine) try { const e = [...S.ends].reverse().find(x => x.by === 'me'), d = e && !e.holed && e.lie === 'green' && p.ball.lie === 'green' && p.ball.stroke > 1 ? Math.hypot(p.ball.u - e.u, p.ball.v - e.v) : 0; if (d > .33) { log('ball-check', 'moved', (d * 3).toFixed(1), 'ft', JSON.stringify({ end: [e.u, e.v], now: [p.ball.u, p.ball.v] })); } } catch (er) {} /* MP_BALL_CHECK */
    if (same) {} /* MP_TURN_SMOOTH: already set up */ else { setupShotSliced(p.ball.u, p.ball.v, p.ball.lie === 'tee' && p.ball.stroke === 1 ? 'tee' : p.ball.lie); S.preAfter = !!(PRE_HUSHED && S.mine); if (S.preAfter && !CJ.g) { S.preAfter = false; AV.say(preShotLine(), { pre: true }); } } /* PRE_LINE_LIVE: the line it took down named the last setup's club */
    G.view = 'swing'; G.aimGoal = 0; aimFrame = null; if (!same) G.preview = null; /* MP_TURN_SMOOTH (Neil 12:17, "2 in a row wasn't smooth at all, it should feel like the regular game"): the look ahead at the next shot that follows every shot (G.preview) carries on and eases out as in single player; dropping it here snapped the camera from high over the course down to the ball */ if (!(CJ.g)) rings.visible = tracer.visible = tracerInk.visible = true; tracerDirty = true; /* (MP_TURN_SLICE: still setting up: caddieDone shows them) */
    if (!FLY.on && !same) startCamTween(1.2); puttView(); updateHUD();
    if (app.classList.contains('mpWatch') !== !S.mine) app.classList.remove('kbWas'); /* MP_KB_INSLOT: a new panel: its slide-in may play */ app.classList.toggle('mpWatch', !S.mine); app.classList.toggle('mpMine', S.mine);
    if (S.mine) { S.aimLast = ''; if (S.compOpen || CHAT.focused()) CHAT.yourTurn(); else CHAT.close(); }
    else CHAT.watchMode();
    requestAnimationFrame(() => CHAT.follow()); setTimeout(() => CHAT.follow(), 450); /* MP_BUB_FOLLOW: now, and once the panel and strip have slid in */
    if (S.mine && !S.shootAs) NUDGE.arm(same); else NUDGE.stop(); /* TURN_*: the your-turn nudge waits for the camera and the fly-over, then plays (frame) */
    if (S.mine) sideTop();
    BANNER.set(); STRIP.draw(); RING.set(); log('turn', S.turnN, nm(p), S.mine ? '(me)' : '');
  }

  /* ---------- aim: streamed from the active phone at ~10 Hz, smoothed on the others ---------- */
  const r4 = x => Math.round(x * 1e4) / 1e4;
  function aimOut(now) { if (now - S.aimT < (K.AIM_MIN)) return; if (G.view !== 'swing' && G.view !== 'aim') return; if (CJ.g) return; /* MP_TURN_SLICE: the caddie is still choosing: nothing half-made goes out */ /* (MP_AIM_EDGE: the clock is the last send, so the first change after a still moment goes at once) */
    const d = { u: r4(G.dir.u), v: r4(G.dir.v), D: r4(G.D), c: r4(G.curve || 0), h: r4(G.height || 0), s: r4(G.spinX || 0), k: G.club, m: G.mode, g: G.aimGoal ? 1 : 0, w: [Math.round(G.wind.mph * 10) / 10, Math.round(G.wind.ang * 100) / 100], l: G.lefty ? 1 : 0 }, j = JSON.stringify(d);
    if (j !== S.aimLast) { let own = 0; { const k = j.replace(/"w":\[[^\]]*\],?/, ''); own = k !== S.aimOwn ? 1 : 0; if (!own && now - S.aimT < K.AIM_MS) return; S.aimOwn = k; } S.aimLast = j; S.aimT = now; if (send(own && MP_KICK ? { t: 'aim', d, in: 1 } : { t: 'aim', d })) S.stats.aimOut++; } } /* MP_AIM_EDGE: the wind alone waits the full 100 ms */ /* MP_KICK: in:1 = the player's own aim changed (a wind update alone isn't them playing) */
  function aimIn(dt) { const A = S.aim; if (!A || (G.view !== 'swing' && G.view !== 'aim') || FLY.on) return; if (CJ.g) return; /* MP_TURN_SLICE: my own set-up first (the streamed aim then eases in from the caddie's pick, as it did after v414's set-up in one go) */
    if (A.m !== G.mode) setMode(A.m, true); if (A.k !== G.club) setClub(A.k, false);
    if (!!A.l !== !!G.lefty) { G.lefty = !!A.l; setHand(false); }
    if ((A.g ? 1 : 0) !== (G.aimGoal ? 1 : 0)) { G.aimGoal = A.g ? 1 : 0; G.view = A.g ? 'aim' : 'swing'; aimFrame = null; measure(); }
    let Au = A.u, Av = A.v, AD = A.D, Ac = A.c; if (MP_AIM_LEAD === 2 && S.aimP && S.aimN === S.curN) { const P0 = S.aimP.d, gap = S.aimAt - S.aimP.at, age = performance.now() - S.aimAt; /* MP_AIM_LEAD 2: ahead along the last step (two samples a step apart, the newest still fresh), by its age, at most 60 ms */
      if (gap < K.AIM_MS * 2.2 && age < K.AIM_MS * 1.5 && P0.k === A.k && P0.m === A.m) { const f = Math.min(age, 60) / Math.max(K.AIM_MS * .8, gap); Au += (A.u - P0.u) * f; Av += (A.v - P0.v) * f; AD += (A.D - P0.D) * f; Ac += ((A.c || 0) - (P0.c || 0)) * f; } }
    const k = 1 - Math.exp(-dt * (16)), du = Au - G.dir.u, dv = Av - G.dir.v, dD = AD - G.D, dc = Ac - (G.curve || 0); /* MP_AIM_LEAD: eases 16/s (12 before) */
    if (Math.abs(du) + Math.abs(dv) > 1e-5 || Math.abs(dD) > 1e-3 || Math.abs(dc) > 1e-4 || G.height !== A.h || G.spinX !== A.s) {
      const u = G.dir.u + du * k, v = G.dir.v + dv * k, L = Math.hypot(u, v) || 1; G.dir = { u: u / L, v: v / L }; G.D += dD * k; G.curve = (G.curve || 0) + dc * k; G.height = A.h; G.spinX = A.s; tracerDirty = true;
      if (performance.now() - (S.hudT || 0) > 120) { S.hudT = performance.now(); updateHUD(); } }
    if (A.w) { G.wind = { mph: Math.max(WIND_MIN, A.w[0]), ang: A.w[1] }; const n = Math.round(A.w[0]); if (n !== S.windShown) { S.windShown = n; const w = el('windNum'); if (w) w.innerHTML = `${n}<small>mph</small>`; } updateWindArrow(); } }

  /* ---------- shots: seeded on the shooter, replayed from the same inputs everywhere else ---------- */
  const _launch = launch, _finish = finishShot;
  function seeded(seed, fn) { const R0 = Math.random; Math.random = rng(seed); try { return fn(); } finally { Math.random = R0; } }
  const packPts = P => { const n = P.length, st = Math.max(1, Math.ceil(n / 48)), o = []; for (let i = 0; i < n; i += st) { const q = P[i]; o.push([Math.round(q.x), Math.round(q.y), q.ph === 'down' ? 1 : 0, +(q.w || 0).toFixed(2), Math.round(q.t)]); } if (n && (n - 1) % st) { const q = P[n - 1]; o.push([Math.round(q.x), Math.round(q.y), q.ph === 'down' ? 1 : 0, +(q.w || 0).toFixed(2), Math.round(q.t)]); } return o; };
  const kfKeep = (P, tol, keepT) => { const n = P.length, mk = new Uint8Array(n); mk[0] = mk[n - 1] = 1; if (keepT != null) for (let i = 0; i < n; i++) if (P[i].t >= keepT) mk[i] = 1; /* MP_AUTH: which samples stay: each dropped one is within tol yd of the line between the kept ones round it, at its own time (so the pace is kept too); the cup's own fall (from keepT) all stays */
    const st = []; for (let a = 0, i = 1; i < n; i++) if (mk[i]) { st.push(a, i); a = i; }
    while (st.length) { const b = st.pop(), a = st.pop(); if (b - a < 2) continue; const A = P[a], B = P[b], dt = B.t - A.t; let w = -1, wd = tol; for (let i = a + 1; i < b; i++) { const p = P[i], k = dt > 1e-9 ? (p.t - A.t) / dt : (i - a) / (b - a), d = Math.hypot(p.x - A.x - (B.x - A.x) * k, p.y - A.y - (B.y - A.y) * k, p.z - A.z - (B.z - A.z) * k); if (d > wd) { wd = d; w = i; } } if (w >= 0) { mk[w] = 1; st.push(a, w, w, b); } }
    const o = []; for (let i = 0; i < n; i++) if (mk[i]) o.push(i); return o; };
  const kfPack = (P, tol, keepT) => { const n = P ? P.length : 0; if (!n) return null; let K = null; for (let k = 0; k < 8; k++) { K = kfKeep(P, tol, keepT); if (K.length <= MP_AUTH.max) break; tol *= 2; } /* MP_AUTH: the kept samples as ints (ms, 1/1000 yd), each the step from the last; the last sample exact */
    const q = []; let pt = 0, px = 0, py = 0, pz = 0; for (let j = 0; j < K.length - 1; j++) { const p = P[K[j]], t = Math.round(p.t * 1000), x = Math.round(p.x * 1000), y = Math.round(p.y * 1000), z = Math.round(p.z * 1000); q.push(t - pt, x - px, y - py, z - pz); pt = t; px = x; py = y; pz = z; }
    const L = P[n - 1]; return { q, z: [L.t, L.x, L.y, L.z] }; };
  const kfUnpack = o => { const P = [], q = o.q || []; let t = 0, x = 0, y = 0, z = 0; for (let i = 0; i + 3 < q.length; i += 4) { t += q[i]; x += q[i + 1]; y += q[i + 2]; z += q[i + 3]; P.push({ t: t / 1000, x: x / 1000, y: y / 1000, z: z / 1000 }); } const L = o.z; if (P.length && P[P.length - 1].t > L[0]) P[P.length - 1].t = L[0]; P.push({ t: L[0], x: L[1], y: L[2], z: L[3] }); return P; };
  const pathPack = R => { const g = R.gnd, ev = g.events || [], hT = (ev.find(e => e.type === 'holed') || {}).t; /* MP_AUTH: the shooter's ball: its path and its result */
    const o = { e: [R.end.u, R.end.v], el: R.endLie, h: R.holed ? 1 : 0, ll: R.lieLand, r: R.roll, g: kfPack(g.pts, MP_AUTH.gTol, hT), gl: g.lie, gh: g.holed ? 1 : 0, ev: ev.map(e => e.lie ? [+e.t.toFixed(5), e.type, e.lie] : [+e.t.toFixed(5), e.type]) };
    if (!R.putt && R.air) { const ti = PLAN_TREE ? TREES.indexOf(PLAN_TREE) : -1; Object.assign(o, { a: kfPack(R.air, MP_AUTH.aTol), la: [R.land.u, R.land.v], c: R.carry, ap: R.apex, ht: R.hitT, st: R.sinkT, rd: R.rd ? [R.rd.u, R.rd.v] : null, ...(ti >= 0 ? { ti } : {}) }); }
    return o; };
  const pathUse = (R, o) => { if (!o || !o.g || !o.e) return; const gp = kfUnpack(o.g); /* MP_AUTH: this phone's re-simulated ball path and result give way to the shooter's (before the first frame plays it) */
    R.gnd = { pts: gp, events: (o.ev || []).map(e => e[2] ? { t: e[0], type: e[1], lie: e[2] } : { t: e[0], type: e[1] }), lie: o.gl, holed: !!o.gh }; R.end = { u: o.e[0], v: o.e[1] }; R.endLie = o.el; R.holed = !!o.h; R.lieLand = o.ll; if (Number.isFinite(o.r)) R.roll = o.r;
    if (!R.putt && o.a) { const air = kfUnpack(o.a), Ta = air[air.length - 1].t; R.air = air; R.P = t => { const a = sampleAt(air, t * Ta); return { u: a.x, v: -a.z, y: a.y + BALL_R }; }; R.dur = Ta / 1.6 + .1; R.land = { u: o.la[0], v: o.la[1] }; R.carry = o.c; R.apex = o.ap; R.hitT = o.ht; R.sinkT = o.st; if (o.rd) R.rd = { u: o.rd[0], v: o.rd[1] }; PLAN_TREE = o.ti != null ? TREES[o.ti] || null : R.lieLand === 'trees' ? PLAN_TREE : null; R.landSide = undefined; R.nearGreen = undefined; R.lcam = undefined;
      PC.arm(R, G.mode === 'full' || G.mode === 'power' || G.mode === 'punch'); } };
  const unpackPts = A => (A || []).map(([x, y, d, w, t]) => ({ x, y, ph: d ? 'down' : 'back', w, t }));
  launch = function (sw) {
    if (!S.inRound) return _launch(sw);
    const as = S.shootAs || (S.mine ? S.you : null); if (!as) return; if (S.strN != null && S.strN === S.curN && performance.now() - S.launchAt < 20000) { log('second strike on turn', S.curN, 'dropped'); return; } /* MP_AUTH: one shot a turn: the room takes only the first, so a second strike here (a repeated swing event, an AUTO HIT racing a swing) would play a ball nobody else sees (after 20 s the room may truly be offering the turn again: a lost shot) */ /* watching: the swing never reaches here (input is blocked), but never fire someone else's shot */
    if (CJ.g) caddieSync(); /* MP_TURN_SLICE: the packet below is the final pick's state (_launch would finish it only after the packet was made) */
    const seed = (Math.random() * 4294967296) >>> 0, ls = G.lastSwing || { pts: [], curveDeg: sw.curveDeg, q: 1, wob: { rms: 0, word: 'smooth' } };
    const d = { sw: { p: sw.p, ratio: sw.ratio, curveDeg: sw.curveDeg }, seed, ball: { ...G.ball }, lie: G.lie, club: G.club, mode: G.mode, dir: { ...G.dir }, D: G.D, Feff: G.Feff, curve: G.curve, spinX: G.spinX, height: G.height, wind: { ...G.wind }, lefty: !!G.lefty, who: G.who, puttMax: G.puttMax, aimT: G.aimT,
      lsw: { curveDeg: ls.curveDeg, q: ls.q, wob: ls.wob, pts: packPts(ls.pts || []) }, tb: tableCache && tableCache.mp ? tableCache.mp : null, stroke: G.stroke };
    seeded(seed, () => _launch(sw));
    const R = G.shot; if (!R) return; const ob = R.endLie === 'ob' && R.lieLand !== 'water', water = R.endLie === 'water' || R.lieLand === 'water' || ob;
    d.chk = { u: R.end.u, v: R.end.v, lu: R.land.u, lv: R.land.v }; if (R.fl) d.fl = R.fl; try { d.path = pathPack(R); } catch (e) { console.error(e); } /* MP_AUTH: the ball's path and result, as played here */
    S.shotSeen = Math.max(S.shotSeen || 0, S.curN); S.strN = S.curN; /* (MP_AUTH: struck this turn) */
    sendR({ t: 'shot', as: as !== S.you ? as : undefined, auto: !!S.autoNow, d, ...(MP_GONE_NEXT ? { dur: flightMs(R) } : {}), res: { u: R.end.u, v: R.end.v, lie: R.endLie, holed: !!R.holed, water, toPin: Math.hypot(PIN.u - R.end.u, PIN.v - R.end.v) } });
    S.ends.push({ n: S.curN, u: R.end.u, v: R.end.v, lie: R.endLie, holed: !!R.holed, by: 'me' }); if (S.ends.length > 200) S.ends.shift();
    S.hitN = S.curN; /* this turn's shot is struck */ S.lastBy = S.you;
    S.pend = { as, auto: !!S.autoNow, n: S.curN, sentNext: false }; S.autoNow = false; S.stats.shots++; S.launchAt = performance.now(); setTimeout(() => { BANNER.set(); STRIP.draw(); }, 0); /* MP_FEEL: the launch frame does nothing extra; held bubbles come a beat later (CHAT.tick) */ log('shot', S.curN, 'end', R.end.u.toFixed(3), R.end.v.toFixed(3), R.endLie);
  };
  function flightMs(R) { try { const gp = R.gnd && R.gnd.pts, T = gp && gp.length ? gp[gp.length - 1].t : 0; return Math.min(60000, Math.round(((R.dur || 0) + T / (R.putt ? 2.7 : 1.25)) * 1000)); } catch (e) { return 0; } } /* MP_GONE_NEXT: the air time plus the roll, as updateFlight plays them */
  function replay(m) { /* someone else's shot: the same state, the same table, the same seed -> the same flight */
    const d = m.d; if (!d) return; /* (the sender never gets its own shot back: one from the proxy playing for me is replayed like any other) */
    if (CJ.g) caddieSync(); /* MP_TURN_SLICE: a set-up still running finishes before the shooter's state is written (as v414's had, all of it: the tree grace and the plan caches it leaves) */
    if (MP_KICK && m.from === S.you) NUDGE.stop(); /* MP_KICK: someone AUTO HIT for me: my your-turn nudge (TURN_*) stops now, not at the next turn */
    if (FLY.on) FLY.stop(); clearTimeout(G.resTO); $('#result').hidden = true; app.classList.remove('resulting');
    if (G.who !== d.who) { G.who = AV.has(d.who) ? d.who : 'neil'; AV.setChar(G.who); } G.lefty = d.lefty; setHand(false);
    G.ball = { ...d.ball }; G.lie = d.lie; G.club = d.club; G.mode = d.mode; applyModeTempo(); G.Feff = d.Feff; G.puttMax = d.puttMax;
    G.dir = { ...d.dir }; G.D = d.D; G.curve = d.curve; G.spinX = d.spinX; G.height = d.height; G.wind = { ...d.wind }; G.stroke = d.stroke || G.stroke;
    placeBall(); G.lastSwing = { pts: unpackPts(d.lsw && d.lsw.pts), curveDeg: d.lsw ? d.lsw.curveDeg : d.sw.curveDeg, q: d.lsw ? d.lsw.q : 1, wob: d.lsw && d.lsw.wob || { rms: 0, word: 'smooth' } };
    if (d.tb && d.mode !== 'putt') { const k = { dir: G.dir, D: G.D, Feff: G.Feff, h: G.height, c: G.curve, s: G.spinX }; G.dir = { ...d.tb.dir }; G.D = d.tb.D; G.Feff = d.tb.Feff; G.height = d.tb.h; if (d.tb.c != null) { G.curve = d.tb.c; G.spinX = d.tb.s; } planCache = { key: '' }; tableCache = { key: '' }; planShot(); G.dir = k.dir; G.D = k.D; G.Feff = k.Feff; G.height = k.h; G.curve = k.c; G.spinX = k.s; } /* (an old phone's table has no c, s: as before) */
    planCache = { key: '' }; G.aimT = d.aimT || 0; G.aimGoal = 0; G.view = 'swing';
    S.replaying = { n: m.n, auto: !!m.auto, from: m.from }; S.lastBy = m.by || m.from; S.hitN = S.curN; /* (MP_AIM_TAG_LIVE: struck) */
    REPLAY_FL = d.fl && Number.isFinite(d.fl.sp) ? d.fl : null; try { seeded(d.seed, () => _launch(d.sw)); } finally { REPLAY_FL = null; } /* (an older phone's shot has no fl: replayed as before) */ S.stats.replays++; if (d.path && G.shot) { const R = G.shot, e = Math.hypot(R.end.u - d.path.e[0], R.end.v - d.path.e[1]), hm = !!R.holed !== !!d.path.h; if (e > 1e-6 || hm) { S.stats.simOff = (S.stats.simOff || 0) + 1; if (hm) S.stats.simHoled = (S.stats.simHoled || 0) + 1; log('replay sim off', e.toFixed(4), hm ? 'holed ' + !!R.holed + ' vs ' + !!d.path.h : ''); } try { seeded((d.seed + 1) >>> 0, () => pathUse(R, d.path)); } catch (er) { console.error(er); } } /* MP_AUTH: what this phone's own simulation would have shown (logged), then the shooter's path and result in its place */
    const R = G.shot, c = d.chk; if (R) { S.ends.push({ n: m.n, u: R.end.u, v: R.end.v, lie: R.endLie, holed: !!R.holed, by: 'replay' }); if (S.ends.length > 200) S.ends.shift(); }
    if (R && c) { const e = Math.hypot(R.end.u - c.u, R.end.v - c.v); S.lastMiss = e; if (e > 1e-6) { S.stats.mismatch++; log('replay mismatch', e); } else log('replay ok', m.n, R.end.u.toFixed(3), R.end.v.toFixed(3)); }
    BANNER.set(); STRIP.draw();
  }
  finishShot = function () {
    if (!S.inRound) return _finish();
    const P = S.pend, mine = !!P && !P.sentNext, auto = mine ? P.auto : !!(S.replaying && S.replaying.auto), rn = mine ? P.n : S.replaying ? S.replaying.n : null, byP = mine ? P.as : S.replaying ? S.replaying.from : null; /* (byP: MP_TURN_SMOOTH) */
    { const by = mine ? P.as : S.replaying ? S.replaying.from : null; S.trWait = by && rn != null ? { n: rn, pid: by } : null; } /* MP_TRACER_NEXT: whose next shot the tracer would now show */
    const Sh = G.shot, quiet = !!Sh && (!mine || (Sh.endLie !== 'water' && Sh.endLie !== 'ob' && Sh.lieLand !== 'water' && (!!Sh.putt || (['chip', 'pitch', 'flop', 'sand'].includes(G.prev && G.prev.mode) && (!!Sh.holed || Sh.endLie === 'green'))))); /* (in the water: the hitter's card stays, it has the drop) */ /* MP_CARD_SELF: no card for someone else's shot, or after my putt / my chip that finishes on the green */
    RES_QUIET = quiet; let held = false; try { _finish(); } finally { held = RES_QUIET === 2 && G.view === 'result'; RES_QUIET = false; } S.resAt = performance.now(); S.replaying = null; /* (held: a card that would have stayed up was kept down) */
    const res = $('#result'), holed = res.classList.contains('final'), water = !!res.querySelector('[data-a="penalty"]');
    if (holed) { res.classList.remove('final'); const c = $('#resCard'); if (c) c.innerHTML = ''; } /* MP_ONE_HOLE_CARD: the shot's own card; the hole's card is the group one at the end */
    res.querySelectorAll('.mpAuto').forEach(x => x.remove()); if (auto) { const t = document.createElement('span'); t.className = 'mpAuto'; t.textContent = 'AUTO'; $('#resWord').appendChild(t); }
    S.keepPred = water ? null : predictKeep(byP, holed); if (S.keepPred === false && !G.drop) { G.camTween = null; G.camHold = true; clearTimeout(S.holdTO); S.holdTO = setTimeout(unhold, 9000); } /* MP_TURN_SMOOTH: someone else is next: the camera waits here for them (9 s at most) */
    const keep = a => { res.querySelectorAll('#resBtns .btn').forEach(b => { if (!a.includes(b.dataset.a)) b.remove(); }); };
    if (!mine) { keep([]); if (!holed) { clearTimeout(G.resTO); G.resTO = setTimeout(() => { if (!S.mine) { $('#result').hidden = true; app.classList.remove('resulting'); } }, 2750); } }
    else if (holed) { keep([]); clearTimeout(G.resTO); const hh = held ? MP_CARD_SELF.holed : K.HOLE_CARD_HOLD; if (held && MP_CARD_SELF.word) { const w = $('#resWord').textContent; if (w) showStamp(w, ''); } if (MP_EARLY_NEXT) nextOut(true, null, hh); else setTimeout(() => nextOut(true), hh); } /* (MP_CARD_SELF: no card: its score word as a stamp, and the room waits the shorter hold) */ /* MP_EARLY_NEXT: reported now; the card still holds 2.6 s here and on every phone (pump) */
    else if (water) { keep(['penalty', 'drop']); if (P.auto || P.as !== S.you) setTimeout(() => { const b = $('#resBtns [data-a="penalty"]'); if (b) b.click(); }, 1400); }
    else if (MP_EARLY_NEXT && !res.hidden && !G.drop) { nextOut(false, G.stroke + 1, K.RES_MS); S.goN = rn; } /* MP_EARLY_NEXT: the ball's next spot and lie are set by now (setupShotSliced sets them in its first, synchronous step; only a water drop moves it later): the same report Play on would send, now */
    if (!mine && holed) { const pnl = el('mpPanel'); app.style.removeProperty('--mpFinTop'); if (pnl && pnl.offsetHeight) { const h = res.offsetHeight, room = pnl.offsetTop - 12; if (res.offsetTop + h > room) app.style.setProperty('--mpFinTop', Math.max(8, room - h) + 'px'); } } /* MP_RES_UP: the holed card keeps its place unless it would reach the panel; then it sits just above it */
    S.qHold = held ? S.resAt + (holed ? MP_CARD_SELF.holed : MP_CARD_SELF.hold) : 0; /* MP_CARD_SELF: the card that isn't shown still holds the next step a moment */
    if (MP_EARLY_NEXT) { S.resN = rn; S.resHold = res.hidden ? 0 : S.resAt + (holed ? K.HOLE_CARD_HOLD : !mine && rn != null && S.goSeen === rn ? K.CARD_HOLD : 6000); } /* a turn waits under this card: a holed one for 2.6 s, any other until it goes (its own 2.75 s, or a tap on the hitter's phone); on the others a hitter's tap ('go') lets it through after 1.7 s, as when that tap sent 'next' */
    BANNER.set(); setTimeout(pump, 50);
  };
  function predictKeep(by, holed) { /* MP_TURN_SMOOTH: true = the shooter plays again. The server's rule (nextTurn): tee shots in order first, then farthest from the hole */
    try { const R = S.room; if (!R || !by) return null; if (holed) return false; const me = R.players.find(p => p.id === by); if (!me) return null;
      const tp = Math.hypot(PIN.u - G.ball.u, PIN.v - G.ball.v), live = R.players.filter(p => p.id !== by && p.ball && !p.ball.done && !p.out);
      if (live.some(p => p.ball.stroke === 1 && p.ball.lie === 'tee' && !p.ball.left)) return false;
      for (const p of live) { const t = p.ball.toPin; if (typeof t !== 'number') return null; if (Math.abs(t - tp) < .02) return null; if (t > tp) return false; }
      return true; } catch (e) { return null; } }
  function unhold() { clearTimeout(S.holdTO); if (!G.camHold) return; G.camHold = false; if (S.inRound && !FLY.on) startCamTween(1.2); } /* MP_TURN_SMOOTH: the turn never came (or the hole moved on): back to the swing view */
  function nextOut(holed, stroke, hold) { const P = S.pend; if (!P || P.sentNext) return; P.sentNext = true; /* (MP_EARLY_NEXT: stroke = the one Play on will make it; hold = ms of card left) */
    const b = G.ball, toPin = Math.hypot(PIN.u - b.u, PIN.v - b.v), st = stroke == null ? G.stroke : stroke;
    if (!sendR({ t: 'next', as: P.as !== S.you ? P.as : undefined, stroke: st, strokes: st, ball: { u: b.u, v: b.v }, lie: G.lie, toPin, holed: !!holed, ...(MP_EARLY_NEXT && hold > 0 ? { hold: Math.round(hold) } : {}) })) { P.sentNext = false; if (holed) setTimeout(() => nextOut(true), 1000); return; } /* (MP_FEEL off: offline for a moment, tried again once the socket is back) */
    log('next', S.curN, holed ? 'holed in ' + G.stroke : 'stroke ' + G.stroke + ' ' + G.lie + ' ' + toPin.toFixed(1)); S.pend = null; setTimeout(pump, 50); }
  function settle() { const P = S.pend; if (!P || P.sentNext) return; if (G.view === 'flight' || G.view === 'result' || !$('#result').hidden || G.drop) return; nextOut(false); } /* the shooter's ball is ready for the next shot (played on, replayed, or dropped) */
  function autoHit(pid) { /* the turn clock ran out (or the golfer dropped): the default aim and club, an average swing */
    if (pid !== S.turn) return; if (pid !== S.you && S.mine) return; if (MP_KICK && S.room && (S.room.tstate !== 'aim' || S.room.turn !== pid)) return; /* MP_KICK: already played (another phone's AUTO HIT got there first) */ if (SW.phase !== 'idle') cancelSwing();
    CHAT.close(true); S.shootAs = pid; S.autoNow = true; S.aim = null; if (FLY.on) FLY.stop();
    setupShot(G.ball.u, G.ball.v, G.lie); G.view = 'swing'; G.aimGoal = 0; G.aimT = 0;
    const putt = G.mode === 'putt', ps = pStar(); G.lastSwing = { pts: [], curveDeg: K.AUTO_CURVE, q: 1 / K.AUTO_TEMPO, wob: { rms: 1.2, word: 'wobbly' } };
    log('auto', nm(pl(pid)));
    { const r = Math.random(), sg = Math.random() < .5 ? -1 : 1, terr = PERFECT * .4 + r * (PERFECT * .6 + .15), cv = (Math.random() * 2 - 1) * 4 * r, pw = putt ? .95 + Math.random() * .07 : 1 - r * .05 + (Math.random() - .5) * .02; /* MP_AUTO_VARY: r 0 = a perfect strike .. 1 = an average, slightly off one */
      G.lastSwing.curveDeg = cv; G.lastSwing.q = 1 / Math.exp(terr); launch({ p: ps * pw, ratio: TEMPO * Math.exp(sg * terr), curveDeg: cv }); return; }
    }

  /* ---------- turn clock ring (idle or reconnecting), drawn on the active golfer for everyone ---------- */
  function timer(m) { S.timer = MP_KICK && m.nudge ? { pid: m.pid, nudge: true, why: 'nudge' } : m.ms == null ? null : { pid: m.pid, end: performance.now() + m.ms, total: m.total || m.ms, why: m.why }; /* MP_KICK: the nudge has no countdown */ RING.set(); STRIP.draw(); }
  const RING = (() => { const r = document.createElement('div'); r.className = 'mpRing'; r.innerHTML = '<b></b>'; let on = false; /* no SVG inside: AV.setChar clears every svg in #player */
    return { set() { const T = S.timer; on = !!T && S.inRound && T.pid === S.turn; r.hidden = !on; r.classList.toggle('nudge', on && !!T.nudge); if (on && T.nudge) { r.firstChild.textContent = ''; r._s = null; r.style.setProperty('--k', 1); } if (on) { const p = el('player'); if (r.parentNode !== p) p.appendChild(r); } { const p = el('player'); if (p) p.classList.toggle('ringOn', !r.hidden && r.parentNode === p); } /* HAS_CLASS: #player.ringOn = the ring shown in #player */ },
      tick(now) { if (!on || S.timer.nudge) return; const T = S.timer, left = Math.max(0, T.end - now), k = Math.min(1, left / T.total); r.style.setProperty('--k', k.toFixed(3)); const s = Math.ceil(left / 1000); if (s !== r._s) { r._s = s; r.firstChild.textContent = s; } } }; })();

  /* ---------- TURN_*: "it's your turn" (your phone only). 0 s: stamp + glow + buzz; ~20 s with no touch: the reminder. Any touch (or your shot, or the turn moving on) ends it ---------- */
  const NUDGE = (() => { const NK = { REMIND: 20000, GAP: 8000, BUZZ: [60, 80, 60], BUZZ2: [90, 90, 90] }; /* the reminder: 20 s after the turn came, and never sooner than 8 s after the stamp */
    let armed = -1, n = -1, t0 = 0, rem = false, tag = null, still = false;
    const any = true, first = () => String(nm(me())).trim().split(/\s+/)[0] || 'you';
    const ready = () => S.loaded && !FLY.on && !HOLESYS.busy && (G.view === 'swing' || G.view === 'aim') && $('#result').hidden && SW.phase === 'idle' && CARD.done();
    function stop() { armed = -1; n = -1; rem = false; app.classList.remove('turnGlow', 'turnGlow2'); if (tag) tag.hidden = true; }
    function arm(st) { stop(); still = !!st; if (any && S.mine && !S.shootAs) armed = S.curN; } /* (st: MP_TURN_SMOOTH, the same golfer again) */
    function go(now) { n = armed; armed = -1; t0 = now;
      showStamp(`${face(S.myWho, 'turnFace', true)}${still ? 'STILL YOUR TURN!' : 'YOUR TURN!'}`, still ? `Go again, ${esc(first())}` : `You're up, ${esc(first())}`);
      app.classList.add('turnGlow'); buzz(NK.BUZZ); log('nudge', n); }
    function remind() { rem = true; log('nudge: reminder', n);
      AV.say(`Still you, ${first()}!`, { mood: 'sad', force: true });
      if (!tag) { tag = document.createElement('div'); tag.id = 'turnTag'; tag.textContent = 'Still your turn'; } const w = el('dialWrap'); if (w && tag.parentNode !== w) w.appendChild(tag); tag.hidden = false;
      app.classList.add('turnGlow', 'turnGlow2'); buzz(NK.BUZZ2); }
    function tick(now) {
      if (armed >= 0) { if (armed !== S.curN || !S.mine || S.shootAs) { armed = -1; return; } if (ready()) go(now); return; }
      if (n < 0) return; if (n !== S.curN || !S.mine || S.shootAs || S.pend) { stop(); return; }
      if (!rem && !S.compOpen && now >= Math.max((S.readyN === S.curN && S.readyAt ? S.readyAt : S.turnAt) + NK.REMIND, t0 + NK.GAP) && ready()) remind(); } /* (MP_READY_ACT: 20 s from when the turn was playable, not from its set-up under the fly-over) */ /* (the composer pauses the turn clock: no reminder while it's open) */
    return { arm, stop, tick, get on() { return armed >= 0 || n >= 0; } }; })();
  window.addEventListener('pointerdown', e => { if (!NUDGE.on || !S.inRound || !S.mine) return; const t = e.target; if (t && t.closest && t.closest(OK_ALWAYS)) return; NUDGE.stop(); }, { capture: true, passive: true }); /* TURN_*: your first touch on the course or the HUD (what counts as playing: gate's 'act') ends the nudge */

  /* ---------- the banner: "HENRY IS AIMING" / "HENRY'S DRIVE" ---------- */
  const BANNER = { set() { const b = el('mpBanner'); if (!b) return; const p = pl(S.turn), fl = G.view === 'flight' && G.shot;
    const struck = S.hitN === S.curN, show = S.inRound && p && !S.mine && !FLY.on && (fl || (!struck && (G.view === 'swing' || G.view === 'aim'))); /* MP_AIM_TAG_LIVE: after the shot lands, no "IS AIMING" for the hitter */
    b.hidden = !show; if (!show) return; const n = nm(p).toUpperCase();
    b.textContent = fl ? `${n}'S ${G.shot.putt ? 'PUTT' : G.stroke === 1 && HOLE.par > 3 && G.club === 0 ? 'DRIVE' : 'SHOT'}` : `${n} IS AIMING`; BANNER.low(); },
    low() { /* MP_BANNER_LOW: sit 16 px above the group/chat card when it spans the bottom of the screen (phone layout); a side-docked card (desktop) keeps the old spot */ const b = el('mpBanner'), P = el('mpPanel'); if (!b || b.hidden || !P) return; const A = app.getBoundingClientRect(), r = P.getBoundingClientRect(), dock = r.height > 0 && r.bottom > A.bottom - 60 && r.width > A.width * .6;
      if (dock) { b.style.top = 'auto'; b.style.bottom = Math.round(A.bottom - r.top + 16) + 'px'; } else { b.style.top = ''; b.style.bottom = ''; } } };
  window.addEventListener('resize', () => BANNER.low());

  /* MP_SIDE_UP: the WATCHING column starts 14 px under the top HUD's right-hand column (lie / wind / style), whatever its height and the UI scale */
  function sayReach() { const sy = el('say'); if (!sy) return 0; const A = app.getBoundingClientRect(); /* MP_SIDE_LEFT: the bottom of the say bubble at its tallest (2 lines), wherever the HUD puts it (hasMode, UI scale) */
    const c = sy.cloneNode(false); c.hidden = false; c.classList.remove('short'); c.style.visibility = 'hidden'; c.style.animation = 'none'; c.removeAttribute('aria-live'); c.style.width = c.style.fontSize = ''; c.classList.remove('bwide'); /* BUBBLE_FIT: the bubble's own size, not the last line's fit */ c.innerHTML = 'Ag<br>Ag'; sy.parentNode.insertBefore(c, sy.nextSibling); const r = c.getBoundingClientRect(); c.remove(); /* a shallow copy (same id and classes: the same rules), so the real bubble and its typing spans are never touched */
    return r.height ? Math.round(r.bottom - A.top) : 0; }
  function sideTop() { const t = el('tr'); if (!t) return; const v = Math.max(Math.round(el('player').getBoundingClientRect().bottom - app.getBoundingClientRect().top + 14), sayReach() + 14); if (v > 0 && v !== S.sideTop) { S.sideTop = v; app.style.setProperty('--mpSideTop', v + 'px'); } }
  window.addEventListener('resize', () => { if (S.inRound && S.mine) sideTop(); });
  /* ---------- the group strip (watching) and the side column (your turn) ---------- */
  const STRIP = (() => { let key = '';
    function tag(p) { const T = S.timer; if (!p.conn) return 'RECONNECTING…';
      if (S.hitN === S.curN) { const R = S.room; if (p.id === S.turn && G.view === 'flight') return 'SWINGING'; if (R && R.phase === 'play' && R.turn === p.id && R.shotN !== S.curN) return 'UP NEXT'; if (p.id === S.turn) return ''; } /* MP_AIM_TAG_LIVE: struck: the shot, then who's up next */ if (p.id === S.turn) return G.view === 'flight' ? 'SWINGING' : T && T.pid === p.id ? 'HURRY UP' : 'AIMING'; if (p.wait) return 'NEXT HOLE'; if (p.ball && p.ball.holed) return 'IN!'; if (p.pu || (p.ball && p.ball.done)) return 'PICKED UP'; return ''; } /* (late joiners wait for the next hole) */
    function draw() { const R = S.room; if (!R || !S.inRound) return; const others = R.players.filter(p => p.id !== S.you && !p.out), k = others.map(p => p.id + p.who).join() + '|' + others.length;
      const strip = el('mpStrip'), side = el('mpSide');
      { const mf = el('mpMe'), m0 = me(); if (mf && m0) { let ms = mf.querySelector('.mpWs'); if (!ms) { ms = document.createElement('em'); ms.className = 'mpWs'; mf.appendChild(ms); } const t = toPar(m0); if (ms.textContent !== t) ms.textContent = t; } } /* MP_SIDE_LEFT (Neil 21:52): your own score on your face by the text box (and in the docked strip) */
      app.classList.toggle('mp2p', R.players.filter(p => !p.out).length === 2); /* MP_STRIP_3: 2 golfers in the round: no strip (live: joins and removals redraw) */
      if (k !== key) { key = k; strip.style.setProperty('--n', Math.max(1, others.length));
        strip.innerHTML = others.map(p => `<div class="mpT" data-id="${p.id}">${faceP(p)}<b>${esc(p.name)}</b><small></small><i></i></div>`).join('') || '<div class="mpT none">Waiting for friends…</div>';
        side.innerHTML = others.length ? `<span class="lbl">Watching</span>` + others.map(p => `<div class="mpW" data-id="${p.id}">${faceP(p)}<i></i>${'<em class="mpWs"></em>'}</div>`).join('') : ''; } /* MP_SIDE_LEFT: each face's score to par (Neil 21:46) */
      for (const p of others) { const t = strip.querySelector(`.mpT[data-id="${p.id}"]`), w = side.querySelector(`.mpW[data-id="${p.id}"]`), tg = tag(p), act = p.id === S.turn;
        if (t) { t.classList.toggle('on', act); t.classList.toggle('off', !p.conn); const sm = t.querySelector('small'), ti = t.querySelector('i'), tp = toPar(p); if (sm.textContent !== tp) sm.textContent = tp; if (ti.textContent !== tg) ti.textContent = tg; if (ti.hidden !== !tg) ti.hidden = !tg; } /* MP_STRIP_DIFF */
        else if (t) { t.classList.toggle('on', act); t.classList.toggle('off', !p.conn); t.querySelector('small').textContent = toPar(p); t.querySelector('i').textContent = tg; t.querySelector('i').hidden = !tg; }
        if (w) { w.classList.toggle('off', !p.conn); { const wi = w.querySelector('i'), wt = !p.conn ? '…' : ''; if (wi.textContent !== wt) wi.textContent = wt; } /* (MP_STRIP_DIFF) */ const sc = w.querySelector('.mpWs'); if (sc) { const t = toPar(p); if (sc.textContent !== t) sc.textContent = t; } } } }
    return { draw, reset() { key = ''; } }; })();

  /* ---------- chat: composer, bubbles, reactions, typing dots ---------- */
  const CHAT = (() => {
    const bq = {}, showing = {}, dots = {}, held = []; let inp, cnt;
    const anchor = pid => { if (pid === S.turn && (pid !== S.you || S.mine)) return el('player'); if (pid === S.you) return S.mine ? el('player') : el('mpMe');
      if (!S.mine && app.classList.contains('mp2p')) return el('mpPanel'); /* MP_STRIP_3: no strip: over the panel */
      return (S.mine ? el('mpSide') : el('mpStrip')).querySelector(`[data-id="${pid}"] .mpFace`); };
    const RC = { live: false, A: null, m: new Map() }; /* MP_BUBBLE_RECT: where the bubbles' anchors are, read at the very start of the frame (the layout is still clean there), for the bubbles this frame will place */
    const rect = e => { if (RC.live) { if (e === app) return RC.A; const r = RC.m.get(e); if (r) return r; } return e.getBoundingClientRect(); };
    function pre() { RC.live = false; RC.m.clear(); RC.A = null; if (!S.inRound) return; const P = new Set(); for (const m of S.inbox) if ((m.t === 'chat' || m.t === 'react' || m.t === 'typing') && m.from) P.add(m.from); for (const k in bq) if (bq[k].length && !showing[k]) P.add(k); for (const h of held) P.add(h[1]); if (!P.size) return;
      RC.A = app.getBoundingClientRect(); for (const pid of P) { const a = anchor(pid); if (a) RC.m.set(a, a.getBoundingClientRect()); } RC.live = true; queueMicrotask(() => { RC.live = false; }); } /* good for this frame only; anything else in the inbox ahead of the chat (a room or turn change) drops it */
    const stale = () => { RC.live = false; };
    function place(b, a, kind) { const A = rect(app), r = rect(a); if (!r.width) { b.hidden = true; return; } if (a.id === 'player') try { AV.hush(); } catch (e) {} /* CHAT_OVER: chat on the big golfer takes the canned line down */
      const big = a.id === 'player', side = a.closest('#mpSide'), x = r.left - A.left, y = r.top - A.top, lt = !!side && true && false; /* MP_SIDE_UP: the column is on the right: bubbles to its left. */
      b.classList.toggle('up', !big && !side); b.classList.toggle('rt', !!side && !lt); b.classList.toggle('lt', lt); b.classList.toggle('dn', big); b.style.right = ''; b.classList.remove('upl');
      if (lt) { b.style.left = ''; b.style.right = (A.width - x + 10) + 'px'; b.style.top = (y + r.height / 2) + 'px'; b.style.bottom = ''; }
      else if (big) { b.style.left = (x + 4) + 'px'; b.style.top = (y + r.height + 14) + 'px'; b.style.bottom = ''; }
      else if (!side && a.closest('#mpPanel')) { const L = panelLine(), mine = a.closest('#mpMe'); /* MP_BUB_ALIGN: on the panel's line */
        b.classList.toggle('up', !mine); b.classList.toggle('upl', !!mine); b.style.top = ''; b.style.bottom = (mine ? A.height - y + 8 : A.height - L + 10) + 'px'; b.classList.toggle('me', !!(mine)); /* MP_ME_BUB: yours sits right on your face (its tail on it), not up on the panel's line */
        if (mine) b.style.left = Math.max(8, Math.round(x + r.width / 2 - 25)) + 'px'; /* the tail (18 px in) on your face */
        else { const w = b.offsetWidth, c = x + r.width / 2; b.style.left = Math.round(Math.min(Math.max(c, 8 + w / 2), A.width - 8 - w / 2)) + 'px'; } }
      else if (side) { b.style.left = (x + r.width + 10) + 'px'; b.style.top = (y + r.height / 2) + 'px'; b.style.bottom = ''; }
      else { b.style.left = (x + r.width / 2) + 'px'; b.style.top = ''; b.style.bottom = (A.height - y + 8) + 'px'; } }
    const fx = () => el('mpFx');
    function panelLine() { const A = rect(app), p = el('mpPanel'), P = p.getBoundingClientRect(); let t = P.top; if (app.classList.contains('kbDock')) { const rw = p.querySelector('.mpRow'); if (rw) t = Math.min(t, rw.getBoundingClientRect().top); } return t - A.top; } /* MP_BUB_ALIGN: the line bubbles sit on: the panel's top (or the docked strip's) */
    function midSwing() { return S.inRound && S.mine && (SW.phase === 'back' || SW.phase === 'down' || (performance.now() - S.launchAt < K.POP_AFTER)); } /* and a beat after the launch */
    function msg(pid, text) { if (!S.inRound && LOBBY.chat(pid, text)) return; /* MP_LOBBY_CHAT: in the waiting room, a line in its chat card */ if (midSwing()) { held.push(['m', pid, text]); return; } if (S.mute && pid !== S.you) return; (bq[pid] || (bq[pid] = [])).push(text); typing(pid, false, true); next(pid); }
    let kbWait0 = 0; const kbOpen = () => { if (!KBD && !(window.matchMedia && matchMedia('(pointer: coarse)').matches)) return false; const vv = window.visualViewport; return app.classList.contains('kbDock') || document.activeElement === inp || !!(vv && (vv.offsetTop > 1 || vv.height < window.innerHeight - 60)); }; /* MP_ME_BUB_WAIT: a phone keyboard still up, or still going down */
    function next(pid) { if (showing[pid] || !(bq[pid] || []).length) return; if (midSwing()) return;
      if (pid === S.you && !S.mine) { const now = performance.now(); if (kbOpen() && (!kbWait0 || now - kbWait0 < 1500)) { kbWait0 = kbWait0 || now; setTimeout(() => next(pid), 60); return; } if (kbWait0) { kbWait0 = 0; setTimeout(() => next(pid), 120); return; } } /* MP_ME_BUB_WAIT: your own bubble waits until the keyboard has gone (and a beat to settle; 1.5 s at most) */ /* MP_FEEL: a queued bubble waits for the launch too (tick() starts it) */ const a = anchor(pid); const text = bq[pid].shift(); if (!a) { next(pid); return; }
      const b = document.createElement('div'); b.className = 'mpBub card'; b.textContent = text; fx().appendChild(b); place(b, a); showing[pid] = b; hideDots(pid);
      if (pid === S.you || pid === S.turn) try { AV.setMood('happy', 1); } catch (e) {}
      setTimeout(() => { b.classList.add('out'); setTimeout(() => { b.remove(); if (showing[pid] === b) showing[pid] = null; if (dots[pid]) showDots(pid); next(pid); }, 240); }, K.BUB_MS); }
    function react(pid, e, n, tot) { if (midSwing()) { held.push(['r', pid, e, n, tot]); return; } if (S.mute && pid !== S.you) return; const a = anchor(pid); if (!a) return;
      const f = document.createElement('div'); f.className = 'mpEmo long'; f.textContent = e; if (tot > 1) { const x = document.createElement('b'), kx = pid + e; x.className = 'mpX'; x.textContent = '×' + tot; f.appendChild(x); if (RX[kx] && RX[kx].isConnected) RX[kx].remove(); RX[kx] = x; } /* (only the newest count shows) */ if (n > 1) for (let i = 1; i < Math.min(n, K.REACT_FLOATS); i++) setTimeout(() => react(pid, e, 1, 0), i * K.REACT_GAP); /* MP_REACT_BATCH: someone else's burst: a few floats, the first with the burst's count so far */ fx().appendChild(f); const A = rect(app), r = rect(a);
      if (a.closest && a.closest('#mpMe')) { const sb = showing[pid]; let cx = r.left - A.left + r.width / 2, top = r.top - A.top - 42; if (sb && sb.isConnected && !sb.hidden) { cx = sb.offsetLeft + sb.offsetWidth + 22; top = sb.offsetTop + sb.offsetHeight / 2 - 17; } /* MP_ME_BUB: your emoji from your face, or beside your bubble at its middle */
        f.style.left = Math.round(Math.min(cx, A.width - 24) + (Math.random() - .5) * 12) + 'px'; f.style.top = Math.round(top) + 'px'; }
      else if (a.closest && a.closest('#mpPanel')) { const sb = showing[pid]; let cx = r.left - A.left + r.width / 2; if (sb && sb.isConnected && !sb.hidden) cx = (sb.classList.contains('up') ? sb.offsetLeft + sb.offsetWidth / 2 : sb.offsetLeft + sb.offsetWidth) + 22; /* their bubble is up: the emoji starts just right of it, not on it */
        f.style.left = Math.round(Math.min(cx, A.width - 24) + (Math.random() - .5) * 12) + 'px'; f.style.top = (panelLine() - 44) + 'px'; } /* MP_BUB_ALIGN: where a one-line bubble sits (its middle), a touch of spread for a burst */
      else { f.style.left = (r.left - A.left + r.width / 2 + (Math.random() - .5) * r.width * .5) + 'px'; f.style.top = (r.top - A.top + r.height * .3) + 'px'; } setTimeout(() => f.remove(), 3700); }
    function typing(pid, on, quiet) { if (pid === S.you) return; if (on) { dots[pid] = performance.now(); if (!S.mute && !midSwing()) showDots(pid); } else { delete dots[pid]; hideDots(pid); } }
    function showDots(pid) { if (showing[pid] || midSwing()) return; let d = fx().querySelector(`.mpDots[data-id="${pid}"]`); const a = anchor(pid); if (!a) return;
      if (!d) { d = document.createElement('div'); d.className = 'mpBub mpDots card'; d.dataset.id = pid; d.innerHTML = '<i></i><i></i><i></i>'; fx().appendChild(d); } place(d, a); }
    function follow() { stale(); for (const pid in showing) { const b = showing[pid]; if (!b || !b.isConnected) continue; const a = anchor(pid); if (a) { b.hidden = false; place(b, a); } else b.hidden = true; } const f = fx(); if (f) for (const d of f.querySelectorAll('.mpDots')) { const a = anchor(d.dataset.id); if (a) place(d, a); else d.remove(); } } /* MP_BUB_FOLLOW: bubbles up move with their golfer's face */
    function onPlayer() { if (!S.inRound) return false; if (S.mine && S.typing) return true; const P = el('player'); for (const pid in showing) { const b = showing[pid]; if (b && b.isConnected && !b.hidden && anchor(pid) === P) return true; } const f = fx(); if (f) for (const d of f.querySelectorAll('.mpDots')) if (!d.hidden && anchor(d.dataset.id) === P) return true; return false; } /* CHAT_OVER */
    function hideDots(pid) { const d = fx() && fx().querySelector(`.mpDots[data-id="${pid}"]`); if (d) d.remove(); }
    function flushHeld() { if (midSwing()) return; const h = held.splice(0); for (const [k, a, b, c, d] of h) k === 'm' ? msg(a, b) : react(a, b, c, d); }
    function tick(now) { for (const pid in dots) if (now - dots[pid] > K.TYPE_SHOW) typing(pid, false); if (held.length && !midSwing()) flushHeld(); if (!midSwing()) for (const pid in bq) if (bq[pid].length && !showing[pid]) next(pid);
      if (S.typing && now - S.typeT > K.TYPE_IDLE) typeOut(false); else if (S.typing && now - S.typeSent > K.TYPE_KEEP && now - S.typeT < K.TYPE_KEEP) { S.typeSent = now; send({ t: 'typing', on: true }); } }
    function typeOut(on) { if (on && S.mine) try { AV.hush(); } catch (e) {} /* CHAT_OVER: you typing on your turn */ if (on === S.typing) return; S.typing = on; S.typeSent = performance.now(); send({ t: 'typing', on }); }
    function counter() { const n = cps(inp.value); cnt.textContent = `${n}/${K.CHAT_MAX}`; cnt.classList.toggle('hot', n >= K.CHAT_MAX - 5); el('mpChatBtn').classList.toggle('dot', !!inp.value.trim()); }
    function sendNow() { const t = inp.value.replace(/\s+/g, ' ').trim(); if (!t) return false; if (send({ t: 'chat', text: t })) { opt('m', t); inp.value = ''; counter(); typeOut(false); if (S.mine) close(); else inp.blur(); letGo(); return true; } return false; }
    /* MP_BLUR_FIX: after a send the box lets go and stays let go: blur now, again after this frame's re-render and a beat later; a focus coming back without a touch on the box in the next 0.8 s is dropped (focus guard in mount). iOS: a readonly blink, which it honours by closing the keyboard */
    function letGo() { S.blurAt = performance.now(); const go = () => { const a = document.activeElement; if (a === inp || (a && a !== document.body && el('mpPanel').contains(a))) { if (a === inp) { inp.setAttribute('readonly', ''); inp.blur(); setTimeout(() => inp.removeAttribute('readonly'), 120); } else a.blur(); } };
    window.__mpLetGo = letGo; /* CHAT_TAP_BLUR: a tap off the box lets go the same sure way (the guard drops iOS's stray re-focus) */
      go(); requestAnimationFrame(go); setTimeout(go, 60); setTimeout(go, 300); } /* MP_CHAT_BLUR: sent while watching: the box lets go (the keyboard drops) */
    /* MP_OPT_CHAT: my own bubble / reaction now, not after the round trip; the server's echo of it is then skipped (echo()). Only when this phone's copy of the server's checks
       (its text clean-up, 40 characters, and its rate buckets, a little stricter) says it will be relayed; otherwise it shows on the echo, as before */
    const OB = {}, okRate = (k, r, burst) => { const now = performance.now(), B = OB[k] || (OB[k] = { n: burst, t: now }); B.n = Math.min(burst, B.n + (now - B.t) / 1000 * r); B.t = now; const ok = B.n >= 1; B.n--; return ok; }; /* (every send spends one, said yes or not: this copy never runs ahead of the server's bucket) */
    const clean = s => s.replace(/[\u0000-\u001f\u007f\u2028\u2029]/g, ' ').replace(/\s+/g, ' ').trim(); /* (the server's own clean-up of a chat line) */
    function opt(k, v) { const now = performance.now(); S.opt = (S.opt || []).filter(x => now - x.at < 15000);
      if (k === 'm') { const r = okRate('m', 1.1, 2), s = clean(v); if (!r || !s || cps(s) > K.CHAT_MAX) return; S.opt.push({ k, v: s, at: now }); msg(S.you, s); }
      else { const r = okRate('r', 4.5, 6); if (!r || !K.EMO.includes(v)) return; S.opt.push({ k, v, at: now }); react(S.you, v); } }
    const RB = {}, RX = {}; function tap(e) { if (!K.EMO.includes(e)) return; react(S.you, e); const W = RB[e]; if (W) { W.k++; return; } if (send({ t: 'react', e, n: 1 })) RB[e] = { k: 0, t: setTimeout(() => rbFlush(e), K.REACT_WIN) }; } /* MP_REACT_BATCH: the first tap of a burst at once, the rest counted */
    function rbFlush(e) { const W = RB[e]; if (!W) return; if (W.k > 0 && send({ t: 'react', e, n: W.k })) { W.k = 0; W.t = setTimeout(() => rbFlush(e), K.REACT_WIN); } else delete RB[e]; } /* (still tapping: one message per window with the count; a quiet window ends the burst) */
    function echo(k, pid, v) { if (pid !== S.you || !S.opt) return false; const i = S.opt.findIndex(x => x.k === k && x.v === v); if (i < 0) return false; S.opt.splice(i, 1); return true; } /* my own, already shown */
    function open() { if (!S.mine) return; S.compOpen = true; app.classList.add('mpComp'); el('mpPanel').classList.add('sheet'); el('mpTurnTag').hidden = true; send({ t: 'act', hold: true }); } /* (MP_CHAT_NOFOCUS: no keyboard until you tap the box) */
    function close(silent) { const was = S.compOpen; S.compOpen = false; app.classList.remove('mpComp', 'kbWas'); el('mpPanel').classList.remove('sheet'); el('mpTurnTag').hidden = true;
      if (document.activeElement === inp) inp.blur(); typeOut(false); counter(); if (was && S.mine && !silent) send({ t: 'act', hold: false }); }
    function yourTurn() { S.compOpen = true; app.classList.add('mpComp'); el('mpPanel').classList.add('sheet'); el('mpTurnTag').hidden = false; send({ t: 'act', hold: true }); } /* typing as the turn arrives: the keyboard stays, the swing HUD slides in behind */
    function watchMode() { if (S.compOpen) { S.compOpen = false; app.classList.remove('mpComp'); el('mpPanel').classList.remove('sheet'); el('mpTurnTag').hidden = true; } counter(); }
    function mount() { if (inp) return; inp = el('mpIn'); cnt = el('mpCnt'); if (window.visualViewport) window.visualViewport.addEventListener('resize', () => { if (!S.inRound) return; follow(); setTimeout(follow, 350); }); /* MP_BUB_FOLLOW: the keyboard came up or went down: the bubbles follow their faces (a bubble sent with the keyboard up was left half way up the screen) */
      { const c = el('mpConn'), p = el('mpPanel'); if (c && p && c.parentNode !== p) p.appendChild(c); if (S.mute) { S.mute = false; store.set('mpMute', false); } } /* MP_NO_TOP: no mute button any more: a saved mute would never lift */ el('mpMe').innerHTML = face(S.myWho, '', true); el('mpReacts').innerHTML = K.EMO.map(e => `<button type="button" data-e="${e}" aria-label="React ${e}">${e}</button>`).join('');
      inp.addEventListener('input', () => { let v = inp.value; if (cps(v) > K.CHAT_MAX) { v = [...v].slice(0, K.CHAT_MAX).join(''); inp.value = v; } counter(); const now = performance.now(); S.typeT = now; if (v.trim()) typeOut(true); else typeOut(false); });
      inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); sendNow(); } else if (e.key === 'Escape') close(); });
      inp.addEventListener('blur', () => { if (!inp.value.trim()) typeOut(false); });
      inp.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== inp && (window.scrollY || window.scrollX)) window.scrollTo(0, 0); }, 350)); /* (the visual viewport's own resize, as the keyboard opens and closes, does the rest) */
      inp.addEventListener('pointerdown', () => { S.inpTouchAt = performance.now(); }); inp.addEventListener('touchstart', () => { S.inpTouchAt = performance.now(); }, { passive: true });
        inp.addEventListener('focus', e => { const now = performance.now(); if (S.blurAt && now - S.blurAt < 800 && !((S.inpTouchAt || 0) > S.blurAt)) { e.stopImmediatePropagation(); inp.blur(); } }); /* (registered first: a stray re-focus never opens the composer or lifts the box) */
      if (KBD) { const vv = window.visualViewport, row = inp.closest('.mpRow'), gap = document.createElement('div'), app0 = app; gap.className = 'mpRowGap'; row.parentNode.insertBefore(gap, row); /* MP_KB_INSLOT: the row stays in the panel unless the keyboard would cover it; only then is it lifted onto the keys */
        let docked = false, fixedOn = false, undockT = 0;
        const vy = () => vv ? vv.offsetTop : 0, keysTop = () => Math.round(vy() + (vv ? vv.height : window.innerHeight) - row.offsetHeight - 8), slotTop = () => Math.round((fixedOn ? gap : row).getBoundingClientRect().top + vy()); /* (on-screen rects + the keyboard's pan = the fixed row's frame: MP_KB_VVY) */
        const fix = on => { if (on === fixedOn) return; if (on) { const r = row.getBoundingClientRect(); gap.style.height = r.height + 'px'; row.style.left = r.left + 'px'; row.style.width = r.width + 'px'; row.style.transition = 'none'; row.style.top = (r.top + vy()) + 'px'; app0.classList.add('kbDock'); void row.offsetWidth; row.style.transition = ''; }
          else { app0.classList.remove('kbDock'); app0.classList.add('kbWas'); row.style.top = row.style.left = row.style.width = ''; gap.style.height = ''; } fixedOn = on; }; /* kbWas: the panel's slide-in isn't replayed when kbDock comes off (that was the bounce) */
        const follow = () => { if (!docked) return; const k = keysTop(); if (slotTop() <= k + 1) { fix(false); return; } fix(true); row.style.top = k + 'px'; };
        const dock = () => { clearTimeout(undockT); docked = true; follow(); };
        const undock = () => { if (!docked) return; docked = false; if (!fixedOn) return; clearTimeout(undockT); row.style.top = (gap.getBoundingClientRect().top + vy()) + 'px'; undockT = setTimeout(() => { if (!docked) fix(false); }, 260); };
        inp.addEventListener('focus', dock); inp.addEventListener('blur', undock);
        if (vv) { vv.addEventListener('resize', follow); vv.addEventListener('scroll', follow); } window.addEventListener('scroll', follow); window.addEventListener('resize', () => { if (fixedOn) { const g = gap.getBoundingClientRect(); row.style.left = g.left + 'px'; row.style.width = g.width + 'px'; } follow(); }); }
      else if (KBD) { const vv = window.visualViewport, row = inp.closest('.mpRow'), gap = document.createElement('div'), app0 = app; gap.className = 'mpRowGap'; row.parentNode.insertBefore(gap, row); /* MP_KB_DOCK: the gap keeps the row's place in the panel while it's docked (the panel doesn't move) */
        let docked = false, undockT = 0;
        const target = () => { const h = row.offsetHeight, vh = vv ? vv.height : window.innerHeight, vt = vv ? vv.offsetTop : 0, keys = Math.round(vt + vh - h - 8); const slot = Math.round(gap.getBoundingClientRect().top + (vt)); return Math.min(keys, slot); }; /* MP_KB_SLOT: never lower than its own place in the panel */ /* layout-viewport px (what fixed uses): just above the keys */
        const unpan = () => { for (const e of [app0, document.body, document.documentElement]) if (e.scrollTop) e.scrollTop = 0; }; /* MP_KB_UNPAN */
        const follow = () => { if (!docked) return; row.style.top = target() + 'px'; if (document.activeElement === inp && (app0.scrollTop || document.body.scrollTop)) unpan();
          if (vv && document.activeElement === inp && (vv.offsetTop > 0 || window.scrollY) && row.getBoundingClientRect().bottom <= window.innerHeight) { requestAnimationFrame(() => { if (docked && (window.scrollY || (vv && vv.offsetTop > 0))) window.scrollTo(0, 0); }); } }; /* iOS panned the page to reveal the box: the row is docked over the keys already, so the pan is undone (the game and panel stay where they were); the row re-follows on the scroll that brings */
        const vy = () => vv ? vv.offsetTop : 0; /* MP_KB_VVY */
        const dock = () => { clearTimeout(undockT); const r = row.getBoundingClientRect(); gap.style.height = r.height + 'px'; row.style.left = r.left + 'px'; row.style.width = r.width + 'px';
          if (!docked) { row.style.transition = 'none'; row.style.top = (r.top + vy()) + 'px'; app0.classList.add('kbDock'); void row.offsetWidth; row.style.transition = ''; } docked = true; follow(); }; /* from where it sits in the panel, it slides (CSS transition on top) to the keys */
        const undock = () => { if (!docked) return; docked = false; unpan(); const g = gap.getBoundingClientRect(); clearTimeout(undockT); if (Math.abs(row.getBoundingClientRect().top - g.top) < 3) { app0.classList.remove('kbDock'); row.style.top = row.style.left = row.style.width = ''; gap.style.height = ''; return; } /* MP_KB_SLOT: it never left its place: straight back in the flow, nothing to slide */ row.style.top = (g.top + vy()) + 'px';
          undockT = setTimeout(() => { if (docked) return; unpan(); app0.classList.remove('kbDock'); row.style.top = row.style.left = row.style.width = ''; gap.style.height = ''; }, 260); }; /* back into its place in the panel, then back in the flow */
        inp.addEventListener('focus', dock); inp.addEventListener('blur', undock);
        if (vv) { vv.addEventListener('resize', follow); vv.addEventListener('scroll', follow); } window.addEventListener('scroll', follow); app0.addEventListener('scroll', follow); window.addEventListener('resize', () => { if (docked) { const g = gap.getBoundingClientRect(); row.style.left = g.left + 'px'; row.style.width = g.width + 'px'; follow(); } }); }
      inp.addEventListener('focus', () => { if (S.mine && !S.compOpen) open(); });
      el('mpSend').addEventListener('click', e => { e.preventDefault(); const sent = sendNow(); if (!S.mine && !(sent)) inp.focus({ preventScroll: true }); }); /* MP_BLUR_FIX: once sent, never focused again here (this re-focus undid MP_CHAT_BLUR's blur) */
      el('mpSend').addEventListener('pointerdown', e => e.preventDefault()); /* the keyboard stays up through a Send tap */
      el('mpReacts').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { if (S.ws && S.ws.readyState === 1) tap(b.dataset.e); return; } /* MP_REACT_BATCH (as before: only while connected) */ if (b && send({ t: 'react', e: b.dataset.e })) opt('r', b.dataset.e); }); /* (MP_OPT_CHAT: mine shows now) */
      el('mpReacts').addEventListener('pointerdown', e => e.preventDefault());
      el('mpChatBtn').addEventListener('click', e => { e.stopPropagation(); S.compOpen ? close() : open(); });
      el('mpMute').addEventListener('click', e => { e.stopPropagation(); S.mute = !S.mute; store.set('mpMute', S.mute); el('mpMute').classList.toggle('on', S.mute); el('mpMute').setAttribute('aria-pressed', S.mute); if (S.mute) fx().querySelectorAll('.mpBub,.mpEmo').forEach(x => x.remove()); });
      el('mpMute').classList.toggle('on', S.mute); el('mpLeave').addEventListener('click', e => { e.stopPropagation(); QUIT.ask(); });
      counter(); }
    function unmount() { const f = fx(); if (f) f.querySelectorAll('.mpBub,.mpEmo').forEach(x => x.remove()); for (const k in bq) delete bq[k]; for (const k in showing) delete showing[k]; for (const k in dots) delete dots[k]; if (inp) { close(true); } }
    return { pre, stale, follow, onPlayer, msg, react, typing, tick, mount, echo, unmount, open, close, yourTurn, watchMode, flushHeld, focused: () => !!inp && document.activeElement === inp, get input() { return inp; } };
  })();
  CHAT_BUSY = () => CHAT.onPlayer(); /* CHAT_OVER */

  /* ---------- input: watching blocks the course and the swing; an open composer blocks the swing ---------- */
  const OK_ALWAYS = '#mpPanel,#mpCode,#mpKick,#mpLobby,#mpCard,#quitUI,#flyUI,#mpChatBtn,#mpToast,#result,#profChip,#profPanel'; /* (PROF's chip and panel) */
  function gate(e) {
    if (!S.inRound) return; const t = e.target, inMP = t.closest && t.closest(OK_ALWAYS);
    if (S.mine && S.compOpen && !inMP) { if (e.type === 'pointerdown') CHAT.close(); e.stopPropagation(); e.preventDefault(); return; } /* tapping away closes the composer (the draft stays) and isn't a swing */
    if (!S.mine && !inMP) { if (FLY.on && e.type === 'pointerdown') G.ff = true; /* MP_FLY_FF_ALL: a watcher can hold to fast-forward the fly-over too (still no touch on the course) */ e.stopPropagation(); if (e.type !== 'pointerdown') e.preventDefault(); return; }
    if (S.mine && e.type === 'pointerdown' && !inMP) { const now = performance.now(); if (now - S.actT > K.ACT_MS) { S.actT = now; setTimeout(() => send({ t: 'act' }), 0); } } } /* MP_FEEL: not even a socket write inside the touch handler */
  for (const ty of ['pointerdown', 'click', 'wheel']) window.addEventListener(ty, gate, { capture: true, passive: false });
  /* (the canvas's own tap, on my turn) */
  for (const id of ['mpPanel', 'mpChatBtn']) { const x = el(id); if (x) x.addEventListener('pointerdown', e => e.stopPropagation()); } /* chat taps never fast-forward a flight */
  if (MP_EARLY_NEXT) $('#resBtns').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.dataset.a !== 'next' || S.goN == null) return; const n = S.goN; S.goN = null; if (performance.now() - S.resAt < K.RES_MS - 150) { send({ t: 'go', n }); } }, true); /* (MP_SEND_NOW: capture, before the card's own handler) */ /* MP_EARLY_NEXT: the hitter's own tap on their card (Play on), not its timer: the others may move on too (the server relays it from the hitter only) */
  { const b = $('#flyUI .fskip'); if (b) b.addEventListener('click', () => { if (S.inRound && S.loaded && S.room && S.hole === S.room.hole && FLY.on) { const h = S.hole; S.flySkip = h; send({ t: 'flyskip', hole: h }); } }, true); } /* (MP_SEND_NOW: capture: before FLY's own listener starts the glide) */ /* MP_FLY_SKIP_ALL: my Skip goes to everyone (FLY's own listener does the local end(true)) */
  $('#quitUI').addEventListener('pointerup', e => { const b = e.target.closest('[data-q="quit"]'); if (b && S.code) leave(); }, true);

  /* ---------- home: the Multiplayer button and the room-code modal ---------- */
  const btn = el('mpBtn'); btn.hidden = !!(OSLER_DEV && CID === 'osler' && !OSLER_PUBLIC) || CID === 'tut' || (CID === 'riviera' && !PAL_PUBLIC) /* RIV_LIVE: no rooms (PAL_PUBLIC: rooms) */ || CID === 'lab' || (CID === 'pinevalley' && !PV_PUBLIC) /* PV_LIVE: no rooms (PV_PUBLIC: rooms) */ || (CID === 'countydown' && !CD_PUBLIC) /* CD_ON: no rooms */ || (OSL_BACK_LINK && CID === 'osler'); btn.classList.toggle('offline', !CAN && false); /* MP_BTN_PINK (Neil 11-16): the button stays pink even where there's no game server (the artifact viewer); tapping it still explains */
  const CODE_RE = /^[A-Z0-9]{1,10}$/; /* room codes: 1-10 letters or digits, case-insensitive (upper case) */
  function codeVal() { return (el('mpCodeIn').value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10); }
  function tiles() { const i = el('mpCodeIn'), v = codeVal(); if (i.value !== v) i.value = v; el('mpGo').disabled = !CODE_RE.test(v) || !CAN || !!S.joining || (!!S.switchTo); goSpin(!!(S.joining || S.switchTo)); }
  function goSpin(on) { const g = el('mpGo'); if (!g || g.classList.contains('busy') === on) return; g.classList.toggle('busy', on); if (on) { const sp = document.createElement('i'); sp.className = 'spin'; sp.setAttribute('aria-hidden', 'true'); g.appendChild(sp); g.setAttribute('aria-busy', 'true'); } else { g.querySelectorAll('.spin').forEach(x => x.remove()); g.removeAttribute('aria-busy'); } } /* MP_GO_SPIN */
  function openCode(msg, hint, cur) { const c = el('mpCode'); c.hidden = false; el('mpCodeIn').value = cur || store.get('mpCode', K.CODE); tiles(); const m = el('mpCodeMsg'); m.classList.toggle('stk', !!hint); m.classList.remove('wait');
    if (hint) { m.innerHTML = `<b></b><small></small>`; m.firstChild.textContent = msg; m.lastChild.textContent = hint; } else m.textContent = msg || (CAN ? '' : MSG_OFF); }
  btn.addEventListener('click', e => { e.stopPropagation(); tpa('mp_open'); /* ANALYTICS (Neil 09:30, "do we track if anyone is using multiplayer?") */ openCode(); if (!matchMedia('(pointer: coarse)').matches) setTimeout(() => el('mpCodeIn').focus({ preventScroll: true }), 60); /* MP_CODE_NOFOCUS */ });
  el('mpCodeIn').addEventListener('input', tiles); el('mpCodeIn').addEventListener('focus', tiles); el('mpCodeIn').addEventListener('blur', tiles);
  el('mpCodeIn').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); el('mpGo').click(); } });
  el('mpCodeX').addEventListener('click', () => { if (S.joining) joinFail(false, true); el('mpCode').hidden = true; }); /* (MP_CONNECT_FIRST: Cancel while connecting: not joining after all) */
  el('mpGo').addEventListener('click', () => { const v = codeVal(); if (!CODE_RE.test(v)) return;
    if (S.room && S.code && S.room.phase === 'lobby' && S.ws && S.ws.readyState === 1) { /* from the lobby's room pill: the old seat is kept until the new room says yes */
      if (v === S.code) { el('mpCode').hidden = true; return; }
      S.switchTo = v; const m = el('mpCodeMsg'); m.classList.remove('stk'); m.textContent = ''; tiles(); /* (MP_GO_SPIN: GO spins instead) */
      send({ t: 'hello', code: v, sid: null, ...(DEV ? { dev: DEV } : {}), who: S.myWho, name: CHARS[S.myWho] ? CHARS[S.myWho].name : 'Golfer', lefty: S.myLefty, course: S.room.course }); return; }
    join(v); });
  el('mpLRoom').addEventListener('click', () => { openCode('', null, S.code); if (!matchMedia('(pointer: coarse)').matches) setTimeout(() => el('mpCodeIn').focus({ preventScroll: true }), 60); /* MP_CODE_NOFOCUS */ }); /* tap ROOM · CODE: change rooms */
  function homePick() { if (G.who !== S.homeWho && S.homeWho) { G.who = S.homeWho; AV.setChar(G.who); } G.lefty = S.homeLefty ?? G.lefty; setHand(false); } /* single player is back on the home screen's golfer */
  const mpHoldDone = () => { const f = window.__mpHoldDone; if (f) { window.__mpHoldDone = null; f(); } }; /* MP_REFRESH_COVER: the room is back (or isn't coming): the splash may go */
  function quietOut() { mpHoldDone(); joinDone(); leave(true); el('mpCode').hidden = true; } /* MP_QUIET_REJOIN: out of it without a word (leave: tp_mp cleared, the socket closed, home as it was) */
  function join(code, quiet) { S.rejoin = null; if (quiet) try { const j = JSON.parse(sessionStorage.getItem('tp_mp') || 'null'); if (j && j.code === code && j.sid) S.rejoin = { sid: j.sid, you: typeof j.you === 'string' ? j.you : null, again: !!S.again }; } catch (e) {} S.again = false; /* only my own seat back */ PICKQ.flush(); /* a golfer just picked on the board is applied (hand, curve) before it is sent */ store.set('mpCode', code); if (S.code && S.code !== code) leave(true); S.code = code; S.want = true; S.myWho = S.homeWho = G.who; S.myLefty = S.homeLefty = G.lefty;
    /* connect first, on the screen you tapped from: the lobby opens on the welcome (room()) */
      if (!CAN) { S.want = false; S.code = ''; if (S.rejoin) { S.rejoin = null; return; } openCode(MSG_OFF, null, code); return; } /* (MP_QUIET_REJOIN: not on a reload) */
      S.joining = true; joinWait(); /* ~6 s to reach the server, then ~6 s more for its answer (joinWait again on open) */
      if (!quiet || !el('mpCode').hidden) openCode('', null, code); tiles(); status('connecting'); connect(); return; /* quiet: a refresh rejoining its room: no modal unless it fails */
    }
  function joinWait() { clearTimeout(S.joinTO); const t0 = performance.now(); let due = t0 + K.JOIN_MS; /* MP_CONNECT_FIRST: ~6 s; if this page itself was stalled (the timer fired late: its socket events may be queued behind it) a little longer, up to 3x */
    const chk = () => { const now = performance.now(); if (now - due > 1000 && now - t0 < K.JOIN_MS * 3) { due = now + 1500; S.joinTO = setTimeout(chk, 1500); return; } joinFail(); }; S.joinTO = setTimeout(chk, K.JOIN_MS); }
  function joinDone() { if (!S.joining) return; S.joining = false; clearTimeout(S.joinTO); tiles(); }
  function joinFail(off, silent) { mpHoldDone(); /* MP_CONNECT_FIRST: refused, unreachable or no welcome in time: home screen, code modal, no room (a refresh's seat, tp_mp, is kept for a retry) */
    if (!S.joining) return; if (S.rejoin) { S.rejoin = null; silent = true; } /* a quiet rejoin that couldn't reach the server: no box on the first tap (tp_mp stays for a later reload) */ S.joining = false; clearTimeout(S.joinTO); S.want = false; const ws = S.ws, code = S.code; S.ws = null; S.welcomed = false; try { ws && ws.close(); } catch (e) {} S.code = ''; S.status = 'idle'; LOBBY.hide();
    log('join failed', code, off ? 'no multiplayer here' : silent ? 'cancelled' : 'unreachable'); if (silent) return; if (off) openCode(MSG_OFF, null, code); else openCode(MSG_DOWN[0], MSG_DOWN[1], code); }
  function leave(quiet) { clearTimeout(S.holdTO); G.camHold = false; S.keepPred = null; tpa('mp_leave', { in_round: !!S.inRound, hole: S.hole || null }); window.__mpIn = false; /* ANALYTICS */ send({ t: 'leave' }); S.want = false; const ws = S.ws; S.ws = null; if (ws && ws.readyState === 1) { const shut = () => { try { ws.close(); } catch (e) {} }, to = setTimeout(shut, 800); ws.addEventListener('message', e => { if (typeof e.data === 'string' && e.data.indexOf('"t":"left"') >= 0) { clearTimeout(to); shut(); } }); } /* LEAVE_ACK: closed once the server says 'left' (800 ms at most) */ else try { ws && ws.close(); } catch (e) {} remember(false); const wasRound = S.inRound; S.room = null; S.code = '';
    if (wasRound) { clearInterval(S.iv); S.inRound = false; app.classList.remove('mp', 'mpWatch', 'mpMine', 'mpComp'); WIND.rng(null); unpin(); CHAT.unmount(); CARD.hide(); if (MP_KICK) KICK.hide(); timer({ ms: null }); BANNER.set(); homePick(); hudPar(); }
    S.inbox.length = 0; /* (a message of the room just left) */ S.Q.length = 0; S.pend = null; S.turn = null; S.mine = false; S.hole = 0; S.turnN = -1; LOBBY.hide(); STRIP.reset(); status('');
    if (NINES_PICK && NINE.mp) { NINE.mp = null; NINEUI.drawHome(); if (NINEUI.home) NINEUI.home(MENU.course); } } /* NINES_PICK: out of the room: your own saved nine again */

  /* ---------- the lobby: code, share, four seats, course, TEE OFF ---------- */
  const LOBBY = (() => { const L = el('mpLobby'); { const B = el('boot'); if (B && L.parentNode !== B) B.appendChild(L); } /* inside #boot: the course cards pick up the home's #boot .courses/.course styles */
    const fit = () => { const B = el('boot'); if (!B || L.hidden) return; const c = getComputedStyle(B); L.style.paddingBottom = c.paddingBottom; L.style.paddingLeft = c.paddingLeft; L.style.paddingRight = c.paddingRight; }; addEventListener('resize', fit); /* PLAY's spot, whatever #boot's padding is (safe area, tablet) */
    function show() { L.hidden = false; app.classList.add('mpLob'); fit(); }
    function hide() { L.hidden = true; app.classList.remove('mpLob'); }
    let seatKey = '';
    function draw() { const R = S.room; el('mpLCode').textContent = S.code || '…';
      const P = R ? R.players : [], k = P.map(p => p.id + p.who + p.conn + p.name).join() + S.you;
      if (k !== seatKey) { seatKey = k; const seats = []; for (let i = 0; i < 4; i++) { const p = P[i];
          seats.push(p ? `<div class="mpSeat${p.id === S.you ? ' you' : ''}${p.conn ? '' : ' off'}" data-id="${p.id}">${p.id === S.you ? '<em>YOU</em>' : ''}${faceP(p)}<b>${esc(p.name)}</b>${p.conn ? '' : '<small>reconnecting…</small>'}</div>`
            : `<button type="button" class="mpSeat open" data-share="1"><span class="plus">+</span><b>Invite</b><small>open seat</small></button>`); }
        el('mpSeats').innerHTML = seats.join(''); }
      const c = R ? R.course : MENU.course, C = COURSES.find(x => x.id === c) || COURSES[0], n = (COURSE_DEF[C.id].list || (COURSE_DEF[C.id].list = COURSE_DEF[C.id].holes())).length;
      if (NINES_PICK) NINEUI.drawHome(); /* (the room's nine on the home cards too, which this box copies) */
      { const box = el('mpCourse'), home = $('#courses'), c = R ? R.course : MENU.course; /* the home screen's own course cards, the room's course picked (pink ring) */
        if (home && (box._key !== [...home.querySelectorAll('.course')].map(x => x.dataset.id).join() || !box.querySelector('.course'))) { box._src = home.innerHTML; box._key = [...home.querySelectorAll('.course')].map(x => x.dataset.id).join(); box.innerHTML = home.innerHTML; } /* MP_CSEL_KEEP (Neil 11-22: the lobby's crests didn't grow or fade on a switch): the crests are only copied again when the set of courses changes, so a new pick just moves the 'sel' class and the CSS grows / fades it like on the home screen */
        courseFlip(box, () => box.querySelectorAll('.course').forEach(x => { const on = x.dataset.id === c; x.classList.toggle('sel', on); x.setAttribute('aria-checked', on); })); /* COURSE_FLIP */
        if (CSEL2) box.classList.remove('two'), box.classList.add('cs2'); if (NINES_PICK || CSEL2) NINEUI.draw(box, R ? (id, v) => send({ t: 'nine', v }) : null); } /* NINES_PICK: anyone in the room picks the nine, as with the course */
      const solo = MP_MIN2 && P.length < 2; el('mpTee').disabled = !R || !S.you || solo; el('mpTee').classList.toggle('solo', solo); { const o = el('mpSeats').querySelectorAll('.mpSeat.open'); o.forEach((x, i) => x.classList.toggle('pulse', solo && i === 0)); } /* MP_MIN2: alone, TEE OFF waits; the first Invite seat says why */ { const w = el('mpLWait'), tx = !R ? (S.status === 'offline' ? 'Offline' : S.status === 'error' ? "Can't reach the server" : 'Joining…') : ''; /* MP_SHARE (Neil 09:22): no hint line (Share is the invite); only Joining / Offline while connecting */ w.textContent = tx; w.hidden = !tx; } /* Neil 15:58: no "N golfers in" line once friends are in (the line is gone, not left blank) */
      if (R && MENU.on && MENU.course !== R.course) { const b = $(`#courses .course[data-id="${R.course}"]`); if (b) b.click(); } /* the fly-over behind follows the room's course */ else if (R && NINES_PICK && NINEUI.home) NINEUI.home(R.course); /* and its nine */ }
    el('mpLBack').addEventListener('click', () => leave());
    el('mpCourse').addEventListener('click', e => { const b = e.target.closest('.course'), R = S.room; if (!b || !R || b.dataset.id === R.course) return; send({ t: 'course', id: b.dataset.id }); }); /* tap a card: that course, for everyone */
    el('mpTee').addEventListener('click', () => { const R = S.room; if (!R || (MP_MIN2 && R.players.length < 2)) return; const C = COURSE_DEF[R.course], list = C.list || (C.list = C.holes()); send({ t: 'teeoff', pars: list.slice(NINE.first(R.course) - 1, NINE.last(R.course)).map(h => h.par), ...({ course: R.course, ...(NINES_PICK ? { nine: R.nine || '18' } : {}) }) }); }); /* (MP_TEE_COURSE: which course and nine these pars are) */ /* NINES_PICK: that nine's pars (the room's round is its own holes 1..9) */
    const link = () => (/^https?:$/.test(location.protocol) ? location.origin + location.pathname : 'https://teeparty.fun/') + '?room=' + encodeURIComponent(S.code); /* MP_SHARE: ?room=CODE (see the head script) */
    async function share() { if (!S.code) return; const url = link(); try { if (navigator.share) { await navigator.share({ title: 'Tee Party', text: `Golf? Join room ${S.code}`, url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; } copy(url); } /* the phone's share sheet; else the link is copied */
    function copyOld(t) { const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'; document.body.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); return ok; } /* (no async clipboard: an http page, older browsers) */
    async function copy(t) { let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) { ok = copyOld(t); } toast(ok ? ('Link copied') : t); }
    el('mpSeats').addEventListener('click', e => { if (e.target.closest('[data-share]')) share(); });
    L.classList.add('mpS'); el('mpLShare').hidden = false; el('mpLShare').addEventListener('click', e => { e.stopPropagation(); share(); });
    /* MP_LOBBY_CHAT (Neil 11-21, option B): the room's last three lines under the golfer tiles, and a box to add yours */
    const LC = { box: null, list: null, inp: null, log: [], code: '', shift: 0 };
    { L.classList.add('lc'); const c = document.createElement('div'); c.id = 'mpLChat'; c.innerHTML = '<div class="lines" aria-live="polite"></div><div class="cRow"><input id="mpLIn" type="text" enterkeyhint="send" autocomplete="off" autocorrect="on" placeholder="Say something" aria-label="Chat to the room"><button type="button" id="mpLSend" aria-label="Send"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V6M6 11.5 12 5.5l6 6" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>';
      { const sl = document.createElement('div'); sl.id = 'mpLSlot'; el('mpSeats').after(sl); sl.appendChild(c); } LC.box = c; LC.list = c.querySelector('.lines'); LC.inp = c.querySelector('#mpLIn'); LC.list.classList.add('scr'); LC.list.addEventListener('scroll', () => LC.list.classList.toggle('over', LC.list.scrollTop > 1), { passive: true });
      const go = () => { const t = LC.inp.value.replace(/[\u0000-\u001f\u007f\u2028\u2029]/g, ' ').replace(/\s+/g, ' ').trim(); if (!t || !S.room) return; if (send({ t: 'chat', text: [...t].slice(0, K.CHAT_MAX).join('') })) { LC.inp.value = ''; LC.toEnd = true; LC.inp.setAttribute('readonly', ''); LC.inp.blur(); setTimeout(() => LC.inp.removeAttribute('readonly'), 120); } }; /* (MP_LOBBY_SCROLL: the keyboard drops after a send; readonly for a beat stops iOS handing focus straight back) */
      LC.inp.addEventListener('input', () => { if (cps(LC.inp.value) > K.CHAT_MAX) LC.inp.value = [...LC.inp.value].slice(0, K.CHAT_MAX).join(''); });
      LC.inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); go(); } else if (e.key === 'Escape') LC.inp.blur(); });
      el('mpLSend').addEventListener('pointerdown', e => e.preventDefault()); /* (the box keeps focus: the keyboard stays up for the next line) */ el('mpLSend').addEventListener('click', go);
      const vv = window.visualViewport, lift = () => { LC.shift = 0; L.style.translate = ''; return; }; /* the phone keyboard: the lobby rides up so the box stays in view */
      LC.inp.addEventListener('focus', () => { lift(); setTimeout(lift, 300); setTimeout(lift, 650); }); LC.inp.addEventListener('blur', () => setTimeout(lift, 50)); if (vv) vv.addEventListener('resize', lift); LC.inp.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== LC.inp && (window.scrollY || window.scrollX)) window.scrollTo(0, 0); }, 350)); }
    const COL = ['#e0417f', '#2f6fd0', '#c9541c', '#2f8a3a'];
    function drawChat() { if (!LC.box) return; if (S.code !== LC.code) { LC.code = S.code; LC.log.length = 0; } const R = S.room, P = R ? R.players : [];
      const Lw = LC.list, wasEnd = LC.fresh && LC.toEnd || !Lw.firstChild || Lw.scrollHeight - Lw.scrollTop - Lw.clientHeight < 8, wasTop = Lw.scrollTop;
      const fr = LC.fresh; LC.fresh = false; if (fr) LC.toEnd = false; /* (your own line always takes the view back to the bottom) */ LC.list.innerHTML = LC.log.map((m, k) => { const i = P.findIndex(p => p.id === m.pid), p = P[i]; return `<div class="ln${!(fr && k === LC.log.length - 1) ? ' still' : ''}">${p ? faceP(p) : face(m.who)}<span><b style="color:${COL[Math.max(0, i) % 4]}">${esc(p ? p.name : m.name)}</b>${esc(m.text)}</span></div>`; }).join(''); Lw.scrollTop = wasEnd ? Lw.scrollHeight : wasTop; Lw.classList.toggle('over', Lw.scrollTop > 1); } /* (MP_LOBBY_SCROLL: a new line follows the bottom, unless they've scrolled up to read) */
    function chat(pid, text) { if (!LC.box || L.hidden || S.inRound) return false; if (S.code !== LC.code) { LC.code = S.code; LC.log.length = 0; } const p = pl(pid); LC.log.push({ pid, text, who: p ? p.who : '', name: p ? p.name : 'Someone' }); if (LC.log.length > (30)) LC.log.shift(); LC.fresh = true; drawChat(); return true; }
    return { show, hide, draw, link, share, chat }; })();

  /* ---------- MP_KICK: "<Name> hasn't played in 30 s": PLAY FOR / REMOVE / WAIT (on the others' phones) ---------- */
  const KICK = (() => { const D = document.createElement('div'); D.id = 'mpKick'; D.hidden = true; D.className = 'k' + MP_KICK_STYLE; app.appendChild(D); let cur = null; const dis = {};
    function want(now) { const R = S.room; if (!MP_KICK || !S.inRound || !S.loaded || !R || R.phase !== 'play' || !R.away || S.turn !== R.away || R.away === S.you || R.turn !== R.away || (R.auto && R.auto.pid === R.away && !R.auto.stale)) return null; /* (someone is playing for them; a stale PLAY FOR brings it back) */
      const p = pl(R.away); if (!p || p.out) return null; const k = p.id + ':' + R.shotN; if (dis[p.id] && Date.now() - dis[p.id] < K.KICK_AGAIN) return null; /* MP_KICK_SNOOZE: 30 s from your Wait, on the wall clock, for that golfer */ if (S.mine && (SW.phase === 'back' || SW.phase === 'down')) return null; return { p, k }; }
    function show(w) { const n = esc(w.p.name), x = w.p; cur = w;
      D.innerHTML = MP_KICK_STYLE === 'B' ? `<div class="kc card" role="dialog" aria-label="${n} hasn't played"><div class="row">${faceP(x)}<b>${n} hasn't played in 30 s</b></div><div class="kb"><button type="button" class="btn go" data-k="play">Auto hit</button><button type="button" class="btn rm" data-k="kick">Remove</button><button type="button" class="btn wt" data-k="wait">Wait</button></div></div>`
        : `<div class="kc card" role="dialog" aria-label="${n} hasn't played">${faceP(x)}<b>${n} hasn't played in 30 s</b><p>The game is waiting for ${n}.</p><div class="kb"><button type="button" class="btn go" data-k="play">Auto hit for ${n}</button><button type="button" class="btn rm" data-k="kick">Remove ${n}</button><button type="button" class="btn wt" data-k="wait">Wait</button></div></div>`;
      { const host = MP_KICK_STYLE === 'B' && el('mpPanel') || app; if (D.parentNode !== host) host.appendChild(D); } /* 'B': inside the watch panel, pinned just above it (it follows the panel's slide-in) */
      D.hidden = false; log('away modal', x.name); }
    function hide() { D.hidden = true; cur = null; }
    function tick(now) { const w = want(now); if (!w) { if (cur) hide(); return; } if (!cur || cur.k !== w.k || D.hidden) show(w); }
    D.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b || !cur) return; const a = b.dataset.k, pid = cur.p.id;
      if (a === 'play') send({ t: 'playfor', pid }); else if (a === 'kick') send({ t: 'kick', pid }); else dis[pid] = Date.now(); hide(); });
    D.addEventListener('pointerdown', e => e.stopPropagation());
    return { tick, hide, get shown() { return cur ? cur.p.id : null; }, dis }; })();
  function removed(why) { /* MP_KICK: removed by the others (MP_EMPTY_END: or the round ended): home, with a word */
    joinDone(); S.want = false; const ws = S.ws; S.ws = null; try { ws && ws.close(); } catch (e) {} leave(true); if (!MENU.on) { try { QUIT.home(); } catch (e) { console.error(e); } } el('mpCode').hidden = true; setTimeout(() => toast(why || 'You were removed from the room', 4500), 400); } /* (longer: it lands as the home screen fades in) */

  /* ---------- the group scorecard (end of a hole, end of the round) ---------- */
  const CARD = (() => { const C = el('mpCard'); let shownAt = 0, auto = 0;
    function show(R) { if (typeof scFit === 'function') setTimeout(scFit, 500); /* v2.97 */ const done = R.phase === 'done', n = R.hole, pars = R.pars.slice(0, done ? R.pars.length : n), rows = []; for (let k = 0; k < pars.length; k += 9) rows.push([k, pars.slice(k, k + 9)]);
      const nPl = done ? R.pars.length : n, late = p => { for (let i = 0; i < nPl; i++) if (!(p.scores || [])[i]) return 1; return 0; }, joined = p => (p.scores || []).findIndex(Boolean); /* late joiners (a blank hole) can't win (Neil): full rounds first by total, then late joiners by to-par */
      const P = R.players.slice().sort((a, b) => (late(a) - late(b)) || (sum(a) - sum(b)) || a.seat - b.seat), full = P.filter(p => !late(p)), lead = full.length ? sum(full[0]) : P.length && sum(P[0]), isLead = p => (full.length ? !late(p) : true) && sum(p) === lead;
      const jt = p => p.out ? '<small class="mpJoin">Left</small>' : late(p) && joined(p) > 0 ? `<small class="mpJoin">Joined hole ${hn(joined(p))}</small>` : ''; /* (MP_KICK: a removed golfer's card stays, marked Left) */
      const hn = i => { const C = COURSE_DEF[R.course], L = C && (C.list || (C.list = C.holes())); const j = i + NINE.first(R.course) - 1; return L && L[j] && L[j].n ? L[j].n : i + 1; }; /* (NINES_PICK: the nine's own numbers, 10 to 18 on the back 9) */ /* the course's own hole numbers (Augusta's are 10 to 18) */
      const mark = h => !h ? '' : h.pu ? 'pu' : h.s - h.par <= -2 ? 'eag' : h.s - h.par === -1 ? 'bir' : h.s - h.par === 1 ? 'bog' : h.s - h.par >= 2 ? 'dbl' : '';
      const table = ([o, A]) => `<table><tr class="h"><th>Hole</th>${A.map((_, i) => `<td>${hn(o + i)}</td>`).join('')}</tr><tr class="p"><th>Par</th>${A.map(p => `<td>${p}</td>`).join('')}</tr>${P.map(p => `<tr${p.id === S.you ? ' class="me"' : ''}><th>${esc(p.name)}</th>${A.map((_, i) => { const h = (p.scores || [])[o + i]; return `<td><span class="${mark(h)}${h && h.max ? ' max' : ''}">${h ? (h.pu && !h.max ? 'PU' : h.s) : o + i < n ? '—' : ''}</span></td>`; }).join('')}</tr>`).join('')}</table>`;
      const table9 = () => { const o = Math.floor((n - 1) / 9) * 9, A = R.pars.slice(o, o + 9), lab = hn(o) > 9 ? 'IN' : 'OUT', all = !!o, add = (H, f) => H.reduce((a, h) => a + (h ? f(h) : 0), 0); /* MP_HOLECARD_9: the nine this hole is in (on an 18-hole round's back nine, also the round total) */
        const hs = p => A.map((_, i) => (p.scores || [])[o + i]), sc = H => H.some(Boolean) ? add(H, h => h.s) : '—';
        return `<table class="h9t"><tr class="h"><th>Hole</th>${A.map((_, i) => `<td${o + i === n - 1 ? ' class="cur"' : ''}>${hn(o + i)}</td>`).join('')}<td class="t">${lab}</td>${all ? '<td class="t">TOT</td>' : ''}</tr><tr class="p"><th>Par</th>${A.map((x, i) => `<td${o + i === n - 1 ? ' class="cur"' : ''}>${x}</td>`).join('')}<td class="t">${A.reduce((a, x) => a + x, 0)}</td>${all ? `<td class="t">${R.pars.reduce((a, x) => a + x, 0)}</td>` : ''}</tr>`
          + P.map(p => { const H = hs(p); return `<tr${p.id === S.you ? ' class="me"' : ''}><th>${esc(p.name)}</th>${H.map((h, i) => `<td${o + i === n - 1 ? ' class="cur"' : ''}><span class="${mark(h)}${h && h.max ? ' max' : ''}">${h ? (h.pu && !h.max ? 'PU' : h.s) : o + i < n ? '—' : ''}</span></td>`).join('')}<td class="t">${sc(H)}</td>${all ? `<td class="t">${sc(p.scores || [])}</td>` : ''}</tr>`; }).join('') + `</table>`; };
      const RC = done && true; C.classList.toggle('round', RC);
      if (RC) try { hudPar(); } catch (e) {} /* (the HUD's score box with the last hole in) */
      if (RC) { /* MP_ROUNDCARD: the end-of-round modal, every golfer's card in the single-player round card's look (no personal stats) */
        const tot = p => (p.scores || []).reduce((a, h) => a + (h ? h.s : 0), 0), L = P.filter(isLead), cn = PAL_PUBLIC && R.course === 'riviera' ? 'Palisade CC' : (COURSES.find(c => c.id === R.course) || {}).name || '', cl = (COURSES.find(c => c.id === R.course) || {}).logo || ''; /* v3.31: its crest; Palisade CC here */
        const rmk = h => !h ? '' : h.pu && !h.max ? 'pu' : h.s - h.par <= -2 ? 're' : h.s - h.par === -1 ? 'rb' : h.s - h.par === 1 ? 'rg' : h.s - h.par >= 2 ? 'rd' : '';
        const nine = ([o, A], k) => { const lab = rows.length > 1 ? (k === 0 ? 'OUT' : 'IN') : 'TOT', hs = p => A.map((_, i) => (p.scores || [])[o + i]);
          return `<table class="rct"><tr class="h"><th>Hole</th>${A.map((_, i) => `<td>${hn(o + i)}</td>`).join('')}<td class="t">${lab}</td></tr><tr class="p"><th>Par</th>${A.map(x => `<td>${x}</td>`).join('')}<td class="t">${A.reduce((a, x) => a + x, 0)}</td></tr>`
            + P.map(p => { const H = hs(p), any = H.some(Boolean); return `<tr class="s${p.id === S.you ? ' me' : ''}"><th>${esc(p.name)}</th>${H.map(h => `<td>${h ? `<span class="${rmk(h)}${h.max ? ' mx' : ''}">${h.pu && !h.max ? 'PU' : h.s}</span>` : '<i>—</i>'}</td>`).join('')}<td class="t">${any ? H.reduce((a, h) => a + (h ? h.s : 0), 0) : '—'}</td></tr>`; }).join('') + `</table>`; };
        C.querySelector('.mpcT').innerHTML = `<div class="rwho${cl ? ' cr' : ''}">${cl ? `<img class="mcr" src="${cl}" alt="">` : ''}<b>${L.length > 1 ? 'Tied at the top!' : `${esc(L[0] ? L[0].name : '')} wins!`}</b><span>${esc(cn)}${NINE.name(R.course) ? ' · ' + NINE.name(R.course) : ''} · ${P.length} player${P.length === 1 ? '' : 's'}</span></div><div class="rtot"><b>${L[0] ? tot(L[0]) : ''}</b><span>${L[0] ? toPar(L[0]) : ''}</span></div>`;
        const n18 = pars.length > 9, lay = n18 ? String(S.card18 || MP_CARD18) : 'A'; C.dataset.lay = lay; C.classList.toggle('c18', n18); /* MP_CARD18: how an 18-hole round's card is laid out */
        const spark = p => { let c = 0; const v = pars.map((par, i) => { const h = (p.scores || [])[i]; if (h) c += h.s - h.par; return h ? c : null; }), m = Math.max(3, ...v.filter(x => x != null).map(Math.abs)), W = 96, Hh = 26, X = i => 2 + i * (W - 4) / Math.max(1, pars.length - 1), Y = y => Hh / 2 + y / m * (Hh / 2 - 3);
          const pts = v.map((y, i) => y == null ? null : `${X(i).toFixed(1)},${Y(y).toFixed(1)}`).filter(Boolean), bd = pars.map((par, i) => { const h = (p.scores || [])[i]; return h && h.s < h.par ? `<circle cx="${X(i).toFixed(1)}" cy="${Y(v[i]).toFixed(1)}" r="2.2" fill="var(--pink)"/>` : ''; }).join('');
          return `<svg class="spk" viewBox="0 0 ${W} ${Hh}" aria-hidden="true"><line x1="2" x2="${W - 2}" y1="${Hh / 2}" y2="${Hh / 2}" stroke="currentColor" stroke-opacity=".25" stroke-dasharray="2 3"/><polyline points="${pts.join(' ')}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>${bd}</svg>`; }; /* running score to par, hole by hole (down = over par), birdies in pink */
        C.querySelector('.mpcL').innerHTML = P.map((p, i) => `<div class="mpcR${p.id === S.you ? ' me' : ''}${isLead(p) ? ' lead' : ''}">${isLead(p) ? '<em>★</em>' : `<em>${i + 1}</em>`}${faceP(p)}<b>${esc(p.name)}${jt(p)}</b>${lay === 'D' ? spark(p) : ''}<span>${toPar(p)}</span><i>${tot(p)}</i></div>`).join('');
        const cell = h => h ? `<span class="${rmk(h)}${h.max ? ' mx' : ''}">${h.pu && !h.max ? 'PU' : h.s}</span>` : '<i>—</i>', st = (p, a, b) => { const H = (p.scores || []).slice(a, b); return H.some(Boolean) ? H.reduce((x, h) => x + (h ? h.s : 0), 0) : '—'; };
        const trans = () => { const ps = (a, b) => pars.slice(a, b).reduce((x, y) => x + y, 0), sumRow = (lab, a, b, cls) => `<tr class="${cls}"><th>${lab}</th><td class="par">${ps(a, b)}</td>${P.map(p => `<td>${st(p, a, b)}</td>`).join('')}</tr>`;
          return `<table class="rct tr18"><tr class="fh"><th>Hole</th><td class="par">Par</td>${P.map(p => `<td class="pf${isLead(p) ? ' lead' : ''}${p.id === S.you ? ' me' : ''}">${faceP(p)}<small>${esc(p.name)}</small></td>`).join('')}</tr>`
            + pars.map((par, i) => `<tr class="s"><th>${hn(i)}</th><td class="par">${par}</td>${P.map(p => `<td>${cell((p.scores || [])[i])}</td>`).join('')}</tr>${i === 8 ? sumRow('OUT', 0, 9, 'sub') : ''}`).join('')
            + sumRow('IN', 9, 18, 'sub') + sumRow('TOT', 0, 18, 'tot') + `<tr class="tp"><th>±</th><td class="par"></td>${P.map(p => `<td>${toPar(p)}</td>`).join('')}</tr></table>`; };
        const tabs = () => `<div class="r18tabs" role="tablist"><button type="button" class="on" data-t="0">Out · 1–9</button><button type="button" data-t="1">In · 10–18</button></div>` + rows.map((r, k) => nine(r, k).replace('<table class="rct">', `<table class="rct tab${k ? '' : ' on'}" data-k="${k}">`).replace(/(<td class="t">(?:OUT|IN)<\/td>)<\/tr>/, `$1<td class="t">TOT</td></tr>`).replace(/(<tr class="p">[\s\S]*?<td class="t">\d+<\/td>)<\/tr>/, `$1<td class="t">${pars.reduce((a, b) => a + b, 0)}</td></tr>`).replace(/<tr class="s([^"]*)"><th>([^<]*)<\/th>([\s\S]*?)<\/tr>/g, (m0, c, nm, body) => { const p = P.find(q => esc(q.name) === nm); return `<tr class="s${c}"><th>${nm}</th>${body}<td class="t">${p ? tot(p) : ''}</td></tr>`; })).join('');
        C.querySelector('.mpcG').innerHTML = lay === 'B' ? trans() : lay === 'C' ? tabs() : lay === 'D' ? `<div class="r18hint">Tap for the full card</div><div class="r18full">${rows.map(nine).join('')}</div>` : rows.map(nine).join('');
        C.classList.remove('full'); C.querySelector('.mpcA').textContent = '';
        C.querySelector('.mpcB').innerHTML = `<button type="button" class="btn quit" data-c="home">Quit</button><button type="button" class="btn go" data-c="lobby">Play again</button>`;
        C.hidden = false; shownAt = performance.now(); auto = 0; $('#result').hidden = true; app.classList.remove('resulting'); BANNER.set(); return; }
      { const cl = (COURSES.find(c => c.id === R.course) || {}).logo || ''; C.querySelector('.mpcT').innerHTML = (cl ? `<img class="mcrh" src="${cl}" alt="">` : '') + (done ? 'Round done!' : `Hole ${NINES_PICK ? hn(n - 1) : n} done`); } /* v3.31: the course's crest at its left */ /* (NINES_PICK: the course's own number, 10 on the back 9) */
      C.querySelector('.mpcL').innerHTML = P.map((p, i) => `<div class="mpcR${p.id === S.you ? ' me' : ''}">${isLead(p) ? '<em>★</em>' : `<em>${i + 1}</em>`}${faceP(p)}<b>${esc(p.name)}${jt(p)}${!done && (p.scores || [])[n - 1] && p.scores[n - 1].pu ? '<small class="mpPU">Picked up</small>' : ''}</b><span>${toPar(p)}</span><i>${(p.scores || []).reduce((a, h) => a + (h ? h.s : 0), 0)}</i></div>`).join('');
      C.querySelector('.mpcG').innerHTML = !done ? table9() : rows.map(table).join('');
      C.querySelector('.mpcB').innerHTML = done ? `<button type="button" class="btn quit" data-c="home">Home</button><button type="button" class="btn go" data-c="lobby">Play again</button>` : `<button type="button" class="btn go" data-c="next">Next hole ›</button>`;
      C.hidden = false; shownAt = performance.now(); auto = R.cardAt != null ? performance.now() + R.cardAt : 0; C._tot = R.cardAt || 0; if (auto) { const g = C.querySelector('.mpcB .btn.go'); if (g) { g.classList.add('cdB'); g.innerHTML = '<span class="cdBar"></span><span class="cdL">Next hole ›</span>'; } } /* MP_CD_BTN */ $('#result').hidden = true; app.classList.remove('resulting'); BANNER.set(); }
    const sum = p => (p.scores || []).reduce((a, h) => a + (h ? h.s - h.par : 0), 0);
    const nineTo = k => { const tb = C.querySelector(`.r18tabs [data-t="${k}"]`); if (!tb) return; C.querySelectorAll('.r18tabs [data-t]').forEach(x => x.classList.toggle('on', x === tb)); C.querySelectorAll('.rct.tab').forEach(t => t.classList.toggle('on', t.dataset.k === String(k))); };
    { let sw = null; C.addEventListener('pointerdown', e => { sw = e.target.closest('.mpcG') && C.dataset.lay === 'C' ? { x: e.clientX, y: e.clientY } : null; }); /* 'C': swipe the table left / right for the other nine */
      C.addEventListener('pointerup', e => { if (!sw) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y; sw = null; if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.4) nineTo(dx < 0 ? 1 : 0); }); C.addEventListener('pointercancel', () => { sw = null; }); }
    C.addEventListener('click', e => { const tb = e.target.closest('.r18tabs [data-t]'); if (tb) { nineTo(tb.dataset.t); return; } /* MP_CARD18 'C': Out / In */
      if (C.dataset.lay === 'D' && C.classList.contains('round') && e.target.closest('.mpcL,.r18hint,.r18full')) { C.classList.toggle('full'); return; } /* 'D': the full card on tap */
      const b = e.target.closest('[data-c]'); if (!b) return; const a = b.dataset.c; if (a === 'next') { send({ t: 'nexthole' }); b.disabled = true; } else if (a === 'lobby') send({ t: 'lobby' }); else if (a === 'home') { leave(); if (!MENU.on) QUIT.home(); } });
    function tick(now) { if (C.hidden || !auto) return; const s = Math.max(0, Math.ceil((auto - now) / 1000)), t = C.querySelector('.mpcA');
      { const g = C.querySelector('.mpcB .btn.cdB'); if (g) { const L = g.querySelector('.cdL'), bar = g.querySelector('.cdBar'); if (L && L._s !== s) { L._s = s; L.textContent = `Next hole in ${s}`; } if (bar && C._tot) { const w = (Math.max(0, Math.min(1, (auto - now) / C._tot)) * 100).toFixed(1) + '%'; if (bar.style.width !== w) bar.style.width = w; } if (t && t.textContent) t.textContent = ''; return; } } /* MP_CD_BTN: in the button */
      if (t && t._s !== s) { t._s = s; t.textContent = `next hole in ${s}s`; } }
    { const nx = () => C.querySelector('.mpcB [data-c="next"]:not([disabled])'); new MutationObserver(() => { if (!C.hidden) { C.style.transition = C.style.transform = C.style.opacity = ''; C.style.touchAction = nx() ? 'none' : ''; } }).observe(C, { attributes: true, attributeFilter: ['hidden'] }); /* (a fresh card: back in place) */
      const go = () => { if (typeof REC === 'undefined' || !REC.fling) { setTimeout(go, 400); return; } REC.fling(C, () => { if (typeof scFit === 'function') scFit(); /* v2.97 */ return C.hidden || !nx() ? null : C; }, () => { const b = nx(); if (!b) return; b.click(); C.hidden = true; return 'keep'; }); }; go(); } /* MP_CARD_TOSS (v923): thrown away = Next hole */
    try { const f = () => app.classList.toggle('mpCardUp', !C.hidden); new MutationObserver(f).observe(C, { attributes: true, attributeFilter: ['hidden'] }); f(); } catch (e) {} /* MP_CARD_NOHUD (v917): the HUD and swing controls step aside while the shared card is up */
    return { show, hide() { C.hidden = true; auto = 0; }, done: () => C.hidden || performance.now() - shownAt > 400, tick }; })();

  function toast(t, ms = 2200) { const x = el('mpToast'); x.textContent = t; x.hidden = false; x.classList.remove('go'); void x.offsetWidth; x.classList.add('go'); clearTimeout(x._t); x._t = setTimeout(() => { x.hidden = true; }, ms); }

  /* ---------- MP_TRACER_NEXT: after a shot, the hitter's next-shot tracer waits until the room says they're up next (render runs after this hook) ---------- */
  function trNext() { const W = S.trWait; if (S.curN !== W.n) { S.trWait = null; return; } /* a turn has been set up since: its own tracer */
    if (G.view === 'flight' || G.drop) return;
    const R = S.room; if (R && R.phase === 'play' && R.turn === W.pid && R.shotN !== W.n) { S.trWait = null; if (!CJ.g && !FLY.on) { tracer.visible = tracerInk.visible = rings.visible = true; tracerDirty = true; } return; } /* their turn next: as before */
    tracer.visible = tracerInk.visible = trShadow.visible = rings.visible = treeMk.visible = false; }
  { app.classList.add('mpResUp'); const pnl = el('mpPanel'); /* MP_RES_UP: the panel's top (from the app's bottom), for the watcher's result card: it follows the 2 / 3+ panel heights and the screen */
    S.mpPTf = () => { if (!pnl || app.classList.contains('mpTyping') || !pnl.offsetHeight) return; const v = Math.round(app.clientHeight - pnl.offsetTop); if (v > 0 && v !== S.mpPT) { S.mpPT = v; app.style.setProperty('--mpPT', v + 'px'); } };
    try { new ResizeObserver(() => S.mpPTf()).observe(pnl); } catch (e) {} window.addEventListener('resize', () => S.mpPTf()); }

  /* ---------- per frame (MP hook in frame()) ---------- */
  function frame(dt, now) {
    if (S.mine && (SW.phase === 'back' || SW.phase === 'down')) return; /* mid-swing on your turn: the frame is the swing's alone (the inbox, aim stream, bubbles and cards wait ~1 s for the launch) */
    if (S.hidAt && now - S.hidAt > 2000) { S.catchT = now + 600; S.hidAt = 0; } /* the first frame back (it can come before 'visibilitychange'): hold the inbox's backlog for the catch-up */
    drain(); if (!S.inRound) { G.ffR = false; G.ffFlyR = false; return; } /* (MP_FF_SHARE: out of a round, nobody else's fast-forward) */ if (S.catchT && now >= S.catchT) pump();
    if (MP_FF_SHARE) { const fl = G.view === 'flight', mineF = fl && !!S.pend && !S.replaying; if (mineF) { const on = !!G.ff; if (on !== !!S.ffSent) { S.ffSent = on; send({ t: 'ff', on }); } } else if (S.ffSent) { if (!fl) S.ffSent = false; } /* my shot in the air: my fast-forward goes to the others (on, off) */
      const R0 = S.replaying, F = S.ffR; G.ffR = !!(fl && R0 && F && F.on && F.from === R0.from && F.n === R0.n); } /* watching it: the shooter's fast-forward plays here too */
    if (S.mine && !S.pend && !S.shootAs) { if (!(MP_EARLY_NEXT && S.room && S.room.shotN !== S.curN)) aimOut(now); } else if (!S.mine) aimIn(dt); /* (MP_EARLY_NEXT: a newer turn is waiting under the card: no aim from the old one) */
    if (MP_EARLY_NEXT && S.goN != null && $('#result').hidden) S.goN = null; /* (the card went: a tap sent 'go' as it happened, below) */
    { const fo = FLY.on && S.loaded && S.room && S.hole === S.room.hole, on = !!(fo && G.ff); if (on !== !!S.flyFFSent) { S.flyFFSent = on; send({ t: 'flyff', hole: S.hole, on }); } const F = S.flyFF; G.ffFlyR = !!(fo && F && F.hole === S.hole && Object.values(F.by).some(Boolean)); } /* MP_FLY_FF_ALL: my hold goes out; anyone else's speeds mine up */
    if (S.flySkip && S.flySkip === S.hole && S.loaded && FLY.on) FLY.end(true); /* MP_FLY_SKIP_ALL: the same path as this phone's own Skip (it does nothing once the glide back has begun) */
    if (S.preAfter && !CJ.g) { S.preAfter = false; if (S.mine && G.view !== 'flight') AV.say(preShotLine(), { pre: true }); } /* MP_TURN_SLICE: the hushed pre-shot line, now the set-up is done */
    if (S.mine && !S.shootAs && S.readyN !== S.curN && S.loaded && !FLY.on && !HOLESYS.busy && (G.view === 'swing' || G.view === 'aim') && !(CJ.g) && $('#result').hidden && CARD.done()) { const R = S.room; S.readyN = S.curN; S.readyAt = now; if (R && R.phase === 'play' && R.turn === S.you && R.shotN === S.curN && R.tstate === 'aim') { const held = S.waitHold === S.curN, late = held && performance.now() - (S.waitAt || 0) > 40000; setTimeout(() => { if (held && !S.compOpen) send({ t: 'act', hold: false }); if (!held || late) send({ t: 'act' }); }, 0); } } /* (held: let go of the wait, unless the composer is open: its own close does; late: the cap may have run out, so the clock is set again) */ /* MP_READY_ACT: my turn is on screen now: the 30 s start here */
    settle(); if (S.Q.length) pump(); CHAT.tick(now); RING.tick(now); CARD.tick(now); NUDGE.tick(now); if (MP_KICK) KICK.tick(now);
    if (S.trWait) trNext();
    const fl = G.view === 'flight'; if (fl !== S._fl || FLY.on !== S._fy) { S._fl = fl; S._fy = FLY.on; BANNER.set(); STRIP.draw(); }
  }

  /* ---------- boot: an invite link (#CODE) or a refresh mid-room goes straight back in ---------- */
  { let code = null, quiet = false; try { const h = window.__mpHash || ''; if (window.__mpRoom) code = window.__mpRoom; /* MP_SHARE: a ?room=CODE link (read and taken off the address by the head script) */ else if (/^#[A-Za-z0-9]{1,10}$/.test(h) && !/^#augusta$/i.test(h) && !(OSLER_DEV && (OSL_RX.test(h.toLowerCase()))) && !(RIV_LIVE && RIV_RX.test(h.toLowerCase())) && !(PV_LIVE && PV_RX.test(h.toLowerCase())) && !(CD_ON && CD_RX.test(h.toLowerCase()))) code = h.slice(1).toUpperCase(); /* OSL_HASH_FIX (Neil 11-22: a fresh load opened the room-code box): an OslerBrook link, #osler, read as the room code OSLER */ const j = JSON.parse(sessionStorage.getItem('tp_mp') || 'null'); if (!code && j && /^[A-Z0-9]{1,10}$/.test(j.code)) { code = j.code; quiet = true; } /* (#augusta is the game's own page; #hole-N and #augusta-hole-N have a dash so never match) */ } catch (e) {}
    if (code && !quiet && !(window.__mpRoom) && location.hash === window.__mpHash) try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} /* MP_HASH_STRIP: read once (the join below still uses it) */
    if (code) { const go = () => { if (!$('#boot.home') || document.getElementById('intro')) { setTimeout(go, 300); return; } join(code, quiet); }; if (quiet && window.__mpRejoin && TO_HOME && !ROUND.auto) window.__mpJoinNow = () => join(code, quiet); else go(); } } /* MP_REFRESH_COVER: a refresh rejoins from under the splash (the boot calls it as the cover would lift) */ /* MP_CONNECT_FIRST: a room link opens the code modal, connecting (or says multiplayer needs teeparty.fun) */
  function hit(o = {}) { /* test hook: the active phone strikes (power k x the right power, tempo k x perfect, curve in degrees); optional ball placement {at:{u,v,lie}} */
    if (!S.mine && !S.shootAs) return false; if (o.at) { setupShot(o.at.u, o.at.v, o.at.lie); } if (CJ.g) caddieSync(); /* (MP_TURN_SLICE: the right power is the final pick's) */
    const ps = pStar(); G.lastSwing = { pts: [], curveDeg: o.curve || 0, q: 1, wob: { rms: .5, word: 'smooth' } }; launch({ p: ps * (o.p || 1), ratio: TEMPO * (o.tempo || 1), curveDeg: o.curve || 0 }); return !!G.shot; }
  function skipFlight() { /* test hook: land the flight now (the frame loop then finishes the shot as usual) */ const R = G.shot; if (G.view !== 'flight' || !R) return false; R.t = 1; R.phase = 'roll'; R.squash = 0; R.rollT = 1e9; return true; }
  window.__MP = { S, K, join, leave, send, autoHit, hit, skipFlight, card: R => CARD.show(R), pars: id => { const C = COURSE_DEF[id]; return (C.list || (C.list = C.holes())).map(h => h.par); }, /* test hooks: render the group card from a room state; a course's pars */ get room() { return S.room; }, can: CAN, kick: () => ({ shown: KICK.shown }), link: () => LOBBY.link(), pinSeed: () => S.room ? pinSeed() : null, stats: () => ({ ...S.stats, lastMiss: S.lastMiss }) };
  return { frame, pre: () => CHAT.pre(), get on() { return S.inRound; }, parText() { if (!S.inRound || !S.room) return null; const p = pl(S.turn) || me(); return p ? toPar(p) : null; } }; /* the HUD score box shows whoever's golfer is up there */
})(); } catch (e) { console.error('[MP] init failed', e); MPX = null; }
};
__SP.$2562bc23 = () => { window.__CW = { sliceRun(u, v, l) { caddieCancel(); HUD_HOLD++; PL_LAZY++; WSNAP = { ...G.wind }; const g = setupShotG(u, v, l), st = []; let t = performance.now(); try { while (!g.next().done) { const t2 = performance.now(); st.push(t2 - t); t = t2; } st.push(performance.now() - t); } finally { WSNAP = null; HUD_HOLD--; const t3 = performance.now(); cjLazyEnd(); updateHUD(); __CW.hudMs = performance.now() - t3; } return st; }, pickClub: () => pickClub(), setClub: i => setClub(i), get cErr() { return caddieCarry.err; }, get pcTr() { return punchClubG.tr; }, plCarry, plWind, PL, autoMode: () => autoMode(), get pcErr() { return punchClubG.err; }, flags: () => ({ CLUB_WIND: true, PUNCH_CLUB: true }) };
};
/* CLUB_WIND / PUNCH_CLUB test hook */ __SP.$b9401a93 = () => { window.__G = G;
};
__SP.$d555eb4f = () => { window.__SND = SND;
};
__SP.$d5f4d3b8 = () => { window.__SNDT = { launch: sw => launch(sw), fly: dt => updateFlight(dt), setupShot: (u, v, l) => setupShot(u, v, l), setMode: m => setMode(m), pStar: () => pStar(), get TEMPO() { return TEMPO; }, get menu() { return MENU.on; }, get boot() { return BOOT.on; } };
};
/* test hooks for the sound agent: strike and step a flight without the renderer */ __SP.$80f87c9d = () => { window.__TR = { get wet() { return TT.wet; }, get red() { return TT.red; }, dirty: () => { tracerDirty = true; } };
};
__SP.$6ed0ee5e = () => { window.__BOARD = BOARD;
};
__SP.$b4b8e5a8 = () => { window.__AV = () => AV;
};
__SP.$b99edf39 = () => { window.__cup = { get PIN() { return PIN; }, cupStep };
};
__SP.$f7628076 = () => { window.__RECT = RECT;
};
__SP.$e6b1d1e6 = () => { window.__OV = OV;
};
__SP.$facc237b = () => { window.__R = { renderer, camera, flag };
};
__SP.$a724fa0e = () => { window.__DROP = DROP;
};
__SP.$8559b285 = () => { window.__ph = { PHYS, lieAt, groundHW, gradUV, planShot: () => planShot() };
};
__SP.$d7d50d29 = () => { Object.defineProperty(window, '__trees', { get: () => TREES, configurable: true });
};
__SP.$e7cf79a5 = () => { window.__HOLESYS = HOLESYS;
};
__SP.$118cac15 = () => { window.__PINS = PINS;
};
__SP.$5ce05385 = () => { window.__mem = () => Object.assign({}, renderer.info.memory);
};
__SP.$4a08e39d = () => { window.__hole = () => ({ CID, HOLE_N, n: HOLE.n, par: HOLE.par, yds: HOLE.yds, hcp: HOLE.hcp, PIN: { ...PIN }, round: ROUND.holes.slice(), wind: { ...G.wind }, nTrees: TREES.length, nBunk: BUNKERS.length, aug: !!AUGD, menu: MENU.on, course: MENU.course, hash: location.hash });
};
__SP.$c8865e0b = () => { window.__treeHit = treeHit;
};
__SP.$dc54b1a6 = () => { window.__confetti = () => CONFETTI.burst(PIN.u, groundHeight(PIN.u, PIN.v), -PIN.v);
};
__SP.$1ae6794c = () => { window.__trEnd = () => ({ e: trPts[TR.segs].toArray().map(x => +x.toFixed(2)), s: shPts[TR.segs].toArray().map(x => +x.toFixed(2)), t: targetUV(), r: rings.position.toArray().map(x => +x.toFixed(2)), track: !!planShot().track });
};
__SP.$53beadaf = () => { window.__blk = _blk;
};
__SP.$6609f2fe = () => { window.__gho = _gho;
};
__SP.$9aa41d48 = () => { window.__treeList = () => TREES.map(t => [t.u, t.v, t.r, t.h]);
};
__SP.$68bdfc06 = () => { window.__PT = () => TREES.indexOf(PLAN_TREE);
};
__SP.$47a89c4a = () => { window.__cart = { cartGap, cartDrop };
};
__SP.$292a37ac = () => { window.__putt = { rollPutt, puttSpeed, puttPace, PACE, COLLAR, PUTT, canPutt, autoMode, greenGap, modesHere };
};
__SP.$3da300ef = () => { window.__SW = SW;
};
__SP.$fba8b839 = () => { window.__setup = (u, v) => { setupShot(u, v); startCamTween(.01); };
};
__SP.$98d9e82f = () => { window.__shot = { launch: sw => launch(sw), tempo: () => TEMPO, pStar: () => pStar(), plan: () => planShot(), fth: pts => firstTreeHit(pts), autoPunch: () => autoPunchDrag(), fwyMiss: at => fwyMiss(at), shortWarn: () => G.shortWarn, preLine: () => preShotLine(), caddieEnd: () => caddieEnd() };
};
