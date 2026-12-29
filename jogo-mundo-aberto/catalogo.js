/* Rota Livre: catálogo dos carros importados e de Stock Car. Medidas, máxima e 0 a 100 são aproximadas, para equilibrar o jogo.
   nome | letreiro | carroceria | comp. | larg. | alt. | lanterna | farol | grade | km/h | 0-100 | preço (mil) | cor | opções
   opções: ang (facetado), w1..w5 (aerofólio de fábrica), br (teto preto), xf/xr (deslocam a cabine), num (número de corrida), rm (roda de fábrica) */
const EXTRA=`
Ferrari F40|F40|mid|4.36|1.97|1.12|r2|pop|low|324|4.1|520|#c4141f|w5 ang rm=6
Ferrari Enzo|ENZO|mid|4.70|2.04|1.15|r2|vert|low|350|3.6|640|#c4141f|rm=0
Ferrari LaFerrari|LAFERRARI|mid|4.70|1.99|1.12|r1|vert|low|352|2.8|820|#c4141f|br rm=1
Ferrari SF90 Stradale|SF90|mid|4.71|1.97|1.19|slim|slim|low|340|2.5|560|#c4141f|br rm=1
Ferrari 488 GTB|488 GTB|mid|4.57|1.95|1.21|r1|vert|low|330|3.0|300|#c4141f|rm=0
Ferrari F8 Tributo|F8 TRIBUTO|mid|4.61|1.98|1.21|r2|vert|low|340|2.9|320|#1257b0|rm=1
Ferrari 296 GTB|296 GTB|mid|4.57|1.96|1.19|slim|slim|low|330|2.9|360|#c4141f|br rm=2
Ferrari 812 Superfast|812|gt|4.66|1.97|1.28|r2|vert|std|340|2.9|390|#c4141f|w1 rm=1
Ferrari 458 Italia|458 ITALIA|mid|4.53|1.94|1.21|r1|vert|low|325|3.4|250|#f5b400|rm=0
Ferrari Testarossa|TESTAROSSA|mid|4.49|1.98|1.13|slat|pop|std|290|5.3|210|#c4141f|ang sc=2 rm=0
Ferrari F50|F50|mid|4.48|1.99|1.12|r2|round|low|325|3.8|560|#c4141f|w5 rm=0
Ferrari 250 GTO|250 GTO|gt|4.33|1.60|1.21|r1|round|oval|280|6.1|900|#c4141f|w1 rm=3
Ferrari F80|F80|mid|4.84|2.06|1.14|slim|black|low|350|2.15|950|#c4141f|br w3 ang rm=5
Ferrari Roma|ROMA|gt|4.66|1.97|1.30|slim|slim|low|320|3.4|230|#9aa3ad|rm=1
Lamborghini Aventador|AVENTADOR|mid|4.78|2.03|1.14|y|y|low|350|2.9|380|#f5b400|ang rm=2
Lamborghini Huracán|HURACAN|mid|4.52|1.93|1.17|y|y|low|325|2.9|270|#7cc21a|ang rm=2
Lamborghini Revuelto|REVUELTO|mid|4.95|2.03|1.16|y|y|low|350|2.5|520|#e6561a|ang br rm=2
Lamborghini Temerario|TEMERARIO|mid|4.71|2.00|1.20|hex|y|low|343|2.7|400|#1257b0|ang br rm=2
Lamborghini Countach|COUNTACH|mid|4.14|2.00|1.07|rect|pop|low|295|4.9|430|#eceded|ang w4 rm=6
Lamborghini Diablo|DIABLO|mid|4.46|2.04|1.11|r2|pop|low|325|4.5|330|#4b2a9b|ang w3 rm=6
Lamborghini Murciélago|MURCIELAGO|mid|4.58|2.05|1.14|slim|slim|low|340|3.4|310|#e6561a|ang rm=6
Lamborghini Gallardo|GALLARDO|mid|4.35|1.90|1.17|slim|slim|low|315|3.7|190|#f5b400|ang rm=0
Lamborghini Miura|MIURA|mid|4.36|1.76|1.05|rect|round|low|280|6.3|620|#e6561a|rm=6
Lamborghini Veneno|VENENO|mid|5.02|2.08|1.17|y|y|low|355|2.8|990|#3c4148|ang w4 rm=5
Lamborghini Sián|SIAN|mid|4.98|2.10|1.13|hex|y|low|350|2.8|880|#0f6b43|ang br w1 rm=2
Lamborghini Sesto Elemento|SESTO|mid|4.58|2.04|1.14|y|y|low|340|2.5|900|#3c4148|ang w4 rm=2
Porsche 911 GT3 RS|GT3 RS|p911|4.57|1.90|1.32|strip|bug|low|296|3.2|340|#eceded|w4 rm=1 st=3
Porsche 911 Turbo S|TURBO S|p911|4.54|1.90|1.30|strip|bug|low|330|2.7|310|#9aa3ad|w2 rm=0
Porsche 918 Spyder|918|mid|4.64|1.94|1.17|slim|bug|low|345|2.6|760|#eceded|w3 br rm=1
Porsche Carrera GT|CARRERA GT|mid|4.61|1.92|1.17|duo|bug|low|330|3.7|560|#9aa3ad|w1 br rm=0
Porsche 718 Cayman GT4 RS|GT4 RS|mid|4.46|1.82|1.27|strip|bug|low|315|3.4|210|#1257b0|w4 xr rm=1
Porsche Taycan Turbo GT|TAYCAN|gsed|4.97|2.00|1.38|strip|four|low|305|2.2|330|#4b2a9b|w3 rm=5
McLaren P1|P1|mid|4.59|1.95|1.19|arc|slim|low|350|2.8|740|#f5b400|w3 br rm=1
McLaren Senna|SENNA|mid|4.74|1.96|1.23|arc|slim|low|335|2.8|720|#e6561a|w4 br ang rm=1
McLaren 720S|720S|mid|4.54|1.93|1.20|arc|slim|low|341|2.9|320|#e6561a|br w1 rm=1
McLaren 750S|750S|mid|4.57|1.93|1.20|arc|slim|low|332|2.8|350|#0fa0a3|br w1 rm=1
McLaren Artura|ARTURA|mid|4.54|1.91|1.19|arc|slim|low|330|3.0|270|#1257b0|br rm=2
McLaren F1|F1|mid|4.29|1.82|1.14|r2|round|low|386|3.2|980|#9aa3ad|rm=0
McLaren Speedtail|SPEEDTAIL|mid|5.14|2.00|1.12|strip|slim|low|403|3.0|900|#9aa3ad|br rm=5
Bugatti Veyron|VEYRON|mid|4.46|2.00|1.16|r2|slim|horse|407|2.5|700|#1257b0|two w1 rm=0
Bugatti Chiron|CHIRON|mid|4.54|2.04|1.21|strip|four|horse|420|2.4|900|#1257b0|two w1 rm=0
Bugatti Tourbillon|TOURBILLON|mid|4.67|2.05|1.19|strip|four|horse|445|2.0|1200|#0f3a7a|two rm=1
Bugatti Bolide|BOLIDE|mid|4.76|2.00|1.00|x|four|horse|450|2.2|1250|#1257b0|w4 ang rm=5
Bugatti La Voiture Noire|LA VOITURE NOIRE|mid|4.80|2.05|1.20|strip|four|horse|420|2.4|1400|#0f1014|rm=1
Pagani Zonda|ZONDA|mid|4.44|2.05|1.14|r2|round|low|345|3.4|700|#9aa3ad|w3 xf rm=3
Pagani Huayra|HUAYRA|mid|4.61|2.04|1.17|r2|twin|low|370|3.0|800|#3c4148|rm=3
Pagani Utopia|UTOPIA|mid|4.64|2.04|1.15|r2|twin|low|355|2.9|900|#c98a3a|rm=4
Koenigsegg Jesko|JESKO|mid|4.61|2.03|1.21|arc|slim|low|483|2.5|1300|#eceded|w4 br rm=5
Koenigsegg Regera|REGERA|mid|4.56|2.05|1.11|strip|slim|low|410|2.8|950|#0f1014|w1 br rm=1
Koenigsegg Agera RS|AGERA RS|mid|4.29|2.05|1.12|r1|slim|low|447|2.8|1050|#e6561a|w3 br rm=1
Aston Martin Valkyrie|VALKYRIE|mid|4.51|1.92|1.07|strip|slim|low|355|2.5|1150|#0f6b43|xf w1 br rm=5
Aston Martin Vantage|VANTAGE|gt|4.50|1.98|1.28|strip|round|astn|325|3.5|220|#0f6b43|w1 rm=1
Aston Martin DB12|DB12|gt|4.73|1.98|1.30|cee|round|astn|325|3.6|260|#3c4148|rm=2
Mercedes-AMG One|AMG ONE|mid|4.76|2.01|1.26|slim|slim|merc|352|2.9|1050|#9aa3ad|w3 br rm=5
Mercedes-AMG GT Black Series|GT BLACK SERIES|gt|4.61|2.01|1.26|slim|slim|merc|325|3.2|380|#e6561a|w4 rm=1
Mercedes-Benz SLS AMG|SLS AMG|gt|4.64|1.94|1.26|slim|round|merc1|317|3.8|270|#9aa3ad|rm=0
Audi R8 V10|R8 V10|mid|4.43|1.94|1.24|bar|slim|aud|330|3.2|210|#c4141f|sc=2 w1 rm=1
BMW M4 CSL|M4 CSL|gt|4.79|1.92|1.39|slim|slim|kid|307|3.7|190|#3c4148|w2 tall rm=1
BMW M8 Competition|M8|gt|4.87|1.91|1.35|slim|slim|kid2|305|3.2|200|#1257b0|tall rm=2
Chevrolet Corvette Z06|CORVETTE|mid|4.69|2.02|1.23|quad|slim|low|315|2.7|220|#f5b400|ang w3 rm=2
Dodge Viper ACR|VIPER|gt|4.46|1.94|1.25|cee|slim|std|285|3.4|230|#c4141f|w4 st=1 rm=0
Ford GT|FORD GT|mid|4.78|2.00|1.11|r1|slim|low|348|3.0|480|#1257b0|w1 st=1 rm=2
Nissan GT-R Nismo|GT-R|gt|4.69|1.90|1.37|r2|slim|std|315|2.7|260|#eceded|w3 tall rm=1
Lexus LFA|LFA|gt|4.51|1.90|1.22|slim|slim|lex|325|3.7|520|#eceded|rm=1
Maserati MC20|MC20|mid|4.67|1.97|1.22|slim|vert|oval|325|2.9|260|#eceded|rm=2
Maserati MC12|MC12|mid|5.14|2.10|1.21|duo|vert|oval|330|3.8|720|#eceded|w3 xf rm=0
Lotus Evija|EVIJA|mid|4.46|2.00|1.12|arc|slim|low|350|2.9|900|#f5b400|br rm=1
Rimac Nevera|NEVERA|mid|4.75|1.99|1.21|strip|slim|low|412|1.9|1000|#1257b0|br rm=5
Hennessey Venom F5|VENOM F5|mid|4.67|1.97|1.13|slim|slim|low|437|2.6|1150|#0fa0a3|w1 rm=1
Jaguar F-Type R|F-TYPE R|gt|4.47|1.92|1.31|slim|slim|std|300|3.7|160|#c4141f|w1 rm=0
Rolls-Royce Phantom|PHANTOM|lux|5.76|2.02|1.65|tall|rect|rr|250|5.4|420|#0f1014|two rm=7
Rolls-Royce Ghost|GHOST|lux|5.55|2.00|1.57|tall|rect|rr|250|4.8|330|#eceded|two rm=7
Rolls-Royce Cullinan|CULLINAN|lsuv|5.34|2.00|1.84|tall|rect|rr|250|5.2|360|#9aa3ad|two rm=7
Rolls-Royce Spectre|SPECTRE|luxc|5.48|2.02|1.57|tall|split|rr|250|4.5|380|#4b2a9b|two rm=7
Rolls-Royce Dawn|DAWN|road|5.30|1.95|1.50|tall|rect|rr|250|5.0|320|#1257b0|rm=7
Rolls-Royce Wraith|WRAITH|luxc|5.28|1.95|1.51|tall|rect|rr|250|4.6|310|#3c4148|two rm=7
Rolls-Royce Boat Tail|BOAT TAIL|road|5.90|2.02|1.55|strip|split|rr|250|5.0|1500|#0fa0a3|two rm=7
Bentley Flying Spur|FLYING SPUR|lux|5.32|1.99|1.48|oval|twin|bent|330|3.5|270|#0f6b43|rm=1
Bentley Continental GT|CONTINENTAL|luxc|4.89|1.97|1.40|oval|twin|bent|335|3.2|260|#0f6b43|rm=1
Bentley Bentayga|BENTAYGA|lsuv|5.14|2.00|1.73|oval|twin|bent|306|3.9|250|#9aa3ad|rm=1
Bentley Mulsanne|MULSANNE|lux|5.58|1.93|1.52|oval|twin|bent|305|4.9|280|#0f1014|rm=3
Bentley Bacalar|BACALAR|road|4.88|1.98|1.36|strip|twin|bent|322|3.5|700|#f5b400|rm=1
Mercedes-Maybach Classe S|MAYBACH S|lux|5.47|1.92|1.51|slim|slim|may|250|4.5|270|#0f1014|two rm=7
Mercedes-Maybach GLS 600|GLS 600|lsuv|5.21|2.03|1.84|slim|slim|may|250|4.9|250|#9aa3ad|two rm=7
Mercedes-Maybach EQS SUV|EQS SUV|lsuv|5.13|2.03|1.73|strip|slim|may|210|4.4|240|#0f1014|two rm=5
Mercedes-Benz Classe S|S-CLASS|lux|5.29|1.95|1.50|slim|slim|std|250|4.4|190|#9aa3ad|rm=1
Mercedes-AMG S 63 E Performance|S 63|lux|5.34|1.95|1.51|slim|slim|merc|290|3.3|260|#3c4148|rm=1
BMW Série 7|BMW 7|lux|5.39|1.95|1.54|slim|split|kid|250|4.2|210|#1257b0|rm=1
BMW Alpina B7|ALPINA B7|lux|5.27|1.90|1.49|slim|slim|kid2|330|3.6|200|#1257b0|rm=3
BMW Alpina XB7|ALPINA XB7|lsuv|5.18|2.00|1.80|slim|split|kid|290|4.1|230|#0f6b43|rm=3
Audi A8 L|A8 L|lux|5.32|1.95|1.49|strip|slim|aud|250|4.5|170|#0f1014|rm=1
Audi S8|S8|lux|5.19|1.95|1.47|strip|slim|aud|250|3.8|190|#9aa3ad|rm=2
Porsche Panamera Turbo S|PANAMERA|gsed|5.05|1.94|1.42|strip|four|low|325|2.9|260|#0f1014|w1 rm=2
Maserati Quattroporte|QUATTROPORTE|lux|5.26|1.95|1.48|duo|slim|oval|326|4.5|170|#1257b0|rm=2
Maserati Ghibli|GHIBLI|lux|4.97|1.95|1.46|duo|slim|oval|326|4.3|140|#eceded|rm=2
Lexus LS 500h|LS 500h|lux|5.24|1.90|1.45|cee|slim|lex|250|5.4|130|#9aa3ad|rm=1
Genesis G90|G90|lux|5.28|1.93|1.49|strip|split|gen|250|5.1|130|#eceded|rm=5
Cadillac Celestiq|CELESTIQ|gsed|5.52|2.03|1.45|tall|vert|gen|250|3.8|420|#9aa3ad|rm=5
Cadillac Escalade-V|ESCALADE-V|lsuv|5.38|2.06|1.95|tall|vert|std|200|4.5|210|#0f1014|rm=1
Range Rover Autobiography|RANGE ROVER|lsuv|5.05|2.05|1.87|tall|slim|std|250|4.6|220|#0f6b43|br rm=1
Stock Car Chevrolet Cruze|CRUZE|stock|4.70|1.98|1.32|duo|slim|std|290|3.7|240|#f5b400|w4 num=7 st=2
Stock Car Toyota Corolla|COROLLA|stock|4.70|1.98|1.32|slim|slim|std|290|3.7|240|#c4141f|w4 num=30 st=1
Stock Car Chevrolet Tracker|TRACKER|stks|4.55|2.00|1.45|duo|split|std|285|3.8|260|#1257b0|w4 num=21 st=5
Stock Car Toyota Corolla Cross|COROLLA CROSS|stks|4.60|2.00|1.45|duo|duo|std|285|3.8|260|#eceded|w4 num=88 st=5
Stock Car Mitsubishi Eclipse Cross|ECLIPSE CROSS|stks|4.55|2.00|1.45|bar|split|std|285|3.8|260|#e6561a|w4 num=11 st=2`;
const BRAND=['Aston Martin','Rolls-Royce','Range Rover','Stock Car','CAOA Chery'];
{const Y={mid:0,gt:0,p911:0,gsed:.1,lux:.2,luxc:.15,road:.1,lsuv:.8,stock:0,stks:.05};
 EXTRA.trim().split('\n').forEach(l=>{const[name,tag,body,L,W,H,lamp,front,gr,v,t,pr,pc,op]=l.split('|'),i=CARS.length,o={};op.split(' ').forEach(k=>{const[a,b]=k.split('=');if(/^w\d$/.test(a))o.w=+a[1];else o[a]=b?+b:1});
  const st=body==='stock'||body==='stks',lx=/lux|road|lsuv/.test(body),br=BRAND.find(b=>name.startsWith(b))||name.split(/[ -]/)[0],kv=+v<210?v*1.18:248+(v-210)*.72;
  CARS.push({i,name,tag,body,L:+L,W:+W,H:+H,lamp,front,gr,o,hd:1,short:name.slice(br.length).replace(/^[- ](AMG |Maybach |Benz )?/,'')||name,brand:br,v:+v,t:+t,vmax:kv/3.6,a0:55.6/(+t+1.95*clamp((9-t)/6.5,0,1)),grip:st?1.5:lx?1.16:body==='gsed'?1.27:clamp(1.36+(310-Math.abs(v-330))/2600+(o.w>2?.07:0),1.3,1.5),off:Y[body],price:pr*1000,pc})})}
CARS.forEach((c,i)=>{if(i<30){c.brand=BRAND.find(b=>c.name.startsWith(b))||c.name.split(' ')[0];c.o={};c.gr='std';c.v=Math.round(c.vmax*3.6/1.18);c.t=+(55.6/c.a0).toFixed(1);c.pc=PAINT[(i*5+1)%12][1]}});
