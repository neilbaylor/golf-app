import json,base64,sys,numpy as np
from PIL import Image, ImageDraw
D=json.load(open(sys.argv[1])); out=sys.argv[2]
for k,h in D.items():
    H=h['H']; a=np.frombuffer(base64.b64decode(H['b64']),'<i2').astype(float).reshape(H['nv'],H['nu'])/100
    S=3 # px per yd? use 1.5 px/yd
    S=1.5; W=int(H['nu']*H['d']*S); Ht=int(H['nv']*H['d']*S)
    gy,gx=np.gradient(a,H['d']); hs=np.clip(.6+(-gx*.6+gy*.6)*.9,0,1)
    img=np.stack([hs*190+40]*3,-1); img[a<h['lake'][5] if h['lake'] else a<-99]=[60,90,150]
    im=Image.fromarray(img[::-1].astype(np.uint8)).resize((W,Ht)); dr=ImageDraw.Draw(im,'RGBA')
    u0,v0=H['u0'],H['v0']; v1=v0+(H['nv']-1)*H['d']
    P=lambda pts:[((u-u0)*S,(v1-v)*S) for u,v in pts]
    for f in h['FESCUE']: dr.polygon(P(f),fill=(200,170,90,110))
    for f in h['PINE']: dr.polygon(P(f),fill=(250,240,200,200))
    for f in h['fairways']: dr.polygon(P(f['poly']),fill=(90,200,70,170) if f['own'] else (90,160,70,120))
    for t in h['tees']: dr.polygon(P(t['poly']),fill=(0,90,255,200) if t['used'] else (0,150,255,120))
    for b in h['bunkers']: dr.polygon(P(b['poly']),fill=(255,250,200,255),outline=(80,60,20,255))
    dr.polygon(P(h['GREEN']['poly']),fill=(0,220,0,220))
    for g in h['other_greens']: dr.polygon(P(g),fill=(0,170,0,160))
    for w in h['water']: dr.polygon(P(w['poly']),fill=(0,60,255,150))
    for p in h['paths']: dr.line(P(p),fill=(70,70,70,255),width=2)
    L=h['LAB']['islands']
    for u,v,a_,b,r,kd,hh in L['isl']:
        c={1:(30,60,20,255),6:(240,190,30,255),4:(140,70,110,255)}.get(kd,(0,0,0,255)); x,y=P([(u,v)])[0]; dr.ellipse([x-a_*S,y-a_*S,x+a_*S,y+a_*S],fill=c)
    for u,v,r,yw in L['stones']: x,y=P([(u,v)])[0]; dr.ellipse([x-2,y-2,x+2,y+2],fill=(110,110,110,255))
    dr.line(P(h['CL']),fill=(255,0,0,255),width=2)
    c=h['crop']; dr.rectangle([ (c['U0']-u0)*S,(v1-c['V1'])*S,(c['U1']-u0)*S,(v1-c['V0'])*S],outline=(255,0,255,255))
    for (a1,v),(b1,_) in zip(h['FWL'],h['FWR']): dr.line(P([(a1,v),(b1,v)]),fill=(255,255,0,90))
    if h['lake']:
        pu,pv,nu,nv,_,_=h['lake']; dr.line(P([(pu-nv*400,pv+nu*400),(pu+nv*400,pv-nu*400)]),fill=(0,0,255,255),width=2); dr.line(P([(pu,pv),(pu+nu*40,pv+nv*40)]),fill=(0,0,255,255),width=3)
    im.save(f'{out}_h{k}.png'); print(k,im.size)
