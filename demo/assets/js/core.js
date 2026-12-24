/* ============ DEMO-CAR · núcleo compartido ============ */
'use strict';
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=n=>Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const eur=n=>num(n)+' €';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
const TIN=7.99;
function cuota(P,n=96,ent=0,tin=TIN){const c=P-ent;if(c<=0)return 0;const r=tin/100/12;return c*r/(1-Math.pow(1+r,-n));}
function tae(n=96,tin=TIN){return (Math.pow(1+tin/100/12,12)-1)*100+0.42;}

/* ---------- fechas ---------- */
const DIAS=['dom','lun','mar','mié','jue','vie','sáb'];
const DIAS_L=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const MESES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
function dk(d){d=new Date(d);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function fromDk(k){const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d);}
function addDays(d,n){const x=new Date(d);x.setDate(x.getDate()+n);return x;}
function monday(d=new Date()){const x=new Date(d);x.setHours(0,0,0,0);const w=(x.getDay()+6)%7;return addDays(x,-w);}
function fmtDia(k){const d=fromDk(k);return `${DIAS_L[d.getDay()]} ${d.getDate()} de ${['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'][d.getMonth()]}`;}
function hace(ts){const m=Math.max(0,Math.round((Date.now()-ts)/60000));if(m<1)return 'ahora';if(m<60)return `hace ${m} min`;const h=Math.floor(m/60);if(h<24)return `hace ${h} h`;const d=Math.floor(h/24);return d===1?'ayer':`hace ${d} días`;}
function hhmm(ts){const d=new Date(ts);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');}
function openDays(n,from=new Date()){const out=[];let d=new Date(from);d.setHours(0,0,0,0);while(out.length<n){if(d.getDay()!==0)out.push(dk(d));d=addDays(d,1);}return out;}
function slotsFor(k){return fromDk(k).getDay()===6?['10:00','11:00','12:00','13:00']:['10:00','11:00','12:00','13:00','16:30','17:30','18:30','19:30'];}

/* ---------- equipo ---------- */
const STAFF={
  'Marta':{n:'Marta Ruiz',rol:'Gerente',c:'#ff4b2b'},
  'Javier':{n:'Javier Gómez',rol:'Comercial',c:'#4b8bff'},
  'Lucía':{n:'Lucía Martín',rol:'Comercial',c:'#9b7bff'},
  'Dani':{n:'Dani Ortega',rol:'Comercial',c:'#2ed47a'},
  'Sergio':{n:'Sergio Peña',rol:'Taller y preparación',c:'#ffb020'},
  'Ana':{n:'Ana Belén Soto',rol:'Marketing',c:'#e1306c'}
};
const COMERCIALES=['Javier','Lucía','Dani'];
const av=(n,cls='')=>`<div class="avatar ${cls}" style="background:${STAFF[n]?.c||'#555'}" title="${esc(STAFF[n]?.n||n)}">${esc((n||'?')[0])}</div>`;

/* ---------- coches ---------- */
const MACAN_GAL=['04','09','02','01','03','12','16','22','10','20','14','11','05','19','21','18'];
const CARS=[
  {id:'macan',marca:'Porsche',modelo:'Macan S',version:'3.0 V6 Biturbo PDK',ano:2019,km:92900,comb:'Gasolina',cambio:'Automático',cv:354,precio:48900,tipo:'SUV',tags:['SUV'],etq:'C',
   img:'assets/fotos/macan-04.jpg',fotos:MACAN_GAL.map(n=>`assets/fotos/macan-${n}.jpg`),color:'Gris volcano',largo:4696,ancho:1923,anchoE:2098,cons:9.1,unid:'l',plazas:5,maletero:488,dias:18,dest:3,
   tour:true,motor:'macan',cond:{Carrocería:92,Interior:95,Mecánica:98,Neumáticos:78},prop:1,
   uso:{ciudad:.5,familia:.8,disfrutar:1,km:.6},prio:{eco:.2,espacio:.7,potencia:1,tec:.7}},
  {id:'x5',marca:'BMW',modelo:'X5 xDrive30d',version:'M Sport · 7 plazas',ano:2020,km:78400,comb:'Diésel',cambio:'Automático',cv:286,precio:47900,antes:49500,tipo:'SUV',tags:['SUV'],etq:'C',
   img:'assets/coches/bmwx5.jpg',color:'Negro zafiro',largo:4922,ancho:2004,anchoE:2218,cons:7.2,unid:'l',plazas:7,maletero:650,dias:41,dest:5,
   cond:{Carrocería:90,Interior:93,Mecánica:96,Neumáticos:85},prop:1,
   uso:{ciudad:.3,familia:1,disfrutar:.7,km:1},prio:{eco:.3,espacio:1,potencia:.8,tec:.7}},
  {id:'amg',marca:'Mercedes-AMG',modelo:'C 43 4MATIC',version:'Berlina · Night Package',ano:2023,km:21300,comb:'Híbrido suave',cambio:'Automático',cv:408,precio:62900,tipo:'Berlina',tags:['Berlina','Híbrido'],etq:'ECO',
   img:'assets/coches/mercc.jpg',color:'Plata high-tech',largo:4785,ancho:1824,anchoE:2033,cons:8.9,unid:'l',plazas:5,maletero:455,dias:9,dest:2,
   cond:{Carrocería:98,Interior:99,Mecánica:100,Neumáticos:92},prop:1,
   uso:{ciudad:.5,familia:.6,disfrutar:1,km:.7},prio:{eco:.6,espacio:.5,potencia:1,tec:.9}},
  {id:'tesla',marca:'Tesla',modelo:'Model 3',version:'Gran Autonomía AWD',ano:2024,km:14800,comb:'Eléctrico',cambio:'Automático',cv:498,precio:38900,tipo:'Berlina',tags:['Berlina','Eléctrico'],etq:'0',
   img:'assets/coches/tesla3.jpg',color:'Rojo ultra',largo:4720,ancho:1850,anchoE:2089,cons:14.4,unid:'kWh',plazas:5,maletero:594,dias:6,dest:1,ev:true,autonomia:629,
   cond:{Carrocería:97,Interior:98,Mecánica:100,Neumáticos:90},prop:1,
   uso:{ciudad:.9,familia:.8,disfrutar:.8,km:.9},prio:{eco:1,espacio:.8,potencia:.9,tec:1}},
  {id:'mini',marca:'MINI',modelo:'Cooper S',version:'3 puertas · Steptronic',ano:2019,km:54200,comb:'Gasolina',cambio:'Automático',cv:192,precio:19900,tipo:'Compacto',tags:['Compacto'],etq:'C',
   img:'assets/coches/mini.jpg',color:'Rojo chili',largo:3876,ancho:1727,anchoE:1932,cons:6.1,unid:'l',plazas:4,maletero:211,dias:27,dest:6,
   cond:{Carrocería:88,Interior:91,Mecánica:95,Neumáticos:70},prop:2,
   uso:{ciudad:1,familia:.2,disfrutar:.8,km:.4},prio:{eco:.5,espacio:.1,potencia:.5,tec:.5}},
  {id:'gti',marca:'Volkswagen',modelo:'Golf GTI',version:'2.0 TSI DSG 245 CV',ano:2021,km:39100,comb:'Gasolina',cambio:'Automático',cv:245,precio:31500,antes:32900,tipo:'Compacto',tags:['Compacto'],etq:'C',
   img:'assets/coches/golfgti.jpg',color:'Gris luna',largo:4287,ancho:1789,anchoE:2073,cons:7.0,unid:'l',plazas:5,maletero:374,dias:62,dest:7,
   cond:{Carrocería:93,Interior:94,Mecánica:97,Neumáticos:80},prop:1,
   uso:{ciudad:.8,familia:.5,disfrutar:.95,km:.6},prio:{eco:.4,espacio:.4,potencia:.8,tec:.7}},
  {id:'330e',marca:'BMW',modelo:'330e',version:'Híbrido enchufable · M Sport',ano:2023,km:28600,comb:'Híbrido enchufable',cambio:'Automático',cv:292,precio:41900,tipo:'Berlina',tags:['Berlina','Híbrido'],etq:'0',
   img:'assets/coches/bmw3.jpg',color:'Blanco mineral',largo:4713,ancho:1827,anchoE:2068,cons:1.8,unid:'l',plazas:5,maletero:375,dias:14,dest:4,phev:true,
   cond:{Carrocería:96,Interior:97,Mecánica:99,Neumáticos:88},prop:1,
   uso:{ciudad:.9,familia:.7,disfrutar:.8,km:.8},prio:{eco:.9,espacio:.6,potencia:.7,tec:.9}},
  {id:'xc40',marca:'Volvo',modelo:'XC40 Recharge',version:'Single Motor · Plus',ano:2023,km:24500,comb:'Eléctrico',cambio:'Automático',cv:238,precio:32900,antes:34900,tipo:'SUV',tags:['SUV','Eléctrico'],etq:'0',
   img:'assets/coches/xc40.jpg',color:'Plata brillante',largo:4440,ancho:1863,anchoE:2034,cons:16.8,unid:'kWh',plazas:5,maletero:452,dias:33,dest:8,ev:true,autonomia:460,
   cond:{Carrocería:95,Interior:96,Mecánica:100,Neumáticos:86},prop:1,
   uso:{ciudad:.9,familia:.95,disfrutar:.5,km:.7},prio:{eco:1,espacio:.85,potencia:.5,tec:.85}}
];
CARS.forEach(c=>{c.nombre=`${c.marca} ${c.modelo}`;c.fotos=c.fotos||[c.img];c.cuota=cuota(c.precio);});
const carById=id=>CARS.find(c=>c.id===id);
const etqHtml=e=>`<span class="etq etq-${e==='0'?'cero':e.toLowerCase()}" title="Etiqueta DGT ${e}">${e}</span>`;

/* ---------- base de datos de la demo (localStorage) ---------- */
const DB_KEY='democar-v1';
let DB=null;
function seed(){
  const now=Date.now(),M=60000,H=60*M,D=24*H;
  const wk=monday();
  const day=i=>dk(addDays(wk,i));
  const todayI=clamp((new Date().getDay()+6)%7,0,5);
  const d=DB={v:1,created:now,seq:1000,marca:window.BRAND?.id||'demo',
    estadoCoche:{},
    leads:[
      {id:1,nom:'Pedro Alonso',tel:'611 204 118',car:'x5',src:'portal',col:'nuevo',at:now-22*M,asig:null,score:3,msg:'¿Admitís mi Audi Q5 como parte del pago? ¿Tiene los 7 asientos?'},
      {id:2,nom:'Carmen Vidal',tel:'622 870 331',car:'tesla',src:'ig',col:'nuevo',at:now-6*M,asig:null,score:2,msg:'Hola! ¿El precio incluye el cargador de casa?'},
      {id:3,nom:'Rubén Castro',tel:'633 115 902',car:'amg',src:'web',col:'contactado',at:now-3*H,asig:'Javier',score:3,msg:'Quiero financiar a 60 meses con 15.000 € de entrada.'},
      {id:4,nom:'Elena Ríos',tel:'644 552 117',car:'xc40',src:'ia',col:'contactado',at:now-5*H,asig:'Lucía',score:2,msg:'La IA le explicó la autonomía en invierno. Pide llamada por la tarde.'},
      {id:5,nom:'Sofía Navarro',tel:'655 318 440',car:'macan',src:'web',col:'cita',at:now-1*D,asig:'Javier',score:3,msg:'Prueba reservada online.'},
      {id:6,nom:'Miguel Torres',tel:'666 901 223',car:'gti',src:'tel',col:'cita',at:now-2*D,asig:'Dani',score:2,msg:'Viene a verlo con su padre.'},
      {id:7,nom:'Laura Gil',tel:'677 440 908',car:'330e',src:'ia',col:'negociacion',at:now-3*D,asig:'Lucía',score:3,msg:'Pide 1.000 € menos o la garantía a 36 meses.'},
      {id:8,nom:'Andrés Prieto',tel:'688 220 671',car:'mini',src:'portal',col:'negociacion',at:now-4*D,asig:'Dani',score:2,msg:'Oferta 18.900 € al contado.'},
      {id:9,nom:'Natalia Sanz',tel:'699 731 004',car:'x5',src:'web',col:'vendido',at:now-6*D,asig:'Javier',score:3,msg:'Vendido. Entrega el sábado.'},
      {id:10,nom:'Óscar Molina',tel:'610 228 553',car:'tesla',src:'ig',col:'vendido',at:now-8*D,asig:'Lucía',score:3,msg:'Vendido con financiación a 84 meses.'},
      {id:11,nom:'Irene Blanco',tel:'620 117 448',car:'xc40',src:'web',col:'nuevo',at:now-48*M,asig:null,score:1,msg:'¿Tenéis otro color?'}
    ],
    citas:[
      {id:101,dia:day(0),h:'10:00',dur:60,tipo:'prueba',nom:'Hugo Ramos',car:'gti',asig:'Dani',conf:true,chk:[1,1,1,1]},
      {id:102,dia:day(0),h:'17:30',dur:60,tipo:'entrega',nom:'Beatriz León',car:'tesla',asig:'Lucía',conf:true,chk:[1,1,1,1]},
      {id:103,dia:day(1),h:'11:00',dur:60,tipo:'tasacion',nom:'Jorge Martín',car:'x5',asig:'Sergio',conf:true,chk:[1,1,0,0]},
      {id:104,dia:day(1),h:'18:30',dur:30,tipo:'video',nom:'Paula Ortiz',car:'amg',asig:'Javier',conf:true,chk:[1,0,0,0]},
      {id:105,dia:day(2),h:'10:00',dur:60,tipo:'visita',nom:'Raúl Fernández',car:'mini',asig:'Dani',conf:false,chk:[0,0,0,0]},
      {id:106,dia:day(2),h:'12:00',dur:60,tipo:'prueba',nom:'Sofía Navarro',car:'macan',asig:'Javier',conf:true,chk:[1,0,0,1]},
      {id:107,dia:day(2),h:'16:30',dur:60,tipo:'prueba',nom:'Elena Ríos',car:'xc40',asig:'Lucía',conf:true,chk:[0,0,0,0]},
      {id:108,dia:day(3),h:'11:00',dur:60,tipo:'prueba',nom:'Miguel Torres',car:'gti',asig:'Dani',conf:true,chk:[0,0,0,0]},
      {id:109,dia:day(3),h:'13:00',dur:60,tipo:'tasacion',nom:'Nuria Campos',car:'330e',asig:'Sergio',conf:false,chk:[0,0,0,0]},
      {id:110,dia:day(3),h:'17:30',dur:60,tipo:'visita',nom:'Laura Gil',car:'330e',asig:'Lucía',conf:true,chk:[0,0,0,0]},
      {id:111,dia:day(4),h:'10:00',dur:60,tipo:'entrega',nom:'Natalia Sanz',car:'x5',asig:'Javier',conf:true,chk:[1,1,0,0]},
      {id:112,dia:day(4),h:'12:00',dur:30,tipo:'video',nom:'Tomás Gil',car:'macan',asig:'Javier',conf:true,chk:[0,0,0,0]},
      {id:113,dia:day(5),h:'11:00',dur:60,tipo:'prueba',nom:'Andrés Prieto',car:'mini',asig:'Dani',conf:true,chk:[0,0,0,0]},
      {id:114,dia:day(todayI),h:'13:00',dur:60,tipo:'prueba',nom:'Clara Pérez',car:'amg',asig:'Javier',conf:true,chk:[1,0,1,0]}
    ],
    tareas:[
      {id:201,t:'Lavar y preparar el Macan para la prueba',a:'Sergio',due:'hoy 11:30',done:false},
      {id:202,t:'Llamar a Pedro (X5): sin responder',a:'Javier',due:'ya',late:true,done:false},
      {id:203,t:'Fotos 360° del AMG C 43',a:'Ana',due:'hoy',done:false},
      {id:204,t:'Pasar ITV del MINI',a:'Sergio',due:'mañana',done:false},
      {id:205,t:'Contrato de financiación de Óscar',a:'Lucía',due:'hoy',done:true},
      {id:206,t:'Publicar el Reel del Tesla',a:'Ana',due:'hoy 19:00',done:false},
      {id:207,t:'Revisar precio del Golf GTI (62 días)',a:'Marta',due:'esta semana',done:false}
    ],
    chat:{sala:[
      {a:'Sergio',t:now-95*M,m:'El Macan ya está lavado y con el depósito lleno ✅'},
      {a:'Javier',t:now-80*M,m:'Genial. Sofía viene a las 12 con su pareja.'},
      {a:'Lía',t:now-40*M,m:'⚠ Pedro Alonso (BMW X5) lleva 20 min sin respuesta. Tiene coche para entregar: lead caliente.',bot:true},
      {a:'Lucía',t:now-30*M,m:'¿Alguien tiene las llaves del XC40? La prueba de Elena es a las 16:30.'},
      {a:'Dani',t:now-28*M,m:'Las tengo yo, te las dejo en el cajetín 🔑'}],
      taller:[
      {a:'Sergio',t:now-5*H,m:'Pastillas del MINI cambiadas. Mañana ITV.'},
      {a:'Marta',t:now-4*H,m:'Perfecto. Prioridad: el AMG, que tiene prueba hoy.'}]},
    posts:[
      {id:301,dia:day(0),h:'19:00',car:'tesla',net:['ig','fb'],fmt:'Reel',txt:'0 a 100 en 4,4 s. Y sin hacer ruido. ⚡'},
      {id:302,dia:day(1),h:'13:30',car:'macan',net:['ig'],fmt:'Post',txt:'El SUV que se conduce como un deportivo.'},
      {id:303,dia:day(2),h:'20:00',car:'gti',net:['tt','ig'],fmt:'Reel',txt:'POV: tu primer GTI 🏁'},
      {id:304,dia:day(3),h:'12:00',car:'xc40',net:['fb','gg'],fmt:'Post',txt:'Eléctrico, familiar y con 2.000 € menos.'},
      {id:305,dia:day(4),h:'18:00',car:'amg',net:['ig','tt'],fmt:'Historia',txt:'Recién llegado: AMG C 43 💥'},
      {id:306,dia:day(5),h:'11:00',car:'x5',net:['ig','fb'],fmt:'Post',txt:'7 plazas. Cero excusas para no ir todos.'}
    ],
    camps:[
      {id:401,n:'SUV premium · Retargeting',net:'fb',obj:'Contactos',dia:25,gasto:412,leads:38,act:true,serie:[3,4,2,5,6,4,7,5,6,8,7,9]},
      {id:402,n:'Eléctricos sin colas',net:'gg',obj:'Visitas a ficha',dia:18,gasto:265,leads:21,act:true,serie:[2,2,3,2,4,3,3,5,4,4,6,5]},
      {id:403,n:'Golf GTI · Jóvenes 25-35',net:'tt',obj:'Contactos',dia:12,gasto:140,leads:17,act:true,serie:[1,2,1,3,2,4,3,3,5,4,4,6]},
      {id:404,n:'Tasación en 1 minuto',net:'ig',obj:'Tasaciones',dia:15,gasto:198,leads:29,act:false,serie:[4,3,5,4,6,5,4,3,2,2,1,0]}
    ],
    convs:[
      {id:501,nom:'Elena R.',canal:'web',at:now-5*H,res:'Pasada a Lucía',estado:'humano',msgs:[
        ['u','Hola, ¿cuánta autonomía real tiene el XC40 en invierno?'],['a','¡Hola! En invierno, con calefacción y autovía, unos 330-360 km reales. En ciudad se acerca a los 420 km. ¿Lo usarías sobre todo en ciudad?'],
        ['u','Mitad y mitad. ¿Me puede llamar alguien?'],['a','Claro. Lucía, que conoce bien el XC40, te llama hoy entre las 17:00 y las 19:00. ¿Te va bien a ese número?'],['u','Perfecto, gracias']]},
      {id:502,nom:'Marcos (Instagram)',canal:'ig',at:now-9*H,res:'Cita cerrada',estado:'cita',msgs:[
        ['u','Precio del GTI?'],['a','El Golf GTI de 2021 está a 31.500 € (antes 32.900 €), o desde 449 €/mes. Tiene 39.100 km y garantía de 12 meses. ¿Quieres probarlo?'],['u','Sí, el jueves por la mañana'],['a','Hecho: jueves a las 11:00 con Dani. Te llega la confirmación por WhatsApp. 🏁']]},
      {id:503,nom:'Visitante web',canal:'web',at:now-23*H,res:'Fuera de horario · tasación',estado:'ia',msgs:[
        ['u','¿Cuánto me dais por un León de 2018?'],['a','Depende de los km y el estado. Con la matrícula te doy un precio orientativo ahora mismo. ¿Me la dices?'],['u','1234 KLM, 98.000 km'],['a','Para un SEAT León FR de 2018 con 98.000 km, entre 10.400 € y 11.900 €. Si lo traes en 7 días, te lo respetamos. ¿Te reservo una cita para tasarlo en persona?']]},
      {id:504,nom:'Carmen V. (WhatsApp)',canal:'wa',at:now-26*H,res:'Resuelta',estado:'ia',msgs:[
        ['u','¿Abrís el sábado?'],['a','Sí, el sábado abrimos de 10:00 a 14:00. ¿Quieres que te reserve el coche que te interesa para que esté preparado?']]}
    ],
    resenas:[
      {id:601,nom:'Alberto M.',st:2,t:now-3*H,txt:'El coche bien, pero me tuvieron esperando 40 minutos aunque tenía cita. Una pena.',resp:null},
      {id:602,nom:'Nerea S.',st:5,t:now-1*D,txt:'Compré el Tesla y todo perfecto. Javier me explicó todo con paciencia y me lo llevaron a casa.',resp:null},
      {id:603,nom:'Iván P.',st:5,t:now-3*D,txt:'Tasación justa de mi coche y en una hora estaba todo firmado.',resp:'¡Gracias, Iván! Nos alegra que fuera tan rápido. Disfruta del coche y aquí nos tienes para lo que necesites.'},
      {id:604,nom:'Marisa L.',st:4,t:now-5*D,txt:'Muy buen trato. El coche estaba impecable. Le pongo 4 porque la entrega se retrasó un día.',resp:null},
      {id:605,nom:'Jose Antonio R.',st:5,t:now-7*D,txt:'La ficha con el 360° y el sonido del motor me convenció antes de ir. Y era tal cual.',resp:'¡Gracias, Jose Antonio! Para eso está: que sepas lo que te vas a encontrar.'}
    ],
    tasaciones:[
      {id:701,nom:'Jorge Martín',coche:'Audi Q5 40 TDI · 2020 · 78.000 km',min:24800,max:26900,st:'off',at:now-1*D,asig:'Sergio',oferta:25500},
      {id:702,nom:'Nuria Campos',coche:'Mercedes GLC 300de · 2022 · 41.000 km',min:39500,max:42000,st:'rev',at:now-6*H,asig:'Sergio'},
      {id:703,nom:'Visitante web',coche:'SEAT León FR 1.5 TSI · 2018 · 98.000 km',min:10400,max:11900,st:'new',at:now-23*H,asig:null},
      {id:704,nom:'Raúl Fernández',coche:'BMW 320d · 2018 · 120.000 km',min:15800,max:17500,st:'ok',at:now-4*D,asig:'Sergio',oferta:17000}
    ],
    feed:[
      {ico:'⚡',t:'Carmen Vidal pregunta por el Tesla Model 3 desde Instagram',at:now-6*M},
      {ico:'✦',t:'Lía (IA) resolvió 14 conversaciones esta noche y cerró 2 citas',at:now-6*H},
      {ico:'▦',t:'Sofía Navarro reservó prueba del Macan S desde la web',at:now-1*D},
      {ico:'€',t:'Vendido: BMW X5 a Natalia Sanz',at:now-6*D}
    ],
    notifs:[
      {t:'Pedro Alonso lleva 20 min sin respuesta',s:'BMW X5 · portal',at:now-2*M,go:'leads',nuevo:true},
      {t:'Reseña de 2 ★ sin responder',s:'Alberto M. · Google',at:now-3*H,go:'resenas',nuevo:true}
    ],
    staffSt:{Marta:'sala',Javier:'sala',Lucía:'prueba',Dani:'sala',Sergio:'sala',Ana:'fuera'},
    ia:{nombre:'Lía',tono:'cercano',skills:{citas:true,tasar:true,finan:true,humano:true,wa:true,ig:true,web:true,noche:true}},
    unseen:0
  };
  save();return d;
}
function save(){try{localStorage.setItem(DB_KEY,JSON.stringify(DB));save.err=0;}catch(e){if(!save.err){save.err=1;console.error(e);try{toast('⚠ No se ha podido guardar: el navegador no tiene más espacio para la demo.',5000);}catch(_){}}}}
function load(){try{const s=localStorage.getItem(DB_KEY);if(s){const d=JSON.parse(s);if(d&&d.v===1&&Date.now()-d.created<3*864e5&&(d.marca||'demo')===(window.BRAND?.id||'demo')){DB=d;return;}}}catch(e){}seed();}
load();
/* otra pestaña ha guardado: esta toma sus datos para no pisar facturas ni números con datos viejos */
window.addEventListener('storage',e=>{if(e.key!==DB_KEY||!e.newValue)return;let d;try{d=JSON.parse(e.newValue);}catch(_){return;}if(!d||d.v!==1)return;
  const abierto=$('#drawer')?.hidden===false||$('#modalBg')?.hidden===false;DB=d;try{if(typeof mergeAltas==='function')mergeAltas();}catch(_){}
  if(abierto){try{closeModal();closeDrawer();}catch(_){}try{toast('Otra pestaña ha cambiado los datos: esta ventana se ha puesto al día. Repite lo que estabas haciendo.',5200);}catch(_){}}
  try{Bus.emit('db:sync',{});Bus.emit('bo:changed',{});}catch(_){}});
const nid=()=>++DB.seq;
/* precios cambiados desde la trastienda */
DB.precios=DB.precios||{};
const PRECIO_ORIG={};CARS.forEach(c=>{PRECIO_ORIG[c.id]={precio:c.precio,antes:c.antes};});
function applyPrices(){CARS.forEach(c=>{const p=DB.precios[c.id];if(p&&p<PRECIO_ORIG[c.id].precio){c.antes=PRECIO_ORIG[c.id].antes||PRECIO_ORIG[c.id].precio;c.precio=p;}else{c.precio=PRECIO_ORIG[c.id].precio;c.antes=PRECIO_ORIG[c.id].antes;}c.cuota=cuota(c.precio);});}
applyPrices();
/* coches publicados desde la trastienda («Publica un coche en 1 minuto»): viven en DB.altas y se suman a CARS al final */
const ALTA_REQ=['id','marca','modelo','version','ano','km','comb','cambio','cv','precio','tipo','tags','etq','img','fotos','color','largo','ancho','anchoE','cons','unid','plazas','maletero','prop','cond','uso','prio'];
function cocheValido(c){try{return !!c&&typeof c==='object'&&ALTA_REQ.every(k=>c[k]!=null)&&Array.isArray(c.tags)&&Array.isArray(c.fotos)&&c.fotos.length>0
  &&['Carrocería','Interior','Mecánica','Neumáticos'].every(k=>typeof c.cond[k]==='number')&&['ciudad','familia','disfrutar','km'].every(k=>typeof c.uso[k]==='number')
  &&['eco','espacio','potencia','tec'].every(k=>typeof c.prio[k]==='number')&&!/^data:/.test(c.img)&&!c.fotos.some(f=>/^data:/.test(f))&&!CARS.some(x=>x.id===c.id&&!x.alta);}catch(e){return false;}}
function mergeAltas(){try{
  const quiero=new Map((DB.altas||[]).filter(a=>a&&cocheValido(a.car)).map(a=>[a.id,a]));
  for(let i=CARS.length-1;i>=0;i--)if(CARS[i].alta&&!quiero.has(CARS[i].id)){delete PRECIO_ORIG[CARS[i].id];CARS.splice(i,1);}
  quiero.forEach((a,id)=>{if(CARS.some(x=>x.id===id))return;
    const c={...a.car,alta:true,altaAt:a.at,dest:0,dias:Math.max(0,Math.floor((Date.now()-a.at)/864e5))};
    c.nombre=`${c.marca} ${c.modelo}`;CARS.push(c);PRECIO_ORIG[id]={precio:c.precio,antes:c.antes};});
  (DB.altas||[]).forEach(a=>{if(a&&!cocheValido(a.car)&&!CARS.some(x=>x.id===a.id))console.warn('coche publicado incompleto, se ignora',a.id);});
}catch(e){console.error('mergeAltas',e);}applyPrices();}
mergeAltas();

/* ---------- bus de eventos ---------- */
const Bus={h:{},on(e,f){(this.h[e]=this.h[e]||[]).push(f);},emit(e,p){(this.h[e]||[]).forEach(f=>{try{f(p);}catch(err){console.error(err);}});}};

/* ---------- avisos al llegar algo a la trastienda ---------- */
function boEvent({feed,notif,go,pop=true}){
  if(feed)DB.feed.unshift({ico:feed.ico||'•',t:feed.t,at:Date.now(),nuevo:true});
  if(notif)DB.notifs.unshift({t:notif.t,s:notif.s||'',at:Date.now(),go:go||'inicio',nuevo:true});
  if(document.body.classList.contains('mode-web')){DB.unseen++;updateModeBadge();
    if(pop&&notif)livePop('Llega a la trastienda',notif.t,()=>setMode('bo',go));}
  save();Bus.emit('bo:changed',{go});
}
function updateModeBadge(){const b=$('#boBadge');if(!b)return;b.hidden=!DB.unseen;b.textContent=DB.unseen;}

/* ---------- modo web / trastienda ---------- */
function setMode(m,view){
  document.body.classList.toggle('mode-web',m==='web');document.body.classList.toggle('mode-bo',m==='bo');
  $('#appBo').hidden=m!=='bo';
  $$('#modeSwitch button').forEach(b=>b.classList.toggle('on',b.dataset.mode===m));
  if(m==='bo'){DB.unseen=0;updateModeBadge();save();Bus.emit('bo:show',{view});}
  else Bus.emit('web:show');
  window.scrollTo({top:m==='bo'?0:(setMode._webY||0),behavior:'instant'});
}
document.addEventListener('scroll',()=>{if(document.body.classList.contains('mode-web'))setMode._webY=scrollY;},{passive:true});
$('#modeSwitch').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setMode(b.dataset.mode);});

/* ---------- UI comunes ---------- */
function toast(msg,ms=3000){const t=$('#toast');t.innerHTML=msg;t.classList.add('on');clearTimeout(toast._t);toast._t=setTimeout(()=>t.classList.remove('on'),ms);}
function openDrawer(html){$('#drawerIn').innerHTML=html;$('#drawer').hidden=false;$('#drawerBg').hidden=false;$('#drawer').scrollTop=0;}
function closeDrawer(){$('#drawer').hidden=true;$('#drawerBg').hidden=true;Bus.emit('drawer:closed');}
function openModal(html,{wide=false}={}){$('#modalIn').innerHTML=html;$('#modal').classList.toggle('wide',wide);$('#modalBg').hidden=false;$('#modal').scrollTop=0;}
function closeModal(){$('#modalBg').hidden=true;$('#modalIn').innerHTML='';Bus.emit('modal:closed');}
$('#drawerBg').addEventListener('click',closeDrawer);
$('#modalBg').addEventListener('click',e=>{if(e.target.id==='modalBg')closeModal();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('#modalBg').hidden)closeModal();else if(!$('#drawer').hidden)closeDrawer();else Bus.emit('esc');}});
function livePop(title,text,onClick){
  const el=document.createElement('div');el.className='lp';
  el.innerHTML=`<div class="ico">⚙</div><div><small>${esc(title)}</small>${esc(text)}<br><span class="link" style="font-size:12.5px">Ver en la trastienda →</span></div>`;
  el.onclick=()=>{el.remove();onClick&&onClick();};
  $('#livePop').appendChild(el);
  setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),400);},7000);
}
/* acciones con data-act */
const ACT={};
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(a&&ACT[a.dataset.act]){ACT[a.dataset.act](a,e);}});
ACT['drawer-close']=closeDrawer;ACT['modal-close']=closeModal;

/* deslizadores con relleno */
function fillRange(r){const p=(r.value-r.min)/(r.max-r.min)*100;r.style.setProperty('--p',p+'%');}
document.addEventListener('input',e=>{if(e.target.type==='range')fillRange(e.target);});
function fillAll(root=document){$$('input[type=range]',root).forEach(fillRange);}

/* contador animado */
function countUp(el,to,{dur=1100,fmt=num,from=0}={}){const t0=performance.now();const step=t=>{const k=Math.min(1,(t-t0)/dur);const e=1-Math.pow(1-k,3);el.textContent=fmt(from+(to-from)*e);if(k<1)requestAnimationFrame(step);};requestAnimationFrame(step);}
/* máquina de escribir */
async function typewrite(el,text,speed=14){el.classList.add('typewriter');const isInput='value' in el&&el.tagName!=='DIV';let s='';for(const ch of text){s+=ch;if(isInput)el.value=s;else el.textContent=s;if(ch!==' ')await sleep(speed);}el.classList.remove('typewriter');}
/* cargar scripts pesados bajo demanda */
const _scripts={};
function loadScript(src){return _scripts[src]||(_scripts[src]=new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('No se pudo cargar '+src));document.head.appendChild(s);}));}
/* etiquetas DGT */
(function(){const st=document.createElement('style');st.textContent=`.etq{display:inline-grid;place-items:center;min-width:26px;height:26px;padding:0 5px;border-radius:50%;font:800 10.5px var(--body);border:2px solid #fff;color:#fff}.etq-c{background:linear-gradient(#ffcf2e 50%,#0f9d58 50%);color:#111}.etq-eco{background:linear-gradient(90deg,#0f9d58 50%,#1f6fd8 50%);border-radius:13px}.etq-cero{background:#1f6fd8}`;document.head.appendChild(st);})();
/* guardar un archivo */
function download(name,text,type='text/plain'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);}
