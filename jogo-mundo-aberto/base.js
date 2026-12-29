/* Rota Livre: contas usadas por todos os arquivos e o tamanho do mapa escolhido. */
const clamp=(v,a,b)=>v<a?a:v>b?b:v, mix=(a,b,t)=>a+(b-a)*t, sst=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)}, mod=(a,n)=>((a%n)+n)%n, TAU=Math.PI*2;
let rs=12345;const rnd=()=>(rs=(rs*16807)%2147483647)/2147483647, pick=a=>a[Math.floor(rnd()*a.length)];
const hash=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)};
const fbm=(x,y,o=4)=>{let s=0,k=.5,n=0;for(let i=0;i<o;i++){s+=noise(x,y)*k;n+=k;k*=.5;x=x*2.03+17;y=y*2.03+9}return s/n};
const col=h=>new THREE.Color(h);

/* TF = o mapa é Teixeira de Freitas (os dados dela foram carregados por cidades.js) */
const TF=typeof TFD!=='undefined', SIZE=TF?9216:4096, CELL=8, NC=SIZE/CELL, NV=NC+1, CITY=TF?{x:0,z:0,h:-1e4}:{x:1230,z:0,h:260};
/* até quantos metros além do asfalto ainda é piso firme (calçada, na cidade real) */
const EDGE=TF?2.4:.6;
if(TF)document.write('<script src="teixeira.js"><\/script><script src="teixeira-cena.js"><\/script>');
