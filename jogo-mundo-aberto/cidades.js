/* Rota Livre: qual mapa carregar. A escolha fica no progresso salvo (e no endereço, caso o navegador não guarde dados). */
const CITY_NAMES={ilha:'Ilha Rota Livre',teixeira:'Teixeira de Freitas'};
{let c='';try{c=(JSON.parse(localStorage.getItem('rota-livre-1'))||{}).city||''}catch{}if(location.hash==='#teixeira')c='teixeira';else if(location.hash==='#ilha')c='ilha';
 if(c==='teixeira')document.write('<script src="teixeira-dados.js"><\/script>')}
