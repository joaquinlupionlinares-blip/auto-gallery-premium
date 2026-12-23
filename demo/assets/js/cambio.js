/* ============ DEMO-CAR · «La matrícula mágica»: tu coche se convierte en el nuevo ============ */
'use strict';
const Cambio=(()=>{
  const stage=$('#cxStage'),form=$('#cxForm'),inp=$('#cxPlate');
  /* modelos frecuentes en España (demo: en real, los datos salen de la matrícula) */
  const MOD=[['Volkswagen Golf 1.6 TDI','compacto','Diésel',25500],['SEAT León 1.4 TSI','compacto','Gasolina',22500],['Renault Mégane dCi 110','compacto','Diésel',23000],['Ford Focus 1.0 EcoBoost','compacto','Gasolina',21500],
    ['Peugeot 308 BlueHDi','compacto','Diésel',22800],['Opel Astra 1.6 CDTi','compacto','Diésel',22000],['Toyota Auris Hybrid','compacto','Híbrido',24500],['SEAT Ibiza 1.0 TSI','utilitario','Gasolina',16500],
    ['Renault Clio dCi 90','utilitario','Diésel',16800],['Nissan Qashqai 1.5 dCi','suv','Diésel',26500],['Peugeot 3008 BlueHDi','suv','Diésel',30000],['Kia Sportage 1.7 CRDi','suv','Diésel',28500],
    ['Hyundai Tucson 1.6 GDi','suv','Gasolina',27000],['Audi A4 2.0 TDI','berlina','Diésel',39000],['BMW 320d','berlina','Diésel',41000],['Citroën C4 Picasso BlueHDi','monovolumen','Diésel',26000]];
  const KEYS=['golf','leon','megane','focus','p308','astra','auris','ibiza','clio','qashqai','p3008','sportage','tucson','a4','bmw3','picasso'];
  const COL=[['gris plata','#a4aab2'],['blanco','#ecebe6'],['negro','#17181c'],['azul','#24497f'],['rojo','#a3202a'],['gris oscuro','#4a4e55']];
  const LET='BCDFGHJKLMNPRSTVWXYZ';const YEAR={B:2001,C:2003,D:2005,F:2006,G:2008,H:2011,J:2014,K:2017,L:2020,M:2023,N:2025};
  const KMMES=1250,PRECIO={Diésel:1.45,Gasolina:1.55,Híbrido:1.55,luz:.17};
  const S={old:null,i:0,n:96,busy:false};

  function lookup(plate){
    const p=plate.replace(/\s/g,'').toUpperCase();const h=hash(p);const L=p.slice(4);
    const keys=Object.keys(YEAR);let y=2026;const a=L[0],b=L[1];
    if(YEAR[a]){const nx=YEAR[keys[keys.indexOf(a)+1]]||2026;y=YEAR[a]+Math.floor(LET.indexOf(b)/LET.length*(nx-YEAR[a]));}
    y=Math.min(y,2025);const m=MOD[h%MOD.length],c=COL[(h>>>5)%COL.length];const age=2026-y;
    const km=Math.round(age*14000*(.78+((h>>>9)%45)/100)/1000)*1000;
    let v=m[3]*Math.pow(.915,age)*Math.max(.55,1-km/520000);v=Math.max(1500,Math.round(v/100)*100);
    const etq=m[2]==='Híbrido'?'ECO':(m[2]==='Diésel'?(y>=2015?'C':y>=2006?'B':'—'):(y>=2006?'C':y>=2001?'B':'—'));
    const cons={Diésel:5.4,Gasolina:6.6,Híbrido:4.6}[m[2]]+Math.min(1.2,age*.05);
    const taller=Math.min(130,22+age*7);
    return {plate:p.slice(0,4)+' '+L,key:KEYS[h%MOD.length],mod:m[0],tipo:m[1],comb:m[2],ano:y,km,val:v,col:c,etq,cons,taller,age};
  }
  /* coste de cada coche nuevo frente al tuyo */
  function calc(car){
    const o=S.old;const q=cuota(car.precio,S.n,o.val);
    const fuelOld=KMMES/100*o.cons*PRECIO[o.comb];
    let fuelNew;if(car.unid==='kWh')fuelNew=KMMES/100*car.cons*PRECIO.luz;else if(/enchufable/i.test(car.comb))fuelNew=KMMES/100*(car.cons*PRECIO.Gasolina+12*PRECIO.luz);else fuelNew=KMMES/100*car.cons*PRECIO.Gasolina;
    const taller=o.taller-18;const fuel=fuelOld-fuelNew;
    return {q,taller,fuel,diff:q-taller-fuel,fuelOld,fuelNew};
  }
  const etqHtml=e=>e==='—'?'<span class="etq etq-sin">SIN</span>':`<span class="etq ${e==='C'?'etq-c':e==='B'?'etq-b':e==='ECO'?'etq-eco':'etq-cero'}">${e}</span>`;
  /* silueta de tu coche según el tipo */
  function svgCar(tipo,color){
    const P={compacto:{h:95,w:140,r:22,re:235,rt:286,ry:50,wb:[72,246],wr:22,gy:96},suv:{h:92,w:132,r:9,re:256,rt:294,ry:38,wb:[74,250],wr:25,gy:98},berlina:{h:102,w:150,r:24,re:218,rt:258,ry:47,wb:[72,248],wr:22,gy:96,tr:1},utilitario:{h:88,w:128,r:22,re:222,rt:268,ry:46,wb:[74,228],wr:20,gy:96},monovolumen:{h:72,w:116,r:13,re:262,rt:292,ry:30,wb:[74,248],wr:22,gy:96}}[tipo]||{};
    const g=P.gy-P.wr*.55,top=P.r;
    const body=`M18,${g} L18,72 Q20,${P.tr?60:58} 44,56 L${P.h},52 L${P.w},${top} L${P.re},${top} L${P.rt},${P.ry} ${P.tr?`L300,${P.ry+2}`:''} Q304,${P.ry+6} 304,70 L304,${g} Z`;
    const win=`M${P.h+16},50 L${P.w+6},${top+6} L${P.re-6},${top+6} L${P.rt-14},${P.ry+2} Z`;
    const wh=x=>`<g class="cx-wheel" style="transform-origin:${x}px ${P.gy-P.wr}px"><circle cx="${x}" cy="${P.gy-P.wr}" r="${P.wr}" fill="#0b0b0d"/><circle cx="${x}" cy="${P.gy-P.wr}" r="${P.wr*.55}" fill="#5b6068"/><path d="M${x-P.wr*.5},${P.gy-P.wr} H${x+P.wr*.5} M${x},${P.gy-P.wr*1.5} V${P.gy-P.wr*.5}" stroke="#2a2c31" stroke-width="3"/></g>`;
    return `<svg viewBox="0 0 320 104" class="cx-svg" aria-hidden="true"><defs><linearGradient id="cxSheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient></defs>
      <ellipse cx="160" cy="${P.gy}" rx="150" ry="5" fill="#000" opacity=".5"/><path d="${body}" fill="${color}"/><path d="${body}" fill="url(#cxSheen)"/><path d="${win}" fill="#0d1117" opacity=".9"/><path d="M${(P.w+P.re)/2},${top+6} L${(P.w+P.re)/2+4},${P.ry+4}" stroke="${color}" stroke-width="5"/>
      <rect x="296" y="60" width="9" height="6" rx="2" fill="#ffb3a8"/><rect x="15" y="62" width="10" height="6" rx="2" fill="#fff6d8"/>${wh(P.wb[0])}${wh(P.wb[1])}</svg>`;
  }
  function order(){return CARS.map(c=>({c,d:calc(c).diff})).sort((a,b)=>a.d-b.d).map(x=>x.c);}

  function scan(){
    stage.hidden=false;stage.className='cx-stage scanning';
    stage.innerHTML=`<div class="cx-scan"><div class="plate cx-plate-sm"><div class="eu">E</div><span>${esc(S.old.plate)}</span><i class="cx-beam"></i></div>
      <ul class="cx-steps"><li>Leyendo la matrícula</li><li>Buscando la ficha técnica</li><li>Comparando 1.284 ventas en tu zona</li><li>Calculando tu cambio</li></ul></div>`;
    $$('.cx-steps li',stage).forEach((li,i)=>setTimeout(()=>li.classList.add('ok'),350+i*420));
    const mp=loadScript('assets/lib/modelos.js').catch(()=>{});
    setTimeout(()=>mp.then(reveal),2100);
  }
  function reveal(){
    const o=S.old;S.list=order();S.i=0;
    stage.className='cx-stage';
    stage.innerHTML=`<div class="cx-road"><div class="cx-lane"></div>
        <div class="cx-old" id="cxOld"><div class="cx-old-car">${window.DC_MODELOS&&DC_MODELOS[o.key]?`<img class="cx-real" src="${DC_MODELOS[o.key]}" alt="${esc(o.mod)}">`:svgCar(o.tipo,o.col[1])}</div>
          <div class="cx-old-info"><small>Tu coche · ${esc(o.plate)}</small><b>${esc(o.mod)}</b><span>${o.ano} · ${num(o.km)} km (estimado) · ${esc(o.comb)} ${etqHtml(o.etq)}</span>
          <div class="cx-val">Vale hoy <b id="cxVal">0</b> €</div></div></div>
        <div class="cx-new" id="cxNew"></div></div>
      <div class="cx-result" id="cxRes"></div>`;
    countUp($('#cxVal'),o.val,{fmt:num,dur:1300});
    boEvent({feed:{ico:'🔑',t:`Alguien ha probado «La matrícula mágica» con un ${o.mod} de ${o.ano} (vale ~${eur(o.val)})`},pop:false});
    setTimeout(()=>{$('#cxOld').classList.add('gone');setTimeout(()=>show(true),650);},1900);
  }
  function show(first){
    const c=S.list[S.i],k=calc(c),o=S.old;const nw=$('#cxNew');if(!nw)return;
    nw.className='cx-new';void nw.offsetWidth;nw.className='cx-new in'+(first?' first':'');
    nw.innerHTML=`<div class="cx-new-img"><img src="${c.img}" alt="${esc(c.nombre)}"><span class="cx-chip">Tu ${esc(o.mod.split(' ').slice(0,2).join(' '))} se convierte en…</span></div>
      <div class="cx-new-info"><b>${esc(c.nombre)}</b><span>${c.ano} · ${num(c.km)} km · ${esc(c.comb)} · ${c.cv} CV</span></div>`;
    const up=k.diff>=0;const big=Math.abs(Math.round(k.diff));
    $('#cxRes').innerHTML=`<div class="cx-big"><small>${up?'Por solo':'Y además'}</small><b><span id="cxDiff">0</span> €<i>/mes</i></b><small>${up?'más de lo que gastas hoy, conduces esto.':'menos de lo que gastas hoy. Sí, menos.'}</small></div>
      <div class="cx-break"><div><span>Cuota con tu coche de entrada (${S.n} meses)</span><b>${eur(k.q)}</b></div>
        <div><span>Taller y averías que dejas de pagar <small>(12 meses de garantía)</small></span><b class="${k.taller>=0?'ok':''}">${k.taller>=0?'−':'+'}${eur(Math.abs(k.taller))}</b></div>
        <div><span>Combustible al mes <small>(${num(KMMES)} km: ${eur(k.fuelOld)} → ${eur(k.fuelNew)})</small></span><b class="${k.fuel>=0?'ok':'bad'}">${k.fuel>=0?'−':'+'}${eur(Math.abs(k.fuel))}</b></div>
        <div class="tot"><span>Diferencia real al mes</span><b>${up?'+':'−'}${eur(big)}</b></div></div>
      <div class="cx-plazo"><span>Plazo</span><div class="seg seg-dark" id="cxN">${[60,84,96,120].map(n=>`<button data-n="${n}" class="${S.n===n?'on':''}">${n} m</button>`).join('')}</div></div>
      <div class="cx-nav"><button class="icon-btn" data-cxn="-1" aria-label="Anterior">‹</button><div class="cx-dots">${S.list.map((x,i)=>`<button class="${i===S.i?'on':''}" data-cxi="${i}" title="${esc(x.nombre)}"><img src="${x.img}" alt=""></button>`).join('')}</div><button class="icon-btn" data-cxn="1" aria-label="Siguiente">›</button></div>
      <div class="cx-cta"><button class="btn btn-acc btn-lg" data-cx-act="quiero">Me lo quedo: tasación en firme y prueba</button><button class="btn btn-glass" data-cx-act="ficha">Ver el coche</button></div>
      <p class="cx-fine">Cálculo orientativo con TIN ${TIN.toString().replace('.',',')} % y la tasación como entrada. La tasación se confirma al ver el coche y se respeta 7 días.</p>`;
    countUp($('#cxDiff'),big,{fmt:num,dur:first?1400:700});
  }
  function go(i){if(!S.list)return;S.i=(i+S.list.length)%S.list.length;show(false);}
  function quiero(){
    const c=S.list[S.i],o=S.old,k=calc(c);const days=openDays(4).filter(d=>fromDk(d)>new Date(new Date().setHours(0,0,0,0)));const sat=days.find(d=>fromDk(d).getDay()===6)||days[0];
    $('#cxRes').innerHTML=`<form class="cx-form" id="cxLead"><h3>Te lo apartamos</h3><p class="mut">Traes tu ${esc(o.mod)} el día de la prueba y salimos con la tasación cerrada.</p>
      <div class="cx-days">${days.slice(0,3).map(d=>`<button type="button" class="${d===sat?'on':''}" data-d="${d}">${esc(fmtDia(d).split(' de ')[0])}</button>`).join('')}</div>
      <div class="cx-hours">${['10:00','11:00','12:00','17:30'].map((h,i)=>`<button type="button" class="${i===1?'on':''}" data-h="${h}">${h}</button>`).join('')}</div>
      <div class="cx-fields"><input class="inp" name="n" placeholder="Tu nombre" required><input class="inp" name="t" placeholder="Teléfono" inputmode="tel" required></div>
      <button class="btn btn-acc btn-lg" style="width:100%">Confirmar · ${esc(c.nombre)}</button><button type="button" class="link" data-cx-act="volver" style="margin-top:10px">← Volver a los números</button></form>`;
    S.dia=sat;S.h='11:00';
  }
  /* eventos */
  inp.addEventListener('input',()=>{let v=inp.value.toUpperCase().replace(/[^0-9A-Z]/g,'');const d=v.slice(0,4).replace(/\D/g,''),l=v.slice(d.length).replace(/[^A-Z]/g,'').replace(/[AEIOUQÑ]/g,'').slice(0,3);inp.value=d+(d.length===4&&l?' ':'')+l;});
  form.addEventListener('submit',e=>{e.preventDefault();const v=inp.value.replace(/\s/g,'');if(!/^\d{4}[BCDFGHJKLMNPRSTVWXYZ]{3}$/.test(v)){form.classList.remove('err');void form.offsetWidth;form.classList.add('err');toast('Escribe una matrícula como <b>1234 KLM</b> (4 números y 3 consonantes)');inp.focus();return;}
    S.old=lookup(v);scan();setTimeout(()=>stage.scrollIntoView({behavior:'smooth',block:'center'}),120);});
  $('#cambio').addEventListener('click',e=>{
    const t=e.target.closest('[data-cx]');if(t){inp.value=t.dataset.cx;form.requestSubmit();return;}
    const n=e.target.closest('[data-cxn]');if(n){go(S.i+ +n.dataset.cxn);return;}
    const i=e.target.closest('[data-cxi]');if(i){go(+i.dataset.cxi);return;}
    const pl=e.target.closest('#cxN button');if(pl){S.n=+pl.dataset.n;show(false);return;}
    const d=e.target.closest('.cx-days button');if(d){S.dia=d.dataset.d;$$('.cx-days button').forEach(x=>x.classList.toggle('on',x===d));return;}
    const h=e.target.closest('.cx-hours button');if(h){S.h=h.dataset.h;$$('.cx-hours button').forEach(x=>x.classList.toggle('on',x===h));return;}
    const a=e.target.closest('[data-cx-act]');if(!a)return;const act=a.dataset.cxAct;
    if(act==='quiero')quiero();else if(act==='volver')show(false);else if(act==='ficha')Ficha.open(S.list[S.i].id);
  });
  /* deslizar entre coches en el móvil */
  let sx=null;stage.addEventListener('touchstart',e=>{if(e.target.closest('.cx-new'))sx=e.touches[0].clientX;},{passive:true});
  stage.addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>50)go(S.i+(dx<0?1:-1));});
  document.addEventListener('submit',e=>{if(e.target.id!=='cxLead')return;e.preventDefault();
    const f=new FormData(e.target),c=S.list[S.i],o=S.old,k=calc(c);const nom=f.get('n'),tel=f.get('t');const asig=COMERCIALES[hash(nom)%COMERCIALES.length];
    const coche=`${o.mod} · ${o.ano} · ${num(o.km)} km`;const diff=Math.round(k.diff);
    DB.tasaciones.unshift({id:nid(),nom,tel,coche,min:Math.round(o.val*.95/100)*100,max:Math.round(o.val*1.05/100)*100,st:'new',at:Date.now(),asig:'Sergio',est:'Bueno',nuevo:true});
    DB.citas.push({id:nid(),dia:S.dia,h:S.h,dur:60,tipo:'prueba',nom,tel,car:c.id,asig,conf:true,chk:[0,0,0,0],nuevo:true,src:'web',extra:['tasar su '+o.mod.split(' ').slice(0,2).join(' ')]});
    DB.leads.unshift({id:nid(),nom,tel,car:c.id,src:'web',col:'cita',at:Date.now(),asig,score:3,msg:`Cambio con «La matrícula mágica»: entrega su ${coche} (tasado ~${eur(o.val)}) por el ${c.nombre}. Diferencia ${diff>=0?'+':'−'}${eur(Math.abs(diff))}/mes a ${S.n} meses. Prueba ${fmtDia(S.dia)} a las ${S.h}.`,nuevo:true});
    DB.tareas.unshift({id:nid(),t:`Preparar el ${c.nombre} y tasar el ${o.mod.split(' ').slice(0,2).join(' ')} de ${nom} (${fmtDia(S.dia).split(' de ')[0]} ${S.h})`,a:'Sergio',due:fmtDia(S.dia).split(' ')[0]+' '+S.h,done:false,nuevo:true});
    boEvent({feed:{ico:'🔑',t:`${nom} se cambia: ${o.mod} ${o.ano} → ${c.nombre}`},notif:{t:'Cambio de coche cerrado',s:`${nom} · ${c.nombre} · prueba ${fmtDia(S.dia)} ${S.h}`},go:'leads'});
    $('#cxRes').innerHTML=`<div class="ok-big"><div class="tick">✓</div><h3 style="font-size:26px">¡Hecho, ${esc(nom.split(' ')[0])}!</h3><p class="mut">El ${esc(c.nombre)} es tuyo para probar el ${esc(fmtDia(S.dia))} a las ${S.h}. Trae tu ${esc(o.mod.split(' ').slice(0,2).join(' '))} y la documentación: salimos con la tasación cerrada.</p>
      <button class="btn btn-dark btn-sm" style="margin-top:14px" data-act="go-bo" data-v="leads">Ver cómo le llega al equipo →</button></div>`;
  });
  return {lookup,calc};
})();
