/* Rota Livre: ilha, estradas, cidade, vegetação, céu e luz. Unidade = metro. Norte = -z. */
const clamp=(v,a,b)=>v<a?a:v>b?b:v, mix=(a,b,t)=>a+(b-a)*t, sst=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)}, mod=(a,n)=>((a%n)+n)%n, TAU=Math.PI*2;
let rs=12345;const rnd=()=>(rs=(rs*16807)%2147483647)/2147483647, pick=a=>a[Math.floor(rnd()*a.length)];
const hash=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)};
const fbm=(x,y,o=4)=>{let s=0,k=.5,n=0;for(let i=0;i<o;i++){s+=noise(x,y)*k;n+=k;k*=.5;x=x*2.03+17;y=y*2.03+9}return s/n};
const col=h=>new THREE.Color(h);

/* ---------- Relevo ---------- */
const SIZE=4096, NC=512, CELL=8, NV=NC+1, CITY={x:1230,z:0,h:260};
const coast=a=>1700+110*Math.sin(3*a+1)+70*Math.sin(5*a+.6)+30*Math.sin(9*a);
const inland=(x,z)=>coast(Math.atan2(z,x))-Math.hypot(x,z);
const FA=.36, FEST=(()=>{const r=coast(FA)-300;return{x:Math.cos(FA)*r,z:Math.sin(FA)*r}})();
function baseH(x,z){
  const d=inland(x,z);if(d<0)return Math.max(-16,d*.075);
  let h=Math.min(d,75)*.045+sst(75,520,d)*7+fbm(x/170,z/170,3)*5*sst(60,250,d);
  const mo=sst(-260,-800,z)*sst(220,620,d),m=fbm(x/430+3,z/430+8,4);
  h+=mo*(sst(.42,.56,m)*78+sst(.58,.68,m)*62+fbm(x/60,z/60,3)*9);
  h+=sst(-150,-700,x)*sst(200,600,d)*(1-mo)*fbm(x/300,z/300,3)*42;
  h+=sst(250,700,z)*sst(200,600,d)*fbm(x/210+5,z/210,4)*40;
  const c=1-sst(CITY.h+40,CITY.h+190,Math.max(Math.abs(x-CITY.x),Math.abs(z-CITY.z)));h=mix(h,7,c);
  return mix(h,6.5,1-sst(85,190,Math.hypot(x-FEST.x,z-FEST.z)))}
const T=new Float32Array(NV*NV), HS=new Float32Array(NV*NV), RD=new Float32Array(NV*NV).fill(99);
for(let j=0;j<NV;j++)for(let i=0;i<NV;i++)T[j*NV+i]=baseH(i*CELL-SIZE/2,j*CELL-SIZE/2);
HS.set(T);
{const tmp=new Float32Array(NV);const blur=(r,off,st)=>{let s=0;for(let i=-r;i<=r;i++)s+=HS[off+clamp(i,0,NC)*st];for(let i=0;i<NV;i++){tmp[i]=s/(2*r+1);s+=HS[off+Math.min(NC,i+r+1)*st]-HS[off+Math.max(0,i-r)*st]}for(let i=0;i<NV;i++)HS[off+i*st]=tmp[i]};
 for(const r of[7,8,8])for(let k=0;k<NV;k++){blur(r,k*NV,1);blur(r,k,NV)}for(let i=0;i<HS.length;i++)HS[i]=Math.max(2.8,HS[i])}
const samp=(A,x,z)=>{const u=clamp((x+SIZE/2)/CELL,0,NC-.001),v=clamp((z+SIZE/2)/CELL,0,NC-.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*NV+i;
  return a+b<1?A[k]+(A[k+1]-A[k])*a+(A[k+NV]-A[k])*b:A[k+NV+1]+(A[k+NV]-A[k+NV+1])*(1-a)+(A[k+1]-A[k+NV+1])*(1-b)};

/* ---------- Estradas ---------- */
const ROADS=[];
function addRoad(id,name,pts,o={}){
  let P;if(o.straight){P=[];for(let k=0;k<pts.length-1;k++){const[a,b]=pts[k],[c,d]=pts[k+1],n=Math.max(1,Math.round(Math.hypot(c-a,d-b)/6));for(let i=0;i<n;i++)P.push([mix(a,c,i/n),mix(b,d,i/n)])}if(!o.closed)P.push(pts.at(-1))}
  else{const cu=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],0,p[1])),!!o.closed,'centripetal'),n=Math.round(cu.getLength()/6);cu.arcLengthDivisions=n*2;P=cu.getSpacedPoints(n).map(p=>[p.x,p.z]);if(o.closed)P.pop()}
  const n=P.length,r={id,name,w:o.w||14,dirt:!!o.dirt,closed:!!o.closed,street:!!o.street,n,x:P.map(p=>p[0]),z:P.map(p=>p[1]),s:[0],tx:[],tz:[],k:[]};
  for(let i=1;i<=n;i++){if(i===n&&!r.closed)break;const j=i%n;r.s[i]=r.s[i-1]+Math.hypot(r.x[j]-r.x[i-1],r.z[j]-r.z[i-1])}
  r.len=r.s[r.s.length-1];const ix=i=>r.closed?mod(i,n):clamp(i,0,n-1);
  for(let i=0;i<n;i++){const a=ix(i-1),b=ix(i+1),dx=r.x[b]-r.x[a],dz=r.z[b]-r.z[a],l=Math.hypot(dx,dz);r.tx[i]=dx/l;r.tz[i]=dz/l}
  for(let i=0;i<n;i++){const a=ix(i-2),b=ix(i+2);r.k[i]=(r.tx[a]*r.tz[b]-r.tz[a]*r.tx[b])/24}
  ROADS.push(r);return r}
function at(r,s,o={}){s=r.closed?mod(s,r.len):clamp(s,0,r.len-.01);let i=Math.min(r.n-1,Math.floor(s/r.len*(r.s.length-1)));while(i>0&&r.s[i]>s)i--;while(i<r.s.length-2&&r.s[i+1]<=s)i++;
  const j=r.closed?(i+1)%r.n:Math.min(i+1,r.n-1),t=(s-r.s[i])/((r.s[i+1]??r.len)-r.s[i]||1);o.x=mix(r.x[i],r.x[j],t);o.z=mix(r.z[i],r.z[j],t);o.tx=mix(r.tx[i],r.tx[j],t);o.tz=mix(r.tz[i],r.tz[j],t);const l=Math.hypot(o.tx,o.tz)||1;o.tx/=l;o.tz/=l;o.k=r.k[i];o.i=i;return o}
{const q=[];for(let i=0;i<30;i++){const a=i/30*TAU,r=coast(a)-190-34*Math.sin(a*7+1)*(Math.abs(a-Math.PI)<2.5?1:0);q.push([Math.cos(a)*r,Math.sin(a)*r])}
 const ring=addRoad('orla','Rodovia da Orla',q,{closed:1,w:15});
 const rp=a=>{let b=0,m=9;ring.x.forEach((x,i)=>{const d=Math.abs(Math.atan2(Math.sin(Math.atan2(ring.z[i],x)-a),Math.cos(Math.atan2(ring.z[i],x)-a)));if(d<m){m=d;b=i}});return[ring.x[b],ring.z[b]]};
 const{x:X,z:Z,h}=CITY,c=[];for(const[a,b,s]of[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<=5;i++){const t=(s+i/5)*Math.PI/2;c.push([X+a*(h-28)+Math.cos(t)*28,Z+b*(h-28)+Math.sin(t)*28])}
 c.push(c[0]);addRoad('centro','Avenida do Centro',c,{closed:1,w:14,straight:1});
 addRoad('sertao','Reta do Sertão',[[X-h,0],[620,-14],[200,40],[-300,16],[-900,-10],rp(Math.PI)],{w:14});
 addRoad('serra','Estrada da Serra',[[X,-h],[1170,-460],[930,-660],[760,-940],[430,-800],[120,-1050],[-140,-880],[-380,-1120],[-640,-930],[-860,-1130],rp(-2.35)],{w:13});
 addRoad('mata','Caminho da Mata',[[X,h],[1050,500],[760,640],[480,540],[250,820],[-50,740],[-350,980],[-620,830],[-880,1000],rp(2.42)],{w:13});
 addRoad('meio','Estrada do Meio',[[120,-1050],[40,-700],[180,-420],[120,-180],[200,40],[90,320],[260,560],[250,820]],{w:12});
 addRoad('trilha','Trilha do Cacto',[[-480,-160],[-760,-430],[-1120,-400],[-1010,-150],[-1190,130],[-1080,400],[-760,330],[-680,110],[-430,180]],{closed:1,w:10,dirt:1});
 for(const o of[-130,0,130]){addRoad('rn'+o,'Rua',[[X+o,-h],[X+o,h]],{w:10,straight:1,street:1});addRoad('rl'+o,'Rua',[[X-h,o],[X+h,o]],{w:10,straight:1,street:1})}
 addRoad('acesso','Avenida do Mar',[[X+h,0],[X+h+70,0],rp(0)],{w:12});
 {const a=rp(FA);addRoad('festa','Entrada do Festival',[[FEST.x,FEST.z],[mix(FEST.x,a[0],.5),mix(FEST.z,a[1],.5)],a],{w:12})}}
const RID=Object.fromEntries(ROADS.map(r=>[r.id,r]));
/* índice espacial de trechos */
const RH=new Map(),HC=32,hk=(i,j)=>i*4096+j;
ROADS.forEach((r,ri)=>{const m=r.closed?r.n:r.n-1;for(let i=0;i<m;i++){const j=(i+1)%r.n,x0=Math.min(r.x[i],r.x[j])-20,x1=Math.max(r.x[i],r.x[j])+20,z0=Math.min(r.z[i],r.z[j])-20,z1=Math.max(r.z[i],r.z[j])+20;
  for(let a=Math.floor(x0/HC);a<=Math.floor(x1/HC);a++)for(let b=Math.floor(z0/HC);b<=Math.floor(z1/HC);b++){const k=hk(a+200,b+200);(RH.get(k)||RH.set(k,[]).get(k)).push(ri,i)}
  const u0=Math.max(0,Math.floor((x0-40+SIZE/2)/CELL)),u1=Math.min(NC,Math.ceil((x1+40+SIZE/2)/CELL)),v0=Math.max(0,Math.floor((z0-40+SIZE/2)/CELL)),v1=Math.min(NC,Math.ceil((z1+40+SIZE/2)/CELL));
  const ax=r.x[i],az=r.z[i],dx=r.x[j]-ax,dz=r.z[j]-az,l2=dx*dx+dz*dz||1;
  for(let v=v0;v<=v1;v++)for(let u=u0;u<=u1;u++){const px=u*CELL-SIZE/2,pz=v*CELL-SIZE/2,t=clamp(((px-ax)*dx+(pz-az)*dz)/l2,0,1),d=Math.hypot(px-ax-dx*t,pz-az-dz*t)-r.w/2,k=v*NV+u;if(d<RD[k])RD[k]=d}}});
for(let k=0;k<T.length;k++)if(RD[k]<60)T[k]=mix(HS[k]-.35,T[k],sst(11.5,52,RD[k]));
const NR={d:99,road:null};
function nearRoad(x,z,o=NR){o.d=99;o.road=null;const L=RH.get(hk(Math.floor(x/HC)+200,Math.floor(z/HC)+200));if(!L)return o;
  for(let q=0;q<L.length;q+=2){const r=ROADS[L[q]],i=L[q+1],j=(i+1)%r.n,ax=r.x[i],az=r.z[i],dx=r.x[j]-ax,dz=r.z[j]-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1),0,1),d=Math.hypot(x-ax-dx*t,z-az-dz*t)-r.w/2;
    if(d<o.d){o.d=d;o.road=r;o.s=r.s[i]+t*((r.s[i+1]??r.len)-r.s[i])}}return o}
const RAMPS=[];
function ground(x,z){let h=samp(T,x,z);if(samp(RD,x,z)<14){const n=nearRoad(x,z);if(n.d<3.2)h=mix(samp(HS,x,z)+.1,h,sst(.4,3.2,n.d))}
  for(const r of RAMPS){const dx=x-r.x,dz=z-r.z,l=dx*r.fx+dz*r.fz,w=dx*r.fz-dz*r.fx;if(l>-9&&l<9&&w>-5&&w<5)h=Math.max(h,r.y+(l+9)/18*r.h)}return h}

/* ---------- Texturas desenhadas ---------- */
function canvasTex(w,h,f,o={}){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(!o.data)t.colorSpace=THREE.SRGBColorSpace;if(o.rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=o.an||4;return t}
const grain=(g,w,h,n,a,cols)=>{for(let i=0;i<n;i++){g.fillStyle=pick(cols);g.globalAlpha=rnd()*a;const s=1+rnd()*2.5;g.fillRect(rnd()*w,rnd()*h,s,s)}g.globalAlpha=1};
const asphalt=(line)=>canvasTex(256,512,(g,w,h)=>{g.fillStyle='#55565c';g.fillRect(0,0,w,h);grain(g,w,h,9000,.35,['#2f3036','#7d7e86','#44454b']);
  g.globalAlpha=.16;g.fillStyle='#1c1c20';for(const x of[.2,.36,.64,.8])g.fillRect(w*x-9,0,18,h);g.globalAlpha=1;
  if(line){g.fillStyle='#e9e9e4';g.fillRect(9,0,5,h);g.fillRect(w-14,0,5,h);g.fillStyle='#f0b51e';if(line===2){g.fillRect(w/2-7,0,4,h);g.fillRect(w/2+3,0,4,h)}else g.fillRect(w/2-2,0,4,h*.5)}},{rep:1,an:8});
const TX={road:asphalt(2),street:asphalt(1),plain:asphalt(0),
  dirt:canvasTex(256,256,(g,w,h)=>{g.fillStyle='#b1713f';g.fillRect(0,0,w,h);grain(g,w,h,6000,.4,['#8c5228','#cf9160','#9c6032']);g.globalAlpha=.25;g.fillStyle='#7a4522';g.fillRect(w*.22,0,34,h);g.fillRect(w*.65,0,34,h);g.globalAlpha=1},{rep:1}),
  soil:canvasTex(256,256,(g,w,h)=>{g.fillStyle='#d6d6d6';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){g.globalAlpha=.1;g.fillStyle=pick(['#fff','#8a8a8a','#b0b0b0']);const x=rnd()*w,y=rnd()*h,r=6+rnd()*22;for(const a of[-w,0,w])for(const b of[-h,0,h]){g.beginPath();g.arc(x+a,y+b,r,0,7);g.fill()}}g.globalAlpha=1;grain(g,w,h,9000,.4,['#fff','#777','#a5a5a5'])},{rep:1})};
const waterN=(()=>{const n=128,d=new Uint8Array(n*n*4),W=[[1,2,.9],[3,-1,.7],[-2,4,.5],[5,3,.35],[-4,6,.3],[7,-5,.2]];for(let j=0;j<n;j++)for(let i=0;i<n;i++){let a=0,b=0;W.forEach(([p,q,k],m)=>{const c=Math.cos((p*i+q*j)/n*TAU+m*1.7)*k;a+=c*p*.13;b+=c*q*.13});const l=Math.hypot(a,b,1),k=(j*n+i)*4;d[k]=(a/l*.5+.5)*255;d[k+1]=(b/l*.5+.5)*255;d[k+2]=(1/l*.5+.5)*255;d[k+3]=255}
  const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.repeat.set(420,420);t.needsUpdate=true;return t})();

/* ---------- Geometria: junta peças com cor por vértice ---------- */
function merge(parts){let n=0;const L=parts.map(([g,c,m])=>{g=g.index?g.toNonIndexed():g.clone();if(m)g.applyMatrix4(m);n+=g.attributes.position.count;return[g,col(c)]});
  const p=new Float32Array(n*3),q=new Float32Array(n*3),k=new Float32Array(n*3);let o=0;for(const[g,c]of L){p.set(g.attributes.position.array,o*3);q.set(g.attributes.normal.array,o*3);for(let i=0;i<g.attributes.position.count;i++){k[(o+i)*3]=c.r;k[(o+i)*3+1]=c.g;k[(o+i)*3+2]=c.b}o+=g.attributes.position.count}
  const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(p,3));r.setAttribute('normal',new THREE.BufferAttribute(q,3));r.setAttribute('color',new THREE.BufferAttribute(k,3));return r}
const M4=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz));
const Box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),Cyl=(a,b,h,n=8)=>new THREE.CylinderGeometry(a,b,h,n),Ico=(r,d=1)=>new THREE.IcosahedronGeometry(r,d);

const scene=new THREE.Scene();scene.fog=new THREE.Fog('#cfe3ea',250,2100);
const SOL=[],SH=new Map(); // obstáculos: círculos e caixas
const addSol=o=>{const i=SOL.push(o)-1,x0=o.r?o.x-o.r:o.x0,x1=o.r?o.x+o.r:o.x1,z0=o.r?o.z-o.r:o.z0,z1=o.r?o.z+o.r:o.z1;for(let a=Math.floor((x0-3)/HC);a<=Math.floor((x1+3)/HC);a++)for(let b=Math.floor((z0-3)/HC);b<=Math.floor((z1+3)/HC);b++){const k=hk(a+200,b+200);(SH.get(k)||SH.set(k,[]).get(k)).push(i)}return o};
const solAt=(x,z)=>SH.get(hk(Math.floor(x/HC)+200,Math.floor(z/HC)+200));

const biome=(x,z)=>{const d=inland(x,z),n=fbm(x/120+40,z/120,2)*.35;return{d,sand:1-sst(48,95,d),dry:sst(-60,-520,x+n*600)*sst(-900,-450,z)*(1-sst(420,760,z)),rock:sst(-420,-820,z),wood:sst(300,620,z)}};
function buildTerrain(){
  const C={sand:col('#ecd6a0'),wet:col('#b99b69'),grass:col('#5f9a3c'),grass2:col('#83ac49'),dry:col('#c4793f'),dry2:col('#d39a5b'),rock:col('#a56a48'),rock2:col('#7d5140'),wood:col('#3f7d34'),park:col('#6fa548')},c=new THREE.Color(),K=32,mat=patch(new THREE.MeshStandardMaterial({vertexColors:true,map:TX.soil,normalMap:MAPS.soN,normalScale:new THREE.Vector2(.9,.9),roughnessMap:MAPS.soR,roughness:1}),'soil');
  const H=(i,j)=>T[clamp(j,0,NC)*NV+clamp(i,0,NC)];const idx=[];for(let j=0;j<K;j++)for(let i=0;i<K;i++){const a=j*(K+1)+i;idx.push(a,a+K+1,a+1,a+1,a+K+1,a+K+2)}
  // três detalhes do mesmo pedaço, com uma saia na borda que esconde a emenda entre eles
  const E=[...Array(K+1).keys()],edge=[E,E.map(i=>K*(K+1)+i),E.map(i=>i*(K+1)),E.map(i=>i*(K+1)+K)],S0=(K+1)**2,lodI=[1,2,4].map(st=>{const d=[];for(let j=0;j<K;j+=st)for(let i=0;i<K;i+=st){const a=j*(K+1)+i,b=a+st*(K+1);d.push(a,b,a+st,a+st,b,b+st)}edge.forEach((e,n)=>{for(let i=0;i<K;i+=st){const a=e[i],b=e[i+st],p=S0+n*(K+1)+i,r=p+st;d.push(a,p,b,b,p,r,a,b,p,b,r,p)}});return new THREE.BufferAttribute(new Uint16Array(d),1)});
  for(let cj=0;cj<NC/K;cj++)for(let ci=0;ci<NC/K;ci++){
    const n=S0+4*(K+1),p=new Float32Array(n*3),q=new Float32Array(n*3),k=new Float32Array(n*3),u=new Float32Array(n*2);let o=0,mx=-99,rd=99;
    for(let j=0;j<=K;j++)for(let i=0;i<=K;i++,o++){const a=ci*K+i,b=cj*K+j,x=a*CELL-SIZE/2,z=b*CELL-SIZE/2,h=H(a,b);mx=Math.max(mx,h);rd=Math.min(rd,samp(RD,x,z));
      let nx=H(a-1,b)-H(a+1,b),nz=H(a,b-1)-H(a,b+1),ny=CELL*2;const l=Math.hypot(nx,ny,nz);nx/=l;ny/=l;nz/=l;
      const B=biome(x,z),f=fbm(x/45,z/45,3);c.copy(C.grass).lerp(C.grass2,sst(.35,.65,f));c.lerp(C.wood,B.wood*.8);c.lerp(f>.5?C.dry2:C.dry,B.dry);
      c.lerp(f>.52?C.rock:C.rock2,Math.max(sst(.94,.84,ny),B.rock*sst(60,120,h)*.55));c.lerp(C.sand,B.sand);if(h<.5)c.lerp(C.wet,sst(.5,-.6,h));
      p[o*3]=x;p[o*3+1]=h;p[o*3+2]=z;q[o*3]=nx;q[o*3+1]=ny;q[o*3+2]=nz;k[o*3]=c.r;k[o*3+1]=c.g;k[o*3+2]=c.b;u[o*2]=x/14;u[o*2+1]=z/14}
    if(mx<-15.5)continue;edge.forEach((e,m)=>e.forEach((a,i)=>{const t=S0+m*(K+1)+i;for(const[A,w]of[[p,3],[q,3],[k,3],[u,2]])for(let c=0;c<w;c++)A[t*w+c]=A[a*w+c];p[t*3+1]-=9}));const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(q,3));g.setAttribute('color',new THREE.BufferAttribute(k,3));g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setIndex(lodI[0]);if(rd>20)g.userData.lod=lodI;
    const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m)}}
const seaMat=patch(new THREE.MeshStandardMaterial({color:'#0e6f86',roughness:.12,metalness:.35,normalMap:waterN,normalScale:new THREE.Vector2(.55,.55),transparent:true,opacity:.92}),'sea');
let seaM;
function buildSea(){const m=seaM=new THREE.Mesh(new THREE.PlaneGeometry(14000,14000),seaMat);m.rotation.x=-Math.PI/2;scene.add(m)}

const JUNC=[];
function buildRoads(){
  const mk=(t,r)=>patch(new THREE.MeshStandardMaterial({map:t,normalMap:t===TX.dirt?MAPS.diN:MAPS.asN,normalScale:new THREE.Vector2(.75,.75),roughnessMap:MAPS.asR,roughness:t===TX.dirt?1.15:1,polygonOffset:true,polygonOffsetFactor:-r,polygonOffsetUnits:-r*4}),t===TX.dirt?'soil':'road');
  const M={dirt:mk(TX.dirt,1),street:mk(TX.street,2),road:mk(TX.road,3),plain:mk(TX.plain,5)},walk=patch(new THREE.MeshStandardMaterial({color:'#b9b3a6',roughness:1}),'road');
  for(const r of ROADS){const lv=r.dirt?.05:r.street?.08:.11,mat=r.dirt?M.dirt:r.street?M.street:M.road,X=4,tot=r.closed?r.n:r.n-1;
    for(let a=0;a<tot;a+=60){const e=Math.min(tot,a+60),p=[],u=[],id=[];for(let i=a;i<=e;i++){const j=i%r.n,s=r.s[i]??r.len;for(let k=0;k<=X;k++){const o=(k/X-.5)*r.w,x=r.x[j]-r.tz[j]*o,z=r.z[j]+r.tx[j]*o;p.push(x,samp(HS,x,z)+lv,z);u.push(k/X,s/(r.dirt?12:16));if(i<e&&k<X){const q=(i-a)*(X+1)+k;id.push(q,q+1,q+X+1,q+1,q+X+2,q+X+1)}}}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(id);g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){id.reverse();g.setIndex(id);g.computeVertexNormals()}
      const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.userData.road=1;scene.add(m)}}
  // cruzamentos: um remendo de asfalto liso por cima das faixas
  const put=(x,z,w)=>{if(JUNC.some(j=>Math.hypot(j.x-x,j.z-z)<9))return;JUNC.push({x,z,w});const g=new THREE.CircleGeometry(w,20,0,TAU);g.rotateX(-Math.PI/2);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const a=p.getX(i)+x,b=p.getZ(i)+z;p.setXYZ(i,a,samp(HS,a,b)+.14,b);u.setXY(i,a/14,b/16)}g.computeVertexNormals();const m=new THREE.Mesh(g,M.plain);m.userData.road=1;m.receiveShadow=true;scene.add(m)};
  ROADS.forEach((r,a)=>{if(r.dirt)return;if(!r.closed)for(const i of[0,r.n-1])for(const q of ROADS)if(q!==r&&!q.dirt)for(let k=0;k<q.n;k++)if(Math.hypot(q.x[k]-r.x[i],q.z[k]-r.z[i])<5){put(r.x[i],r.z[i],Math.max(q.w,r.w)*.62);break}
    for(let b=a+1;b<ROADS.length;b++){const q=ROADS[b];if(q.dirt)continue;for(let i=0;i<r.n;i++)for(let k=0;k<q.n;k++)if(Math.abs(r.x[i]-q.x[k])<3.2&&Math.abs(r.z[i]-q.z[k])<3.2){put((r.x[i]+q.x[k])/2,(r.z[i]+q.z[k])/2,Math.max(q.w,r.w)*.62);k=q.n}}});
  // calçadas do centro
  for(let a=0;a<4;a++)for(let b=0;b<4;b++){const w=130-16,m=new THREE.Mesh(Box(w,.5,w),walk);m.position.set(CITY.x-195+a*130,7.02,CITY.z-195+b*130);m.receiveShadow=true;scene.add(m)}}

/* ---------- Cidade ---------- */
const NIGHT=[]; // materiais que acendem
const facade=(w,bg,fn)=>{const lit=[];const map=canvasTex(256,256,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);fn(g,(x,y,a,b)=>lit.push([x,y,a,b]))},{rep:1});
  const em=canvasTex(256,256,g=>{g.fillStyle='#000';g.fillRect(0,0,256,256);for(const[x,y,a,b]of lit)if(rnd()<.5){g.fillStyle=pick(['#ffcf7d','#ffe3ad','#ffba5c','#bfe0ff']);g.fillRect(x,y,a,b)}},{rep:1});
  const hc=cvs(256,256,g=>{g.fillStyle='#b4b4b4';g.fillRect(0,0,256,256);g.filter='blur(1px)';for(const[x,y,a,b]of lit){g.fillStyle='#fff';g.fillRect(x-4,y-4,a+8,b+8);g.fillStyle='#303030';g.fillRect(x,y,a,b)}}),rc=cvs(256,256,g=>{g.fillStyle='#d8d8d8';g.fillRect(0,0,256,256);for(const[x,y,a,b]of lit){g.fillStyle='#181818';g.fillRect(x,y,a,b)}});
  const m=new THREE.MeshStandardMaterial({map,normalMap:normalFrom(hc,2.2),roughnessMap:dataTex(rc),emissiveMap:em,emissive:'#ffffff',emissiveIntensity:0,roughness:1,envMapIntensity:1.2});NIGHT.push([m,1.1]);return{m,w,g:[]}};
function buildCity(){
  const tower=(bg,gl)=>facade(14,bg,(g,L)=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.fillStyle=gl;g.fillRect(x*64+8,y*64+14,48,36);g.fillStyle='#ffffff30';g.fillRect(x*64+8,y*64+14,20,36);g.fillStyle='#0003';g.fillRect(x*64,y*64+58,64,5);L(x*64+8,y*64+14,48,36)}});
  const glass=facade(14,'#2c5870',(g,L)=>{for(let y=0;y<8;y++)for(let x=0;x<6;x++){g.fillStyle=pick(['#3f7f9b','#356d88','#4c8fa9','#2e6079']);g.fillRect(x*42.6+1,y*32+1,40,29);L(x*42.6+1,y*32+1,40,29)}});
  const casa=(bg,dr)=>facade(9,bg,(g,L)=>{g.fillStyle='#fbf4e2';g.fillRect(0,0,256,12);g.fillRect(0,122,256,9);g.fillRect(0,0,10,256);g.fillRect(246,0,10,256);for(const x of[36,108,180]){g.fillStyle='#fbf4e2';g.beginPath();g.arc(x+20,46,28,Math.PI,0);g.fill();g.fillRect(x-8,46,56,60);g.fillStyle='#29475e';g.beginPath();g.arc(x+20,46,20,Math.PI,0);g.fill();g.fillRect(x,46,40,54);L(x,46,40,54);g.fillStyle='#2b2b30';for(let i=0;i<8;i++)g.fillRect(x-8+i*8,82,2,22);
    g.fillStyle='#fbf4e2';g.fillRect(x-8,154,56,102);g.fillStyle=dr;g.fillRect(x,162,40,94);g.fillStyle='#0004';g.fillRect(x+19,162,2,94)}});
  const TW=[tower('#e9e2d3','#4d7488'),tower('#d9a77c','#3f5f74'),tower('#c9d3d6','#3b6078'),glass],CS=[casa('#f2b134','#7a421c'),casa('#e5707c','#1d6fa8'),casa('#4fb0bd','#7a421c'),casa('#7fb765','#a5382c'),casa('#a884cc','#2c6b50')],roof=[],tile=[];
  const qk=(x,z)=>Math.floor((x-CITY.x+260)/130)+'|'+Math.floor((z-CITY.z+260)/130);
  const face=(F,x,z,w,d,h,y0,ry=0)=>{const g=Box(w,h,d),u=g.attributes.uv,p=g.attributes.normal;const fl=F.w===9?h/9:h/14;for(let i=0;i<u.count;i++){const s=Math.abs(p.getX(i))>.5?d:w;u.setXY(i,u.getX(i)*Math.max(1,Math.round(s/F.w)),u.getY(i)*(F.w===9?1:Math.max(1,Math.round(fl))))}g.applyMatrix4(M4(x,y0+h/2,z,0,ry));g.qk=qk(x,z);F.g.push(g);if(!ry)BLD.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,y1:y0+h});
    if(F.w===9)tile.push([(()=>{const r=Cyl(.72,.99,1.7,4);r.rotateY(Math.PI/4);r.scale(w*.74,1,d*.74);return r})(),'#b9532f',M4(x,y0+h+.8,z,0,ry)]);else{roof.push([Box(w+.8,1,d+.8),'#cfc7b8',M4(x,y0+h+.4,z)],[Box(w*.35,3,d*.35),'#a8a296',M4(x+w*.15,y0+h+2,z)])}};
  for(let a=0;a<4;a++)for(let b=0;b<4;b++){const cx=CITY.x-195+a*130,cz=CITY.z-195+b*130;if(a===1&&b===2)continue;const tall=(a===2||a===3)&&(b===0||b===1)||a===1&&b===1;
    if(tall)for(const i of[-1,1])for(const j of[-1,1]){const w=26+rnd()*12,d=26+rnd()*12,h=28+rnd()*62,x=cx+i*26,z=cz+j*26;face(pick(TW),x,z,w,d,h,7.2);addSol({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2})}
    else for(let s=0;s<4;s++)for(let k=0;k<4;k++){const t=-37+k*24.6,w=22,d=16,h=9+Math.floor(rnd()*2)*2,o=44,x=cx+(s<2?t:(s===2?o:-o)),z=cz+(s<2?(s?o:-o):t);if(s>1&&(k===0||k===3))continue;const W=s<2?w:d,D=s<2?d:w;face(pick(CS),x,z,W,D,h,7.2);addSol({x0:x-W/2,x1:x+W/2,z0:z-D/2,z1:z+D/2})}}
  // casas espalhadas pelas estradas
  for(const[id,a,b,st]of[['orla',300,1500,46],['mata',420,1050,58],['sertao',900,1250,52],['orla',5200,5700,55]]){const r=RID[id];for(let s=a;s<b;s+=st){const q=at(r,s),sd=rnd()<.5?1:-1,o=(r.w/2+15)*sd,x=q.x-q.tz*o,z=q.z+q.tx*o;if(samp(RD,x,z)<8||Math.hypot(x-FEST.x,z-FEST.z)<130)continue;face(pick(CS),x,z,11,10,8+rnd()*2,samp(T,x,z)-1.4,Math.atan2(q.tx,q.tz)+Math.PI/2);addSol({x,z,r:6.4})}}
  for(const F0 of[...TW,...CS])for(const k of new Set(F0.g.map(g=>g.qk))){const F={m:F0.m,g:F0.g.filter(g=>g.qk===k)};let n=0;F.g=F.g.map(g=>g.toNonIndexed());F.g.forEach(g=>n+=g.attributes.position.count);if(!n)continue;const o=new THREE.BufferGeometry();for(const[k,s]of[['position',3],['normal',3],['uv',2]]){const A=new Float32Array(n*s);let i=0;for(const g of F.g){A.set(g.attributes[k].array,i);i+=g.attributes[k].array.length}o.setAttribute(k,new THREE.BufferAttribute(A,s))}const m=new THREE.Mesh(o,F.m);m.castShadow=m.receiveShadow=true;scene.add(m)}
  const vc=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9}),mesh=g=>{const m=new THREE.Mesh(g,vc);m.castShadow=m.receiveShadow=true;scene.add(m);return m};{const Q={};for(const e of[...roof,...tile]){const k=qk(e[2].elements[12],e[2].elements[14]);(Q[k]=Q[k]||[]).push(e)}for(const k in Q)mesh(merge(Q[k]))}
  // praça com igreja
  {const x=CITY.x-65,z=CITY.z+65;mesh(merge([[Box(20,14,34),'#fbf3df',M4(x,14,z+8)],[Box(8,26,8),'#fbf3df',M4(x-9,20,z-10)],[Box(8,26,8),'#fbf3df',M4(x+9,20,z-10)],[Box(9,1,9),'#e0b64a',M4(x-9,33,z-10)],[Box(9,1,9),'#e0b64a',M4(x+9,33,z-10)],[Cyl(.1,5,6,8),'#3f7fae',M4(x-9,36.5,z-10)],[Cyl(.1,5,6,8),'#3f7fae',M4(x+9,36.5,z-10)],[Box(5,8,.6),'#6b3c1e',M4(x,11,z-9.2)],[Cyl(2.2,2.2,.6,20).rotateX(Math.PI/2),'#3f7fae',M4(x,18.5,z-9.2)],[Cyl(12,12,.4,28),'#d8cdb5',M4(x,7.4,z-32)],[Cyl(5,5.4,1.2,20),'#a9a08c',M4(x,8,z-32)],[Cyl(4.6,4.6,.2,20),'#48b4c4',M4(x,8.7,z-32)]]));addSol({x0:x-13,x1:x+13,z0:z-14,z1:z+25});addSol({x,z:z-32,r:5.4})}
  // farol na ponta e elevador panorâmico
  {const a=-.42,r=coast(a)-34,x=Math.cos(a)*r,z=Math.sin(a)*r,y=samp(T,x,z)-1,P=[[Cyl(9,11,4,16),'#e8dfc8',M4(x,y+1.6,z)]];for(let i=0;i<6;i++)P.push([Cyl(3.6-i*.28,3.88-i*.28,5,18),i%2?'#1d1f2b':'#f7f2e6',M4(x,y+6+i*5,z)]);P.push([Cyl(3.1,3.1,.6,18),'#1d1f2b',M4(x,y+33.8,z)],[Cyl(1.7,1.7,3,12),'#ffe9a8',M4(x,y+35.6,z)],[Cyl(.2,2.4,2,12),'#d9402e',M4(x,y+38,z)]);mesh(merge(P));addSol({x,z,r:10.5});LIGHTH.set(x,y+35.6,z)}
}
const LIGHTH=new THREE.Vector3();

/* ---------- Festival ---------- */
const BALL=[];
function buildFest(){const{x,z}=FEST,y=6.5,V=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,side:THREE.DoubleSide}),P=[],cs=['#ff3d6e','#ffc21a','#12b5b0','#ff7a2b','#6a4be0'];
  const add=g=>{const m=new THREE.Mesh(g,V);m.castShadow=m.receiveShadow=true;scene.add(m);return m};
  // palco
  const a=FA+Math.PI*.95,sx=x+Math.cos(a)*62,sz=z+Math.sin(a)*62,R=-a+Math.PI/2+Math.PI,S=M4(sx,y,sz,0,R),sp=(g,c,m)=>P.push([g,c,S.clone().multiply(m)]);
  sp(Box(40,2,16),'#26283a',M4(0,1,0));for(let i=0;i<7;i++)sp(new THREE.TorusGeometry(19-i*1.1,.55,6,28,Math.PI),cs[i%5],M4(0,1.6,-6+i*2));sp(Box(30,13,.6),'#15172a',M4(0,8,-7));for(const i of[-1,1])for(let k=0;k<4;k++)sp(Box(4,2.6,3),'#111219',M4(i*22,2+k*2.7,3));addSol({x:sx,z:sz,r:17});
  // arcos na entrada, tendas e bandeiras
  const q=RID.festa;for(let i=0;i<4;i++){const e=at(q,38+i*22),r=Math.atan2(e.tx,e.tz);P.push([new THREE.TorusGeometry(9.5,.6,6,26,Math.PI),cs[i],M4(e.x,y-.4,e.z,0,r)])}
  for(let i=0;i<16;i++){const t=i/16*TAU,r=76,px=x+Math.cos(t)*r,pz=z+Math.sin(t)*r;if(samp(RD,px,pz)<6||Math.hypot(px-sx,pz-sz)<30)continue;if(i%2){P.push([Cyl(.15,5.2,2.6,4),cs[i%5],M4(px,y+4.6,pz,0,t)],[Box(7,3.4,7),'#fff6e4',M4(px,y+1.6,pz,0,t+Math.PI/4)]);addSol({x:px,z:pz,r:4})}else{P.push([Cyl(.09,.12,11,5),'#e8e8ea',M4(px,y+5.5,pz)],[Box(.1,6,1.7),cs[(i/2)%5],M4(px,y+7.8,pz+.95)])}}
  add(merge(P));
  for(let i=0;i<9;i++){const g=[],c1=cs[i%5],c2=i%2?'#fff3d6':cs[(i+2)%5];for(let k=0;k<12;k++){const s=new THREE.SphereGeometry(9,3,14,k/12*TAU,TAU/12,0,Math.PI*.86);const p=s.attributes.position;for(let n=0;n<p.count;n++){const yy=p.getY(n);if(yy<0){const f=1-.38*(yy/9)**2;p.setX(n,p.getX(n)*f);p.setZ(n,p.getZ(n)*f);p.setY(n,yy*1.25)}}g.push([s,k%2?c1:c2])}g.push([Box(2.2,1.7,2.2),'#7a4a24',M4(0,-14,0)]);
    const m=new THREE.Mesh(merge(g),V);const t=i/9*TAU,r=150+i*85;m.position.set(x+Math.cos(t*2)*r*.8,60+i*13,z+Math.sin(t*2)*r);BALL.push(m);scene.add(m)}
  const tx=canvasTex(1024,192,(g,w,h)=>{g.fillStyle='#ff3d6e';g.fillRect(0,0,w,h);g.fillStyle='#ffc21a';g.fillRect(0,h-22,w,22);g.fillStyle='#fff';g.font='900 118px "Saira Condensed",Impact,sans-serif';g.textAlign='center';g.fillText('FESTIVAL ROTA LIVRE',w/2,122)}),e=at(q,q.len-26),bn=new THREE.Mesh(new THREE.PlaneGeometry(20,3.75),new THREE.MeshStandardMaterial({map:tx,emissiveMap:tx,emissive:'#fff',emissiveIntensity:.15}));NIGHT.push([bn.material,.8]);bn.position.set(e.x,y+9,e.z);bn.rotation.y=Math.atan2(e.tx,e.tz);scene.add(bn);{const b2=bn.clone();b2.rotation.y+=Math.PI;scene.add(b2)}add(merge([-10,10].map(o=>[Cyl(.4,.4,11,8),'#26283a',M4(e.x-e.tz*o,y+5,e.z+e.tx*o)])))}

/* ---------- Vegetação ---------- */
function vegGeo(){
  const leaf=(L,w)=>{const p=[],n=5;for(let i=0;i<n;i++){const f=k=>{const t=k/n;return[L*t*(1-.18*t),1.1*Math.sin(t*2.1)-2.5*t*t,w*Math.sin(Math.min(1,t*1.15+.12)*Math.PI)]},[x,y,a]=f(i),[X,Y,A]=f(i+1);for(const s of[1,-1])p.push(x,y,0,X,Y,0,x,y-a*.45,a*s,X,Y,0,X,Y-A*.45,A*s,x,y-a*.45,a*s)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();const q=g.attributes.normal;for(let i=0;i<q.count;i++)q.setXYZ(i,q.getX(i)*.3,.9,q.getZ(i)*.3);return g};
  const lump=(r,s)=>{const g=Ico(r,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=.82+hash(Math.round(p.getX(i)*9)+s*31,Math.round(p.getY(i)*9)*7+Math.round(p.getZ(i)*9))*.36;p.setXYZ(i,p.getX(i)*k,p.getY(i)*k*.85,p.getZ(i)*k)}g.computeVertexNormals();return g};
  const palm=[];for(let i=0;i<5;i++)palm.push([Cyl(.17-.012*i,.2-.012*i,1.9,6),i%2?'#8d6b48':'#7d5c3b',M4(.07*i*i,.9+i*1.8,0,0,0,-.06*i)]);for(let i=0;i<11;i++)palm.push([leaf(3.7+i%3*.4,.55),i%3?'#3f8f3a':'#69a83e',M4(1.3,9.3,0,0,i/11*TAU,i%2?.12:-.16)]);palm.push([Ico(.3,0),'#6c8a2c',M4(1.5,8.9,.2)],[Ico(.3,0),'#7c9a35',M4(1.1,8.85,-.2)]);
  const tree=[[Cyl(.2,.36,3.6,6),'#6b4a30',M4(0,1.7,0)],[lump(2.3,1),'#3c7d33',M4(0,5,0)],[lump(1.7,2),'#4f933c',M4(1.5,4.3,.5)],[lump(1.6,3),'#316c2d',M4(-1.3,4.2,-.7)],[lump(1.4,4),'#69a546',M4(.3,6.5,.3)]];
  const ipe=[[Cyl(.16,.3,3.8,6),'#5c4636',M4(0,1.8,0)],[lump(2,5),'#f2b90f',M4(0,5,0)],[lump(1.5,6),'#ffd033',M4(1.4,4.6,.6)],[lump(1.4,7),'#e2a409',M4(-1.2,4.5,-.5)]];
  const cac=[[Cyl(.24,.28,4.4,7),'#4f7f45',M4(0,2.2,0)]];for(const[s,h,z]of[[1,1.9,0],[-1,2.5,.1],[1,3,-.7]])cac.push([Cyl(.17,.17,.9,6),'#47763f',M4(s*.5,h,z*.6,0,z,Math.PI/2)],[Cyl(.16,.18,1.7,6),'#5b8c4e',M4(s*.92,h+.8,z)]);
  const bush=[[lump(.8,8),'#7d8f3f',M4(0,.45,0)],[lump(.6,9),'#8fa048',M4(.7,.35,.2)]],rock=[[lump(1.6,10),'#97674b',M4(0,.5,0)],[lump(1,11),'#ad7a59',M4(1.5,.3,.6)]];
  const lamp=[[Cyl(.07,.11,8,6),'#4b4f58',M4(0,4,0)],[Box(2.3,.1,.12),'#4b4f58',M4(1.1,7.9,0)],[Box(.8,.14,.3),'#fff0c4',M4(2,7.8,0)]];
  return{palm:merge(palm),tree:merge(tree),ipe:merge(ipe),cac:merge(cac),bush:merge(bush),rock:merge(rock),lamp:merge(lamp)}}
const VC=8,VS=SIZE/VC;
function buildVeg(){
  const G=vegGeo(),cells={},vis={palm:900,tree:900,ipe:900,cac:650,bush:260,rock:700,lamp:600},mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,side:THREE.DoubleSide});
  const put=(t,x,z,s,ry,y=samp(T,x,z)-.1)=>{const k=t+'|'+Math.floor((x+SIZE/2)/VS)+'|'+Math.floor((z+SIZE/2)/VS);const o={t,x,z,s,ry,y,k};(cells[k]=cells[k]||[]).push(o);return o};
  const free=(x,z,m)=>samp(RD,x,z)>m&&samp(T,x,z)>1.4&&Math.max(Math.abs(x-CITY.x),Math.abs(z-CITY.z))>CITY.h+14&&Math.hypot(x-FEST.x,z-FEST.z)>96&&!RAMPS.some(r=>{const dx=x-r.x,dz=z-r.z,l=dx*r.fx+dz*r.fz,w=dx*r.fz-dz*r.fx;return l>-90&&l<130&&Math.abs(w)<12})&&!(solAt(x,z)||[]).some(i=>SOL[i].r>3&&Math.hypot(SOL[i].x-x,SOL[i].z-z)<SOL[i].r+4);
  for(let i=0;i<15000;i++){const x=(rnd()-.5)*3800,z=(rnd()-.5)*3800;if(!free(x,z,4))continue;const B=biome(x,z),slope=Math.abs(samp(T,x+4,z)-samp(T,x-4,z))+Math.abs(samp(T,x,z+4)-samp(T,x,z-4)),q=rnd(),cl=fbm(x/90+7,z/90,2);let t;
    if(B.d<150){if(q<.42)t='palm'}else if(slope>6)t=q<.4?'rock':null;else if(B.dry>.5)t=q<.3?'cac':q<.62?'bush':q<.7?'rock':null;else if(B.wood>.5)t=cl>.42?(q<.93?'tree':'ipe'):q<.3?'bush':null;else if(B.rock>.5)t=cl>.5&&q<.6?'tree':q<.4?'bush':q<.55?'rock':q<.6?'ipe':null;else t=cl>.52&&q<.5?'tree':q<.12?'ipe':q<.34?'bush':q<.4?'palm':null;
    if(!t)continue;const s=(t==='tree'?1:.8)+rnd()*.55,o=put(t,x,z,s,rnd()*TAU);if(t==='bush'||t==='cac')addSol({x,z,r:.6*s,soft:1,o});else addSol({x,z,r:(t==='rock'?1.5:.45)*s,o:t==='rock'?null:o})}
  // fileira de coqueiros na orla e postes
  const r=RID.orla;for(let s=0;s<r.len;s+=26){const q=at(r,s);for(const sd of[-1,1]){const o=sd*(r.w/2+6+rnd()*3),x=q.x-q.tz*o,z=q.z+q.tx*o;if(rnd()<.7&&free(x,z,3.5)){const v=put('palm',x,z,.9+rnd()*.4,rnd()*TAU);addSol({x,z,r:.4,o:v})}}}
  const lamp=(R,st,a=0,b=R.len)=>{for(let s=a+st/2;s<b;s+=st){const q=at(R,s),sd=Math.round(s/st)%2?1:-1,o=sd*(R.w/2+1.6),x=q.x-q.tz*o,z=q.z+q.tx*o;if(samp(RD,x,z)<-1.5||nearRoad(x,z).d<1)continue;const y=samp(HS,x,z)-.2,ry=Math.atan2(q.tx,q.tz)+(sd>0?0:Math.PI);LAMPS.push([x+Math.cos(ry)*2,z-Math.sin(ry)*2]);addSol({x,z,r:.3,soft:2,o:put('lamp',x,z,1,ry,y)})}};
  lamp(RID.centro,42);ROADS.filter(q=>q.street).forEach(q=>lamp(q,44));lamp(RID.orla,62,0,2300);lamp(RID.orla,62,RID.orla.len-1500);lamp(RID.acesso,40);
  vegPools(cells,G,mat,vis);const D=new THREE.Object3D();
  // luz dos postes no chão
  const gt=canvasTex(64,64,g=>{const q=g.createRadialGradient(32,32,1,32,32,32);q.addColorStop(0,'#ffd591');q.addColorStop(.5,'#ffb95555');q.addColorStop(1,'#ffb95500');g.fillStyle=q;g.fillRect(0,0,64,64)}),gm=new THREE.MeshBasicMaterial({map:gt,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,opacity:0,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-40}),gi=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),gm,LAMPS.length*2);
  LAMPS.forEach(([x,z],i)=>{D.rotation.set(0,0,0);D.position.set(x,samp(HS,x,z)+.3,z);D.scale.set(27,1,27);D.updateMatrix();gi.setMatrixAt(i*2,D.matrix);D.position.y=samp(HS,x,z)+7.45;D.scale.set(4,1,4);D.updateMatrix();gi.setMatrixAt(i*2+1,D.matrix)});gi.frustumCulled=false;scene.add(gi);GLOW=gm;
}
const LAMPS=[];let GLOW;
const hideInst=o=>{if(o){o.dead=1;vDirty=true}};
/* capim que acompanha o carro */
let grass,GN=60,GS=2.1,gKey='';
function buildGrass(){const p=[],c=[];for(let k=0;k<7;k++){const a=k*2.4,r=.35*(k%3)/2,x=Math.cos(a)*r,z=Math.sin(a)*r,h=.38+.2*(k%2),w=.045,b=Math.cos(a)*.16,d=Math.sin(a)*.16;p.push(x-w,0,z,x+w,0,z,x+b,h,z+d);c.push(.8,.8,.8,.8,.8,.8,1.6,1.6,1.4)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));
  grass=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:1}),GN*GN);grass.frustumCulled=false;grass.receiveShadow=true;grass.setColorAt(0,col('#fff'));scene.add(grass)}
const gO=new THREE.Object3D(),gC=new THREE.Color(),gA=col('#6fa53f'),gB=col('#c9a050'),gW=col('#4b8a37');
function moveGrass(x,z){const ci=Math.round(x/GS),cj=Math.round(z/GS),k=ci+'|'+cj;if(k===gKey||!grass.visible)return;gKey=k;let n=0;for(let a=-GN/2;a<GN/2;a++)for(let b=-GN/2;b<GN/2;b++){const i=ci+a,j=cj+b,h=hash(i,j),px=(i+h*.9)*GS,pz=(j+hash(j,i+99)*.9)*GS;if(samp(RD,px,pz)<1.2)continue;const y=samp(T,px,pz);if(y<2.6||h<.12||Math.max(Math.abs(px-CITY.x),Math.abs(pz-CITY.z))<CITY.h+4)continue;const B=biome(px,pz);if(B.sand>.4)continue;const e=1-sst(GN*GS*.36,GN*GS*.5,Math.hypot(px-x,pz-z));if(e<=0)continue;gO.position.set(px,y-.03,pz);gO.rotation.y=h*40;gO.scale.setScalar((.7+h*.9)*e);gO.updateMatrix();grass.setMatrixAt(n,gO.matrix);grass.setColorAt(n,gC.copy(gA).lerp(gW,B.wood).lerp(gB,B.dry));n++}
  grass.count=n;grass.instanceMatrix.needsUpdate=true;grass.instanceColor.needsUpdate=true}

/* ---------- Céu, sol e noite ---------- */
const SKY={top:{value:col('#2a7fd0')},hor:{value:col('#cfe6ee')},sun:{value:new THREE.Vector3(0,1,0)},sc:{value:col('#fff')},nt:{value:0},tm:{value:0},cl:{value:0}};
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:SKY,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
fragmentShader:`varying vec3 d;uniform vec3 top,hor,sun,sc;uniform float nt,tm,cl;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.1+3.7;a*=.5;}return s;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,1.-pow(1.-y,3.2));float s=max(dot(v,sun),0.);
float ray=.75*(1.+pow(dot(v,sun),2.));c*=mix(1.,ray*.5+.55,.5);float g2=.76,mie=(1.-g2*g2)/pow(1.+g2*g2-2.*g2*dot(v,sun),1.5);c+=sc*(1.-.9*cl)*(pow(s,1400.)*46.+mie*.045+pow(s,7.)*.16*(1.-y));
vec2 q=v.xz/(v.y+.16)*1.3+tm*.006;float f=fb(q),g=fb(q+sun.xz*.12);float k=smoothstep(.54-.42*cl,.8-.3*cl,f)*smoothstep(.03-.03*cl,.24-.1*cl,v.y);vec3 cc=mix(hor*1.02+sc*.12,mix(hor,top,.45)*.72,clamp((g-.45)*2.2,0.,1.));cc+=sc*pow(s,8.)*.35;c=mix(c,cc,k*.88);
if(nt>.01){vec3 m=normalize(vec3(-sun.x,-sun.y,-sun.z));float o=dot(v,m);c+=vec3(.9,.93,1.)*smoothstep(.9992,.9995,o)*nt+vec3(.2,.25,.4)*pow(max(o,0.),200.)*nt;vec2 w=vec2(atan(v.z,v.x)*90.,v.y*130.);float st=h(floor(w));c+=vec3(step(.9965,st))*smoothstep(.5,.0,length(fract(w)-.5))*nt*(1.-k)*y*2.2;}
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(10,32,20),skyMat);sky.frustumCulled=false;sky.renderOrder=-1;scene.add(sky);
const sunL=new THREE.DirectionalLight('#fff',3),hemi=new THREE.HemisphereLight('#bcd9ff','#8a7a55',1);sunL.castShadow=true;scene.add(sunL,sunL.target,hemi);
{const s=sunL.shadow;s.mapSize.set(2048,2048);Object.assign(s.camera,{left:-75,right:75,top:75,bottom:-75,near:10,far:420});s.bias=-.0005;s.normalBias=.05;s.radius=1}
/* altura do sol: noite, crepúsculo, hora dourada, dia */
const DAY=[[-.25,'#08112f','#22305f','#a9c0ff',1.15,'#5a70b8',1.15],[-.06,'#1c2456','#c4587a','#ff8a5a',.6,'#7c6ca8',.95],[.05,'#3a5a9c','#ffa268','#ff9a4a',2.1,'#b79ab0',.75],[.22,'#2f7cc4','#f3d2a4','#ffcf8f',3.2,'#b8cbe0',.95],[.55,'#1f74cf','#c3e2ef','#fff2dc',3.7,'#c0dcff',1.15],[1,'#1a6bca','#bfe1f2','#fffaf0',3.9,'#c6e0ff',1.2]].map(a=>[a[0],col(a[1]),col(a[2]),col(a[3]),a[4],col(a[5]),a[6]]);
let nightK=0,envE=9,rain=0,envR=0,pmrem,envRT;const sunV=new THREE.Vector3();
function setTime(t,rend){ // t em horas
  const a=(t-6)/24*TAU,e=Math.sin(a)*.94;sunV.set(Math.cos(a)*.9,e,.42).normalize();let i=0;while(i<DAY.length-2&&e>DAY[i+1][0])i++;const A=DAY[i],B=DAY[i+1],k=clamp((e-A[0])/(B[0]-A[0]),0,1);
  SKY.top.value.copy(A[1]).lerp(B[1],k);SKY.hor.value.copy(A[2]).lerp(B[2],k);SKY.sun.value.copy(sunV);nightK=1-sst(-.1,.07,e);SKY.sc.value.copy(A[3]).lerp(B[3],k).multiplyScalar(1-nightK);SKY.nt.value=1-sst(-.2,.0,e);
  if(rain>0){const g=new THREE.Color().setRGB(.34,.38,.43).multiplyScalar(mix(1,.13,nightK));SKY.top.value.lerp(g,rain*.8);SKY.hor.value.lerp(g.multiplyScalar(1.35),rain*.8);SKY.sc.value.multiplyScalar(1-.85*rain)}SKY.cl.value=rain;scene.fog.color.copy(SKY.hor.value);sunL.color.copy(A[3]).lerp(B[3],k);sunL.intensity=mix(A[4],B[4],k)*(1-.72*rain);hemi.color.copy(A[5]).lerp(B[5],k);hemi.intensity=mix(A[6],B[6],k);
  sunL.dir=e>-.05?sunV:sunV.clone().negate();if(sunL.dir.y<.12)sunL.dir=sunL.dir.clone().setY(.12).normalize();
  for(const[m,v]of NIGHT)m.emissiveIntensity=nightK*v;if(GLOW)GLOW.opacity=nightK;
  if(rend&&(Math.abs(e-envE)>.05||Math.abs(rain-envR)>.2)){envE=e;envR=rain;pmrem=pmrem||new THREE.PMREMGenerator(rend);const s=new THREE.Scene(),m=new THREE.Mesh(sky.geometry,skyMat),g=new THREE.Mesh(new THREE.CircleGeometry(9,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:SKY.hor.value.clone().multiplyScalar(.28)}));g.position.y=-.6;s.add(m,g);const o=pmrem.fromScene(s,0,.1,50);scene.environment=o.texture;envRT?.dispose();envRT=o;g.geometry.dispose();g.material.dispose()}}
