# Passo 2: cada construção vira um retângulo com frente virada para a rua mais próxima
import json,math,pickle,heapq,collections as C,re,time
import numpy as np,shapely
from shapely import wkb,STRtree
from shapely.geometry import LineString,Point,box
t0=time.time();LON,LAT=-39.7419,-17.5353;KX=111320*math.cos(math.radians(17.54));KZ=110700;OX,OZ=250,650;H=4608
RO,keep,S=pickle.load(open('ro.pkl','rb'))
def tr(g):return shapely.transform(g,lambda a:np.column_stack([(a[:,0]-LON)*KX-OX,-(a[:,1]-LAT)*KZ-OZ]))
gj=lambda o:tr(wkb.loads(bytes.fromhex(o['geometry'])));nm=lambda o:(o.get('names') or {}).get('primary') or ''
lines=[LineString(r['p']) for r in RO];hw=np.array([r['w']/2 for r in RO]);av=np.array([r['c'] in('primary','secondary','tertiary','trunk') for r in RO])
seg=[];sr=[]
for i,r in enumerate(RO):
  for a,b in zip(r['p'],r['p'][1:]):seg.append(LineString([a,b]));sr.append(i)
sr=np.array(sr);T=STRtree(seg);segA=np.array(seg,dtype=object)
B=json.load(open('bld.json'));polys=shapely.from_wkb([bytes.fromhex(b['geometry']) for b in B]);polys=tr(polys)
ar=shapely.area(polys);cen=shapely.centroid(polys);cx,cz=shapely.get_x(cen),shapely.get_y(cen)
ok=(ar>=24)&(abs(cx)<H-60)&(abs(cz)<H-60);idx=np.nonzero(ok)[0];print('construcoes',len(B),'usadas',len(idx),round(time.time()-t0))
rect=shapely.oriented_envelope(polys[idx]);rc=shapely.get_coordinates(rect).reshape(-1,5,2)
e1=rc[:,1]-rc[:,0];e2=rc[:,2]-rc[:,1];l1=np.hypot(*e1.T);l2=np.hypot(*e2.T);c=rc[:,:4].mean(1);u=e1/l1[:,None]
fill=np.sqrt(np.clip(ar[idx]/(l1*l2),.5,1));l1*=fill;l2*=fill
# rua mais proxima
pts=shapely.points(c);near=T.query_nearest(pts,all_matches=False);assert (near[0]==np.arange(len(pts))).all();ns=near[1]
P=shapely.line_interpolate_point(segA[ns],shapely.line_locate_point(segA[ns],pts));d=np.column_stack([shapely.get_x(P),shapely.get_y(P)])-c;dist=np.hypot(*d.T);d/=np.maximum(dist,.01)[:,None]
# avenida a menos de 24 m da fachada
As=np.nonzero(av[sr])[0];TA=STRtree(segA[As]);q=TA.query_nearest(pts,all_matches=False);da=shapely.distance(pts,segA[As][q[1]])
v=np.column_stack([-u[:,1],u[:,0]]);cand=np.stack([u,-u,v,-v]);dot=(cand*d[None]).sum(2);b=dot.argmax(0);f=cand[b,np.arange(len(b))]
w=np.where(b<2,l2,l1);dp=np.where(b<2,l1,l2)
# afasta das ruas (duas passadas, olhando todas as ruas proximas)
def quad(c,f,w,dp):
  s=np.column_stack([f[:,1],-f[:,0]]);return shapely.polygons(np.stack([c+s*w[:,None]/2+f*dp[:,None]/2,c-s*w[:,None]/2+f*dp[:,None]/2,c-s*w[:,None]/2-f*dp[:,None]/2,c+s*w[:,None]/2-f*dp[:,None]/2],1))
alive=np.ones(len(c),bool);A0=w*dp
for it in range(4):
  Q=quad(c,f,w,dp);i,j=T.query(Q,predicate='dwithin',distance=6.8);need=hw[sr[j]]+1.1;D=shapely.distance(Q[i],segA[j]);pen=need-D;m=pen>.05;i,j,pen,D=i[m],j[m],pen[m],D[m]
  if it==3:alive[np.unique(i)]=False;alive[A0>2000]=True;break
  o=np.argsort(pen);wi=dict(zip(i[o],zip(j[o],pen[o],D[o])))
  for k,(jj,pp,dd) in wi.items():
    g=segA[jj];pr=g.interpolate(g.project(Point(c[k])));n=c[k]-np.array([pr.x,pr.y]);l=math.hypot(*n)
    if l<.5:alive[k]=False;continue
    n/=l;c[k]+=n*min(pp+.05,3.5);
    if it>0:w[k]*=.86;dp[k]*=.86
print('mexidas/removidas',(~alive).sum(),round(time.time()-t0))
# lugares publicos
names=[nm(B[i]) for i in idx]
A=w*dp;rng=np.random.default_rng(7);r1=rng.random(len(c));r2=rng.random(len(c))
centro=np.hypot(c[:,0]+OX+100,c[:,1]+OZ-150)<650;onav=(da-dp/2)<15
ty=np.where(r1<.60,0,np.where(r1<.82,1,2));ty[A<45]=np.where(r1[A<45]<.7,0,1);ty[onav&(A>45)&(r2<.55)]=3;ty[centro&(A>60)&(r2<.7)]=3
ty[((centro|onav)&(A>170)&(A<700)&(r1>.86))]=5;ty[(A>=480)&(ty!=5)]=4
big=(w>60)|(dp>60)|(A>2200)
np.savez('bld.npz',c=c,f=f,w=w,d=dp,ty=ty,alive=alive,big=big,A=A,names=np.array(names))
print(C.Counter(ty[alive].tolist()),'grandes',(big&alive).sum(),round(time.time()-t0))
for k in np.nonzero(alive&(np.array(names)!=''))[0]:print(names[k],c[k].round().astype(int).tolist(),round(w[k]),round(dp[k]),end=' | ')
