# Passo 1: ruas (largura, mão única, terra, esquinas) e relevo em grade de 32 m
import json,math,collections as C,pickle,random
import numpy as np, shapely
from shapely import wkb
from shapely.geometry import LineString,box
LON,LAT=-39.7419,-17.5353;KX=111320*math.cos(math.radians(17.54));KZ=110700;OX,OZ=250,650;H=4608
xy=lambda lo,la:((lo-LON)*KX-OX,-(la-LAT)*KZ-OZ)
G=lambda o:wkb.loads(bytes.fromhex(o['geometry']))
R=json.load(open('roads.json'));S=[]
W={'trunk':11,'primary':11,'secondary':10,'tertiary':9,'residential':7.6,'unclassified':7.6,'living_street':6.5,'service':5.5,'unknown':6,'track':5.5}
bb=box(-H+75,-H+75,H-75,H-75);amb=C.Counter()
for r in R:
  if r['subtype']!='road' or r['class'] not in W: amb[r['class']]+=1;continue
  ow=0
  for a in r.get('access_restrictions') or []:
    if a['access_type']=='denied' and (a.get('when') or {}).get('heading') and not (a['when'].get('mode') or a['when'].get('using')) : ow={'backward':1,'forward':-1}[a['when']['heading']]
  sf=C.Counter(s['value'] for s in r.get('road_surface') or []).most_common(1);dirt=(sf[0][0] in('unpaved','dirt','gravel')) if sf else r['class']=='track'
  ln=LineString([xy(*p[:2]) for p in G(r).coords]);n=(r.get('names') or {}).get('primary') or ''
  if n=='Rodovia Governador Mário Covas':n='BR-101'
  cs=set()
  c=ln.intersection(bb)
  for g in (getattr(c,'geoms',[c])):
    if g.is_empty or g.length<3:continue
    P=[(round(x,1),round(z,1)) for x,z in g.coords];P=[p for i,p in enumerate(P) if not i or p!=P[i-1]]
    if ow<0:P=P[::-1]
    S.append(dict(p=P,c=r['class'],n=n,d=dirt,ow=bool(ow)))
print('fora',amb,'trechos',len(S),'km',round(sum(LineString(s['p']).length for s in S)/1000),'mao unica',sum(s['ow'] for s in S),'terra',sum(s['d'] for s in S))
# nos compartilhados (vertices que aparecem em mais de um trecho, ou pontas)
use=C.Counter(p for s in S for p in set(s['p']));
for s in S: use[s['p'][0]]+=0
keep={p for p,k in use.items() if k>1}
def simp(P,ow):
  out=[P[0]];a=0
  for i in range(1,len(P)):
    if P[i] in keep or i==len(P)-1:
      q=list(LineString(P[a:i+1]).simplify(.5).coords);out+=[tuple(p) for p in q[1:]];a=i
  return out
for s in S:s['p']=simp(s['p'],s['ow'])
# costura
key=lambda s:(s['n'],s['c'],s['d'],s['ow']) if s['n'] else ('',s['c'],s['d'],s['ow'])
ends=C.defaultdict(list)
for i,s in enumerate(S):
  for e in(0,1):ends[s['p'][0 if e==0 else -1]].append((i,e))
def dr(i,e):
  P=S[i]['p'];a,b=(P[0],P[1]) if e==0 else (P[-1],P[-2]);l=math.hypot(b[0]-a[0],b[1]-a[1]);return((b[0]-a[0])/l,(b[1]-a[1])/l)
link={}
for p,L in ends.items():
  c=[]
  for a in range(len(L)):
    for b in range(a+1,len(L)):
      if L[a][0]==L[b][0] or key(S[L[a][0]])!=key(S[L[b][0]]):continue
      if S[L[a][0]]['ow'] and L[a][1]==L[b][1]:continue
      u,v=dr(*L[a]),dr(*L[b]);k=u[0]*v[0]+u[1]*v[1]
      if k<-.6:c.append((k,L[a],L[b]))
  for k,a,b in sorted(c):
    if a in link or b in link:continue
    link[a]=b;link[b]=a
done=set();RO=[]
for i in range(len(S)):
  if i in done:continue
  # vai ao comeco da corrente
  cur=(i,0);seen={i}
  while cur in link:
    j,e=link[cur]
    if j in seen:break
    seen.add(j);cur=(j,1-e)
  P=[];j,e=cur
  while 1:
    done.add(j);q=S[j]['p'];q=q if e==0 else q[::-1];P+=q if not P else q[1:]
    nx=link.get((j,1-e))
    if not nx or nx[0] in done:break
    j,e=nx
  s=S[i]
  if s['ow'] and False:pass
  if LineString(P).length<6 and P[0] not in keep:continue
  RO.append(dict(p=P,c=s['c'],n=s['n'],d=s['d'],ow=s['ow']))
# mao unica: garantir sentido
sg={}
for s in S:
  if s['ow']:
    for a,b in zip(s['p'],s['p'][1:]):sg[(a,b)]=1
for r in RO:
  if r['ow'] and (r['p'][0],r['p'][1]) not in sg:r['p']=r['p'][::-1]
  w=W[r['c']]
  if r['ow'] and r['c'] in('primary','secondary','trunk','tertiary'):w=8.4
  if r['d'] and r['c']!='trunk':w=min(w,7.4)
  r['w']=w
print('ruas',len(RO),'pontos',sum(len(r['p']) for r in RO),C.Counter(r['c'] for r in RO))
L=sorted(RO,key=lambda r:-LineString(r['p']).length)[:22]
for r in L:print(round(LineString(r['p']).length),r['n'],r['c'],'terra' if r['d'] else '','ow' if r['ow'] else '',r['p'][0],r['p'][-1])
pickle.dump((RO,keep,S),open('ro.pkl','wb'))
# relevo
from PIL import Image
N=2**13;x0,y0=3189,4497;D=np.zeros((8*256,5*256))
for x in range(5):
  for y in range(8):
    a=np.asarray(Image.open(f'dem/{x0+x}_{y0+y}.png').convert('RGB')).astype(float);D[y*256:y*256+256,x*256:x*256+256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
M=289;g=np.linspace(-H,H,M);X,Z=np.meshgrid(g,g);lo=LON+(X+OX)/KX;la=np.radians(LAT-(Z+OZ)/KZ)
px=((lo+180)/360*N-x0)*256-.5;py=((1-np.arcsinh(np.tan(la))/np.pi)/2*N-y0)*256-.5
print('dem px',px.min(),px.max(),py.min(),py.max(),D.shape)
def blur(A,s):
  r=int(3*s);k=np.exp(-.5*(np.arange(-r,r+1)/s)**2);k/=k.sum()
  for ax in(0,1):A=np.apply_along_axis(lambda v:np.convolve(np.pad(v,r,'edge'),k,'valid'),ax,A)
  return A
E=blur(D,2.2);i=np.floor(px).astype(int);j=np.floor(py).astype(int);a=px-i;b=py-j
E=(E[j,i]*(1-a)+E[j,i+1]*a)*(1-b)+(E[j+1,i]*(1-a)+E[j+1,i+1]*a)*b
print('alt',E.min(),E.max(),np.percentile(E,[1,10,50,90,99]))
np.save('dem.npy',E)
Image.fromarray(((E-E.min())/(E.max()-E.min())*255).astype('uint8')).resize((720,720)).save('dem.png')
