/* Rota Livre: como a cidade de Teixeira de Freitas é desenhada.
   Relevo: placas de três tamanhos; as finas só existem perto da câmera. Ruas: uma malha por região, com todas as pinturas numa textura.
   Construções: uma malha só, com a forma de cada casa calculada na placa de vídeo.
   Horizonte: a altura das casas e dos morros em volta da câmera, usada para não desenhar o que está atrás deles. */

/* ---------- Relevo ---------- */
const tC={g:'#5f9a3c',g2:'#83ac49',w:'#3f7d34',r:'#a56a48',r2:'#7d5140',p:'#5c9a3f',u:'#a3967c',u2:'#b08a63'},tcc={r:0,g:0,b:0};let tcM=null;
/* cor do chão; nas placas grossas usa a média do ruído, para não mudar de cor quando a placa fina entra */
function tfCol(x,z,k,ny,fine){const C=tC,B=tfRas(x,z),f=fine?fbm(x/45,z/45,3):.5,c=tcM.c;c.copy(C.g).lerp(C.g2,sst(.35,.65,f)).lerp(C.w,B.wood*.8);const ro=sst(.94,.84,ny);if(ro>0)c.lerp(f>.52?C.r:C.r2,ro);
  if(PARK[k])c.copy(C.p).lerp(C.g2,f*.6);else if(B.urb>.12)c.lerp(fine?f>.5?C.u:C.u2:tcM.m,sst(.12,.5,B.urb)*(.45+.5*(fine?sst(.35,.6,fbm(x/19,z/19,2)):.6)));return c}
/* lados: A = 1536 m com pontos a cada 64 m, B = 768 m / 32 m, C = 384 m / 8 m */
const TQ={A:[],B:[],C:new Array(576).fill(null),n:0,mat:null,ix:{},I:[[450,1500,190],[720,2200,340],[1200,3500,650]]};
/* alturas da malha grossa, descidas onde ela cobriria uma rua, um campo ou o leito do rio */
function tfCoarse(st){const n=NC/st,N=n+1,H=new Float32Array(N*N),L=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)H[j*N+i]=T[j*st*NV+i*st];
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const o=j*N+i,a=H[o],b=H[o+1],c=H[o+N],d=H[o+N+1];for(let v=0;v<=st;v++)for(let u=0;u<=st;u++){const k=(j*st+v)*NV+i*st+u,t=T[k],pk=PARK[k];let g;if(RD[k]<3)g=t+.25;else if(pk===2||pk===3)g=t-.05;else if(t<HS[k]-2.2)g=t+.9;else continue;
      const p=u/st,q=v/st,lo=p+q<1,e=(lo?a+(b-a)*p+(c-a)*q:d+(c-d)*(1-p)+(b-d)*(1-q))-g;if(e>0){if(lo)L[o]=Math.max(L[o],e);else L[o+N+1]=Math.max(L[o+N+1],e);L[o+1]=Math.max(L[o+1],e);L[o+N]=Math.max(L[o+N],e)}}}
  for(let i=0;i<H.length;i++)H[i]-=L[i];return H}
/* índice da grade com uma saia na borda, que esconde a emenda entre placas */
function tfIndex(K,st){const d=[],S=(K+1)**2,E=[...Array(K+1).keys()],ed=[E.map(i=>K-i),E.map(i=>K*(K+1)+i),E.map(i=>i*(K+1)),E.map(i=>(K-i)*(K+1)+K)];for(let j=0;j<K;j+=st)for(let i=0;i<K;i+=st){const a=j*(K+1)+i,b=a+st*(K+1);d.push(a,b,a+st,a+st,b,b+st)}
  ed.forEach((e,n)=>{for(let i=0;i<K;i+=st){const a=e[i],b=e[i+st],p=S+n*(K+1)+i;d.push(a,p,b,b,p,p+st)}});return[new THREE.BufferAttribute(new Uint16Array(d),1),ed]}
function tfTile(lv,ci,cj){const K=lv===2?48:24,st=[8,4,1][lv],sk=[24,14,7][lv],[idx,ed]=TQ.ix[lv],S=(K+1)**2,n=S+4*(K+1),p=new Float32Array(n*3),q=new Int8Array(n*4),k=new Uint8Array(n*4),HC_=TQ['H'+lv],W=NC/st+1,cl=(v)=>v<0?0:v>NC?NC:v;let o=0,y0=1e9,y1=-1e9,drop=0;
  for(let j=0;j<=K;j++)for(let i=0;i<=K;i++,o++){const a=(ci*K+i)*st,b=(cj*K+j)*st,t=b*NV+a,x=a*CELL-TFH,z=b*CELL-TFH,h=HC_?HC_[(cj*K+j)*W+ci*K+i]:T[t];let nx=T[b*NV+cl(a-st)]-T[b*NV+cl(a+st)],nz=T[cl(b-st)*NV+a]-T[cl(b+st)*NV+a],ny=CELL*2*st;const l=Math.hypot(nx,ny,nz);nx/=l;ny/=l;nz/=l;
    const c=tfCol(x,z,t,ny,lv===2);p[o*3]=x;p[o*3+1]=h;p[o*3+2]=z;q[o*4]=nx*127;q[o*4+1]=ny*127;q[o*4+2]=nz*127;k[o*4]=Math.sqrt(c.r)*255;k[o*4+1]=Math.sqrt(c.g)*255;k[o*4+2]=Math.sqrt(c.b)*255;k[o*4+3]=255;if(h<y0)y0=h;if(h>y1)y1=h}
  // na malha de 16 m, quanto a placa precisa descer para não cobrir as ruas
  if(lv===2)for(let j=0;j<K;j++)for(let i=0;i<K;i++){if(!(i%2||j%2)||RD[(cj*K+j)*NV+ci*K+i]>3)continue;const a=i-i%2,b=j-j%2,u=(i-a)/2,v=(j-b)/2,Y=(x,y)=>p[(y*(K+1)+x)*3+1],h=u+v<1?Y(a,b)+(Y(a+2,b)-Y(a,b))*u+(Y(a,b+2)-Y(a,b))*v:Y(a+2,b+2)+(Y(a,b+2)-Y(a+2,b+2))*(1-u)+(Y(a+2,b)-Y(a+2,b+2))*(1-v);drop=Math.max(drop,h-Y(i,j)-.2)}
  ed.forEach((e,m)=>e.forEach((a,i)=>{const t=S+m*(K+1)+i;p[t*3]=p[a*3];p[t*3+1]=p[a*3+1]-sk;p[t*3+2]=p[a*3+2];for(let c=0;c<4;c++){q[t*4+c]=q[a*4+c];k[t*4+c]=k[a*4+c]}}));
  const g=new THREE.BufferGeometry(),s=K*st*CELL;g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(q,4,true));g.setAttribute('color',new THREE.BufferAttribute(k,4,true));g.setIndex(idx);const x=(ci+.5)*s-TFH,z=(cj+.5)*s-TFH,y=(y0+y1)/2;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(x,y,z),Math.hypot(s/2,s/2,(y1-y0)/2+2));
  const m=new THREE.Mesh(g,TQ.mat);m.receiveShadow=true;m.matrixAutoUpdate=false;m.visible=false;m.userData.tf='relevo';m.drop=Math.min(1.2,drop);scene.add(m);return{m,x,z,h:s/2,lv}}
function tfTerrain(){for(const k in tC)tC[k]=col(tC[k]);tcM={c:new THREE.Color(),m:tC.u.clone().lerp(tC.u2,.5)};
  const m=TQ.mat=patch(new THREE.MeshStandardMaterial({vertexColors:true,map:TX.soil,normalMap:MAPS.soN,normalScale:new THREE.Vector2(.9,.9),roughnessMap:MAPS.soR,roughness:1}),'soil'),f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);s.vertexShader=s.vertexShader.replace('#include <uv_vertex>','vec2 uvT=position.xz/14.;\n#define uv uvT\n#include <uv_vertex>\n#undef uv').replace('#include <color_vertex>','#include <color_vertex>\nvColor.rgb*=vColor.rgb;')};m.customProgramCacheKey=()=>'w-soil-tf';
  TQ.H0=tfCoarse(8);TQ.H1=tfCoarse(4);TQ.ix[0]=TQ.ix[1]=tfIndex(24,1);TQ.ix[2]=tfIndex(48,1);TQ.i2=tfIndex(48,2)[0];
  for(let j=0;j<6;j++)for(let i=0;i<6;i++)TQ.A.push(tfTile(0,i,j));for(let j=0;j<12;j++)for(let i=0;i<12;i++)TQ.B.push(tfTile(1,i,j))}
const tqD=(t,c)=>Math.hypot(Math.max(0,Math.abs(t.x-c.x)-t.h),Math.max(0,Math.abs(t.z-c.z)-t.h));
/* escolhe as placas: quanto mais longe da câmera, maiores */
function tfGround(lod,jump,q){const c=cam.position,[dC,dB,d8]=lod?TQ.I[q]:[1e9,1e9,1e9],C=TQ.C;let made=0,best=-1,bd=1e9;
  const cx=clamp(Math.floor((c.x+TFH)/384),0,23),cz=clamp(Math.floor((c.z+TFH)/384),0,23),R=Math.min(23,Math.ceil((dC+160)/384));
  for(let j=Math.max(0,cz-R);j<=Math.min(23,cz+R);j++)for(let i=Math.max(0,cx-R);i<=Math.min(23,cx+R);i++){const k=j*24+i;if(C[k])continue;const d=tqD({x:(i+.5)*384-TFH,z:(j+.5)*384-TFH,h:192},c);if(d>dC+160)continue;if((jump||!lod)&&d<=dC){C[k]=tfTile(2,i,j);TQ.n++}else if(d<bd){bd=d;best=k}}
  if(best>=0){C[best]=tfTile(2,best%24,best/24|0);TQ.n++;made=1}
  for(let k=0;k<576;k++){const t=C[k];if(!t)continue;t.m.visible=false;if(tqD(t,c)>dC+520){scene.remove(t.m);t.m.geometry.index=null;t.m.geometry.dispose();C[k]=null;TQ.n--}}
  for(let k=0;k<36;k++){const t=TQ.A[k],far=tqD(t,c)>dB,I=k%6,J=k/6|0;t.m.visible=far;
    for(let v=0;v<2;v++)for(let u=0;u<2;u++){const i=I*2+u,j=J*2+v,b=TQ.B[j*12+i];if(far){b.m.visible=false;continue}const f=[C[j*48+i*2],C[j*48+i*2+1],C[j*48+24+i*2],C[j*48+25+i*2]],sm=tqD(b,c)>dC||f.some(x=>!x);b.m.visible=sm;
      if(!sm)for(const s of f){s.m.visible=true;const lo=tqD(s,c)>d8,y=lo?-s.m.drop:0;s.m.geometry.index=lo?TQ.i2:TQ.ix[2][0];if(s.m.position.y!==y){s.m.position.y=y;s.m.updateMatrix()}}}}}

/* ---------- Ruas ---------- */
/* colunas da textura: 0 calçada, 1 asfalto liso, 2 rua, 3 mão única, 4 rodovia, 5 remendo de esquina. A coluna também dá a ordem de quem fica por cima */
const RCOL=6,RT=[];
class TBuf{constructor(){this.p=[];this.u=[];this.i=[]}
  v(x,z,l,u,v){this.p.push(x,samp(HS,x,z)+l,z);this.u.push(u,v);return this.p.length/3-1}
  strip(r,a,e,o0,o1,c,l,u0,u1,len){const s0=Math.floor(r.s[a]/len)*len,U=t=>c<0?t:(c+mix(.02,.98,t))/RCOL;for(let i=a;i<=e;i++){const X=r.x[i],Z=r.z[i],tx=r.tx[i],tz=r.tz[i],v=(r.s[i]-s0)/len,k=this.v(X-tz*o0,Z+tx*o0,l,U(u0),v);this.v(X-tz*o1,Z+tx*o1,l,U(u1),v);if(i<e)this.i.push(k,k+1,k+2,k+1,k+3,k+2)}}}
function tfMesh(q,ex,mat,kind){const id=ex?q.i.concat(ex.i.map(i=>i+q.p.length/3)):q.i,P=ex?q.p.concat(ex.p):q.p,U=ex?q.u.concat(ex.u):q.u,n=P.length/3,N=new Int8Array(n*4),g=new THREE.BufferGeometry();
  for(let i=0;i<n;i++){const x=P[i*3],z=P[i*3+2],a=(samp(HS,x-4,z)-samp(HS,x+4,z))/8,b=(samp(HS,x,z-4)-samp(HS,x,z+4))/8,l=Math.hypot(a,1,b);N[i*4]=a/l*127;N[i*4+1]=127/l;N[i*4+2]=b/l*127}
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new THREE.BufferAttribute(N,4,true));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(U),2));g.setIndex(new THREE.BufferAttribute(n>65535?new Uint32Array(id):new Uint16Array(id),1));g.computeBoundingSphere();
  const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.matrixAutoUpdate=false;m.userData.tf=kind;scene.add(m);return m}
function tfRoadMesh(){
  const lane=canvasTex(256,512,(g,w,h)=>{g.fillStyle='#55565c';g.fillRect(0,0,w,h);grain(g,w,h,9000,.35,['#2f3036','#7d7e86','#44454b']);g.fillStyle='#e9e9e4';g.fillRect(9,0,5,h);g.fillRect(w-14,0,5,h);g.fillRect(w/2-3,0,5,h*.4)});
  const atlas=canvasTex(256*RCOL,512,(g,w,h)=>{[null,TX.plain,TX.street,lane,TX.road,TX.plain].forEach((t,i)=>{if(t)return g.drawImage(t.image,i*256,0);g.fillStyle='#b3aca0';g.fillRect(0,0,256,h);grain(g,256,h,5000,.3,['#8f887b','#d3ccbf','#a39c8f']);g.fillStyle='#0000002b';for(let y=0;y<h;y+=32)g.fillRect(26,y,230,2);g.fillRect(140,0,2,h);g.fillStyle='#d6d1c5';g.fillRect(0,0,22,h);g.fillStyle='#0005';g.fillRect(22,0,3,h);g.fillStyle='#0002';for(let y=0;y<h;y+=32)g.fillRect(0,y,22,2)})},{rep:1,an:8});lane.dispose();
  const M=patch(new THREE.MeshStandardMaterial({map:atlas,normalMap:MAPS.asN,normalScale:new THREE.Vector2(.75,.75),roughnessMap:MAPS.asR,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8}),'road'),f=M.onBeforeCompile;
  M.onBeforeCompile=s=>{f(s);s.vertexShader=s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvNormalMapUv=vRoughnessMapUv=position.xz/7.;').replace('#include <begin_vertex>',`#include <begin_vertex>\ntransformed.y+=floor(uv.x*${RCOL}.)*min(.0004*distance(cameraPosition.xz,position.xz),.08);`)};M.customProgramCacheKey=()=>'w-road-tf';
  const D=patch(new THREE.MeshStandardMaterial({map:TX.dirt,normalMap:MAPS.diN,normalScale:new THREE.Vector2(.75,.75),roughnessMap:MAPS.asR,roughness:1.15,polygonOffset:true,polygonOffsetFactor:-1.5,polygonOffsetUnits:-6}),'soil');
  const Q=new Map(),tl=(x,z)=>{const k=Math.floor((x+TFH)/512)*32+Math.floor((z+TFH)/512);return Q.get(k)||Q.set(k,{a:new TBuf(),w:new TBuf(),d:new TBuf()}).get(k)};
  for(const r of ROADS){const c=r.cl===0?4:r.cl<4?(r.ow?3:2):1,h=r.w/2;for(let a=0;a<r.n-1;a+=16){const e=Math.min(r.n-1,a+16),t=tl(r.x[a],r.z[a]);if(r.dirt){t.d.strip(r,a,e,-h,h,-1,.05,0,1,12);continue}
      t.a.strip(r,a,e,-h,h,c,[0,.07,.1,.1,.12][c],0,1,16);if(r.cl&&r.cl<7&&tfRas(r.x[a],r.z[a]).urb>.12){t.w.strip(r,a,e,h-.3,h+2.2,0,.03,0,1,16);t.w.strip(r,a,e,-h-2.2,.3-h,0,.03,1,0,16)}}}
  // esquinas: asfalto liso por cima das faixas das avenidas
  for(const L of JN.values()){const A=L.filter(([r])=>!r.dirt&&r.cl<4),st=new Set(L.map(l=>l[0]));if(!A.length||st.size<2||![...st].some(r=>!r.dirt&&r.cl>=3))continue;const[r,i]=A[0],w=Math.min(r.w,9)*.56,X=r.x[i],Z=r.z[i],t=tl(X,Z).a,U=(x,z)=>[(5+mix(.1,.9,(x-X)/w*.5+.5))/RCOL,(z-Z)/16],o=t.v(X,Z,.13,...U(X,Z));for(let k=0;k<12;k++){const a=k/12*TAU,x=X+Math.cos(a)*w,z=Z+Math.sin(a)*w;t.v(x,z,.13,...U(x,z));t.i.push(o,o+1+(k+1)%12,o+1+k)}}
  for(const t of Q.values()){const add=(m,na)=>{const s=m.geometry.boundingSphere;RT.push({m,x:s.center.x,z:s.center.z,r:s.radius,na,n:m.geometry.index.count})};if(t.a.p.length)add(tfMesh(t.a,t.w,M,'rua'),t.a.i.length);if(t.d.p.length)add(tfMesh(t.d,null,D,'terra'),0)}
  Q.clear();tfWater()}
/* água dos córregos e das lagoas, uma malha por região */
function tfWater(){const R=new Map(),q=(x,z)=>{const k=Math.floor((x+TFH)/1536)*8+Math.floor((z+TFH)/1536);return R.get(k)||R.set(k,{p:[],id:[]}).get(k)};
  for(const[w,a]of TFD.agua){const P=tfPoly(a),W=w>9?13:2.6,E=P.map(([x,z],i)=>{const[ax,az]=P[Math.max(0,i-1)],[bx,bz]=P[Math.min(P.length-1,i+1)],l=Math.hypot(bx-ax,bz-az)||1,nx=-(bz-az)/l*W,nz=(bx-ax)/l*W,y=samp(HS,x,z)-(w>9?1.5:1.15);return[x+nx,y,z+nz,x-nx,y,z-nz]});for(let i=0;i<P.length-1;i++){const b=q(...P[i]),o=b.p.length/3;b.p.push(...E[i],...E[i+1]);b.id.push(o,o+1,o+2,o+1,o+3,o+2)}}
  for(const l of LK){const b=q(l.b.x,l.b.z),o=b.p.length/3;for(const[x,z]of l.P)b.p.push(x,l.y,z);for(const t of THREE.ShapeUtils.triangulateShape(l.P.map(([x,z])=>new THREE.Vector2(x,z)),[]))b.id.push(o+t[0],o+t[1],o+t[2])}
  const wm=new THREE.MeshStandardMaterial({color:'#4d6b56',roughness:.15,metalness:.2,normalMap:waterN,normalScale:new THREE.Vector2(.3,.3),envMapIntensity:.55,side:THREE.DoubleSide});
  for(const{p,id}of R.values()){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(p.filter((_,i)=>i%3!==1).map(v=>v/3000),2));g.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));g.setIndex(id);const m=new THREE.Mesh(g,wm);m.matrixAutoUpdate=false;m.userData.tf='agua';scene.add(m)}}

/* ---------- Construções ---------- */
/* camadas da textura: 0-2 casas, 3-10 lojas, 11 galpão, 12 prédio, 13 loja grande, 14 escola, 15 lateral, 16 lisa, 17 telha, 18 zinco, 19 laje. O canal alfa marca os vidros */
const HB=new Array(144*144),HK={n:0,data:null,buf:null,g:null,m:null,near:0,key:-1,top:null,ty:null,far:[800,1300,1900]};
function tfFacades(){const N=20,Z=256,D=new Uint8Array(N*Z*Z*4),W='#f4f1ea';let l=0;
  const lay=(bg,fn)=>{const L=[],a=cvs(Z,Z,g=>{g.fillStyle=bg;g.fillRect(0,0,Z,Z);fn(g,(...r)=>L.push(r))}),b=cvs(Z,Z,g=>{g.fillStyle='#000';g.fillRect(0,0,Z,Z);g.fillStyle='#fff';for(const r of L)g.fillRect(...r)}),A=a.getContext('2d').getImageData(0,0,Z,Z).data,B=b.getContext('2d').getImageData(0,0,Z,Z).data,o=l++*Z*Z*4;for(let y=0;y<Z;y++)for(let x=0;x<Z;x++){const s=(y*Z+x)*4,d=o+((Z-1-y)*Z+x)*4;D[d]=A[s];D[d+1]=A[s+1];D[d+2]=A[s+2];D[d+3]=B[s]}};
  const win=(g,L,x,y,w,h,fr='#f3efe6')=>{g.fillStyle='#0003';g.fillRect(x-6,y-2,w+13,h+11);g.fillStyle=fr;g.fillRect(x-5,y-5,w+10,h+10);g.fillStyle='#33505f';g.fillRect(x,y,w,h);g.fillStyle='#0005';g.fillRect(x,y,w,5);g.fillStyle='#ffffff2e';g.fillRect(x,y+5,w*.45,h-5);g.fillStyle=fr;g.fillRect(x+w/2-2,y,4,h);L(x,y,w,h)},
    base=g=>{g.fillStyle='#0002';g.fillRect(0,236,Z,20);for(let i=0;i<90;i++){g.fillStyle='#00000009';g.fillRect(rnd()*Z,rnd()*200,2+rnd()*5,20+rnd()*60)}},
    gate=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);g.fillStyle='#0003';for(let i=4;i<w;i+=9)g.fillRect(x+i,y,2,h);g.fillRect(x,y,w,5)},door=(g,x,y,w,h,c)=>{g.fillStyle='#efe9dc';g.fillRect(x-4,y-4,w+8,h+4);g.fillStyle=c;g.fillRect(x,y,w,h);g.fillStyle='#0003';g.fillRect(x+w/2-1,y,2,h);g.fillRect(x,y,w,4)},
    roll=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);g.fillStyle='#0002';for(let i=0;i<h;i+=7)g.fillRect(x,y+i,w,2)},vit=(g,L,x,y,w,h)=>{g.fillStyle='#2f4753';g.fillRect(x,y,w,h);g.fillStyle='#ffffff22';g.fillRect(x,y,w*.3,h);g.fillStyle='#d8d2c4';g.fillRect(x+w*.48,y,4,h);L(x,y,w*.48,h);L(x+w*.48+4,y,w*.52-4,h)};
  lay(W,(g,L)=>{base(g);win(g,L,28,92,58,62);door(g,112,92,34,164,'#6d452a');gate(g,170,70,72,186,'#8d9196')});
  lay(W,(g,L)=>{base(g);g.fillStyle='#0002';g.fillRect(0,0,Z,16);gate(g,18,86,92,170,'#5d6570');win(g,L,142,96,74,56);g.fillStyle='#b9b2a4';g.fillRect(126,176,130,80);g.fillStyle='#9c9587';g.fillRect(126,172,130,6)});
  lay(W,(g,L)=>{base(g);win(g,L,24,30,60,56);win(g,L,150,26,64,74);g.fillStyle='#d9d3c6';g.fillRect(120,104,124,10);g.fillStyle='#3b3f46';for(let i=122;i<244;i+=8)g.fillRect(i,78,2,26);g.fillRect(120,76,124,3);g.fillStyle='#0002';g.fillRect(0,124,Z,5);gate(g,16,154,92,102,'#7f858c');door(g,132,160,30,96,'#5f3b23');win(g,L,184,166,50,42)});
  [['PADARIA','#c8322b'],['FARMÁCIA','#1d6fa8'],['MERCADINHO','#1f8a4c'],['AÇOUGUE','#b5282a'],['LANCHONETE','#d9572b'],['MODA','#6a3fa0'],['ÓTICA','#12807c'],['MÓVEIS','#24344d']].forEach(([t,c],i)=>lay(W,(g,L)=>{base(g);win(g,L,30,18,56,50);win(g,L,160,18,56,50);g.fillStyle='#0003';g.fillRect(6,128,244,5);g.fillStyle=c;g.fillRect(6,88,244,40);g.fillStyle='#fff';g.font='900 32px "Saira Condensed",Impact,sans-serif';g.textAlign='center';g.fillText(t,128,119,226);i%2?roll(g,16,140,104,116,'#9aa0a6'):vit(g,L,16,140,104,116);i%3?vit(g,L,134,140,106,116):roll(g,134,140,106,116,'#b9b4a6')}));
  lay(W,g=>{for(let i=0;i<Z;i+=8){g.fillStyle=i%16?'#0000000c':'#00000018';g.fillRect(i,0,4,Z)}roll(g,70,110,116,146,'#8c939a');g.fillStyle='#46525a';for(let i=0;i<5;i++)g.fillRect(12+i*50,26,34,18)});
  lay(W,(g,L)=>{for(const y of[0,128]){win(g,L,18,y+34,54,50);win(g,L,184,y+34,54,50);win(g,L,98,y+26,60,74);g.fillStyle='#cfc8ba';g.fillRect(90,y+102,76,8);g.fillStyle='#0002';g.fillRect(0,y+120,Z,4)}});
  lay(W,(g,L)=>{g.fillStyle='#d9d6d0';g.fillRect(0,0,Z,150);g.fillStyle='#0000001a';for(let i=0;i<Z;i+=64)g.fillRect(i,0,2,150);g.fillRect(0,74,Z,2);g.fillStyle='#c33b32';g.fillRect(0,146,Z,12);g.fillStyle='#2f4b5a';g.fillRect(0,158,Z,98);g.fillStyle='#c9d2d6';for(let i=0;i<Z;i+=42)g.fillRect(i,158,4,98);for(let i=0;i<6;i++)L(i*42+6,164,34,90)});
  lay(W,(g,L)=>{base(g);win(g,L,20,70,90,70);win(g,L,146,70,90,70);g.fillStyle='#2d6ea3';g.fillRect(0,0,Z,18)});
  lay(W,(g,L)=>{base(g);win(g,L,96,84,56,54)});lay(W,base);
  lay('#b9603a',g=>{for(let y=0;y<Z;y+=16)for(let x=0;x<Z;x+=16){g.fillStyle=pick(['#c56d45','#a9532f','#b2592f','#cc7a50']);g.fillRect(x+1,y,13,14);g.fillStyle='#0003';g.fillRect(x,y+13,16,3)}});
  lay('#b4b8ba',g=>{for(let x=0;x<Z;x+=8){g.fillStyle='#0002';g.fillRect(x,0,3,Z)}grain(g,Z,Z,1600,.25,['#8b6a4c','#fff'])});
  lay('#a9a49a',g=>grain(g,Z,Z,9000,.4,['#7e7a72','#cfcabf','#5f5c56']));
  const t=new THREE.DataArrayTexture(D,Z,Z,N);t.format=THREE.RGBAFormat;t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
/* iA = posição e ângulo; iB = largura, altura, fundo e código (tipo + 8 × telhado + 32 × material + sorteio); iC = cor da parede */
const HOUSE=`attribute vec4 hv,iA,iB;attribute float iC;varying vec2 vHu;varying vec3 vHc;varying float vHy;flat varying vec3 vHk;
const float BAY[8]=float[8](8.,7.,8.,9.,12.,8.,16.,8.),FLO[8]=float[8](3.4,3.5,6.5,6.8,7.,6.,11.,4.),FRO[8]=float[8](0.,1.,2.,3.,11.,12.,13.,14.);vec3 hP,hN;
void casa(){float cd=floor(iB.w),sd=fract(iB.w),p=hv.w,w=iB.x,h=iB.y,d=iB.z,s=sin(iA.w),c=cos(iA.w);int ty=int(mod(cd,8.)+.5);float rs=mod(floor(cd/8.),4.),rt=floor(cd/32.),sh=0.;
 vec3 wc=vec3(floor(iC/65536.),floor(mod(iC,65536.)/256.),mod(iC,256.))/255.;wc*=wc;vHc=wc;float ly;
 if(p<3.5){hP=vec3(hv.x*w,hv.y*h,hv.z*d);bool fr=p<.5||ty==5,ps=p<.5||(p>1.5&&p<2.5);hN=p<.5?vec3(0.,0.,1.):p<1.5?vec3(1.,0.,0.):p<2.5?vec3(0.,0.,-1.):vec3(-1.,0.,0.);
  float t=p<.5?hv.x+.5:p<1.5?.5-hv.z:p<2.5?.5-hv.x:hv.z+.5;if(sd>.5&&ty!=3)t=1.-t;vHu=vec2(t*max(1.,floor((ps?w:d)/(fr?BAY[ty]:6.)+.35)),max(.012,(hP.y-1.2)/(fr?FLO[ty]:3.3)));ly=fr?FRO[ty]:(ty==4||ty==6?16.:15.);if(fr&&ty==3)sh=1.;vHy=hP.y-1.2;}
 else{bool sw=rs<1.5&&d>w*1.12;vec2 q=sw?vec2(d,w):vec2(w,d);float ov=rs>1.5?0.:.45,sl=rs>1.5?0.:rt>.5?.2:.36,ri=min(sl*q.y*.5,3.6);sl=ri/(q.y*.5);float ex=q.x*.5+ov,ez=q.y*.5+ov,y0=h-ov*sl-(rs>1.5?.28:0.),rx=rs>.5?ex:max(q.x-q.y,.8)*.5,tz=max(.01,ex-rx),g=hv.x;
  vHc=mix(vec3(.6,.58,.56),vec3(1.06,1.03,1.),fract(sd*7.3));ly=17.+rt;vHy=9.;
  if(p<5.5){float e=p<4.5?1.:-1.;hP=hv.y>.5?vec3(g*rx,h+ri,0.):vec3(g*ex,y0,e*ez);hN=normalize(vec3(0.,1.,e*sl));vHu=vec2(hP.x*e,hv.y*ez)/6.;if(rs>1.5&&hv.y>.5)hP.y=y0;}
  else if(p<7.5){if(rs>.5){float z=hv.z*q.y*.5;hP=hv.y>.5?vec3(g*q.x*.5,h+ri,0.):vec3(g*q.x*.5,h,z);hN=vec3(g,0.,0.);vHu=vec2(z,1.)/6.;ly=16.;vHc=wc;if(rs>1.5)hP.y=y0;}else{hP=hv.y>.5?vec3(g*rx,h+ri,0.):vec3(g*ex,y0,hv.z*ez);hN=normalize(vec3(g*(h+ri-y0)/tz,1.,0.));vHu=vec2(hP.z,hv.y*tz)/6.;}}
  else{hP=vec3(g*ex,y0,hv.z*ez);hN=vec3(0.,-1.,0.);vHu=hP.xz/6.;ly=16.;if(rs>1.5)hP=vec3(0.,y0,0.);}
  if(sw){hP=vec3(hP.z,hP.y,-hP.x);hN=vec3(hN.z,hN.y,-hN.x);}}
 vHk=vec3(ly,sd,sh);hP=vec3(hP.x*c+hP.z*s,hP.y,hP.z*c-hP.x*s)+iA.xyz;hN=vec3(hN.x*c+hN.z*s,hN.y,hN.z*c-hN.x*s);}
`;
function tfHouses(){const V=[],I=[],q=(...L)=>{const o=V.length/4;for(const v of L)V.push(...v);I.push(o,o+1,o+2);if(L.length>3)I.push(o,o+2,o+3)},h=.5;
  q([-h,0,h,0],[h,0,h,0],[h,1,h,0],[-h,1,h,0]);q([h,0,h,1],[h,0,-h,1],[h,1,-h,1],[h,1,h,1]);q([h,0,-h,2],[-h,0,-h,2],[-h,1,-h,2],[h,1,-h,2]);q([-h,0,-h,3],[-h,0,h,3],[-h,1,h,3],[-h,1,-h,3]);
  q([-1,0,1,4],[1,0,1,4],[1,1,0,4],[-1,1,0,4]);q([1,0,-1,5],[-1,0,-1,5],[-1,1,0,5],[1,1,0,5]);q([1,0,1,6],[1,0,-1,6],[1,1,0,6]);q([-1,0,-1,7],[-1,0,1,7],[-1,1,0,7]);q([-1,0,1,8],[-1,0,-1,8],[1,0,-1,8],[1,0,1,8]);
  const g=HK.g=new THREE.InstancedBufferGeometry(),b=HK.buf=new THREE.InstancedInterleavedBuffer(new Float32Array(HK.n*9),9);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(V.length/4*3),3));g.setAttribute('hv',new THREE.Float32BufferAttribute(V,4));g.setIndex(I);g.setAttribute('iA',new THREE.InterleavedBufferAttribute(b,4,0));g.setAttribute('iB',new THREE.InterleavedBufferAttribute(b,4,4));g.setAttribute('iC',new THREE.InterleavedBufferAttribute(b,1,8));g.instanceCount=0;
  const tx={value:tfFacades()},m=new THREE.MeshStandardMaterial({roughness:.92,emissive:'#ffffff',emissiveIntensity:0,envMapIntensity:1.1,shadowSide:THREE.DoubleSide}),vs=s=>s.vertexShader=HOUSE+s.vertexShader.replace('void main() {','void main() {\ncasa();').replace('#include <beginnormal_vertex>','vec3 objectNormal=hN;').replace('#include <begin_vertex>','vec3 transformed=hP;');NIGHT.push([m,1]);
  m.onBeforeCompile=s=>{s.uniforms.uHT=tx;vs(s);s.fragmentShader='uniform sampler2DArray uHT;varying vec2 vHu;varying vec3 vHc;varying float vHy;flat varying vec3 vHk;\n'+NOISE+s.fragmentShader.replace('#include <map_fragment>',`float hl=vHk.z>.5?3.+mod(floor(vHu.x)+floor(vHk.y*8.),8.):vHk.x;vec4 hT=texture(uHT,vec3(vHu,hl));float hw=vHk.x>16.5?0.:hT.a;diffuseColor.rgb*=hT.rgb*mix(vHc,vec3(1.),hw)*(.66+.34*smoothstep(-.1,1.5,vHy));`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.13,hw);').replace('#include <emissivemap_fragment>',`{vec2 c=floor(vHu*vec2(2.,vHk.x==12.?2.:1.))+vHk.y*vec2(97.,53.);float r=h21(c+hl);totalEmissiveRadiance*=hw*step(.5,r)*(r>.93?vec3(.62,.82,1.):vec3(1.,.72,.4)*(.55+r*.5))+vHk.z*step(.5,fract(vHu.y))*step(fract(vHu.y),.655)*hT.rgb*.45;}`)};m.customProgramCacheKey=()=>'casas';
  const dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});dm.onBeforeCompile=vs;dm.customProgramCacheKey=()=>'casas-sombra';
  const o=HK.m=new THREE.Mesh(g,m);o.customDepthMaterial=dm;o.frustumCulled=false;o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false;o.visible=false;o.userData.tf='casas';
  // só as casas de perto entram no mapa de sombra
  let n=0;o.onBeforeShadow=()=>{n=g.instanceCount;g.instanceCount=HK.near};o.onAfterShadow=()=>{g.instanceCount=n};scene.add(o)}
const WALL=['#f4efe4','#efe3c8','#f0c98c','#e9a66b','#cfe0d2','#a9cfd6','#e8b8a8','#d7d3c9','#f2dc8c','#b7c9e2','#dfa08f','#c9d99b','#ffffff','#c7b39a'].map(h=>parseInt(h.slice(1),16));
/* telhado de cada tipo: [chance acumulada, forma (0 quatro águas, 1 duas águas, 2 laje), material (0 telha, 1 zinco, 2 laje)] */
const ROOF=[[[.6,0,0],[.8,1,0],[.92,1,1],[1,2,2]],[[.5,2,2],[.8,0,0],[1,1,0]],[[.65,0,0],[1,2,2]],[[.75,2,2],[1,1,1]],[[1,1,1]],[[1,2,2]],[[1,2,2]],[[1,0,0]]];
/* guarda as casas em quadras de 64 m, na ordem em que vão para a placa de vídeo */
function tfPack(Hh){const N=HX.x.length,L=[];HK.top=new Float32Array(N);for(let i=0;i<N;i++){const t=HK.ty[i],y=samp(HS,HX.x[i],HX.z[i]);HK.top[i]=y+Hh[i];if(t===99)continue;L.push(i)}
  const bk=i=>clamp(Math.floor((HX.z[i]+TFH)/64),0,143)*144+clamp(Math.floor((HX.x[i]+TFH)/64),0,143);L.sort((a,b)=>bk(a)-bk(b));HK.n=L.length;const D=HK.data=new Float32Array(L.length*9);
  L.forEach((i,n)=>{const t=HK.ty[i],x=HX.x[i],z=HX.z[i],h=Hh[i]+1.2,w=HX.w[i],d=HX.d[i],y=HK.top[i]-h,sd=hash(i,11)*.998+.001,q=hash(i,13),R=ROOF[t].find(r=>q<=r[0])||ROOF[t][0],c=t===6?0xffffff:WALL[Math.floor(hash(i,3)*WALL.length)],v=.86+hash(i,5)*.14,k=(s)=>Math.round((c>>s&255)*v);
    // a cor já está em sRGB; o shader eleva ao quadrado
    D.set([x,y,z,Math.atan2(HX.s[i],HX.c[i]),w,h,d,t+8*R[1]+32*R[2]+sd,k(16)*65536+k(8)*256+k(0)],n*9);
    const b=bk(i),r=Math.hypot(w,d)/2+.5,B=HB[b]=HB[b]||{i:b,s:n,n:0,x0:1e9,x1:-1e9,z0:1e9,z1:-1e9,y0:1e9,y1:-1e9};B.n++;B.x0=Math.min(B.x0,x-r);B.x1=Math.max(B.x1,x+r);B.z0=Math.min(B.z0,z-r);B.z1=Math.max(B.z1,z+r);B.y0=Math.min(B.y0,y);B.y1=Math.max(B.y1,y+h+(R[1]<2?Math.min(3.6,Math.min(w,d)*(R[2]?.1:.18)):0))});
  for(const b of HB)if(b){b.x=(b.x0+b.x1)/2;b.z=(b.z0+b.z1)/2;b.y=(b.y0+b.y1)/2;b.r=Math.hypot(b.x1-b.x0,b.z1-b.z0,b.y1-b.y0)/2}tfHouses()}

/* ---------- Horizonte ---------- */
/* para cada direção em volta da câmera e cada distância HZR, a inclinação abaixo da qual tudo o que está mais longe fica escondido */
const HZN=1024,HZR=[28,55,100,180,320,520,800],HZK=HZR.length,hzT=new Float32Array(HZN*HZK).fill(-1e9),hzH=new Float32Array(HZN*HZK),hzX=new Float32Array(HZN+1),hzZ=new Float32Array(HZN+1),hzW=new Float32Array(260*HZK),hzE=new THREE.Vector3(1e9,0,0),hzC=new THREE.Vector3(1e9,0,0),hzD=new THREE.Vector3(),hzV=new THREE.Vector3(),hzL=new Float32Array(4),hzO=[];
for(let b=0;b<=HZN;b++){const t=4*b/HZN,q=Math.min(3,t|0),z=[t,2-t,2-t,t-4][q],x=[1-t,1-t,t-3,t-3][q],l=Math.hypot(x,z);hzX[b]=x/l;hzZ[b]=z/l}
/* "ângulo" sem seno nem arco: vai de 0 a 4 dando a volta */
const pang=(x,z)=>{const p=z/(Math.abs(x)+Math.abs(z)+1e-9);return x<0?2-p:z<0?4+p:p},pdif=(a,b)=>{const d=a-b;return d>2?d-4:d<=-2?d+4:d};
function hzTerr(e){const st=4,n=HZN/st;for(let r=0;r<n;r++){const dx=hzX[r*st],dz=hzZ[r*st];let m=-1e9,k=0;for(let s=14;k<HZK;s+=Math.max(8,s*.06)){while(k<HZK&&s>HZR[k])hzW[r*HZK+k++]=m;const v=(samp(T,e.x+dx*s,e.z+dz*s)-2.5-e.y)/s;if(v>m)m=v}}
  for(let r=0;r<n;r++){const a=r*HZK,b=(r+1)%n*HZK;for(let k=0;k<HZK;k++){const v=Math.min(hzW[a+k],hzW[b+k]);for(let i=0;i<st;i++)hzT[(r*st+i)*HZK+k]=v}}}
/* soma uma construção ao horizonte: só conta nas direções que ela cobre por inteiro */
function hzHouse(e,i){const X=HX.x[i]-e.x,Z=HX.z[i]-e.z,s=HX.s[i],c=HX.c[i],w=HX.w[i]/2,d=HX.d[i]/2,Y=HK.top[i]-.3-e.y,ex=-(X*c-Z*s),ez=-(X*s+Z*c);if(Math.abs(ex)<w+.4&&Math.abs(ez)<d+.4)return;const p0=pang(X,Z);let a=9,b=-9;for(let q=0;q<4;q++){const u=q&1?w:-w,v=q&2?d:-d,t=pdif(pang(X+u*c+v*s,Z-u*s+v*c),p0);if(t<a)a=t;if(t>b)b=t}
  const S=HZN/4,b0=Math.ceil((p0+a)*S),b1=Math.floor((p0+b)*S);if(b1<=b0)return;let ps=0,pf=0;for(let j=b0;j<=b1;j++){const k=j&HZN-1,x=hzX[k],z=hzZ[k],dx=x*c-z*s,dz=x*s+z*c,ix=1/(Math.abs(dx)<1e-6?1e-6:dx),iz=1/(Math.abs(dz)<1e-6?1e-6:dz),x0=(-w-ex)*ix,x1=(w-ex)*ix,z0=(-d-ez)*iz,z1=(d-ez)*iz,ti=Math.max(Math.min(x0,x1),Math.min(z0,z1)),to=Math.min(Math.max(x0,x1),Math.max(z0,z1)),sl=Y/Math.max(.5,Y>0?ti:to);
    if(j>b0){const v=Math.min(sl,ps),f=Math.max(to,pf),o=(j-1&HZN-1)*HZK;for(let q=0;q<HZK;q++)if(f<=HZR[q]){if(hzH[o+q]<v)hzH[o+q]=v;break}}ps=sl;pf=to}}
function hzBuild(out){const e=cam.position;if(hzE.distanceToSquared(e)>16){hzE.copy(e);hzTerr(e);hzC.x=1e9}cam.getWorldDirection(hzV);if(hzC.distanceToSquared(e)<.04&&hzD.dot(hzV)>.99998)return;hzC.copy(e);hzD.copy(hzV);
  // direções que aparecem na tela (o resto não importa)
  let lo=0,n=HZN;if(Math.abs(hzV.y)<.55){const f=pang(hzV.x,hzV.z),ty=Math.tan(cam.fov*Math.PI/360),tx=ty*cam.aspect;let a=0,b=0;for(let q=0;q<4;q++){hzV.set(q&1?tx:-tx,q&2?ty:-ty,-1).transformDirection(cam.matrixWorld);const t=pdif(pang(hzV.x,hzV.z),f);if(t<a)a=t;if(t>b)b=t}lo=Math.floor((f+a-.07)*HZN/4);n=Math.min(HZN,Math.ceil((b-a+.14)*HZN/4))}
  hzH.fill(1e9);for(let j=0;j<n;j++){const o=(lo+j&HZN-1)*HZK;for(let k=0;k<HZK;k++)hzH[o+k]=hzT[o+k]}
  const A=Math.floor((e.x+TFH)/32),B=Math.floor((e.z+TFH)/32);for(let i=A-6;i<=A+6;i++)for(let j=B-6;j<=B+6;j++){const L=HG.get(i*1000+j);if(L)for(const h of L){const r=(HX.w[h]+HX.d[h])/2;if(Math.abs(HX.x[h]-e.x)<180&&Math.abs(HX.z[h]-e.z)<180&&!out(HX.x[h],HK.top[h],HX.z[h],r))hzHouse(e,h)}}
  for(const h of BIGB)if(HK.ty[h]!==99&&Math.abs(HX.x[h]-e.x)<320&&Math.abs(HX.z[h]-e.z)<320)hzHouse(e,h);
  for(let j=0;j<n;j++){const o=(lo+j&HZN-1)*HZK;for(let k=1;k<HZK;k++)if(hzH[o+k]<hzH[o+k-1])hzH[o+k]=hzH[o+k-1]}}
/* a caixa b (x0,x1,z0,z1,y1) está inteira atrás do horizonte? */
function hzHid(b){const e=hzC,x0=b.x0-e.x,x1=b.x1-e.x,z0=b.z0-e.z,z1=b.z1-e.z,dn=Math.hypot(x0>0?x0:x1<0?x1:0,z0>0?z0:z1<0?z1:0);if(dn<HZR[0])return false;let k=HZK-1;while(HZR[k]>dn)k--;const Y=b.y1+.8-e.y,sl=Y/(Y>0?dn:Math.hypot(Math.max(-x0,x1),Math.max(-z0,z1)));
  const p0=pang((x0+x1)/2,(z0+z1)/2);let a=9,c=-9;for(let q=0;q<4;q++){const t=pdif(pang(q&1?x1:x0,q&2?z1:z0),p0);if(t<a)a=t;if(t>c)c=t}for(let j=Math.floor((p0+a)*HZN/4-.2),m=Math.floor((p0+c)*HZN/4+.2);j<=m;j++)if(hzH[(j&HZN-1)*HZK+k]<=sl)return false;return true}

/* ---------- O que desenhar neste quadro ---------- */
const tvN=[],tvF=[],FARO=[];
function tfVis(on,out,jump,N,q){const c=cam.position,W=HK.far[q],lod=on&&VIS.lod;let occ=0;tfGround(lod,jump,q);
  for(const t of RT){const d=Math.hypot(t.x-c.x,t.z-c.z)-t.r;t.m.visible=!on||d<fogFar;if(t.na)t.m.geometry.setDrawRange(0,lod&&d>[260,480,900][q]?t.na:t.n)}
  for(const o of FARO){const r=(o.r||fogFar)+o.e;o.m.layers.mask=!on||Math.abs(o.x-c.x)<r&&Math.abs(o.z-c.z)<r?1:0}
  // casas: as de perto do carro primeiro (elas fazem sombra), depois as que aparecem na tela
  tvN.length=tvF.length=0;let key=q+1,s=0;const i0=Math.max(0,Math.floor((c.x-W+TFH)/64)-1),i1=Math.min(143,Math.floor((c.x+W+TFH)/64)+1),j0=Math.max(0,Math.floor((c.z-W+TFH)/64)-1),j1=Math.min(143,Math.floor((c.z+W+TFH)/64)+1);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const b=HB[j*144+i];if(!b)continue;const dx=b.x-c.x,dz=b.z-c.z,w=W+b.r;if(dx*dx+dz*dz>w*w)continue;const px=b.x-P.x,pz=b.z-P.z,r=80+b.r;if(px*px+pz*pz<r*r){tvN.push(b);key=Math.imul(key^b.i,16777619)}else{if(on){if(out(b.x,b.y,b.z,b.r+2))continue;if(hzHid(b)){occ++;continue}}tvF.push(b);key=Math.imul(key^b.i+20736,16777619)}}
  if(key!==HK.key){HK.key=key;const D=HK.data,A=HK.buf.array;for(const L of[tvN,tvF]){for(const b of L){A.set(D.subarray(b.s*9,(b.s+b.n)*9),s*9);s+=b.n}if(L===tvN)HK.near=s}HK.g.instanceCount=s;HK.m.visible=s>0;const u=HK.buf;u.clearUpdateRanges();u.addUpdateRange(0,s*9);u.needsUpdate=true;VIS.st.casas=s}
  return occ}
