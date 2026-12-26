// statement-level closure of the caddie set-up + its free names
const fs=require('fs'),acorn=require('acorn'),es=require('eslint-scope');
const dir=require('path').join(__dirname,'..','..','src','js')+'/';const files=fs.readdirSync(dir).filter(f=>/^(gm-.*|game)\.js$/.test(f));
// keep the build's order: flags, holes, cdat, course, scenery, caddie, swing, shot, loop, prof, home, mp, then game.js
const ORD=['gm-flags.js','gm-holes.js','gm-cdat.js','gm-course.js','gm-scenery.js','gm-caddie.js','gm-swing.js','gm-shot.js','gm-loop.js','gm-prof.js','gm-home.js','gm-mp.js','game.js'];files.sort((a,b)=>ORD.indexOf(a)-ORD.indexOf(b));
let src='',map=[];for(const f of files){const t=fs.readFileSync(dir+f,'utf8');map.push([src.length,f]);src+=t+'\n;\n'}
const fileAt=p=>{let r='';for(const [o,f] of map)if(o<=p)r=f;return r};
const ast=acorn.parse(src,{ecmaVersion:2022,sourceType:'script',ranges:true});const sm=es.analyze(ast,{ecmaVersion:2022,sourceType:'script'});const G=sm.globalScope;
const stm=ast.body.map((st,i)=>({i,st,range:st.range,names:st.type==='FunctionDeclaration'||st.type==='ClassDeclaration'?[st.id.name]:st.type==='VariableDeclaration'?st.declarations.flatMap(d=>d.id.type==='Identifier'?[d.id.name]:[]):[],kind:st.type==='VariableDeclaration'?st.kind:st.type==='FunctionDeclaration'?'function':st.type}));
const byName=new Map();for(const s of stm)for(const n of s.names)byName.set(n,s);
const spName=st=>st.type==='ExpressionStatement'&&st.expression.type==='AssignmentExpression'&&st.expression.left.type==='MemberExpression'&&st.expression.left.object.type==='Identifier'&&st.expression.left.object.name==='__SP'&&!st.expression.left.computed?st.expression.left.property.name:null;
const bySP=new Map();for(const s of stm){const n=spName(s.st);if(n){s.sp=n;bySP.set(n,s)}}
const estr=require('estraverse');
const at=p=>{let lo=0,hi=stm.length-1;while(lo<=hi){const m=(lo+hi)>>1,u=stm[m];if(p<u.range[0])hi=m-1;else if(p>=u.range[1])lo=m+1;else return u}return null};
for(const s of stm){s.refs=new Set();s.free=new Set();s.writes=new Set()}
const walk=sc=>{for(const r of sc.references){const u=at(r.identifier.range[0]);if(!u)continue;if(r.resolved&&r.resolved.scope===G){const t=byName.get(r.resolved.name);if(t&&t!==u)u.refs.add(t);if(t&&r.isWrite()&&t!==u)u.writes.add(r.resolved.name)}else if(!r.resolved)u.free.add(r.identifier.name)}sc.childScopes.forEach(walk)};walk(G);
for(const u of stm){estr.traverse(u.st,{fallback:'iteration',enter(n){if(n.type==='MemberExpression'&&n.object.type==='Identifier'&&n.object.name==='__SP'&&!n.computed){const t=bySP.get(n.property.name);if(t&&t!==u)u.refs.add(t)}}})}
const DOMRE=/^(THREE|document|window|Image|localStorage|sessionStorage|navigator|caches|indexedDB|getComputedStyle|innerWidth|innerHeight|devicePixelRatio|requestAnimationFrame|ResizeObserver|MutationObserver|Worker|Audio|fetch|location|history|matchMedia|OffscreenCanvas|createImageBitmap|Path2D|FontFace|XMLHttpRequest|ImageData|HTMLCanvasElement|HTMLImageElement|DOMMatrixReadOnly|Highlight|CSS|Range|XMLSerializer|OfflineAudioContext|AbortController|Blob|URL|Response|requestIdleCallback|MessageChannel|addEventListener|postMessage|onmessage|self|setInterval|clearInterval)$/;
const dom=u=>[...u.free].some(f=>DOMRE.test(f));
const stub=new Set();for(const u of stm)if(dom(u))stub.add(u);
// a const whose initialiser calls a stubbed __SP piece is a stub too (to a fixed point)
let ch=true;while(ch){ch=false;for(const u of stm){if(stub.has(u)||u.kind==='function')continue;if(u.st.type!=='VariableDeclaration')continue;for(const t of u.refs)if(t.sp&&stub.has(t)){stub.add(u);ch=true;break}}}
const roots=process.argv[2].split(',').map(n=>byName.get(n));const seen=new Set(),stk=[...roots];const cuts=new Map();
while(stk.length){const u=stk.pop();if(seen.has(u))continue;seen.add(u);for(const t of u.refs){if(stub.has(t)){const nm=t.sp?('__SP.'+t.sp):t.names.join('/');if(!cuts.has(nm))cuts.set(nm,new Set());cuts.get(nm).add(u.sp?('__SP.'+u.sp):u.names[0]||'?');continue}if(!seen.has(t))stk.push(t)}}
const list=[...seen].sort((a,b)=>a.i-b.i);let bytes=0;const free=new Map();for(const u of list){bytes+=u.range[1]-u.range[0];for(const f of u.free)free.set(f,(free.get(f)||0)+1)}
console.log('pure part:',list.length,'statements,',Math.round(bytes/1024),'KB; stubs referenced (cut points):',cuts.size);
console.log([...cuts.entries()].sort((a,b)=>b[1].size-a[1].size).map(([k,v])=>k+' <- '+[...v].slice(0,5).join(',')+(v.size>5?' +'+(v.size-5):'')).join('\n'));
const JS=new Set('Math Object Array Number String Boolean JSON Date Map Set WeakMap WeakSet Symbol Promise Error TypeError RangeError Infinity NaN undefined isFinite isNaN parseFloat parseInt Float32Array Float64Array Uint8Array Uint16Array Uint32Array Int8Array Int16Array Int32Array Uint8ClampedArray ArrayBuffer DataView BigInt Reflect Proxy RegExp encodeURIComponent decodeURIComponent globalThis arguments eval Intl console performance setTimeout clearTimeout queueMicrotask TextEncoder atob btoa crypto Function'.split(' '));
console.log('\nfree names of the pure part:',[...free.keys()].filter(n=>!JS.has(n)).sort().join(' '));
