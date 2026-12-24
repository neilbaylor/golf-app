/* CAD_FILL (v2.59): the caddie's set-ups with the between-frame slices on and off, each on a fresh page load: the same picks (club, shot, aim, power, target)? and how long each took.
   Needs the QA harness (TP_QA = its folder with libx.js; run from a folder where playwright resolves): APPDIR=<built app> TP_QA=<folder> node tools/perf/caddie_same.js <port>
   env: H='[["countydown",10],["augusta",11]]' holes (each built after PINS.seed(7), so both loads have the same pins), RATE=4 CPU slowdown, ARMS=on,off, SKIP=n the game's frame only on every nth refresh (frames that come slowly with the page idle between them, as when the graphics chip is behind) */
const L = require((process.env.TP_QA || '/tmp/claude-0/-home-claude/f3913e02-f249-51e1-9b46-1ecd5cb64ada/scratchpad/sq/t') + '/libx'); const sleep = L.sleep; const [, , port] = process.argv;
(async()=>{const env=await L.start(+port,(process.env.OUT || '/tmp/caddie_same')),{log}=env;const HOLES=JSON.parse(process.env.H||'[["countydown",10],["countydown",13],["augusta",10],["augusta",11]]');const res={};const ARMS=(process.env.ARMS||'on,off').split(',');
for(const arm of ARMS){const c=await L.ctx(env,{dsf:1,ls:{tp_rec_name:'Neil',sg_sound:'false',tp_tut_done:'1',sg_course:JSON.stringify('countydown')}});
const pg=L.wire(env,await c.newPage(),arm);await pg.setViewportSize({width:800,height:1106});
await pg.addInitScript(()=>{const G=WebGL2RenderingContext.prototype;for(const n of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','drawRangeElements'])G[n]=function(){};const g=G.getExtension;G.getExtension=function(n){if(/multi_draw|astc/.test(n))return null;return g.call(this,n)}});
if(process.env.SKIP)await pg.addInitScript(n=>{const raf=window.requestAnimationFrame.bind(window);window.__rafSkip=1;window.requestAnimationFrame=cb=>{let k=0;const f=t=>{if(++k>=window.__rafSkip)cb(t);else raf(f)};return raf(f)};window.__rafN=n},+process.env.SKIP);await pg.addInitScript('window.__openPick="countydown"');const cdp=await c.newCDPSession(pg);
await pg.goto(env.url+'/',{waitUntil:'commit'});await pg.home();await sleep(3000);
await pg.evaluate(()=>{PINS.seed(7);document.querySelector('#playBtn').click()});await pg.until(()=>!BOOT.on&&!MENU.on,60000);await pg.evaluate(()=>{try{FLY.stop()}catch(e){}});await pg.until(()=>!FLY.on&&!CJ.g,40000);await sleep(1500);res[arm]=[];
for(const [cid,h] of HOLES){await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});await pg.evaluate(async([c,h])=>{PINS.seed(7);await new Promise(r=>HOLESYS.go(c,h,[],r,{pill:false}));try{FLY.stop()}catch(e){}},[cid,h]);await pg.until(()=>!FLY.on&&!CJ.g&&!HOLESYS.busy,60000);await sleep(5000);await pg.until(()=>!HOLESYS.busy,60000);await cdp.send('Emulation.setCPUThrottlingRate',{rate:+(process.env.RATE||4)});
 await pg.evaluate(()=>{if(window.__rafN)window.__rafSkip=window.__rafN});const r=await pg.evaluate(async([arm])=>{const W=ms=>new Promise(r=>setTimeout(r,ms));if(typeof CAD_FILL!=='undefined'&&CAD_FILL&&arm!=='on')CAD_FILL.max=0;const out=[];
  const S=[[0,0,'tee'],[PIN.u*.45+8,PIN.v*.45,'fairway'],[PIN.u*.6-14,PIN.v*.6,'rough'],[PIN.u*.8+5,PIN.v*.8,'fairway'],[PIN.u-9,PIN.v-22,'rough'],[PIN.u+4,PIN.v-7,'green']];
  for(const [u,v,lie] of S){G.wind={ang:.7,mph:9};G.stroke=lie==='tee'?1:2;const F=typeof CFILL!=='undefined'?CFILL:{runs:0},r0=F.runs,t0=performance.now();setupShotSliced(u,v,lie);let fr=0;while(CJ.g&&performance.now()-t0<30000){await new Promise(r=>requestAnimationFrame(r));fr++}const ms=performance.now()-t0;await W(150);
   let tg=null;try{const t=targetUV();tg=[+t.u.toFixed(3),+t.v.toFixed(3)]}catch(e){}out.push({k:[lie,CLUBS[G.club].id,G.mode,+G.dir.u.toFixed(6),+G.dir.v.toFixed(6),+pStar().toFixed(6),tg,+(G.D||0).toFixed(2)],ms:Math.round(ms),fr,runs:F.runs-r0})}
  return out},[arm]);res[arm].push(...r.map(x=>({...x,h:cid+h})))}
log(arm,'ERRS',JSON.stringify(pg.errs));await c.close()}
const A=res[ARMS[0]],Bz=res[ARMS[1]];let same=0,diff=0;A.forEach((x,i)=>{const a=JSON.stringify(x.k),b=JSON.stringify(Bz[i].k);if(a===b)same++;else{diff++;console.log('DIFF',x.h,a,'|',b)}});
console.log('set-ups',A.length,ARMS[0]+' vs '+ARMS[1]+': same',same,'different',diff);
const med=a=>{const s=[...a].sort((x,y)=>x-y);return s[s.length>>1]},sum=a=>a.reduce((x,y)=>x+y,0);
console.log('wall ms (frames, fills) '+ARMS.join(' / ')+':',A.map((x,i)=>ARMS.map(k=>res[k][i].ms+'('+res[k][i].fr+','+res[k][i].runs+')').join('/')).join('  '));
for(const k of ARMS)console.log(k,'median wall',med(res[k].map(x=>x.ms)),'total',sum(res[k].map(x=>x.ms)),'worst',Math.max(...res[k].map(x=>x.ms)),'frames',sum(res[k].map(x=>x.fr)),'fills',sum(res[k].map(x=>x.runs)));
console.log('picks',JSON.stringify(A.map(x=>x.k.slice(0,3).join(' '))));
await env.stop();process.exit()})().catch(e=>{console.log(e.stack);process.exit()});
