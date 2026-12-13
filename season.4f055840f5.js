/* SEASON (Neil 12 Dec, v927): the Tee Party Tour. Five events (one per course, two days each, the days' scores added), the other ten golfers as the field,
   TPTV's booth (Chip Doyle and Fern Birdwell) before each day, Fern's interview after each event, a money list, a Trophy Room that keeps every season.
   Loaded only for Neil: the #season-n31l link sets tp_season_on on the device (#season-off takes it off); without it this file is never fetched.
   Everything lives in an IIFE: no page globals (window.SEASON is a handle for tests). Saved on the device (localStorage tp_season), no account.
   It drives the game only through what's already there: the course cards and Play on the home screen, the round card (showRoundCard), the HUD's pink
   score box (MPX.parText / hudPar), the fly-over card (#flyUI) and the home screen coming back (#boot). Kill switch: the link flag, or SEASON_ON = false. */
(function () {
'use strict';
const SEASON_ON = true; if (!SEASON_ON) return;
/* the art, from the season design canvas: the event trophies, the Peach Underwear, the Tee Party Cup; Chip and Fern (rigged: .hd head bob, .lid blink, .br brows, .mRest / .mTalk mouth frames) */
const SA = {"hunt": {"vb": "0 0 96 120", "g": "<path d=\"M20 26 q-16 0 -14 15 q2 13 18 16 M76 26 q16 0 14 15 q-2 13 -18 16\" fill=\"none\" stroke=\"#1d2a1a\" stroke-width=\"4\" stroke-linecap=\"round\"/><path d=\"M18 18 h60 v10 q0 38 -30 44 q-30 -6 -30 -44z\" fill=\"#dfe6ea\" stroke=\"#1d2a1a\" stroke-width=\"4\" stroke-linejoin=\"round\"/><path d=\"M64 24 q2 30 -12 46 q24 -8 24 -42 v-4z\" fill=\"#c3ccd2\"/><path d=\"M28 26 q0 22 10 36\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3.5\" stroke-linecap=\"round\" opacity=\".8\"/><g transform=\"translate(48 43) scale(1.15)\"><path d=\"M0 -12 L2.5 -6 L5.5 -7.5 L4.5 -1.5 L9 -4 L8 0 L11 1 L6 5 L7 7.5 L1 6.5 L1 11 L-1 11 L-1 6.5 L-7 7.5 L-6 5 L-11 1 L-8 0 L-9 -4 L-4.5 -1.5 L-5.5 -7.5 L-2.5 -6 Z\" fill=\"#d52b1e\" stroke=\"#1d2a1a\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/></g><ellipse cx=\"48\" cy=\"18\" rx=\"30\" ry=\"5\" fill=\"#f4f7f9\" stroke=\"#1d2a1a\" stroke-width=\"3.5\"/><ellipse cx=\"48\" cy=\"18.5\" rx=\"23\" ry=\"2.2\" fill=\"#9aa7ae\"/><path d=\"M41 71 h14 v12 h-14z\" fill=\"#b9c4ca\" stroke=\"#1d2a1a\" stroke-width=\"3.5\" stroke-linejoin=\"round\"/><ellipse cx=\"48\" cy=\"85\" rx=\"13\" ry=\"4\" fill=\"#dfe6ea\" stroke=\"#1d2a1a\" stroke-width=\"3\"/><rect x=\"22\" y=\"88\" width=\"52\" height=\"27\" rx=\"5\" fill=\"#0b3152\" stroke=\"#1d2a1a\" stroke-width=\"4\"/><path d=\"M24 93 h48\" stroke=\"#c8102e\" stroke-width=\"3\"/><rect x=\"32\" y=\"98\" width=\"32\" height=\"10\" rx=\"2\" fill=\"#ffd23f\" stroke=\"#1d2a1a\" stroke-width=\"2\"/>"}, "osler": {"vb": "0 0 96 120", "g": "<ellipse cx=\"48\" cy=\"50\" rx=\"40\" ry=\"22\" fill=\"#1d2a1a\"/><path d=\"M8 50 q40 34 80 0\" fill=\"#fffaf0\" stroke=\"#1d2a1a\" stroke-width=\"4\"/><path d=\"M14 48 q34 -40 68 0 z\" fill=\"#fffaf0\" stroke=\"#1d2a1a\" stroke-width=\"4\"/><path d=\"M48 18 v34 M30 28 l8 22 M66 28 l-8 22 M22 42 h52\" stroke=\"#1d2a1a\" stroke-width=\"3\"/><circle cx=\"8\" cy=\"40\" r=\"6\" fill=\"#fffaf0\" stroke=\"#1d2a1a\" stroke-width=\"3\"/><path d=\"M40 70 h16 v16 h-16z\" fill=\"#1d2a1a\"/><rect x=\"20\" y=\"86\" width=\"56\" height=\"28\" rx=\"5\" fill=\"#fffaf0\" stroke=\"#1d2a1a\" stroke-width=\"4\"/><rect x=\"32\" y=\"94\" width=\"32\" height=\"10\" rx=\"2\" fill=\"#1d2a1a\"/>"}, "pinevalley": {"vb": "0 0 120 150", "g": "<path d=\"M30 32 q-22 -2 -20 18 q2 18 26 22 M90 32 q22 -2 20 18 q-2 18 -26 22\" fill=\"none\" stroke=\"#1d2a1a\" stroke-width=\"4.5\" stroke-linecap=\"round\"/><path d=\"M26 26 h68 v10 q0 46 -34 52 q-34 -6 -34 -52z\" fill=\"#ffd23f\" stroke=\"#1d2a1a\" stroke-width=\"4.5\" stroke-linejoin=\"round\"/><path d=\"M78 42 q2 32 -16 45 q30 -10 30 -50z\" fill=\"#e8ad1e\"/><path d=\"M27.5 31 h65 v8 h-65z\" fill=\"#8a1c33\" stroke=\"#1d2a1a\" stroke-width=\"2.5\"/><path d=\"M36 44 q2 24 12 38\" fill=\"none\" stroke=\"#fff\" stroke-width=\"4\" stroke-linecap=\"round\" opacity=\".75\"/><path d=\"M60 44 l9 12 h-5 l9 11 h-5.5 l8 10 h-31 l8 -10 h-5.5 l9 -11 h-5z\" fill=\"#2f7a34\" stroke=\"#1d2a1a\" stroke-width=\"2.4\" stroke-linejoin=\"round\"/><path d=\"M57 77 h6 v6 h-6z\" fill=\"#7a4a2a\" stroke=\"#1d2a1a\" stroke-width=\"2\"/><ellipse cx=\"60\" cy=\"26\" rx=\"34\" ry=\"6\" fill=\"#ffe27a\" stroke=\"#1d2a1a\" stroke-width=\"4\"/><ellipse cx=\"60\" cy=\"26.5\" rx=\"27\" ry=\"2.6\" fill=\"#b9800f\"/><path d=\"M60 4 v4\" stroke=\"#1d2a1a\" stroke-width=\"2.5\" stroke-linecap=\"round\"/><ellipse cx=\"60\" cy=\"15\" rx=\"6.5\" ry=\"8.5\" fill=\"#b9800f\" stroke=\"#1d2a1a\" stroke-width=\"3\"/><path d=\"M55 11 l5 3 5 -3 M54.5 16.5 l5.5 3 5.5 -3\" fill=\"none\" stroke=\"#1d2a1a\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M52 88 h16 v15 h-16z\" fill=\"#e0b021\" stroke=\"#1d2a1a\" stroke-width=\"3.5\" stroke-linejoin=\"round\"/><ellipse cx=\"60\" cy=\"104\" rx=\"15\" ry=\"4.5\" fill=\"#ffd23f\" stroke=\"#1d2a1a\" stroke-width=\"3\"/><rect x=\"30\" y=\"108\" width=\"60\" height=\"32\" rx=\"5\" fill=\"#6a1626\" stroke=\"#1d2a1a\" stroke-width=\"4.5\"/><rect x=\"42\" y=\"117\" width=\"36\" height=\"12\" rx=\"2\" fill=\"#ffd23f\" stroke=\"#1d2a1a\" stroke-width=\"2\"/>"}, "riviera": {"vb": "0 0 96 120", "g": "<path d=\"M26 8 h44 l-6 40 q-2 14 -16 16 q-14 -2 -16 -16z\" fill=\"#d8f2e4\" stroke=\"#1d2a1a\" stroke-width=\"4\"/><path d=\"M34 16 l-3 28\" stroke=\"#fff\" stroke-width=\"4\" stroke-linecap=\"round\"/><path d=\"M45 64 h6 v22 h-6z\" fill=\"#d8f2e4\" stroke=\"#1d2a1a\" stroke-width=\"3\"/><ellipse cx=\"48\" cy=\"90\" rx=\"18\" ry=\"5\" fill=\"#d8f2e4\" stroke=\"#1d2a1a\" stroke-width=\"3\"/><rect x=\"22\" y=\"94\" width=\"52\" height=\"20\" rx=\"5\" fill=\"#1b5e3b\" stroke=\"#1d2a1a\" stroke-width=\"4\"/><text x=\"48\" y=\"109\" text-anchor=\"middle\" font-family=\"Luckiest Guy, system-ui\" font-size=\"13\" fill=\"#fffaf0\">P</text>"}, "augusta": {"vb": "0 0 96 120", "g": "<path d=\"M48 22 q30 0 30 30 q0 30 -30 32 q-30 -2 -30 -32 q0 -30 30 -30z\" fill=\"#ffb38a\" stroke=\"#1d2a1a\" stroke-width=\"4\"/><path d=\"M48 24 q-8 26 0 58\" fill=\"none\" stroke=\"#e8855a\" stroke-width=\"3\"/><path d=\"M48 22 q-2 -10 4 -14\" stroke=\"#1d2a1a\" stroke-width=\"3.5\" fill=\"none\"/><path d=\"M52 12 q14 -8 20 4 q-12 6 -20 -4z\" fill=\"#5cb043\" stroke=\"#1d2a1a\" stroke-width=\"2.5\"/><path d=\"M34 40 q-4 12 2 22\" stroke=\"#fff\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\" opacity=\".8\"/><rect x=\"20\" y=\"88\" width=\"56\" height=\"26\" rx=\"5\" fill=\"#1f6b3a\" stroke=\"#1d2a1a\" stroke-width=\"4\"/><rect x=\"32\" y=\"95\" width=\"32\" height=\"10\" rx=\"2\" fill=\"#ffd23f\" stroke=\"#1d2a1a\" stroke-width=\"2\"/>"}, "undies": {"vb": "0 0 104 104", "g": "<path d=\"M-4 16 Q52 26 108 16\" fill=\"none\" stroke=\"#1d2a1a\" stroke-width=\"2.5\"/><path d=\"M20 22 L84 22 L90 84 Q72 90 56 84 L52 58 L48 84 Q32 90 14 84 Z\" fill=\"#ffb38a\" stroke=\"#1d2a1a\" stroke-width=\"3.5\" stroke-linejoin=\"round\"/><path d=\"M19 22 h66 v12 h-66z\" fill=\"#1f6b3a\" stroke=\"#1d2a1a\" stroke-width=\"3\" stroke-linejoin=\"round\"/><text x=\"52\" y=\"31.5\" text-anchor=\"middle\" font-family=\"Luckiest Guy, system-ui\" font-size=\"8.5\" letter-spacing=\".6\" fill=\"#ffd23f\">PEACH</text><path d=\"M52 34 v22\" stroke=\"#1d2a1a\" stroke-width=\"2.5\"/><path d=\"M45 38 q-2 8 4 12\" stroke=\"#1d2a1a\" stroke-width=\"2\" fill=\"none\" opacity=\".5\"/><path d=\"M16 76 Q31 81 47 77 M57 77 Q73 81 88 76\" stroke=\"#1d2a1a\" stroke-width=\"2\" fill=\"none\" opacity=\".45\"/><g stroke=\"#1d2a1a\" stroke-width=\"1.6\"><circle cx=\"30\" cy=\"46\" r=\"5\" fill=\"#ff7f50\"/><circle cx=\"72\" cy=\"44\" r=\"5\" fill=\"#ff7f50\"/><circle cx=\"24\" cy=\"66\" r=\"5\" fill=\"#ff7f50\"/><circle cx=\"40\" cy=\"62\" r=\"4.4\" fill=\"#ff7f50\"/><circle cx=\"66\" cy=\"64\" r=\"5\" fill=\"#ff7f50\"/><circle cx=\"80\" cy=\"66\" r=\"4.4\" fill=\"#ff7f50\"/></g><g fill=\"#5cb043\" stroke=\"#1d2a1a\" stroke-width=\"1.2\"><path d=\"M31 41 q4 -4 7 -1 q-4 3 -7 1z\"/><path d=\"M73 39 q4 -4 7 -1 q-4 3 -7 1z\"/><path d=\"M25 61 q4 -4 7 -1 q-4 3 -7 1z\"/><path d=\"M41 57.5 q3.5 -3.5 6 -1 q-3.5 2.6 -6 1z\"/><path d=\"M67 59 q4 -4 7 -1 q-4 3 -7 1z\"/><path d=\"M81 61.5 q3.5 -3.5 6 -1 q-3.5 2.6 -6 1z\"/></g><g fill=\"#c98a4a\" stroke=\"#1d2a1a\" stroke-width=\"2\" stroke-linejoin=\"round\"><path d=\"M26 10 h6 l-1 18 h-4z\"/><path d=\"M72 10 h6 l-1 18 h-4z\"/></g>"}, "cup": {"vb": "-100 -12 200 238", "g": "<g fill=\"#ffd23f\" stroke=\"#1d2a1a\" stroke-width=\"2\" stroke-linejoin=\"round\"><path d=\"M-82 18 l3 -9 3 9 9 3 -9 3 -3 9 -3 -9 -9 -3z\"/><path d=\"M80 2 l2.5 -7 2.5 7 7 2.5 -7 2.5 -2.5 7 -2.5 -7 -7 -2.5z\"/><path d=\"M88 118 l2 -6 2 6 6 2 -6 2 -2 6 -2 -6 -6 -2z\"/><path d=\"M-90 140 l2 -6 2 6 6 2 -6 2 -2 6 -2 -6 -6 -2z\"/></g><path d=\"M-44 98 l-12 44 9 -5 6 9 11 -46z\" fill=\"#ff5fa2\" stroke=\"#1d2a1a\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M44 98 l12 44 -9 -5 -6 9 -11 -46z\" fill=\"#9fd8ff\" stroke=\"#1d2a1a\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M-54 50 C-94 40 -98 100 -38 104\" fill=\"none\" stroke=\"#1d2a1a\" stroke-width=\"15\" stroke-linecap=\"round\"/><path d=\"M-54 50 C-94 40 -98 100 -38 104\" fill=\"none\" stroke=\"#ffd23f\" stroke-width=\"7.5\" stroke-linecap=\"round\"/><path d=\"M54 50 C94 40 98 100 38 104\" fill=\"none\" stroke=\"#1d2a1a\" stroke-width=\"15\" stroke-linecap=\"round\"/><path d=\"M54 50 C94 40 98 100 38 104\" fill=\"none\" stroke=\"#e8ad1e\" stroke-width=\"7.5\" stroke-linecap=\"round\"/><path d=\"M-60 40 C-60 102 -30 130 0 132 C30 130 60 102 60 40 Z\" fill=\"#ffd23f\" stroke=\"#1d2a1a\" stroke-width=\"4.5\" stroke-linejoin=\"round\"/><path d=\"M24 46 C46 58 50 100 20 126 C44 116 57 88 57 46 Z\" fill=\"#e8ad1e\"/><path d=\"M-56 62 C-20 74 20 74 56 62 L53 86 C18 97 -18 97 -53 86 Z\" fill=\"#ff5fa2\" stroke=\"#1d2a1a\" stroke-width=\"3.5\" stroke-linejoin=\"round\"/><text x=\"0\" y=\"85\" text-anchor=\"middle\" font-family=\"Luckiest Guy, system-ui\" font-size=\"15\" letter-spacing=\".5\" fill=\"#fffaf0\" stroke=\"#1d2a1a\" stroke-width=\"3\" paint-order=\"stroke\">TEE PARTY</text><path d=\"M0 98 l4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1z\" fill=\"#fffaf0\" stroke=\"#1d2a1a\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/><path d=\"M-46 52 C-46 76 -38 96 -22 112\" fill=\"none\" stroke=\"#fff\" stroke-width=\"6\" stroke-linecap=\"round\" opacity=\".75\"/><circle cx=\"-30\" cy=\"117\" r=\"3\" fill=\"#fff\" opacity=\".75\"/><ellipse cx=\"0\" cy=\"40\" rx=\"60\" ry=\"11\" fill=\"#ffe27a\" stroke=\"#1d2a1a\" stroke-width=\"4.5\"/><ellipse cx=\"0\" cy=\"41\" rx=\"50\" ry=\"6.5\" fill=\"#b9800f\"/><path d=\"M-3 41 L-2.2 20 H2.2 L3 41 Z\" fill=\"#fffaf0\" stroke=\"#1d2a1a\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/><path d=\"M-7 20 h14\" stroke=\"#1d2a1a\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"0\" cy=\"8\" r=\"11\" fill=\"#fffaf0\" stroke=\"#1d2a1a\" stroke-width=\"3\"/><g fill=\"#c9c2b0\"><circle cx=\"-4\" cy=\"5\" r=\"1.6\"/><circle cx=\"2\" cy=\"3\" r=\"1.6\"/><circle cx=\"5\" cy=\"9\" r=\"1.6\"/><circle cx=\"-2\" cy=\"11\" r=\"1.6\"/></g><path d=\"M-9 130 h18 v12 h-18z\" fill=\"#e8ad1e\" stroke=\"#1d2a1a\" stroke-width=\"3.5\" stroke-linejoin=\"round\"/><ellipse cx=\"0\" cy=\"148\" rx=\"17\" ry=\"8\" fill=\"#ffd23f\" stroke=\"#1d2a1a\" stroke-width=\"3.5\"/><path d=\"M-32 174 C-18 168 -12 160 -8 154 H8 C12 160 18 168 32 174 Z\" fill=\"#ffd23f\" stroke=\"#1d2a1a\" stroke-width=\"3.5\" stroke-linejoin=\"round\"/><rect x=\"-46\" y=\"174\" width=\"92\" height=\"24\" rx=\"4\" fill=\"#7a4a2a\" stroke=\"#1d2a1a\" stroke-width=\"4\"/><rect x=\"-33\" y=\"179\" width=\"66\" height=\"14\" rx=\"2.5\" fill=\"#ffd23f\" stroke=\"#1d2a1a\" stroke-width=\"2\"/><text x=\"0\" y=\"190.5\" text-anchor=\"middle\" font-family=\"Luckiest Guy, system-ui\" font-size=\"10\" letter-spacing=\".4\" fill=\"#1d2a1a\">SEASON 1</text><rect x=\"-60\" y=\"198\" width=\"120\" height=\"26\" rx=\"5\" fill=\"#1f6b3a\" stroke=\"#1d2a1a\" stroke-width=\"4\"/><text x=\"0\" y=\"216\" text-anchor=\"middle\" font-family=\"Luckiest Guy, system-ui\" font-size=\"12\" letter-spacing=\".6\" fill=\"#ffd23f\">NEIL</text>"}, "pinecup": {"vb": "0 0 120 150", "g": "<path d=\"M24 22 h72 v18 q0 46 -36 52 q-36 -6 -36 -52z\" fill=\"#ffd23f\" stroke=\"#1d2a1a\" stroke-width=\"4\"/><path d=\"M24 34 q-20 0 -18 18 q2 18 26 22 M96 34 q20 0 18 18 q-2 18 -26 22\" fill=\"none\" stroke=\"#1d2a1a\" stroke-width=\"4\"/><path d=\"M36 30 q2 30 14 44\" fill=\"none\" stroke=\"#fff\" stroke-width=\"4\" stroke-linecap=\"round\" opacity=\".7\"/><path d=\"M52 92 h16 v16 h-16z\" fill=\"#e0b021\" stroke=\"#1d2a1a\" stroke-width=\"3.5\"/><rect x=\"30\" y=\"108\" width=\"60\" height=\"30\" rx=\"5\" fill=\"#6a1626\" stroke=\"#1d2a1a\" stroke-width=\"4\"/><rect x=\"42\" y=\"116\" width=\"36\" height=\"12\" rx=\"2\" fill=\"#ffd23f\" stroke=\"#1d2a1a\" stroke-width=\"2\"/><path d=\"M60 30 l5 10 11 1 -8 7 3 11 -11 -6 -11 6 3 -11 -8 -7 11 -1z\" fill=\"#fffaf0\" stroke=\"#1d2a1a\" stroke-width=\"2\"/>"}};
const SA_CHIP = () => '<path d="M-74 124 Q-74 70 -30 60 L30 60 Q74 70 74 124 Z" fill="#2a4a7a" stroke="#1d2a1a" stroke-width="3.5" stroke-linejoin="round"/><path d="M-52 92 q4 14 2 32 M52 92 q-4 14 -2 32" stroke="#1d2a1a" stroke-width="2.5" fill="none" opacity=".45"/><path d="M-22 60 L0 98 L22 60 Z" fill="#fffaf0" stroke="#1d2a1a" stroke-width="3" stroke-linejoin="round"/><path d="M-7 66 L7 66 L10 100 L0 112 L-10 100 Z" fill="#c41f62" stroke="#1d2a1a" stroke-width="2.5" stroke-linejoin="round"/><path d="M-8 78 l16 -6 M-9 90 l18 -6 M-8 102 l14 -5" stroke="#ffd23f" stroke-width="2.6"/><path d="M-6 60 h12 l-2 8 h-8z" fill="#c41f62" stroke="#1d2a1a" stroke-width="2.5" stroke-linejoin="round"/><path d="M-24 59 L-34 76 L-22 82 L-30 90 L-8 118 M24 59 L34 76 L22 82 L30 90 L8 118" fill="#1f3a63" stroke="#1d2a1a" stroke-width="3" stroke-linejoin="round"/><path d="M-58 90 h18 v6 h-18z" fill="#1f3a63" stroke="#1d2a1a" stroke-width="2.5"/><path d="M-56 90 l4 -10 5 6 4 -8 3 12z" fill="#ffd23f" stroke="#1d2a1a" stroke-width="2" stroke-linejoin="round"/><g transform="translate(46 80) rotate(-8)"><rect x="-11" y="-6" width="22" height="12" rx="3" fill="#ffd23f" stroke="#1d2a1a" stroke-width="2"/><text x="0" y="3.6" text-anchor="middle" font-family="Luckiest Guy, system-ui" font-size="7.5" fill="#1d2a1a">TPTV</text></g><path d="M-14 36 h28 v26 q-14 8 -28 0z" fill="#e8b48c" stroke="#1d2a1a" stroke-width="3" stroke-linejoin="round"/><g class="hd" style="transform-origin:0px 40px"><ellipse cx="-41" cy="-2" rx="9" ry="12" fill="#efbb92" stroke="#1d2a1a" stroke-width="3"/><path d="M-43 -8 q-4 6 0 12" stroke="#1d2a1a" stroke-width="2" fill="none" opacity=".6"/><ellipse cx="41" cy="-2" rx="9" ry="12" fill="#efbb92" stroke="#1d2a1a" stroke-width="3"/><path d="M43 -8 q4 6 0 12" stroke="#1d2a1a" stroke-width="2" fill="none" opacity=".6"/><path d="M0 -58 C26 -58 40 -40 40 -12 C40 14 34 32 22 40 C14 46 -14 46 -22 40 C-34 32 -40 14 -40 -12 C-40 -40 -26 -58 0 -58 Z" fill="#f2c39c" stroke="#1d2a1a" stroke-width="3.5"/><ellipse cx="-14" cy="-44" rx="12" ry="6" fill="#fff" opacity=".55" transform="rotate(-18 -14 -44)"/><path d="M-12 -57 q2 -5 6 -1 M0 -58 q3 -6 6 0" stroke="#1d2a1a" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-40 -2 q-6 -8 -2 -16 q-6 -8 2 -16 q0 -8 10 -10 q-4 8 2 12 q-6 6 -2 14 q-6 6 -4 14z" fill="#e4e4e4" stroke="#1d2a1a" stroke-width="2.5" stroke-linejoin="round"/><path d="M40 -2 q6 -8 2 -16 q6 -8 -2 -16 q0 -8 -10 -10 q4 8 -2 12 q6 6 2 14 q6 6 4 14z" fill="#e4e4e4" stroke="#1d2a1a" stroke-width="2.5" stroke-linejoin="round"/><g class="br"><path d="M-29 -22 q8 -9 19 -4 M10 -26 q11 -5 19 4" stroke="#1d2a1a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-29 -22 q8 -9 19 -4 M10 -26 q11 -5 19 4" stroke="#e4e4e4" stroke-width="3.5" fill="none" stroke-linecap="round"/></g><circle cx="-16" cy="-11" r="5" fill="#fff" stroke="#1d2a1a" stroke-width="2"/><circle cx="16" cy="-11" r="5" fill="#fff" stroke="#1d2a1a" stroke-width="2"/><circle cx="-15" cy="-10" r="2.8" fill="#1d2a1a"/><circle cx="17" cy="-10" r="2.8" fill="#1d2a1a"/><g fill="#f2c39c" stroke="#1d2a1a" stroke-width="2"><ellipse class="lid" cx="-16" cy="-11" rx="6" ry="6"/><ellipse class="lid" cx="16" cy="-11" rx="6" ry="6"/></g><path d="M-28 -6 h24 a12 9 0 0 1 -24 0z M4 -6 h24 a12 9 0 0 1 -24 0z" fill="#bfe6ff" fill-opacity=".55" stroke="#1d2a1a" stroke-width="2.8" stroke-linejoin="round"/><path d="M-4 -5 q4 -3 8 0" stroke="#1d2a1a" stroke-width="2.5" fill="none"/><path d="M-28 -6 l-12 -4 M28 -6 l12 -4" stroke="#1d2a1a" stroke-width="2.5"/><circle cx="-27" cy="14" r="7" fill="#ff8a8a" opacity=".45"/><circle cx="27" cy="14" r="7" fill="#ff8a8a" opacity=".45"/><g class="mRest"><path d="M-15 27 q15 20 30 0 q-15 6 -30 0z" fill="#7a2030" stroke="#1d2a1a" stroke-width="3" stroke-linejoin="round"/><path d="M-8 33 q8 6 16 0 q-8 6 -16 0z" fill="#ff8a9a"/></g><g class="mTalk"><g class="fr fr1"><path d="M-13 29 q13 8 26 0 q-13 3 -26 0z" fill="#7a2030" stroke="#1d2a1a" stroke-width="3" stroke-linejoin="round"/></g><g class="fr fr2"><path d="M-15 27 q15 26 30 0 q-15 6 -30 0z" fill="#7a2030" stroke="#1d2a1a" stroke-width="3" stroke-linejoin="round"/><path d="M-8 36 q8 7 16 0 q-8 6 -16 0z" fill="#ff8a9a"/></g><g class="fr fr3"><path d="M-14 28 q14 15 28 0 q-14 4 -28 0z" fill="#7a2030" stroke="#1d2a1a" stroke-width="3" stroke-linejoin="round"/></g></g><path d="M-7 2 q-9 10 -3 16 q10 5 20 0 q6 -6 -3 -16 q-7 -4 -14 0z" fill="#f0a98a" stroke="#1d2a1a" stroke-width="3" stroke-linejoin="round"/><ellipse cx="-3" cy="8" rx="3" ry="2" fill="#fff" opacity=".6"/><path d="M-30 25 q-4 -10 6 -10 q4 -8 12 -4 q6 -6 12 0 q6 -6 12 0 q8 -4 12 4 q10 0 6 10 q-8 -4 -14 2 q-6 -6 -16 -2 q-10 -4 -16 2 q-6 -6 -14 -2z" fill="#e4e4e4" stroke="#1d2a1a" stroke-width="3" stroke-linejoin="round"/><path d="M-44 -6 C-44 -66 44 -66 44 -6" stroke="#1d2a1a" stroke-width="6.5" fill="none"/><path d="M-44 -6 C-44 -66 44 -66 44 -6" stroke="#3a3a3a" stroke-width="2.5" fill="none"/><rect x="-53" y="-16" width="15" height="26" rx="6" fill="#1d2a1a"/><rect x="38" y="-16" width="15" height="26" rx="6" fill="#1d2a1a"/><circle cx="-46" cy="-3" r="3" fill="#c41f62"/><path d="M-47 8 Q-44 30 -20 28" stroke="#1d2a1a" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="-24" y="23" width="10" height="9" rx="4" fill="#1d2a1a"/></g>';
const SA_FERN = (hs, mic) => '<g class="hd" style="transform-origin:0px 42px"><path d="M-40 -14 C-50 -64 50 -64 40 -14 L44 30 Q48 44 36 46 Q20 50 0 46 Q-20 50 -36 46 Q-48 44 -44 30 Z" fill="#a8461f" stroke="#1d2a1a" stroke-width="3.5" stroke-linejoin="round"/></g><path d="M-70 124 Q-70 72 -28 62 L28 62 Q70 72 70 124 Z" fill="#ff9a6b" stroke="#1d2a1a" stroke-width="3.5" stroke-linejoin="round"/><path d="M-18 62 Q0 92 18 62 Z" fill="#fffaf0" stroke="#1d2a1a" stroke-width="3" stroke-linejoin="round"/><path d="M-22 61 L-32 80 L-20 84 L-6 120 M22 61 L32 80 L20 84 L6 120" fill="#f07e4c" stroke="#1d2a1a" stroke-width="3" stroke-linejoin="round"/><circle cx="0" cy="98" r="3" fill="#fffaf0" stroke="#1d2a1a" stroke-width="2"/><circle cx="0" cy="110" r="3" fill="#fffaf0" stroke="#1d2a1a" stroke-width="2"/><g transform="translate(-44 86) rotate(10)"><path d="M0 -8 l6 0 l-3 16z" fill="#fffaf0" stroke="#1d2a1a" stroke-width="2" stroke-linejoin="round"/><circle cx="3" cy="-10" r="5" fill="#fffaf0" stroke="#1d2a1a" stroke-width="2"/></g><path d="M-11 38 h22 v26 q-11 8 -22 0z" fill="#ebb58f" stroke="#1d2a1a" stroke-width="3" stroke-linejoin="round"/><path d="M-6 66 q6 6 12 0" stroke="#ffd23f" stroke-width="2.5" fill="none"/><circle cx="0" cy="70" r="3" fill="#ffd23f" stroke="#1d2a1a" stroke-width="1.6"/><g class="hd" style="transform-origin:0px 42px"><path d="M0 -50 C24 -50 36 -32 36 -6 C36 18 26 38 0 42 C-26 38 -36 18 -36 -6 C-36 -32 -24 -50 0 -50 Z" fill="#f4c7a4" stroke="#1d2a1a" stroke-width="3.5"/><circle cx="-35" cy="10" r="4.5" fill="#ffd23f" stroke="#1d2a1a" stroke-width="2"/><circle cx="35" cy="10" r="4.5" fill="#ffd23f" stroke="#1d2a1a" stroke-width="2"/><path d="M-38 -4 C-40 -46 -14 -58 6 -54 C30 -52 42 -34 38 -4 C32 -18 24 -24 18 -26 C12 -18 0 -16 -10 -22 C-16 -16 -26 -12 -38 -4 Z" fill="#b5532a" stroke="#1d2a1a" stroke-width="3" stroke-linejoin="round"/><path d="M-24 -34 q10 -12 26 -12 M16 -40 q10 4 14 12" stroke="#d9773f" stroke-width="3" fill="none" stroke-linecap="round"/><g transform="translate(30 -34) rotate(35)"><path d="M-3 -10 h6 l-1 16 l-2 4 l-2 -4z" fill="#ff5fa2" stroke="#1d2a1a" stroke-width="2" stroke-linejoin="round"/><ellipse cx="0" cy="-10" rx="6" ry="2.6" fill="#ff5fa2" stroke="#1d2a1a" stroke-width="2"/></g><g class="br"><path d="M-23 -16 q7 -6 14 -2 M9 -18 q7 -4 14 2" stroke="#7a3016" stroke-width="3.2" fill="none" stroke-linecap="round"/></g><ellipse cx="-14" cy="-4" rx="5" ry="6.5" fill="#fff" stroke="#1d2a1a" stroke-width="2"/><ellipse cx="14" cy="-4" rx="5" ry="6.5" fill="#fff" stroke="#1d2a1a" stroke-width="2"/><circle cx="-13" cy="-3" r="3.4" fill="#1d2a1a"/><circle cx="15" cy="-3" r="3.4" fill="#1d2a1a"/><circle cx="-12" cy="-4.5" r="1.1" fill="#fff"/><circle cx="16" cy="-4.5" r="1.1" fill="#fff"/><g fill="#f4c7a4" stroke="#1d2a1a" stroke-width="2"><ellipse class="lid" cx="-14" cy="-4" rx="6.2" ry="7.5"/><ellipse class="lid" cx="14" cy="-4" rx="6.2" ry="7.5"/></g><path d="M-20 -8 l-4 -3 M-19 -10 l-3 -4 M20 -8 l4 -3 M19 -10 l3 -4" stroke="#1d2a1a" stroke-width="2" stroke-linecap="round"/><path d="M-2 4 q-3 7 1 9 q3 1 5 -1" stroke="#1d2a1a" stroke-width="2.5" fill="none" stroke-linecap="round"/><g fill="#c9783f"><circle cx="-22" cy="8" r="1.7"/><circle cx="-17" cy="11" r="1.7"/><circle cx="-24" cy="13" r="1.7"/><circle cx="-12" cy="9" r="1.4"/><circle cx="22" cy="8" r="1.7"/><circle cx="17" cy="11" r="1.7"/><circle cx="24" cy="13" r="1.7"/><circle cx="12" cy="9" r="1.4"/></g><circle cx="-24" cy="16" r="6" fill="#ff8a8a" opacity=".4"/><circle cx="24" cy="16" r="6" fill="#ff8a8a" opacity=".4"/><g class="mRest"><path d="M-14 20 Q0 38 14 20 Q0 24 -14 20 Z" fill="#7a2030" stroke="#1d2a1a" stroke-width="3" stroke-linejoin="round"/><path d="M-11 21 Q0 25 11 21 L10 25 Q0 28 -10 25 Z" fill="#fff"/></g><g class="mTalk"><g class="fr fr1"><path d="M-11 22 Q0 30 11 22 Q0 25 -11 22Z" fill="#7a2030" stroke="#1d2a1a" stroke-width="3" stroke-linejoin="round"/></g><g class="fr fr2"><path d="M-13 20 Q0 42 13 20 Q0 24 -13 20Z" fill="#7a2030" stroke="#1d2a1a" stroke-width="3" stroke-linejoin="round"/><path d="M-10 21 Q0 25 10 21 L9 25 Q0 28 -9 25 Z" fill="#fff"/></g><g class="fr fr3"><path d="M-12 21 Q0 34 12 21 Q0 24 -12 21Z" fill="#7a2030" stroke="#1d2a1a" stroke-width="3" stroke-linejoin="round"/></g></g>'+(hs?'<path d="M-40 -4 C-40 -66 40 -66 40 -4" stroke="#1d2a1a" stroke-width="6.5" fill="none"/><path d="M-40 -4 C-40 -66 40 -66 40 -4" stroke="#3a3a3a" stroke-width="2.5" fill="none"/><rect x="-49" y="-14" width="14" height="24" rx="6" fill="#1d2a1a"/><rect x="35" y="-14" width="14" height="24" rx="6" fill="#1d2a1a"/><circle cx="42" cy="-2" r="3" fill="#ff5fa2"/><path d="M43 8 Q40 30 18 28" stroke="#1d2a1a" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="12" y="23" width="10" height="9" rx="4" fill="#1d2a1a"/>':'')+'</g>'+(mic?'<path d="M28 98 L52 94 L84 124 L50 124 Z" fill="#ff9a6b" stroke="#1d2a1a" stroke-width="3" stroke-linejoin="round"/><path d="M40 104 L62 112" stroke="#1d2a1a" stroke-width="2" opacity=".35" stroke-linecap="round"/><path d="M27 92 L51 88 L53 96 L29 100 Z" fill="#fffaf0" stroke="#1d2a1a" stroke-width="2.6" stroke-linejoin="round"/><g class="mic"><g transform="translate(37 80) rotate(-12)"><rect x="-5" y="-46" width="10" height="56" rx="4.5" fill="#3a3a3a" stroke="#1d2a1a" stroke-width="3"/><rect x="-11.5" y="-40" width="23" height="14" rx="3.5" fill="#ffd23f" stroke="#1d2a1a" stroke-width="2.5"/><text x="0" y="-29.5" text-anchor="middle" font-family="Luckiest Guy, system-ui" font-size="7.6" fill="#1d2a1a">TPTV</text><circle cx="0" cy="-52" r="11" fill="#4a4a4a" stroke="#1d2a1a" stroke-width="3"/><path d="M-6 -56 h12 M-8 -51.5 h16 M-6 -47 h12" stroke="#888" stroke-width="1.8"/><path d="M-12 -5 Q-12 -11 -6 -11 H6 Q12 -11 12 -5 V5 Q12 11 6 11 H-6 Q-12 11 -12 5 Z" fill="#f4c7a4" stroke="#1d2a1a" stroke-width="3" stroke-linejoin="round"/><path d="M-12 -3 H4 M-12 2.5 H4 M-11 7.5 H3" stroke="#1d2a1a" stroke-width="2" stroke-linecap="round"/><path d="M-9 -10 Q-3 -16 7 -13 Q11 -10 7 -7.5 Q1 -8.5 -6 -6.5 Z" fill="#f4c7a4" stroke="#1d2a1a" stroke-width="2.4" stroke-linejoin="round"/></g></g>':'')+'';
const SA_RIGCSS = "@keyframes tpFlap{0%{opacity:1}33.33%{opacity:0}100%{opacity:0}}@keyframes tpGateA{0%{opacity:1}50%{opacity:0}100%{opacity:0}}@keyframes tpGateB{0%{opacity:0}50%{opacity:1}100%{opacity:1}}@keyframes tpBlink{0%,92%,100%{transform:scaleY(0)}95%{transform:scaleY(1)}}@keyframes tpBob{from{transform:rotate(-2deg)}to{transform:rotate(2deg) translateY(-1px)}}@keyframes tpBrow{0%,58%,100%{transform:translateY(0)}68%,84%{transform:translateY(-4px)}}@keyframes tpMic{from{transform:rotate(-3deg)}to{transform:rotate(3deg) translateY(-2px)}}.tpr .mTalk{opacity:0}.tpr .lid{transform:scaleY(0);transform-box:fill-box;transform-origin:50% 0}.tp-live .lid{animation:tpBlink 3.7s infinite}.tp-live .hd{transform-box:view-box;animation:tpBob 1.3s ease-in-out infinite alternate}.tp-live .br{animation:tpBrow 3.2s ease-in-out infinite}.tp-live .mic{transform-box:view-box;transform-origin:40px 92px;animation:tpMic 1.1s ease-in-out infinite alternate}.tp-live .mTalk .fr{animation:tpFlap .45s step-end infinite}.tp-live .mTalk .fr2{animation-delay:-.15s}.tp-live .mTalk .fr3{animation-delay:-.3s}.tp-always .mTalk{opacity:1}.tp-always .mRest{opacity:0}.tp-first .mTalk{animation:tpGateA 6s step-end infinite}.tp-first .mRest{animation:tpGateB 6s step-end infinite}.tp-second .mTalk{animation:tpGateB 6s step-end infinite}.tp-second .mRest{animation:tpGateA 6s step-end infinite}";
const K = 'tp_season', NAME_K = 'tp_rec_name', $ = s => document.querySelector(s);
const EV = [
  { cid: 'hunt', name: 'Canada Classic', club: 'Toronto Hunt', col: '#0b3152', base: -8, half: true, /* (Neil 13 Dec: -8 over its two 9-hole days; was -6) */ flag: '#c8102e', short: 'Canada' },
  { cid: 'osler', name: 'Georgian Bay Open', club: 'Osler Brook', col: '#1f5c7a', base: -5, /* (Neil 12 Dec: -5 like Coniferous) */ flag: '#ffd23f', short: 'Georgian Bay' },
  { cid: 'pinevalley', name: 'North East Cup', club: 'Coniferous Club', col: '#6a1626', base: -5, flag: '#8a1c33', pines: true, short: 'North East' },
  { cid: 'riviera', name: 'California Invitational', club: 'Palisade CC', col: '#1b5e3b', base: -7, flag: '#fffaf0', short: 'California' },
  { cid: 'augusta', name: 'The Peach', club: 'Peach National', col: '#1f6b3a', base: -9, flag: '#ffd23f', major: true, short: 'The Peach' }];
const PAY = [200000, 120000, 80000, 60000, 40000];
const FLAVOR = { hunt: 'Old trees, quick greens, and the wind off the hill', osler: 'Water on the left, water on the right, and a breeze off the bay', pinevalley: 'Burgundy flags, tall pines, and waste areas everywhere', riviera: 'Kikuyu rough, barrancas, and that ocean air', augusta: 'Azaleas, peach trees, and the biggest crowds of the year' };

/* ---------- saved state ---------- */
let S = null;
const fresh = () => ({ v: 1, name: '', who: 'neil', season: 1, ev: 0, stage: 'hub', f: null, money: {}, wins: {}, res: [], hist: [], defending: null, rep: { h: 0, s: 0, c: 0 }, asked: [], live: null, career: 0 });
function load() { try { const v = JSON.parse(localStorage.getItem(K) || 'null'); if (v && v.v === 1) return v; } catch (e) {} return null; }
function save() { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) {} }
S = load();

/* ---------- little helpers ---------- */
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pickW = (xs, ws) => { let t = ws.reduce((a, b) => a + b, 0), r = Math.random() * t; for (let i = 0; i < xs.length; i++) { r -= ws[i]; if (r < 0) return xs[i]; } return xs[xs.length - 1]; };
const tp = d => d > 0 ? '+' + d : d < 0 ? '−' + -d : 'E';
const tpTxt = d => d === 0 ? 'even par' : d < 0 ? -d + ' under' : d + ' over';
const usd = n => '$' + Math.round(n).toLocaleString('en-US');
const usdK = n => n >= 1e6 ? '$' + (Math.round(n / 1e4) / 100).toString().replace(/\.?0+$/, '') + 'M' : '$' + Math.round(n / 1000) + 'K';
const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const cleanName = n => [...String(n || '').normalize('NFC').replace(/[^\p{L}\p{N} .'\-_!&]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, 10).join('').trim(); /* the same rule as the course-record name (gm-home clean, server recName): 10 at most */
const sharedName = () => { try { return cleanName(localStorage.getItem(NAME_K) || ''); } catch (e) { return ''; } };
const roster = () => { try { return ROSTER(); } catch (e) { return Object.keys(CHARS); } };
const cname = w => (CHARS[w] && CHARS[w].name) || w;
const nm = w => w === S.who ? S.name : cname(w);
const FACE = {}; function face(w) { if (FACE[w]) return FACE[w]; let svg = ''; try { svg = AV.homeArt(AV.has(w) ? w : 'neil').replace(/ style="[^"]*"/g, ''); } catch (e) {} /* (as the other face lists do) */ try { const d = document.createElement('div'); d.innerHTML = svg; const X = new XMLSerializer(), parts = [...d.querySelectorAll(':scope > svg')].map(el => { el.setAttribute('x', 0); el.setAttribute('y', 0); el.setAttribute('width', 100); el.setAttribute('height', 100); return X.serializeToString(el); }); svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${parts.join('')}</svg>`; } catch (e) {} /* (the art is HTML markup, two layers (scene, then the head): as an image it has to be one XML svg) */ let u = null; try { u = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); } catch (e) {} return (FACE[w] = u || 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)); } /* (perf QA: a short blob: URL, not 34 KB of text per face in every screen's HTML) */
const crest = cid => (COURSE_DEF[cid] && COURSE_DEF[cid].logo) || '';
const holesOf = cid => { try { return NINE.list(cid); } catch (e) { return []; } };
const nHoles = cid => holesOf(cid).length || (cid === 'hunt' ? 9 : 18);
const parOf = cid => holesOf(cid).reduce((a, h) => a + h.par, 0) || (cid === 'hunt' ? 35 : 72);
const ev = (i = S.ev) => EV[i];
const theEv = e => (/^The /.test(e.name) ? '' : 'the ') + e.name; /* "the North East Cup", "The Peach" */
const dolIco = (w = 16, h = 16) => `<svg width="${w}" height="${h}" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.8" fill="#7fd05c" stroke="#1d2a1a" stroke-width="1.5"/><path d="M10.2 5.6q-.8-1-2.3-1-1.9 0-1.9 1.4 0 1.2 2 1.6t2 1.7q0 1.4-2 1.4-1.5 0-2.4-1.1M8 3.4v9.2" fill="none" stroke="#1d2a1a" stroke-width="1.4" stroke-linecap="round"/></svg>`; /* v951: the Money List button's $ coin */
const hopT = t => t.split('').map((ch, k) => ch === ' ' ? '<span class="gap"></span>' : `<span style="--i:${k}">${esc(ch)}</span>`).join(''); /* v951: a title's letters, each its own hop (the home title's) */
const cupIco = (w = 16, h = 18) => `<svg width="${w}" height="${h}" viewBox="0 0 16 18" aria-hidden="true"><path d="M3 1h10v4q0 6-5 7q-5-1-5-7z M6 12h4v3H6z M4 15h8v2H4z" fill="#ffd23f" stroke="#1d2a1a" stroke-width="1.5"/></svg>`;
const cupArt = (n, who, w, h) => art({ vb: SA.cup.vb, g: SA.cup.g.replace('>SEASON 1<', `>SEASON ${n}<`).replace('>NEIL<', `>${esc(nm(who).toUpperCase())}<`) }, w, h, `The Tee Party Cup, Season ${n}, ${nm(who)}`); /* engraved with the season and the money leader */
const art = (a, w, h, lbl) => `<svg role="img" aria-label="${esc(lbl)}" width="${w}" height="${h}" viewBox="${a.vb}">${a.g}</svg>`;

/* ---------- the field: each event's scores are drawn when it starts ---------- */
function drift(i) { const d = Math.min(S.season - 1, 4); return EV[i].half ? Math.round(d / 2) : d; } /* a stroke harder each season until Season 5, then it stays there (half on Hunt's 9-hole days) */
function holeSplit(s, n) { /* a day's score over its holes: some birdies and bogeys that cancel, then the day's strokes */
  const a = new Array(n).fill(0), ok = (i, d) => Math.abs(a[i] + d) <= 2;
  for (let k = rnd(1, n > 9 ? 4 : 2); k > 0; k--) { const i = rnd(0, n - 1), j = rnd(0, n - 1); if (i !== j && ok(i, 1) && ok(j, -1)) { a[i]++; a[j]--; } }
  const sg = Math.sign(s); for (let k = Math.abs(s), g = 0; k > 0 && g < 500; g++) { const i = rnd(0, n - 1); if (ok(i, sg)) { a[i] += sg; k--; } }
  return a; }
function newField() {
  const e = ev(), n = nHoles(e.cid), guess = e.base - drift(S.ev);
  const win = guess + (e.half ? pickW([-1, 0, 1], [1, 2, 1]) : pickW([-2, -1, 0, 1], [1, 3, 4, 3])); /* Chip's number is a guess: the real winning score lands near it */
  const sk = w => { const c = CHARS[w] || {}; return (c.pow || 0) + (c.acc || 0) + (c.sg || 0) + (c.putt || 0); };
  const others = roster().filter(w => w !== S.who).map(w => ({ w, k: sk(w) * .45 + Math.random() * 3 })).sort((a, b) => b.k - a.k).map(o => o.w);
  const g = {}; let t = win;
  others.forEach((w, i) => { if (i) t += e.half ? pickW([0, 1, 2], [3, 4, 1]) : pickW([0, 1, 2, 3], [3, 5, 3, 1]);
    const d1 = Math.round(t * (.35 + Math.random() * .3)) + rnd(-1, 1), d2 = t - d1;
    g[w] = { d: [holeSplit(d1, n), holeSplit(d2, n)], s: [d1, d2] }; });
  const all = [S.who, ...others].map(w => [w, Math.random()]).sort((a, b) => a[1] - b[1]).map(a => a[0]); if (all.length % 2 && all[0] === S.who) [all[0], all[1]] = [all[1], all[0]];
  S.f = { ev: S.ev, guess, win, n, par: parOf(e.cid), g, me: [null, null], po: Math.random() < .5, tee: [twos(all), null] }; save(); }
/* TEE TIMES (Neil 12 Dec): twosomes. Day 1: a random draw, you with a random partner (an odd one out goes off first, alone). Day 2: in order of Day 1, 1st and 2nd last.
   A group ahead of yours is about two thirds of a hole further round per tee time; your partner is on your hole; groups behind haven't caught up */
function twos(order) { const G = []; let i = 0; if (order.length % 2) G.push([order[i++]]); for (; i < order.length; i += 2) G.push([order[i], order[i + 1]]); return G; }
function teeDay2() { const F = S.f; if (F.tee[1]) return F.tee[1]; const ws = [S.who, ...Object.keys(F.g)], d1 = w => w === S.who ? F.me[0] : F.g[w].s[0];
  const rank = ws.map((w, i) => [w, d1(w), Math.random()]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(a => a[0]); /* best first */ const G = []; for (let i = 0; i < rank.length; i += 2) G.push(rank.slice(i, i + 2)); return (F.tee[1] = G.reverse()); }
function aheadBy(day) { const G = S.f.tee && S.f.tee[day - 1] || [], gi = w => G.findIndex(g => g.includes(w)), me = gi(S.who); return w => me < 0 || gi(w) < 0 ? 0 : Math.round((me - gi(w)) * .7); }
const sum = a => a.reduce((x, y) => x + y, 0);
/* where everyone stands. day: 1 or 2; m: holes I've finished today (n = done); my: my score today so far */
function board(day, m, my) {
  const F = S.f, n = F.n, done = m >= n, rows = []; if (day === 2 && F.me[0] != null) teeDay2(); const ah = aheadBy(day);
  for (const w in F.g) { const o = F.g[w]; const th = day === 1 && F.me[0] != null ? n : done ? n : Math.max(0, Math.min(n, m + ah(w))); /* TEE TIMES: the groups ahead are further round, the ones behind not as far */
    const d1 = day === 2 ? o.s[0] : null, today = sum(o.d[day - 1].slice(0, th)); rows.push({ w, d1, today, thru: th, tot: (d1 || 0) + today }); }
  const d1me = day === 2 ? F.me[0] : null; rows.push({ w: S.who, me: true, d1: d1me, today: my, thru: m, tot: (d1me || 0) + my });
  rows.sort((a, b) => a.tot - b.tot || (b.me ? 1 : 0) - (a.me ? 1 : 0) || b.thru - a.thru);
  rows.forEach((r, i) => { const first = rows.findIndex(x => x.tot === r.tot), tied = rows.filter(x => x.tot === r.tot).length > 1; r.pos = first + 1; r.lbl = (tied ? 'T' : '') + (first + 1); });
  return rows; }
function finalBoard() { /* after Day 2: a tie for first is a playoff (you win it or not, drawn when the event started); every other tie splits the money */
  const rows = board(2, S.f.n, S.f.me[1]); const lead = rows.filter(r => r.tot === rows[0].tot);
  if (lead.length > 1) { const me = lead.find(r => r.me), win = me && S.f.po ? me : lead.find(r => !r.me); rows.splice(rows.indexOf(win), 1); rows.unshift(win); win.playoff = true;
    rows.forEach((r, i) => { const first = rows.findIndex(x => x.tot === r.tot && x !== win); r.pos = r === win ? 1 : Math.max(2, first + 1); const tied = r !== win && rows.filter(x => x.tot === r.tot && x !== win).length > 1; r.lbl = (tied ? 'T' : '') + r.pos; }); }
  const mult = ev(S.f.ev).major ? 2 : 1; rows.forEach(r => { const grp = rows.filter(x => x.pos === r.pos), at = r.pos - 1, slots = PAY.slice(at, at + grp.length); r.pay = Math.round(slots.reduce((a, b) => a + b, 0) / grp.length / 1000) * 1000 * mult; }); /* (a split rounds to the $1,000) */
  return rows; }
function moneyRows() { const ws = [S.who, ...roster().filter(w => w !== S.who)]; return ws.map(w => ({ w, m: S.money[w] || 0, wins: S.wins[w] || 0, me: w === S.who })).sort((a, b) => b.m - a.m || (b.me ? 1 : 0) - (a.me ? 1 : 0)).map((r, i, A) => (r.pos = A.findIndex(x => x.m === r.m) + 1, r)); }
const myMoneyPos = () => moneyRows().find(r => r.me).pos;
const myMoneyLbl = (sp) => { const M = moneyRows(), me = M.find(r => r.me), t = M.filter(r => r.m === me.m).length > 1; return t ? (sp ? 'tied for ' + ord(me.pos) : 'T' + me.pos) : ord(me.pos); }; /* (QA: ties say so) */

/* ---------- the round: started from the hub, read back from the round card ---------- */
const inRoom = () => !!(window.__mpRoom || (typeof MPX !== 'undefined' && MPX && MPX.on) || (document.getElementById('mpLobby') && !document.getElementById('mpLobby').hidden));
const liveOk = () => !!(S && S.live && S.f && !S.live.done && CID === ev(S.live.ev).cid && !inRoom() && document.documentElement.classList.contains('seaRound')); /* (v944: only a round Season teed off itself) */
const myToday = () => { const H = ROUND.holes || [], P = typeof PAR_AT_CARD !== 'undefined' && PAR_AT_CARD && G.parPend, pend = P && P.n === HOLE_N && P.len === H.length; return { d: H.reduce((a, h) => a + h.strokes - h.par, 0) + (pend ? P.d : 0), m: H.length + (pend ? 1 : 0) }; };
function liveRows() { const t = myToday(); return board(S.live.day, t.m, t.d); }
const tpaT = (n, p) => { try { if (typeof tpa === 'function') tpa(n, p); } catch (e) {} }; /* v942 ANALYTICS: a few tour pings (tour_open, tour_career_start, tour_round_start / _end, tour_event_end, tour_season_end, tour_career_end) */
let seaPlay = false; /* v944 */
function play(day) {
  const e = ev(), cid = e.cid; if (inRoom() || !COURSE_DEF[cid]) { toast('That course isn\'t ready yet'); return; }
  if (!S.f || S.f.ev !== S.ev) newField();
  let nine0 = '18'; try { nine0 = NINE.get(cid); if (NINE.has(cid)) NINE.set(cid, '18'); } catch (e) {}
  S.live = { ev: S.ev, day, nine0, at: Date.now() }; S.stage = 'play' + day; save(); tpaT('tour_round_start', { season: S.season, event: ev().cid, day }); try { sessionStorage.setItem('tp_season_round', String(S.live.at)); } catch (er) {}
  try { localStorage.setItem('tp_tut_done', '1'); } catch (er) {} /* (Play would be the tutorial on a device that never did it) */
  try { if (G.who !== S.who && CHARS[S.who]) pickGolfer(S.who); } catch (er) { console.error(er); }
  document.documentElement.classList.add('seaRound'); hidePanel();
  nav = null; musNext = null; showScr(teeing(day)); /* the cover stays up until the hole is on screen (no slide: it's the way into golf) */
  const card = document.querySelector(`#courses .course[data-id="${cid}"]`); try { if (card) card.click(); } catch (er) { console.error(er); }
  setTimeout(() => { try { seaPlay = true; $('#playBtn').click(); } catch (er) { console.error(er); } finally { seaPlay = false; } }, 60); /* (v944: seaPlay = this Play is Season's own) */
  const t0 = Date.now(), iv = setInterval(() => { if (!BOOT.on || Date.now() - t0 > 45000) { clearInterval(iv); if (!BOOT.on) { close(); if (S.live) { S.live.started = true; save(); } } else { endLive(false); resume(); toast('The round didn\'t start. Try again'); } try { hudPar(); } catch (er) {} } }, 150); }
function finishDay() { /* the round card of a season round: its score is the day's, and one button: Continue */
  const L = S.live, H = ROUND.holes || [], n = S.f.n; if (H.length < n) return false;
  const d = H.reduce((a, h) => a + h.strokes - h.par, 0); S.f.me[L.day - 1] = d; L.done = true; tpaT('tour_round_end', { season: S.season, event: ev(S.f.ev).cid, day: L.day, score: d }); S.stage = L.day === 1 ? 'board' : 'final'; save(); return true; }
function endLive(done) { const L = S.live; if (!L) return; try { const cid = ev(L.ev).cid; if (L.nine0 && L.nine0 !== '18' && NINE.has(cid)) { NINE.set(cid, L.nine0); if (NINEUI && NINEUI.drawHome) NINEUI.drawHome(); } } catch (e) {}
  if (!done && S.stage.startsWith('play')) S.stage = 'hub'; S.live = null; save(); document.documentElement.classList.remove('seaRound'); hidePanel(); try { sessionStorage.removeItem('tp_season_round'); } catch (e) {} }

/* ---------- the overlay ---------- */
let root = null, onPop = null;
function mount() { if (root) return root; root = document.createElement('div'); root.id = 'season'; root.hidden = true; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Tee Party Tour'); document.body.appendChild(root);
  const st = document.createElement('style'); st.textContent = CSS + SA_RIGCSS; document.head.appendChild(st);
  const fl = () => { if (typeof REC === 'undefined' || !REC.fling) return setTimeout(fl, 500); REC.fling(root, () => root.querySelector('.sea-modal .sea-conf'), () => { closeModal(); return 'keep'; }); }; fl(); /* the confirm card can be thrown away (the game's own card toss) */
  root.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b || !root.contains(b)) return; e.preventDefault(); if (root._navEnd) { root._navEnd(); const top = root.querySelector(':scope > .sea-scr:last-of-type'); if (top && !top.contains(b) && !b.closest('.sea-modal')) return; } if (performance.now() - (root._navAt || 0) < 300 && b.dataset.go !== 'line') return; /* (QA: a double tap during or just after a slide doesn't count twice) */ const f = ACT[b.dataset.go]; nav = b.dataset.nav || 'push'; try { if (f) f(b.dataset.v, b); } finally { nav = null; } }); /* a tap's screen change slides like iOS (push; data-nav="pop" back) */
  return root; }
let nav = null;
let musNext = 'home', musSt = null; /* (v948: the tour plays the home song) */ /* v933 MUSIC: the track the next screen wants, and a sting for it */
function seaMus() { try { window.__seaMus = musNext; if (typeof SND !== 'undefined' && SND.mus) { SND.mus(); if (musSt) SND.sting(musSt); } } catch (e) {} musSt = null; musNext = 'home'; }
const musTalk = () => { try { return ev(S.f ? S.f.ev : S.ev).major ? 'peach' : 'bed'; } catch (e) { return 'bed'; } }; /* (Neil 13 Dec: Spring Major under The Peach's booth and interview) */
function fitRoom(sc) { const L = sc.classList.contains('sea-scr') ? [sc] : [...sc.querySelectorAll(':scope > .sea-scr')]; /* v942/v949 (Neil): rows as tall, and the hub's events as roomy, as the screen leaves room for; a little tighter when it doesn't, so it fits without scrolling */
  for (const x of L) { const s = x.querySelector('.sea-s'); if (!s || !s.lastElementChild) continue; const sb = s.getBoundingClientRect(), lim = Math.min(sb.bottom, innerHeight) - (parseFloat(getComputedStyle(s).paddingBottom) || 0) - 2, end = () => lim - s.lastElementChild.getBoundingClientRect().bottom;
    const tab = s.querySelector('.sea-tab'), rows = tab ? tab.querySelectorAll('.sea-mr:not(.hd),.sea-lb:not(.hd)') : []; if (rows.length) { x.style.removeProperty('--row'); const sp = end(); if (Math.abs(sp) > 2) { const r0 = parseFloat(getComputedStyle(x).getPropertyValue('--row')) || rows[0].getBoundingClientRect().height; x.style.setProperty('--row', Math.max(28, Math.min(46, Math.floor(r0 + sp / rows.length))) + 'px'); } }
    const evs = s.querySelector('.sea-evs'); if (evs) { const E = [...evs.querySelectorAll('.sea-ev')]; evs.style.gap = ''; E.forEach(e => { e.style.paddingTop = e.style.paddingBottom = ''; }); const sp = end(); if (E.length > 1 && Math.abs(sp) > 2) { const g0 = parseFloat(getComputedStyle(evs).rowGap) || 0, g = sp > 0 ? Math.min(10, sp * .6 / (E.length - 1)) : Math.max(3 - g0, sp * .5 / (E.length - 1)); evs.style.gap = (g0 + g) + 'px'; const rest = sp - g * (E.length - 1), p = sp > 0 ? Math.min(5, rest / (2 * E.length)) : Math.max(-5, rest / (2 * E.length)); if (Math.abs(p) > .5) E.forEach(e => { const cs = getComputedStyle(e); e.style.paddingTop = Math.max(2, parseFloat(cs.paddingTop) + p) + 'px'; e.style.paddingBottom = Math.max(2, parseFloat(cs.paddingBottom) + p) + 'px'; }); } } } }
let btnFit = null; /* v952: the home PLAY button's bottom gap and height, kept from the last time it was on screen */
function fitBtn() { const pb = document.getElementById('playBtn'); if (pb && pb.offsetHeight > 20) { const r = pb.getBoundingClientRect(), h = pb.offsetHeight, cy = (r.top + r.bottom) / 2, pr = document.createElement('div'); pr.style.cssText = 'position:fixed;visibility:hidden;height:env(safe-area-inset-bottom,0px)'; document.body.appendChild(pr); const ib = pr.offsetHeight; pr.remove(); const b = innerHeight - (cy + h / 2) - ib; if (b >= 0 && b < 160 && h < 120) btnFit = { b: Math.round(b), h: Math.round(h) }; }
  if (root) { root.style.setProperty('--btnB', btnFit ? btnFit.b + 'px' : ''); root.style.setProperty('--btnH', btnFit ? btnFit.h + 'px' : ''); if (!btnFit) { root.style.removeProperty('--btnB'); root.style.removeProperty('--btnH'); } } } /* v952 (Neil 13 Dec): the tour's yellow button where PLAY is on the home screen */
function fitTtl(sc) { fitBtn(); const bt = document.getElementById('bootTitle'), br = bt && bt.getBoundingClientRect(), hfs = br && br.height > 10 ? parseFloat(getComputedStyle(bt).fontSize) : 0; /* the home screen's TEE PARTY, under the tour: its size and its top, read off it */
  sc.querySelectorAll('.sea-ttl').forEach((t, i) => { t.style.fontSize = hfs ? hfs + 'px' : ''; const w = (t.parentElement || t).clientWidth - 8; if (w > 0 && t.scrollWidth > w) t.style.fontSize = Math.floor(parseFloat(getComputedStyle(t).fontSize) * w / t.scrollWidth) + 'px';
    const tc = t.closest('.sea-tc'); if (!i && hfs && tc && tc.parentElement && tc.parentElement.classList.contains('sea-s')) { tc.style.marginTop = ''; const dy = br.top - t.getBoundingClientRect().top; if (Math.abs(dy) > .5) tc.style.marginTop = Math.max(0, parseFloat(getComputedStyle(tc).marginTop) + dy) + 'px'; } }); } /* v942: the title the home title's size and height (one too wide steps down just enough) */
function showScr(h) { mount(); clearTimeout(talkTO); clearTimeout(lineTO); seaMus(); if (root._navEnd) root._navEnd(); const old = !root.hidden && nav && root.querySelector(':scope > .sea-scr'), dir = nav; nav = null;
  if (old && !matchMedia('(prefers-reduced-motion: reduce)').matches && old.animate) { /* NAV_SLIDE (Neil 12 Dec): iOS-style push / pop between the tour's screens; none when the tour opens from home or comes back from a round */
    root._navAt = performance.now(); const t = document.createElement('template'); t.innerHTML = h; const nw = t.content.firstElementChild; root.querySelectorAll(':scope > :not(.sea-scr)').forEach(x => x.remove()); root.appendChild(t.content);
    const push = dir !== 'pop', E = 'cubic-bezier(.2,.8,.2,1)', D = 380, top = push ? nw : old, under = push ? old : nw; top.style.zIndex = 2; under.style.zIndex = 1; top.style.boxShadow = '-8px 0 24px rgba(0,0,0,.25)';
    root.classList.add('nav'); top.animate(push ? [{ transform: 'translateX(100%)' }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'translateX(100%)' }], { duration: D, easing: E, fill: 'forwards' });
    under.animate(push ? [{ transform: 'none', filter: 'brightness(1)' }, { transform: 'translateX(-30%)', filter: 'brightness(.8)' }] : [{ transform: 'translateX(-30%)', filter: 'brightness(.8)' }, { transform: 'none', filter: 'brightness(1)' }], { duration: D, easing: E, fill: 'forwards' });
    const end = root._navEnd = () => { if (root._navEnd !== end) return; root._navEnd = null; clearTimeout(tid); old.remove(); nw.getAnimations().forEach(a => a.cancel()); nw.style.zIndex = nw.style.boxShadow = ''; root.classList.remove('nav'); }, tid = setTimeout(end, D + 20); /* a tap mid-slide finishes it at once, then counts (QA: a busy phone could otherwise eat the tap) */
    const s2 = nw.querySelector('.sea-s'); if (s2) s2.scrollTop = 0; fitTtl(nw); fitRoom(nw); if (onPop) { const f = onPop; onPop = null; f(); } return; }
  root.innerHTML = h; root.hidden = false; root.scrollTop = 0; document.documentElement.classList.add('seaOpen'); const s = root.querySelector('.sea-s'); if (s) s.scrollTop = 0; fitTtl(root); fitRoom(root); if (onPop) { const f = onPop; onPop = null; f(); } }
function close() { if (!root) return; clearTimeout(talkTO); root.hidden = true; root.innerHTML = ''; document.documentElement.classList.remove('seaOpen'); try { if (typeof SND !== 'undefined' && SND.mus) SND.mus(); } catch (e) {} }
function toast(t) { mount(); const d = document.createElement('div'); d.className = 'seaToast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }
const goBtn = (txt, act, v, pop) => `<button type="button" class="sea-go" data-go="${act}"${v != null ? ` data-v="${v}"` : ''}${pop ? ' data-nav="pop"' : ''}${txt.length > 16 ? ' style="font-size:calc(var(--btnF) * .8)"' : ''}>${txt}</button>`;
const skipBtn = act => `<button type="button" class="sea-pill" data-go="${act}">Skip ›</button>`;
const crestEl = (cid, sz) => `<span class="sea-crest" style="width:${typeof sz === 'number' ? sz + 'px' : sz};height:${typeof sz === 'number' ? sz + 'px' : sz}${cid === 'augusta' ? ';border-color:#1f6b3a' : ''}"><img src="${crest(cid)}" alt=""></span>`;

/* ---------- screens ---------- */
function scrStart() {
  mount();
  const nmv = esc(S && S.name ? S.name : sharedName() || cname(G.who || 'neil')), cur = S && S.who || (CHARS[G.who] ? G.who : 'neil');
  root._who = cur; const tiles = roster().map(w => `<button type="button" class="sea-g${w === cur ? ' on' : ''}" data-go="pick" data-v="${w}" aria-pressed="${w === cur}"><img src="${face(w)}" alt=""><span>${esc(cname(w))}</span></button>`).join('');
  return `<div class="sea-scr sea-start"><div class="sea-s">
    <div class="sea-head"><button type="button" class="sea-pill" data-go="home">‹ Home</button></div>
    <div class="sea-tc"><div class="sea-ttl">New Career</div></div>
    <div class="sea-card"><div class="sea-dsp" style="font-size:18px">Who's Playing?</div><div class="sea-grid">${tiles}</div><div class="sea-who sea-dsp">${whoLine(cur)}</div></div>
    <div class="sea-card"><label for="seaNm" class="sea-dsp" style="font-size:18px">Your Name on the Leaderboard</label>
      <input id="seaNm" type="text" maxlength="10" oninput="this.dataset.t=1" autocomplete="off" autocapitalize="words" spellcheck="false" value="${nmv}"><div class="sea-note">Saved on the device, no account.</div></div>
  </div>${goBtn('Start Season', 'begin')}</div>`; }
function whoLine(w) { const c = CHARS[w] || {}; return `${esc(cname(w))} · ${c.shape === 'draw' ? 'Draws It' : c.shape === 'fade' ? 'Fades It' : 'Hits It Straight'} · ${c.lefty ? 'Lefty' : 'Righty'}`; }

function evRow(i) {
  const e = EV[i], r = S.res[i], next = i === S.ev && !r, later = i > S.ev;
  let right = '', sub = esc(e.club), cls = 'sea-ev';
  if (r) { cls += ' played'; sub += ` · <b class="sea-pk">${tp(r.tot)}</b> · ${r.lbl}`; right = (r.pos === 1 ? `<span class="sea-won">Won</span>` : '') + `<span class="sea-dsp sea-cash">${r.pay ? usdK(r.pay) : '–'}</span>`; }
  else { right = `<span class="sea-purse"><i>Purse</i><b class="sea-dsp">${e.major ? '$1M' : '$500K'}</b></span>`; if (next) cls += ' next'; if (later) cls += ' later'; if (e.major) cls += ' major'; }
  if (next && S.f && S.f.ev === i && S.f.me[0] != null) sub += ` · Day 1 <b class="sea-pk">${tp(S.f.me[0])}</b>`;
  return `<div class="${cls}">${crestEl(e.cid, 'var(--crest)')}<div class="sea-evt"><div class="sea-dsp sea-evn">${esc(e.name)}</div><div class="sea-sub">${next ? '<span class="sea-tag">Up Next</span>' : e.major && !r ? '<span class="sea-tag maj">Major</span>' : ''}${sub}</div></div><div class="sea-evr">${right}</div></div>`; }
function scrHub() {
  const M = moneyRows(), me = M.find(r => r.me), lead = M[0], def = S.defending === S.who && me.pos === 1;
  const day2 = S.f && S.f.ev === S.ev && S.f.me[0] != null;
  const btn = S.ev >= EV.length ? goBtn('Season Final ›', 'finale') : goBtn(`Tee Off · Day ${day2 ? 2 : 1}`, 'booth', day2 ? 2 : 1);
  return `<div class="sea-scr sea-hub"><div class="sea-bgsky"></div><div class="sea-s">
    <div class="sea-head"><button type="button" class="sea-pill" data-go="home" aria-label="Back to the home screen">‹ Home</button><span class="sea-hl"><button type="button" class="sea-pill" data-go="money" data-v="hub">${dolIco()}Money List</button><button type="button" class="sea-pill" data-go="trophies">${cupIco()}Trophy Room</button></span></div>
    <div class="sea-tc"><div class="sea-ttl hop" aria-label="Tee Party">${hopT('Tee Party')}</div><div class="sea-dsp sea-tour">${S.season > 1 ? 'Tour · Season ' + S.season : 'Tour'}</div></div>
    <div class="sea-me"><button type="button" class="sea-meb" data-go="money" data-v="hub" aria-label="${esc(S.name)}, ${ord(me.pos)} on the money list with ${usd(me.m)}. Open the money list">
      <img src="${face(S.who)}" alt=""><span class="sea-mel"><span class="sea-dsp" style="font-size:22px;line-height:1">${esc(S.name)}${S.defending === S.who && !def ? ` <span title="Defending Champ" aria-label="Defending Champ">${cupIco(14, 16)}</span>` : ''}</span><span class="sea-sub" style="opacity:1">Money List · ${me.m ? myMoneyLbl() : '–'}</span></span>
      <span class="sea-mer"><span class="sea-dsp sea-big">${usd(me.m)}</span><span class="sea-sub">${!lead.m ? 'Season Opener' : lead.me ? 'Leading' : 'Leader ' + usd(lead.m)}</span></span>
      </button><div class="sea-mep"><button type="button" class="sea-pill sea-mp" data-go="endask">End Career</button></div>
      ${def ? '<span class="sea-dsp sea-def">Defending Champ</span>' : ''}</div>
    <div class="sea-evs">${EV.map((e, i) => evRow(i)).join('')}</div>
  </div>${btn}</div>`; }

let talkTO = 0;
const rig = (who, sz, talk, opts = {}) => { const tall = opts.head ? sz : Math.round(sz * 1.25), vb = who === 'chip' ? (opts.head ? '-62 -72 124 124' : '-80 -76 160 200') : (opts.head ? '-62 -70 124 124' : '-80 -76 160 200');
  return `<svg role="img" aria-label="${who === 'chip' ? 'Chip Doyle, TPTV play-by-play' : 'Fern Birdwell, TPTV on-course reporter'}" width="${sz}" height="${tall}" viewBox="${vb}" class="tpr tp-live tp-${talk} rig-${who}" style="display:block;overflow:hidden">${who === 'chip' ? SA_CHIP() : SA_FERN(!!opts.headset, !opts.headset && !opts.head)}</svg>`; };
function speak(lines, i) { /* the booth: one line at a time, the speaker's mouth moving while it reads */
  const sc = root.querySelector(':scope > .sea-scr:last-of-type') || root, l = lines[i], c = sc.querySelector('.rig-chip'), f = sc.querySelector('.rig-fern'), tag = sc.querySelector('.sea-who2'), p = sc.querySelector('.sea-bub p'), b = sc.querySelector('.sea-bub');
  if (!l || !p) return; p.textContent = l.t; tag.textContent = l.s === 'chip' ? 'Chip Doyle' : 'Fern Birdwell'; tag.style.background = l.s === 'chip' ? '#2a4a7a' : '#c45a2a'; b.classList.toggle('fern', l.s === 'fern');
  const set = (el, t) => { if (el) el.setAttribute('class', `tpr tp-live tp-${t} rig-${el === c ? 'chip' : 'fern'}`); };
  set(c, l.s === 'chip' ? 'always' : 'listen'); set(f, l.s === 'fern' ? 'always' : 'listen'); clearTimeout(talkTO); talkTO = setTimeout(() => { set(c, 'listen'); set(f, 'listen'); }, Math.min(4200, 700 + l.t.length * 42)); }
function boothLines(day) {
  const e = ev(), F = S.f, g = F.guess, me = myMoneyPos(), seasonOpen = S.ev === 0, L = [];
  if (day === 1) {
    L.push({ s: 'chip', t: `Welcome to ${e.club}${e.major ? ' for The Peach, the year\'s only major' : ''}! ${FLAVOR[e.cid]}.` });
    L.push({ s: 'fern', t: seasonOpen ? (S.season > 1 && S.defending === S.who ? `Season ${S.season} starts today, and ${S.name} is the defending champ. Chip, what's the number this week?` : `First event of ${S.season > 1 ? 'Season ' + S.season : 'the season'}, and ${S.name} is on the tee. Chip, what's the number this week?`) : `${S.name} comes in ${myMoneyLbl(1)} on the money list. Chip, what's the number this week?` });
    const mate1 = (F.tee[0].find(x => x.includes(S.who)) || []).find(w => w !== S.who);
    L.push({ s: 'chip', t: `I think ${tp(g)} wins it.${mate1 ? ` ${S.name} is out with ${nm(mate1)}.` : ''} ${S.season > 1 && S.ev === 0 ? `The tour plays tougher every year, so ${S.name} will need to go low.` : e.cid === 'pinevalley' ? 'This is the hardest course of the year.' : 'Somebody always goes low here.'}` });
  } else {
    const R = board(1, F.n, F.me[0]), lead = R[0], mine = R.find(r => r.me), back = mine.tot - lead.tot;
    L.push({ s: 'chip', t: `Day 2 at ${theEv(e)}! ${lead.me ? `${S.name} leads at ${tp(lead.tot)}.` : `${nm(lead.w)} leads at ${tp(lead.tot)}.`}` });
    L.push({ s: 'fern', t: mine.pos === 1 ? `${S.name} has the lead${R.filter(r => r.tot === lead.tot).length > 1 ? ', but it\'s shared' : ''}. Can they close it out?` : `${S.name} is ${mine.lbl.startsWith('T') ? 'tied for ' + ord(mine.pos) : ord(mine.pos)}, ${back} back. ${back <= 2 ? 'Right in it.' : back <= 5 ? 'Needs a hot start.' : 'It\'ll take something special.'}` });
    const G2 = teeDay2(), mg = G2.find(x => x.includes(S.who)), mate = mg.find(w => w !== S.who); save();
    L.push({ s: 'chip', t: `${mate ? `${S.name} goes off with ${nm(mate)}${G2.indexOf(mg) === G2.length - 1 ? ' in the final group' : ''}. ` : `${S.name} goes off first, on their own. `}I still think ${tp(g)} wins it. Here we go!` }); }
  return L; }
function scrBooth(day) { musNext = musTalk();
  const e = ev(), se = innerHeight < 720, anc = se ? 150 : 190, lines = boothLines(day);
  onPop = () => { speak(lines, 0); autoLine(); }; root._lines = lines; root._li = 0; root._day = day;
  return `<div class="sea-scr sea-booth">
    <div class="sea-room"><svg aria-hidden="true" width="100%" height="100%" style="position:absolute;inset:0"><defs><pattern id="seaWall" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="#4a1c22"/><path d="M0 0 h26 M0 13 h26" stroke="#3a1419" stroke-width="2"/></pattern></defs><rect width="100%" height="100%" fill="url(#seaWall)"/></svg>
      <div class="sea-win">${windowArt(e)}</div>
      <div class="sea-anc l">${rig('chip', anc, 'listen')}</div><div class="sea-anc r">${rig('fern', anc, 'listen', { headset: true })}</div>
      <svg aria-hidden="true" viewBox="0 0 390 90" preserveAspectRatio="none" class="sea-desk"><path d="M-4 4 h398 v90 h-398z" fill="#1f6b3a" stroke="#1d2a1a" stroke-width="4"/><path d="M-4 4 h398 v14 h-398z" fill="#2e8a4a" stroke="#1d2a1a" stroke-width="3"/></svg>
      <div class="sea-dsp sea-plq">TPTV</div>
      <div class="sea-head sea-bh"><span class="sea-hl"><button type="button" class="sea-pill" data-go="hub" data-nav="pop" aria-label="Back to the tour">‹</button><span class="sea-dsp sea-live"><i></i>Live</span></span>${skipBtn('tee')}</div></div>
    <div class="sea-chy"><div class="sea-dsp sea-chd">Day ${day}</div><div class="sea-chm" style="background:${e.col}"><img src="${crest(e.cid)}" alt=""><div style="min-width:0"><div class="sea-dsp" style="font-size:15px;line-height:1;padding-top:3px">${esc(e.name)}</div><div class="sea-chs">${esc(e.club)} · Purse ${e.major ? '$1,000,000' : '$500,000'}</div></div></div></div>
    <div class="sea-talk" data-go="line"><span class="sea-dsp sea-who2">Chip Doyle</span><div class="sea-bub"><p></p></div></div>
    ${goBtn(`Tee Off · Day ${day}`, 'tee').replace('class="sea-go"', 'class="sea-go sea-wait"')}</div>`; }
let lineTO = 0; /* v943 (Neil 13 Dec): the booth's lines move on by themselves; Tee Off fades in when they're done */
const lineMs = l => Math.min(4200, 700 + l.t.length * 42) + 900;
function autoLine() { clearTimeout(lineTO); const L = root._lines, i = root._li, l = L && L[i]; if (!l) return; lineTO = setTimeout(() => { if (root._lines !== L || root._li !== i) return; if (i + 1 < L.length) { root._li = i + 1; speak(L, i + 1); autoLine(); } else teeIn(); }, lineMs(l)); }
function teeIn() { const b = root.querySelector(':scope > .sea-scr:last-of-type .sea-go.sea-wait'); if (b) b.classList.add('in'); }
const FLAG_COL = { riviera: '#fffaf0', pinevalley: '#8a1c33' }; /* v943: the course's own pin flag (as the game paints it: yellow, Palisade white, Coniferous burgundy) */
function flagArt(e) { const c = FLAG_COL[e.cid] || '#ffcf2e', cr = crest(e.cid), oval = e.cid === 'hunt';
  return `<path d="M200 263 v-70" stroke="#1d2a1a" stroke-width="3.2" stroke-linecap="round"/><path d="M201 194 q22 -4 44 1 q-3 12 0 24 q-22 -5 -44 -1z" fill="${c}" stroke="#1d2a1a" stroke-width="2.5" stroke-linejoin="round"/>${oval ? '<ellipse cx="223" cy="206.5" rx="10.5" ry="8.5" fill="#fffaf0" stroke="#1d2a1a" stroke-width="1.5"/>' : ''}${cr ? `<image href="${cr}" x="${oval ? 214 : 213}" y="${oval ? 199 : 197.5}" width="${oval ? 18 : 20}" height="${oval ? 15 : 18}" preserveAspectRatio="xMidYMid meet"/>` : ''}`; }
function windowArt(e) { const trees = e.pines ? '<g fill="#245c2c" stroke="#1d2a1a" stroke-width="2.5"><path d="M48 252 l16-58 16 58z"/><path d="M70 246 l13-46 13 46z"/><path d="M300 240 l18-66 18 66z"/><path d="M328 248 l13-44 13 44z"/><path d="M276 246 l11-38 11 38z"/></g>'
    : `<g fill="${e.cid === 'augusta' ? '#3f8f3a' : '#2f7a34'}" stroke="#1d2a1a" stroke-width="2.5"><circle cx="62" cy="226" r="24"/><circle cx="90" cy="236" r="16"/><circle cx="312" cy="220" r="26"/><circle cx="342" cy="232" r="16"/></g>${e.cid === 'augusta' ? '<g fill="#ff8fb5" stroke="#1d2a1a" stroke-width="1.5"><circle cx="54" cy="218" r="4"/><circle cx="72" cy="230" r="4"/><circle cx="304" cy="212" r="4"/><circle cx="322" cy="226" r="4"/></g>' : ''}`;
  const water = e.cid === 'osler' ? '<path d="M0 292 q60-10 120 0 t130 0 t150 0 v60 h-400z" fill="#4aa3df" stroke="#1d2a1a" stroke-width="2.5"/>' : e.cid === 'riviera' ? '<path d="M0 214 h400 v14 h-400z" fill="#4aa3df" opacity=".85"/>' : '';
  return `<svg role="img" aria-label="The booth window onto ${esc(e.club)}" viewBox="0 0 346 250" preserveAspectRatio="xMidYMax slice" width="100%" height="100%" style="display:block"><g transform="translate(-22 -70)"><rect x="0" y="0" width="400" height="330" fill="#9fd8ff"/><g fill="#fff" stroke="#1d2a1a" stroke-width="2.5"><path d="M60 128 q10-20 30-14 q12-16 30-6 q16-6 24 10 q14 2 12 16 h-96z"/><path d="M250 112 q8-16 26-12 q10-12 24-4 q14-4 18 10 q12 2 10 14 h-78z"/></g>${water.includes('214') ? water : ''}<path d="M0 250 q70-40 172-16 t228-14 v120 h-400z" fill="#5cb043" stroke="#1d2a1a" stroke-width="3"/><path d="M0 282 q90-24 202-6 t198-4 v80 h-400z" fill="#4c9a37"/>${water.includes('292') ? water : ''}${trees}<ellipse cx="196" cy="262" rx="44" ry="9" fill="#7fd05c" stroke="#1d2a1a" stroke-width="2.5"/>${flagArt(e)}</g><path d="M173 0 v250 M0 120 h346" stroke="#1d2a1a" stroke-width="3" opacity=".2"/></svg>`; }

function scrPeach() { musNext = 'peach';
  const M = moneyRows().slice(0, 3), e = EV[4];
  return `<div class="sea-scr sea-peach"><div class="sea-s">
    <div class="sea-head"><button type="button" class="sea-pill" data-go="hub" data-nav="pop" aria-label="Back to the tour">‹</button></div>
    <div class="sea-tc" style="gap:8px"><div class="sea-dsp sea-maj">The Major</div><span class="sea-crest" style="width:var(--pc);height:var(--pc);border:4px solid #1f6b3a;box-shadow:0 0 0 4px #1d2a1a,4px 7px 0 4px #1d2a1a"><img src="${crest('augusta')}" alt="Peach National" style="width:84%;height:84%"></span>
      <div class="sea-pt" style="font-size:var(--tt)">The Peach</div><div class="sea-sub2" style="text-align:center">Peach National · 2 Days · The Season Finale</div></div>
    <div class="sea-two"><div class="sea-card c" style="transform:rotate(-2deg)">${art(SA.undies, 'var(--und)', 'var(--und)', 'The Peach Underwear: peach boxer shorts covered in little peaches')}<div class="sea-dsp" style="font-size:15px;line-height:1.05;color:#c45a2a">The Peach Underwear</div><div class="sea-note">For the Winner</div></div>
      <div class="sea-card" style="transform:rotate(1.5deg);justify-content:center"><div class="sea-dsp" style="font-size:12px;opacity:.7">Purse</div><div class="sea-dsp" style="font-size:var(--pf);line-height:1;color:#1f7a3a;white-space:nowrap">$1,000,000</div><div class="sea-note" style="opacity:1">Double a regular event. The winner takes $400,000.</div></div></div>
    <div class="sea-race"><div class="sea-dsp" style="font-size:13px;color:#ffd23f">The Money Race</div>${M.map(r => `<div class="sea-rr"><img src="${face(r.w)}" alt=""><span style="flex:1;font-size:18px">${esc(nm(r.w))}${r.me ? ' (You)' : ''}</span><span class="sea-dsp" style="font-size:18px">${usd(r.m)}</span></div>`).join('')}</div>
  </div>${goBtn('To the Booth ›', 'booth', 1)}</div>`; }

function lbRows(R, day, opts = {}) {
  return R.map(r => `<div class="sea-lb${r.me ? ' me' : ''}"><span class="p">${r.lbl}</span><img src="${face(r.w)}" alt=""><b>${esc(nm(r.w))}${r.me ? ' <small>You</small>' : ''}</b><span class="n">${day === 1 ? S.f.par + r.today : S.f.par + r.d1}</span><span class="n"${day === 1 ? ' style="opacity:.35"' : ''}>${day === 1 ? '–' : S.f.par + r.today}</span><span class="t${r.tot < 0 ? ' u' : ''}">${tp(r.tot)}</span></div>`).join(''); }
function scrBoard(fin) { if (fin) musSt = 'board'; /* after Day 1, and (Neil 12 Dec) the final board after Day 2, before Fern's interview */
  const e = ev(fin ? S.f.ev : S.ev), R = fin ? finalBoard() : board(1, S.f.n, S.f.me[0]), lead = R[0], mine = R.find(r => r.me);
  const quip = fin ? (lead.me ? (lead.playoff ? 'Won it in a playoff!' : 'Fern\'s waiting for you.') : (lead.playoff ? 'Won it in a playoff.' : pickQ(['Two good days. That\'s all it takes.', 'The putter carried me this week.', 'I just tried to stay patient out there.']))) : lead.me ? 'You\'re the one they\'re chasing.' : pickQ(['Kept it in the short stuff and let the putter work.', 'Hit a lot of greens. Made a few.', 'The wind laid down and I took advantage.', 'Just trying to keep it simple out there.']);
  const sub = fin ? `Final · You ${mine.pos === 1 ? 'Won' : 'Finished ' + (mine.lbl.startsWith('T') ? 'T' + mine.pos : ord(mine.pos))} · Chip Said ${tp(S.f.guess)}` : `After Day 1 of 2 · Chip Thinks ${tp(S.f.guess)} Wins`;
  return `<div class="sea-scr sea-board" style="background:${e.col}"><div class="sea-s">
    <div class="sea-bhd">${crestEl(e.cid, 48)}<div style="flex:1;min-width:0;color:#fffaf0"><div class="sea-dsp" style="font-size:20px;line-height:1">${esc(e.name)}</div><div style="font-size:15px;opacity:.85">${sub}</div></div></div>
    <div class="sea-lead"><img src="${face(lead.w)}" alt="${esc(nm(lead.w))}"><div style="flex:1;min-width:0"><div class="sea-dsp" style="font-size:13px;opacity:.75">${fin ? 'Winner' : 'Day 1 Leader'}</div><div class="sea-dsp" style="font-size:24px;line-height:1.05">${esc(nm(lead.w))} ${tp(lead.tot)}</div><div class="sea-q">“${quip}”</div></div></div>
    <div class="sea-tab"><div class="sea-lb hd sea-dsp"><span style="text-align:center">Pos</span><span></span><span>Golfer</span><span style="text-align:center">D1</span><span style="text-align:center">D2</span><span style="text-align:right">Tot</span></div>${lbRows(R, fin ? 2 : 1)}</div>
  </div>${fin ? goBtn('Interview ›', 'interview') : goBtn('Day 2 ›', 'booth', 2)}</div>`; }
const pickQ = a => a[rnd(0, a.length - 1)];

/* Fern's interview: after every event. One question, two after a win (The Peach too). Questions by where you finished, plus a few specials */
const QS = {
  win: [
    { id: 'w1', q: '{tot} and the win at {club}! What was working out there?', a: ['Honestly? The putter got hot. I\'ll take it.', 'Kept it on the short grass and let the birdies come.', '{tot} out here? I\'ll take that every week.'] },
    { id: 'w2', q: 'You held off {second} down the stretch. Were you watching the leaderboard?', a: ['I tried not to. My hands were shaking on the last few holes.', 'I knew where I stood. Just kept hitting my spots.', 'Nope. I figured they\'d be watching mine.'] },
    { id: 'w3', q: 'Chip said {guess} would win it. You went {tot}. Did you hear that?', a: ['I didn\'t. I was just trying to make pars.', 'Good guess, Chip. Close enough.', 'Tell Chip to aim higher next time.'] }],
  win2: [
    { id: 'x1', q: 'You\'re {mpos} on the money list now. Thinking about the title?', a: ['One week at a time. There\'s a lot of golf left.', 'It\'s the goal. Keep stacking good weeks.', 'Thinking about it? I\'m measuring the trophy case.'] },
    { id: 'x2', q: 'How are you celebrating tonight?', a: ['Quiet dinner. Early tee time next week.', 'Pizza with the crew, then back to work.', 'Big party. Everyone\'s invited. Except {second}.'] }],
  top: [
    { id: 't1', q: 'A top-5 finish at {club}. Happy with the week?', a: ['Very. I\'ll take a cheque any day.', 'Solid week. A couple of putts from something special.', 'Top 5 is nice. I came here to win, though.'] },
    { id: 't2', q: '{place} and a {pay} cheque. Where did you gain the most?', a: ['Lucky bounces, mostly.', 'Wedges. I was dialled in from 100 yards.', 'Everywhere. The scorecard just didn\'t show it.'] },
    { id: 't3', q: 'You finished {back} back of {winner}. What was the difference?', a: ['{winner} played great. Nothing to do but tip the cap.', 'A couple of loose swings on Day {worst}.', 'Luck. Next week it goes my way.'] }],
  mid: [
    { id: 'm1', q: 'A middle-of-the-pack week. What\'s the takeaway?', a: ['Plenty to work on. I\'ll be on the range.', 'Some good, some bad. On to the next one.', 'The course owes me one. I\'ll collect next time.'] },
    { id: 'm2', q: 'No cheque this week. Is the game close?', a: ['Close-ish. Gotta tidy up the short game.', 'It\'s close. A few swings from a big week.', 'Close? It\'s right there. Watch out next week.'] }],
  low: [
    { id: 'l1', q: 'Tough week at {club}, {tot}. What happened?', a: ['I just didn\'t have it. Credit to the course.', 'Bad day at the office. It happens.', 'Bad bounces. Ask the trees.'] },
    { id: 'l2', q: 'Will you be back at {club} next season?', a: ['Absolutely. I owe this place a better showing.', 'Of course. I learned a lot about it this week.', 'Only if they move the trees.'] },
    { id: 'l3', q: '{place} this week. How do you bounce back?', a: ['Hit balls, call my mom, try again.', 'Short memory. Next event.', 'I\'ve already forgotten it. What week?'] }],
  peach: { id: 'pw', q: 'You won The Peach! Are you ready to wear the Peach Underwear?', a: ['I\'m honoured. A little nervous, but honoured.', 'They\'ll be framed. After I wear them once.', 'Born ready. I packed a belt.'] },
  playoff: { id: 'po', q: 'You won it in a playoff against {second}! How are the nerves?', a: ['Shot. I need a nap.', 'Calm. One swing at a time.', 'What nerves? I live for this.'] },
  first: { id: 'fw', q: 'Your first win on the Tee Party Tour! What does it mean?', a: ['Everything. I can\'t stop smiling.', 'It means the work is paying off.', 'It means it\'s the first of many.'] },
  last: { id: 'ls', q: 'Last event of the season. Any message for the rest of the tour?', a: ['Great playing, everyone. See you next season.', 'Thanks for pushing me all year.', 'Better luck next season, fellas.'] } };
const TONE = [['Humble', '#bfe6ff', ''], ['Steady', '#7fd05c', ''], ['Cocky', '#ff5fa2', '#fff']];
function pickQs(R, mine) {
  const won = mine.pos === 1, careerWins = S.hist.reduce((a, h) => a + h.wins.length, 0) + S.res.filter(r => r && r.pos === 1).length, out = [];
  const fresh = A => { const f = A.filter(q => !S.asked.includes(q.id)); return pickQ(f.length ? f : A); };
  if (won) { out.push(S.f.ev === 4 ? QS.peach : mine.playoff ? QS.playoff : careerWins === 1 ? QS.first : fresh(QS.win)); out.push(S.f.ev === 4 ? QS.last : fresh(QS.win2)); }
  else { let q = fresh(mine.pos <= 5 ? QS.top : mine.pos <= 8 ? QS.mid : QS.low); if (q.id === 't3' && mine.tot === R[0].tot) q = QS.top[0]; out.push(q); }
  out.forEach(q => { S.asked = S.asked.filter(x => x !== q.id).concat(q.id).slice(-8); }); return out; }
function fill(t, R, mine) { const e = ev(S.f.ev), second = R.find(r => r !== mine && !r.me) || R[1], ws = S.f.me[0] > S.f.me[1] ? 1 : 2;
  return t.replace(/\{(\w+)\}/g, (m, k) => ({ tot: tp(mine.tot), club: e.club, second: nm(second.w), guess: tp(S.f.guess), mpos: myMoneyLbl(1), place: (mine.lbl.startsWith('T') ? 'Tied ' : '') + ord(mine.pos), pay: usd(mine.pay), back: String(mine.tot - R[0].tot), winner: nm(R[0].w), worst: String(ws) })[k] ?? m); }
function scrInterview(qi) { musNext = musTalk();
  const R = finalBoard(), mine = R.find(r => r.me), e = ev(S.f.ev), won = mine.pos === 1, QQ = root._qs || (root._qs = pickQs(R, mine)), q = QQ[qi];
  const title = won ? 'Champion!' : mine.pos <= 5 ? 'Top 5!' : mine.pos <= 8 ? 'Post-Round' : 'Tough Week';
  const badge = `${esc(e.name)} <span class="sea-pkb">${tp(mine.tot)}</span> ${won ? (mine.playoff ? 'In a Playoff' : R[1] ? 'Won by ' + (R[1].tot - mine.tot) : 'Won') : R[0].playoff && mine.tot === R[0].tot ? 'Lost in a Playoff' : mine.lbl}`;
  onPop = () => { const f = (root.querySelector(':scope > .sea-scr:last-of-type') || root).querySelector('.rig-fern'); if (f) { f.setAttribute('class', 'tpr tp-live tp-always rig-fern'); talkTO = setTimeout(() => f.setAttribute('class', 'tpr tp-live tp-listen rig-fern'), 2600); } };
  const trophy = won ? (S.f.ev === 4 ? art(SA.undies, 'var(--cup)', 'var(--cup)', 'The Peach Underwear') : art(SA[e.cid], 'var(--cup)', 'calc(var(--cup) * 1.25)', e.name + ' trophy')) : '';
  return `<div class="sea-scr sea-int${won ? '' : ' plain'}"><div class="sea-s">
    <div class="sea-head" style="justify-content:flex-end">${skipBtn('after')}</div>
    <div class="sea-tc" style="gap:8px"><div class="sea-ttl">${title}</div><div class="sea-dsp sea-evb" style="background:${e.col}">${badge}</div></div>
    <div class="sea-stage"><div class="sea-pol"><img src="${face(S.who)}" alt="${esc(S.name)}"><div class="sea-dsp" style="text-align:center;font-size:19px;padding-top:5px">${esc(S.name)}</div></div>${trophy ? `<div class="sea-tro2">${trophy}</div>` : ''}<div class="sea-fern">${rig('fern', innerHeight < 720 ? 120 : 160, 'listen')}</div></div>
    <div class="sea-qb"><svg aria-hidden="true" width="26" height="18" viewBox="0 0 26 18" class="tail"><path d="M2 17 L18 2 L22 17" fill="#fffaf0" stroke="#1d2a1a" stroke-width="3.5" stroke-linejoin="round"/><path d="M0 17.5 h26" stroke="#fffaf0" stroke-width="3"/></svg><div class="sea-dsp" style="font-size:12px;color:#c41f62">Fern Birdwell · TPTV${QQ.length > 1 ? ` · ${qi + 1} of ${QQ.length}` : ''}</div><p>${esc(fill(q.q, R, mine))}</p></div>
    <div class="sea-dsp sea-ya">Your Answer</div>
    <div class="sea-ans">${q.a.map((a, i) => `<button type="button" class="sea-an" data-go="answer" data-v="${qi}:${i}"><em style="background:${TONE[i][1]};${TONE[i][2] ? 'color:' + TONE[i][2] : ''}">${TONE[i][0]}</em><span>${esc(fill(a, R, mine))}</span></button>`).join('')}</div>
  </div></div>`; }

function settle() { /* the event's over: money, wins, the result row. Once (S.f.paid) */
  if (S.f.paid) return; S.f.mpos0 = myMoneyPos(); const R = finalBoard(), mine = R.find(r => r.me); tpaT('tour_event_end', { season: S.season, event: EV[S.f.ev].cid, pos: mine.pos, total: mine.tot, won: mine.pos === 1 && mine === R[0] });
  R.forEach(r => { if (r.pay) S.money[r.w] = (S.money[r.w] || 0) + r.pay; if (r.pos === 1 && r === R[0]) S.wins[r.w] = (S.wins[r.w] || 0) + 1; });
  S.res[S.f.ev] = { tot: mine.tot, pos: mine.pos, lbl: mine.lbl, pay: mine.pay, d: [S.f.me[0], S.f.me[1]], winner: R[0].w, wtot: R[0].tot };
  S.f.paid = true; save(); }
function scrPayday() { musSt = 'payday';
  const R = finalBoard(), mine = R.find(r => r.me), e = ev(S.f.ev), was = (S.money[S.who] || 0) - mine.pay, M = moneyRows(), pos = M.find(r => r.me).pos, prev = S.f.mpos0 || pos, up = prev - pos;
  const words = n => { const o = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'], t = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'], teen = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
    const h = x => { let s = ''; if (x >= 100) { s += o[Math.floor(x / 100)] + ' hundred'; x %= 100; if (x) s += ' '; } if (x >= 20) { s += t[Math.floor(x / 10)]; if (x % 10) s += '-' + o[x % 10]; } else if (x >= 10) s += teen[x - 10]; else if (x) s += o[x]; return s; };
    const k = Math.floor(n / 1000), r = n % 1000; let s = k ? h(k) + ' thousand' : ''; if (r) s += (s ? ' ' : '') + h(r); s = s || 'zero'; return s[0].toUpperCase() + s.slice(1); }; /* (Neil 12 Dec: no "dollars", one line) */
  const others = R.filter(r => r.pay && !r.me); /* (all of them: ties can pay more than five) */
  return `<div class="sea-scr sea-pay"><div class="sea-s">
    <div class="sea-tc"><div class="sea-ttl">Payday!</div></div>
    <div class="sea-chq"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><div class="sea-dsp" style="font-size:17px;color:#1f7a3a">Tee Party Tour</div><div style="font-size:15px;white-space:nowrap">${esc(e.club)}</div></div>
      <div style="display:flex;align-items:flex-end;gap:8px;font-size:15px"><span style="flex:none">Pay to</span><span class="sea-ln sea-dsp" style="font-size:${S.name.length > 7 ? 'calc(var(--nmf) * .8)' : 'var(--nmf)'};line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(S.name)}</span></div>
      <div style="display:flex;align-items:center;gap:10px"><span class="sea-ln" style="font-size:${words(mine.pay).length <= 22 ? 17 : words(mine.pay).length <= 27 ? 15 : 13}px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${words(mine.pay)}</span><span class="sea-dsp sea-amt">${usd(mine.pay)}</span></div>
      <div style="display:flex;justify-content:space-between;align-items:flex-end"><div style="font-size:14px;opacity:.75">For: ${mine.pos === 1 ? 'Winning ' + esc(theEv(e)) : (mine.lbl.startsWith('T') ? 'Tied ' : '') + ord(mine.pos) + ' at ' + esc(theEv(e))}</div><svg role="img" aria-label="Signed by Chip Doyle" width="96" height="30" viewBox="0 0 96 30"><path d="M4 22 q8-18 14-6 t12 0 q6-14 12-2 t10 -2 q8 6 14-6 t14 8 q6 4 18-6" fill="none" stroke="#2a4a7a" stroke-width="2.5" stroke-linecap="round"/></svg></div></div>
    <div class="sea-two"><div class="sea-card" style="gap:0;padding:10px 12px"><div class="sea-dsp" style="font-size:12px;opacity:.7">Season Money</div><div class="sea-dsp" style="font-size:26px;line-height:1.1;color:#1f7a3a">${usd(S.money[S.who] || 0)}</div><div class="sea-note">Was ${usd(was)}</div></div>
      <div class="sea-card" style="gap:0;padding:10px 12px;background:#ffd23f"><div class="sea-dsp" style="font-size:12px;opacity:.7">Money List</div><div style="display:flex;align-items:baseline;gap:8px"><span class="sea-dsp" style="font-size:30px;line-height:1.05">${myMoneyLbl()}</span>${up > 0 ? `<span class="sea-dsp" style="font-size:15px;color:#1f7a3a">▲ ${up}</span>` : ''}</div><div class="sea-note" style="opacity:.8">${up > 0 ? 'Up From ' + ord(prev) : up < 0 ? 'Down From ' + ord(prev) : pos === 1 ? 'On Top' : 'Holding'}</div></div></div>
    ${others.length ? `<div class="sea-also"><div class="sea-dsp" style="font-size:13px;opacity:.85">Also Paid This Week</div>${others.map(r => `<div class="sea-ar"><span style="display:flex;align-items:center;gap:8px;min-width:0"><span class="sea-dsp" style="width:22px;font-size:14px;text-align:center">${r.lbl}</span><img src="${face(r.w)}" alt="">${esc(nm(r.w))}</span><span class="sea-dsp" style="font-size:16px">${usd(r.pay)}</span></div>`).join('')}</div>` : ''}
  </div>${goBtn('Money List ›', 'money', 'after')}</div>`; }
function scrMoney(from) {
  const M = moneyRows(), done = S.res.filter(Boolean).length, last = done >= 5;
  const strip = EV.map((e, i) => `${i ? `<i style="${i > done ? 'opacity:.3' : ''}"></i>` : ''}<span class="sea-cr" style="${i >= done ? 'opacity:.45;' : ''}${e.major ? 'border-color:#1f6b3a' : ''}"><img src="${crest(e.cid)}" alt="${esc(e.name)}, ${i < done ? 'played' : i === done ? 'next' : 'later'}"></span>`).join('');
  const btn = from === 'after' && last ? goBtn('Season Final ›', 'finale') : '', back = from === 'final' ? '<button type="button" class="sea-pill" data-go="finale" data-nav="pop">‹ Back</button>' : '<button type="button" class="sea-pill" data-go="hub" data-nav="pop">‹ Tour</button>'; /* (v942: a back button top left instead of the big yellow one) */
  return `<div class="sea-scr sea-money${btn ? '' : ' nob'}"><div class="sea-s">
    <div class="sea-head">${back}</div>
    <div class="sea-tc"><div class="sea-ttl hop" aria-label="Money List">${hopT('Money List')}</div><div class="sea-dsp sea-pill2">${last ? 'Final' : `After ${done} of 5`}</div></div>
    <div class="sea-strip">${strip}</div>
    <div class="sea-tab">${`<div class="sea-mr hd sea-dsp"><span></span><span></span><span>Golfer</span><span>Wins</span><span style="text-align:right">Money</span></div>`}${M.map(r => `<div class="sea-mr${r.me ? ' me' : ''}"><span class="k">${r.m ? (M.filter(x => x.m === r.m).length > 1 ? 'T' : '') + r.pos : '–'}</span><img src="${face(r.w)}" alt=""><b>${esc(nm(r.w))}${r.me ? ' <small>You</small>' : ''}${r.w === S.defending && S.season > 1 ? ` <span class="sea-dc" title="Defending Champ" aria-label="Defending Champ">${cupIco(13, 15)}</span>` : ''}</b><span class="w"${r.wins ? ` aria-label="${r.wins} win${r.wins > 1 ? 's' : ''}"` : ''}>${r.wins ? cupIco() + (r.wins > 1 ? `<span class="sea-dsp" style="font-size:13px;padding-top:3px">×${r.wins}</span>` : '') : ''}</span><span class="m">${usd(r.m)}</span></div>`).join('')}</div>
  </div>${btn}</div>`; }
function seasonClose() { /* after The Peach: the money title, the trophy shelf, Season N+1 */
  if (S.closed === S.season) return; const M = moneyRows(), me = M.find(r => r.me); tpaT('tour_season_end', { season: S.season, pos: me.pos, money_title: !!M[0].me });
  S.hist.unshift({ season: S.season, money: S.money[S.who] || 0, pos: me.pos, tied: M.filter(r => r.m === me.m).length > 1, title: M[0].me, leader: M[0].w, wins: S.res.map((r, i) => r && r.pos === 1 ? EV[i].cid : null).filter(Boolean), res: S.res.map(r => r && { lbl: r.lbl, tot: r.tot, pay: r.pay }), podium: M.slice(0, 3).map(r => ({ w: r.w, m: r.m })) });
  S.career = (S.career || 0) + (S.money[S.who] || 0); S.closed = S.season; save(); }
function scrFinale() { /* Neil 12 Dec: a green stage under the podium (no white line); a computer golfer on top: their photo and the cup, then where you finished */
  seasonClose(); const h = S.hist[0], P = h.podium, mine = h.title; musSt = mine ? 'moneyleader' : 'seasonover'; const wins = h.wins.length, top = P[0], tw = S.hist[0].leader;
  const pd = (r, k) => r ? `<div class="sea-pd"><img src="${face(r.w)}" alt="${esc(nm(r.w))}" style="width:var(--f${k});height:var(--f${k})${k === 1 ? ';border-color:#ffd23f;box-shadow:0 0 0 3px #1d2a1a' : ''}"><div style="color:#fffaf0;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%">${esc(nm(r.w))}</div><div class="sea-blk" style="height:var(--b${k});background:${['', '#ffd23f', '#dfe6ea', '#f3c79b'][k]}"><span class="sea-dsp" style="font-size:${[0, 34, 28, 24][k]}px">${k}</span><span class="sea-dsp" style="font-size:13px">${usdK(r.m)}</span></div></div>` : '<div></div>';
  const tWins = S.wins[tw] || 0, tUnd = S.res[4] && S.res[4].winner === tw;
  const mid = mine ? `<div class="sea-cupw">${cupArt(h.season, S.who, '100%', '100%')}</div>
    <div style="display:flex;flex-direction:column;align-items:center;gap:2px;color:#fffaf0"><div class="sea-dsp" style="font-size:var(--mf);line-height:1;color:#7fd05c">${usd(h.money)}</div><div style="font-size:17px;opacity:.9;text-align:center">${wins ? wins + ' Win' + (wins > 1 ? 's' : '') : 'No Wins'}${h.wins.includes('augusta') ? ' · The Peach Underwear' : ''} · 1st on the Tour</div></div>`
    : `<div class="sea-cupw sea-cw2"><div class="sea-pol2"><img src="${face(tw)}" alt="${esc(nm(tw))}"><div class="sea-dsp">${esc(nm(tw))}</div></div>${cupArt(h.season, tw, 'var(--cb)', 'calc(var(--cb) * 1.19)')}</div>
    <div style="display:flex;flex-direction:column;align-items:center;gap:2px;color:#fffaf0"><div class="sea-dsp" style="font-size:var(--wt);line-height:1;color:#ffd23f;white-space:nowrap">${esc(nm(tw))} Wins the Tour</div><div style="font-size:17px;opacity:.9;text-align:center">${usd(top.m)}${tWins ? ' · ' + tWins + ' Win' + (tWins > 1 ? 's' : '') : ''}${tUnd ? ' · The Peach Underwear' : ''}</div>
      <div class="sea-yf"><img src="${face(S.who)}" alt=""><span>You finished <b class="sea-dsp">${h.tied ? 'T' + h.pos : ord(h.pos)}</b> · ${usd(h.money)} · ${wins} Win${wins === 1 ? '' : 's'}</span></div></div>`;
  return `<div class="sea-scr sea-fin"><div class="sea-s">
    <div class="sea-head"><span class="sea-dsp sea-season">Season ${h.season} · Final</span><button type="button" class="sea-pill" data-go="money" data-v="final">Final List ›</button></div>
    <div class="sea-tc"><div class="sea-ttl">${mine ? 'Money Leader!' : 'Season Over'}</div></div>
    ${mid}
    <div style="display:flex;flex-direction:column;flex:none"><div class="sea-pod">${pd(P[1], 2)}${pd(P[0], 1)}${pd(P[2], 3)}</div><div class="sea-stg"></div></div>
  </div>${goBtn(`Season ${h.season + 1} ›`, 'nextseason')}</div>`; }

function shelf(h, cur) { /* EARLY_ROOM 7c (Neil 12 Dec): this season's shelf shows every trophy there is to win, dark until you win it; past seasons keep only what was won */
  const items = [], cnt = {}; (h.wins || []).forEach(c => { cnt[c] = (cnt[c] || 0) + 1; });
  const tr = (svg, lbl, won) => `<div class="sea-tr${won ? '' : ' out'}"><div class="sea-trh">${svg}</div><span class="sea-trl">${lbl}</span></div>`;
  if (cur) { EV.forEach(e => items.push(tr(art(SA[e.cid], 'var(--tw)', 'calc(var(--tw) * 1.24)', e.name + ' trophy' + (cnt[e.cid] ? '' : ', not won yet')), e.short === 'The Peach' ? 'Peach' : e.short, cnt[e.cid]))); items.push(tr(art(SA.undies, 'var(--tw)', 'var(--tw)', 'The Peach Underwear' + (cnt.augusta ? '' : ', not won yet')), 'Undies', cnt.augusta)); }
  else (h.wins || []).forEach(cid => { const e = EV.find(x => x.cid === cid); items.push(tr(art(SA[cid], 'var(--tw)', 'calc(var(--tw) * 1.24)', e.name + ' trophy'), e.short === 'The Peach' ? 'Peach' : e.short, 1)); if (cid === 'augusta') items.push(tr(art(SA.undies, 'var(--tw)', 'var(--tw)', 'The Peach Underwear'), 'Undies', 1)); });
  return `<div class="sea-shelf"><div class="sea-trs">${items.join('') || '<div class="sea-empty">No wins this season</div>'}</div><div class="sea-plank"></div><div class="sea-pl"><span class="sea-plate">Season ${h.season}</span><span style="font-size:13px;opacity:.9">${cur ? 'In Progress · ' : ''}<span class="sea-dsp" style="font-size:13px;color:#7fd05c">${usd(h.money)}</span>${cur ? ' So Far' : ''}</span></div></div>`; }
function scrTrophies() {
  const titles = S.hist.filter(h => h.title), cur = S.closed === S.season ? null : { season: S.season, money: S.money[S.who] || 0, wins: S.res.map((r, i) => r && r.pos === 1 ? EV[i].cid : null).filter(Boolean) };
  const career = (S.career || 0) + (cur ? cur.money : 0), nWins = S.hist.reduce((a, h) => a + h.wins.length, 0) + (cur ? cur.wins.length : 0);
  const rep = S.rep, tone = rep.h + rep.s + rep.c ? [['Humble', rep.h], ['Steady', rep.s], ['Cocky', rep.c]].sort((a, b) => b[1] - a[1])[0][0] : '';
  return `<div class="sea-scr sea-tro3 nob"><div class="sea-s">
    <div class="sea-head"><button type="button" class="sea-pill" data-go="hub" data-nav="pop">‹ Tour</button></div>
    <div class="sea-tc" style="gap:4px"><div class="sea-ttl hop" aria-label="Trophy Room">${hopT('Trophy Room')}</div><div style="font-size:17px;opacity:.9">Season ${S.season} · ${nWins} Win${nWins === 1 ? '' : 's'}${tone ? ' · ' + tone : ''}</div>
      <div class="sea-cm"><span class="sea-dsp" style="font-size:12px;opacity:.8">Career Money</span><span class="sea-dsp" style="font-size:22px;line-height:1;color:#7fd05c">${usd(career)}</span></div></div>
    <div class="sea-case"><span class="sea-dsp sea-ct">Money Titles</span>${titles.length ? titles.map(h => `<div class="sea-tr">${cupArt(h.season, S.who, 54, 64)}<span class="sea-plate s">Season ${h.season}</span></div>`).join('') : `<div class="sea-tr out">${art({ vb: SA.cup.vb, g: SA.cup.g.replace('>SEASON 1<', '><').replace('>NEIL<', '><') }, 64, 76, 'The Tee Party Cup, not won yet')}<span class="sea-trl" style="font-size:13px">Win the money list</span></div>`}</div>
    ${cur ? shelf(cur, true) : ''}${S.hist.map(h => shelf(h, false)).join('')}
  </div></div>`; }
const teeing = day => `<div class="sea-scr sea-teeing" style="background:${ev().col}"><div class="sea-tee">${crestEl(ev().cid, 96)}<div class="sea-dsp" style="font-size:26px;color:#fffaf0">${esc(ev().name)}</div><div style="color:#fffaf0;font-size:18px">Day ${day} · Teeing off…</div></div></div>`;

/* ---------- what each button does ---------- */
function resume() { mount(); if (!resume.pinged) { resume.pinged = 1; tpaT('tour_open', { has_career: !!S, season: S ? S.season : 0, event: S ? S.ev : 0 }); } if (!S) return showScr(scrStart()); const st = S.stage;
  if (st === 'board' && S.f) return showScr(scrBoard()); if (st === 'final' && S.f) return showScr(scrBoard(true)); if (st === 'interview' && S.f) { settle(); root._qs = null; return showScr(scrInterview(0)); } if (st === 'payday' && S.f) return showScr(scrPayday()); if (st === 'money') return showScr(scrMoney('after')); if (st === 'finale') return showScr(scrFinale());
  if (st.startsWith('play')) S.stage = 'hub'; showScr(scrHub()); }
function after() { /* the interview's done (or skipped): Payday if you made money, else the money list */
  settle(); const mine = finalBoard().find(r => r.me); const nx = S.f.ev + 1; S.ev = nx; S.stage = mine.pay ? 'payday' : 'money'; save(); showScr(mine.pay ? scrPayday() : scrMoney('after')); }
const ACT = {
  home() { close(); },
  pick(w, b) { root.querySelectorAll('.sea-g').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); root._who = w; const l = root.querySelector('.sea-who'); if (l) l.textContent = whoLine(w); const i = root.querySelector('#seaNm'); if (i && (!i.value.trim() || roster().some(x => cname(x) === i.value.trim()))) i.value = cname(w); },
  begin() { const i = root.querySelector('#seaNm'), n = cleanName(i && i.value) || cname(root._who || 'neil'), w = root._who || (root.querySelector('.sea-g.on') || {}).dataset?.v || 'neil';
    S = fresh(); S.name = n; S.who = w; save(); tpaT('tour_career_start', { golfer: w }); if (i && i.dataset.t) try { localStorage.setItem(NAME_K, n); } catch (e) {} /* the shared name: whichever box you typed it in last fills the others next time (only a typed name, never a golfer's) */ showScr(scrHub()); },
  hub() { S.stage = 'hub'; root._peach = false; save(); showScr(scrHub()); },
  booth(d) { const day = +d || 1; if (!S.f || S.f.ev !== S.ev) newField(); if (day === 1 && S.ev === 4 && !root._peach) { root._peach = true; return showScr(scrPeach()); } root._peach = false; S.stage = 'hub'; save(); showScr(scrBooth(day)); },
  line() { const L = root._lines || []; if (root._li + 1 < L.length) { root._li++; speak(L, root._li); autoLine(); } else { clearTimeout(lineTO); teeIn(); } }, /* (v943: a tap on the bubble moves on sooner) */
  tee() { play(root._day || 1); },
  answer(v) { const [qi, ai] = v.split(':').map(Number); S.rep[['h', 's', 'c'][ai]]++; save(); if (root._qs && qi + 1 < root._qs.length) showScr(scrInterview(qi + 1)); else { root._qs = null; after(); } },
  after() { root._qs = null; after(); },
  interview() { settle(); S.stage = 'interview'; save(); root._qs = null; showScr(scrInterview(0)); }, /* (the money and the win are counted first: Fern's "first win" and money-list place are right) */
  money(v) { if (v === 'after') { S.stage = 'money'; save(); } showScr(scrMoney(v)); },
  finale() { S.stage = 'finale'; save(); showScr(scrFinale()); },
  nextseason() { if (S.closed !== S.season) return; const h = S.hist[0]; S.defending = h ? h.leader : null; S.season++; S.ev = 0; S.money = {}; S.wins = {}; S.res = []; S.f = null; S.stage = 'hub'; save(); showScr(scrHub()); },
  trophies() { showScr(scrTrophies()); },
  endask() { closeModal(); const m = document.createElement('div'); m.className = 'sea-modal'; m.innerHTML = `<div class="sea-conf qcard card" role="alertdialog" aria-modal="true" aria-labelledby="seaEndT"><b id="seaEndT">End Your Career?</b><p>A new career starts from Season 1</p><div class="qb"><button type="button" class="btn" data-go="endno">Cancel</button><button type="button" class="btn quit" data-go="endcareer">End Career</button></div></div>`; /* (v942, Neil 13 Dec: one line, and the quit-round dialog's look) */ root.appendChild(m); m.addEventListener('click', e => { if (e.target === m) closeModal(); }); },
  endno() { closeModal(); },
  endcareer() { closeModal(); tpaT('tour_career_end', { season: S ? S.season : 0 }); S = null; try { localStorage.removeItem(K); } catch (e) {} showScr(scrStart()); } }; /* (Neil 12 Dec: End Career on the hub, with a confirm card you can throw away = Cancel) */
function closeModal() { const m = root && root.querySelector('.sea-modal'); if (m) m.remove(); }
ACT.payday = () => showScr(scrPayday());

/* ---------- in the round: the pink box is the tournament total, a medal with your place, the leaderboard on a tap, the fly-over card, the ticker ---------- */
let med = null, panel = null, sheet = null, lastPos = null;
function medal(R) { const p = $('#player'); if (!p) return; if (!med) { med = document.createElement('span'); med.className = 'seaMed'; med.setAttribute('aria-hidden', 'true'); } if (med.parentNode !== p) p.appendChild(med); const r = R.find(x => x.me); if (med._t !== r.lbl) { med._t = r.lbl; med.textContent = r.lbl; med.classList.toggle('lead', r.pos === 1); } }
function parText() { if (!liveOk()) return null; const t = myToday(), R = liveRows(); try { medal(R); } catch (e) {} if (panel && !panel.hidden && panel._k !== t.m + '|' + t.d) fillPanel(); return tp((S.live.day === 2 ? S.f.me[0] : 0) + t.d); }
function hook() { mount();
  if (typeof MPX !== 'undefined' && MPX) { const op = MPX.parText; MPX.parText = function () { const r = op ? op.call(MPX) : null; return r != null ? r : parText(); }; }
  else if (typeof hudPar === 'function') { const oh = hudPar; window.hudPar = function (noFit) { oh(noFit); const t = parText(), el = document.getElementById('hudPar'); if (t != null && el && el._t !== t) { el._t = t; el.textContent = t; } }; }
  const osr = window.showRoundCard; if (typeof osr === 'function') window.showRoundCard = function () { hidePanel(); const r = osr.apply(this, arguments); try { if (liveOk() && finishDay()) { $('#resBtns').innerHTML = '<button class="btn go" data-a="quit">Continue</button>'; } } catch (e) { console.error(e); } return r; };
  const og = HOLELOAD.go; HOLELOAD.go = function (n, holes) { if (panel) panel.hidden = true; let before = null; try { if (liveOk()) { const t = myToday(), last = G.parPend && G.parPend.n === HOLE_N ? G.parPend.d : G.stroke - HOLE.par; before = board(S.live.day, Math.max(0, t.m - 1), t.d - last); } } catch (e) {} const r = og.apply(this, arguments); if (before) setTimeout(() => ticker(before), 0); return r; };
  const pl = $('#player'); if (pl) pl.addEventListener('click', e => { if (!liveOk()) return; e.stopImmediatePropagation(); e.preventDefault(); togglePanel(); }, true); /* (v943, Neil 13 Dec: a tap anywhere on the golfer's HUD opens the leaderboard; no hand switch in a season round) */
  const boot = $('#boot'); if (boot) new MutationObserver(() => { if (!S || !S.live || !S.live.started || !BOOT.on || boot.hidden || !boot.classList.contains('home')) return; /* (the home screen itself, not a loading cover) */ const done = !!S.live.done; endLive(done); if (med) med.remove(); resume(); /* (v943, Neil 13 Dec: no 'Round not finished' toast after quitting; the day still starts again from hole 1) */ }).observe(boot, { attributes: true, attributeFilter: ['hidden', 'class'] });
  const rs = $('#result'); if (rs) new MutationObserver(() => { if (!rs.hidden && panel) panel.hidden = true; }).observe(rs, { attributes: true, attributeFilter: ['hidden'] }); /* (QA: the panel isn't left over the hole card) */
  const pbS = $('#playBtn'); if (pbS) pbS.addEventListener('click', () => { if (seaPlay || !S || !S.live) return; /* v944: the player's own Play on the home screen: a leftover season day ends (it starts again from hole 1, as a quit does) */ endLive(false); }, true);
  const fu = $('#flyUI'); if (fu) new MutationObserver(() => { if (fu.hidden) return; if (panel) panel.hidden = true; if (root && !root.hidden && root.querySelector('.sea-teeing')) { close(); if (S && S.live) { S.live.started = true; save(); } } if (liveOk()) flyCard(fu); else fu.querySelectorAll('.seaFly, .seaChip').forEach(x => x.remove()); }) /* (v944: never the season's card in another round) */ /* (perf QA: the Teeing off cover lifts as the fly-over appears, not on the next timer tick) */.observe(fu, { attributes: true, attributeFilter: ['hidden'] });
  addHomeBtn(); }
function rowsHtml(R, cls) { return R.map(r => `<div class="${cls}${r.me ? ' me' : ''}"><span class="p">${r.lbl}</span><img src="${face(r.w)}" alt=""><b>${esc(nm(r.w))}</b><span class="t${r.tot < 0 ? ' u' : ''}">${tp(r.tot)}</span><span class="h">${r.thru >= S.f.n ? 'F' : r.thru}</span></div>`).join(''); }
function top4(R) { const me = R.find(r => r.me); return R.indexOf(me) < 4 ? R.slice(0, 4) : R.slice(0, 3).concat(me); }
function fillPanel() { const R = liveRows(), t = myToday(); panel._k = t.m + '|' + t.d; panel.innerHTML = `<div class="sp-h" style="background:${ev(S.live.ev).col}"><span class="sea-dsp">Day ${S.live.day} · Thru ${t.m}</span><span class="sp-td">Today <i class="sea-dsp">${tp(t.d)}</i></span></div>${rowsHtml(top4(R), 'sea-fr')}<button type="button" class="sea-dsp sp-full">Full Leaderboard ›</button>`; }
function togglePanel() { if (panel && !panel.hidden) return hidePanel(); if (!panel) { panel = document.createElement('div'); panel.id = 'seaPanel'; document.body.appendChild(panel); panel.addEventListener('click', e => { if (e.target.closest('.sp-full')) openSheet(); }); } mountCss(); fillPanel(); const r = $('#player').getBoundingClientRect(); panel.style.left = Math.max(8, r.left - 6) + 'px'; panel.style.top = (r.bottom + 22) + 'px'; panel.hidden = false; }
function hidePanel() { if (panel) panel.hidden = true; if (sheet) sheet.hidden = true; }
addEventListener('pointerdown', e => { if (panel && !panel.hidden && !panel.contains(e.target) && !e.target.closest('#player, #hudPar')) panel.hidden = true; }, true); /* (QA: a tap anywhere else closes the leaderboard panel) */
function openSheet() { if (!liveOk()) return; mountCss(); if (!sheet) { sheet = document.createElement('div'); sheet.id = 'seaSheet'; document.body.appendChild(sheet); sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('.ss-x')) sheet.hidden = true; }); sheetSwipe(sheet); }
  const e = ev(S.live.ev), R = liveRows(), me = R.find(r => r.me), back = me.tot - R[0].tot, day = S.live.day;
  sheet.innerHTML = `<div class="ss-b" role="dialog" aria-label="Full leaderboard"><button type="button" class="ss-x" aria-label="Close the leaderboard"><span></span></button><div class="ss-h">${crestEl(e.cid, 42)}<div style="flex:1;min-width:0"><div class="sea-dsp" style="font-size:19px;line-height:1">${esc(e.name)}</div><div style="font-size:15px;display:flex;align-items:center;gap:6px">Day ${day} <span class="sea-dsp ss-live"><i></i>Live</span></div></div></div>
    <div class="sea-fl hd sea-dsp"><span style="text-align:center">Pos</span><span></span><span>Golfer</span><span style="text-align:center">D1</span><span style="text-align:center">Today</span><span style="text-align:center">Thru</span><span style="text-align:right">Tot</span></div>
    <div class="ss-l">${R.map(r => `<div class="sea-fl${r.me ? ' me' : ''}"><span class="p">${r.lbl}</span><img src="${face(r.w)}" alt=""><b>${esc(nm(r.w))}</b><span class="n" style="opacity:.6">${day === 2 ? tp(r.d1) : '–'}</span><span class="n${r.today < 0 ? ' u' : ''}">${tp(r.today)}</span><span class="n${r.thru >= S.f.n ? ' f' : ''}">${r.thru >= S.f.n ? 'F' : r.thru}</span><span class="t${r.tot < 0 ? ' u' : ''}">${tp(r.tot)}</span></div>`).join('')}</div>
    <div class="ss-f"><span>Chip Thinks ${tp(S.f.guess)} Wins It</span><span class="sea-dsp" style="font-size:13px;color:#ffd23f">${me.pos === 1 ? (R[1] && R[1].tot === me.tot ? 'You\'re Tied for the Lead' : 'You Lead') : `You're ${back} Back`}</span></div></div>`;
  sheet.hidden = false; if (panel) panel.hidden = true; }
function sheetSwipe(sh) { /* v943 (Neil 13 Dec): the full leaderboard swipes down to close (from its list only once the list is at the top) */
  let y0 = null, t0 = 0, dy = 0, on = false, b = null;
  const start = (y, t, tg) => { b = sh.querySelector('.ss-b'); if (!b || !b.contains(tg)) return; y0 = y; t0 = t; dy = 0; on = false; };
  const move = (y, e) => { if (y0 == null) return; const d = y - y0; if (!on) { if (d < 7) { if (d < -7) y0 = null; return; } const l = e.target.closest && e.target.closest('.ss-l'); if (l && l.scrollTop > 0) { y0 = null; return; } on = true; b.style.transition = 'none'; } dy = Math.max(0, d); b.style.transform = `translateY(${dy}px)`; if (e.cancelable) e.preventDefault(); };
  const end = t => { if (y0 == null) return; y0 = null; if (!on) return; const v = dy / Math.max(1, t - t0); b.style.transition = 'transform .2s ease-out'; if (dy > 90 || v > .6) { b.style.transform = 'translateY(105%)'; const bb = b; setTimeout(() => { sh.hidden = true; bb.style.transform = bb.style.transition = ''; }, 200); } else b.style.transform = ''; };
  sh.addEventListener('touchstart', e => start(e.touches[0].clientY, e.timeStamp, e.target), { passive: true }); sh.addEventListener('touchmove', e => move(e.touches[0].clientY, e), { passive: false }); sh.addEventListener('touchend', e => end(e.timeStamp)); sh.addEventListener('touchcancel', e => end(e.timeStamp));
  sh.addEventListener('mousedown', e => start(e.clientY, e.timeStamp, e.target)); addEventListener('mousemove', e => { if (y0 != null) move(e.clientY, e); }); addEventListener('mouseup', e => end(e.timeStamp)); }
function chipSays(R) { const me = R.find(r => r.me), back = me.tot - R[0].tot, h = (HOLES || [])[HOLE_N - 1] || HOLE, par = h && h.par;
  if (myToday().m === 0) return S.live.day === 1 ? `Here we go! The first tee at ${theEv(ev(S.live.ev))}.` : me.pos === 1 ? (R[1] && R[1].tot === me.tot ? `${S.name} starts Day 2 tied for the lead.` : `${S.name} starts Day 2 in front. Let's see if they hold on.`) : `${S.name} starts Day 2 ${back} back.`;
  if (me.pos === 1 && R[1] && R[1].tot > me.tot) return `${S.name} leads by ${R[1].tot - me.tot}. Can they keep it rolling?`;
  if (me.pos === 1) return 'Tied at the top. Every shot counts now.';
  const left = S.f.n - myToday().m; /* (QA 13 Dec: the last holes of Day 2 got "Plenty of golf left") */
  if (S.live.day === 2 && left === 1) return back === 1 ? '1 back. A birdie here forces a playoff.' : back === 2 ? (par === 5 ? '2 back. Needs an eagle here to force a playoff.' : '2 back. Needs a miracle on the last.') : `${back} back. One last hole. Finish strong.`;
  if (S.live.day === 2 && left <= 3 && back <= 2) return `${back} back with ${left} to play. Running out of holes.`;
  if (back <= 2) return `${back} back${par === 5 ? ', and this par 5 is a birdie chance' : par === 3 ? `. ${S.name} needs to find the green and give themselves a look` : '. Plenty of golf left'}.`;
  if (back <= 5) return `${back} back. Needs a run of birdies.`;
  return `${back} back. Time to go for broke.`; }
function flyCard(fu) {
  mountCss(); const R = liveRows(), me = R.find(r => r.me), back = me.tot - R[0].tot, e = ev(S.live.ev), fb = fu.querySelector('.fbug') || fu; let c = fu.querySelector('.seaFly'); fu.querySelectorAll('.seaChip').forEach(x => x.remove()); /* v950: Chip lives in the card's footer now */
  if (!c) { c = document.createElement('div'); c.className = 'seaFly'; } if (c.parentNode !== fb) fb.appendChild(c); /* (v950: in the hole card, where the course record card goes) */
  const top = R.slice(0, 5); if (!top.includes(me)) top[4] = me;
  c.innerHTML = `<div class="sf-h" style="background:${e.col}"><img src="${crest(e.cid)}" alt=""><span class="sea-dsp" style="flex:1;font-size:14px;padding-top:3px">Leaderboard</span><span class="sea-dsp sf-d">Day ${S.live.day}</span></div><div class="sea-fr hd sea-dsp"><span style="text-align:center">Pos</span><span></span><span>Golfer</span><span style="text-align:right">Tot</span><span style="text-align:right">Thru</span></div>${rowsHtml(top, 'sea-fr')}<div class="sf-chip"><div class="sf-cf">${rig('chip', 38, 'always', { head: true })}</div><div class="sf-ct"><div class="sea-dsp sf-cn">Chip · TPTV</div><div class="sf-cl">${esc(chipSays(R))}</div></div></div>`; /* (v950: Chip in the card) */ /* (Neil 12 Dec: no Full Leaderboard link on the fly-over card) */
  setTimeout(() => { const s = c.querySelector('.sf-cf svg.tpr'); if (s) s.setAttribute('class', 'tpr tp-live tp-listen rig-chip'); }, 3200); }
function ticker(before) { /* TPTV: a line when the board moves in a big way (you take the lead, you climb into the top 3, someone else takes over) */
  let R; try { R = liveRows(); } catch (e) { return; } const me = R.find(r => r.me), was = before.find(r => r.me), lead = R[0], lead0 = before[0]; let msg = null, who = me.w;
  if (me.pos === 1 && was.pos !== 1) msg = `${S.name} ${R[1] && R[1].tot === me.tot ? 'joins the lead' : 'takes the lead'} at ${tp(me.tot)}!`;
  else if (me.pos === 1 && was.pos === 1 && before.filter(r => r.tot === was.tot).length > 1 && !(R[1] && R[1].tot === me.tot)) msg = `${S.name} takes the outright lead at ${tp(me.tot)}.`;
  else if (me.pos <= 3 && was.pos > 3) msg = `${S.name} climbs into ${me.lbl.startsWith('T') ? 'a tie for ' + ord(me.pos) : ord(me.pos)}.`;
  else if (was.pos === 1 && me.pos !== 1) { msg = `${nm(lead.w)} passes ${S.name} for the lead.`; who = lead.w; }
  else if (!lead.me && lead.w !== lead0.w && !(R[1] && R[1].tot === lead.tot)) { /* (QA 13 Dec: only an outright new leader; a tie, or a tie re-ordered by holes played, says nothing) */ msg = `${nm(lead.w)} takes the lead at ${tp(lead.tot)}.`; who = lead.w; }
  if (!msg) return; let n = 0; let calm = 0; const iv = setInterval(() => { n++; const pill = $('#holePill'), busy = document.getElementById('app')?.classList.contains('droning') || !$('#flyUI').hidden || !$('#result').hidden || (typeof HOLESYS !== 'undefined' && HOLESYS.busy) || (pill && !pill.hidden) || $('#holeLdr')?.classList.contains('on'); if (!liveOk() || n > 80) return clearInterval(iv); if (busy) { calm = 0; return; } if (++calm < 3) return; clearInterval(iv); showTicker(who, msg); }, 500); } /* (QA 13 Dec: waits for the hole card to go, the next hole to be built and its fly-over to be done, then 1.5 s of calm, so it never sits over the hole card or the fly-over's leaderboard) */
function showTicker(who, msg) { mountCss(); if (panel) panel.hidden = true; const t = document.createElement('div'); t.className = 'seaTk'; t.setAttribute('role', 'status'); t.innerHTML = `<span class="tv sea-dsp">TPTV</span><span class="msg"><img src="${face(who)}" alt=""><span>${esc(msg)}</span></span>`; const r = $('#player')?.getBoundingClientRect(), tr = $('#tr')?.getBoundingClientRect(), base = Math.max(r ? r.bottom + 24 : 100, tr && tr.height ? tr.bottom : 0) + 10; let at = -1;
  const place = () => { const s = document.getElementById('say'); let y = base; if (s && !s.hidden && s.offsetHeight) y = Math.max(y, s.getBoundingClientRect().bottom + 10); y = Math.round(y); if (y !== at) { at = y; t.style.top = y + 'px'; } }; /* (Neil 13 Dec: below the golfer's speech bubble while one is up) */
  place(); document.body.appendChild(t); try { if (typeof SND !== 'undefined' && SND.tptv) SND.tptv(); } catch (e) {} /* (Neil 13 Dec: the broadcast blip, sound_v1_tptv) */ const iv = setInterval(place, 250); requestAnimationFrame(() => t.classList.add('on')); setTimeout(() => { t.classList.remove('on'); setTimeout(() => { clearInterval(iv); t.remove(); }, 400); }, 4500); }
function mountCss() { mount(); }

/* the home screen's Season button (19A): next to Multiplayer; the install button goes icon-only beside it */
function addHomeBtn() { const mp = $('#mpBtn'); if (!mp || $('#seaBtn')) return; mountCss(); const b = document.createElement('button'); b.type = 'button'; b.className = 'appBtn mpBtn seaBtn'; b.id = 'seaBtn';
  b.innerHTML = `<svg viewBox="0 0 16 18" aria-hidden="true"><path d="M3 1h10v4q0 6-5 7q-5-1-5-7z M6 12h4v3H6z M4 15h8v2H4z" fill="#fffaf0" stroke="currentColor" stroke-width="1.6"/></svg>Season`; mp.after(b);
  b.addEventListener('click', e => { e.stopPropagation(); if (inRoom()) return; resume(); });
  const ib = $('#installBtn'); if (ib) { ib.setAttribute('aria-label', 'Add to home screen'); [...ib.childNodes].forEach(n => { if (n.nodeType === 3 && n.textContent.trim()) { const s = document.createElement('span'); s.className = 'seaLbl'; s.textContent = n.textContent; n.replaceWith(s); } }); }
  document.documentElement.classList.add('seaHome'); }

const CSS = `
#season{position:fixed;inset:0;z-index:2147483000;font-family:var(--font-hand,'Patrick Hand',system-ui);color:#1d2a1a;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;--side:20px;--btnB:14px;--btnH:70px;--btnF:34px;--tt:44px;--crest:48px;--row:34px;--pc:118px;--und:96px;--pf:28px;--cup:110px;--nmf:30px;--mf:42px;--f1:72px;--f2:58px;--f3:52px;--b1:110px;--b2:82px;--b3:64px;--cb:132px;--wf:128px;--wt:30px;--tw:46px}
#season[hidden]{display:none}
#season input{-webkit-user-select:text;user-select:text}
@media (max-height:720px){#season{--side:16px;--btnB:10px;--btnH:62px;--btnF:31px;--tt:36px;--crest:40px;--row:28px;--pc:88px;--und:72px;--pf:24px;--cup:84px;--nmf:26px;--mf:34px;--f1:56px;--f2:46px;--f3:42px;--b1:84px;--b2:62px;--b3:48px;--cb:74px;--wf:70px;--wt:24px;--tw:42px}}
#season .sea-scr{position:absolute;inset:0;overflow:hidden;background:#bfe6ff}
#season .sea-s{position:absolute;inset:0;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:12px;padding:max(14px,calc(env(safe-area-inset-top,0px) + 6px)) max(var(--side),env(safe-area-inset-right,0px)) calc(var(--btnB) + var(--btnH) + 20px + env(safe-area-inset-bottom,0px)) max(var(--side),env(safe-area-inset-left,0px));box-sizing:border-box}
@media (max-height:720px){#season .sea-s{gap:8px}}
#season .sea-dsp{font-family:var(--font-display,'Luckiest Guy',system-ui);letter-spacing:.03em;font-weight:400}
@media (max-height:700px){html.hshort #season .sea-ttl{font-size:clamp(44px,13.5vw,52px)}}#season .sea-s>.sea-tc:first-of-type,#season .sea-s>.sea-head+.sea-tc{margin-top:var(--ttlTop)}#season{--ttlTop:calc(max(4vh,calc(max(env(safe-area-inset-top,0px),var(--sat0,0px)) + 30px),58px) - max(14px,calc(env(safe-area-inset-top,0px) + 6px)) + 3px)} /* sea-ttlTop (v942): the title's top where the home screen's TEE PARTY is */#season .sea-ttl{font-size:clamp(48px,15.5vw,62px);white-space:nowrap;font-family:var(--font-display,'Luckiest Guy',system-ui);color:#ffd23f;line-height:1;transform:rotate(-3deg);text-shadow:3px 0 0 #1d2a1a,-3px 0 0 #1d2a1a,0 3px 0 #1d2a1a,0 -3px 0 #1d2a1a,2.2px 2.2px 0 #1d2a1a,-2.2px -2.2px 0 #1d2a1a,2.2px -2.2px 0 #1d2a1a,-2.2px 2.2px 0 #1d2a1a,4px 6px 0 #1d2a1a;letter-spacing:.02em}
#season .sea-pt{font-family:var(--font-display,'Luckiest Guy',system-ui);color:#ffb38a;line-height:1;transform:rotate(-3deg);text-shadow:3px 0 0 #1d2a1a,-3px 0 0 #1d2a1a,0 3px 0 #1d2a1a,0 -3px 0 #1d2a1a,2.2px 2.2px 0 #1d2a1a,-2.2px -2.2px 0 #1d2a1a,2.2px -2.2px 0 #1d2a1a,-2.2px 2.2px 0 #1d2a1a,4px 6px 0 #1d2a1a}
#season .sea-go{position:absolute;left:max(var(--side),env(safe-area-inset-left,0px));right:max(var(--side),env(safe-area-inset-right,0px));bottom:calc(var(--btnB) + env(safe-area-inset-bottom,0px));height:var(--btnH);display:flex;align-items:center;justify-content:center;box-sizing:border-box;background:#ffd23f;border:4px solid #1d2a1a;border-radius:20px 16px 22px 15px;box-shadow:4px 6px 0 #1d2a1a;color:#1d2a1a;font:var(--btnF)/1 var(--font-display,'Luckiest Guy',system-ui);letter-spacing:.04em;padding:4px 10px 0;white-space:nowrap;transform:rotate(-.6deg);cursor:pointer;z-index:2}
#season .sea-go:active{transform:translate(0,3px) rotate(-.6deg);box-shadow:2px 3px 0 #1d2a1a}
#season .sea-head{display:flex;justify-content:space-between;align-items:center;gap:8px;flex:none;position:absolute;z-index:3;top:max(6px,calc(max(env(safe-area-inset-top,0px),var(--sat0,0px)) - 10px));left:max(10px,env(safe-area-inset-left,0px));right:max(10px,env(safe-area-inset-right,0px))} /* v942: where the home screen's top buttons are */#season .sea-scr.nob .sea-s{padding-bottom:calc(22px + env(safe-area-inset-bottom,0px))}#season .sea-me{flex-direction:column;align-items:stretch;gap:8px}#season .sea-meb{display:flex;align-items:center;gap:12px;background:none;border:0;padding:0;margin:0;color:inherit;font:inherit;text-align:left;cursor:pointer;width:100%}#season .sea-mep{display:flex;gap:8px;justify-content:flex-end}#season .sea-mp{font-size:11px;padding:6px 10px 3px;border-width:2.5px;box-shadow:2px 2px 0 #000}#season .sea-mp svg{width:12px;height:14px}#season .sea-grid{display:flex!important;flex-wrap:wrap;justify-content:center}#season .sea-grid>.sea-g{width:calc((100% - 30px) / 6);box-sizing:border-box}#season .sea-modal .qcard{width:min(320px,100%);box-sizing:border-box;padding:14px 14px 15px;text-align:center;transform:rotate(-1deg);color:var(--ink,#1d2a1a)}#season .sea-modal .qcard b{display:block;font:24px/1.05 var(--font-display,'Luckiest Guy',system-ui);margin-top:2px}#season .sea-modal .qcard p{margin:5px 0 0;font-size:18px;line-height:1.2;opacity:.8}#season .sea-modal .qb{display:flex;gap:10px;margin-top:12px}#season .sea-modal .qcard{animation:qIn .22s cubic-bezier(.3,1.3,.5,1) both}#season .sea-modal{animation:seaFade .18s ease-out both}@keyframes seaFade{from{opacity:0}to{opacity:1}} /* v943 (Neil 12:11-12:12): a bigger line, less space, and the quit dialog's pop-in */#season .sea-modal .btn{font-size:15px;white-space:nowrap;padding-left:6px;padding-right:6px;flex:1 1 0}
#season .sea-hl{display:flex;align-items:center;gap:8px}
#season .sea-pill{display:inline-flex;align-items:center;gap:6px;font:13px/1 var(--font-display,'Luckiest Guy',system-ui);letter-spacing:.03em;background:#fffaf0;color:#1d2a1a;border:3px solid #1d2a1a;border-radius:999px;padding:7px 12px 4px;box-shadow:2px 3px 0 #1d2a1a;cursor:pointer;white-space:nowrap}
#season .sea-pill.red{background:#c41f62;color:#fff}
#season .sea-pill svg{margin-top:-3px}
#season .sea-season{font-size:13px;background:#ff5fa2;color:#fff;border:3px solid #1d2a1a;border-radius:999px;padding:6px 12px 3px;box-shadow:2px 3px 0 #1d2a1a;transform:rotate(-2deg);display:inline-block}
#season .sea-tc{display:flex;flex-direction:column;align-items:center;gap:6px;flex:none}
#season .sea-tour{font-size:22px;color:#fffaf0;background:#1d2a1a;border-radius:10px;padding:5px 14px 2px;transform:rotate(2deg)}
@media (max-height:720px){#season .sea-tour{font-size:18px}}
#season .sea-sub{font-size:15px;line-height:1.15;-webkit-text-stroke:.4px currentColor;opacity:.9}
#season .sea-sub2{font-size:18px;opacity:.85;text-align:center}
#season .sea-note{font-size:15px;line-height:1.2;opacity:.8}
#season .sea-pk{font-family:var(--font-display,'Luckiest Guy',system-ui);font-weight:400;font-size:14px;letter-spacing:.02em;color:#c41f62}
#season .sea-bgsky{position:absolute;inset:0;background:linear-gradient(#8fd0f5 0,#bfe6ff 46%,#6cbf4a 46%,#5cb043 100%)}
#season .sea-me{position:relative;display:flex;align-items:center;gap:12px;background:#1d2a1a;color:#fffaf0;border:3px solid #1d2a1a;border-radius:18px;padding:10px 14px 10px 12px;box-shadow:3px 5px 0 #ff5fa2;transform:rotate(-1deg);font:inherit;text-align:left;cursor:pointer;flex:none}
#season .sea-me img{width:62px;height:62px;border-radius:14px;border:3px solid #ffd23f;flex:none;background:#bfe6ff;box-sizing:border-box}
@media (max-height:720px){#season .sea-me{padding:7px 12px}#season .sea-me img{width:50px;height:50px}}
#season .sea-mel{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px;overflow:hidden}
#season .sea-mlink{align-self:flex-start;font-size:11px;background:#fffaf0;color:#1d2a1a;border-radius:999px;padding:4px 8px 1px;margin-top:2px}
#season .sea-mer{display:flex;flex-direction:column;align-items:flex-end;gap:2px}
#season .sea-big{font-size:27px;line-height:1;color:#ffd23f;white-space:nowrap}
#season .sea-you{position:absolute;left:-8px;top:-12px;font-size:11px;background:#ff5fa2;color:#fff;border:2.5px solid #1d2a1a;border-radius:8px;padding:4px 7px 1px;transform:rotate(-8deg)}
#season .sea-def{position:absolute;right:-6px;top:-13px;font-size:11px;background:#ffd23f;color:#1d2a1a;border:2.5px solid #1d2a1a;border-radius:8px;padding:4px 7px 1px;transform:rotate(5deg)}
#season .sea-evs{display:flex;flex-direction:column;gap:10px;flex:none}
@media (max-height:720px){#season .sea-evs{gap:7px}}
#season .sea-ev{position:relative;display:flex;align-items:center;gap:10px;background:#fffaf0;border:3px solid #1d2a1a;border-radius:16px;box-shadow:3px 4px 0 #1d2a1a;padding:9px 12px}
@media (max-height:720px){#season .sea-ev{padding:5px 12px}#season .sea-evs{gap:10px}#season .sea-ev.next,#season .sea-ev.major:not(.played){padding-top:10px}#season .sea-tag{font-size:11px;top:-12px;padding:3px 7px 0}} /* (QA: on SE the tags sat on the event names) */
#season .sea-ev.played{background:#e9e4d4}
#season .sea-ev.next{border-color:#ff5fa2;box-shadow:0 0 0 3px #1d2a1a,4px 6px 0 3px #1d2a1a}
#season .sea-ev.later{opacity:.6}
#season .sea-ev.major.later{opacity:.75;background:#ffe3cf}
#season .sea-ev.major.next{background:#ffe3cf}
#season .sea-ev.major .sea-evn{color:#1f6b3a}
#season .sea-tag{position:absolute;left:12px;top:-13px;font:12px/1 var(--font-display,'Luckiest Guy',system-ui);letter-spacing:.03em;background:#ff5fa2;color:#fff;border:2.5px solid #1d2a1a;border-radius:8px;padding:4px 8px 1px;transform:rotate(-3deg);box-shadow:2px 3px 0 #1d2a1a;z-index:1}
#season .sea-tag.maj{background:#1f6b3a;color:#ffd23f}#season .sea-ev .sea-tag,#season .sea-ev .sea-tag[class]{position:relative;left:auto;top:-1px;display:inline-block;vertical-align:middle;margin-right:7px;font-size:11px;padding:3px 6px 0;border-width:2px;transform:rotate(-2deg);box-shadow:1.5px 2px 0 #1d2a1a;-webkit-text-stroke:0;opacity:1}#season .sea-ev.next,#season .sea-ev.major:not(.played){padding-top:9px}@media (max-height:720px){#season .sea-ev.next,#season .sea-ev.major:not(.played){padding-top:5px}} /* v953: the tags inside the tile, before the course name */
#season .sea-crest{border-radius:50%;background:#fffaf0;border:3px solid #1d2a1a;display:flex;align-items:center;justify-content:center;flex:none;overflow:hidden;box-sizing:border-box;width:var(--crest);height:var(--crest)}
#season .sea-crest img{width:78%;height:78%;object-fit:contain}
#season .sea-evt{flex:1;min-width:0}
#season .sea-evn{font-size:16px;line-height:1.05;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#season .sea-evr{display:flex;flex-direction:column;align-items:flex-end;gap:3px}
#season .sea-won{font:12px/1 var(--font-display,'Luckiest Guy',system-ui);background:#ffd23f;border:2.5px solid #1d2a1a;border-radius:999px;padding:4px 9px 1px}
#season .sea-cash{font-size:20px;line-height:1;color:#1f7a3a}
#season .sea-purse{display:flex;flex-direction:column;align-items:flex-end;gap:2px}
#season .sea-purse i{font-style:normal;font-size:13px;line-height:1;opacity:.75}
#season .sea-purse b{font-size:18px;line-height:1}
#season .sea-card{background:#fffaf0;border:3px solid #1d2a1a;border-radius:18px;padding:12px;box-shadow:3px 5px 0 #1d2a1a;display:flex;flex-direction:column;gap:8px;min-width:0}
#season .sea-card.c{align-items:center;text-align:center;gap:2px;padding:8px 10px 10px}
#season .sea-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}
@media (max-height:720px){#season .sea-grid{gap:5px}}
#season .sea-g{display:flex;flex-direction:column;align-items:center;background:#fffaf0;border:3px solid #1d2a1a;border-radius:14px;padding:0 0 4px;box-shadow:2px 3px 0 #1d2a1a;overflow:hidden;cursor:pointer;font:inherit;color:inherit;min-width:0}
#season .sea-g.on{border-color:#ff5fa2;box-shadow:0 0 0 2px #ff5fa2,2px 3px 0 #1d2a1a}
#season .sea-g img{width:100%;aspect-ratio:1;display:block;border-bottom:3px solid #1d2a1a}
#season .sea-g span{font-size:14px;line-height:1;padding-top:4px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#season .sea-who{font-size:12px;align-self:center;background:#1d2a1a;color:#fffaf0;border-radius:999px;padding:5px 11px 2px}
#season #seaNm{font:24px var(--font-hand,'Patrick Hand',system-ui);height:48px;box-sizing:border-box;border:3px solid #1d2a1a;border-radius:12px;padding:4px 12px 0;background:#fff;color:#1d2a1a;width:100%;min-width:0}
#season .sea-booth{display:flex;flex-direction:column;background:#1d2a1a;padding-bottom:calc(var(--btnB) + var(--btnH) + 18px + env(safe-area-inset-bottom,0px));box-sizing:border-box}
#season .sea-room{flex:1;min-height:0;position:relative;overflow:hidden;background:#3a2a26}
#season .sea-win{position:absolute;left:18px;right:18px;top:calc(max(14px,env(safe-area-inset-top,0px)) + 46px);bottom:34%;border:4px solid #1d2a1a;border-radius:18px;overflow:hidden;background:#9fd8ff}
#season .sea-anc{position:absolute;bottom:22px;z-index:1}
#season .sea-anc.l{left:4px;transform:rotate(-2deg)}
#season .sea-anc.r{right:4px;transform:rotate(2deg)}
#season .sea-desk{position:absolute;left:0;right:0;bottom:0;width:100%;height:52px;z-index:2}
#season .sea-plq{position:absolute;left:50%;bottom:24px;transform:translateX(-50%) rotate(-3deg);font-size:28px;line-height:1;background:#ffd23f;border:3.5px solid #1d2a1a;border-radius:12px;padding:9px 16px 4px;z-index:3}
#season .sea-bh{position:absolute;left:max(var(--side),env(safe-area-inset-left,0px));right:max(var(--side),env(safe-area-inset-right,0px));top:max(14px,calc(env(safe-area-inset-top,0px) + 6px))}
#season .sea-live{display:inline-flex;align-items:center;gap:6px;font-size:13px;background:#c41f62;color:#fff;border:3px solid #1d2a1a;border-radius:999px;padding:6px 11px 3px}
#season .sea-live i,#seaSheet .ss-live i{width:9px;height:9px;border-radius:50%;background:#fff;display:inline-block;margin-top:-3px}
#season .sea-chy{flex:none;display:flex;align-items:stretch;height:48px;border-top:4px solid #1d2a1a;border-bottom:4px solid #1d2a1a}
#season .sea-chd{background:#ffd23f;display:flex;align-items:center;padding:4px 12px 0;font-size:16px;border-right:4px solid #1d2a1a}
#season .sea-chm{flex:1;color:#fffaf0;display:flex;align-items:center;gap:10px;padding:0 12px;min-width:0}
#season .sea-chm img{height:34px;width:34px;object-fit:contain;flex:none;background:#fffaf0;border:2px solid #1d2a1a;border-radius:50%;padding:3px;box-sizing:border-box}
#season .sea-chs{font-size:13px;opacity:.85;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#season .sea-talk{flex:none;display:flex;flex-direction:column;padding:12px max(var(--side),env(safe-area-inset-right,0px)) 0 max(var(--side),env(safe-area-inset-left,0px))}
#season .sea-who2{align-self:flex-start;font-size:15px;background:#2a4a7a;color:#fffaf0;border:3px solid #1d2a1a;border-radius:10px 10px 0 0;border-bottom:0;padding:6px 12px 2px;margin-left:14px}
#season .sea-bub{background:#fffaf0;border:3.5px solid #1d2a1a;border-radius:18px;padding:11px 16px 12px;box-shadow:4px 6px 0 #000;min-height:3.6em}
#season .sea-bub p{margin:0;font-size:20px;line-height:1.2}
@media (max-height:720px){#season .sea-bub p{font-size:18px}#season .sea-talk{padding-top:8px}}
#season .sea-board .sea-bhd{display:flex;align-items:center;gap:10px}
#season .sea-lead{display:flex;align-items:center;gap:12px;background:#ffd23f;border:3.5px solid #1d2a1a;border-radius:18px;padding:10px 12px;box-shadow:4px 6px 0 #1d2a1a;transform:rotate(-1deg);flex:none}
#season .sea-lead img{width:64px;height:64px;border-radius:14px;border:3px solid #1d2a1a;flex:none;box-sizing:border-box;background:#bfe6ff}
#season .sea-q{font-size:15px;line-height:1.15}
@media (max-height:720px){#season .sea-lead{padding:6px 12px}#season .sea-lead img{width:48px;height:48px}#season .sea-q{display:none}}
#season .sea-tab{background:#fffaf0;border:3.5px solid #1d2a1a;border-radius:18px;box-shadow:4px 6px 0 #1d2a1a;overflow:hidden;flex:none}
#season .sea-lb,#season .sea-mr{display:grid;align-items:center;gap:8px;padding:0 10px;border-bottom:1.5px dashed #c9b98f;height:var(--row)}
#season .sea-lb{grid-template-columns:30px 30px minmax(0,1fr) 34px 34px 44px}
#season .sea-mr{grid-template-columns:26px 30px minmax(0,1fr) auto 92px}
#season .sea-lb:last-child,#season .sea-mr:last-child{border-bottom:0}
#season .sea-lb.hd,#season .sea-mr.hd{font-size:12px;background:#1d2a1a;color:#fffaf0;border-bottom:0;height:28px;padding-top:3px}
#season .sea-lb.me,#season .sea-mr.me{background:#fff3b8;box-shadow:inset 0 0 0 3px #ff5fa2}
#season .sea-lb img,#season .sea-mr img{width:calc(var(--row) - 6px);height:calc(var(--row) - 6px);max-width:30px;max-height:30px;border-radius:50%;border:2.5px solid #1d2a1a;box-sizing:border-box;justify-self:center;background:#bfe6ff}
#season .sea-lb b,#season .sea-mr b{font-weight:400;font-size:19px;line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#season .sea-lb small,#season .sea-mr small{font-size:14px;opacity:.6}
#season .sea-lb .p,#season .sea-mr .k{font-family:var(--font-display,'Luckiest Guy',system-ui);font-size:15px;text-align:center;padding-top:2px}
#season .sea-lb .n{font-size:17px;text-align:center}
#season .sea-lb .t{font-family:var(--font-display,'Luckiest Guy',system-ui);font-size:18px;text-align:right;padding-top:2px}
#season .sea-lb .t.u,#seaSheet .u,#seaPanel .t.u,#flyUI .seaFly .t.u{color:#c41f62}
#season .sea-mr .w{display:flex;align-items:center;gap:3px;min-width:38px}
#season .sea-mr .m{font-family:var(--font-display,'Luckiest Guy',system-ui);font-size:17px;text-align:right;color:#1f7a3a;padding-top:2px}
#season .sea-dc{display:inline-block;vertical-align:-2px}
#season .sea-int{background:linear-gradient(#ffb38a 0,#ffd9b8 30%,#5cb043 30%,#4c9a37 100%)}
#season .sea-int.plain{background:linear-gradient(#9fd8ff 0,#d6efff 30%,#5cb043 30%,#4c9a37 100%)}
#season .sea-int .sea-s{padding-bottom:calc(var(--btnB) + env(safe-area-inset-bottom,0px))}
#season .sea-evb{display:flex;align-items:center;font-size:15px;color:#fffaf0;border:3px solid #1d2a1a;border-radius:999px;padding:4px 14px 2px;white-space:nowrap;max-width:100%;box-sizing:border-box}
#season .sea-pkb{background:#ff5fa2;color:#fff;border:2.5px solid #1d2a1a;border-radius:8px;padding:3px 7px 0;margin:0 4px}
#season .sea-stage{position:relative;flex:1;min-height:150px}
#season .sea-pol{position:absolute;left:4px;top:6px;width:34%;max-width:150px;transform:rotate(-4deg);background:#fffaf0;border:3.5px solid #1d2a1a;border-radius:20px;padding:7px 7px 5px;box-shadow:4px 6px 0 #1d2a1a}
#season .sea-pol img{width:100%;aspect-ratio:1;border-radius:14px;border:3px solid #1d2a1a;box-sizing:border-box;display:block;background:#bfe6ff}
#season .sea-tro2{position:absolute;left:40%;bottom:0;transform:rotate(6deg)}
#season .sea-fern{position:absolute;right:-12px;bottom:-4px}
#season .sea-qb{position:relative;background:#fffaf0;border:3.5px solid #1d2a1a;border-radius:18px;padding:9px 14px 10px;box-shadow:3px 5px 0 #1d2a1a;flex:none}
#season .sea-qb .tail{position:absolute;right:70px;top:-17px}
#season .sea-qb p{margin:2px 0 0;font-size:19px;line-height:1.2}
#season .sea-ya{font-size:13px;color:#fffaf0;margin:0 0 -4px 4px}
#season .sea-ans{display:flex;flex-direction:column;gap:10px;flex:none}
@media (max-height:720px){#season .sea-ans{gap:7px}#season .sea-qb p{font-size:17px}}
#season .sea-an{display:flex;align-items:center;gap:10px;text-align:left;box-sizing:border-box;background:#fffaf0;border:4px solid #1d2a1a;border-radius:20px 16px 22px 15px;padding:6px 14px;box-shadow:4px 6px 0 #1d2a1a;font:18px/1.15 var(--font-hand,'Patrick Hand',system-ui);color:#1d2a1a;cursor:pointer;width:100%;min-height:58px}
@media (max-height:720px){#season .sea-an{min-height:50px;font-size:17px}}
#season .sea-an:active{transform:translate(0,2px);box-shadow:2px 3px 0 #1d2a1a}
#season .sea-an em{font-style:normal;font-family:var(--font-display,'Luckiest Guy',system-ui);font-size:11px;letter-spacing:.04em;border:2px solid #1d2a1a;border-radius:999px;padding:3px 7px 1px;flex:none}
#season .sea-pay{background:#1f7a3a}
#season .sea-pay .sea-s{justify-content:space-evenly}
#season .sea-chq{background:#fffaf0;border:4px solid #1d2a1a;border-radius:16px;box-shadow:5px 7px 0 #1d2a1a;padding:14px 14px 12px;transform:rotate(-2.5deg);display:flex;flex-direction:column;gap:10px;background-image:repeating-linear-gradient(0deg,transparent 0 23px,rgba(31,122,58,.08) 23px 24px);flex:none}
#season .sea-ln{border-bottom:2px solid #1d2a1a;padding:0 4px 2px;flex:1;min-width:0}
#season .sea-amt{font-size:24px;border:3px solid #1d2a1a;border-radius:10px;padding:5px 8px 1px;background:#fff;white-space:nowrap}
#season .sea-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;flex:none}
#season .sea-also{background:rgba(0,0,0,.18);border:3px dashed rgba(255,250,240,.6);border-radius:16px;padding:10px 12px;color:#fffaf0;display:flex;flex-direction:column;gap:6px;flex:none}
#season .sea-ar{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:17px}
#season .sea-ar img{width:26px;height:26px;border-radius:50%;border:2px solid #fffaf0;box-sizing:border-box;background:#bfe6ff}
#season .sea-money{background:linear-gradient(#bfe6ff 0,#bfe6ff 80%,#5cb043 80%)}
#season .sea-pill2{font-size:12px;background:#fffaf0;border:3px solid #1d2a1a;border-radius:999px;padding:5px 10px 2px;white-space:nowrap}
#season .sea-strip{display:flex;align-items:center;justify-content:center;gap:6px;background:#fffaf0;border:3px solid #1d2a1a;border-radius:999px;padding:5px 8px;box-shadow:2px 4px 0 #1d2a1a;flex:none}
#season .sea-strip i{width:10px;height:3px;background:#1d2a1a;display:block}
#season .sea-cr{width:30px;height:30px;border-radius:50%;background:#fffaf0;border:2.5px solid #1d2a1a;display:flex;align-items:center;justify-content:center;box-sizing:border-box;overflow:hidden;flex:none}
#season .sea-cr img{width:80%;height:80%;object-fit:contain}
#season .sea-peach{background:#ffe3cf}
#season .sea-maj{font-size:15px;background:#1f6b3a;color:#ffd23f;border:3px solid #1d2a1a;border-radius:10px;padding:6px 16px 3px;transform:rotate(-3deg);box-shadow:3px 4px 0 #1d2a1a}
#season .sea-race{background:#1d2a1a;color:#fffaf0;border-radius:18px;padding:12px 14px;display:flex;flex-direction:column;gap:8px;flex:none}
#season .sea-rr{display:flex;align-items:center;gap:10px}
#season .sea-rr img{width:36px;height:36px;border-radius:50%;border:2.5px solid #fffaf0;box-sizing:border-box;background:#bfe6ff}
#season .sea-fin{background:#1d2a1a}
#season .sea-cupw{flex:1;min-height:120px;display:flex;align-items:center;justify-content:center}
#season .sea-cupw>svg{max-height:100%;max-width:70%}
#season .sea-champ{display:flex;flex-direction:column;align-items:center;gap:8px}
#season .sea-champ img{width:110px;height:110px;border-radius:18px;border:4px solid #ffd23f;background:#bfe6ff}
#season .sea-pod{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;align-items:end;padding:0 12px;flex:none}
#season .sea-stg{height:18px;box-sizing:border-box;background:#4c9a37;border:3.5px solid #000;border-radius:6px 6px 10px 10px;box-shadow:0 5px 0 rgba(0,0,0,.45);margin-top:-1px;background-image:repeating-linear-gradient(90deg,transparent 0 22px,rgba(0,0,0,.12) 22px 24px)}
#season .sea-fin .sea-go{box-shadow:4px 6px 0 #000}
#season .sea-cw2{gap:8px;align-items:flex-end;flex:none;min-height:0}
#season .sea-pol2{display:flex;flex-direction:column;align-items:center;background:#fffaf0;border:3.5px solid #000;border-radius:20px;padding:7px 7px 5px;box-shadow:4px 6px 0 #000;transform:rotate(-4deg)}
#season .sea-pol2 img{width:var(--wf);height:var(--wf);border-radius:14px;border:3px solid #1d2a1a;box-sizing:border-box;background:#bfe6ff;display:block}
#season .sea-pol2 .sea-dsp{font-size:19px;padding-top:5px}
#season .sea-yf{display:flex;align-items:center;gap:10px;background:#fffaf0;color:#1d2a1a;border:3px solid #000;border-radius:14px;padding:6px 12px 5px 6px;margin-top:8px;box-shadow:3px 4px 0 #000;transform:rotate(-1deg)}
#season .sea-yf img{width:36px;height:36px;border-radius:10px;border:2.5px solid #1d2a1a;box-sizing:border-box;background:#bfe6ff}
#season .sea-yf span{font-size:17px;line-height:1.1}
#season .sea-pd{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0}
#season .sea-pd img{border-radius:50%;border:3px solid #fffaf0;box-sizing:border-box;background:#bfe6ff}
#season .sea-blk{width:100%;border:3.5px solid #000;border-bottom:0;border-radius:10px 10px 0 0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;box-sizing:border-box}
#season .sea-tro3{background:#5a3520;background-image:repeating-linear-gradient(90deg,transparent 0 64px,rgba(0,0,0,.16) 64px 67px);color:#fffaf0}
#season .sea-cm{display:flex;align-items:baseline;gap:8px;background:#1d2a1a;border-radius:12px;padding:5px 14px 3px;margin-top:2px;box-shadow:2px 4px 0 rgba(0,0,0,.35)}
#season .sea-case{position:relative;display:flex;flex-wrap:wrap;justify-content:center;gap:18px;align-items:flex-end;padding:14px 12px 8px;background:rgba(191,230,255,.16);border:3px solid #1d2a1a;border-radius:12px;box-shadow:inset 0 0 0 3px rgba(255,255,255,.18);min-height:96px;margin-top:10px;flex:none}
#season .sea-ct{position:absolute;left:10px;top:-11px;font-size:11px;background:#1d2a1a;color:#ffd23f;border-radius:6px;padding:3px 7px 0}
#season .sea-empty{align-self:center;text-align:center;font-size:15px;line-height:1.2;opacity:.8;padding:14px 10px}
#season .sea-shelf{display:flex;flex-direction:column;flex:none}
#season .sea-trs{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;align-items:flex-end;padding:0 4px 4px;min-height:40px}
#season .sea-tr{display:flex;flex-direction:column;align-items:center;gap:2px;position:relative}
#season .sea-trh{height:calc(var(--tw) * 1.24);display:flex;align-items:flex-end}
#season .sea-trl{font-size:12px;line-height:1.05;text-align:center;white-space:nowrap}
#season .sea-tr.out svg{filter:grayscale(1) brightness(.35);opacity:.5}
#season .sea-tr.out .sea-trl{opacity:.75}
#season .sea-plank{height:14px;background:#c98a4a;border:3px solid #1d2a1a;border-radius:4px;box-shadow:0 5px 0 rgba(0,0,0,.35)}
#season .sea-pl{display:flex;justify-content:center;gap:6px;align-items:center;margin-top:-3px}
#season .sea-plate{font-family:var(--font-display,'Luckiest Guy',system-ui);font-size:11px;letter-spacing:.04em;background:#ffd23f;color:#1d2a1a;border:2.5px solid #1d2a1a;border-radius:6px;padding:3px 9px 0;white-space:nowrap}
#season .sea-plate.s{font-size:9px;padding:2px 5px 0}
#season .sea-modal{position:absolute;inset:0;z-index:5;background:rgba(29,42,26,.55);display:flex;align-items:center;justify-content:center;padding:0 max(var(--side),env(safe-area-inset-right,0px)) 0 max(var(--side),env(safe-area-inset-left,0px))}
#season .sea-conf{background:#fffaf0;color:#1d2a1a;border:4px solid #1d2a1a;border-radius:20px 16px 22px 15px;padding:16px 16px 14px;box-shadow:5px 7px 0 #1d2a1a;display:flex;flex-direction:column;gap:10px;max-width:340px;width:100%;box-sizing:border-box;touch-action:none;transform:rotate(-1deg)}
#season .sea-cb{display:flex;gap:10px;justify-content:flex-end;margin-top:4px}
#season .sea-cb .sea-pill{font-size:15px;padding:10px 16px 6px}
#season .sea-endb{background:#fffaf0;color:#c41f62}
#season .sea-teeing{display:flex;align-items:center;justify-content:center}
#season .sea-tee{display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center}
.seaToast{position:fixed;left:50%;top:max(60px,calc(env(safe-area-inset-top,0px) + 50px));transform:translateX(-50%);z-index:2147483001;background:#1d2a1a;color:#fffaf0;font:16px var(--font-hand,'Patrick Hand',system-ui);border-radius:12px;padding:8px 14px;box-shadow:2px 4px 0 rgba(0,0,0,.35);max-width:86vw;text-align:center}
#boot .appBtn.mpBtn.seaBtn,.appBtn.mpBtn.seaBtn{background:var(--sun,#ffd23f);color:var(--ink,#1d2a1a);text-shadow:none;transform:rotate(2deg);padding:8px 10px 5px 8px}
html.seaHome #boot .appBtns .appBtn.mpBtn{font-size:14px;padding:7px 9px 4px 8px;gap:4px}
html.seaHome #boot .appBtns .appBtn.mpBtn svg{width:20px;height:16px}
html.seaHome #boot .appBtns .appBtn.seaBtn svg{width:13px;height:15px}
.appBtn.seaBtn svg{width:15px;height:17px;margin-top:-3px}
html.seaHome #installBtn .seaLbl{display:none}
html.seaHome #installBtn{padding:6px}
html.seaHome #installBtn svg{width:17px;height:17px}
html.seaRound #hudPar{pointer-events:auto;cursor:pointer}
html.seaRound #flyUI .recFly,html.seaRound #flyUI .recPace{display:none!important}
.seaMed{position:absolute;left:-10px;top:-8px;width:30px;height:30px;box-sizing:border-box;border-radius:50%;background:#ffd23f;border:2.5px solid var(--ink,#1d2a1a);box-shadow:2px 2px 0 var(--ink,#1d2a1a);display:flex;align-items:center;justify-content:center;font:12px/1 var(--font-display,'Luckiest Guy',system-ui);letter-spacing:.02em;color:var(--ink,#1d2a1a);padding-top:2px;transform:rotate(-8deg);pointer-events:none;z-index:4}
.seaMed.lead{background:#ff5fa2;color:#fff}
html:not(.seaRound) .seaMed{display:none}
#seaPanel{position:fixed;z-index:60;width:220px;display:flex;flex-direction:column;background:#fffaf0;border:2.5px solid #1d2a1a;border-radius:16px;box-shadow:3px 5px 0 rgba(29,42,26,.85);overflow:hidden;font-family:var(--font-hand,'Patrick Hand',system-ui);color:#1d2a1a}
#seaPanel[hidden],#seaSheet[hidden]{display:none}
#seaPanel .sp-h{display:flex;align-items:center;gap:8px;padding:0 8px 0 0;border-bottom:2.5px solid #1d2a1a;color:#fffaf0}
#seaPanel .sp-h>.sea-dsp{flex:1;font-size:13px;padding:7px 0 4px 10px}
#seaPanel .sp-td{display:flex;align-items:center;gap:5px;font-size:13px}
#seaPanel .sp-td i{font-style:normal;font-size:12px;background:#ff4f9a;color:#fff;border:2px solid #1d2a1a;border-radius:6px;padding:3px 5px 0}
#seaPanel .sp-full{display:flex;align-items:center;justify-content:center;width:100%;border:0;border-top:2.5px solid #1d2a1a;background:#1d2a1a;color:#ffd23f;font-size:12px;height:30px;padding-top:3px;cursor:pointer;pointer-events:auto}
.sea-dsp{font-family:var(--font-display,'Luckiest Guy',system-ui);letter-spacing:.03em;font-weight:400}
.sea-fr{display:grid;grid-template-columns:24px 24px minmax(0,1fr) 32px 28px;gap:6px;align-items:center;height:29px;padding:0 9px;border-bottom:1.5px dashed #c9b98f}
.sea-fr.me{background:#fff3b8;box-shadow:inset 0 0 0 2.5px #ff5fa2}
.sea-fr.hd{height:20px;font-size:10px;opacity:.6;border-bottom:0;padding-top:3px}
.sea-fr .p{font-family:var(--font-display,'Luckiest Guy',system-ui);font-size:13px;text-align:center;padding-top:2px}
.sea-fr img{width:24px;height:24px;border-radius:50%;border:2px solid #1d2a1a;box-sizing:border-box;background:#bfe6ff}
.sea-fr b{font-weight:400;font-size:16px;line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sea-fr .t{font-family:var(--font-display,'Luckiest Guy',system-ui);font-size:15px;text-align:right;padding-top:2px}
.sea-fr .h{font-size:13px;text-align:right;opacity:.65}
#flyUI .seaFly{position:absolute;right:max(12px,env(safe-area-inset-right,0px));top:max(14px,calc(env(safe-area-inset-top,0px) + 4px));width:232px;background:#fffaf0;border:3px solid #1d2a1a;border-radius:16px;box-shadow:3px 5px 0 rgba(29,42,26,.85);overflow:hidden;transform:rotate(1deg);font-family:var(--font-hand,'Patrick Hand',system-ui);color:#1d2a1a;pointer-events:none}
#flyUI .seaFly .sf-h{display:flex;align-items:center;gap:8px;color:#fffaf0;padding:6px 9px 5px;border-bottom:3px solid #1d2a1a}
#flyUI .seaFly .sf-h img{width:24px;height:24px;object-fit:contain;flex:none;background:#fffaf0;border:2px solid #1d2a1a;border-radius:50%;padding:2px;box-sizing:border-box}
#flyUI .seaFly .sf-d{font-size:11px;background:#ffd23f;color:#1d2a1a;border:2px solid #1d2a1a;border-radius:999px;padding:3px 7px 0}
#flyUI .fbug .seaFly{position:absolute;left:0;right:auto;top:auto;bottom:calc(100% + 12px);transform:rotate(-1deg);width:min(250px,calc(100vw - 28px))}#flyUI .seaFly .sf-chip{display:flex;align-items:center;gap:8px;padding:6px 10px 7px;background:#1d2a1a;color:#fffaf0}#flyUI .seaFly .sf-cf{flex:none;width:40px;height:40px;border-radius:50%;background:#bfe6ff;border:2.5px solid #ffd23f;overflow:hidden;box-sizing:border-box;display:flex;align-items:center;justify-content:center}#flyUI .seaFly .sf-ct{min-width:0}#flyUI .seaFly .sf-cn{font-size:10px;color:#ffd23f;letter-spacing:.03em}#flyUI .seaFly .sf-cl{font-size:14px;line-height:1.15} /* v950: the leaderboard card above the hole card, Chip in its footer */#flyUI .seaFly .sf-c{display:flex;justify-content:space-between;align-items:center;background:#1d2a1a;color:#fffaf0;padding:5px 10px 4px;font-size:13px}
#flyUI .seaChip{position:absolute;left:max(12px,env(safe-area-inset-left,0px));right:60px;bottom:230px;display:flex;align-items:flex-end;gap:14px;pointer-events:none;font-family:var(--font-hand,'Patrick Hand',system-ui);color:#1d2a1a}
#flyUI .seaChip .sc-f{flex:none;width:52px;height:52px;border-radius:50%;background:#bfe6ff;border:3px solid #1d2a1a;overflow:hidden;box-sizing:border-box;display:flex;align-items:center;justify-content:center}
#flyUI .seaChip .sc-b{position:relative;background:#fffaf0;border:3px solid #1d2a1a;border-radius:14px;padding:6px 11px 7px;box-shadow:2px 4px 0 rgba(29,42,26,.85)}
#flyUI .seaChip .tail{position:absolute;left:-14px;bottom:8px}
#flyUI .seaChip .sc-bob{transform-origin:50% 90%;animation:tpBob 1.3s ease-in-out infinite alternate;will-change:transform}
#flyUI .seaChip .tp-live .hd,#flyUI .seaChip .tp-live .br{animation:none} /* (perf: the bob runs on the wrapper; his brows still wiggle in the booth) */
#seaSheet{position:fixed;inset:0;z-index:2147482990;background:rgba(29,42,26,.45);font-family:var(--font-hand,'Patrick Hand',system-ui);color:#1d2a1a}
#season .sea-hub .sea-tour{margin-top:-8px}#season .sea-hub .sea-me{margin-top:4px}#season .sea-hub .sea-evs{margin-top:8px}#season .sea-hub .sea-me{display:block;padding-bottom:12px}#season .sea-hub .sea-meb{padding-bottom:30px}#season .sea-hub .sea-mep{position:absolute;left:calc(12px + 31px);bottom:12px;transform:translateX(-50%);justify-content:center}#season .sea-hub .sea-mp{font-size:10px;padding:5px 9px 3px} /* v949: End Career under the photo; the tile clear of the Tour badge */#season .sea-ttl.hop span{display:inline-block;transform-origin:50% 90%;animation:letterHop 2.6s cubic-bezier(.35,0,.35,1) infinite;animation-delay:calc(var(--i) * .085s)}#season .sea-ttl.hop .gap{display:inline-block;width:.28em;animation:none}@media (prefers-reduced-motion:reduce){#season .sea-ttl.hop span{animation:none}}#season .sea-hub .sea-tour{margin-top:-17px}#season .sea-hub .sea-me{margin-top:-4px;padding:8px 12px 8px 10px}#season .sea-hub .sea-me img{width:50px;height:50px;border-radius:12px}#season .sea-hub .sea-meb{padding-bottom:24px;gap:10px}#season .sea-hub .sea-mep{left:calc(10px + 25px);bottom:8px}#season .sea-hub .sea-mp{font-size:9.5px;padding:4px 8px 2px} /* v951: hopping titles; a smaller You tile, higher, the Tour badge up to the title */#season .sea-hub .sea-me{padding:7px 12px 7px 10px}#season .sea-hub .sea-meb{padding-bottom:11px;min-height:0}#season .sea-hub .sea-mep{bottom:3px}#season .sea-hub .sea-mp{box-shadow:0 0 0 2px #1d2a1a;padding:3px 7px 1px} /* v952: End Career over the photo's foot, the tile no taller than its row */#season .sea-modal .qcard p{margin-top:-4px} /* v952: the modal's line closer to its title */ /* v943 (Neil 12:10): the Tour badge and the You tile up, the events where they were */#season .sea-go.sea-wait{opacity:0;pointer-events:none;transform:translateY(8px);transition:opacity .45s ease-out,transform .45s ease-out}#season .sea-go.sea-wait.in{opacity:1;pointer-events:auto;transform:none} /* v943: Tee Off fades in when the booth's done */
#seaSheet .ss-b{position:absolute;left:0;right:0;bottom:0;top:max(120px,26vh);background:#fffaf0;border-top:4px solid #1d2a1a;border-radius:24px 24px 0 0;display:flex;flex-direction:column;overflow:hidden}
#seaSheet .ss-x{display:flex;justify-content:center;padding:8px 0 4px;background:none;border:0;cursor:pointer;width:100%}
#seaSheet .ss-x span{width:44px;height:5px;border-radius:3px;background:#1d2a1a;opacity:.35}
#seaSheet .ss-h{display:flex;align-items:center;gap:10px;padding:4px 14px 10px}
#seaSheet .ss-h .sea-crest{border-radius:50%;background:#fffaf0;border:3px solid #1d2a1a;display:flex;align-items:center;justify-content:center;flex:none;box-sizing:border-box;overflow:hidden}
#seaSheet .ss-h .sea-crest img{width:78%;height:78%;object-fit:contain}
#seaSheet .ss-live{display:inline-flex;align-items:center;gap:4px;font-size:10px;background:#c41f62;color:#fff;border-radius:999px;padding:3px 7px 1px}
#seaSheet .ss-l{flex:1;min-height:0;overflow-y:auto}
#seaSheet .ss-f{display:flex;justify-content:space-between;align-items:center;background:#1d2a1a;color:#fffaf0;padding:9px 14px calc(12px + env(safe-area-inset-bottom,0px));font-size:15px}
.sea-fl{display:grid;grid-template-columns:28px 28px minmax(0,1fr) 32px 40px 32px 34px;gap:6px;align-items:center;height:36px;padding:0 10px;border-bottom:1.5px dashed #c9b98f}
.sea-fl.hd{height:26px;font-size:11px;background:#1d2a1a;color:#fffaf0;border-bottom:0;padding-top:3px}
.sea-fl.me{background:#fff3b8;box-shadow:inset 0 0 0 2.5px #ff5fa2}
.sea-fl .p{font-family:var(--font-display,'Luckiest Guy',system-ui);font-size:14px;text-align:center;padding-top:2px}
.sea-fl img{width:28px;height:28px;border-radius:50%;border:2px solid #1d2a1a;box-sizing:border-box;background:#bfe6ff}
.sea-fl b{font-weight:400;font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sea-fl .n{font-size:15px;text-align:center}
.sea-fl .n.f{font-family:var(--font-display,'Luckiest Guy',system-ui);font-size:13px;color:#1f7a3a;padding-top:2px}
.sea-fl .t{font-family:var(--font-display,'Luckiest Guy',system-ui);font-size:16px;text-align:right;padding-top:2px}
.seaTk{position:fixed;left:max(12px,env(safe-area-inset-left,0px));right:max(12px,env(safe-area-inset-right,0px));z-index:61;display:flex;align-items:stretch;border:2.5px solid #1d2a1a;border-radius:12px;overflow:hidden;box-shadow:2px 4px 0 rgba(29,42,26,.85);opacity:0;transform:translateY(-8px);transition:opacity .3s,transform .3s,top .25s;pointer-events:none;font-family:var(--font-hand,'Patrick Hand',system-ui)}
.seaTk.on{opacity:1;transform:none}
.seaTk .tv{font-size:12px;background:#ffd23f;color:#1d2a1a;display:flex;align-items:center;padding:3px 8px 0;border-right:2.5px solid #1d2a1a}
.seaTk .msg{flex:1;min-width:0;background:#1d2a1a;color:#fffaf0;display:flex;align-items:center;gap:8px;padding:5px 10px;font-size:15px;line-height:1.15}
.seaTk .msg img{width:26px;height:26px;border-radius:50%;border:2px solid #fffaf0;box-sizing:border-box;flex:none;background:#bfe6ff}
`;

/* start: a stale round flag from a closed tab (the round itself is gone) is dropped; a reload mid-round keeps it (sessionStorage) */
if (S && S.live && !S.live.done) { let tok = null; try { tok = sessionStorage.getItem('tp_season_round'); } catch (e) {} if (tok !== String(S.live.at)) endLive(false); else { S.live.started = false; document.documentElement.classList.add('seaRound'); const t0 = Date.now(), iv = setInterval(() => { if (!S || !S.live) return clearInterval(iv); const bt = document.getElementById('boot'); if (typeof BOOT !== 'undefined' && !BOOT.on) { clearInterval(iv); S.live.started = true; save(); try { hudPar(); } catch (e) {} } else if (Date.now() - t0 > 90000 || (typeof MENU !== 'undefined' && MENU.on && BOOT.on && bt && !bt.hidden && bt.classList.contains('home') && !document.getElementById('intro'))) { clearInterval(iv); endLive(false); } /* (QA: a reload during the Teeing off cover comes back to the home screen: the day isn't pending) */ }, 400); } } /* a reload mid-round: the round is the game's to bring back (its loading cover is up meanwhile); the season round counts as going again once it's on screen */
try { hook(); } catch (e) { console.error('[season] hook failed', e); }
try { const ws = roster(), idle = window.requestIdleCallback || (f => setTimeout(f, 300)), step = () => { const w = ws.shift(); if (!w) return; face(w); idle(step, { timeout: 4000 }); }; setTimeout(() => idle(step, { timeout: 4000 }), 3000); } catch (e) {} /* the faces made one at a time when the phone is idle, so the tour's first screen doesn't build them all at once */
try { if (sessionStorage.getItem('tp_season_open')) { sessionStorage.removeItem('tp_season_open'); const t0 = Date.now(), iv = setInterval(() => { const b = $('#boot'); if (Date.now() - t0 > 90000) return clearInterval(iv); if (BOOT.on && MENU.on && b && !b.hidden && b.classList.contains('home') && !document.getElementById('intro')) { clearInterval(iv); resume(); } }, 300); } } catch (e) {} /* the link opens straight onto the tour once the home screen is up */
window.SEASON = { get s() { return S; }, open: resume, rows: () => S && S.live && liveRows(), act: ACT, newField, finalBoard, board, save: () => save() };
})();
