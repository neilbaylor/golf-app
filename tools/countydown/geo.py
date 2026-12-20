import json, math, numpy as np
D='/home/claude/rcd/data/'
R=6378137.0
Z,R0,C0,RES,O=17,41940,63391,1.1943285669555663,20037508.342787404
X0=-O+C0*256*RES; Y0=O-R0*256*RES
_E=None
def elev():
    global _E
    if _E is None: _E=np.load(D+'e21/z17.npy')
    return _E
def merc(lat,lon):
    return R*math.radians(lon), R*math.log(math.tan(math.pi/4+math.radians(lat)/2))
LAT0,LON0=54.2235,-5.877
K=math.cos(math.radians(LAT0))
MX0,MY0=merc(LAT0,LON0)
def ll2m(lat,lon):
    """local metres east,north (Mercator scaled by cos(lat0); <0.1% error over 3 km)"""
    x,y=merc(lat,lon); return ((x-MX0)*K,(y-MY0)*K)
def m2merc(e,n): return MX0+e/K, MY0+n/K
def z_at(e,n):
    """bilinear sample of the 2021 DTM (metres) at local metres"""
    A=elev(); x,y=m2merc(e,n)
    c=(x-X0)/RES-0.5; r=(Y0-y)/RES-0.5
    c0=np.floor(c).astype(int); r0=np.floor(r).astype(int); fc=c-c0; fr=r-r0
    c0=np.clip(c0,0,A.shape[1]-2); r0=np.clip(r0,0,A.shape[0]-2)
    a=A[r0,c0]; b=A[r0,c0+1]; cc=A[r0+1,c0]; d=A[r0+1,c0+1]
    return a*(1-fc)*(1-fr)+b*fc*(1-fr)+cc*(1-fc)*fr+d*fc*fr
def load_osm():
    d=json.load(open(D+'osm_geom.json'))
    return d['elements']
def ring_m(geom): return [ll2m(p['lat'],p['lon']) for p in geom]
def rel_rings(e, role=None):
    out=[]
    for m in e.get('members',[]):
        if m['type']=='way' and 'geometry' in m and (role is None or m.get('role')==role): out.append(ring_m(m['geometry']))
    return out
def join_rings(segs):
    """join open member ways of a multipolygon into closed rings"""
    segs=[list(s) for s in segs]; rings=[]
    while segs:
        cur=segs.pop(0)
        while math.dist(cur[0],cur[-1])>0.05:
            for i,s in enumerate(segs):
                if math.dist(cur[-1],s[0])<0.05: cur+=s[1:]; segs.pop(i); break
                if math.dist(cur[-1],s[-1])<0.05: cur+=s[::-1][1:]; segs.pop(i); break
            else: break
        rings.append(cur)
    return rings
def polys(e):
    """outer rings (local metres) of a closed way or multipolygon relation"""
    if e['type']=='way':
        g=ring_m(e['geometry']); return [g] if math.dist(g[0],g[-1])<0.05 else []
    if e['type']=='relation': return [r for r in join_rings(rel_rings(e,'outer')) if math.dist(r[0],r[-1])<0.05]
    return []
def inners(e):
    if e['type']=='relation': return [r for r in join_rings(rel_rings(e,'inner')) if math.dist(r[0],r[-1])<0.05]
    return []
