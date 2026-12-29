/* Rota Livre: motor gráfico. Carrega antes de mundo.js: sombras suaves, ruído em GLSL, mapas de normais e rugosidade,
   reflexo planar, chuva e a cadeia de pós-processamento (oclusão, luz volumétrica, dispersão, brilho, desfoque, cor). */
const NOISE=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm3(vec2 p){return vn(p)*.55+vn(p*2.07+7.)*.3+vn(p*4.3+3.)*.15;}
`;
/* ---------- Sombra suave: procura o que bloqueia a luz e abre a penumbra com a distância ---------- */
{const C=THREE.ShaderChunk,s=C.shadowmap_pars_fragment,a=s.indexOf('float getShadow('),b=s.indexOf('vec2 cubeToUV');
 C.shadowmap_pars_fragment=s.slice(0,a)+`
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec2 vog(int i,float n,float r){float a=float(i)*2.39996+r*6.2832;return sqrt((float(i)+.5)/n)*vec2(cos(a),sin(a));}
float getShadow(sampler2D shadowMap,vec2 shadowMapSize,float shadowBias,float shadowRadius,vec4 shadowCoord){
 shadowCoord.xyz/=shadowCoord.w;shadowCoord.z+=shadowBias;vec2 q=shadowCoord.xy;
 if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||shadowCoord.z>1.)return 1.;
 float r=ign(gl_FragCoord.xy),z=shadowCoord.z,bl=0.,n=0.;
 for(int i=0;i<12;i++){float d=unpackRGBAToDepth(texture2D(shadowMap,q+vog(i,12.,r)*(i<7?.0016:.005)));if(d<z){bl+=d;n+=1.;}}
 if(n<.5)return 1.;
 float pen=clamp((z-bl/n)*410.*.00042*shadowRadius,.00045,.0075),s=0.;
 for(int i=0;i<16;i++)s+=step(z,unpackRGBAToDepth(texture2D(shadowMap,q+vog(i,16.,r)*pen)));
 s/=16.;vec2 e=smoothstep(vec2(0.),vec2(.06),q)*smoothstep(vec2(0.),vec2(.06),1.-q);return mix(1.,s,e.x*e.y);}
#endif
`+(b>0?`#if NUM_POINT_LIGHT_SHADOWS > 0
`+s.slice(b).replace(/#endif\s*$/,'')+'\n#endif\n':'');
 // confere o balanço de #if/#endif para nunca quebrar o jogo se a biblioteca mudar
 const t=C.shadowmap_pars_fragment,o=(t.match(/#if/g)||[]).length,c=(t.match(/#endif/g)||[]).length;if(o!==c){let k=t;if(o>c)k+='\n#endif'.repeat(o-c);else C.shadowmap_pars_fragment=s;if(o>c)C.shadowmap_pars_fragment=k}}

/* ---------- Mapas gerados: relevo -> normais; e rugosidade ---------- */
function normalFrom(cv,k=2){const w=cv.width,h=cv.height,s=cv.getContext('2d').getImageData(0,0,w,h).data,d=new Uint8Array(w*h*4),H=(x,y)=>s[(((y+h)%h)*w+(x+w)%w)*4]/255;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=(H(x-1,y)-H(x+1,y))*k,b=(H(x,y+1)-H(x,y-1))*k,l=Math.hypot(a,b,1),i=(y*w+x)*4;d[i]=(a/l*.5+.5)*255;d[i+1]=(b/l*.5+.5)*255;d[i+2]=(1/l*.5+.5)*255;d[i+3]=255}
  const t=new THREE.DataTexture(d,w,h);t.flipY=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
const cvs=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d',{willReadFrequently:true}),w,h);return c};
const dataTex=c=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
/* ruído de valor que emenda nas bordas */
const tileNoise=(n,cells,oct=3)=>{const R=[];let sd=cells*97+n;const rr=()=>(sd=(sd*16807)%2147483647)/2147483647;const out=new Float32Array(n*n);let amp=1,tot=0;for(let o=0;o<oct;o++){const c=cells<<o,g=Float32Array.from({length:c*c},rr);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*c,v=y/n*c,i=u|0,j=v|0,a=u-i,b=v-j,p=a*a*(3-2*a),q=b*b*(3-2*b),G=(X,Y)=>g[(Y%c)*c+X%c];out[y*n+x]+=amp*((G(i,j)*(1-p)+G(i+1,j)*p)*(1-q)+(G(i,j+1)*(1-p)+G(i+1,j+1)*p)*q)}tot+=amp;amp*=.55}for(let i=0;i<out.length;i++)out[i]/=tot;return out};
const noiseCv=(n,cells,oct,f)=>cvs(n,n,g=>{const N=tileNoise(n,cells,oct),im=g.createImageData(n,n);for(let i=0;i<N.length;i++){const v=f(N[i],i);im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=v;im.data[i*4+3]=255}g.putImageData(im,0,0)});
const MAPS={asN:normalFrom(noiseCv(256,42,3,v=>v*255),1.5),asR:dataTex(noiseCv(256,7,4,v=>150+v*105)),soN:normalFrom(noiseCv(256,9,5,v=>v*255),3.4),soR:dataTex(noiseCv(256,6,4,v=>190+v*65)),diN:normalFrom(noiseCv(256,20,4,v=>v*255),3)};

/* ---------- Uniformes do mundo e materiais com reflexo ---------- */
const WU={uWet:{value:0},uRT:{value:null},uRM:{value:new THREE.Matrix4()},uRY:{value:-99},uROn:{value:0},uTm:{value:0},uRain:{value:0}};
function patch(mat,kind){mat.onBeforeCompile=s=>{Object.assign(s.uniforms,WU);
  s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
  let f='varying vec3 vW;uniform float uWet,uRY,uROn,uTm,uRain;uniform sampler2D uRT;uniform mat4 uRM;\n'+NOISE+`
vec3 refl(vec2 o,float lod){vec4 p=uRM*vec4(vW,1.);return textureLod(uRT,clamp(p.xy/p.w+o,.002,.998),lod).rgb;}
float ring(vec2 p){vec2 i=floor(p),f=fract(p)-.5;float t=fract(uTm*1.4+h21(i)),d=length(f+.3*(vec2(h21(i+3.),h21(i+9.))-.5));return sin(d*42.-t*16.)*smoothstep(.1,.0,abs(d-t*.42))*(1.-t);}
`+s.fragmentShader;const rep=(a,b)=>{f=f.replace(`#include <${a}>`,`#include <${a}>\n`+b)};
  if(kind==='road'){
    rep('color_fragment','float big=fbm3(vW.xz*.045),pud=smoothstep(.5,.64,fbm3(vW.xz*.075+4.))*uWet;diffuseColor.rgb*=.8+big*.42;diffuseColor.rgb*=1.-.42*uWet-.2*pud;');
    rep('roughnessmap_fragment','roughnessFactor=mix(roughnessFactor,roughnessFactor*.42,uWet);roughnessFactor=mix(roughnessFactor,.05,pud);');
    rep('normal_fragment_maps','normal=normalize(mix(normal,normalize(vNormal),clamp(pud*1.1,0.,1.)));');
    f=f.replace('#include <opaque_fragment>',`{float k=uROn*uWet*exp(-abs(vW.y-uRY)*.75);if(k>.01){vec3 V=normalize(cameraPosition-vW);float F=.03+.97*pow(1.-max(V.y,0.),4.);vec2 o=(vec2(vn(vW.xz*9.),vn(vW.xz*9.+5.))-.5)*.012*(1.-pud);o+=ring(vW.xz*1.6)*.006*uRain*(.3+pud);outgoingLight=mix(outgoingLight,refl(o,2.4*(1.-pud)),clamp(F*(.5+pud*.9),0.,.92)*k);}}\n#include <opaque_fragment>`)}
  else if(kind==='soil'){
    rep('color_fragment','float n1=fbm3(vW.xz*.021),n2=fbm3(vW.xz*.33),n3=vn(vW.xz*5.);diffuseColor.rgb*=.68+n1*.34+n2*.24+n3*.12;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.16,1.,.76),smoothstep(.45,.72,n1)*.55);diffuseColor.rgb*=1.-.3*uWet;');
    rep('roughnessmap_fragment','roughnessFactor=mix(roughnessFactor,roughnessFactor*.72,uWet);')}
  else if(kind==='sea'){
    rep('color_fragment','diffuseColor.rgb*=.85+.4*fbm3(vW.xz*.012);');
    f=f.replace('#include <opaque_fragment>',`{float k=uROn*exp(-abs(vW.y-uRY)*.9);vec3 V=normalize(cameraPosition-vW);float F=.03+.97*pow(1.-max(V.y,0.),4.5);if(k>.01){vec2 o=(vec2(vn(vW.xz*.7+uTm),vn(vW.xz*.7-uTm+9.))-.5)*.035;outgoingLight=mix(outgoingLight,refl(o,1.),clamp(F,0.,.85)*k);}float fo=smoothstep(.62,.78,fbm3(vW.xz*.11+uTm*.05));outgoingLight+=fo*.05*(1.-F);}\n#include <opaque_fragment>`)}
  else if(kind==='floor'){
    f=f.replace('#include <opaque_fragment>',`{vec3 V=normalize(cameraPosition-vW);float F=.16+.84*pow(1.-max(V.y,0.),4.);float d=length(vW.xz);outgoingLight=mix(outgoingLight,refl(vec2(0.),1.6),clamp(F,0.,.8)*uROn*smoothstep(16.,5.,d));}\n#include <opaque_fragment>`)}
  s.fragmentShader=f};mat.customProgramCacheKey=()=>'w-'+kind;return mat}

/* ---------- Renderizador com efeitos ---------- */
const FX=(()=>{
  const tri=new THREE.BufferGeometry();tri.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const qs=new THREE.Scene(),qc=new THREE.Camera(),qm=new THREE.Mesh(tri);qm.frustumCulled=false;qs.add(qm);
  const VS='varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
  const mk=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:'varying vec2 v;\n'+f,depthTest:false,depthWrite:false,toneMapped:false});
  const U=o=>Object.fromEntries(Object.entries(o).map(([k,x])=>[k,{value:x}])),M=()=>new THREE.Matrix4(),V2=()=>new THREE.Vector2();
  const DEP='uniform sampler2D tD;uniform mat4 iP,iV;float dep(vec2 u){return texture2D(tD,u).x;}vec3 vp(vec2 u,float d){vec4 p=iP*vec4(vec3(u,d)*2.-1.,1.);return p.xyz/p.w;}\n';
  // 1) meia resolução: oclusão de ambiente (r), luz volumétrica marchando pelo mapa de sombra (g)
  const ao=mk(U({tD:null,iP:M(),iV:M(),px:V2(),pr:M(),tS:null,sM:M(),cp:new THREE.Vector3(),sd:new THREE.Vector3(),vol:1,tm:0,sOn:0,st:12}),`#include <packing>
`+DEP+`uniform vec2 px;uniform mat4 pr,sM;uniform sampler2D tS;uniform vec3 cp,sd;uniform float vol,tm,sOn,st;
float ig(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){float d=dep(v);vec3 p=vp(v,min(d,.99999));float r=ig(gl_FragCoord.xy),A=1.;
 if(d<1.&&-p.z<180.){vec3 a=vp(v+vec2(px.x,0.),dep(v+vec2(px.x,0.)))-p,b=p-vp(v-vec2(px.x,0.),dep(v-vec2(px.x,0.))),c=vp(v+vec2(0.,px.y),dep(v+vec2(0.,px.y)))-p,e=p-vp(v-vec2(0.,px.y),dep(v-vec2(0.,px.y)));
  vec3 n=cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e);n/=max(length(n),1e-9);float R=clamp(-p.z*.05,.55,2.4),o=0.;
  for(int i=0;i<12;i++){float t=(float(i)+r)/12.,g=float(i)*2.39996+r*6.2832;vec2 q=v+vec2(cos(g),sin(g))*t*R*vec2(pr[0][0],pr[1][1])*.5/-p.z;vec3 w=vp(q,dep(q))-p;float l=dot(w,w);o+=max(0.,dot(w,n)-.02-.0008*-p.z)/(l+.02)*smoothstep(R*R,0.,l);}
  A=clamp(1.-o*.17*min(R,1.4),0.,1.);A=mix(A,1.,smoothstep(120.,180.,-p.z));}
 float g=0.;if(vol>.001){vec3 wp=(iV*vec4(p,1.)).xyz,dr=wp-cp;float L=length(dr);dr/=L;L=min(L,72.);float sl=L/st;for(float i=0.;i<24.;i++){if(i>=st)break;vec3 q=cp+dr*(i+r)*sl;float s=1.;if(sOn>.5){vec4 c=sM*vec4(q,1.);c.xyz/=c.w;if(c.x>0.&&c.x<1.&&c.y>0.&&c.y<1.&&c.z<1.)s=step(c.z-.001,unpackRGBAToDepth(texture2D(tS,c.xy)));}g+=s*exp(-max(q.y,0.)*.012);}
  g*=sl/72.;float m=dot(dr,sd);g*=.05+.95*pow(max(.5+.5*m,0.),7.);}
 if(!(A>=0.&&A<=1.))A=1.;if(!(g>=0.&&g<9.))g=0.;gl_FragColor=vec4(A,g*vol,clamp(-p.z/400.,0.,5.),1.);}`);
  const blur=mk(U({t:null,px:V2()}),`uniform sampler2D t;uniform vec2 px;void main(){vec4 c=texture2D(t,v);vec2 s=c.rg*.05;float w=.05;for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec4 q=texture2D(t,v+(vec2(x,y)+.5)*px);float k=exp(-abs(q.b-c.b)*400./(1.+c.b*40.));s+=q.rg*k;w+=k;}gl_FragColor=vec4(s/w,c.b,1.);}`);
  // 2) junta: oclusão, dispersão atmosférica com a distância e a altura, raios de luz
  const lit=mk(U({tC:null,tA:null,tD:null,iP:M(),iV:M(),cp:new THREE.Vector3(),sd:new THREE.Vector3(),hor:new THREE.Color(),sc:new THREE.Color(),far:2100,fog:1,ga:1,gv:1}),DEP+`uniform sampler2D tC,tA;uniform vec3 cp,sd,hor,sc;uniform float far,fog,ga,gv;
void main(){vec3 c=texture2D(tC,v).rgb;if(!(c.r>=0.&&c.g>=0.&&c.b>=0.))c=vec3(0.);c=min(c,vec3(60.));vec4 a=texture2D(tA,v);float d=dep(v);vec3 w=(iV*vec4(vp(v,min(d,.999999)),1.)).xyz-cp;float L=length(w);w/=L;
 if(d<1.){c*=mix(1.,a.r*a.r*.35+a.r*.65,ga);float h=max(cp.y+w.y*L*.5,0.),f=1.-exp(-pow(L/far*1.75,1.5)*exp(-h*.0045));float m=max(dot(w,sd),0.);vec3 in_=hor*(.92+.08*m)+sc*(pow(m,6.)*.32+pow(m,40.)*.5);vec3 ext=exp(-L/far*vec3(.35,.55,.95)*fog);c=c*mix(vec3(1.),ext,.5*fog);c=mix(c,in_,clamp(f,0.,1.)*fog);}
 c+=sc*a.g*gv*.42;gl_FragColor=vec4(c,1.);}`);
  const down=mk(U({t:null,px:V2(),th:0}),`uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=(texture2D(t,v+px*vec2(-.5,-.5)).rgb+texture2D(t,v+px*vec2(.5,-.5)).rgb+texture2D(t,v+px*vec2(-.5,.5)).rgb+texture2D(t,v+px*vec2(.5,.5)).rgb)*.125+(texture2D(t,v+px*vec2(-1.5,0.)).rgb+texture2D(t,v+px*vec2(1.5,0.)).rgb+texture2D(t,v+px*vec2(0.,-1.5)).rgb+texture2D(t,v+px*vec2(0.,1.5)).rgb)*.125;if(th>0.){c=min(c,vec3(12.));float l=max(c.r,max(c.g,c.b));c*=max(0.,l-th)/max(l,.001);}gl_FragColor=vec4(c,1.);}`);
  const up=mk(U({t:null,px:V2()}),`uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)c+=texture2D(t,v+vec2(x,y)*px).rgb*(x==0?2.:1.)*(y==0?2.:1.);gl_FragColor=vec4(c/16.,1.);}`);up.blending=THREE.AdditiveBlending;up.transparent=true;
  // 3) desfoque de movimento, lente, correção de cor, tom e granulado
  const fin=mk(U({tC:null,tB:null,tD:null,iP:M(),iV:M(),pVP:M(),cI:M(),cP:M(),cb:new THREE.Vector3(),mb:0,bl:.1,tm:0,ex:.92,sat:1,con:1,tint:new THREE.Color(1,1,1),lift:new THREE.Color(0,0,0),vig:.25,gr:.018,ca:.0015}),DEP+`uniform sampler2D tC,tB;uniform mat4 pVP,cI,cP;uniform vec3 cb,tint,lift;uniform float mb,bl,tm,ex,sat,con,vig,gr,ca;
vec3 aces(vec3 c){c*=1.02/.6;c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
void main(){vec2 e=v-.5;float r2=dot(e,e);vec3 c;vec2 ve=vec2(0.);
 if(mb>.001){vec4 w=iV*vec4(vp(v,dep(v)),1.);vec4 l=cI*w;vec4 q;vec3 k=abs(l.xyz-vec3(0.,cb.y,0.));if(k.x<cb.x&&k.y<cb.y+.12&&k.z<cb.z)q=cP*l;else q=pVP*w;ve=(v-(q.xy/q.w*.5+.5))*mb;float m=length(ve);if(m>.045)ve*=.045/m;}
 if(length(ve)>.0006){c=vec3(0.);float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;for(int i=0;i<10;i++)c+=texture2D(tC,v-ve*((float(i)+j+.5)/10.-.5)).rgb;c/=10.;}
 else{vec2 o=e*r2*ca*8.;c=vec3(texture2D(tC,v+o).r,texture2D(tC,v).g,texture2D(tC,v-o).b);}
 c+=texture2D(tB,v).rgb*bl;c*=ex*tint;c*=1.-vig*smoothstep(.08,.62,r2);
 c=aces(c);c=pow(c,vec3(1./2.2));c=mix(lift,vec3(1.),c);float g=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(g),c,sat);c=mix(c,c*c*(3.-2.*c),con-1.);
 c+=(fract(sin(dot(gl_FragCoord.xy+tm,vec2(12.9898,78.233)))*43758.5453)-.5)*gr;gl_FragColor=vec4(c,1.);}`);
  // filtros de cor: saturação, contraste, tinta, sombras, vinheta
  const GRADE=[['Natural',1.08,1.12,'#ffffff','#000000',.22],['Cinema',1.02,1.35,'#fff1dd','#06101c',.42],['Vivo',1.32,1.25,'#fffaf2','#000000',.2],['Retrô',.82,1.1,'#ffe9c4','#1d1622',.45],['Frio',.95,1.22,'#dcebff','#040a14',.32]];
  let ren,q=1,w=0,h=0,R={},pv=null,pc=M(),lastC=null,mbOn=1,grade=0,rr=null;const HF=THREE.HalfFloatType;
  const rt=(a,b,o={})=>new THREE.WebGLRenderTarget(Math.max(2,a|0),Math.max(2,b|0),{type:HF,depthBuffer:false,...o});
  const run=(m,t)=>{qm.material=m;ren.setRenderTarget(t);ren.render(qs,qc)};
  const refC=new THREE.PerspectiveCamera(),pl=new THREE.Plane(),q4=new THREE.Vector4(),cpv=new THREE.Vector4(),va=new THREE.Vector3(),vb=new THREE.Vector3(),vu=new THREE.Vector3();
  return{GRADE,get on(){return q>0},set mb(x){mbOn=x},set grade(x){grade=x},init(r){ren=r},
    size(W,H,Q){q=Q;w=W;h=H;for(const k in R)R[k].dispose();R={};pv=null;if(!q)return;const dt=new THREE.DepthTexture(W,H,THREE.UnsignedIntType);R.c=rt(W,H,{depthBuffer:true,depthTexture:dt,samples:q>1?4:2});R.a=rt(W/2,H/2);R.a2=rt(W/2,H/2);R.l=rt(W,H);let a=W/2,b=H/2;for(let i=0;i<5;i++){R['b'+i]=rt(a,b);a/=2;b/=2}},
    /* espelha a câmera num plano horizontal e guarda o que ela vê */
    reflect(sc,cam,y,hide){const s=q>1?768:512;if(!rr||rr.height!==s){rr?.dispose();rr=new THREE.WebGLRenderTarget(Math.round(s*1.6),s,{type:HF,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});WU.uRT.value=rr.texture}
      cam.updateMatrixWorld();va.setFromMatrixPosition(cam.matrixWorld);if(va.y<=y+.05){WU.uROn.value=0;return}vb.set(0,0,-1).transformDirection(cam.matrixWorld);vu.set(0,1,0).transformDirection(cam.matrixWorld);refC.position.set(va.x,2*y-va.y,va.z);refC.up.set(-vu.x,vu.y,-vu.z).multiplyScalar(1);refC.up.set(vu.x,-vu.y,vu.z);refC.lookAt(va.x+vb.x,2*y-va.y-vb.y,va.z+vb.z);refC.projectionMatrix.copy(cam.projectionMatrix);refC.updateMatrixWorld();refC.matrixWorldInverse.copy(refC.matrixWorld).invert();
      WU.uRM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(refC.projectionMatrix).multiply(refC.matrixWorldInverse);
      pl.setComponents(0,1,0,-(y+.02)).applyMatrix4(refC.matrixWorldInverse);cpv.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const P=refC.projectionMatrix,e=P.elements;q4.set((Math.sign(cpv.x)+e[8])/e[0],(Math.sign(cpv.y)+e[9])/e[5],-1,(1+e[10])/e[14]);cpv.multiplyScalar(2/cpv.dot(q4));e[2]=cpv.x;e[6]=cpv.y;e[10]=cpv.z+1;e[14]=cpv.w;
      const v=hide.map(o=>o.visible);hide.forEach(o=>o.visible=false);WU.uROn.value=0;const au=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=false;WU.uRT.value=null;ren.setRenderTarget(rr);ren.clear();ren.render(sc,refC);ren.setRenderTarget(null);ren.shadowMap.autoUpdate=au;hide.forEach((o,i)=>o.visible=v[i]);WU.uRT.value=rr.texture;WU.uROn.value=1;WU.uRY.value=y},
    draw(sc,cam,o){
      if(!q){ren.setRenderTarget(null);ren.render(sc,cam);return}
      ren.setRenderTarget(R.c);ren.render(sc,cam);cam.updateMatrixWorld();const iP=cam.projectionMatrixInverse,iV=cam.matrixWorld,cp=va.setFromMatrixPosition(iV);
      const A=ao.uniforms;A.tD.value=R.c.depthTexture;A.iP.value.copy(iP);A.iV.value.copy(iV);A.pr.value.copy(cam.projectionMatrix);A.px.value.set(1/w,1/h);A.cp.value.copy(cp);A.sd.value.copy(o.sun);A.vol.value=o.vol;A.st.value=q>1?22:12;const s=o.light?.shadow;A.sOn.value=s?.map?1:0;if(s?.map){A.tS.value=s.map.texture;A.sM.value.copy(s.matrix)}run(ao,R.a);
      blur.uniforms.t.value=R.a.texture;blur.uniforms.px.value.set(2/w,2/h);run(blur,R.a2);
      const L=lit.uniforms;L.tC.value=R.c.texture;L.tA.value=R.a2.texture;L.tD.value=R.c.depthTexture;L.iP.value.copy(iP);L.iV.value.copy(iV);L.cp.value.copy(cp);L.sd.value.copy(o.sun);L.hor.value.copy(o.hor);L.sc.value.copy(o.sc);L.far.value=o.far;L.fog.value=o.fog;L.gv.value=1;run(lit,R.l);
      let t=R.l;for(let i=0;i<5;i++){const d=R['b'+i];down.uniforms.t.value=t.texture;down.uniforms.px.value.set(1/t.width,1/t.height);down.uniforms.th.value=i?0:1.15;run(down,d);t=d}
      ren.autoClear=false;for(let i=4;i>0;i--){const a=R['b'+i],b=R['b'+(i-1)];up.uniforms.t.value=a.texture;up.uniforms.px.value.set(1/a.width,1/a.height);run(up,b)}ren.autoClear=true;
      const F=fin.uniforms,g=GRADE[grade],jump=!pv||cp.distanceTo(lastC)>9;F.tC.value=R.l.texture;F.tB.value=R.b0.texture;F.tD.value=R.c.depthTexture;F.iP.value.copy(iP);F.iV.value.copy(iV);const VP=M().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
      F.mb.value=mbOn&&!jump&&o.car&&o.move?Math.min(1.4,.55*(1/60)/Math.max(o.dt,.004)):0;if(pv)F.pVP.value.copy(pv);if(o.car){F.cI.value.copy(o.car.matrixWorld).invert();if(pv)F.cP.value.multiplyMatrices(pv,pc);F.cb.value.set(o.box.W*.62,o.box.H*.55,o.box.L*.55);pc.copy(o.car.matrixWorld)}
      pv=VP;lastC=cp.clone();F.tm.value=(F.tm.value+1.37)%97;F.sat.value=g[1];F.con.value=g[2];F.tint.value.set(g[3]);F.lift.value.set(g[4]).convertLinearToSRGB();F.vig.value=g[5];F.bl.value=.16;F.ex.value=o.ex||.92;run(fin,null)}}
})();

/* ---------- Chuva ---------- */
const RAINN=1600;let rainM;
function buildRain(sc){const p=[],r=[];for(let i=0;i<RAINN;i++){const x=Math.random(),y=Math.random(),z=Math.random();for(const e of[0,1]){p.push(x,y,z);r.push(e)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('e',new THREE.Float32BufferAttribute(r,1));
  rainM=new THREE.LineSegments(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:WU.uTm,a:{value:0},vel:{value:new THREE.Vector3()}},vertexShader:'attribute float e;uniform float t;uniform vec3 vel;varying float k;void main(){vec3 b=vec3(44.,22.,44.);vec3 p=position*b;p.y-=t*24.;p=mod(p-cameraPosition,b)-b*.5;p+=(vec3(0.,24.,0.)+vel)*.022*e;k=e*smoothstep(1.6,3.2,length(p))+(1.-smoothstep(1.6,3.2,length(p)))*-.6;gl_Position=projectionMatrix*viewMatrix*vec4(p+cameraPosition,1.);}',fragmentShader:'uniform float a;varying float k;void main(){gl_FragColor=vec4(.75,.82,.92,a*(.15+.25*k));}'}));rainM.frustumCulled=false;rainM.visible=false;sc.add(rainM)}
