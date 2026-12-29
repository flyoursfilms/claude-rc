/* Rota Livre: o que desenhar a cada quadro.
   Frustum culling: árvores e postes são testados um a um contra as laterais da tela; o resto, o three.js testa por malha.
   Occlusion culling: morros (relevo) e prédios escondem o que está atrás deles.
   LOD: vegetação, relevo e carros têm versões mais simples para longe.
   Perto do jogador nada é cortado, porque objetos fora da tela ainda projetam sombra. */
const VIS={on:true,lod:true,n:0,st:{obj:0,occ:0,l0:0,l1:0,l2:0,carLow:0}},BLD=[];
const VSH=95,vF=new THREE.Frustum(),vM=new THREE.Matrix4(),vS=new THREE.Sphere(),vC=new THREE.Vector3(),vD=new THREE.Vector3(),vL=new THREE.Vector3(1e9,0,0),vLd=new THREE.Vector3();
let vCh=[],vPool={},vDirty=true,vSt=[],vTm=0,vNear=[],vNk='';

/* ---- geometrias simples da vegetação ---- */
function lowVeg(){
  const I=(r,x,y,z,c,sy=.85)=>[Ico(r,0),c,M4(x,y,z,0,0,0,1,sy,1)],T3=(a,b,h,c,n=4)=>[new THREE.CylinderGeometry(a,b,h,n,1,true),c,M4(0,h/2-.1,0)];
  const fr=(n,L,w,m)=>{const p=[];for(let i=0;i<n;i++){const a=i/n*TAU,c=Math.cos(a),s=Math.sin(a),P=(r,y,o)=>[1.3+c*r-s*o,9.3+y,s*r+c*o],A=P(0,0,0),B=P(L*.5,.5,w),C=P(L*.5,.5,-w),D=P(L*.86,-1.3,0);p.push(...A,...B,...C,...B,...D,...C)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));return[g,m]};
  const pt=(n)=>[new THREE.CylinderGeometry(.13,.2,9.4,n,1,true),'#84654a',M4(.55,4.6,0,0,0,-.12)];
  return{palm:[merge([pt(4),fr(9,4.1,.5,'#4c9638')]),merge([pt(3),fr(6,4.1,.75,'#4c9638')])],
    tree:[merge([T3(.2,.36,3.6,'#6b4a30'),I(2.35,0,5,0,'#3c7d33'),I(1.75,1.5,4.3,.5,'#4f933c'),I(1.65,-1.3,4.2,-.7,'#316c2d'),I(1.45,.3,6.5,.3,'#69a546')]),merge([T3(.22,.36,3.2,'#6b4a30',3),I(2.75,0,5,0,'#47883a',.98)])],
    ipe:[merge([T3(.16,.3,3.8,'#5c4636'),I(2.05,0,5,0,'#f2b90f'),I(1.55,1.4,4.6,.6,'#ffd033'),I(1.45,-1.2,4.5,-.5,'#e2a409')]),merge([T3(.18,.3,3.4,'#5c4636',3),I(2.4,0,4.9,0,'#f0bb18')])],
    cac:[merge([T3(.24,.28,4.4,'#4f7f45'),...[[1,1.9],[-1,2.5]].map(([s,h])=>[Box(.3,1.8,.3),'#5b8c4e',M4(s*.85,h+.7,0)])])],
    bush:[merge([I(.85,.15,.45,0,'#84963f')])],rock:[merge([I(1.7,0,.5,0,'#97674b'),I(1,1.5,.3,.6,'#ad7a59')])],
    lamp:[merge([[new THREE.CylinderGeometry(.08,.11,8,3,1,true),'#4b4f58',M4(0,4,0)],[Box(2.6,.12,.2),'#6a6d74',M4(1.2,7.85,0)]])]}}
function vegPools(cells,G,mat,vis){const low=lowVeg(),C={},D=new THREE.Object3D(),n={};
  for(const k in cells)for(const o of cells[k]){D.position.set(o.x,o.y,o.z);D.rotation.set(0,o.ry,0);D.scale.setScalar(o.s);D.updateMatrix();o.mx=new Float32Array(D.matrix.elements);o.l=2;o.R=(o.t==='bush'||o.t==='rock'?2.4:o.t==='lamp'?5:6.5)*o.s;o.H=o.y+(o.t==='palm'?11:o.t==='bush'||o.t==='rock'?2:8.5)*o.s;n[o.t]=(n[o.t]||0)+1;
    const q=Math.floor(o.x/64)+'|'+Math.floor(o.z/64);(C[q]=C[q]||[]).push(o)}
  vCh=Object.values(C).map(L=>{const c={L,x0:1e9,x1:-1e9,z0:1e9,z1:-1e9,y1:-99,y0:999,hid:false,far:0};for(const o of L){c.x0=Math.min(c.x0,o.x-o.R);c.x1=Math.max(c.x1,o.x+o.R);c.z0=Math.min(c.z0,o.z-o.R);c.z1=Math.max(c.z1,o.z+o.R);c.y1=Math.max(c.y1,o.H);c.y0=Math.min(c.y0,o.y);c.far=Math.max(c.far,vis[o.t])}c.x=(c.x0+c.x1)/2;c.z=(c.z0+c.z1)/2;c.y=(c.y0+c.y1)/2;c.r=Math.hypot(c.x1-c.x0,c.z1-c.z0,c.y1-c.y0)/2;return c});
  for(const t in n)vPool[t]=[G[t],...low[t]].map((g,i)=>{const m=new THREE.InstancedMesh(g,mat,n[t]);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.castShadow=i===0&&t!=='bush';m.receiveShadow=t!=='palm';m.count=0;scene.add(m);return m});
  vPool.vis=vis}

/* ---- oclusão ---- */
/* o segmento da câmera até (x,y,z) atravessa o prédio b? */
function segBox(e,x,y,z,b){let a=0,q=1;for(const[o,d,l,h]of[[e.x,x-e.x,b.x0+.3,b.x1-.3],[e.z,z-e.z,b.z0+.3,b.z1-.3],[e.y,y-e.y,-60,b.y1-.3]]){if(Math.abs(d)<1e-6){if(o<l||o>h)return false;continue}let t0=(l-o)/d,t1=(h-o)/d;if(t0>t1){const t=t0;t0=t1;t1=t}if(t0>a)a=t0;if(t1<q)q=t1;if(a>q)return false}return a<.995}
/* algum morro fica acima da linha de visão até o ponto? */
function hillHides(e,x,y,z){const dx=x-e.x,dz=z-e.z,D=Math.hypot(dx,dz),sl=(y-e.y)/D;for(let s=12;s<D-10;s+=Math.min(18,8+s*.02)){const h=e.y+sl*s;if(h>vTm)return false;if(samp(T,e.x+dx*s/D,e.z+dz*s/D)>h+2.5)return true}return false}
function hidden3(b){if(TF)return hzHid(b);const e=vC;if(e.x>b.x0-9&&e.x<b.x1+9&&e.z>b.z0-9&&e.z<b.z1+9)return false;
  for(const o of vNear){if(o===b)continue;if(segBox(e,b.x0,b.y1,b.z0,o)&&segBox(e,b.x1,b.y1,b.z0,o)&&segBox(e,b.x0,b.y1,b.z1,o)&&segBox(e,b.x1,b.y1,b.z1,o))return true}
  const nx=Math.max(1,Math.ceil((b.x1-b.x0)/20)),nz=Math.max(1,Math.ceil((b.z1-b.z0)/20));if(!hillHides(e,(b.x0+b.x1)/2,b.y1,(b.z0+b.z1)/2))return false;
  for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)if(!hillHides(e,mix(b.x0,b.x1,i/nx),b.y1,mix(b.z0,b.z1,j/nz)))return false;return true}

/* ---- malhas fixas: relevo, estradas, cidade ---- */
function visInit(){for(const h of T)if(h>vTm)vTm=h;vTm+=3;scene.updateMatrixWorld();for(const m of scene.children){if(!m.isMesh||m.isInstancedMesh||!m.receiveShadow||m.userData.tf||BALL.includes(m))continue;const g=m.geometry;g.computeBoundingBox();const B=g.boundingBox.clone().applyMatrix4(m.matrixWorld);if(B.max.x-B.min.x>900)continue;vSt.push({m,x0:B.min.x,x1:B.max.x,z0:B.min.z,z1:B.max.z,y1:B.max.y,x:(B.min.x+B.max.x)/2,z:(B.min.z+B.max.z)/2,y:(B.min.y+B.max.y)/2,r:B.getSize(new THREE.Vector3()).length()/2,road:!!m.userData.road,lod:g.userData.lod})}}

function visFrame(){if(G.mode==='garage')return;const c=cam.position,q=S.q,on=VIS.on,N=VIS.n++;cam.updateMatrixWorld();vF.setFromProjectionMatrix(vM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));cam.getWorldDirection(vD);
  const jump=c.distanceToSquared(vL)>900;vC.set(c.x,c.y+1.5,c.z);const nk=Math.round(c.x/12)+'|'+Math.round(c.z/12);if(nk!==vNk){vNk=nk;vNear=BLD.filter(b=>Math.hypot((b.x0+b.x1)/2-c.x,(b.z0+b.z1)/2-c.z)<260).sort((a,b)=>Math.hypot(a.x0-c.x,a.z0-c.z)-Math.hypot(b.x0-c.x,b.z0-c.z)).slice(0,26)}
  const A=vF.planes[0],B=vF.planes[1],out=(x,y,z,r)=>{const a=A.normal,b=B.normal;return a.x*x+a.y*y+a.z*z+A.constant<-r||b.x*x+b.y*y+b.z*z+B.constant<-r},dP=(x,z)=>Math.hypot(x-P.x,z-P.z);let occ=0;if(TF)hzBuild(out);
  // malhas fixas: a cada 4 quadros refaz as escondidas; as visíveis, a cada 12
  for(let i=0;i<vSt.length;i++){const o=vSt[i],d=Math.hypot(o.x-c.x,o.z-c.z);let v=o.m.visible;if(!on||dP(o.x,o.z)<130+o.r)v=true;else if(o.road&&d-o.r>fogFar)v=false;else if(jump||(v?(N+i)%12===0:(N+i)%4===0))v=out(o.x,o.y,o.z,o.r+4)||!hidden3(o);o.m.visible=v;if(!v)occ++;
    if(o.lod){const e=d-o.r,k=!on||!VIS.lod?0:e>[620,850,1500][q]?2:e>[260,380,800][q]?1:0;if(o.m.geometry.index!==o.lod[k])o.m.geometry.index=o.lod[k]}}
  // vegetação
  const kq=[.6,1,1.35][q]*1.1,maxD=900*kq;let ch=vDirty||jump||c.distanceToSquared(vL)>1||vD.dot(vLd)<.99985||VIS.q!==q||VIS.o!==on;
  for(let i=0;i<vCh.length;i++){const b=vCh[i],d=Math.hypot(b.x-c.x,b.z-c.z);let h=b.hid;if(!on||d>maxD+b.r||dP(b.x,b.z)<VSH+30+b.r||out(b.x,b.y,b.z,b.r+8))h=false;else if(jump||(h?(N+i)%4===0:(N+i)%12===0))h=hidden3(b);if(h!==b.hid){b.hid=h;ch=true}if(h)occ++}
  if(ch){vL.copy(c);vLd.copy(vD);vDirty=false;VIS.q=q;VIS.o=on;const K={},R0=VSH*[1,1.15,1.6][q],R1=[190,280,480][q],s=VIS.st;s.l0=s.l1=s.l2=0;for(const t in vPool)if(t!=='vis')K[t]=[0,0,0];
    for(const b of vCh){const d=Math.hypot(b.x-c.x,b.z-c.z);if(b.hid||d>Math.min(maxD,b.far*kq)+b.r)continue;const nr=dP(b.x,b.z)<VSH+b.r;if(on&&!nr&&out(b.x,b.y,b.z,b.r+8))continue;
      for(const o of b.L){if(o.dead)continue;const e=Math.hypot(o.x-c.x,o.z-c.z);if(e>vPool.vis[o.t]*kq)continue;const sh=dP(o.x,o.z)<VSH;if(on&&!sh&&out(o.x,o.y+4,o.z,o.R+2.5))continue;
        const p=vPool[o.t];let l=!on||!VIS.lod||sh?0:e<R0*(o.l===0?1.06:1)?0:e<R1*(o.l<=1?1.06:1)?1:2;o.l=l;if(l>=p.length)l=p.length-1;p[l].instanceMatrix.array.set(o.mx,K[o.t][l]++*16);s['l'+l]++}}
    for(const t in K)vPool[t].forEach((m,l)=>{const n=K[t][l],I=m.instanceMatrix;m.count=n;m.visible=n>0;if(n){if(I.clearUpdateRanges){I.clearUpdateRanges();I.addUpdateRange(0,n*16)}else{I.updateRange.offset=0;I.updateRange.count=n*16}I.needsUpdate=true}})}
  if(TF)occ+=tfVis(on,out,jump,N,q);
  // carros dos outros
  let low=0;const cars=G.race?G.race.riv:TR;for(let i=0;i<cars.length;i++){const o=cars[i];if(!o.on)continue;const d=Math.hypot(o.x-c.x,o.z-c.z),k=!on||!VIS.lod?0:d>150?2:d>(o.c.lv?40:46)?1:0;if(k)low++;o.c.lod(k);if(on&&d>70){if(jump||(N+i)%4===0)o.occ=hidden3({x0:o.x-2.7,x1:o.x+2.7,z0:o.z-2.7,z1:o.z+2.7,y1:o.y+1.9})}else o.occ=false;o.c.g.visible=!o.occ;if(o.occ)occ++}
  VIS.st.occ=occ;VIS.st.carLow=low}

/* ---- versão simples dos carros: junta vértices próximos e joga fora os triângulos que somem ---- */
const GLOW1={},WLOW={};
function cluster(g,s,cr){const n=g.index?g.toNonIndexed():g.clone(),p=n.attributes.position,M=new Map(),id=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=Math.round(x/s)+','+Math.round(y/s*1.3)+','+Math.round(z/s);let e=M.get(k);if(!e)M.set(k,e=[0,0,0,0]);e[0]+=x;e[1]+=y;e[2]+=z;e[3]++;id.push(e)}
  const keep=[];for(let i=0;i<p.count;i+=3)if(id[i]!==id[i+1]&&id[i]!==id[i+2]&&id[i+1]!==id[i+2])keep.push(i,i+1,i+2);const o=new THREE.BufferGeometry();for(const a in n.attributes){const A=n.attributes[a],w=A.itemSize,F=new Float32Array(keep.length*w);keep.forEach((i,j)=>{for(let k=0;k<w;k++)F[j*w+k]=a==='position'?id[i][k]/id[i][3]:A.array[i*w+k]});o.setAttribute(a,new THREE.BufferAttribute(F,w))}
  if(!o.attributes.position.count)return g;if(cr)return crease(o,42);o.computeVertexNormals();return o}
const carLow=(i,G)=>GLOW1[i]=GLOW1[i]||Object.fromEntries(['body','cab','glass','trim','rear','front'].map(k=>[k,cluster(G[k],k==='body'||k==='cab'||k==='glass'?.15:.11,k!=='trim')]));
const wheelLow=(wr,ww,rc)=>{const k=[wr,ww,rc].join();return WLOW[k]=WLOW[k]||merge([[new THREE.CylinderGeometry(wr,wr,ww,14).rotateZ(Math.PI/2),'#101013',M4()],[new THREE.CylinderGeometry(wr*.68,wr*.68,ww+.02,10).rotateZ(Math.PI/2),rc,M4()]])};
