'use strict'; 





const MP_BTN_PINK = true; 
const MP_EMO_LONG = true; 
const MP_CARD_TOSS = true; 
const MP_CHAT_COVER = true; 
const MP_CD_BTN = true; 
try { if (MP_CHAT_COVER) document.documentElement.classList.add('mpChatCover'); } catch (e) {}
const MP_CARD_NOHUD = true; 
const MP_CHAT_LEFT = true;
 __SP.$ab35a2f0 = () => { try { if (MP_CHAT_LEFT) document.getElementById('app').classList.add('chatL'); } catch (e) {}
};
const HAS_KID = true; 
__SP.$71d56e06 = () => { try { if (HAS_KID && !HAS_CLASS) {  const F = '#app.chatL:has(#ballView.on) #mpChatBtn', walk = L => { for (const r of L) { if (r.selectorText === F) r.selectorText = '#app.chatL:has(> #ballView.on) #mpChatBtn'; else if (r.cssRules && !r.selectorText) walk(r.cssRules); } }; for (const sh of document.styleSheets) { let L = null; try { L = sh.cssRules; } catch (e) {} if (L) walk(L); } } } catch (e) {}
}; 
__SP.$7e48f8c7 = () => { try { if (typeof LIE_ROW_B !== 'undefined' && LIE_ROW_B) document.documentElement.classList.add('lieRowB'); } catch (e) {}
};
__SP.$eafad936 = () => { try { document.documentElement.classList.add('cselFit'); if (CSEL_BOOK) document.documentElement.classList.add('cselBook'); } catch (e) {}
};
 const MP_CHAT_TOG = true;
 __SP.$40754dfe = () => { try { if (MP_CHAT_TOG) document.documentElement.classList.add('mpChatTog'); } catch (e) {}
};
const MP_CHAT_HOME = true;
 __SP.$fd5f95bc = () => { try { if (MP_CHAT_HOME) { const c = document.getElementById('mpChatBtn'), h = document.getElementById('homeBtn'); if (c && h) { h.before(c);  document.documentElement.classList.add('mpChatHome'); } } } catch (e) {}
};
const MP_FLY_NO_CHAT = true;
 __SP.$3ede4346 = () => { try { if (MP_FLY_NO_CHAT) document.documentElement.classList.add('mpFlyNoChat'); } catch (e) {}
};
const MP_BUB_FOLLOW = true; 
const MP_ME_BUB = true; 
const MP_BALL_CHECK = true; 
const MP_LOAD_CARD = true; 
const MP_FF_SHARE = true; 
const MP_KB_LIFT = true; 
const MP_CHAT_BLUR = true; 

const MP_NO_TOP = true; 
const MP_STRIP_3 = true; 
const MP_RES_UP = true; 
const MP_SIDE_UP = true; 
const MP_TRACER_NEXT = true; 
const MP_KB_NATIVE = true; 
const MP_CODE_NOFOCUS = true; 
const MP_CHAT_NOFOCUS = true; 
const MP_KB_NATIVE_GAME = true; 
const MP_KB_TOP = false; 
const MP_KB_DOCK = true; 
const MP_KB_INSLOT = true; 
const MP_ME_BUB_WAIT = true; 
const MP_FLY_HUD1 = true; 
const MP_KB_VVY = true; 
const MP_KICK_SNOOZE = true; 
const MP_KB_SLOT = true; 
const MP_KB_UNPAN = true; 
const MP_BLUR_FIX = true; 
const MP_SIDE_LEFT = true; 
const MP_AIM_TAG_LIVE = true; 
const MP_BUB_ALIGN = true; 
const LIE_RANGE_99 = true; 
const DIAL_LAYER_SCALE = true; 
const WIND_IN_LIE = true; 
const WIND_HIDE_PUTT = true; 
const MP_CHAT_BOX = true; 
const MP_ONE_HOLE_CARD = true; 
const MP_SLOPE_MINE = true; 
const MP_BV_MINE = true; 
__SP.$c1e9fba6 = () => { try { const H = document.documentElement; if (WIND_IN_LIE) { const L = document.getElementById('lie'), Wd = document.getElementById('wind'); if (L && Wd) { L.appendChild(Wd); H.classList.add('windIn'); } } if (WIND_HIDE_PUTT) H.classList.add('windPutt'); if (MP_CHAT_BOX) H.classList.add('mpChatBox'); if (MP_SIDE_LEFT) H.classList.add('mpSideLeft'); if (MP_SLOPE_MINE) H.classList.add('mpSlopeMine'); if (MP_BV_MINE) H.classList.add('mpBvMine'); if (MP_NO_TOP) H.classList.add('mpNoTop'); if (MP_SIDE_UP) H.classList.add('mpSideUp'); } catch (e) {}
};




const MP_BUBBLE_RECT = true;
const MP_TURN_SLICE = true; 
const MP_REPLAY_FAST = false;  
const MP_FEEL = true; 

const MP_EARLY_NEXT = true; 
const MP_AIM_LEAD = 1; 
const MP_LOBBY_SCROLL = true; 
const MP_CSEL_KEEP = true;
const MP_LOBBY_CHAT = true; 
const MP_REACT_BATCH = true; 
const MP_STRIP_DIFF = true; 
const MP_OPT_CHAT = true; 
const MP_FLY_FF_ALL = true; 
const MP_FLY_SKIP_ALL = true; 
const MP_FLY_SHOT_GLIDE = true; 
const MP_CATCHUP = true; 
const MP_LIVE = true; 
const MP_CARD18 = 'C'; 
const MP_ROUNDCARD = true; 
const MP_HOLECARD_9 = true; 
const MP_CONNECT_FIRST = true; 
const MP_AUTO_VARY = true; 

const MP_QUIET_REJOIN = true; 



const MP_TEE_COURSE = true; 
const MP_GONE_NEXT = true; 

const MP_READY_ACT = true; 

const MP_AIM_EDGE = true; 
const MP_HASH_STRIP = true; 

const DEV_ID = true; 
const LEAVE_ACK = true; 
const MP_SHOT_CATCH = true; 

const MP_LIVE_BUSY = true; 

const MP_SEND_NOW = true; 

const MP_KICK = true; 
const MP_KICK_STYLE = 'B'; 
const MP_EMPTY_END = true; 
const MP_GO_SPIN = true; 
const MP_MIN2 = true; 
const MP_AUTH = { gTol: .003, aTol: .02, max: 90 }; 
const MP_CARD_SELF = { hold: 1200, holed: 1800, word: true }; 
const MP_PIN_SEED = true; 
const TURN_STAMP = true; 
const TURN_GLOW = true; 
const TURN_BUZZ = true; 
const TURN_REMIND = true; 
__SP.$df53cdc8 = () => { if (MULTI) try { MPX = (() => {
  const K = { 
    CODE: 'HUNT', REACT_WIN: 600, REACT_FLOATS: 3, REACT_GAP: 140,  AIM_MS: 100, POP_AFTER: 450, ACT_MS: 2000, TYPE_KEEP: 2500, TYPE_IDLE: 6000, TYPE_SHOW: 8000, BUB_MS: 3000, CHAT_MAX: 40, EMO: ['\u2764\ufe0f', '\ud83d\ude02', '\ud83d\udd25', '\ud83d\udc4f', '\ud83d\ude2e', '\ud83d\ude48'],
    AUTO_TEMPO: 1.12, AUTO_P: .985, AUTO_PUTT_P: .96, AUTO_CURVE: 2.4, 
    KICK_AGAIN: 30000, CARD_HOLD: 1700, HOLE_CARD_HOLD: 2600, RETRY: [1000, 2000, 4000, 8000], TURN_MIN: 900, JOIN_MS: 6000, 
    AIM_MIN: 60, LIVE_SLEEP: 10000, RETRY_LIVE: [150, 1000, 2000, 4000, 8000], LIVE_QUIET: 4000, LIVE_DEAD: 3000, LIVE_OPEN: 8000, LIVE_RESEND: 10000, RES_MS: 2750, 
  };
  const URLQ = new URLSearchParams(location.search), WSURL = URLQ.get('mp') || (/^https?:$/.test(location.protocol) ? (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/mp' : null);
  const KBT = MP_KB_TOP && !!window.matchMedia && (matchMedia('(pointer: coarse)').matches || URLQ.has('kbtop')); 
  const KBD = MP_KB_DOCK && !MP_KB_NATIVE_GAME && !KBT && !!window.matchMedia && (matchMedia('(pointer: coarse)').matches || URLQ.has('kbdock')); 
  const SERVED = !!document.querySelector('link[rel="manifest"][href="/manifest.webmanifest"]') || URLQ.has('mp'); 
  const CAN = !!WSURL && (!MP_CONNECT_FIRST || SERVED), MSG_OFF = 'Multiplayer works at teeparty.fun', MSG_DOWN = ["Can't reach the game server", 'Try again in a moment.'];
  const S = { ws: null, code: '', you: null, sid: null, room: null, T: null, want: false, tries: 0, inRound: false, loaded: false, hole: 0, turnN: -1, turn: null, mine: false, shootAs: null, pend: null,
    Q: [], inbox: [], outbox: [], welcomed: false, launchAt: 0, aim: null, aimT: 0, aimLast: '', actT: 0, logs: {}, resAt: 0, flightN: -1, mute: !!store.get('mpMute', false), draft: '', compOpen: false, typing: false, typeT: 0, typeSent: 0, myWho: G.who, myLefty: G.lefty, timer: null, offline: !WSURL, stats: { shots: 0, replays: 0, mismatch: 0, aimIn: 0, aimOut: 0 }, ends: [] };
  const log = (...a) => { try { console.log('[MP]', ...a); } catch (e) {} };
  const DEV = DEV_ID ? (() => { const mk = () => { const a = new Uint8Array(16), c = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'; try { crypto.getRandomValues(a); } catch (e) { for (let i = 0; i < 16; i++) a[i] = Math.random() * 256; } return [...a].map(x => c[x % 62]).join(''); }; try { let d = localStorage.getItem('tp_dev'); if (!/^[A-Za-z0-9]{16}$/.test(d || '')) { d = mk(); localStorage.setItem('tp_dev', d); } return d; } catch (e) { return mk(); } })() : null; 
  const el = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const me = () => S.room && S.room.players.find(p => p.id === S.you), pl = id => S.room && S.room.players.find(p => p.id === id);
  const nm = p => p ? p.name : 'Someone', cps = s => [...s].length;
  const toPar = p => { const sc = (p.scores || []).filter(Boolean), d = sc.reduce((a, h) => a + h.s - h.par, 0); return d > 0 ? '+' + d : d < 0 ? '\u2212' + -d : 'E'; };
  const artCache = {}; let artN = 0;
  function art(who, me) { const k = ++artN, w = AV.has(who) ? who : 'neil'; return softFace(AV.homeArt(w), w, me).replace(/\bid="av/g, `id="m${k}av`).replace(/url\(#av/g, `url(#m${k}av`).replace(/ style="[^"]*"/g, ''); } 
  const face = (who, cls = '', me = false) => `<span class="mpFace ${cls}">${art(who, me)}</span>`, faceP = p => face(p.who, '', p.id === S.you); 

  
  function connect() {
    if (!WSURL) return status('offline'); if (S.ws && S.ws.readyState <= 1) return;
    let ws; try { ws = new WebSocket(WSURL); } catch (e) { if (MP_CONNECT_FIRST && S.joining) return joinFail(true); return status('error'); } S.ws = ws; status('connecting'); 
    if (MP_LIVE) { S.openAt = performance.now(); S.rxAt = S.openAt; S.pingAt = 0; }
    ws.onopen = () => { if (!MP_LIVE) S.tries = 0;  if (MP_CONNECT_FIRST && S.joining) joinWait(); hello(); }; 
    ws.onmessage = e => { if (MP_LIVE) { if (S.ws !== ws) return; S.rxAt = performance.now(); S.pingAt = 0; } let m; try { m = JSON.parse(e.data); } catch (er) { return; } if (MP_FEEL && S.inRound) S.inbox.push(m); else recv(m); }; 
    ws.onclose = e => { if (S.ws !== ws) return; if (MP_CONNECT_FIRST && S.joining) return joinFail();  S.ws = null; S.welcomed = false; if (!S.want) return; status('reconnecting'); if (MP_LIVE) { if (e && e.code === 1012) S.sent = []; else resend(); }  const d = (MP_LIVE ? K.RETRY_LIVE : K.RETRY)[Math.min(S.tries++, (MP_LIVE ? K.RETRY_LIVE : K.RETRY).length - 1)]; setTimeout(() => { if (S.want && !S.ws) connect(); }, d); };
    ws.onerror = () => {};
  }
  

  function drop(why) { const ws = S.ws; if (!ws) return; log('socket dead:', why); S.ws = null; S.welcomed = false; ws.onmessage = null; ws.onclose = null; try { ws.close(); } catch (e) {} if (!S.want) return; status('reconnecting'); resend(); S.tries = Math.max(S.tries, 1); connect(); }
  function liveTick() { const now = performance.now(), gap = now - (S.liveT || now), late = MP_LIVE_BUSY ? gap > K.LIVE_SLEEP : gap > 2500; S.liveT = now; const ws = S.ws; if (!MP_LIVE || !S.want || !ws || (MP_CONNECT_FIRST && S.joining)) return;
    if (late) { S.pingAt = 0; S.rxAt = Math.max(S.rxAt || 0, now - K.LIVE_QUIET); return; }
    if (MP_LIVE_BUSY && gap > 2500) { if (S.pingAt) S.pingAt += gap - 1000; if (S.openAt) S.openAt += gap - 1000; } 
    if (ws.readyState === 0) { if (now - (S.openAt || now) > K.LIVE_OPEN) drop('no answer to connect'); return; }
    if (ws.readyState !== 1 || !S.welcomed) return;
    if (S.pingAt) { if (now - S.pingAt > K.LIVE_DEAD) drop('no pong'); return; }
    if (now - (S.rxAt || 0) > K.LIVE_QUIET) { S.pingAt = now; send({ t: 'ping', at: Date.now() }); } }
  function liveCheck() { if (!MP_LIVE || !S.want) return; S.liveT = performance.now(); const ws = S.ws; if (!ws || ws.readyState >= 2) { S.ws = null; S.welcomed = false; status('reconnecting'); connect(); return; } 
    if (ws.readyState === 1 && S.welcomed && !S.pingAt) { S.pingAt = performance.now(); send({ t: 'ping', at: Date.now() }); } }
  if (MP_CATCHUP) document.addEventListener('visibilitychange', () => { const now = performance.now(); if (document.hidden) { S.hidAt = now; return; } if (S.inRound && S.hidAt && now - S.hidAt > 2000) S.catchT = now + 600; S.hidAt = 0; }); 
  if (MP_GONE_NEXT) { const vis = on => { if (S.inRound && S.welcomed) send({ t: 'vis', on }); }; document.addEventListener('visibilitychange', () => vis(!document.hidden)); window.addEventListener('pagehide', () => vis(false)); } 
  if (MP_LIVE) { setInterval(liveTick, 1000); document.addEventListener('visibilitychange', () => { if (!document.hidden) liveCheck(); }); window.addEventListener('online', liveCheck); window.addEventListener('pageshow', e => { if (e.persisted) liveCheck(); }); }
  function resend() { if (!MP_FEEL || !S.sent) return; const now = performance.now(), back = S.sent.filter(x => now - x.at < K.LIVE_RESEND && !S.outbox.includes(x.o)).map(x => x.o); S.sent = []; if (back.length) { S.outbox.unshift(...back); log('resend after drop', back.map(o => o.t + ' ' + o.id).join(', ')); } } 
  const MP_RESTORE = true; 
  const hello = () => send({ t: 'hello', code: S.code, sid: sid(), ...(DEV ? { dev: DEV } : {}), who: S.myWho, name: CHARS[S.myWho] ? CHARS[S.myWho].name : 'Golfer', lefty: S.myLefty, course: MENU.course, ...(MP_RESTORE && S.you && S.room && S.room.code === S.code && S.room.phase !== 'lobby' ? { you: S.you, snap: S.room } : {}), ...(MP_QUIET_REJOIN && S.rejoin ? { rejoin: 1, ...(S.rejoin.you ? { you: S.rejoin.you } : {}) } : {}), ...(MP_SHOT_CATCH && S.inRound ? { shotSeen: S.shotSeen || 0 } : {}) });
  function send(o) { const ws = S.ws; if (!ws || ws.readyState !== 1) return false; ws.send(JSON.stringify(o)); return true; }
  let oid = 0; function sendR(o) { if (!MP_FEEL) return send(o); o.id = (S.sid || 'x').slice(0, 6) + '.' + Date.now().toString(36) + '.' + (++oid); S.outbox.push(o); flushOut(); return true; } 
  function flushOut() { while (S.outbox.length && S.welcomed && S.ws && S.ws.readyState === 1) { send(S.outbox[0]); if (MP_LIVE) { const now = performance.now(); (S.sent || (S.sent = [])).push({ o: S.outbox[0], at: now }); S.sent = S.sent.filter(x => now - x.at < K.LIVE_RESEND); } S.outbox.shift(); } } 
  function drain() { if (!S.inbox.length) return; const q = S.inbox.splice(0); let aim = null; for (const m of q) { if (m.t === 'aim') aim = m; else { if (m.t !== 'chat' && m.t !== 'react' && m.t !== 'typing') CHAT.stale(); recv(m); } } if (aim) recv(aim); }  
  const sid = () => { try { const j = JSON.parse(sessionStorage.getItem('tp_mp') || 'null'); return j && j.code === S.code ? j.sid : null; } catch (e) { return null; } };
  function remember(on) { try { if (on) sessionStorage.setItem('tp_mp', JSON.stringify({ code: S.code, sid: S.sid, ...(MP_QUIET_REJOIN && S.you ? { you: S.you } : {}) })); else sessionStorage.removeItem('tp_mp'); } catch (e) {} }
  function status(s) { S.status = s; const t = el('mpConn'); if (t) { t.textContent = s === 'reconnecting' ? 'Reconnecting\u2026' : s === 'connecting' ? 'Connecting\u2026' : ''; t.hidden = !(s === 'reconnecting' || (s === 'connecting' && S.room)); }
    const m = el('mpCodeMsg'); if (m && !el('mpCode').hidden && S.status !== 'idle') { m.classList.remove('stk'); m.classList.toggle('wait', !MP_GO_SPIN && MP_CONNECT_FIRST && s === 'connecting' && !S.room); m.textContent = MP_GO_SPIN && s === 'connecting' ? '' : s === 'offline' ? (MP_CONNECT_FIRST ? MSG_OFF : 'Multiplayer needs the online game at teeparty.fun') : s === 'error' ? "Can't reach the game server" : s === 'connecting' && !S.room ? (MP_CONNECT_FIRST ? 'Connecting\u2026' : 'Joining\u2026') : ''; } }

  function recv(m) {
    switch (m.t) {
      case 'welcome': if (MP_QUIET_REJOIN && S.rejoin) { const q = S.rejoin; S.rejoin = null; if (m.sid !== q.sid) { log('rejoin: not my seat any more, leaving', S.code); quietOut(); break; } } 
        joinDone(); S.welcomed = true; if (MP_LIVE) S.tries = 0; setTimeout(flushOut, 0); if (S.switchTo) { S.code = S.switchTo; store.set('mpCode', S.code); S.switchTo = null; tiles(); } S.you = m.you; S.sid = m.sid; S.T = m.T; remember(true); status('ok'); el('mpCode').hidden = true; room(m.room, true); if (!(m.room && m.room.phase === 'play')) mpHoldDone();  try { const n = ((m.room && m.room.players) || []).length; tpa('mp_join', { players: n, new_room: n <= 1, course: m.room && m.room.course }); } catch (e) {}  break;
      case 'room': room(m.room); break;
      case 'aim': S.aimBuf = { n: m.n, d: m.d }; S.stats.aimIn++; if (m.n === S.curN && m.from === S.turn) { if (MP_AIM_LEAD === 2) { const t = performance.now(); S.aimP = S.aim && S.aimN === m.n ? { d: S.aim, at: S.aimAt } : null; S.aimAt = t; S.aimN = m.n; } S.aim = m.d; } break;  
      case 'shot': if (MP_SHOT_CATCH) { if (S.shotSeen != null && m.n <= S.shotSeen && m.re) break; S.shotSeen = Math.max(S.shotSeen || 0, m.n || 0); } S.Q.push({ k: 'shot', m }); break; 
      case 'auto': S.Q.push({ k: 'auto', pid: m.pid }); break;
      case 'auto-cancel': S.Q = S.Q.filter(e => !(e.k === 'auto' && e.pid === m.pid)); break; 
      case 'timer': timer(m); break;
      case 'flyff': if (MP_FLY_FF_ALL && S.room && m.hole === S.room.hole) { S.flyFF = S.flyFF && S.flyFF.hole === m.hole ? S.flyFF : { hole: m.hole, by: {} }; S.flyFF.by[m.from] = !!m.on; } break; 
      case 'flyskip': if (MP_FLY_SKIP_ALL && S.room && m.hole === S.room.hole) S.flySkip = m.hole; break; 
      case 'go': if (MP_EARLY_NEXT) { S.goSeen = m.n; if (S.resN === m.n && !$('#result').hidden) S.resHold = Math.min(S.resHold || 0, S.resAt + K.CARD_HOLD); } break; 
      case 'chat': if (!CHAT.echo('m', m.from, m.text)) { CHAT.msg(m.from, m.text); CHAT.log(m.from, m.text); } break; 
      case 'typing': CHAT.typing(m.from, m.on); break;
      case 'camff': if (MP_TAP_FF && G.view === 'swing' && G.aimGoal === 0) camFF(); break; 
        case 'ff': if (MP_FF_SHARE) S.ffR = { n: m.n, from: m.from, on: !!m.on }; break; 
      case 'react': if (MP_REACT_BATCH) { if (m.from !== S.you) { const k = m.from + m.e, t = performance.now(), B = S.rin || (S.rin = {}), o = B[k], n = m.n > 1 ? Math.min(m.n, 99) : 1, tot = o && t - o.at < K.REACT_WIN * 2.5 ? o.tot + n : n; B[k] = { tot, at: t }; CHAT.react(m.from, m.e, n, tot); } break; }  if (!CHAT.echo('r', m.from, m.e)) CHAT.react(m.from, m.e); break;
      case 'err': log('err', m.code, m.msg); if (MP_QUIET_REJOIN && S.rejoin && /^(taken|full|code|gone)$/.test(m.code)) { const q = S.rejoin, code = S.code; S.rejoin = null; if (m.code === 'gone' && q.you && !q.again) { joinDone(); S.want = false; const ws = S.ws; S.ws = null; S.welcomed = false; try { ws && ws.close(); } catch (e) {} S.code = ''; S.status = 'idle'; setTimeout(() => { if (!S.code && !S.room) { S.again = true; join(code, true); } }, 3000); break; } quietOut(); break; } 
        if (S.joining && /^(taken|full|code)$/.test(m.code)) joinDone(); 
        if (S.switchTo && /^(taken|full|code|rate)$/.test(m.code)) { S.switchTo = null; tiles(); const x = el('mpCodeMsg'); x.classList.add('stk'); x.innerHTML = '<b></b><small></small>'; 
          x.firstChild.textContent = m.code === 'taken' ? `${CHARS[m.who] ? CHARS[m.who].name : 'That golfer'} is already in that room` : m.msg; x.lastChild.textContent = `You're still in ${S.code}.`; break; }
        if (m.code === 'taken') { S.want = false; const ws = S.ws; S.ws = null; try { ws && ws.close(); } catch (e) {} remember(false); S.code = ''; LOBBY.hide(); openCode(`${CHARS[m.who] ? CHARS[m.who].name : 'That golfer'} is already in that room`, 'Pick another golfer and try again.'); break; }  if (m.code === 'full') { S.want = false; try { S.ws && S.ws.close(); } catch (e) {} S.ws = null; remember(false); S.code = ''; LOBBY.hide(); openCode('That room is full (4 players)', 'Try another room code.'); break; }
        if (m.code === 'code') { S.want = false; try { S.ws && S.ws.close(); } catch (e) {} S.ws = null; remember(false); S.code = ''; LOBBY.hide(); openCode(m.msg); } else if (m.code === 'moved') { S.want = false; toast('Opened on another screen'); } else if (m.msg) toast(m.msg); break;
      case 'left': break;
      case 'removed': removed(); break; 
      case 'ended': if (MP_EMPTY_END) removed('This round ended'); break; 
    }
  }

  
  function room(R, fresh) {
    const was = S.room; S.room = R; if (NINES_PICK) NINE.mp = R.nine || '18';  { const m = R.players.find(p => p.id === S.you); if (m && m.who !== S.myWho) { S.myWho = m.who; S.myLefty = m.who === S.homeWho ? S.homeLefty : handFor(m.who); const f = el('mpMe'); if (f && S.inRound) f.innerHTML = face(m.who, '', true); } } 
    if (R.phase === 'lobby') { S.lobHold = false; el('mpLobby').classList.remove('ld'); if (S.inRound) endRound(); LOBBY.show(); LOBBY.draw(); CARD.hide(); return; }
    if (MP_LOAD_CARD && !S.inRound && !el('mpLobby').hidden && R.phase === 'play') { S.lobHold = true; el('mpLobby').classList.add('ld'); } 
    if (!S.lobHold) LOBBY.hide();
    if (R.phase === 'play' || R.phase === 'hole' || R.phase === 'done') {
      if (!S.inRound) startRound(R);
      if (R.hole !== S.hole) { S.Q.push({ k: 'hole', n: R.hole, course: R.course }); S.hole = R.hole; S.logs = {}; S.flySkip = 0; S.flyFF = null; }
      if (R.phase === 'play' && R.turn && R.shotN !== S.turnN) { S.Q.push({ k: 'turn', n: R.shotN, R }); S.turnN = R.shotN;
        if (MP_READY_ACT && R.turn === S.you && R.tstate === 'aim' && S.waitHold !== R.shotN && (!S.loaded || FLY.on || HOLESYS.busy || S.Q.some(e => e.k === 'hole'))) { S.waitHold = R.shotN; S.waitAt = performance.now(); send({ t: 'act', hold: true }); } } 
      if (R.phase !== 'play' && (!was || was.phase !== R.phase || fresh)) S.Q.push({ k: 'card', R });
    }
    STRIP.draw(); pump(); hudPar(); if (MP_KICK) { KICK.tick(performance.now()); const A = R.auto; if (A && A.by !== A.pid && R.away === A.pid) { const k = A.pid + ':' + A.by + ':' + R.shotN; if (k !== S.autoKey) { S.autoKey = k; if (A.by !== S.you) toast(`${nm(pl(A.by))} auto-hit for ${A.pid === S.you ? 'you' : nm(pl(A.pid))}`, 2600); } } }
  }
  function startRound(R) { window.__mpIn = true; try { tpa('mp_round_start', { players: (R.players || []).length, course: R.course }); } catch (e) {} 
    S.inRound = true; S.loaded = false; S.hole = 0; S.turnN = -1; S.strN = null;  S.flySkip = 0; S.Q.length = 0; if (MP_SHOT_CATCH) S.shotSeen = null; S.myWho = S.myWho || G.who; S.myLefty = G.lefty;
    clearInterval(S.iv); S.iv = setInterval(() => { if (S.inRound && MENU.on) { drain(); if (S.Q.length) pump(); } }, 250); 
    app.classList.add('mp'); CHAT.mount(); el('mpMe').innerHTML = face(S.myWho, '', true); }
  function endRound() {  if (MP_TURN_SMOOTH) { clearTimeout(S.holdTO); G.camHold = false; S.keepPred = null; } if (window.__mpIn) tpa('mp_round_end', { hole: S.hole || null }); window.__mpIn = false; 
    clearInterval(S.iv); S.inRound = false; S.loaded = false; S.Q.length = 0; S.turn = null; S.mine = false; S.shootAs = null; S.pend = null; S.hole = 0; S.turnN = -1;
    app.classList.remove('mp', 'mpWatch', 'mpMine', 'mpComp'); WIND.rng(null); unpin(); CHAT.unmount(); CARD.hide(); if (MP_KICK) KICK.hide(); timer({ ms: null });
    homePick(); applyModeTempo(); hudPar();
    if (!MENU.on) { try { QUIT.home(); } catch (e) { console.error(e); } } }
  function loadHole(n, course) { 
    S.loaded = false; const seedH = (S.room.seed ^ Math.imul(n, 0x9E3779B1)) >>> 0, cid = course || S.room.course;
    let fresh = false; if (MP_PIN_SEED && (cid === 'hunt' || pinRot(cid)) && typeof PINS === 'object') { const ps = pinSeed(); S.pinSeeded = true; if (PINS.seed(undefined, cid) !== ps) { PINS.seed(ps); fresh = true; log('pins seed', ps); } }  
    const go = () => { setTimeout(mpHoldDone, 0); if (MP_TURN_SMOOTH) { clearTimeout(S.holdTO); G.camHold = false; S.keepPred = null; } WIND.rng(rng(seedH), S.room.seed); if (n === 1) FLY.reset(); BOOT.on = false; if (MENU.on) setHome(false); playHole(); const bt = $('#boot'); if (bt && !bt.hidden) { bt.classList.add('done'); setTimeout(() => { if (!BOOT.on) bt.hidden = true; }, 600); } S.loaded = true; log('hole', n, 'ready'); pump(); };
    const card = !!(MP_LOAD_CARD && MENU.on); 
    const goC = () => { if (S.lobHold) { S.lobHold = false; LOBBY.hide(); el('mpLobby').classList.remove('ld'); } go(); };
    if (MENU.on) { MENU.course = cid; } const hold = MP_REFRESH_COVER && !!window.__mpHoldDone; HOLESYS.go(cid, NINE.first(cid) + n - 1, [], goC, { pill: !hold && (!MENU.on || card), fresh, card: card && !hold });  
  }
  const pinSeed = () => (S.room.seed ^ 0x2C1B3C6D) | 0; 
  function unpin() { if (!S.pinSeeded) return; S.pinSeeded = false; try { PINS.seed(null); } catch (e) {} } 

  
  function busy(hold) { if (G.view === 'flight' || FLY.on && hold === 'fly') return true; const r = $('#result'); if (!r.hidden && performance.now() - S.resAt < hold) return true; return !!G.drop && S.mine; }
  function catchUp() { 
    const Q = S.Q; let lt = -1, lh = -1; Q.forEach((e, i) => { if (e.k === 'turn') lt = i; else if (e.k === 'hole') lh = i; });
    const keep = Q.filter((e, i) => e.k === 'auto' || (e.k === 'hole' ? i === lh : e.k === 'turn' ? i === lt && i > lh : e.k === 'shot' ? i > lt && i > lh : e.k === 'card' ? i > lh : true)); log('catch-up', Q.length, '->', keep.length); Q.length = 0; Q.push(...keep);
    const R = S.room; if (R && R.phase === 'play' && R.turn === S.you && R.tstate === 'aim') send({ t: 'act' }); } 
  function pump() {
    if (MP_CATCHUP && S.catchT) { if (performance.now() < S.catchT) return; S.catchT = 0; catchUp(); }
    while (S.Q.length) { const e = S.Q[0];
      if (e.k === 'hole') { if (G.view === 'flight' || HOLESYS.busy || !CARD.done()) return; S.Q.shift(); CARD.hide(); loadHole(e.n, e.course); return; }
      if (!S.loaded) return;
      if (e.k === 'turn') { if (busy(K.CARD_HOLD) || S.pend || (MP_EARLY_NEXT && !$('#result').hidden && performance.now() < (S.resHold || 0)) || performance.now() < (S.qHold || 0)) return;  S.Q.shift(); turn(e.R); continue; } 
      if ((e.k === 'shot' || e.k === 'auto') && MP_FLY_SHOT_GLIDE && FLY.on) { FLY.end(true); return; } 
      if (e.k === 'shot') { if (G.view === 'flight') return; S.Q.shift(); replay(e.m); continue; }
      if (e.k === 'auto') { if (G.view === 'flight') return; S.Q.shift(); autoHit(e.pid); continue; }
      if (e.k === 'card') { if (busy(K.HOLE_CARD_HOLD) || S.pend || performance.now() < (S.qHold || 0)) return; S.Q.shift(); CARD.show(e.R); continue; }
      S.Q.shift(); }
  }
  function turn(R) {
    const p = R.players.find(x => x.id === R.turn); if (!p || !p.ball) return; const same = MP_TURN_SMOOTH && S.keepPred === true && S.turn === p.id && !G.drop && Math.hypot(G.ball.u - p.ball.u, G.ball.v - p.ball.v) < .05; if (MP_TURN_SMOOTH) { S.keepPred = null; clearTimeout(S.holdTO); G.camHold = false; }  S.turn = p.id; S.curN = R.shotN; S.mine = p.id === S.you; S.shootAs = null; S.aim = S.aimBuf && S.aimBuf.n === S.curN && !S.mine ? S.aimBuf.d : null; S.turnAt = performance.now();
    clearTimeout(G.resTO); $('#result').hidden = true; app.classList.remove('resulting', 'flying', 'previewing', 'swinging'); if (G.drop) DROP.close();
    if (G.who !== p.who) { G.who = AV.has(p.who) ? p.who : 'neil'; AV.setChar(G.who); } { const lf = S.mine ? S.myLefty : !!p.lefty; if (!same || G.lefty !== lf) { G.lefty = lf; setHand(false); } }
    G.stroke = p.ball.stroke; G.log = S.logs[p.id] || (S.logs[p.id] = []); G.gimmeAdd = 0;
    if (MP_BALL_CHECK && S.mine) try { const e = [...S.ends].reverse().find(x => x.by === 'me'), d = e && !e.holed && e.lie === 'green' && p.ball.lie === 'green' && p.ball.stroke > 1 ? Math.hypot(p.ball.u - e.u, p.ball.v - e.v) : 0; if (d > .33) { log('ball-check', 'moved', (d * 3).toFixed(1), 'ft', JSON.stringify({ end: [e.u, e.v], now: [p.ball.u, p.ball.v] })); } } catch (er) {} 
    if (same) {}  else if (MP_TURN_SLICE) { setupShotSliced(p.ball.u, p.ball.v, p.ball.lie === 'tee' && p.ball.stroke === 1 ? 'tee' : p.ball.lie); S.preAfter = !!(PRE_LINE_LIVE && PRE_HUSHED && S.mine); if (S.preAfter && !CJ.g) { S.preAfter = false; AV.say(preShotLine(), { pre: true }); } } 
    else { setupShot(p.ball.u, p.ball.v, p.ball.lie === 'tee' && p.ball.stroke === 1 ? 'tee' : p.ball.lie); if (PRE_LINE_LIVE && PRE_HUSHED && S.mine) AV.say(preShotLine(), { pre: true }); } 
    G.view = 'swing'; G.aimGoal = 0; aimFrame = null; if (!same) G.preview = null;  if (!(MP_TURN_SLICE && CJ.g)) rings.visible = tracer.visible = tracerInk.visible = true; tracerDirty = true; 
    if (!FLY.on && !same) startCamTween(1.2); puttView(); updateHUD();
    if (app.classList.contains('mpWatch') !== !S.mine) app.classList.remove('kbWas');  app.classList.toggle('mpWatch', !S.mine); app.classList.toggle('mpMine', S.mine);
    if (S.mine) { S.aimLast = ''; if (S.compOpen || CHAT.focused()) CHAT.yourTurn(); else CHAT.close(); }
    else CHAT.watchMode();
    if (MP_BUB_FOLLOW) { requestAnimationFrame(() => CHAT.follow()); setTimeout(() => CHAT.follow(), 450); } 
    if (S.mine && !S.shootAs) NUDGE.arm(same); else NUDGE.stop(); 
    if (MP_SIDE_UP && S.mine) sideTop();
    BANNER.set(); STRIP.draw(); RING.set(); log('turn', S.turnN, nm(p), S.mine ? '(me)' : '');
  }

  
  const r4 = x => Math.round(x * 1e4) / 1e4;
  function aimOut(now) { if (now - S.aimT < (MP_AIM_EDGE ? K.AIM_MIN : K.AIM_MS)) return; if (!MP_AIM_EDGE) S.aimT = now; if (G.view !== 'swing' && G.view !== 'aim') return; if (MP_TURN_SLICE && CJ.g) return;  
    const d = { u: r4(G.dir.u), v: r4(G.dir.v), D: r4(G.D), c: r4(G.curve || 0), h: r4(G.height || 0), s: r4(G.spinX || 0), k: G.club, m: G.mode, g: G.aimGoal ? 1 : 0, w: [Math.round(G.wind.mph * 10) / 10, Math.round(G.wind.ang * 100) / 100], l: G.lefty ? 1 : 0 }, j = JSON.stringify(d);
    if (j !== S.aimLast) { let own = 0; if (MP_KICK || MP_AIM_EDGE) { const k = j.replace(/"w":\[[^\]]*\],?/, ''); own = k !== S.aimOwn ? 1 : 0; if (MP_AIM_EDGE && !own && now - S.aimT < K.AIM_MS) return; S.aimOwn = k; } S.aimLast = j; if (MP_AIM_EDGE) S.aimT = now; if (send(own && MP_KICK ? { t: 'aim', d, in: 1 } : { t: 'aim', d })) S.stats.aimOut++; } }  
  function aimIn(dt) { const A = S.aim; if (!A || (G.view !== 'swing' && G.view !== 'aim') || FLY.on) return; if (MP_TURN_SLICE && CJ.g) return; 
    if (A.m !== G.mode) setMode(A.m, true); if (A.k !== G.club) setClub(A.k, false);
    if (!!A.l !== !!G.lefty) { G.lefty = !!A.l; setHand(false); }
    if ((A.g ? 1 : 0) !== (G.aimGoal ? 1 : 0)) { G.aimGoal = A.g ? 1 : 0; G.view = A.g ? 'aim' : 'swing'; aimFrame = null; measure(); }
    let Au = A.u, Av = A.v, AD = A.D, Ac = A.c; if (MP_AIM_LEAD === 2 && S.aimP && S.aimN === S.curN) { const P0 = S.aimP.d, gap = S.aimAt - S.aimP.at, age = performance.now() - S.aimAt; 
      if (gap < K.AIM_MS * 2.2 && age < K.AIM_MS * 1.5 && P0.k === A.k && P0.m === A.m) { const f = Math.min(age, 60) / Math.max(K.AIM_MS * .8, gap); Au += (A.u - P0.u) * f; Av += (A.v - P0.v) * f; AD += (A.D - P0.D) * f; Ac += ((A.c || 0) - (P0.c || 0)) * f; } }
    const k = 1 - Math.exp(-dt * (MP_AIM_LEAD ? 16 : 12)), du = Au - G.dir.u, dv = Av - G.dir.v, dD = AD - G.D, dc = Ac - (G.curve || 0); 
    if (Math.abs(du) + Math.abs(dv) > 1e-5 || Math.abs(dD) > 1e-3 || Math.abs(dc) > 1e-4 || G.height !== A.h || G.spinX !== A.s) {
      const u = G.dir.u + du * k, v = G.dir.v + dv * k, L = Math.hypot(u, v) || 1; G.dir = { u: u / L, v: v / L }; G.D += dD * k; G.curve = (G.curve || 0) + dc * k; G.height = A.h; G.spinX = A.s; tracerDirty = true;
      if (performance.now() - (S.hudT || 0) > 120) { S.hudT = performance.now(); updateHUD(); } }
    if (A.w) { G.wind = { mph: Math.max(WIND_MIN, A.w[0]), ang: A.w[1] }; const n = Math.round(A.w[0]); if (n !== S.windShown) { S.windShown = n; const w = el('windNum'); if (w) w.innerHTML = `${n}<small>mph</small>`; } updateWindArrow(); } }

  
  const _launch = launch, _finish = finishShot;
  function seeded(seed, fn) { const R0 = Math.random; Math.random = rng(seed); try { return fn(); } finally { Math.random = R0; } }
  const packPts = P => { const n = P.length, st = Math.max(1, Math.ceil(n / 48)), o = []; for (let i = 0; i < n; i += st) { const q = P[i]; o.push([Math.round(q.x), Math.round(q.y), q.ph === 'down' ? 1 : 0, +(q.w || 0).toFixed(2), Math.round(q.t)]); } if (n && (n - 1) % st) { const q = P[n - 1]; o.push([Math.round(q.x), Math.round(q.y), q.ph === 'down' ? 1 : 0, +(q.w || 0).toFixed(2), Math.round(q.t)]); } return o; };
  const kfKeep = (P, tol, keepT) => { const n = P.length, mk = new Uint8Array(n); mk[0] = mk[n - 1] = 1; if (keepT != null) for (let i = 0; i < n; i++) if (P[i].t >= keepT) mk[i] = 1; 
    const st = []; for (let a = 0, i = 1; i < n; i++) if (mk[i]) { st.push(a, i); a = i; }
    while (st.length) { const b = st.pop(), a = st.pop(); if (b - a < 2) continue; const A = P[a], B = P[b], dt = B.t - A.t; let w = -1, wd = tol; for (let i = a + 1; i < b; i++) { const p = P[i], k = dt > 1e-9 ? (p.t - A.t) / dt : (i - a) / (b - a), d = Math.hypot(p.x - A.x - (B.x - A.x) * k, p.y - A.y - (B.y - A.y) * k, p.z - A.z - (B.z - A.z) * k); if (d > wd) { wd = d; w = i; } } if (w >= 0) { mk[w] = 1; st.push(a, w, w, b); } }
    const o = []; for (let i = 0; i < n; i++) if (mk[i]) o.push(i); return o; };
  const kfPack = (P, tol, keepT) => { const n = P ? P.length : 0; if (!n) return null; let K = null; for (let k = 0; k < 8; k++) { K = kfKeep(P, tol, keepT); if (K.length <= MP_AUTH.max) break; tol *= 2; } 
    const q = []; let pt = 0, px = 0, py = 0, pz = 0; for (let j = 0; j < K.length - 1; j++) { const p = P[K[j]], t = Math.round(p.t * 1000), x = Math.round(p.x * 1000), y = Math.round(p.y * 1000), z = Math.round(p.z * 1000); q.push(t - pt, x - px, y - py, z - pz); pt = t; px = x; py = y; pz = z; }
    const L = P[n - 1]; return { q, z: [L.t, L.x, L.y, L.z] }; };
  const kfUnpack = o => { const P = [], q = o.q || []; let t = 0, x = 0, y = 0, z = 0; for (let i = 0; i + 3 < q.length; i += 4) { t += q[i]; x += q[i + 1]; y += q[i + 2]; z += q[i + 3]; P.push({ t: t / 1000, x: x / 1000, y: y / 1000, z: z / 1000 }); } const L = o.z; if (P.length && P[P.length - 1].t > L[0]) P[P.length - 1].t = L[0]; P.push({ t: L[0], x: L[1], y: L[2], z: L[3] }); return P; };
  const pathPack = R => { const g = R.gnd, ev = g.events || [], hT = (ev.find(e => e.type === 'holed') || {}).t; 
    const o = { e: [R.end.u, R.end.v], el: R.endLie, h: R.holed ? 1 : 0, ll: R.lieLand, r: R.roll, g: kfPack(g.pts, MP_AUTH.gTol, hT), gl: g.lie, gh: g.holed ? 1 : 0, ev: ev.map(e => e.lie ? [+e.t.toFixed(5), e.type, e.lie] : [+e.t.toFixed(5), e.type]) };
    if (!R.putt && R.air) { const ti = PLAN_TREE ? TREES.indexOf(PLAN_TREE) : -1; Object.assign(o, { a: kfPack(R.air, MP_AUTH.aTol), la: [R.land.u, R.land.v], c: R.carry, ap: R.apex, ht: R.hitT, st: R.sinkT, rd: R.rd ? [R.rd.u, R.rd.v] : null, ...(ti >= 0 ? { ti } : {}) }); }
    return o; };
  const pathUse = (R, o) => { if (!o || !o.g || !o.e) return; const gp = kfUnpack(o.g); 
    R.gnd = { pts: gp, events: (o.ev || []).map(e => e[2] ? { t: e[0], type: e[1], lie: e[2] } : { t: e[0], type: e[1] }), lie: o.gl, holed: !!o.gh }; R.end = { u: o.e[0], v: o.e[1] }; R.endLie = o.el; R.holed = !!o.h; R.lieLand = o.ll; if (Number.isFinite(o.r)) R.roll = o.r;
    if (!R.putt && o.a) { const air = kfUnpack(o.a), Ta = air[air.length - 1].t; R.air = air; R.P = t => { const a = sampleAt(air, t * Ta); return { u: a.x, v: -a.z, y: a.y + BALL_R }; }; R.dur = Ta / 1.6 + .1; R.land = { u: o.la[0], v: o.la[1] }; R.carry = o.c; R.apex = o.ap; R.hitT = o.ht; R.sinkT = o.st; if (o.rd) R.rd = { u: o.rd[0], v: o.rd[1] }; PLAN_TREE = o.ti != null ? TREES[o.ti] || null : R.lieLand === 'trees' ? PLAN_TREE : null; R.landSide = undefined; R.nearGreen = undefined; R.lcam = undefined;
      if (PIN_CAM) PC.arm(R, G.mode === 'full' || G.mode === 'power' || G.mode === 'punch'); } };
  const unpackPts = A => (A || []).map(([x, y, d, w, t]) => ({ x, y, ph: d ? 'down' : 'back', w, t }));
  launch = function (sw) {
    if (!S.inRound) return _launch(sw);
    const as = S.shootAs || (S.mine ? S.you : null); if (!as) return; if (MP_AUTH && S.strN != null && S.strN === S.curN && performance.now() - S.launchAt < 20000) { log('second strike on turn', S.curN, 'dropped'); return; }  
    if (MP_TURN_SLICE && CJ.g) caddieSync(); 
    const seed = (Math.random() * 4294967296) >>> 0, ls = G.lastSwing || { pts: [], curveDeg: sw.curveDeg, q: 1, wob: { rms: 0, word: 'smooth' } };
    const d = { sw: { p: sw.p, ratio: sw.ratio, curveDeg: sw.curveDeg }, seed, ball: { ...G.ball }, lie: G.lie, club: G.club, mode: G.mode, dir: { ...G.dir }, D: G.D, Feff: G.Feff, curve: G.curve, spinX: G.spinX, height: G.height, wind: { ...G.wind }, lefty: !!G.lefty, who: G.who, puttMax: G.puttMax, aimT: G.aimT,
      lsw: { curveDeg: ls.curveDeg, q: ls.q, wob: ls.wob, pts: packPts(ls.pts || []) }, tb: tableCache && tableCache.mp ? tableCache.mp : null, stroke: G.stroke };
    seeded(seed, () => _launch(sw));
    const R = G.shot; if (!R) return; const ob = R.endLie === 'ob' && R.lieLand !== 'water', water = R.endLie === 'water' || R.lieLand === 'water' || ob;
    d.chk = { u: R.end.u, v: R.end.v, lu: R.land.u, lv: R.land.v }; if (R.fl) d.fl = R.fl; if (MP_AUTH) try { d.path = pathPack(R); } catch (e) { console.error(e); } 
    if (MP_SHOT_CATCH) S.shotSeen = Math.max(S.shotSeen || 0, S.curN); S.strN = S.curN; 
    sendR({ t: 'shot', as: as !== S.you ? as : undefined, auto: !!S.autoNow, d, ...(MP_GONE_NEXT ? { dur: flightMs(R) } : {}), res: { u: R.end.u, v: R.end.v, lie: R.endLie, holed: !!R.holed, water, toPin: Math.hypot(PIN.u - R.end.u, PIN.v - R.end.v) } });
    S.ends.push({ n: S.curN, u: R.end.u, v: R.end.v, lie: R.endLie, holed: !!R.holed, by: 'me' }); if (S.ends.length > 200) S.ends.shift();
    if (MP_AIM_TAG_LIVE) S.hitN = S.curN;  S.lastBy = S.you; 
    S.pend = { as, auto: !!S.autoNow, n: S.curN, sentNext: false }; S.autoNow = false; S.stats.shots++; S.launchAt = performance.now(); if (MP_FEEL) setTimeout(() => { BANNER.set(); STRIP.draw(); }, 0); else { BANNER.set(); STRIP.draw(); CHAT.flushHeld(); }  log('shot', S.curN, 'end', R.end.u.toFixed(3), R.end.v.toFixed(3), R.endLie);
  };
  function flightMs(R) { try { const gp = R.gnd && R.gnd.pts, T = gp && gp.length ? gp[gp.length - 1].t : 0; return Math.min(60000, Math.round(((R.dur || 0) + T / (R.putt ? 2.7 : 1.25)) * 1000)); } catch (e) { return 0; } } 
  function tbHeld(tb) { 
    const T = tableCache, m = T && T.mp, a = T && T.at; if (!T || !T.key || !T.tbl || !m || !a || !tb || !tb.dir) return false;
    if (a[0] !== HOLE || a[1] !== G.ball.u || a[2] !== G.ball.v || a[3] !== G.lie || a[4] !== G.who || a[5] !== G.lefty) return false;
    if (m.dir.u !== tb.dir.u || m.dir.v !== tb.dir.v || m.D !== tb.D || m.Feff !== tb.Feff || m.h !== tb.h) return false;
    const h0 = G.height; G.height = tb.h; try { const tilt = totalCurve() * TILT_PER_CURVE; return T.key === [G.mode, G.club, G.lie, tb.h.toFixed(2), Math.round(tilt / 5), Math.round(G.ball.u / 15), Math.round(G.ball.v / 15)].join('|'); } finally { G.height = h0; } } 
  function replay(m) { 
    const d = m.d; if (!d) return; 
    if (MP_TURN_SLICE && CJ.g) caddieSync(); 
    if (MP_KICK && m.from === S.you) NUDGE.stop(); 
    if (FLY.on) FLY.stop(); clearTimeout(G.resTO); $('#result').hidden = true; app.classList.remove('resulting');
    if (G.who !== d.who) { G.who = AV.has(d.who) ? d.who : 'neil'; AV.setChar(G.who); } G.lefty = d.lefty; setHand(false);
    G.ball = { ...d.ball }; G.lie = d.lie; G.club = d.club; G.mode = d.mode; applyModeTempo(); G.Feff = d.Feff; G.puttMax = d.puttMax;
    G.dir = { ...d.dir }; G.D = d.D; G.curve = d.curve; G.spinX = d.spinX; G.height = d.height; G.wind = { ...d.wind }; G.stroke = d.stroke || G.stroke;
    placeBall(); G.lastSwing = { pts: unpackPts(d.lsw && d.lsw.pts), curveDeg: d.lsw ? d.lsw.curveDeg : d.sw.curveDeg, q: d.lsw ? d.lsw.q : 1, wob: d.lsw && d.lsw.wob || { rms: 0, word: 'smooth' } };
    if (d.tb && d.mode !== 'putt' && !(MP_REPLAY_FAST && tbHeld(d.tb))) { const k = { dir: G.dir, D: G.D, Feff: G.Feff, h: G.height, c: G.curve, s: G.spinX }; G.dir = { ...d.tb.dir }; G.D = d.tb.D; G.Feff = d.tb.Feff; G.height = d.tb.h; if (d.tb.c != null) { G.curve = d.tb.c; G.spinX = d.tb.s; } planCache = { key: '' }; tableCache = { key: '' }; planShot(); G.dir = k.dir; G.D = k.D; G.Feff = k.Feff; G.height = k.h; G.curve = k.c; G.spinX = k.s; }  
    planCache = { key: '' }; G.aimT = d.aimT || 0; G.aimGoal = 0; G.view = 'swing';
    S.replaying = { n: m.n, auto: !!m.auto, from: m.from }; S.lastBy = m.by || m.from;  if (MP_AIM_TAG_LIVE) S.hitN = S.curN; 
    REPLAY_FL = d.fl && Number.isFinite(d.fl.sp) ? d.fl : null; try { seeded(d.seed, () => _launch(d.sw)); } finally { REPLAY_FL = null; }  S.stats.replays++; if (MP_AUTH && d.path && G.shot) { const R = G.shot, e = Math.hypot(R.end.u - d.path.e[0], R.end.v - d.path.e[1]), hm = !!R.holed !== !!d.path.h; if (e > 1e-6 || hm) { S.stats.simOff = (S.stats.simOff || 0) + 1; if (hm) S.stats.simHoled = (S.stats.simHoled || 0) + 1; log('replay sim off', e.toFixed(4), hm ? 'holed ' + !!R.holed + ' vs ' + !!d.path.h : ''); } try { seeded((d.seed + 1) >>> 0, () => pathUse(R, d.path)); } catch (er) { console.error(er); } } 
    const R = G.shot, c = d.chk; if (R) { S.ends.push({ n: m.n, u: R.end.u, v: R.end.v, lie: R.endLie, holed: !!R.holed, by: 'replay' }); if (S.ends.length > 200) S.ends.shift(); }
    if (R && c) { const e = Math.hypot(R.end.u - c.u, R.end.v - c.v); S.lastMiss = e; if (e > 1e-6) { S.stats.mismatch++; log('replay mismatch', e); } else log('replay ok', m.n, R.end.u.toFixed(3), R.end.v.toFixed(3)); }
    BANNER.set(); STRIP.draw();
  }
  finishShot = function () {
    if (!S.inRound) return _finish();
    const P = S.pend, mine = !!P && !P.sentNext, auto = mine ? P.auto : !!(S.replaying && S.replaying.auto), rn = mine ? P.n : S.replaying ? S.replaying.n : null, byP = mine ? P.as : S.replaying ? S.replaying.from : null; 
    if (MP_TRACER_NEXT) { const by = mine ? P.as : S.replaying ? S.replaying.from : null; S.trWait = by && rn != null ? { n: rn, pid: by } : null; } 
    const Sh = G.shot, quiet = !!MP_CARD_SELF && !!Sh && (!mine || (Sh.endLie !== 'water' && Sh.endLie !== 'ob' && Sh.lieLand !== 'water' && (!!Sh.putt || (['chip', 'pitch', 'flop', 'sand'].includes(G.prev && G.prev.mode) && (!!Sh.holed || Sh.endLie === 'green')))));  
    RES_QUIET = quiet; let held = false; try { _finish(); } finally { held = RES_QUIET === 2 && G.view === 'result'; RES_QUIET = false; } S.resAt = performance.now(); S.replaying = null; 
    const res = $('#result'), holed = res.classList.contains('final'), water = !!res.querySelector('[data-a="penalty"]');
    if (MP_ONE_HOLE_CARD && holed) { res.classList.remove('final'); const c = $('#resCard'); if (c) c.innerHTML = ''; } 
    res.querySelectorAll('.mpAuto').forEach(x => x.remove()); if (auto) { const t = document.createElement('span'); t.className = 'mpAuto'; t.textContent = 'AUTO'; $('#resWord').appendChild(t); }
    if (MP_TURN_SMOOTH) { S.keepPred = water ? null : predictKeep(byP, holed); if (S.keepPred === false && !G.drop) { G.camTween = null; G.camHold = true; clearTimeout(S.holdTO); S.holdTO = setTimeout(unhold, 9000); } } 
    const keep = a => { res.querySelectorAll('#resBtns .btn').forEach(b => { if (!a.includes(b.dataset.a)) b.remove(); }); };
    if (!mine) { keep([]); if (!holed) { clearTimeout(G.resTO); G.resTO = setTimeout(() => { if (!S.mine) { $('#result').hidden = true; app.classList.remove('resulting'); } }, 2750); } }
    else if (holed) { keep([]); clearTimeout(G.resTO); const hh = held ? MP_CARD_SELF.holed : K.HOLE_CARD_HOLD; if (held && MP_CARD_SELF.word) { const w = $('#resWord').textContent; if (w) showStamp(w, ''); } if (MP_EARLY_NEXT) nextOut(true, null, hh); else setTimeout(() => nextOut(true), hh); }  
    else if (water) { keep(['penalty', 'drop']); if (P.auto || P.as !== S.you) setTimeout(() => { const b = $('#resBtns [data-a="penalty"]'); if (b) b.click(); }, 1400); }
    else if (MP_EARLY_NEXT && !res.hidden && !G.drop) { nextOut(false, G.stroke + 1, K.RES_MS); S.goN = rn; } 
    if (MP_RES_UP && !mine && holed) { const pnl = el('mpPanel'); app.style.removeProperty('--mpFinTop'); if (pnl && pnl.offsetHeight) { const h = res.offsetHeight, room = pnl.offsetTop - 12; if (res.offsetTop + h > room) app.style.setProperty('--mpFinTop', Math.max(8, room - h) + 'px'); } } 
    S.qHold = held ? S.resAt + (holed ? MP_CARD_SELF.holed : MP_CARD_SELF.hold) : 0; 
    if (MP_EARLY_NEXT) { S.resN = rn; S.resHold = res.hidden ? 0 : S.resAt + (holed ? K.HOLE_CARD_HOLD : !mine && rn != null && S.goSeen === rn ? K.CARD_HOLD : 6000); } 
    BANNER.set(); setTimeout(pump, 50);
  };
  function predictKeep(by, holed) { 
    try { const R = S.room; if (!R || !by) return null; if (holed) return false; const me = R.players.find(p => p.id === by); if (!me) return null;
      const tp = Math.hypot(PIN.u - G.ball.u, PIN.v - G.ball.v), live = R.players.filter(p => p.id !== by && p.ball && !p.ball.done && !p.out);
      if (live.some(p => p.ball.stroke === 1 && p.ball.lie === 'tee' && !p.ball.left)) return false;
      for (const p of live) { const t = p.ball.toPin; if (typeof t !== 'number') return null; if (Math.abs(t - tp) < .02) return null; if (t > tp) return false; }
      return true; } catch (e) { return null; } }
  function unhold() { clearTimeout(S.holdTO); if (!G.camHold) return; G.camHold = false; if (S.inRound && !FLY.on) startCamTween(1.2); } 
  function nextOut(holed, stroke, hold) { const P = S.pend; if (!P || P.sentNext) return; P.sentNext = true; 
    const b = G.ball, toPin = Math.hypot(PIN.u - b.u, PIN.v - b.v), st = stroke == null ? G.stroke : stroke;
    if (!sendR({ t: 'next', as: P.as !== S.you ? P.as : undefined, stroke: st, strokes: st, ball: { u: b.u, v: b.v }, lie: G.lie, toPin, holed: !!holed, ...(MP_EARLY_NEXT && hold > 0 ? { hold: Math.round(hold) } : {}) })) { P.sentNext = false; if (holed) setTimeout(() => nextOut(true), 1000); return; } 
    log('next', S.curN, holed ? 'holed in ' + G.stroke : 'stroke ' + G.stroke + ' ' + G.lie + ' ' + toPin.toFixed(1)); S.pend = null; setTimeout(pump, 50); }
  function settle() { const P = S.pend; if (!P || P.sentNext) return; if (G.view === 'flight' || G.view === 'result' || !$('#result').hidden || G.drop) return; nextOut(false); } 
  function autoHit(pid) { 
    if (pid !== S.turn) return; if (pid !== S.you && S.mine) return; if (MP_KICK && S.room && (S.room.tstate !== 'aim' || S.room.turn !== pid)) return;  if (SW.phase !== 'idle') cancelSwing();
    CHAT.close(true); S.shootAs = pid; S.autoNow = true; S.aim = null; if (FLY.on) FLY.stop();
    setupShot(G.ball.u, G.ball.v, G.lie); G.view = 'swing'; G.aimGoal = 0; G.aimT = 0;
    const putt = G.mode === 'putt', ps = pStar(); G.lastSwing = { pts: [], curveDeg: K.AUTO_CURVE, q: 1 / K.AUTO_TEMPO, wob: { rms: 1.2, word: 'wobbly' } };
    log('auto', nm(pl(pid)));
    if (MP_AUTO_VARY) { const r = Math.random(), sg = Math.random() < .5 ? -1 : 1, terr = PERFECT * .4 + r * (PERFECT * .6 + .15), cv = (Math.random() * 2 - 1) * 4 * r, pw = putt ? .95 + Math.random() * .07 : 1 - r * .05 + (Math.random() - .5) * .02; 
      G.lastSwing.curveDeg = cv; G.lastSwing.q = 1 / Math.exp(terr); launch({ p: ps * pw, ratio: TEMPO * Math.exp(sg * terr), curveDeg: cv }); return; }
    launch({ p: ps * (putt ? K.AUTO_PUTT_P : K.AUTO_P), ratio: TEMPO * K.AUTO_TEMPO, curveDeg: K.AUTO_CURVE }); }

  
  function timer(m) { S.timer = MP_KICK && m.nudge ? { pid: m.pid, nudge: true, why: 'nudge' } : m.ms == null ? null : { pid: m.pid, end: performance.now() + m.ms, total: m.total || m.ms, why: m.why };  RING.set(); STRIP.draw(); }
  const RING = (() => { const r = document.createElement('div'); r.className = 'mpRing'; r.innerHTML = '<b></b>'; let on = false; 
    return { set() { const T = S.timer; on = !!T && S.inRound && T.pid === S.turn; r.hidden = !on; r.classList.toggle('nudge', on && !!T.nudge); if (on && T.nudge) { r.firstChild.textContent = ''; r._s = null; r.style.setProperty('--k', 1); } if (on) { const p = el('player'); if (r.parentNode !== p) p.appendChild(r); } if (HAS_CLASS) { const p = el('player'); if (p) p.classList.toggle('ringOn', !r.hidden && r.parentNode === p); }  },
      tick(now) { if (!on || S.timer.nudge) return; const T = S.timer, left = Math.max(0, T.end - now), k = Math.min(1, left / T.total); r.style.setProperty('--k', k.toFixed(3)); const s = Math.ceil(left / 1000); if (s !== r._s) { r._s = s; r.firstChild.textContent = s; } } }; })();

  
  const NUDGE = (() => { const NK = { REMIND: 20000, GAP: 8000, BUZZ: [60, 80, 60], BUZZ2: [90, 90, 90] }; 
    let armed = -1, n = -1, t0 = 0, rem = false, tag = null, still = false;
    const any = TURN_STAMP || TURN_GLOW || TURN_BUZZ || TURN_REMIND, first = () => String(nm(me())).trim().split(/\s+/)[0] || 'you';
    const ready = () => S.loaded && !FLY.on && !HOLESYS.busy && (G.view === 'swing' || G.view === 'aim') && $('#result').hidden && SW.phase === 'idle' && CARD.done();
    function stop() { armed = -1; n = -1; rem = false; app.classList.remove('turnGlow', 'turnGlow2'); if (tag) tag.hidden = true; }
    function arm(st) { stop(); still = !!st; if (any && S.mine && !S.shootAs) armed = S.curN; } 
    function go(now) { n = armed; armed = -1; t0 = now;
      if (TURN_STAMP) showStamp(`${face(S.myWho, 'turnFace', true)}${still ? 'STILL YOUR TURN!' : 'YOUR TURN!'}`, still ? `Go again, ${esc(first())}` : `You're up, ${esc(first())}`);
      if (TURN_GLOW) app.classList.add('turnGlow'); if (TURN_BUZZ) buzz(NK.BUZZ); log('nudge', n); }
    function remind() { rem = true; log('nudge: reminder', n);
      AV.say(`Still you, ${first()}!`, { mood: 'sad', force: true });
      if (!tag) { tag = document.createElement('div'); tag.id = 'turnTag'; tag.textContent = 'Still your turn'; } const w = el('dialWrap'); if (w && tag.parentNode !== w) w.appendChild(tag); tag.hidden = false;
      if (TURN_GLOW) app.classList.add('turnGlow', 'turnGlow2'); if (TURN_BUZZ) buzz(NK.BUZZ2); }
    function tick(now) {
      if (armed >= 0) { if (armed !== S.curN || !S.mine || S.shootAs) { armed = -1; return; } if (ready()) go(now); return; }
      if (n < 0) return; if (n !== S.curN || !S.mine || S.shootAs || S.pend) { stop(); return; }
      if (TURN_REMIND && !rem && !S.compOpen && now >= Math.max((MP_READY_ACT && S.readyN === S.curN && S.readyAt ? S.readyAt : S.turnAt) + NK.REMIND, t0 + NK.GAP) && ready()) remind(); }  
    return { arm, stop, tick, get on() { return armed >= 0 || n >= 0; } }; })();
  window.addEventListener('pointerdown', e => { if (!NUDGE.on || !S.inRound || !S.mine) return; const t = e.target; if (t && t.closest && t.closest(OK_ALWAYS)) return; NUDGE.stop(); }, { capture: true, passive: true }); 

  
  const BANNER = { set() { const b = el('mpBanner'); if (!b) return; const p = pl(S.turn), fl = G.view === 'flight' && G.shot;
    const struck = MP_AIM_TAG_LIVE && S.hitN === S.curN, show = S.inRound && p && !S.mine && !FLY.on && (fl || (!struck && (G.view === 'swing' || G.view === 'aim'))); 
    b.hidden = !show; if (!show) return; const n = nm(p).toUpperCase();
    b.textContent = fl ? `${n}'S ${G.shot.putt ? 'PUTT' : G.stroke === 1 && HOLE.par > 3 && G.club === 0 ? 'DRIVE' : 'SHOT'}` : `${n} IS AIMING`; if (MP_BANNER_LOW) BANNER.low(); },
    low() {  const b = el('mpBanner'), P = el('mpPanel'); if (!b || b.hidden || !P) return; const A = app.getBoundingClientRect(), r = P.getBoundingClientRect(), dock = r.height > 0 && r.bottom > A.bottom - 60 && r.width > A.width * .6;
      if (dock) { b.style.top = 'auto'; b.style.bottom = Math.round(A.bottom - r.top + 16) + 'px'; } else { b.style.top = ''; b.style.bottom = ''; } } };
  if (MP_BANNER_LOW) window.addEventListener('resize', () => BANNER.low());

  
  function sayReach() { const sy = el('say'); if (!sy) return 0; const A = app.getBoundingClientRect(); 
    const c = sy.cloneNode(false); c.hidden = false; c.classList.remove('short'); c.style.visibility = 'hidden'; c.style.animation = 'none'; c.removeAttribute('aria-live'); c.style.width = c.style.fontSize = ''; c.classList.remove('bwide');  c.innerHTML = 'Ag<br>Ag'; sy.parentNode.insertBefore(c, sy.nextSibling); const r = c.getBoundingClientRect(); c.remove(); 
    return r.height ? Math.round(r.bottom - A.top) : 0; }
  function sideTop() { const t = el('tr'); if (!t) return; const v = MP_SIDE_LEFT ? Math.max(Math.round(el('player').getBoundingClientRect().bottom - app.getBoundingClientRect().top + 14), sayReach() + 14) : Math.round(t.getBoundingClientRect().bottom - app.getBoundingClientRect().top + 14); if (v > 0 && v !== S.sideTop) { S.sideTop = v; app.style.setProperty('--mpSideTop', v + 'px'); } }
  if (MP_SIDE_UP) window.addEventListener('resize', () => { if (S.inRound && S.mine) sideTop(); });
  
  const STRIP = (() => { let key = '';
    function tag(p) { const T = S.timer; if (!p.conn) return 'RECONNECTING\u2026';
      if (MP_AIM_TAG_LIVE && S.hitN === S.curN) { const R = S.room; if (p.id === S.turn && G.view === 'flight') return 'SWINGING'; if (R && R.phase === 'play' && R.turn === p.id && R.shotN !== S.curN) return 'UP NEXT'; if (p.id === S.turn) return ''; }  if (p.id === S.turn) return G.view === 'flight' ? 'SWINGING' : T && T.pid === p.id ? 'HURRY UP' : 'AIMING'; if (p.wait) return 'NEXT HOLE'; if (p.ball && p.ball.holed) return 'IN!'; if (p.pu || (p.ball && p.ball.done)) return 'PICKED UP'; return ''; } 
    function draw() { const R = S.room; if (!R || !S.inRound) return; const others = R.players.filter(p => p.id !== S.you && !p.out), k = others.map(p => p.id + p.who).join() + '|' + others.length;
      const strip = el('mpStrip'), side = el('mpSide');
      if (MP_SIDE_LEFT) { const mf = el('mpMe'), m0 = me(); if (mf && m0) { let ms = mf.querySelector('.mpWs'); if (!ms) { ms = document.createElement('em'); ms.className = 'mpWs'; mf.appendChild(ms); } const t = toPar(m0); if (ms.textContent !== t) ms.textContent = t; } } 
      if (MP_STRIP_3) app.classList.toggle('mp2p', R.players.filter(p => !p.out).length === 2); 
      if (k !== key) { key = k; strip.style.setProperty('--n', Math.max(1, others.length));
        strip.innerHTML = others.map(p => `<div class="mpT" data-id="${p.id}">${faceP(p)}<b>${esc(p.name)}</b><small></small><i></i></div>`).join('') || '<div class="mpT none">Waiting for friends\u2026</div>';
        side.innerHTML = others.length ? `<span class="lbl">Watching</span>` + others.map(p => `<div class="mpW" data-id="${p.id}">${faceP(p)}<i></i>${MP_SIDE_LEFT ? '<em class="mpWs"></em>' : ''}</div>`).join('') : ''; } 
      for (const p of others) { const t = strip.querySelector(`.mpT[data-id="${p.id}"]`), w = side.querySelector(`.mpW[data-id="${p.id}"]`), tg = tag(p), act = p.id === S.turn;
        if (t && MP_STRIP_DIFF) { t.classList.toggle('on', act); t.classList.toggle('off', !p.conn); const sm = t.querySelector('small'), ti = t.querySelector('i'), tp = toPar(p); if (sm.textContent !== tp) sm.textContent = tp; if (ti.textContent !== tg) ti.textContent = tg; if (ti.hidden !== !tg) ti.hidden = !tg; } 
        else if (t) { t.classList.toggle('on', act); t.classList.toggle('off', !p.conn); t.querySelector('small').textContent = toPar(p); t.querySelector('i').textContent = tg; t.querySelector('i').hidden = !tg; }
        if (w) { w.classList.toggle('off', !p.conn); { const wi = w.querySelector('i'), wt = !p.conn ? '\u2026' : ''; if (!MP_STRIP_DIFF || wi.textContent !== wt) wi.textContent = wt; }  const sc = MP_SIDE_LEFT && w.querySelector('.mpWs'); if (sc) { const t = toPar(p); if (sc.textContent !== t) sc.textContent = t; } } } }
    return { draw, reset() { key = ''; } }; })();

  
  const CHAT = (() => {
    const bq = {}, showing = {}, dots = {}, held = []; let inp, cnt;
    const anchor = pid => { if (pid === S.turn && (pid !== S.you || S.mine)) return el('player'); if (pid === S.you) return S.mine ? el('player') : el('mpMe');
      if (MP_STRIP_3 && !S.mine && app.classList.contains('mp2p')) return el('mpPanel'); 
      return (S.mine ? el('mpSide') : el('mpStrip')).querySelector(`[data-id="${pid}"] .mpFace`); };
    const RC = { live: false, A: null, m: new Map() }; 
    const rect = e => { if (RC.live) { if (e === app) return RC.A; const r = RC.m.get(e); if (r) return r; } return e.getBoundingClientRect(); };
    function pre() { RC.live = false; RC.m.clear(); RC.A = null; if (!MP_BUBBLE_RECT || !S.inRound) return; const P = new Set(); for (const m of S.inbox) if ((m.t === 'chat' || m.t === 'react' || m.t === 'typing') && m.from) P.add(m.from); for (const k in bq) if (bq[k].length && !showing[k]) P.add(k); for (const h of held) P.add(h[1]); if (!P.size) return;
      RC.A = app.getBoundingClientRect(); for (const pid of P) { const a = anchor(pid); if (a) RC.m.set(a, a.getBoundingClientRect()); } RC.live = true; queueMicrotask(() => { RC.live = false; }); } 
    const stale = () => { RC.live = false; };
    function place(b, a, kind) { const A = rect(app), r = rect(a); if (!r.width) { b.hidden = true; return; } if (CHAT_OVER && a.id === 'player') try { AV.hush(); } catch (e) {} 
      const big = a.id === 'player', side = a.closest('#mpSide'), x = r.left - A.left, y = r.top - A.top, lt = !!side && MP_SIDE_UP && !MP_SIDE_LEFT, top = !big && !side && KBT && app.classList.contains('mpTyping') && a.closest('#mpPanel'); 
      b.classList.toggle('up', !big && !side && !top); b.classList.toggle('rt', !!side && !lt); b.classList.toggle('lt', lt); b.classList.toggle('dn', big || !!top); b.style.right = ''; b.classList.remove('upl');
      if (top) { const P = el('mpPanel').getBoundingClientRect(); b.style.left = Math.max(8, x + r.width / 2 - 26) + 'px'; b.style.top = (P.bottom - A.top + 14) + 'px'; b.style.bottom = ''; }
      else if (lt) { b.style.left = ''; b.style.right = (A.width - x + 10) + 'px'; b.style.top = (y + r.height / 2) + 'px'; b.style.bottom = ''; }
      else if (big) { b.style.left = (x + 4) + 'px'; b.style.top = (y + r.height + 14) + 'px'; b.style.bottom = ''; }
      else if (MP_BUB_ALIGN && !side && a.closest('#mpPanel')) { const L = panelLine(), mine = a.closest('#mpMe'); 
        b.classList.toggle('up', !mine); b.classList.toggle('upl', !!mine); b.style.top = ''; b.style.bottom = (MP_ME_BUB && mine ? A.height - y + 8 : A.height - L + 10) + 'px'; b.classList.toggle('me', !!(MP_ME_BUB && mine)); 
        if (mine) b.style.left = Math.max(8, Math.round(x + r.width / 2 - 25)) + 'px'; 
        else { const w = b.offsetWidth, c = x + r.width / 2; b.style.left = Math.round(Math.min(Math.max(c, 8 + w / 2), A.width - 8 - w / 2)) + 'px'; } }
      else if (side) { b.style.left = (x + r.width + 10) + 'px'; b.style.top = (y + r.height / 2) + 'px'; b.style.bottom = ''; }
      else { b.style.left = (x + r.width / 2) + 'px'; b.style.top = ''; b.style.bottom = (A.height - y + 8) + 'px'; } }
    const fx = () => el('mpFx');
    function panelLine() { const A = rect(app), p = el('mpPanel'), P = p.getBoundingClientRect(); let t = P.top; if (app.classList.contains('kbDock')) { const rw = p.querySelector('.mpRow'); if (rw) t = Math.min(t, rw.getBoundingClientRect().top); } return t - A.top; } 
    const LOG = []; function logLine(pid, text) { if (!KBT) return; LOG.push({ pid, text }); if (LOG.length > 3) LOG.shift(); const L = el('mpLog'); if (L) L.innerHTML = LOG.map(x => `<p${x.pid === S.you ? ' class="me"' : ''}><b>${esc(x.pid === S.you ? 'You' : nm(pl(x.pid)))}</b><span>${esc(x.text)}</span></p>`).join(''); } 
    function midSwing() { return S.inRound && S.mine && (SW.phase === 'back' || SW.phase === 'down' || (MP_FEEL && performance.now() - S.launchAt < K.POP_AFTER)); } 
    function msg(pid, text) { if (MP_LOBBY_CHAT && !S.inRound && LOBBY.chat(pid, text)) return;  if (midSwing()) { held.push(['m', pid, text]); return; } if (S.mute && pid !== S.you) return; (bq[pid] || (bq[pid] = [])).push(text); typing(pid, false, true); next(pid); }
    let kbWait0 = 0; const kbOpen = () => { if (!KBD && !(MP_KB_NATIVE_GAME && window.matchMedia && matchMedia('(pointer: coarse)').matches)) return false; const vv = window.visualViewport; return app.classList.contains('kbDock') || document.activeElement === inp || !!(vv && (vv.offsetTop > 1 || vv.height < window.innerHeight - 60)); }; 
    function next(pid) { if (showing[pid] || !(bq[pid] || []).length) return; if (MP_FEEL && midSwing()) return;
      if (MP_ME_BUB_WAIT && pid === S.you && !S.mine) { const now = performance.now(); if (kbOpen() && (!kbWait0 || now - kbWait0 < 1500)) { kbWait0 = kbWait0 || now; setTimeout(() => next(pid), 60); return; } if (kbWait0) { kbWait0 = 0; setTimeout(() => next(pid), 120); return; } }   const a = anchor(pid); const text = bq[pid].shift(); if (!a) { next(pid); return; }
      const b = document.createElement('div'); b.className = 'mpBub card'; b.textContent = text; fx().appendChild(b); place(b, a); showing[pid] = b; hideDots(pid);
      if (pid === S.you || pid === S.turn) try { AV.setMood('happy', 1); } catch (e) {}
      setTimeout(() => { b.classList.add('out'); setTimeout(() => { b.remove(); if (showing[pid] === b) showing[pid] = null; if (dots[pid]) showDots(pid); next(pid); }, 240); }, K.BUB_MS); }
    function react(pid, e, n, tot) { if (midSwing()) { held.push(['r', pid, e, n, tot]); return; } if (S.mute && pid !== S.you) return; const a = anchor(pid); if (!a) return;
      const f = document.createElement('div'); f.className = MP_EMO_LONG ? 'mpEmo long' : 'mpEmo'; f.textContent = e; if (MP_REACT_BATCH && tot > 1) { const x = document.createElement('b'), kx = pid + e; x.className = 'mpX'; x.textContent = '×' + tot; f.appendChild(x); if (RX[kx] && RX[kx].isConnected) RX[kx].remove(); RX[kx] = x; }  if (MP_REACT_BATCH && n > 1) for (let i = 1; i < Math.min(n, K.REACT_FLOATS); i++) setTimeout(() => react(pid, e, 1, 0), i * K.REACT_GAP);  fx().appendChild(f); const A = rect(app), r = rect(a);
      if (MP_ME_BUB && a.closest && a.closest('#mpMe')) { const sb = showing[pid]; let cx = r.left - A.left + r.width / 2, top = r.top - A.top - 42; if (sb && sb.isConnected && !sb.hidden) { cx = sb.offsetLeft + sb.offsetWidth + 22; top = sb.offsetTop + sb.offsetHeight / 2 - 17; } 
        f.style.left = Math.round(Math.min(cx, A.width - 24) + (Math.random() - .5) * 12) + 'px'; f.style.top = Math.round(top) + 'px'; }
      else if (MP_BUB_ALIGN && a.closest && a.closest('#mpPanel')) { const sb = showing[pid]; let cx = r.left - A.left + r.width / 2; if (sb && sb.isConnected && !sb.hidden) cx = (sb.classList.contains('up') ? sb.offsetLeft + sb.offsetWidth / 2 : sb.offsetLeft + sb.offsetWidth) + 22; 
        f.style.left = Math.round(Math.min(cx, A.width - 24) + (Math.random() - .5) * 12) + 'px'; f.style.top = (panelLine() - 44) + 'px'; } 
      else { f.style.left = (r.left - A.left + r.width / 2 + (Math.random() - .5) * r.width * .5) + 'px'; f.style.top = (r.top - A.top + r.height * .3) + 'px'; } setTimeout(() => f.remove(), MP_EMO_LONG ? 3700 : 1600); }
    function typing(pid, on, quiet) { if (pid === S.you) return; if (on) { dots[pid] = performance.now(); if (!S.mute && !midSwing()) showDots(pid); } else { delete dots[pid]; hideDots(pid); } }
    function showDots(pid) { if (showing[pid] || midSwing()) return; let d = fx().querySelector(`.mpDots[data-id="${pid}"]`); const a = anchor(pid); if (!a) return;
      if (!d) { d = document.createElement('div'); d.className = 'mpBub mpDots card'; d.dataset.id = pid; d.innerHTML = '<i></i><i></i><i></i>'; fx().appendChild(d); } place(d, a); }
    function follow() { if (!MP_BUB_FOLLOW) return; stale(); for (const pid in showing) { const b = showing[pid]; if (!b || !b.isConnected) continue; const a = anchor(pid); if (a) { b.hidden = false; place(b, a); } else b.hidden = true; } const f = fx(); if (f) for (const d of f.querySelectorAll('.mpDots')) { const a = anchor(d.dataset.id); if (a) place(d, a); else d.remove(); } } 
    function onPlayer() { if (!S.inRound) return false; if (S.mine && S.typing) return true; const P = el('player'); for (const pid in showing) { const b = showing[pid]; if (b && b.isConnected && !b.hidden && anchor(pid) === P) return true; } const f = fx(); if (f) for (const d of f.querySelectorAll('.mpDots')) if (!d.hidden && anchor(d.dataset.id) === P) return true; return false; } 
    function hideDots(pid) { const d = fx() && fx().querySelector(`.mpDots[data-id="${pid}"]`); if (d) d.remove(); }
    function flushHeld() { if (midSwing()) return; const h = held.splice(0); for (const [k, a, b, c, d] of h) k === 'm' ? msg(a, b) : react(a, b, c, d); }
    function tick(now) { for (const pid in dots) if (now - dots[pid] > K.TYPE_SHOW) typing(pid, false); if (held.length && !midSwing()) flushHeld(); if (MP_FEEL && !midSwing()) for (const pid in bq) if (bq[pid].length && !showing[pid]) next(pid);
      if (S.typing && now - S.typeT > K.TYPE_IDLE) typeOut(false); else if (S.typing && now - S.typeSent > K.TYPE_KEEP && now - S.typeT < K.TYPE_KEEP) { S.typeSent = now; send({ t: 'typing', on: true }); } }
    function typeOut(on) { if (CHAT_OVER && on && S.mine) try { AV.hush(); } catch (e) {}  if (on === S.typing) return; S.typing = on; S.typeSent = performance.now(); send({ t: 'typing', on }); }
    function counter() { const n = cps(inp.value); cnt.textContent = `${n}/${K.CHAT_MAX}`; cnt.classList.toggle('hot', n >= K.CHAT_MAX - 5); el('mpChatBtn').classList.toggle('dot', !!inp.value.trim()); }
    function sendNow() { const t = inp.value.replace(/\s+/g, ' ').trim(); if (!t) return false; if (send({ t: 'chat', text: t })) { if (MP_OPT_CHAT) opt('m', t); inp.value = ''; counter(); typeOut(false); if (S.mine) close(); else if (MP_CHAT_BLUR) inp.blur(); if (MP_BLUR_FIX && (S.mine || MP_CHAT_BLUR)) letGo(); return true; } return false; }
    
    function letGo() { S.blurAt = performance.now(); const go = () => { const a = document.activeElement; if (a === inp || (a && a !== document.body && el('mpPanel').contains(a))) { if (a === inp) { inp.setAttribute('readonly', ''); inp.blur(); setTimeout(() => inp.removeAttribute('readonly'), 120); } else a.blur(); } };
    window.__mpLetGo = letGo; 
      go(); requestAnimationFrame(go); setTimeout(go, 60); setTimeout(go, 300); } 
    

    const OB = {}, okRate = (k, r, burst) => { const now = performance.now(), B = OB[k] || (OB[k] = { n: burst, t: now }); B.n = Math.min(burst, B.n + (now - B.t) / 1000 * r); B.t = now; const ok = B.n >= 1; B.n--; return ok; }; 
    const clean = s => s.replace(/[\u0000-\u001f\u007f\u2028\u2029]/g, ' ').replace(/\s+/g, ' ').trim(); 
    function opt(k, v) { const now = performance.now(); S.opt = (S.opt || []).filter(x => now - x.at < 15000);
      if (k === 'm') { const r = okRate('m', 1.1, 2), s = clean(v); if (!r || !s || cps(s) > K.CHAT_MAX) return; S.opt.push({ k, v: s, at: now }); msg(S.you, s); logLine(S.you, s); }
      else { const r = okRate('r', 4.5, 6); if (!r || !K.EMO.includes(v)) return; S.opt.push({ k, v, at: now }); react(S.you, v); } }
    const RB = {}, RX = {}; function tap(e) { if (!K.EMO.includes(e)) return; react(S.you, e); const W = RB[e]; if (W) { W.k++; return; } if (send({ t: 'react', e, n: 1 })) RB[e] = { k: 0, t: setTimeout(() => rbFlush(e), K.REACT_WIN) }; } 
    function rbFlush(e) { const W = RB[e]; if (!W) return; if (W.k > 0 && send({ t: 'react', e, n: W.k })) { W.k = 0; W.t = setTimeout(() => rbFlush(e), K.REACT_WIN); } else delete RB[e]; } 
    function echo(k, pid, v) { if (!MP_OPT_CHAT || pid !== S.you || !S.opt) return false; const i = S.opt.findIndex(x => x.k === k && x.v === v); if (i < 0) return false; S.opt.splice(i, 1); return true; } 
    let floatRO = null; function chatFloat(on) { if (!MP_CHAT_TOG || MP_CHAT_COVER) return;  const b = el('mpChatBtn'), h = document.getElementById('homeBtn'), P = el('mpPanel'); if (!b) return; if (!on) { if (b.classList.contains('mpFloat')) { b.classList.remove('mpFloat'); b.style.left = b.style.top = b.style.right = b.style.bottom = ''; if (MP_CHAT_HOME && h) h.before(b); } return; } const place = () => { if (!b.classList.contains('mpFloat') || !P.offsetHeight) return; const same = P.offsetParent && P.offsetParent === b.offsetParent, a = app.getBoundingClientRect(), r = P.getBoundingClientRect(), L = same ? P.offsetLeft + P.offsetWidth : r.right - a.left, T = same ? P.offsetTop : r.top - a.top; b.style.right = b.style.bottom = 'auto'; b.style.left = Math.round(L - (b.offsetWidth || 44) - 12) + 'px'; b.style.top = Math.round(T - (b.offsetHeight || 40) - 6) + 'px'; };  if (!b.classList.contains('mpFloat')) { b.classList.add('mpFloat'); app.appendChild(b); } place(); requestAnimationFrame(place); setTimeout(place, 450); P.addEventListener('animationend', place, { once: true }); if (!floatRO && window.ResizeObserver) { floatRO = new ResizeObserver(() => { if (b.classList.contains('mpFloat')) place(); }); floatRO.observe(P); } } 
    function open() { if (!S.mine) return; chatFloat(true); S.compOpen = true; app.classList.add('mpComp'); el('mpPanel').classList.add('sheet'); el('mpTurnTag').hidden = true; if (!MP_CHAT_NOFOCUS) inp.focus({ preventScroll: true }); send({ t: 'act', hold: true }); } 
    function close(silent) { const was = S.compOpen; S.compOpen = false; chatFloat(false); app.classList.remove('mpComp', 'kbWas'); el('mpPanel').classList.remove('sheet'); el('mpTurnTag').hidden = true;
      if (document.activeElement === inp) inp.blur(); typeOut(false); counter(); if (was && S.mine && !silent) send({ t: 'act', hold: false }); }
    function yourTurn() { chatFloat(true); S.compOpen = true; app.classList.add('mpComp'); el('mpPanel').classList.add('sheet'); el('mpTurnTag').hidden = false; send({ t: 'act', hold: true }); } 
    function watchMode() { if (S.compOpen) { S.compOpen = false; app.classList.remove('mpComp'); el('mpPanel').classList.remove('sheet'); el('mpTurnTag').hidden = true; } counter(); }
    function mount() { if (inp) return; inp = el('mpIn'); cnt = el('mpCnt'); if (MP_BUB_FOLLOW && window.visualViewport) window.visualViewport.addEventListener('resize', () => { if (!S.inRound) return; follow(); setTimeout(follow, 350); }); 
      if (KBT && !el('mpLog')) { const L = document.createElement('div'); L.id = 'mpLog'; L.setAttribute('aria-live', 'polite'); el('mpComp').insertBefore(L, el('mpComp').firstChild); }
      if (MP_NO_TOP) { const c = el('mpConn'), p = el('mpPanel'); if (c && p && c.parentNode !== p) p.appendChild(c); if (S.mute) { S.mute = false; store.set('mpMute', false); } }  el('mpMe').innerHTML = face(S.myWho, '', true); el('mpReacts').innerHTML = K.EMO.map(e => `<button type="button" data-e="${e}" aria-label="React ${e}">${e}</button>`).join('');
      inp.addEventListener('input', () => { let v = inp.value; if (cps(v) > K.CHAT_MAX) { v = [...v].slice(0, K.CHAT_MAX).join(''); inp.value = v; } counter(); const now = performance.now(); S.typeT = now; if (v.trim()) typeOut(true); else typeOut(false); });
      inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); sendNow(); } else if (e.key === 'Escape') close(); });
      inp.addEventListener('blur', () => { if (!inp.value.trim()) typeOut(false); });
      if (MP_KB_NATIVE_GAME) inp.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== inp && (window.scrollY || window.scrollX)) window.scrollTo(0, 0); }, 350)); 
      else if (MP_KB_LIFT && !KBT && !KBD && window.visualViewport) { const vv = window.visualViewport; 
        const lift = () => { const p = el('mpPanel'); if (!p) return; if (document.activeElement === inp && window.scrollY) window.scrollTo(0, 0); const kb = document.activeElement === inp ? Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)) : 0; p.style.translate = kb > 40 ? `0 ${-kb}px` : ''; };
        vv.addEventListener('resize', lift); vv.addEventListener('scroll', lift); inp.addEventListener('focus', lift); inp.addEventListener('blur', lift); } 
      if (MP_BLUR_FIX) { inp.addEventListener('pointerdown', () => { S.inpTouchAt = performance.now(); }); inp.addEventListener('touchstart', () => { S.inpTouchAt = performance.now(); }, { passive: true });
        inp.addEventListener('focus', e => { const now = performance.now(); if (S.blurAt && now - S.blurAt < 800 && !((S.inpTouchAt || 0) > S.blurAt)) { e.stopImmediatePropagation(); inp.blur(); } }); } 
      if (KBT) { const vv = window.visualViewport, app0 = app; 
        const place = () => { if (!app0.classList.contains('mpTyping')) return; const r = app0.getBoundingClientRect(), t = Math.max(0, Math.round((vv ? vv.offsetTop : 0) - r.top)); app0.style.setProperty('--kbTop', t + 'px'); };
        inp.addEventListener('focus', () => { app0.classList.add('mpTyping'); place(); stale(); });
        inp.addEventListener('blur', () => { app0.classList.remove('mpTyping'); stale(); if (S.mpPTf) S.mpPTf(); setTimeout(() => { if (document.activeElement !== inp && (window.scrollY || window.scrollX)) window.scrollTo(0, 0); }, 350); }); 
        if (vv) { vv.addEventListener('resize', place); vv.addEventListener('scroll', place); } window.addEventListener('scroll', place); }
      if (KBD && MP_KB_INSLOT) { const vv = window.visualViewport, row = inp.closest('.mpRow'), gap = document.createElement('div'), app0 = app; gap.className = 'mpRowGap'; row.parentNode.insertBefore(gap, row); 
        let docked = false, fixedOn = false, undockT = 0;
        const vy = () => vv ? vv.offsetTop : 0, keysTop = () => Math.round(vy() + (vv ? vv.height : window.innerHeight) - row.offsetHeight - 8), slotTop = () => Math.round((fixedOn ? gap : row).getBoundingClientRect().top + vy()); 
        const fix = on => { if (on === fixedOn) return; if (on) { const r = row.getBoundingClientRect(); gap.style.height = r.height + 'px'; row.style.left = r.left + 'px'; row.style.width = r.width + 'px'; row.style.transition = 'none'; row.style.top = (r.top + vy()) + 'px'; app0.classList.add('kbDock'); void row.offsetWidth; row.style.transition = ''; }
          else { app0.classList.remove('kbDock'); app0.classList.add('kbWas'); row.style.top = row.style.left = row.style.width = ''; gap.style.height = ''; } fixedOn = on; }; 
        const follow = () => { if (!docked) return; const k = keysTop(); if (slotTop() <= k + 1) { fix(false); return; } fix(true); row.style.top = k + 'px'; };
        const dock = () => { clearTimeout(undockT); docked = true; follow(); };
        const undock = () => { if (!docked) return; docked = false; if (!fixedOn) return; clearTimeout(undockT); row.style.top = (gap.getBoundingClientRect().top + vy()) + 'px'; undockT = setTimeout(() => { if (!docked) fix(false); }, 260); };
        inp.addEventListener('focus', dock); inp.addEventListener('blur', undock);
        if (vv) { vv.addEventListener('resize', follow); vv.addEventListener('scroll', follow); } window.addEventListener('scroll', follow); window.addEventListener('resize', () => { if (fixedOn) { const g = gap.getBoundingClientRect(); row.style.left = g.left + 'px'; row.style.width = g.width + 'px'; } follow(); }); }
      else if (KBD) { const vv = window.visualViewport, row = inp.closest('.mpRow'), gap = document.createElement('div'), app0 = app; gap.className = 'mpRowGap'; row.parentNode.insertBefore(gap, row); 
        let docked = false, undockT = 0;
        const target = () => { const h = row.offsetHeight, vh = vv ? vv.height : window.innerHeight, vt = vv ? vv.offsetTop : 0, keys = Math.round(vt + vh - h - 8); if (!MP_KB_SLOT) return keys; const slot = Math.round(gap.getBoundingClientRect().top + (MP_KB_VVY ? vt : 0)); return Math.min(keys, slot); };  
        const unpan = () => { if (!MP_KB_UNPAN) return; for (const e of [app0, document.body, document.documentElement]) if (e.scrollTop) e.scrollTop = 0; }; 
        const follow = () => { if (!docked) return; row.style.top = target() + 'px'; if (MP_KB_UNPAN && document.activeElement === inp && (app0.scrollTop || document.body.scrollTop)) unpan();
          if (vv && document.activeElement === inp && (vv.offsetTop > 0 || window.scrollY) && row.getBoundingClientRect().bottom <= window.innerHeight) { requestAnimationFrame(() => { if (docked && (window.scrollY || (vv && vv.offsetTop > 0))) window.scrollTo(0, 0); }); } }; 
        const vy = () => MP_KB_VVY && vv ? vv.offsetTop : 0; 
        const dock = () => { clearTimeout(undockT); const r = row.getBoundingClientRect(); gap.style.height = r.height + 'px'; row.style.left = r.left + 'px'; row.style.width = r.width + 'px';
          if (!docked) { row.style.transition = 'none'; row.style.top = (r.top + vy()) + 'px'; app0.classList.add('kbDock'); void row.offsetWidth; row.style.transition = ''; } docked = true; follow(); }; 
        const undock = () => { if (!docked) return; docked = false; unpan(); const g = gap.getBoundingClientRect(); clearTimeout(undockT); if (MP_KB_SLOT && Math.abs(row.getBoundingClientRect().top - g.top) < 3) { app0.classList.remove('kbDock'); row.style.top = row.style.left = row.style.width = ''; gap.style.height = ''; return; }  row.style.top = (g.top + vy()) + 'px';
          undockT = setTimeout(() => { if (docked) return; unpan(); app0.classList.remove('kbDock'); row.style.top = row.style.left = row.style.width = ''; gap.style.height = ''; }, 260); }; 
        inp.addEventListener('focus', dock); inp.addEventListener('blur', undock);
        if (vv) { vv.addEventListener('resize', follow); vv.addEventListener('scroll', follow); } window.addEventListener('scroll', follow); if (MP_KB_UNPAN) app0.addEventListener('scroll', follow); window.addEventListener('resize', () => { if (docked) { const g = gap.getBoundingClientRect(); row.style.left = g.left + 'px'; row.style.width = g.width + 'px'; follow(); } }); }
      inp.addEventListener('focus', () => { if (S.mine && !S.compOpen) open(); });
      el('mpSend').addEventListener('click', e => { e.preventDefault(); const sent = sendNow(); if (!S.mine && !(MP_BLUR_FIX && sent)) inp.focus({ preventScroll: true }); }); 
      el('mpSend').addEventListener('pointerdown', e => e.preventDefault()); 
      el('mpReacts').addEventListener('click', e => { const b = e.target.closest('button'); if (b && MP_REACT_BATCH) { if (S.ws && S.ws.readyState === 1) tap(b.dataset.e); return; }  if (b && send({ t: 'react', e: b.dataset.e }) && MP_OPT_CHAT) opt('r', b.dataset.e); }); 
      el('mpReacts').addEventListener('pointerdown', e => e.preventDefault());
      el('mpChatBtn').addEventListener('click', e => { e.stopPropagation(); S.compOpen ? close() : open(); });
      el('mpMute').addEventListener('click', e => { e.stopPropagation(); S.mute = !S.mute; store.set('mpMute', S.mute); el('mpMute').classList.toggle('on', S.mute); el('mpMute').setAttribute('aria-pressed', S.mute); if (S.mute) fx().querySelectorAll('.mpBub,.mpEmo').forEach(x => x.remove()); });
      el('mpMute').classList.toggle('on', S.mute); el('mpLeave').addEventListener('click', e => { e.stopPropagation(); QUIT.ask(); });
      counter(); }
    function unmount() { const f = fx(); if (f) f.querySelectorAll('.mpBub,.mpEmo').forEach(x => x.remove()); for (const k in bq) delete bq[k]; for (const k in showing) delete showing[k]; for (const k in dots) delete dots[k]; if (inp) { close(true); } }
    return { log: logLine, pre, stale, follow, onPlayer, msg, react, typing, tick, mount, echo, unmount, open, close, yourTurn, watchMode, flushHeld, focused: () => !!inp && document.activeElement === inp, get input() { return inp; } };
  })();
  if (CHAT_OVER) CHAT_BUSY = () => CHAT.onPlayer(); 

  
  const OK_ALWAYS = '#mpPanel,#mpCode,#mpKick,#mpLobby,#mpCard,#quitUI,#flyUI,#mpChatBtn,#mpToast,#result,#profChip,#profPanel'; 
  function gate(e) {
    if (!S.inRound) return; const t = e.target, inMP = t.closest && t.closest(OK_ALWAYS);
    if (S.mine && S.compOpen && !inMP) { if (e.type === 'pointerdown') CHAT.close(); e.stopPropagation(); e.preventDefault(); return; } 
    if (!S.mine && !inMP) { if (MP_TAP_FF && e.type === 'pointerdown' && S.lastBy === S.you && G.view === 'swing' && G.aimGoal === 0 && camFF()) send({ t: 'camff' });  if (MP_FLY_FF_ALL && FLY_FF && FLY.on && e.type === 'pointerdown') G.ff = true;  e.stopPropagation(); if (e.type !== 'pointerdown') e.preventDefault(); return; }
    if (S.mine && e.type === 'pointerdown' && !inMP) { const now = performance.now(); if (now - S.actT > K.ACT_MS) { S.actT = now; if (MP_FEEL) setTimeout(() => send({ t: 'act' }), 0); else send({ t: 'act' }); } } } 
  for (const ty of ['pointerdown', 'click', 'wheel']) window.addEventListener(ty, gate, { capture: true, passive: false });
  if (MP_TAP_FF) window.__mpCamFF = () => { if (S.inRound && S.lastBy === S.you) send({ t: 'camff' }); }; 
  for (const id of ['mpPanel', 'mpChatBtn']) { const x = el(id); if (x) x.addEventListener('pointerdown', e => e.stopPropagation()); } 
  if (MP_EARLY_NEXT) $('#resBtns').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.dataset.a !== 'next' || S.goN == null) return; const n = S.goN; S.goN = null; if (performance.now() - S.resAt < K.RES_MS - 150) { if (MP_SEND_NOW) send({ t: 'go', n }); else setTimeout(() => send({ t: 'go', n }), 0); } }, MP_SEND_NOW);  
  if (MP_FLY_SKIP_ALL) { const b = $('#flyUI .fskip'); if (b) b.addEventListener('click', () => { if (S.inRound && S.loaded && S.room && S.hole === S.room.hole && FLY.on) { const h = S.hole; S.flySkip = h; if (MP_SEND_NOW) send({ t: 'flyskip', hole: h }); else setTimeout(() => send({ t: 'flyskip', hole: h }), 0); } }, MP_SEND_NOW); }  
  $('#quitUI').addEventListener('pointerup', e => { const b = e.target.closest('[data-q="quit"]'); if (b && S.code) leave(); }, true);

  
  const btn = el('mpBtn'); btn.hidden = !!(OSLER_DEV && CID === 'osler' && !OSLER_PUBLIC) || CID === 'tut' || (CID === 'riviera' && !PAL_PUBLIC)  || CID === 'lab' || (CID === 'pinevalley' && !PV_PUBLIC)  || (CID === 'countydown' && !CD_PUBLIC)  || (OSL_BACK_LINK && CID === 'osler'); btn.classList.toggle('offline', !CAN && !MP_BTN_PINK); 
  const CODE_RE = /^[A-Z0-9]{1,10}$/; 
  function codeVal() { return (el('mpCodeIn').value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10); }
  function tiles() { const i = el('mpCodeIn'), v = codeVal(); if (i.value !== v) i.value = v; el('mpGo').disabled = !CODE_RE.test(v) || !CAN || !!S.joining || (MP_GO_SPIN && !!S.switchTo); goSpin(MP_GO_SPIN && !!(S.joining || S.switchTo)); }
  function goSpin(on) { const g = el('mpGo'); if (!g || g.classList.contains('busy') === on) return; g.classList.toggle('busy', on); if (on) { const sp = document.createElement('i'); sp.className = 'spin'; sp.setAttribute('aria-hidden', 'true'); g.appendChild(sp); g.setAttribute('aria-busy', 'true'); } else { g.querySelectorAll('.spin').forEach(x => x.remove()); g.removeAttribute('aria-busy'); } } 
  function openCode(msg, hint, cur) { const c = el('mpCode'); c.hidden = false; el('mpCodeIn').value = cur || store.get('mpCode', K.CODE); tiles(); const m = el('mpCodeMsg'); m.classList.toggle('stk', !!hint); m.classList.remove('wait');
    if (hint) { m.innerHTML = `<b></b><small></small>`; m.firstChild.textContent = msg; m.lastChild.textContent = hint; } else m.textContent = msg || (CAN ? '' : MP_CONNECT_FIRST ? MSG_OFF : 'Multiplayer needs the online game at teeparty.fun'); }
  btn.addEventListener('click', e => { e.stopPropagation(); tpa('mp_open');  openCode(); if (!MP_CODE_NOFOCUS || !matchMedia('(pointer: coarse)').matches) setTimeout(() => el('mpCodeIn').focus({ preventScroll: true }), 60);  });
  el('mpCodeIn').addEventListener('input', tiles); el('mpCodeIn').addEventListener('focus', tiles); el('mpCodeIn').addEventListener('blur', tiles);
  el('mpCodeIn').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); el('mpGo').click(); } });
  el('mpCodeX').addEventListener('click', () => { if (S.joining) joinFail(false, true); el('mpCode').hidden = true; }); 
  el('mpGo').addEventListener('click', () => { const v = codeVal(); if (!CODE_RE.test(v)) return;
    if (S.room && S.code && S.room.phase === 'lobby' && S.ws && S.ws.readyState === 1) { 
      if (v === S.code) { el('mpCode').hidden = true; return; }
      S.switchTo = v; const m = el('mpCodeMsg'); m.classList.remove('stk'); m.textContent = MP_GO_SPIN ? '' : 'Joining\u2026'; tiles(); 
      send({ t: 'hello', code: v, sid: null, ...(DEV ? { dev: DEV } : {}), who: S.myWho, name: CHARS[S.myWho] ? CHARS[S.myWho].name : 'Golfer', lefty: S.myLefty, course: S.room.course }); return; }
    join(v); });
  el('mpLRoom').addEventListener('click', () => { openCode('', null, S.code); if (!MP_CODE_NOFOCUS || !matchMedia('(pointer: coarse)').matches) setTimeout(() => el('mpCodeIn').focus({ preventScroll: true }), 60);  }); 
  function homePick() { if (G.who !== S.homeWho && S.homeWho) { G.who = S.homeWho; AV.setChar(G.who); } G.lefty = S.homeLefty ?? G.lefty; setHand(false); } 
  const mpHoldDone = () => { const f = window.__mpHoldDone; if (f) { window.__mpHoldDone = null; f(); } }; 
  function quietOut() { mpHoldDone(); joinDone(); leave(true); if (MP_CONNECT_FIRST) el('mpCode').hidden = true; } 
  function join(code, quiet) { if (MP_QUIET_REJOIN) { S.rejoin = null; if (quiet) try { const j = JSON.parse(sessionStorage.getItem('tp_mp') || 'null'); if (j && j.code === code && j.sid) S.rejoin = { sid: j.sid, you: typeof j.you === 'string' ? j.you : null, again: !!S.again }; } catch (e) {} S.again = false; }  if (BOARD_LAZYPICK) PICKQ.flush();  store.set('mpCode', code); if (S.code && S.code !== code) leave(true); S.code = code; S.want = true; S.myWho = S.homeWho = G.who; S.myLefty = S.homeLefty = G.lefty;
    if (MP_CONNECT_FIRST) { 
      if (!CAN) { S.want = false; S.code = ''; if (MP_QUIET_REJOIN && S.rejoin) { S.rejoin = null; return; } openCode(MSG_OFF, null, code); return; } 
      S.joining = true; joinWait(); 
      if (!quiet || !el('mpCode').hidden) openCode('', null, code); tiles(); status('connecting'); connect(); return; } 
    status('connecting'); LOBBY.show(); LOBBY.draw(); connect(); }
  function joinWait() { clearTimeout(S.joinTO); const t0 = performance.now(); let due = t0 + K.JOIN_MS; 
    const chk = () => { const now = performance.now(); if (now - due > 1000 && now - t0 < K.JOIN_MS * 3) { due = now + 1500; S.joinTO = setTimeout(chk, 1500); return; } joinFail(); }; S.joinTO = setTimeout(chk, K.JOIN_MS); }
  function joinDone() { if (!S.joining) return; S.joining = false; clearTimeout(S.joinTO); tiles(); }
  function joinFail(off, silent) { mpHoldDone(); 
    if (!S.joining) return; if (MP_QUIET_REJOIN && S.rejoin) { S.rejoin = null; silent = true; }  S.joining = false; clearTimeout(S.joinTO); S.want = false; const ws = S.ws, code = S.code; S.ws = null; S.welcomed = false; try { ws && ws.close(); } catch (e) {} S.code = ''; S.status = 'idle'; LOBBY.hide();
    log('join failed', code, off ? 'no multiplayer here' : silent ? 'cancelled' : 'unreachable'); if (silent) return; if (off) openCode(MSG_OFF, null, code); else openCode(MSG_DOWN[0], MSG_DOWN[1], code); }
  function leave(quiet) { if (MP_TURN_SMOOTH) { clearTimeout(S.holdTO); G.camHold = false; S.keepPred = null; } tpa('mp_leave', { in_round: !!S.inRound, hole: S.hole || null }); window.__mpIn = false;  send({ t: 'leave' }); S.want = false; const ws = S.ws; S.ws = null; if (LEAVE_ACK && ws && ws.readyState === 1) { const shut = () => { try { ws.close(); } catch (e) {} }, to = setTimeout(shut, 800); ws.addEventListener('message', e => { if (typeof e.data === 'string' && e.data.indexOf('"t":"left"') >= 0) { clearTimeout(to); shut(); } }); }  else try { ws && ws.close(); } catch (e) {} remember(false); const wasRound = S.inRound; S.room = null; S.code = '';
    if (wasRound) { clearInterval(S.iv); S.inRound = false; app.classList.remove('mp', 'mpWatch', 'mpMine', 'mpComp'); WIND.rng(null); unpin(); CHAT.unmount(); CARD.hide(); if (MP_KICK) KICK.hide(); timer({ ms: null }); BANNER.set(); homePick(); hudPar(); }
    S.inbox.length = 0;  S.Q.length = 0; S.pend = null; S.turn = null; S.mine = false; S.hole = 0; S.turnN = -1; LOBBY.hide(); STRIP.reset(); status('');
    if (NINES_PICK && NINE.mp) { NINE.mp = null; NINEUI.drawHome(); if (NINEUI.home) NINEUI.home(MENU.course); } } 

  
  const LOBBY = (() => { const L = el('mpLobby'); { const B = el('boot'); if (B && L.parentNode !== B) B.appendChild(L); } 
    const fit = () => { const B = el('boot'); if (!B || L.hidden) return; const c = getComputedStyle(B); L.style.paddingBottom = c.paddingBottom; L.style.paddingLeft = c.paddingLeft; L.style.paddingRight = c.paddingRight; }; addEventListener('resize', fit); 
    function show() { L.hidden = false; app.classList.add('mpLob'); fit(); }
    function hide() { L.hidden = true; app.classList.remove('mpLob'); }
    let seatKey = '';
    function draw() { const R = S.room; el('mpLCode').textContent = S.code || '\u2026';
      const P = R ? R.players : [], k = P.map(p => p.id + p.who + p.conn + p.name).join() + S.you;
      if (k !== seatKey) { seatKey = k; const seats = []; for (let i = 0; i < 4; i++) { const p = P[i];
          seats.push(p ? `<div class="mpSeat${p.id === S.you ? ' you' : ''}${p.conn ? '' : ' off'}" data-id="${p.id}">${p.id === S.you ? '<em>YOU</em>' : ''}${faceP(p)}<b>${esc(p.name)}</b>${p.conn ? '' : '<small>reconnecting\u2026</small>'}</div>`
            : `<button type="button" class="mpSeat open" data-share="1"><span class="plus">+</span><b>Invite</b><small>open seat</small></button>`); }
        el('mpSeats').innerHTML = seats.join(''); }
      const c = R ? R.course : MENU.course, C = COURSES.find(x => x.id === c) || COURSES[0], n = (COURSE_DEF[C.id].list || (COURSE_DEF[C.id].list = COURSE_DEF[C.id].holes())).length;
      if (NINES_PICK) NINEUI.drawHome(); 
      { const box = el('mpCourse'), home = $('#courses'), c = R ? R.course : MENU.course; 
        if (home && (MP_CSEL_KEEP ? box._key !== [...home.querySelectorAll('.course')].map(x => x.dataset.id).join() || !box.querySelector('.course') : box._src !== home.innerHTML)) { box._src = home.innerHTML; box._key = [...home.querySelectorAll('.course')].map(x => x.dataset.id).join(); box.innerHTML = home.innerHTML; } 
        courseFlip(box, () => box.querySelectorAll('.course').forEach(x => { const on = x.dataset.id === c; x.classList.toggle('sel', on); x.setAttribute('aria-checked', on); })); 
        if (CSEL2) box.classList.remove('two'), box.classList.add('cs2'); if (NINES_PICK || CSEL2) NINEUI.draw(box, R ? (id, v) => send({ t: 'nine', v }) : null); } 
      const solo = MP_MIN2 && P.length < 2; el('mpTee').disabled = !R || !S.you || solo; el('mpTee').classList.toggle('solo', solo); { const o = el('mpSeats').querySelectorAll('.mpSeat.open'); o.forEach((x, i) => x.classList.toggle('pulse', solo && i === 0)); }  { const w = el('mpLWait'), tx = !R ? (S.status === 'offline' ? 'Offline' : S.status === 'error' ? "Can't reach the server" : 'Joining\u2026') : P.length < 2 && !MP_SHARE ? 'Share the code: friends join with it' : '';  w.textContent = tx; w.hidden = !tx; } 
      if (R && MENU.on && MENU.course !== R.course) { const b = $(`#courses .course[data-id="${R.course}"]`); if (b) b.click(); }  else if (R && NINES_PICK && NINEUI.home) NINEUI.home(R.course);  }
    el('mpLBack').addEventListener('click', () => leave());
    el('mpCourse').addEventListener('click', e => { const b = e.target.closest('.course'), R = S.room; if (!b || !R || b.dataset.id === R.course) return; send({ t: 'course', id: b.dataset.id }); }); 
    el('mpTee').addEventListener('click', () => { const R = S.room; if (!R || (MP_MIN2 && R.players.length < 2)) return; const C = COURSE_DEF[R.course], list = C.list || (C.list = C.holes()); send({ t: 'teeoff', pars: list.slice(NINE.first(R.course) - 1, NINE.last(R.course)).map(h => h.par), ...(MP_TEE_COURSE ? { course: R.course, ...(NINES_PICK ? { nine: R.nine || '18' } : {}) } : {}) }); });  
    const link = () => MP_SHARE ? (/^https?:$/.test(location.protocol) ? location.origin + location.pathname : 'https://teeparty.fun/') + '?' + (CD_TRYING ? 'six&' : '')  + 'room=' + encodeURIComponent(S.code) : location.origin + location.pathname + '#' + S.code; 
    async function share() { if (!S.code) return; const url = link(); try { if (navigator.share) { await navigator.share({ title: 'Tee Party', text: `Golf? Join room ${S.code}`, url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; } copy(url); } 
    function copyOld(t) { const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'; document.body.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); return ok; } 
    async function copy(t) { let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) { ok = MP_SHARE && copyOld(t); } toast(ok ? (MP_SHARE ? 'Link copied' : 'Copied!') : t); }
    el('mpSeats').addEventListener('click', e => { if (e.target.closest('[data-share]')) share(); });
    if (MP_SHARE) { L.classList.add('mpS'); el('mpLShare').hidden = false; el('mpLShare').addEventListener('click', e => { e.stopPropagation(); share(); }); }
    
    const LC = { box: null, list: null, inp: null, log: [], code: '', shift: 0 };
    if (MP_LOBBY_CHAT) { L.classList.add('lc'); const c = document.createElement('div'); c.id = 'mpLChat'; c.innerHTML = '<div class="lines" aria-live="polite"></div><div class="cRow"><input id="mpLIn" type="text" enterkeyhint="send" autocomplete="off" autocorrect="on" placeholder="Say something" aria-label="Chat to the room"><button type="button" id="mpLSend" aria-label="Send"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V6M6 11.5 12 5.5l6 6" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>';
      { const sl = document.createElement('div'); sl.id = 'mpLSlot'; el('mpSeats').after(sl); sl.appendChild(c); } LC.box = c; LC.list = c.querySelector('.lines'); LC.inp = c.querySelector('#mpLIn'); if (MP_LOBBY_SCROLL) { LC.list.classList.add('scr'); LC.list.addEventListener('scroll', () => LC.list.classList.toggle('over', LC.list.scrollTop > 1), { passive: true }); }
      const go = () => { const t = LC.inp.value.replace(/[\u0000-\u001f\u007f\u2028\u2029]/g, ' ').replace(/\s+/g, ' ').trim(); if (!t || !S.room) return; if (send({ t: 'chat', text: [...t].slice(0, K.CHAT_MAX).join('') })) { LC.inp.value = ''; LC.toEnd = true; if (MP_LOBBY_SCROLL) { LC.inp.setAttribute('readonly', ''); LC.inp.blur(); setTimeout(() => LC.inp.removeAttribute('readonly'), 120); } } }; 
      LC.inp.addEventListener('input', () => { if (cps(LC.inp.value) > K.CHAT_MAX) LC.inp.value = [...LC.inp.value].slice(0, K.CHAT_MAX).join(''); });
      LC.inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); go(); } else if (e.key === 'Escape') LC.inp.blur(); });
      el('mpLSend').addEventListener('pointerdown', e => e.preventDefault());  el('mpLSend').addEventListener('click', go);
      const vv = window.visualViewport, lift = () => { if (MP_KB_NATIVE || !vv || document.activeElement !== LC.inp) { LC.shift = 0; L.style.translate = ''; return; } const r = c.getBoundingClientRect(), d = Math.round(r.bottom - LC.shift + 10 - (vv.height + vv.offsetTop)); LC.shift = d > 0 ? d : 0; L.style.translate = LC.shift ? `0 ${-LC.shift}px` : ''; }; 
      LC.inp.addEventListener('focus', () => { lift(); setTimeout(lift, 300); setTimeout(lift, 650); }); LC.inp.addEventListener('blur', () => setTimeout(lift, 50)); if (vv) vv.addEventListener('resize', lift); if (MP_KB_NATIVE) LC.inp.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== LC.inp && (window.scrollY || window.scrollX)) window.scrollTo(0, 0); }, 350)); }
    const COL = ['#e0417f', '#2f6fd0', '#c9541c', '#2f8a3a'];
    function drawChat() { if (!LC.box) return; if (S.code !== LC.code) { LC.code = S.code; LC.log.length = 0; } const R = S.room, P = R ? R.players : [];
      const Lw = LC.list, wasEnd = LC.fresh && LC.toEnd || !Lw.firstChild || Lw.scrollHeight - Lw.scrollTop - Lw.clientHeight < 8, wasTop = Lw.scrollTop;
      const fr = LC.fresh; LC.fresh = false; if (fr) LC.toEnd = false;  LC.list.innerHTML = LC.log.map((m, k) => { const i = P.findIndex(p => p.id === m.pid), p = P[i]; return `<div class="ln${MP_LOBBY_SCROLL && !(fr && k === LC.log.length - 1) ? ' still' : ''}">${p ? faceP(p) : face(m.who)}<span><b style="color:${COL[Math.max(0, i) % 4]}">${esc(p ? p.name : m.name)}</b>${esc(m.text)}</span></div>`; }).join(''); if (MP_LOBBY_SCROLL) { Lw.scrollTop = wasEnd ? Lw.scrollHeight : wasTop; Lw.classList.toggle('over', Lw.scrollTop > 1); } else LC.list.classList.toggle('over', LC.list.scrollHeight > LC.list.clientHeight + 1); } 
    function chat(pid, text) { if (!LC.box || L.hidden || S.inRound) return false; if (S.code !== LC.code) { LC.code = S.code; LC.log.length = 0; } const p = pl(pid); LC.log.push({ pid, text, who: p ? p.who : '', name: p ? p.name : 'Someone' }); if (LC.log.length > (MP_LOBBY_SCROLL ? 30 : 3)) LC.log.shift(); LC.fresh = true; drawChat(); return true; }
    return { show, hide, draw, link, share, chat }; })();

  
  const KICK = (() => { const D = document.createElement('div'); D.id = 'mpKick'; D.hidden = true; D.className = 'k' + MP_KICK_STYLE; app.appendChild(D); let cur = null; const dis = {};
    function want(now) { const R = S.room; if (!MP_KICK || !S.inRound || !S.loaded || !R || R.phase !== 'play' || !R.away || S.turn !== R.away || R.away === S.you || R.turn !== R.away || (R.auto && R.auto.pid === R.away && !R.auto.stale)) return null; 
      const p = pl(R.away); if (!p || p.out) return null; const k = p.id + ':' + R.shotN; if (MP_KICK_SNOOZE ? dis[p.id] && Date.now() - dis[p.id] < K.KICK_AGAIN : dis[k] && now - dis[k] < K.KICK_AGAIN) return null;  if (S.mine && (SW.phase === 'back' || SW.phase === 'down')) return null; return { p, k }; }
    function show(w) { const n = esc(w.p.name), x = w.p; cur = w;
      D.innerHTML = MP_KICK_STYLE === 'B' ? `<div class="kc card" role="dialog" aria-label="${n} hasn't played"><div class="row">${faceP(x)}<b>${n} hasn't played in 30 s</b></div><div class="kb"><button type="button" class="btn go" data-k="play">Auto hit</button><button type="button" class="btn rm" data-k="kick">Remove</button><button type="button" class="btn wt" data-k="wait">Wait</button></div></div>`
        : `<div class="kc card" role="dialog" aria-label="${n} hasn't played">${faceP(x)}<b>${n} hasn't played in 30 s</b><p>The game is waiting for ${n}.</p><div class="kb"><button type="button" class="btn go" data-k="play">Auto hit for ${n}</button><button type="button" class="btn rm" data-k="kick">Remove ${n}</button><button type="button" class="btn wt" data-k="wait">Wait</button></div></div>`;
      { const host = MP_KICK_STYLE === 'B' && el('mpPanel') || app; if (D.parentNode !== host) host.appendChild(D); } 
      D.hidden = false; log('away modal', x.name); }
    function hide() { D.hidden = true; cur = null; }
    function tick(now) { const w = want(now); if (!w) { if (cur) hide(); return; } if (!cur || cur.k !== w.k || D.hidden) show(w); }
    D.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b || !cur) return; const a = b.dataset.k, pid = cur.p.id;
      if (a === 'play') send({ t: 'playfor', pid }); else if (a === 'kick') send({ t: 'kick', pid }); else if (MP_KICK_SNOOZE) dis[pid] = Date.now(); else dis[cur.k] = performance.now(); hide(); });
    D.addEventListener('pointerdown', e => e.stopPropagation());
    return { tick, hide, get shown() { return cur ? cur.p.id : null; }, dis }; })();
  function removed(why) { 
    joinDone(); S.want = false; const ws = S.ws; S.ws = null; try { ws && ws.close(); } catch (e) {} leave(true); if (!MENU.on) { try { QUIT.home(); } catch (e) { console.error(e); } } el('mpCode').hidden = true; setTimeout(() => toast(why || 'You were removed from the room', 4500), 400); } 

  
  const CARD = (() => { const C = el('mpCard'); let shownAt = 0, auto = 0;
    function show(R) { if (typeof scFit === 'function') setTimeout(scFit, 500);  const done = R.phase === 'done', n = R.hole, pars = R.pars.slice(0, done ? R.pars.length : n), rows = []; for (let k = 0; k < pars.length; k += 9) rows.push([k, pars.slice(k, k + 9)]);
      const nPl = done ? R.pars.length : n, late = p => { for (let i = 0; i < nPl; i++) if (!(p.scores || [])[i]) return 1; return 0; }, joined = p => (p.scores || []).findIndex(Boolean); 
      const P = R.players.slice().sort((a, b) => (late(a) - late(b)) || (sum(a) - sum(b)) || a.seat - b.seat), full = P.filter(p => !late(p)), lead = full.length ? sum(full[0]) : P.length && sum(P[0]), isLead = p => (full.length ? !late(p) : true) && sum(p) === lead;
      const jt = p => p.out ? '<small class="mpJoin">Left</small>' : late(p) && joined(p) > 0 ? `<small class="mpJoin">Joined hole ${hn(joined(p))}</small>` : ''; 
      const hn = i => { const C = COURSE_DEF[R.course], L = C && (C.list || (C.list = C.holes())); const j = i + NINE.first(R.course) - 1; return L && L[j] && L[j].n ? L[j].n : i + 1; };  
      const mark = h => !h ? '' : h.pu ? 'pu' : h.s - h.par <= -2 ? 'eag' : h.s - h.par === -1 ? 'bir' : h.s - h.par === 1 ? 'bog' : h.s - h.par >= 2 ? 'dbl' : '';
      const table = ([o, A]) => `<table><tr class="h"><th>Hole</th>${A.map((_, i) => `<td>${hn(o + i)}</td>`).join('')}</tr><tr class="p"><th>Par</th>${A.map(p => `<td>${p}</td>`).join('')}</tr>${P.map(p => `<tr${p.id === S.you ? ' class="me"' : ''}><th>${esc(p.name)}</th>${A.map((_, i) => { const h = (p.scores || [])[o + i]; return `<td><span class="${mark(h)}${h && h.max ? ' max' : ''}">${h ? (h.pu && !h.max ? 'PU' : h.s) : o + i < n ? '\u2014' : ''}</span></td>`; }).join('')}</tr>`).join('')}</table>`;
      const table9 = () => { const o = Math.floor((n - 1) / 9) * 9, A = R.pars.slice(o, o + 9), lab = hn(o) > 9 ? 'IN' : 'OUT', all = !!o, add = (H, f) => H.reduce((a, h) => a + (h ? f(h) : 0), 0); 
        const hs = p => A.map((_, i) => (p.scores || [])[o + i]), sc = H => H.some(Boolean) ? add(H, h => h.s) : '\u2014';
        return `<table class="h9t"><tr class="h"><th>Hole</th>${A.map((_, i) => `<td${o + i === n - 1 ? ' class="cur"' : ''}>${hn(o + i)}</td>`).join('')}<td class="t">${lab}</td>${all ? '<td class="t">TOT</td>' : ''}</tr><tr class="p"><th>Par</th>${A.map((x, i) => `<td${o + i === n - 1 ? ' class="cur"' : ''}>${x}</td>`).join('')}<td class="t">${A.reduce((a, x) => a + x, 0)}</td>${all ? `<td class="t">${R.pars.reduce((a, x) => a + x, 0)}</td>` : ''}</tr>`
          + P.map(p => { const H = hs(p); return `<tr${p.id === S.you ? ' class="me"' : ''}><th>${esc(p.name)}</th>${H.map((h, i) => `<td${o + i === n - 1 ? ' class="cur"' : ''}><span class="${mark(h)}${h && h.max ? ' max' : ''}">${h ? (h.pu && !h.max ? 'PU' : h.s) : o + i < n ? '\u2014' : ''}</span></td>`).join('')}<td class="t">${sc(H)}</td>${all ? `<td class="t">${sc(p.scores || [])}</td>` : ''}</tr>`; }).join('') + `</table>`; };
      const RC = done && MP_ROUNDCARD; C.classList.toggle('round', RC);
      if (RC) try { hudPar(); } catch (e) {} 
      if (RC) { 
        const tot = p => (p.scores || []).reduce((a, h) => a + (h ? h.s : 0), 0), L = P.filter(isLead), cn = PAL_PUBLIC && R.course === 'riviera' ? 'Palisade CC' : (COURSES.find(c => c.id === R.course) || {}).name || '', cl = (COURSES.find(c => c.id === R.course) || {}).logo || ''; 
        const rmk = h => !h ? '' : h.pu && !h.max ? 'pu' : h.s - h.par <= -2 ? 're' : h.s - h.par === -1 ? 'rb' : h.s - h.par === 1 ? 'rg' : h.s - h.par >= 2 ? 'rd' : '';
        const nine = ([o, A], k) => { const lab = rows.length > 1 ? (k === 0 ? 'OUT' : 'IN') : 'TOT', hs = p => A.map((_, i) => (p.scores || [])[o + i]);
          return `<table class="rct"><tr class="h"><th>Hole</th>${A.map((_, i) => `<td>${hn(o + i)}</td>`).join('')}<td class="t">${lab}</td></tr><tr class="p"><th>Par</th>${A.map(x => `<td>${x}</td>`).join('')}<td class="t">${A.reduce((a, x) => a + x, 0)}</td></tr>`
            + P.map(p => { const H = hs(p), any = H.some(Boolean); return `<tr class="s${p.id === S.you ? ' me' : ''}"><th>${esc(p.name)}</th>${H.map(h => `<td>${h ? `<span class="${rmk(h)}${h.max ? ' mx' : ''}">${h.pu && !h.max ? 'PU' : h.s}</span>` : '<i>\u2014</i>'}</td>`).join('')}<td class="t">${any ? H.reduce((a, h) => a + (h ? h.s : 0), 0) : '\u2014'}</td></tr>`; }).join('') + `</table>`; };
        C.querySelector('.mpcT').innerHTML = `<div class="rwho${cl ? ' cr' : ''}">${cl ? `<img class="mcr" src="${cl}" alt="">` : ''}<b>${L.length > 1 ? 'Tied at the top!' : `${esc(L[0] ? L[0].name : '')} wins!`}</b><span>${esc(cn)}${NINE.name(R.course) ? ' · ' + NINE.name(R.course) : ''} · ${P.length} player${P.length === 1 ? '' : 's'}</span></div><div class="rtot"><b>${L[0] ? tot(L[0]) : ''}</b><span>${L[0] ? toPar(L[0]) : ''}</span></div>`;
        const n18 = pars.length > 9, lay = n18 ? String(S.card18 || MP_CARD18) : 'A'; C.dataset.lay = lay; C.classList.toggle('c18', n18); 
        const spark = p => { let c = 0; const v = pars.map((par, i) => { const h = (p.scores || [])[i]; if (h) c += h.s - h.par; return h ? c : null; }), m = Math.max(3, ...v.filter(x => x != null).map(Math.abs)), W = 96, Hh = 26, X = i => 2 + i * (W - 4) / Math.max(1, pars.length - 1), Y = y => Hh / 2 + y / m * (Hh / 2 - 3);
          const pts = v.map((y, i) => y == null ? null : `${X(i).toFixed(1)},${Y(y).toFixed(1)}`).filter(Boolean), bd = pars.map((par, i) => { const h = (p.scores || [])[i]; return h && h.s < h.par ? `<circle cx="${X(i).toFixed(1)}" cy="${Y(v[i]).toFixed(1)}" r="2.2" fill="var(--pink)"/>` : ''; }).join('');
          return `<svg class="spk" viewBox="0 0 ${W} ${Hh}" aria-hidden="true"><line x1="2" x2="${W - 2}" y1="${Hh / 2}" y2="${Hh / 2}" stroke="currentColor" stroke-opacity=".25" stroke-dasharray="2 3"/><polyline points="${pts.join(' ')}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>${bd}</svg>`; }; 
        C.querySelector('.mpcL').innerHTML = P.map((p, i) => `<div class="mpcR${p.id === S.you ? ' me' : ''}${isLead(p) ? ' lead' : ''}">${isLead(p) ? '<em>\u2605</em>' : `<em>${i + 1}</em>`}${faceP(p)}<b>${esc(p.name)}${jt(p)}</b>${lay === 'D' ? spark(p) : ''}<span>${toPar(p)}</span><i>${tot(p)}</i></div>`).join('');
        const cell = h => h ? `<span class="${rmk(h)}${h.max ? ' mx' : ''}">${h.pu && !h.max ? 'PU' : h.s}</span>` : '<i>\u2014</i>', st = (p, a, b) => { const H = (p.scores || []).slice(a, b); return H.some(Boolean) ? H.reduce((x, h) => x + (h ? h.s : 0), 0) : '\u2014'; };
        const trans = () => { const ps = (a, b) => pars.slice(a, b).reduce((x, y) => x + y, 0), sumRow = (lab, a, b, cls) => `<tr class="${cls}"><th>${lab}</th><td class="par">${ps(a, b)}</td>${P.map(p => `<td>${st(p, a, b)}</td>`).join('')}</tr>`;
          return `<table class="rct tr18"><tr class="fh"><th>Hole</th><td class="par">Par</td>${P.map(p => `<td class="pf${isLead(p) ? ' lead' : ''}${p.id === S.you ? ' me' : ''}">${faceP(p)}<small>${esc(p.name)}</small></td>`).join('')}</tr>`
            + pars.map((par, i) => `<tr class="s"><th>${hn(i)}</th><td class="par">${par}</td>${P.map(p => `<td>${cell((p.scores || [])[i])}</td>`).join('')}</tr>${i === 8 ? sumRow('OUT', 0, 9, 'sub') : ''}`).join('')
            + sumRow('IN', 9, 18, 'sub') + sumRow('TOT', 0, 18, 'tot') + `<tr class="tp"><th>±</th><td class="par"></td>${P.map(p => `<td>${toPar(p)}</td>`).join('')}</tr></table>`; };
        const tabs = () => `<div class="r18tabs" role="tablist"><button type="button" class="on" data-t="0">Out · 1\u20139</button><button type="button" data-t="1">In · 10\u201318</button></div>` + rows.map((r, k) => nine(r, k).replace('<table class="rct">', `<table class="rct tab${k ? '' : ' on'}" data-k="${k}">`).replace(/(<td class="t">(?:OUT|IN)<\/td>)<\/tr>/, `$1<td class="t">TOT</td></tr>`).replace(/(<tr class="p">[\s\S]*?<td class="t">\d+<\/td>)<\/tr>/, `$1<td class="t">${pars.reduce((a, b) => a + b, 0)}</td></tr>`).replace(/<tr class="s([^"]*)"><th>([^<]*)<\/th>([\s\S]*?)<\/tr>/g, (m0, c, nm, body) => { const p = P.find(q => esc(q.name) === nm); return `<tr class="s${c}"><th>${nm}</th>${body}<td class="t">${p ? tot(p) : ''}</td></tr>`; })).join('');
        C.querySelector('.mpcG').innerHTML = lay === 'B' ? trans() : lay === 'C' ? tabs() : lay === 'D' ? `<div class="r18hint">Tap for the full card</div><div class="r18full">${rows.map(nine).join('')}</div>` : rows.map(nine).join('');
        C.classList.remove('full'); C.querySelector('.mpcA').textContent = '';
        C.querySelector('.mpcB').innerHTML = `<button type="button" class="btn quit" data-c="home">Quit</button><button type="button" class="btn go" data-c="lobby">Play again</button>`;
        C.hidden = false; shownAt = performance.now(); auto = 0; $('#result').hidden = true; app.classList.remove('resulting'); BANNER.set(); return; }
      { const cl = (COURSES.find(c => c.id === R.course) || {}).logo || ''; C.querySelector('.mpcT').innerHTML = (cl ? `<img class="mcrh" src="${cl}" alt="">` : '') + (done ? 'Round done!' : `Hole ${NINES_PICK ? hn(n - 1) : n} done`); }  
      C.querySelector('.mpcL').innerHTML = P.map((p, i) => `<div class="mpcR${p.id === S.you ? ' me' : ''}">${isLead(p) ? '<em>\u2605</em>' : `<em>${i + 1}</em>`}${faceP(p)}<b>${esc(p.name)}${jt(p)}${!done && (p.scores || [])[n - 1] && p.scores[n - 1].pu ? '<small class="mpPU">Picked up</small>' : ''}</b><span>${toPar(p)}</span><i>${(p.scores || []).reduce((a, h) => a + (h ? h.s : 0), 0)}</i></div>`).join('');
      C.querySelector('.mpcG').innerHTML = MP_HOLECARD_9 && !done ? table9() : rows.map(table).join('');
      C.querySelector('.mpcB').innerHTML = done ? `<button type="button" class="btn quit" data-c="home">Home</button><button type="button" class="btn go" data-c="lobby">Play again</button>` : `<button type="button" class="btn go" data-c="next">Next hole \u203a</button>`;
      C.hidden = false; shownAt = performance.now(); auto = R.cardAt != null ? performance.now() + R.cardAt : 0; C._tot = R.cardAt || 0; if (MP_CD_BTN && auto) { const g = C.querySelector('.mpcB .btn.go'); if (g) { g.classList.add('cdB'); g.innerHTML = '<span class="cdBar"></span><span class="cdL">Next hole \u203a</span>'; } }  $('#result').hidden = true; app.classList.remove('resulting'); BANNER.set(); }
    const sum = p => (p.scores || []).reduce((a, h) => a + (h ? h.s - h.par : 0), 0);
    const nineTo = k => { const tb = C.querySelector(`.r18tabs [data-t="${k}"]`); if (!tb) return; C.querySelectorAll('.r18tabs [data-t]').forEach(x => x.classList.toggle('on', x === tb)); C.querySelectorAll('.rct.tab').forEach(t => t.classList.toggle('on', t.dataset.k === String(k))); };
    { let sw = null; C.addEventListener('pointerdown', e => { sw = e.target.closest('.mpcG') && C.dataset.lay === 'C' ? { x: e.clientX, y: e.clientY } : null; }); 
      C.addEventListener('pointerup', e => { if (!sw) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y; sw = null; if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.4) nineTo(dx < 0 ? 1 : 0); }); C.addEventListener('pointercancel', () => { sw = null; }); }
    C.addEventListener('click', e => { const tb = e.target.closest('.r18tabs [data-t]'); if (tb) { nineTo(tb.dataset.t); return; } 
      if (C.dataset.lay === 'D' && C.classList.contains('round') && e.target.closest('.mpcL,.r18hint,.r18full')) { C.classList.toggle('full'); return; } 
      const b = e.target.closest('[data-c]'); if (!b) return; const a = b.dataset.c; if (a === 'next') { send({ t: 'nexthole' }); b.disabled = true; } else if (a === 'lobby') send({ t: 'lobby' }); else if (a === 'home') { leave(); if (!MENU.on) QUIT.home(); } });
    function tick(now) { if (C.hidden || !auto) return; const s = Math.max(0, Math.ceil((auto - now) / 1000)), t = C.querySelector('.mpcA');
      if (MP_CD_BTN) { const g = C.querySelector('.mpcB .btn.cdB'); if (g) { const L = g.querySelector('.cdL'), bar = g.querySelector('.cdBar'); if (L && L._s !== s) { L._s = s; L.textContent = `Next hole in ${s}`; } if (bar && C._tot) { const w = (Math.max(0, Math.min(1, (auto - now) / C._tot)) * 100).toFixed(1) + '%'; if (bar.style.width !== w) bar.style.width = w; } if (t && t.textContent) t.textContent = ''; return; } } 
      if (t && t._s !== s) { t._s = s; t.textContent = `next hole in ${s}s`; } }
    if (MP_CARD_TOSS) { const nx = () => C.querySelector('.mpcB [data-c="next"]:not([disabled])'); new MutationObserver(() => { if (!C.hidden) { C.style.transition = C.style.transform = C.style.opacity = ''; C.style.touchAction = nx() ? 'none' : ''; } }).observe(C, { attributes: true, attributeFilter: ['hidden'] }); 
      const go = () => { if (typeof REC === 'undefined' || !REC.fling) { setTimeout(go, 400); return; } REC.fling(C, () => { if (typeof scFit === 'function') scFit();  return C.hidden || !nx() ? null : C; }, () => { const b = nx(); if (!b) return; b.click(); C.hidden = true; return 'keep'; }); }; go(); } 
    if (MP_CARD_NOHUD) try { const f = () => app.classList.toggle('mpCardUp', !C.hidden); new MutationObserver(f).observe(C, { attributes: true, attributeFilter: ['hidden'] }); f(); } catch (e) {} 
    return { show, hide() { C.hidden = true; auto = 0; }, done: () => C.hidden || performance.now() - shownAt > 400, tick }; })();

  function toast(t, ms = 2200) { const x = el('mpToast'); x.textContent = t; x.hidden = false; x.classList.remove('go'); void x.offsetWidth; x.classList.add('go'); clearTimeout(x._t); x._t = setTimeout(() => { x.hidden = true; }, ms); }

  
  function trNext() { const W = S.trWait; if (S.curN !== W.n) { S.trWait = null; return; } 
    if (G.view === 'flight' || G.drop) return;
    const R = S.room; if (R && R.phase === 'play' && R.turn === W.pid && R.shotN !== W.n) { S.trWait = null; if (!CJ.g && !FLY.on) { tracer.visible = tracerInk.visible = rings.visible = true; tracerDirty = true; } return; } 
    tracer.visible = tracerInk.visible = trShadow.visible = rings.visible = treeMk.visible = false; }
  if (MP_RES_UP) { app.classList.add('mpResUp'); const pnl = el('mpPanel'); 
    S.mpPTf = () => { if (!pnl || app.classList.contains('mpTyping') || !pnl.offsetHeight) return; const v = Math.round(app.clientHeight - pnl.offsetTop); if (v > 0 && v !== S.mpPT) { S.mpPT = v; app.style.setProperty('--mpPT', v + 'px'); } };
    try { new ResizeObserver(() => S.mpPTf()).observe(pnl); } catch (e) {} window.addEventListener('resize', () => S.mpPTf()); }

  
  function frame(dt, now) {
    if (MP_FEEL && S.mine && (SW.phase === 'back' || SW.phase === 'down')) return; 
    if (MP_CATCHUP && S.hidAt && now - S.hidAt > 2000) { S.catchT = now + 600; S.hidAt = 0; } 
    drain(); if (!S.inRound) { G.ffR = false; G.ffFlyR = false; return; }  if (MP_CATCHUP && S.catchT && now >= S.catchT) pump();
    if (MP_FF_SHARE) { const fl = G.view === 'flight', mineF = fl && !!S.pend && !S.replaying; if (mineF) { const on = !!G.ff; if (on !== !!S.ffSent) { S.ffSent = on; send({ t: 'ff', on }); } } else if (S.ffSent) { if (!fl) S.ffSent = false; } 
      const R0 = S.replaying, F = S.ffR; G.ffR = !!(fl && R0 && F && F.on && F.from === R0.from && F.n === R0.n); } 
    if (S.mine && !S.pend && !S.shootAs) { if (!(MP_EARLY_NEXT && S.room && S.room.shotN !== S.curN)) aimOut(now); } else if (!S.mine) aimIn(dt); 
    if (MP_EARLY_NEXT && S.goN != null && $('#result').hidden) S.goN = null; 
    if (MP_FLY_FF_ALL) { const fo = FLY.on && S.loaded && S.room && S.hole === S.room.hole, on = !!(fo && G.ff); if (on !== !!S.flyFFSent) { S.flyFFSent = on; send({ t: 'flyff', hole: S.hole, on }); } const F = S.flyFF; G.ffFlyR = !!(fo && F && F.hole === S.hole && Object.values(F.by).some(Boolean)); } 
    if (MP_FLY_SKIP_ALL && S.flySkip && S.flySkip === S.hole && S.loaded && FLY.on) FLY.end(true); 
    if (MP_TURN_SLICE && S.preAfter && !CJ.g) { S.preAfter = false; if (S.mine && G.view !== 'flight') AV.say(preShotLine(), { pre: true }); } 
    if (MP_READY_ACT && S.mine && !S.shootAs && S.readyN !== S.curN && S.loaded && !FLY.on && !HOLESYS.busy && (G.view === 'swing' || G.view === 'aim') && !(MP_TURN_SLICE && CJ.g) && $('#result').hidden && CARD.done()) { const R = S.room; S.readyN = S.curN; S.readyAt = now; if (R && R.phase === 'play' && R.turn === S.you && R.shotN === S.curN && R.tstate === 'aim') { const held = S.waitHold === S.curN, late = held && performance.now() - (S.waitAt || 0) > 40000; setTimeout(() => { if (held && !S.compOpen) send({ t: 'act', hold: false }); if (!held || late) send({ t: 'act' }); }, 0); } }  
    settle(); if (S.Q.length) pump(); CHAT.tick(now); RING.tick(now); CARD.tick(now); NUDGE.tick(now); if (MP_KICK) KICK.tick(now);
    if (MP_TRACER_NEXT && S.trWait) trNext();
    const fl = G.view === 'flight'; if (fl !== S._fl || FLY.on !== S._fy) { S._fl = fl; S._fy = FLY.on; BANNER.set(); STRIP.draw(); }
  }

  
  { let code = null, quiet = false; try { const h = window.__mpHash || ''; if (MP_SHARE && window.__mpRoom) code = window.__mpRoom;  else if (/^#[A-Za-z0-9]{1,10}$/.test(h) && !/^#augusta$/i.test(h) && !(OSLER_DEV && (OSL_HASH_FIX ? OSL_RX.test(h.toLowerCase()) : /^#ob-004b22b2$/i.test(h))) && !(RIV_LIVE && RIV_RX.test(h.toLowerCase())) && !(PV_LIVE && PV_RX.test(h.toLowerCase())) && !(CD_ON && CD_RX.test(h.toLowerCase()))) code = h.slice(1).toUpperCase();  const j = JSON.parse(sessionStorage.getItem('tp_mp') || 'null'); if (!code && j && /^[A-Z0-9]{1,10}$/.test(j.code)) { code = j.code; quiet = true; }  } catch (e) {}
    if (MP_HASH_STRIP && code && !quiet && !(MP_SHARE && window.__mpRoom) && location.hash === window.__mpHash) try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} 
    if (code && (WSURL || MP_CONNECT_FIRST)) { const go = () => { if (!$('#boot.home') || document.getElementById('intro')) { setTimeout(go, 300); return; } join(code, quiet); }; if (MP_REFRESH_COVER && quiet && window.__mpRejoin && TO_HOME && !ROUND.auto) window.__mpJoinNow = () => join(code, quiet); else go(); } }  
  function hit(o = {}) { 
    if (!S.mine && !S.shootAs) return false; if (o.at) { setupShot(o.at.u, o.at.v, o.at.lie); } if (MP_TURN_SLICE && CJ.g) caddieSync(); 
    const ps = pStar(); G.lastSwing = { pts: [], curveDeg: o.curve || 0, q: 1, wob: { rms: .5, word: 'smooth' } }; launch({ p: ps * (o.p || 1), ratio: TEMPO * (o.tempo || 1), curveDeg: o.curve || 0 }); return !!G.shot; }
  function skipFlight() {  const R = G.shot; if (G.view !== 'flight' || !R) return false; R.t = 1; R.phase = 'roll'; R.squash = 0; R.rollT = 1e9; return true; }
  window.__MP = { S, K, join, leave, send, autoHit, hit, skipFlight, card: R => CARD.show(R), pars: id => { const C = COURSE_DEF[id]; return (C.list || (C.list = C.holes())).map(h => h.par); },  get room() { return S.room; }, can: CAN, kick: () => ({ shown: KICK.shown }), link: () => LOBBY.link(), pinSeed: () => S.room ? pinSeed() : null, stats: () => ({ ...S.stats, lastMiss: S.lastMiss }) };
  return { frame, pre: () => CHAT.pre(), get on() { return S.inRound; }, parText() { if (!S.inRound || !S.room) return null; const p = pl(S.turn) || me(); return p ? toPar(p) : null; } }; 
})(); } catch (e) { console.error('[MP] init failed', e); MPX = null; }
};
__SP.$2562bc23 = () => { window.__CW = { sliceRun(u, v, l) { caddieCancel(); HUD_HOLD++; if (F3.lazy) PL_LAZY++; WSNAP = { ...G.wind }; const g = setupShotG(u, v, l), st = []; let t = performance.now(); try { while (!g.next().done) { const t2 = performance.now(); st.push(t2 - t); t = t2; } st.push(performance.now() - t); } finally { WSNAP = null; HUD_HOLD--; const t3 = performance.now(); cjLazyEnd(); updateHUD(); __CW.hudMs = performance.now() - t3; } return st; }, pickClub: () => pickClub(), setClub: i => setClub(i), get cErr() { return caddieCarry.err; }, get pcTr() { return punchClubG.tr; }, plCarry, plWind, PL, autoMode: () => autoMode(), get pcErr() { return punchClubG.err; }, flags: () => ({ CLUB_WIND, PUNCH_CLUB }) };
};
 __SP.$b9401a93 = () => { window.__G = G;
};
__SP.$d555eb4f = () => { window.__SND = SND;
};
__SP.$d5f4d3b8 = () => { window.__SNDT = { launch: sw => launch(sw), fly: dt => updateFlight(dt), setupShot: (u, v, l) => setupShot(u, v, l), setMode: m => setMode(m), pStar: () => pStar(), get TEMPO() { return TEMPO; }, get menu() { return MENU.on; }, get boot() { return BOOT.on; } };
};
 __SP.$80f87c9d = () => { window.__TR = { get wet() { return TT.wet; }, get red() { return TT.red; }, dirty: () => { tracerDirty = true; } };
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
