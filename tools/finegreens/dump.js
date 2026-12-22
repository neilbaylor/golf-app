// FINE_GREENS (tools/finegreens/build_fg.py): a course's holes as the game reads them (the 2-yd grid decoded: PV_PACK, OSL_GROUND05's H05; OSL_AER_FIX's green / bunker moves), one JSON per hole.
// usage: node tools/finegreens/dump.js src/js <course> <outdir>   -> <outdir>/<course>_<n>.json
const fs=require('fs'),vm=require('vm'),path=require('path');
const [SRC,course,OUT]=process.argv.slice(2);
const NM={riviera:'RIV_HOLES',pinevalley:'PV_HOLES',osler:'OSLER_HOLES',hunt:'HUNT_HOLES',aug:'AUG_HOLES',countydown:'CD_HOLES'}[course];
const atob=s=>Buffer.from(s,'base64').toString('binary');
const ctx={window:{},atob,btoa:s=>Buffer.from(s,'binary').toString('base64')};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(SRC,course+'.js'),'utf8')+';this.__D='+NM+';',ctx);
let D=ctx.__D;if(course==='hunt'){vm.runInContext('this.__H1=typeof HUNT_H1D!=="undefined"?HUNT_H1D:null;',ctx);if(ctx.__H1)D=Object.assign({'1':ctx.__H1},D);}
if(course==='aug'){const s=fs.readFileSync(path.join(SRC,'gm-cdat.js'),'utf8');const m=s.match(/const AUG7_LONG_HOLE = (\{.*?\}); if \(AUG7_LONG\)/);if(m)D=Object.assign({},D,{'7L':JSON.parse(m[1])});}
let AFX=null;if(course==='osler'){const s=fs.readFileSync(path.join(SRC,'gm-holes.js'),'utf8');const m=s.match(/const OSL_AFX = (\{.*?\}); \/\*/);AFX=JSON.parse(m[1]);}
const r1=x=>Math.round(x*10)/10,tr=(P,d)=>P.map(p=>[r1(p[0]+d[0]),r1(p[1]+d[1])]);
for(const n in D){const j=JSON.parse(JSON.stringify(D[n]));const H=j.H;let a=new Float64Array(H.nu*H.nv);
 if(H.p2v){const r=atob(H.p2v),g=new Int32Array(a.length);let q=0;for(let i=0;i<a.length;i++){let v=0,sh=0,c;do{c=r.charCodeAt(q++);v+=(c&127)*Math.pow(2,sh);sh+=7;}while(c&128);const e=v%2?-(v+1)/2:v/2,x=i%H.nu;g[i]=e+(i<H.nu?(x?g[i-1]:0):x?g[i-1]+g[i-H.nu]-g[i-H.nu-1]:g[i-H.nu]);a[i]=g[i]/100;}}
 else{const raw=atob(H.b64);const d8=j.H05?atob(j.H05.d8):null;for(let i=0;i<a.length;i++){let x=raw.charCodeAt(2*i)|raw.charCodeAt(2*i+1)<<8;x=x<<16>>16;if(d8)x=((x+(d8.charCodeAt(i)<<24>>24))&0xffff)<<16>>16;a[i]=x/100;}}
 let green=j.GREEN.poly,fw=(j.fairways||j.FWY||[]).map(f=>Array.isArray(f)?f:f.poly),bk=(j.bunkers||j.BUNK||[]).map(b=>Array.isArray(b)?b:b.poly),tees=(j.tees||j.TEES||[]).map(t=>Array.isArray(t)?(Array.isArray(t[1])&&Array.isArray(t[1][0])?t[1]:t):t.poly);
 let ztee=j.meta&&j.meta.ztee_m;if(j.H05&&j.H05.zt!=null)ztee=j.H05.zt;
 if(AFX&&AFX[n]){const o=AFX[n];if(o.g)green=o.gp||tr(green,o.g);if(o.t&&o.t.bunkers)for(const i in o.t.bunkers)if(bk[+i])bk[+i]=tr(bk[+i],o.t.bunkers[i]);if(o.rep&&o.rep.bunkers)for(const i in o.rep.bunkers)if(bk[+i])bk[+i]=o.rep.bunkers[i];if(o.t&&o.t.fairways)for(const i in o.t.fairways)if(fw[+i])fw[+i]=tr(fw[+i],o.t.fairways[i]);if(o.drop&&o.drop.bunkers)bk=bk.filter((x,i)=>!o.drop.bunkers.includes(i));}
 const out={course,n:n,H:{u0:H.u0,v0:H.v0,d:H.d,nu:H.nu,nv:H.nv},a:Array.from(a),green,fw,bk,tees,water:(j.water||j.WATER||[]).map(w=>Array.isArray(w)?w:w.poly),CL:j.CL,PIN:j.PIN,meta:j.meta||null,ztee,GF:!!j.GF};
 fs.writeFileSync(path.join(OUT,course+'_'+n+'.json'),JSON.stringify(out));}
console.log(course,Object.keys(D).length);
