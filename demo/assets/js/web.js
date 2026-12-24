/* ============ DEMO-CAR · web del cliente ============ */
'use strict';

/* ---------- cabecera y navegación ---------- */
const wHead=$('#wHead');
addEventListener('scroll',()=>wHead.classList.toggle('scrolled',scrollY>30),{passive:true});
function scrollToId(id){const el=document.getElementById(id);if(!el)return;const off=id==='top'?0:el.classList.contains('w-sec')?-40:62;window.scrollTo({top:el.getBoundingClientRect().top+scrollY-off,behavior:'smooth'});$('#wNav').classList.remove('open');}
document.addEventListener('click',e=>{const s=e.target.closest('[data-scroll]');if(s&&document.body.classList.contains('mode-web')){e.preventDefault();scrollToId(s.dataset.scroll);}});
$('#burger').onclick=()=>$('#wNav').classList.toggle('open');

/* gente mirando (simulado) */
(function live(){const el=$('#liveViewers');if(!el)return;let v=18+hash(new Date().getHours())%14;el.textContent=v;setInterval(()=>{v=clamp(v+Math.round((Math.random()-.45)*3),12,41);el.textContent=v;},4000);})();
const vistasHoy=c=>c.alta?actCount('vista',c.id,1):4+(hash(c.id+new Date().toDateString())%19)+(c.dest<=3?8:0)+actCount('vista',c.id,1);

/* ---------- favoritos ---------- */
const FAV_KEY='democar-favs';
let FAVS=new Set(JSON.parse(localStorage.getItem(FAV_KEY)||'[]'));
function toggleFav(id){const on=!FAVS.has(id);on?FAVS.add(id):FAVS.delete(id);localStorage.setItem(FAV_KEY,JSON.stringify([...FAVS]));
  DB.likes[id]=(DB.likes[id]||0)+(on?1:-1);if(on){logAct('like',id);try{window.Piloto?.emit('like',{car:id});}catch(e){console.error(e);}}else{DB.act=DB.act.filter(a=>!(a.vid===VID&&a.t==='like'&&a.car===id));save();}
  updateFavUI();if(on)likePop(id);}
function updateFavUI(){const n=FAVS.size;$('#favCount').hidden=!n;$('#favCount').textContent=n;$$('.fav[data-id]').forEach(b=>{b.classList.toggle('on',FAVS.has(b.dataset.id));const n=b.querySelector('.lk-n');if(n)n.textContent=fmtK(likesOf(b.dataset.id));});if(Ficha.car)$('#fbFav').classList.toggle('on',FAVS.has(Ficha.car.id));}
$('#favBtn').onclick=()=>{
  const list=[...FAVS].map(carById).filter(Boolean);
  openModal(`<h2 style="font-size:32px;margin-bottom:6px">Te gustan</h2><p class="mut">Te avisamos por WhatsApp si alguno baja de precio o lo reserva otra persona.</p>
  ${list.length?`<div class="similar" style="margin-top:18px">${list.map(simCard).join('')}</div>`:'<p style="padding:30px 0;text-align:center" class="mut">Aún no te ha gustado ninguno. Pulsa ♥ en cualquier coche.</p>'}`);
};

/* ---------- stock ---------- */
const F={tipo:'',chip:'',cuotaMax:900,sort:'dest',mode:'precio'};
const estado=id=>DB.estadoCoche[id]||'disponible';
function filtered(){
  let l=CARS.filter(c=>{
    if(F.tipo&&!c.tags.includes(F.tipo))return false;
    if(F.chip==='ECO0'){if(!['ECO','0'].includes(c.etq))return false;}else if(F.chip&&!c.tags.includes(F.chip))return false;
    if(c.cuota>F.cuotaMax+0.5)return false;
    return true;});
  const s={dest:(a,b)=>a.dest-b.dest,pa:(a,b)=>a.precio-b.precio,pd:(a,b)=>b.precio-a.precio,km:(a,b)=>a.km-b.km,new:(a,b)=>b.ano-a.ano}[F.sort];
  return l.sort(s);
}
function priceHtml(c){
  return F.mode==='cuota'
    ?`<div class="price"><b>${eur(c.cuota)}<span style="font-size:15px">/mes</span></b><small>o ${eur(c.precio)} al contado</small></div>`
    :`<div class="price">${c.antes?`<s>${eur(c.antes)}</s>`:''}<b>${eur(c.precio)}</b><small>o desde ${eur(c.cuota)}/mes</small></div>`;
}
function carCard(c,i){
  const st=estado(c.id);
  const b=[];
  if(st==='reservado')b.push('<span class="badge res">Reservado</span>');
  if(c.tour)b.push('<span class="badge vr">360° + motor</span>');
  if(c.antes)b.push(`<span class="badge hot">−${eur(c.antes-c.precio)}</span>`);
  if(c.ev)b.push('<span class="badge eco">Eléctrico</span>');
  if(c.alta)b.unshift('<span class="badge nuevo-b">Nuevo</span>');else if(c.dias<=10)b.push('<span class="badge">Recién llegado</span>');
  return `<article class="car reveal${c.alta&&Date.now()-c.altaAt<180000?' car-in':''}" data-id="${c.id}" style="transition-delay:${(i%4)*60}ms">
    <div class="car-img"><img src="${c.img}" alt="${esc(c.nombre)}" loading="lazy"><div class="car-shine"></div>
      <div class="badges">${b.join('')}</div>
      <button class="fav lk ${FAVS.has(c.id)?'on':''}" data-id="${c.id}" aria-label="Me gusta"><b>♥</b><span class="lk-n">${fmtK(likesOf(c.id))}</span></button>
      <div class="car-view">👁 ${vistasHoy(c)} hoy</div>
      <button class="car-eng" data-eng="${c.id}" aria-label="Oír el motor del ${esc(c.nombre)}"><span class="eq"><i></i><i></i><i></i></span>${c.ev?'Oír eléctrico':'Oír motor'}</button></div>
    <div class="car-b">
      <div class="car-t"><h3>${esc(c.nombre)}<small>${esc(c.version)}</small></h3>${etqHtml(c.etq)}</div>
      <div class="car-specs"><span>${c.ano}</span><span>${num(c.km)} km</span><span>${c.cv} CV</span><span>${esc(c.comb)}</span></div>
      <div class="car-f">${priceHtml(c)}<label class="cmp-chk" onclick="event.stopPropagation()"><input type="checkbox" data-cmp="${c.id}" ${CMP.has(c.id)?'checked':''}> Comparar</label></div>
    </div></article>`;
}
function renderGrid(){
  const l=filtered();
  $('#carGrid').innerHTML=l.map(carCard).join('');
  $('#carEmpty').hidden=l.length>0;
  observeReveal($('#carGrid'));
  updateSmartCount();
}
function updateSmartCount(){const n=CARS.filter(c=>(!F.tipo||c.tags.includes(F.tipo))&&c.cuota<=F.cuotaMax+0.5).length;$('#ssCount').textContent=n;}
$('#carGrid').addEventListener('click',e=>{
  const fav=e.target.closest('.fav');if(fav){e.stopPropagation();toggleFav(fav.dataset.id);return;}
  if(e.target.closest('.cmp-chk'))return;
  const eng=e.target.closest('[data-eng]');if(eng){e.stopPropagation();Ficha.open(eng.dataset.eng,'motor');return;}
  const card=e.target.closest('.car');if(card)Ficha.open(card.dataset.id);
});
$('#carGrid').addEventListener('change',e=>{const c=e.target.closest('[data-cmp]');if(c)toggleCmp(c.dataset.cmp,c.checked);});
/* inclinación 3D de las tarjetas */
$('#carGrid').addEventListener('pointermove',e=>{const c=e.target.closest('.car');if(!c||e.pointerType!=='mouse')return;const r=c.getBoundingClientRect();const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;c.style.transform=`perspective(900px) rotateY(${(x-.5)*7}deg) rotateX(${(.5-y)*6}deg) translateY(-4px)`;c.style.setProperty('--mx',x*100+'%');c.style.setProperty('--my',y*100+'%');});
$('#carGrid').addEventListener('pointerout',e=>{const c=e.target.closest('.car');if(c&&!c.contains(e.relatedTarget))c.style.transform='';});
function chipSet(box,v){$$('button',box).forEach(b=>b.classList.toggle('on',b.dataset.v===v));}
$('#stockChips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;F.chip=b.dataset.v;F.tipo='';chipSet($('#stockChips'),F.chip);chipSet($('#ssTipo'),'');renderGrid();});
$('#sortSel').onchange=e=>{F.sort=e.target.value;renderGrid();};
$('#priceMode').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;F.mode=b.dataset.v;chipSet($('#priceMode'),F.mode);renderGrid();});
ACT['clear-filters']=()=>{Object.assign(F,{tipo:'',chip:'',cuotaMax:900});$('#ssCuota').value=900;fillRange($('#ssCuota'));$('#ssCuotaTxt').textContent='900 €/mes';chipSet($('#stockChips'),'');chipSet($('#ssTipo'),'');renderGrid();};
ACT['alert-me']=()=>openModal(`<h2 style="font-size:30px">Avísame cuando entre</h2><p class="mut">Te escribimos en cuanto llegue un coche con lo que buscas, antes de publicarlo.</p>
  <form id="alertForm" style="margin-top:16px"><div class="field"><label>Qué buscas</label><input name="q" value="${esc([F.tipo||F.chip,F.cuotaMax<900?'hasta '+F.cuotaMax+' €/mes':''].filter(Boolean).join(', ')||'SUV automático')}"></div>
  <div class="field"><label>Nombre</label><input name="n" required placeholder="Tu nombre"></div><div class="field"><label>WhatsApp</label><input name="t" required placeholder="600 000 000" inputmode="tel"></div>
  <button class="btn btn-acc" style="width:100%">Crear alerta</button></form>`);
document.addEventListener('submit',e=>{if(e.target.id!=='alertForm')return;e.preventDefault();const f=new FormData(e.target);
  DB.leads.unshift({id:nid(),nom:f.get('n'),tel:f.get('t'),car:null,carTxt:'Alerta: '+f.get('q'),src:'web',col:'nuevo',at:Date.now(),asig:null,score:1,msg:'Quiere que le avisen cuando entre: '+f.get('q'),nuevo:true});
  boEvent({feed:{ico:'🔔',t:`${f.get('n')} creó una alerta de stock: ${f.get('q')}`},notif:{t:'Nueva alerta de stock',s:f.get('q')},go:'leads'});
  closeModal();toast('🔔 Alerta creada. Te avisamos por WhatsApp.');});

/* buscador del hero */
$('#ssTipo').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;F.tipo=b.dataset.v;chipSet($('#ssTipo'),F.tipo);updateSmartCount();});
$('#ssCuota').addEventListener('input',e=>{F.cuotaMax=+e.target.value;$('#ssCuotaTxt').textContent=F.cuotaMax+' €/mes';updateSmartCount();});
$('#ssGo').onclick=()=>{F.chip='';chipSet($('#stockChips'),'');F.mode=F.cuotaMax<900?'cuota':F.mode;chipSet($('#priceMode'),F.mode);renderGrid();scrollToId('stock');};

/* aparición al hacer scroll */
const revObs=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');revObs.unobserve(en.target);}}),{threshold:.08});
function observeReveal(root=document){$$('.reveal:not(.in)',root).forEach(el=>revObs.observe(el));}

/* ---------- comparar ---------- */
const CMP=new Set();
function toggleCmp(id,on){
  if(on){if(CMP.size>=3){toast('Puedes comparar hasta 3 coches');renderGrid();return;}CMP.add(id);}else CMP.delete(id);
  $('#cmpTray').hidden=CMP.size<1;
  $('#cmpItems').innerHTML=[...CMP].map(i=>`<img src="${carById(i).img}" alt="">`).join('')+(CMP.size<2?'<span class="mut" style="font-size:13px;align-self:center;margin-left:6px">Elige otro</span>':'');
}
ACT['cmp-clear']=()=>{CMP.clear();toggleCmp(null,false);renderGrid();};
ACT['compare']=()=>{
  if(CMP.size<2){toast('Elige al menos 2 coches');return;}
  const l=[...CMP].map(carById);
  const rows=[['Precio',c=>c.precio,eur,'min'],['Cuota desde',c=>c.cuota,v=>eur(v)+'/mes','min'],['Año',c=>c.ano,v=>v,'max'],['Kilómetros',c=>c.km,v=>num(v)+' km','min'],['Potencia',c=>c.cv,v=>v+' CV','max'],
    ['Combustible',c=>c.comb,v=>v,null],['Consumo',c=>c.cons,(v,c)=>c.unid==='kWh'?v+' kWh/100 km':v+' l/100 km',null],['Autonomía',c=>c.autonomia||0,v=>v?v+' km (WLTP)':'—',null],['Maletero',c=>c.maletero,v=>v+' l','max'],['Plazas',c=>c.plazas,v=>v,'max'],['Etiqueta',c=>c.etq,v=>etqHtml(v),null],['Garantía',()=>12,v=>v+' meses',null]];
  openModal(`<h2 style="font-size:32px;margin-bottom:16px">Comparativa</h2><div class="tbl-wrap"><table class="cmp-table"><tr><th></th>${l.map(c=>`<td><img src="${c.img}" alt=""><b style="display:block;margin-top:8px">${esc(c.nombre)}</b><small class="mut">${esc(c.version)}</small></td>`).join('')}</tr>
  ${rows.map(([n,g,f,best])=>{const vals=l.map(g);const b=best?(best==='min'?Math.min(...vals):Math.max(...vals)):null;return `<tr><th>${n}</th>${l.map((c,i)=>`<td class="${best&&vals[i]===b&&new Set(vals).size>1?'best':''}">${f(vals[i],c)}</td>`).join('')}</tr>`;}).join('')}
  <tr><th></th>${l.map(c=>`<td><button class="btn btn-acc btn-sm" data-act="open-car" data-id="${c.id}">Ver ficha</button></td>`).join('')}</tr></table></div>
  <p class="mut" style="font-size:13px;margin-top:14px">★ Mejor valor de la comparativa.</p>`,{wide:true});
};
ACT['open-car']=a=>{closeModal();Ficha.open(a.dataset.id);};
ACT['engine']=a=>{closeModal();Ficha.open(a.dataset.id,'motor');};

/* =====================================================================
   FICHA DEL COCHE
   ===================================================================== */
const Ficha={car:null,cleanup:[],
  open(id,tab){
    const c=carById(id);if(!c)return;
    this.close(true);this.car=c;logAct('vista',c.id);
    $('#fbTitle').innerHTML=`${esc(c.nombre)} <small>${c.ano} · ${num(c.km)} km · ${eur(c.precio)}</small>`;
    $('#fichaIn').innerHTML=fichaHtml(c);
    $('#ficha').hidden=false;document.body.style.overflow='hidden';$('#fichaScroll').scrollTop=0;
    updateFavUI();fillAll($('#ficha'));
    initGallery(c,tab);initFinance(c);initCost(c);initGarage(c);initFit(c);initTrip(c);initFNav();
    renderBooking($('#fBook'),c);
    setTimeout(()=>$$('#ficha .meter i').forEach(m=>m.style.width=m.dataset.w+'%'),200);
    history.replaceState(null,'','#coche='+c.id);
  },
  close(silent){
    this.cleanup.forEach(f=>{try{f();}catch(e){}});this.cleanup=[];
    if(!this.car)return;this.car=null;$('#ficha').hidden=true;document.body.style.overflow='';
    history.replaceState(null,'',location.pathname+location.search);
  }
};
ACT['ficha-close']=()=>Ficha.close();
ACT['ficha-book']=()=>{const el=$('#fBookSec');$('#fichaScroll').scrollTo({top:el.offsetTop-20,behavior:'smooth'});};
Bus.on('esc',()=>{if(Ficha.car)Ficha.close();});
$('#fbFav').onclick=()=>Ficha.car&&toggleFav(Ficha.car.id);
document.addEventListener('click',e=>{const b=e.target.closest('.f-like');if(b)toggleFav(b.dataset.id);});
ACT['share']=async()=>{const c=Ficha.car;const url=location.href.split('#')[0]+(c?'#coche='+c.id:'');try{if(navigator.share){await navigator.share({title:c?c.nombre:BRAND.nombre,url});return;}await navigator.clipboard.writeText(url);toast('🔗 Enlace copiado');}catch(e){toast('🔗 '+url);}};

function fichaHtml(c){
  const st=estado(c.id);
  const tabs=[['fotos','📷 Fotos'],['int','🪑 Interior 360°']];if(c.tour){tabs.splice(1,0,['spin','🔄 Gíralo y píntalo'],['tour','📍 Recorrido']);}tabs.push(['motor',c.ev?'⚡ Sonido':'🔊 Motor']);
  const hist=passport(c);
  return `
  <div class="f-top">
    <div>
      <div class="f-media">
        <div class="f-tabs" id="fTabs">${tabs.map(([k,t],i)=>`<button data-t="${k}" class="${i?'':'on'}">${t}</button>`).join('')}</div>
        <div class="f-pane" id="fPane"></div>
        <button class="engine-cta big f-eng" data-t="motor"><span class="eq"><i></i><i></i><i></i><i></i></span><span class="ec-t"><b>${c.ev?'Escucha cómo suena':'Escucha su motor'}</b><small>${c.motor==='macan'?'Sonido real grabado':c.ev?'Así suena en marcha':'Arráncalo y acelera'}</small></span></button>
      </div>
      <div class="gal-thumbs" id="galThumbs" ${c.fotos.length<2?'hidden':''}>${c.fotos.map((f,i)=>`<img src="${f}" data-i="${i}" alt="" loading="lazy">`).join('')}</div>
    </div>
    <div class="f-info">
      <div><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">${etqHtml(c.etq)}${st==='reservado'?'<span class="badge res">Reservado</span>':''}${c.antes?`<span class="badge hot">Rebajado ${eur(c.antes-c.precio)}</span>`:''}</div>
        <h1 style="margin-top:12px">${esc(c.nombre)}</h1><div class="sub">${esc(c.version)} · ${esc(c.color)}</div>
        <button class="fav f-like ${FAVS.has(c.id)?'on':''}" data-id="${c.id}"><b>♥</b><span class="lk-n">${fmtK(likesOf(c.id))}</span><em>Me gusta</em></button></div>
      <div class="f-keys"><div><b>${c.ano}</b><span>Año</span></div><div><b>${num(c.km)}</b><span>km</span></div><div><b>${c.cv} CV</b><span>Potencia</span></div><div><b>${c.ev?c.autonomia+' km':esc(c.comb.split(' ')[0])}</b><span>${c.ev?'Autonomía':'Combustible'}</span></div></div>
      <div class="f-price">
        <div class="row"><div>${c.antes?`<s class="mut">${eur(c.antes)}</s><br>`:''}<b class="big">${eur(c.precio)}</b><br><small class="mut">Precio final, IVA y transferencia incluidos</small></div>
          <div class="cuota"><small class="mut">o desde</small><br><b>${eur(c.cuota)}</b><small class="mut">/mes</small></div></div>
        <div class="btns"><button class="btn btn-acc" data-act="ficha-book">Reservar prueba</button><button class="btn btn-glass" data-act="reserve" ${st==='reservado'?'disabled':''}>${st==='reservado'?'Ya reservado':'Resérvalo con 300 €'}</button></div>
      </div>
      <div class="f-urg">🔥 ${vistasHoy(c)} personas lo han visto hoy · ♥ a ${fmtK(likesOf(c.id))} les gusta · ${1+hash(c.id)%3} pruebas esta semana</div>
      <div class="panel" style="padding:16px 18px">
        <div class="cost-row"><span class="mut">Cambio</span><span>${esc(c.cambio)}</span></div>
        <div class="cost-row"><span class="mut">Plazas · maletero</span><span>${c.plazas} · ${c.maletero} l</span></div>
        <div class="cost-row"><span class="mut">Consumo</span><span>${c.unid==='kWh'?c.cons+' kWh/100 km':c.cons+' l/100 km'}</span></div>
        <div class="cost-row" style="font-weight:500;font-size:14px"><span class="mut">Propietarios</span><span>${c.prop}</span></div>
      </div>
      <button class="btn btn-ghost" data-act="chat-car">✦ Pregúntale a Lía por este coche</button>
    </div>
  </div>

  <nav class="f-nav" id="fNav"><button data-s="fSecPass">Historial</button><button data-s="fSecNum">Tus números</button><button data-s="fSecFit">¿Te cabe?</button><button data-s="fSecTrip">¿Hasta dónde?</button><button data-s="fBookSec" class="acc">Reservar prueba</button></nav>

  <div class="f-sec" id="fSecPass"><h2>Pasaporte del coche</h2>
    <div class="f-grid2">
      <div class="panel"><div class="passport-head"><span class="pp-badge">✓ Kilómetros certificados</span><span class="pp-badge">✓ Sin accidentes</span><span class="pp-badge">✓ ${c.prop} propietario${c.prop>1?'s':''}</span></div>
        <div class="timeline">${hist.map(h=>`<div class="tl"><b>${esc(h[0])}</b><small>${esc(h[1])}</small></div>`).join('')}</div></div>
      <div class="panel"><h3>Estado según la revisión de 150 puntos</h3><div class="cond">${Object.entries(c.cond).map(([k,v])=>`<div class="cond-i"><div><span>${k}</span><b>${v} %</b></div><div class="meter"><i data-w="${v}"></i></div></div>`).join('')}</div>
        <p class="mut" style="font-size:13.5px;margin:18px 0 12px">Informe completo con fotos de cada punto revisado, firmado por el taller.</p>
        <button class="btn btn-dark btn-sm" data-act="informe">📄 Ver informe de ejemplo</button></div>
    </div></div>

  <div class="f-sec" id="fSecNum"><h2>Hazte tus números</h2>
    <div class="f-grid2">
      <div class="panel" id="fFin"></div>
      <div class="panel" id="fCost"></div>
    </div></div>

  <div class="f-sec" id="fSecFit"><h2>¿Te cabe tu vida?</h2><p class="sec-sub f-sub">Dinos con quién vas y qué llevas. Te decimos si cabe y cómo.</p>
    <div class="panel fit" id="fFit"></div></div>

  <div class="f-sec" id="fSecTrip"><h2>¿Hasta dónde llegas?</h2><p class="sec-sub f-sub">Elige un viaje y mira lo que te cuesta y cuántas paradas haces.</p>
    <div class="panel trip" id="fTrip"></div></div>

  <div class="f-sec"><h2>¿Cabe en tu garaje?</h2>
    <div class="f-grid2">
      <div class="panel garage" id="fGarage"></div>
      <div class="panel"><h3>Incluido en el precio</h3>
        ${[['🛡','Garantía de 12 meses','Ampliable a 24 o 36 meses.'],['🔧','Revisión y mantenimiento al día','Aceite, filtros, frenos y neumáticos revisados.'],['📄','Transferencia e impuestos','Sin sorpresas al firmar.'],['🚚','Entrega a domicilio','En toda la provincia, sin coste.'],['↩','14 días para devolverlo','Si no te convence, te devolvemos el dinero.']].map(i=>`<div class="skill"><i>${i[0]}</i><div><b>${i[1]}</b><small>${i[2]}</small></div></div>`).join('')}
      </div>
    </div></div>

  <div class="f-sec" id="fBookSec"><h2>Reserva tu prueba</h2><div class="panel" id="fBook"></div></div>

  <div class="f-sec"><h2>También te puede gustar</h2><div class="similar">${similares(c).map(simCard).join('')}</div></div>
  <div class="f-mbar"><div><b>${eur(c.precio)}</b><small>o ${eur(c.cuota)}/mes</small></div><button class="btn btn-glass btn-sm" data-act="chat-car">💬</button><button class="btn btn-acc btn-sm" data-act="ficha-book">Reservar prueba</button></div>`;
}
function simCard(c){return `<div class="sim" data-act="open-car" data-id="${c.id}"><img src="${c.img}" alt="" loading="lazy"><div><b>${esc(c.nombre)}</b><small>${c.ano} · ${num(c.km)} km · ${eur(c.precio)}</small></div></div>`;}
function similares(c){return CARS.filter(x=>x.id!==c.id).map(x=>({x,s:(x.tipo===c.tipo?0:1)+Math.abs(x.precio-c.precio)/20000})).sort((a,b)=>a.s-b.s).slice(0,3).map(o=>o.x);}
function passport(c){
  const age=new Date().getFullYear()-c.ano;const out=[['Hoy · Inspección '+BRAND.corto,'150 puntos revisados · aprobado']];
  const step=c.ev?30000:20000;let k=Math.floor(c.km/step)*step;let y=new Date().getFullYear();
  out.push([`${MESES[(hash(c.id)%9)+2]} ${y} · Revisión oficial`,`${num(Math.max(c.km-800,1000))} km · aceite, filtros y frenos`]);
  for(let i=0;i<3&&k>step;i++){k-=step;y--;if(y<=c.ano)break;out.push([`${y} · Revisión`,`${num(k)} km · servicio oficial`]);}
  if(age>=4)out.push([`${c.ano+4} · ITV`,'Favorable, sin defectos']);
  out.push([`${c.ano} · Primera matriculación`,'Matriculado en España · libro de mantenimiento completo']);
  return out;
}
ACT['informe']=()=>{const c=Ficha.car;openModal(`<h2 style="font-size:30px">Informe de 150 puntos</h2><p class="mut">${esc(c.nombre)} · ${c.ano} · ${num(c.km)} km</p>
  ${['Motor y transmisión','Frenos y suspensión','Electrónica y luces','Carrocería y pintura','Interior y tapicería','Neumáticos y llantas'].map((s,i)=>`<div class="skill"><i>✅</i><div><b>${s}</b><small>${[25,22,28,30,27,18][i]} puntos revisados · ${i===5?'desgaste ' + (100-c.cond['Neumáticos'])+' %':'sin defectos'}</small></div></div>`).join('')}
  <p class="mut" style="font-size:12.5px">Ejemplo. En la versión real se adjunta el PDF firmado con las fotos.</p>`);};
ACT['reserve']=()=>{const c=Ficha.car;openModal(`<h2 style="font-size:30px">Resérvalo ahora</h2><p class="mut">Pagas una señal de 300 € y lo apartamos para ti 72 horas. Si al verlo no te convence, te la devolvemos entera.</p>
  <div class="found"><img src="${c.img}" style="width:90px;height:58px;object-fit:cover;border-radius:10px" alt=""><div><b>${esc(c.nombre)}</b><br><small class="mut">${eur(c.precio)} · se descuentan los 300 €</small></div></div>
  <form id="resForm"><div class="field"><label>Nombre</label><input name="n" required placeholder="Tu nombre"></div><div class="field"><label>Teléfono</label><input name="t" required inputmode="tel" placeholder="600 000 000"></div>
  <p class="mut" style="font-size:12.5px">En la web real aquí se paga con tarjeta o Bizum. En esta demo no se cobra nada.</p><button class="btn btn-acc" style="width:100%">Reservar (demo, sin pago)</button></form>`);};
document.addEventListener('submit',e=>{if(e.target.id!=='resForm')return;e.preventDefault();const f=new FormData(e.target),c=Ficha.car;
  DB.estadoCoche[c.id]='reservado';
  DB.leads.unshift({id:nid(),nom:f.get('n'),tel:f.get('t'),car:c.id,src:'web',col:'negociacion',at:Date.now(),asig:'Javier',score:3,msg:'Reserva con señal de 300 € (72 h).',nuevo:true});
  boEvent({feed:{ico:'€',t:`${f.get('n')} ha reservado el ${c.nombre} con señal`},notif:{t:`Coche reservado: ${c.nombre}`,s:f.get('n')+' · señal 300 €'},go:'stock'});
  closeModal();toast('✅ ¡Reservado! Te lo apartamos 72 horas.');renderGrid();Ficha.open(c.id);});
ACT['chat-car']=()=>IA.open({car:Ficha.car});

/* ---------- galería, recorrido, 360°, motor ---------- */
function initGallery(c,tab0){
  let gi=0,light='dia',tab='fotos',media=null;
  const pane=$('#fPane');
  const kill=()=>{if(media){media.destroy();media=null;}};
  Ficha.cleanup.push(kill);
  function showFotos(){
    pane.className='f-pane light-'+light;
    pane.innerHTML=`<img class="gal-main" id="galMain" src="${c.fotos[gi]}" alt="${esc(c.nombre)}">
      ${c.fotos.length>1?`<button class="gal-arrow l" data-g="-1">‹</button><button class="gal-arrow r" data-g="1">›</button><div class="gal-count">${gi+1} / ${c.fotos.length}</div>`:''}
      <div class="gal-light"><button class="pbtn ${light==='dia'?'on':''}" data-l="dia">☀ Día</button><button class="pbtn ${light==='tarde'?'on':''}" data-l="tarde">🌇 Atardecer</button><button class="pbtn ${light==='noche'?'on':''}" data-l="noche">🌙 Noche</button></div>`;
    $$('#galThumbs img').forEach((im,k)=>im.classList.toggle('on',k===gi));
    const t=$('#galThumbs img.on');if(t)t.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'});
  }
  function go(d){gi=(gi+d+c.fotos.length)%c.fotos.length;if(tab!=='fotos')setTab('fotos');else showFotos();}
  const TOUR=[
    {x:36,y:31,pic:'14',t:'Cuadro de instrumentos',d:'Cuentarrevoluciones central con pantallas a los lados.'},
    {x:57,y:25,pic:'11',t:'Sport Chrono',d:'Cronómetro y selector de modos: Normal, Sport y Sport Plus.'},
    {x:64,y:37,pic:'05',t:'Pantalla con cámara 360°',d:'Aparcamiento asistido delante y detrás, y vista de pájaro.'},
    {x:42,y:46,pic:'11',t:'Volante deportivo',d:'Con levas para el cambio PDK y mandos multifunción.'},
    {x:70,y:52,pic:'19',t:'Cambio PDK',d:'Doble embrague, con los mandos de suspensión y escape.'},
    {x:93,y:64,pic:'21',t:'Asientos deportivos',d:'Calefactables, en piel y tela, con reglaje eléctrico.'}];
  function showTour(i=0){
    const p=TOUR[i];pane.className='f-pane';
    pane.innerHTML=`<div class="tour-wrap"><img src="assets/fotos/macan-20.jpg" alt="Puesto de conducción">${TOUR.map((h,k)=>`<button class="hs ${k===i?'on':''}" style="left:${h.x}%;top:${h.y}%" data-h="${k}">${k+1}</button>`).join('')}
      <div class="tour-card glass"><b>${k1(i)}. ${esc(p.t)}</b><p>${esc(p.d)}</p><img src="assets/fotos/macan-${p.pic}.jpg" alt="" style="margin-top:10px;border-radius:10px;width:100%;height:96px;object-fit:cover"></div></div>`;
  }
  const k1=i=>i+1;
  function setTab(t){
    kill();tab=t;$$('#fTabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));
    pane.classList.toggle('tall-m',t==='motor');$('.f-media').classList.toggle('no-eng',t==='motor'||t==='spin');
    if(t==='fotos')showFotos();
    else if(t==='tour')showTour(0);
    else if(t==='int'){pane.className='f-pane';pane.innerHTML=`<div class="pano-wrap"><canvas></canvas><div class="pano-load"><div style="display:flex;flex-direction:column;align-items:center;gap:12px"><div class="spinner"></div>Cargando el interior 360°…</div></div>
      <div class="pano-ui"><button class="pbtn" data-p="auto">⏸ Giro automático</button><button class="pbtn" data-p="fs">⛶ Pantalla completa</button><div class="pano-tag">${c.tour?'Interior de muestra':'Interior de muestra (otro coche)'}: con cámara 360°, cada coche lleva el suyo.</div></div></div>`;media=Pano.mount($('.pano-wrap',pane));}
    else if(t==='motor'){pane.className='f-pane tall-m';media=Engine.mount(pane,c);}
    else if(t==='spin'){pane.className='f-pane f-spin';pane.innerHTML=`<div class="f-spin-host"></div><div class="f-spin-bar" id="fPaint"></div><div class="f-spin-hint">👆 Arrastra para darle la vuelta</div>`;
      const pv=Showroom.PK?Showroom.PK.value:{color:null,finish:'metal',idx:0};
      media=CarSpin.mount($('.f-spin-host',pane),{start:1,hot:Showroom.HOT||[],color:pv.color,finish:pv.finish});
      const m2=media;CarSpin.picker($('#fPaint',pane),{small:true,note:false,color:pv.idx,finish:pv.finish,onChange(p){m2.set({color:p.color,finish:p.finish});window.logAct&&logAct('pintar',c.id,p.name);}});}
  }
  $('#fTabs').onclick=e=>{const b=e.target.closest('button');if(b)setTab(b.dataset.t);};
  pane.onclick=e=>{
    const g=e.target.closest('[data-g]');if(g){go(+g.dataset.g);return;}
    const l=e.target.closest('[data-l]');if(l){light=l.dataset.l;showFotos();return;}
    const h=e.target.closest('[data-h]');if(h){showTour(+h.dataset.h);return;}
  };
  $('.f-eng').onclick=()=>setTab('motor');
  $('#galThumbs').onclick=e=>{const im=e.target.closest('img');if(im){gi=+im.dataset.i;if(tab!=='fotos')setTab('fotos');else showFotos();}};
  /* deslizar con el dedo */
  let sx=null;pane.addEventListener('pointerdown',e=>{if(tab==='fotos')sx=e.clientX;});pane.addEventListener('pointerup',e=>{if(sx!==null&&Math.abs(e.clientX-sx)>50)go(e.clientX<sx?1:-1);sx=null;});
  const key=e=>{if(!Ficha.car||tab!=='fotos'||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1);};
  document.addEventListener('keydown',key);Ficha.cleanup.push(()=>document.removeEventListener('keydown',key));
  setTab(tab0||'fotos');
}

/* visor 360° con WebGL propio */
const Pano=(()=>{
  let srcP=null;
  function getSrc(maxTex){
    return srcP||(srcP=loadScript('assets/lib/media.js').then(async()=>{const img=new Image();img.src=DC_MEDIA.pano;await img.decode();
      const W=Math.min(img.naturalWidth,maxTex,matchMedia('(pointer:coarse)').matches?4096:8192);
      if(W<img.naturalWidth){const cv=document.createElement('canvas');cv.width=W;cv.height=W/2;cv.getContext('2d').drawImage(img,0,0,W,W/2);return cv;}return img;}));
  }
  const VS='attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.0,1.0);}';
  const FS=`precision highp float;uniform sampler2D t;uniform float yaw,pitch,tf,asp;varying vec2 v;
  void main(){vec3 d=normalize(vec3(v.x*tf*asp,v.y*tf,-1.0));float cp=cos(pitch),sp=sin(pitch);d=vec3(d.x,d.y*cp-d.z*sp,d.y*sp+d.z*cp);
  float cy=cos(yaw),sy=sin(yaw);d=vec3(d.x*cy-d.z*sy,d.y,d.x*sy+d.z*cy);float uu=atan(d.x,-d.z)/6.2831853+0.5;float vv=acos(clamp(d.y,-1.0,1.0))/3.1415927;gl_FragColor=texture2D(t,vec2(uu,vv));}`;
  function mount(wrap){
    const canvas=$('canvas',wrap);const gl=canvas.getContext('webgl',{antialias:false});let alive=true,yaw=0.35,pitch=-0.12,fov=78*Math.PI/180,auto=true,last=0,u={};
    if(!gl){$('.pano-load',wrap).textContent='Tu navegador no puede mostrar la vista 360°.';return {destroy(){}};}
    const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o;};
    getSrc(gl.getParameter(gl.MAX_TEXTURE_SIZE)).then(src=>{
      if(!alive)return;
      const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
      const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
      const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
      ['yaw','pitch','tf','asp'].forEach(k=>u[k]=gl.getUniformLocation(pr,k));
      const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      $('.pano-load',wrap)?.remove();requestAnimationFrame(loop);
    }).catch(err=>{const l=$('.pano-load',wrap);if(l)l.textContent='No se pudo cargar la vista 360°: '+err.message;});
    function loop(t){if(!alive||!canvas.isConnected)return;const dt=Math.min(.05,(t-last)/1000||0);last=t;if(auto)yaw+=dt*.12;
      const dpr=Math.min(devicePixelRatio||1,2),w=canvas.clientWidth*dpr|0,h=canvas.clientHeight*dpr|0;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}gl.viewport(0,0,w,h);
      gl.uniform1f(u.yaw,yaw);gl.uniform1f(u.pitch,pitch);gl.uniform1f(u.tf,Math.tan(fov/2));gl.uniform1f(u.asp,w/h);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);requestAnimationFrame(loop);}
    const setAuto=a=>{auto=a;const b=$('[data-p=auto]',wrap);if(b)b.textContent=a?'⏸ Giro automático':'▶ Giro automático';};
    const pts=new Map();let ld=0;
    wrap.addEventListener('pointerdown',e=>{if(e.target.closest('.pano-ui'))return;wrap.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});setAuto(false);});
    wrap.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const p=pts.get(e.pointerId);if(pts.size===1){const k=fov/wrap.clientHeight;yaw-=(e.clientX-p.x)*k;pitch=clamp(pitch+(e.clientY-p.y)*k,-1.45,1.45);}p.x=e.clientX;p.y=e.clientY;
      if(pts.size===2){const [a,b]=[...pts.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);if(ld)fov=clamp(fov+(ld-d)*.004,.6,1.83);ld=d;}});
    const up=e=>{pts.delete(e.pointerId);if(pts.size<2)ld=0;};wrap.addEventListener('pointerup',up);wrap.addEventListener('pointercancel',up);
    wrap.addEventListener('wheel',e=>{e.preventDefault();fov=clamp(fov+e.deltaY*.0012,.6,1.83);setAuto(false);},{passive:false});
    wrap.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;if(b.dataset.p==='auto')setAuto(!auto);else{document.fullscreenElement?document.exitFullscreen():wrap.requestFullscreen?.();}});
    return {destroy(){alive=false;gl.getExtension('WEBGL_lose_context')?.loseContext();}};
  }
  return {mount};
})();

/* cuentarrevoluciones / velocímetro */
function makeGauge(svg,o){
  const cx=150,cy=150,R=118,A0=-210,A1=30;const ang=r=>A0+(A1-A0)*Math.min(r,o.max)/o.max;const pt=(a,r)=>[cx+r*Math.cos(a*Math.PI/180),cy+r*Math.sin(a*Math.PI/180)];
  let h=`<defs><radialGradient id="gg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#16171b"/><stop offset="1" stop-color="#070708"/></radialGradient></defs><circle cx="150" cy="150" r="142" fill="url(#gg)" stroke="#2a2a31" stroke-width="2"/>`;
  if(o.red<o.max){const [x0,y0]=pt(ang(o.red),R),[x1,y1]=pt(ang(o.max),R);h+=`<path d="M${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1}" fill="none" stroke="#c8242b" stroke-width="10"/>`;}
  for(let r=0;r<=o.max;r+=o.minor){const major=r%o.step===0;const a=ang(r);const [x0,y0]=pt(a,R-(major?16:8)),[x1,y1]=pt(a,R+4);h+=`<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${r>=o.red?'#ff5a5f':'#ddd'}" stroke-width="${major?3:1.3}"/>`;if(major){const [tx,ty]=pt(a,R-34);h+=`<text x="${tx}" y="${ty+7}" fill="#eee" font-size="19" font-family="Bahnschrift,Arial Narrow,sans-serif" text-anchor="middle">${r/o.div}</text>`;}}
  h+=`<text x="150" y="112" fill="#888" font-size="11" text-anchor="middle" font-family="system-ui">${o.label}</text><text class="gT" x="150" y="214" fill="#fff" font-size="30" font-weight="700" text-anchor="middle" font-family="Bahnschrift,Arial Narrow,sans-serif">0</text><text x="150" y="234" fill="#888" font-size="11" text-anchor="middle" font-family="system-ui">${o.unit}</text>
  <g class="gN"><line x1="150" y1="150" x2="150" y2="${150-R+12}" stroke="#ff3b30" stroke-width="4" stroke-linecap="round"/><line x1="150" y1="150" x2="150" y2="172" stroke="#ff3b30" stroke-width="6" stroke-linecap="round"/></g><circle cx="150" cy="150" r="11" fill="#222" stroke="#555"/>`;
  svg.innerHTML=h;const n=$('.gN',svg),t=$('.gT',svg);let shown=-1;
  return {set(r){r=Math.max(0,r);n.setAttribute('transform',`rotate(${ang(r)+90} 150 150)`);const v=Math.round(r/o.round)*o.round;if(v!==shown){shown=v;t.textContent=v;}}};
}

/* motor: sonido real (gasolina) o sintetizado (eléctrico) */
const Engine=(()=>{
  let ctx,master,filt,bufs=null,loading=null;
  const b2a=u=>{const s=atob(u.slice(u.indexOf(',')+1));const a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a.buffer;};
  function ensureCtx(){if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=.9;filt=ctx.createBiquadFilter();filt.type='lowpass';filt.frequency.value=18000;filt.Q.value=.4;master.connect(filt);filt.connect(ctx.destination);}if(ctx.state==='suspended')ctx.resume();}
  function loadBufs(){return loading||(loading=loadScript('assets/lib/media.js').then(async()=>{const o={};for(const k of ['arranque','bucle','aceleron'])o[k]=await new Promise((res,rej)=>ctx.decodeAudioData(b2a(DC_MEDIA[k]),res,rej));bufs=o;}));}
  const CURVE=[[0.30,0],[0.36,1300],[0.9,1000],[6.6,950],[7.4,800],[13.9,800],[14.15,800],[14.45,1100],[15.0,820],[15.45,860],[16.15,1320],[16.7,830],[17.2,800]];
  const interp=t=>{if(t<=CURVE[0][0])return CURVE[0][1];for(let i=1;i<CURVE.length;i++){const [t1,r1]=CURVE[i],[t0,r0]=CURVE[i-1];if(t<=t1)return r0+(r1-r0)*(t-t0)/(t1-t0);}return 800;};
  function mount(pane,c){
    const ev=!!c.ev;
    pane.innerHTML=`<div class="eng"><div class="eng-gauge"><svg viewBox="0 0 300 300"></svg></div><div class="eng-c">
      <h3>${ev?'Sonido eléctrico':'Escucha el motor'}</h3><p>${ev?`Así suena el ${esc(c.nombre)}: casi nada. Pulsa <b>encender</b> y mantén el pedal para acelerar.`:`Pulsa <b>arrancar</b> y después mantén pulsado el pedal (o la barra espaciadora).`}</p>
      <div class="eng-btns"><button class="start-btn"><span>${ev?'Encender':'Arrancar'}</span><small>${ev?'POWER':'ENGINE START'}</small></button><button class="pedal" disabled>ACELERA</button>
      <div style="display:flex;flex-direction:column;gap:8px">${ev?'':'<button class="btn btn-dark btn-sm" data-e="blip" disabled>Acelerón real</button>'}<div class="seg seg-dark"><button data-v="fuera" class="on">Desde fuera</button><button data-v="dentro">Desde dentro</button></div></div></div>
      <div class="eng-status">${ev?'Apagado.':'Motor apagado.'}</div>
      <div class="eng-note">${c.motor==='macan'?'Sonido real de un Macan S grabado (CC BY 3.0).':ev?'Sonido generado al momento, como el que emite el coche a baja velocidad.':'En la demo suena el V6 del Macan S. En la web real, cada coche lleva su grabación.'}</div></div></div>`;
    const gauge=makeGauge($('svg',pane),ev?{max:220,red:999,step:40,minor:10,div:1,label:'velocidad',unit:'km/h',round:1}:{max:7000,red:6500,step:1000,minor:250,div:1000,label:'x1000 /min',unit:'rpm',round:10});
    const startB=$('.start-btn',pane),ped=$('.pedal',pane),blipB=$('[data-e=blip]',pane),stat=$('.eng-status',pane);
    let state='off',val=0,thr=false,loopSrc=null,loopG=null,shots=[],curve=null,last=0,alive=true,oscs=null,view='fuera';
    const status=t=>stat.textContent=t;
    function ui(){const run=state!=='off';startB.classList.toggle('run',run);startB.firstElementChild.textContent=run?'Apagar':(ev?'Encender':'Arrancar');ped.disabled=state!=='idle';if(blipB)blipB.disabled=state!=='idle';if(state!=='idle')ped.classList.remove('press');}
    function kill(f=.35){if(!ctx)return;const now=ctx.currentTime;if(loopG){loopG.gain.cancelScheduledValues(now);loopG.gain.setTargetAtTime(0,now,f/4);}shots.forEach(s=>{try{s.stop(now+f);}catch(e){}});if(loopSrc)try{loopSrc.stop(now+f);}catch(e){}
      if(oscs){oscs.g.gain.setTargetAtTime(0,now,.08);const o=oscs;setTimeout(()=>{o.list.forEach(x=>{try{x.stop();}catch(e){}});},400);}loopSrc=loopG=oscs=null;shots=[];curve=null;}
    function shot(buf,when,g){const s=ctx.createBufferSource();s.buffer=buf;s.connect(g);s.start(when);shots.push(s);return s;}
    async function start(){
      ensureCtx();
      if(ev){const now=ctx.currentTime;[523.25,783.99].forEach((f,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,now+i*.12);g.gain.linearRampToValueAtTime(.18,now+i*.12+.02);g.gain.exponentialRampToValueAtTime(.001,now+i*.12+.6);o.connect(g);g.connect(master);o.start(now+i*.12);o.stop(now+i*.12+.7);});
        const g=ctx.createGain();g.gain.value=0;g.connect(master);const o1=ctx.createOscillator(),o2=ctx.createOscillator(),o3=ctx.createOscillator();o1.type='sine';o2.type='triangle';o3.type='sine';const g2=ctx.createGain(),g3=ctx.createGain();g2.gain.value=.25;g3.gain.value=.12;
        o1.connect(g);o2.connect(g2);g2.connect(g);o3.connect(g3);g3.connect(g);[o1,o2,o3].forEach(o=>o.start());oscs={g,o1,o2,o3,list:[o1,o2,o3]};state='idle';val=0;ui();status('Listo. Mantén el pedal para acelerar.');return;}
      status('Cargando el sonido…');try{await loadBufs();}catch(e){status('No se pudo cargar el sonido.');return;}if(!alive)return;
      const t0=ctx.currentTime+.06;const g=ctx.createGain();g.connect(master);shot(bufs.arranque,t0,g);
      loopG=ctx.createGain();loopG.connect(master);loopSrc=ctx.createBufferSource();loopSrc.buffer=bufs.bucle;loopSrc.loop=true;loopSrc.connect(loopG);loopSrc.start(t0+bufs.arranque.duration);
      curve={t0,off:.3,until:t0+bufs.arranque.duration};state='starting';ui();status('Arrancando… en frío sube de vueltas y luego se estabiliza.');
    }
    function stop(){kill(.4);state='off';thr=false;ui();status(ev?'Apagado.':'Motor apagado.');}
    function blip(){if(state!=='idle'||ev)return;const now=ctx.currentTime,t0=now+.04,d=bufs.aceleron.duration;loopSrc.playbackRate.setTargetAtTime(1,now,.02);loopG.gain.cancelScheduledValues(now);loopG.gain.setTargetAtTime(0,t0,.03);loopG.gain.setTargetAtTime(1,t0+d-.25,.06);const g=ctx.createGain();g.connect(master);shot(bufs.aceleron,t0,g);curve={t0,off:13.9,until:t0+d-.15};state='blip';thr=false;ui();status('Acelerón real grabado.');}
    function setThr(on){if(state!=='idle'){thr=false;return;}thr=on;ped.classList.toggle('press',on);}
    function setView(v){view=v;$$('[data-v]',pane).forEach(b=>b.classList.toggle('on',b.dataset.v===v));if(!ctx)return;const now=ctx.currentTime;filt.frequency.setTargetAtTime(v==='dentro'?620:18000,now,.08);master.gain.setTargetAtTime(v==='dentro'?1.15:.9,now,.08);}
    function tick(t){
      if(!alive||!pane.isConnected){alive=false;kill(.1);return;}
      const dt=Math.min(.05,(t-last)/1000||0);last=t;
      if(ctx&&state!=='off'){const now=ctx.currentTime;
        if(ev&&oscs){const target=thr?200:0;val+=clamp(target-val,-(thr?1:60)*dt*(thr?45:1),(thr?45:0)*dt);if(!thr)val=Math.max(0,val-55*dt);
          const f=95+val*5.2;oscs.o1.frequency.setTargetAtTime(f,now,.05);oscs.o2.frequency.setTargetAtTime(f*1.503,now,.05);oscs.o3.frequency.setTargetAtTime(f*2.71,now,.05);oscs.g.gain.setTargetAtTime(.02+Math.min(.16,val/900),now,.08);}
        else if(curve){val=interp(curve.off+(now-curve.t0));if(now>=curve.until){curve=null;state='idle';ui();status('Al ralentí. Mantén pulsado el pedal para acelerar.');}}
        else if(state==='idle'&&loopSrc){const target=thr?2400:800,rate=thr?1900:1500;val+=clamp(target-val,-rate*dt,rate*dt);loopSrc.playbackRate.setTargetAtTime(val/800,now,.035);loopG.gain.setTargetAtTime(1+.55*(val-800)/1600,now,.05);}
      }else val=Math.max(0,val-(ev?120:2500)*dt);
      gauge.set(val+(!ev&&state==='idle'&&!thr?Math.sin(t/90)*12:0));requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    startB.onclick=()=>{if(state==='off'){logAct('motor',c.id);start();}else stop();};
    ped.addEventListener('pointerdown',e=>{e.preventDefault();ped.setPointerCapture(e.pointerId);setThr(true);});
    ['pointerup','pointercancel','pointerleave'].forEach(x=>ped.addEventListener(x,()=>setThr(false)));ped.addEventListener('contextmenu',e=>e.preventDefault());
    if(blipB)blipB.onclick=blip;
    $$('[data-v]',pane).forEach(b=>b.onclick=()=>setView(b.dataset.v));
    const kd=e=>{if(e.code==='Space'&&state==='idle'&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();if(!e.repeat)setThr(true);}};
    const ku=e=>{if(e.code==='Space'){setThr(false);}};
    document.addEventListener('keydown',kd);document.addEventListener('keyup',ku);
    return {destroy(){alive=false;kill(.15);if(ctx)setView('fuera');document.removeEventListener('keydown',kd);document.removeEventListener('keyup',ku);}};
  }
  return {mount};
})();

/* ---------- financiación ---------- */
const FIN={ent:0,n:96};
function initFinance(c){
  FIN.ent=Math.round(c.precio*.1/500)*500;
  const el=$('#fFin');
  el.innerHTML=`<h3>Calcula tu cuota</h3>
    <div class="field"><label>Entrada: <b id="finEntT" style="color:#fff"></b></label><input type="range" id="finEnt" min="0" max="${Math.round(c.precio*.5/500)*500}" step="500" value="${FIN.ent}"></div>
    <div class="field"><label>Plazo</label><div class="plazos" id="finN">${[36,48,60,72,84,96].map(n=>`<button data-n="${n}" class="${n===FIN.n?'on':''}">${n} meses</button>`).join('')}</div></div>
    <div class="fin-out"><div><small class="mut">Tu cuota</small><br><b id="finQ"></b><span class="mut">/mes</span></div><button class="btn btn-acc btn-sm" data-act="fin-req">Pedir estudio gratis</button></div>
    <div class="fin-break" id="finBreak"></div>`;
  const upd=()=>{const q=cuota(c.precio,FIN.n,FIN.ent);$('#finEntT').textContent=eur(FIN.ent);$('#finQ').textContent=eur(q);
    $('#finBreak').innerHTML=`<span>Importe financiado</span><span>${eur(c.precio-FIN.ent)}</span><span>TIN · TAE</span><span>${String(TIN).replace('.',',')} % · ${tae(FIN.n).toFixed(2).replace('.',',')} %</span><span>Total a plazos</span><span>${eur(q*FIN.n+FIN.ent)}</span>`;
    Bus.emit('fin:changed',q);};
  $('#finEnt').oninput=e=>{FIN.ent=+e.target.value;upd();};
  $('#finN').onclick=e=>{const b=e.target.closest('button');if(!b)return;FIN.n=+b.dataset.n;$$('#finN button').forEach(x=>x.classList.toggle('on',x===b));upd();};
  upd();
}
ACT['fin-req']=()=>{const c=Ficha.car;const q=cuota(c.precio,FIN.n,FIN.ent);openModal(`<h2 style="font-size:30px">Estudio de financiación</h2><p class="mut">${esc(c.nombre)} · entrada ${eur(FIN.ent)} · ${FIN.n} meses · <b style="color:#fff">${eur(q)}/mes</b></p>
  <form id="finForm" style="margin-top:14px"><div class="field"><label>Nombre</label><input name="n" required></div><div class="field"><label>Teléfono</label><input name="t" required inputmode="tel"></div>
  <div class="field"><label>Situación laboral</label><select name="s"><option>Cuenta ajena (fijo)</option><option>Cuenta ajena (temporal)</option><option>Autónomo</option><option>Pensionista</option></select></div>
  <button class="btn btn-acc" style="width:100%">Enviar (respuesta en 24 h)</button></form>`);};
document.addEventListener('submit',e=>{if(e.target.id!=='finForm')return;e.preventDefault();const f=new FormData(e.target),c=Ficha.car;const q=cuota(c.precio,FIN.n,FIN.ent);
  DB.leads.unshift({id:nid(),nom:f.get('n'),tel:f.get('t'),car:c.id,src:'web',col:'nuevo',at:Date.now(),asig:null,score:3,msg:`Pide financiación: ${eur(FIN.ent)} de entrada, ${FIN.n} meses (${eur(q)}/mes). ${f.get('s')}.`,nuevo:true});
  boEvent({feed:{ico:'€',t:`${f.get('n')} pide financiación del ${c.nombre}`},notif:{t:'Solicitud de financiación',s:`${f.get('n')} · ${c.nombre} · ${eur(q)}/mes`},go:'leads'});
  closeModal();toast('✅ Recibido. Te llamamos en menos de 24 h.');});

/* ---------- coste real al mes ---------- */
let costUpd=null;Bus.on('fin:changed',()=>costUpd&&costUpd());
function initCost(c){
  const el=$('#fCost');let kmMes=1200;
  el.innerHTML=`<h3>¿Cuánto te costará al mes?</h3><div class="field"><label>Kilómetros al mes: <b id="cKmT" style="color:#fff"></b></label><input type="range" id="cKm" min="300" max="3000" step="100" value="${kmMes}"></div><div id="cRows"></div><p class="mut" style="font-size:12.5px;margin:10px 0 0" id="cNote"></p>`;
  const per100=c.ev?c.cons*.15:c.phev?1.8*1.62+10*.15:c.cons*(c.comb==='Diésel'?1.52:1.62);
  const upd=()=>{const q=cuota(c.precio,FIN.n,FIN.ent);const en=kmMes/100*per100;const seg=c.precio*.021/12+22;const man=c.ev?14:c.precio>45000?48:34;
    $('#cKmT').textContent=num(kmMes)+' km';
    $('#cRows').innerHTML=[['Cuota',q],[c.ev?'Electricidad (carga en casa)':'Combustible',en],['Seguro a todo riesgo (estimado)',seg],['Mantenimiento',man]].map(r=>`<div class="cost-row"><span>${r[0]}</span><span>${eur(r[1])}</span></div>`).join('')+`<div class="cost-row"><span>Total al mes</span><span style="color:var(--acc2)">${eur(q+en+seg+man)}</span></div>`;
    const ref=kmMes/100*6.5*1.62;$('#cNote').textContent=c.ev||c.phev?`Frente a un coche de gasolina medio, ahorras unos ${eur(ref-en)} al mes en combustible.`:'Estimación con precios medios de combustible en España.';};
  $('#cKm').oninput=e=>{kmMes=+e.target.value;upd();};
  costUpd=upd;Ficha.cleanup.push(()=>{costUpd=null;});upd();
}

/* ---------- garaje ---------- */
function initGarage(c){
  const el=$('#fGarage');let gw=320,gl=520;
  el.innerHTML=`<div class="garage-in"><div class="field"><label>Ancho de tu plaza (cm)</label><input type="number" id="gW" value="${gw}" min="150" max="500"></div><div class="field"><label>Largo (cm)</label><input type="number" id="gL" value="${gl}" min="300" max="800"></div></div><div id="gSvg"></div><div id="gRes"></div>`;
  const draw=()=>{
    const cl=c.largo/10,cw=c.ancho/10,ce=c.anchoE/10;const W=420,H=260,pad=22;const s=Math.min((W-pad*2)/Math.max(gl,cl),(H-pad*2)/Math.max(gw,ce));
    const gx=(W-gl*s)/2,gy=(H-gw*s)/2;const cx=(W-cl*s)/2,cy=(H-cw*s)/2;const lat=(gw-cw)/2,lon=gl-cl;
    const doorL=c.plazas<=4?115:100,hingeX=cx+cl*s*.33;const room=Math.max(0,lat-4);const ang=Math.min(70,Math.asin(Math.min(1,room/doorL))*180/Math.PI);
    const dx=hingeX+Math.cos(ang*Math.PI/180)*doorL*s*-1*0+Math.cos(ang*Math.PI/180)*doorL*s,dy=cy-Math.sin(ang*Math.PI/180)*doorL*s;
    const okc=lat>=60&&lon>=40?'#2ed47a':lat>=35&&lon>=20?'#ffb020':'#ff4d5e';
    $('#gSvg').innerHTML=`<svg viewBox="0 0 ${W} ${H}"><defs><pattern id="hatch" width="8" height="8" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><line x1="0" y1="0" x2="0" y2="8" stroke="rgba(255,255,255,.08)" stroke-width="3"/></pattern></defs>
      <rect x="${gx}" y="${gy}" width="${gl*s}" height="${gw*s}" fill="url(#hatch)" stroke="${okc}" stroke-width="2" stroke-dasharray="6 5" rx="4"/>
      <rect x="${cx}" y="${cy}" width="${cl*s}" height="${cw*s}" rx="${cw*s*.28}" fill="#2a2f3a" stroke="#cfd3da" stroke-width="1.5"/>
      <rect x="${cx+cl*s*.3}" y="${cy+cw*s*.12}" width="${cl*s*.42}" height="${cw*s*.76}" rx="${cw*s*.18}" fill="#11141a"/>
      <rect x="${cx+cl*s*.27}" y="${cy-(ce-cw)/2*s}" width="${5}" height="${(ce-cw)/2*s}" fill="#cfd3da"/><rect x="${cx+cl*s*.27}" y="${cy+cw*s}" width="5" height="${(ce-cw)/2*s}" fill="#cfd3da"/>
      <line x1="${hingeX}" y1="${cy}" x2="${dx}" y2="${dy}" stroke="${okc}" stroke-width="3" stroke-linecap="round"/>
      <path d="M ${hingeX+doorL*s} ${cy} A ${doorL*s} ${doorL*s} 0 0 0 ${dx} ${dy}" fill="none" stroke="${okc}" stroke-opacity=".5" stroke-dasharray="3 3"/>
      <text x="${cx+cl*s+6}" y="${H/2+4}" fill="#9aa1ad" font-size="11">${lon>=0?Math.round(lon)+' cm':''}</text>
      <text x="${gx+6}" y="${gy-7}" fill="#9aa1ad" font-size="11">${Math.round(Math.max(lat,0))} cm a cada lado · puerta a ${Math.round(ang)}°</text>
      <text x="${cx+cl*s/2}" y="${cy+cw*s/2+4}" fill="#9aa1ad" font-size="10" text-anchor="middle">${esc(c.modelo)}</text></svg>`;
    let cls,txt;
    if(gw<cw||gl<cl){cls='g-bad';txt=`No cabe: el coche mide ${num(c.largo)} × ${num(c.ancho)} mm.`;}
    else if(lat>=60&&lon>=40){cls='g-ok';txt=`✅ Cabe de sobra. Te quedan ${Math.round(lat)} cm a cada lado para abrir las puertas y ${Math.round(lon)} cm de largo.`;}
    else if(lat>=35&&lon>=20){cls='g-warn';txt=`⚠ Cabe, pero justo: ${Math.round(lat)} cm por lado. Con los espejos abiertos mide ${num(c.anchoE)} mm.`;}
    else{cls='g-bad';txt=`Cabe, pero no podrás abrir bien las puertas: solo ${Math.round(Math.max(lat,0))} cm por lado${lon<20?' y muy poco margen de largo':''}.`;}
    $('#gRes').innerHTML=`<div class="g-res ${cls}">${txt}</div>`;
  };
  $('#gW').oninput=e=>{gw=clamp(+e.target.value||0,100,600);draw();};$('#gL').oninput=e=>{gl=clamp(+e.target.value||0,200,900);draw();};draw();
}

/* ---------- ¿te cabe tu vida? ---------- */
const FIT_IT=[['cabina','🧳','Maleta de cabina',40],['maleta','🧳','Maleta grande',90],['carrito','👶','Carrito de bebé',110],['perro','🐕','Perro con transportín',125],['golf','⛳','Bolsa de golf',140],['bici','🚲','Bicicleta',320]];
function fitCap(c,n){const ab=c.plazas>=4;return n<=2&&ab?{l:Math.round(c.maletero*2.9),how:'con los asientos de atrás abatidos'}:n<=3&&ab?{l:Math.round(c.maletero*1.55),how:'abatiendo un asiento de atrás'}:{l:c.maletero,how:'con todos los asientos en su sitio'};}
function initFit(c){
  const el=$('#fFit');const st={n:Math.min(4,c.plazas),it:{cabina:2,maleta:1,carrito:0,perro:0,golf:0,bici:0}};
  const draw=()=>{
    const cap=fitCap(c,st.n);const used=FIT_IT.reduce((a,[k,,,v])=>a+st.it[k]*v,0);const pct=used/cap.l;const fits=pct<=1;
    const seats=Array.from({length:c.plazas},(_,i)=>`<i class="${i<st.n?'on':''}">${i<st.n?(i===0?'🧑':'🙂'):''}</i>`);
    const alt=fits?[]:CARS.filter(x=>x.id!==c.id&&x.plazas>=st.n&&used<=fitCap(x,st.n).l).sort((a,b)=>a.precio-b.precio).slice(0,3);
    el.innerHTML=`<div class="fit-grid">
      <div><label class="fit-l">¿Cuántos vais?</label><div class="fit-seats"><div class="fs-car"><div>${seats.slice(0,2).join('')}</div><div>${seats.slice(2).join('')}</div></div>
        <div class="fit-n"><button data-fn="-1" aria-label="Uno menos">−</button><b>${st.n} ${st.n===1?'persona':'personas'}</b><button data-fn="1" aria-label="Uno más">+</button></div></div>
        <label class="fit-l" style="margin-top:18px">¿Qué lleváis?</label>
        <div class="fit-items">${FIT_IT.map(([k,ic,t])=>`<div class="fit-it ${st.it[k]?'on':''}"><span>${ic}</span><small>${t}</small><div><button data-fi="${k}" data-d="-1" aria-label="Quitar ${t}">−</button><b>${st.it[k]}</b><button data-fi="${k}" data-d="1" aria-label="Añadir ${t}">+</button></div></div>`).join('')}</div></div>
      <div class="fit-out"><div class="fit-trunk"><div class="ft-fill ${fits?'':'over'}" style="height:${Math.min(100,pct*100).toFixed(1)}%"></div>
          <div class="ft-items">${FIT_IT.flatMap(([k,ic,,v])=>Array.from({length:st.it[k]},()=>`<span style="flex-basis:${Math.max(18,Math.min(100,v/cap.l*100*2.2)).toFixed(0)}%">${ic}</span>`)).join('')}</div>
          <div class="ft-pct">${Math.round(pct*100)} %</div><div class="ft-cap">Maletero ${cap.how.replace('con ','').replace('abatiendo','abatiendo')}</div></div>
        <div class="fit-res ${fits?(pct>.85?'warn':'ok'):'bad'}">${fits?(pct>.85?`⚠ Cabe, pero justo: ${num(used)} de ${num(cap.l)} litros ${cap.how}.`:`✅ Cabe todo: ${num(used)} de ${num(cap.l)} litros ${cap.how}. Aún te sobran ${num(cap.l-used)} l.`):`✖ No cabe: necesitas ${num(used)} litros y aquí hay ${num(cap.l)} ${cap.how}.`}</div>
        ${alt.length?`<div class="fit-alt"><small>En estos sí cabe:</small>${alt.map(x=>`<button class="sim-chip" data-act="open-car" data-id="${x.id}"><img src="${x.img}" alt="">${esc(x.nombre)}</button>`).join('')}</div>`:''}
        <small class="mut">Maletero de ${num(c.maletero)} l · ${c.plazas} plazas.</small></div></div>`;
  };
  el.onclick=e=>{const n=e.target.closest('[data-fn]');if(n){st.n=clamp(st.n+ +n.dataset.fn,1,c.plazas);draw();return;}const it=e.target.closest('[data-fi]');if(it){const k=it.dataset.fi;st.it[k]=clamp(st.it[k]+ +it.dataset.d,0,6);draw();}};
  draw();
}

/* ---------- ¿hasta dónde llegas? ---------- */
const TRIPS=[['Toledo',75],['Valencia',355],['Sierra Nevada',430],['Málaga',530],['Barcelona',620],['Lisboa',640]];
function initTrip(c){
  const el=$('#fTrip');const st={i:1,vuelta:false};
  const ev=!!c.ev,tank=c.tipo==='Compacto'?50:65,eprice=c.comb==='Diésel'?1.52:1.62;
  const draw=()=>{
    const km=TRIPS[st.i][1]*(st.vuelta?2:1);let range,cost,stops,stopMin;
    if(ev){range=Math.round(c.autonomia*.8);const first=Math.min(km,range);const rest=Math.max(0,km-first);stops=Math.ceil(rest/(range*.7));cost=first*c.cons/100*.15+rest*c.cons/100*.49;stopMin=25;}
    else{range=Math.round(tank/c.cons*100*.92);stops=Math.max(0,Math.ceil(km/range)-1);cost=km*c.cons/100*eprice;stopMin=8;}
    const h=km/100+stops*stopMin/60;const hh=Math.floor(h),mm=Math.round((h-hh)*60);
    const marks=Array.from({length:stops},(_,k)=>(k+1)/(stops+1));
    el.innerHTML=`<div class="trip-dest">${TRIPS.map(([n,k],i)=>`<button data-tr="${i}" class="${i===st.i?'on':''}">${n}<small>${k} km</small></button>`).join('')}</div>
      <label class="trip-v"><input type="checkbox" id="tripV" ${st.vuelta?'checked':''}> Ida y vuelta</label>
      <div class="trip-road"><div class="tr-line"><i class="tr-prog"></i></div>
        <span class="tr-a">Aquí</span><span class="tr-b">${TRIPS[st.i][0]}${st.vuelta?' y vuelta':''}</span>
        ${marks.map(m=>`<i class="tr-stop" style="left:${(m*100).toFixed(1)}%">${ev?'⚡':'⛽'}</i>`).join('')}<i class="tr-car">🚗</i></div>
      <div class="trip-out"><div><b>${num(km)} km</b><small>distancia</small></div><div><b>${eur(cost)}</b><small>${ev?'en carga':'en combustible'}</small></div><div><b>${stops?stops+' '+(stops>1?'paradas':'parada'):'Sin parar'}</b><small>${ev?'para cargar':'a repostar'}</small></div><div><b>${hh} h ${mm} min</b><small>de viaje aprox.</small></div></div>
      <p class="mut" style="font-size:12.5px;margin:12px 0 0">${ev?`Autonomía real estimada: ${num(range)} km (WLTP ${num(c.autonomia)} km). Primera carga en casa a 0,15 €/kWh y el resto en cargador rápido.`:`Con el depósito lleno haces unos ${num(range)} km (${tank} l, ${String(c.cons).replace('.',',')} l/100 km).`}</p>`;
  };
  const replay=()=>{el.classList.remove('go');void el.offsetWidth;el.classList.add('go');};
  el.onclick=e=>{const b=e.target.closest('[data-tr]');if(b){st.i=+b.dataset.tr;draw();replay();}};
  el.onchange=e=>{if(e.target.id==='tripV'){st.vuelta=e.target.checked;draw();replay();}};
  draw();
  const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){el.classList.add('go');io.disconnect();}}),{root:$('#fichaScroll'),threshold:.4});io.observe(el);Ficha.cleanup.push(()=>io.disconnect());
}

/* ---------- navegación por secciones de la ficha ---------- */
function initFNav(){
  const nav=$('#fNav'),sc=$('#fichaScroll');if(!nav)return;
  nav.onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;const el=$('#'+b.dataset.s);sc.scrollTo({top:el.offsetTop-70,behavior:'smooth'});};
  const ids=[...$$('[data-s]',nav)].map(b=>b.dataset.s);
  const on=()=>{let cur=null;ids.forEach(id=>{const el=$('#'+id);if(el&&el.offsetTop-140<=sc.scrollTop)cur=id;});$$('[data-s]',nav).forEach(b=>b.classList.toggle('on',b.dataset.s===cur));};
  sc.addEventListener('scroll',on,{passive:true});Ficha.cleanup.push(()=>sc.removeEventListener('scroll',on));on();
}

/* ---------- reservar prueba / visita ---------- */
const BK_TIPOS={prueba:['🚗','Prueba de conducción',60],visita:['👀','Verlo en persona',45],video:['📱','Videollamada',30]};
function renderBooking(el,c,{compact=false}={}){
  const days=openDays(10).filter(k=>k!==dk(new Date())||new Date().getHours()<18);
  const S={tipo:'prueba',dia:days[0],h:null};
  const busy=(k,h)=>DB.citas.some(x=>x.dia===k&&x.h===h&&x.car===c.id)||hash(c.id+k+h)%5===0||(k===dk(new Date())&&+h.split(':')[0]<=new Date().getHours());
  function draw(){
    el.innerHTML=`<div class="book"><div>
      <div class="bk-types">${Object.entries(BK_TIPOS).map(([k,v])=>`<button class="bk-type ${S.tipo===k?'on':''}" data-tp="${k}"><i>${v[0]}</i>${v[1]}</button>`).join('')}</div>
      <div class="days">${days.map(k=>{const d=fromDk(k);return `<button class="day ${S.dia===k?'on':''}" data-d="${k}"><small>${k===dk(new Date())?'hoy':DIAS[d.getDay()]}</small><b>${d.getDate()}</b><small>${MESES[d.getMonth()]}</small></button>`;}).join('')}</div>
      <div class="slots">${slotsFor(S.dia).map(h=>`<button class="slot ${S.h===h?'on':''}" data-h="${h}" ${busy(S.dia,h)?'disabled':''}>${h}</button>`).join('')}</div></div>
      <form class="bk-form" autocomplete="on">
        <div class="field"><label>Nombre</label><input name="n" required placeholder="Tu nombre" value="${esc(renderBooking.last?.n||'')}"></div>
        <div class="field"><label>Teléfono (te confirmamos por WhatsApp)</label><input name="t" required inputmode="tel" placeholder="600 000 000" value="${esc(renderBooking.last?.t||'')}"></div>
        <label class="cmp-chk" style="margin:6px 0"><input type="checkbox" name="tasar"> Quiero que tasen mi coche actual</label>
        <label class="cmp-chk" style="margin:6px 0 14px"><input type="checkbox" name="fin"> Me interesa financiarlo</label>
        <div class="bk-err" style="color:var(--bad);font-size:13px;min-height:18px"></div>
        <button class="btn btn-acc" style="width:100%" type="submit">${S.h?`Confirmar ${BK_TIPOS[S.tipo][1].toLowerCase()} · ${fmtDia(S.dia).split(' de ')[0]} a las ${S.h}`:'Elige una hora'}</button>
        <p class="mut" style="font-size:12.5px;margin:10px 0 0">Tendrás el coche limpio, con depósito lleno y la documentación lista.</p>
      </form></div>`;
  }
  el.onclick=e=>{const t=e.target.closest('[data-tp]');if(t){S.tipo=t.dataset.tp;draw();return;}const d=e.target.closest('[data-d]');if(d){S.dia=d.dataset.d;S.h=null;draw();return;}const h=e.target.closest('[data-h]');if(h&&!h.disabled){S.h=h.dataset.h;const f=new FormData($('form',el));renderBooking.last={n:f.get('n'),t:f.get('t')};draw();}};
  el.onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);const n=(f.get('n')||'').trim(),t=(f.get('t')||'').replace(/\D/g,'');const err=$('.bk-err',el);
    if(!S.h){err.textContent='Elige un día y una hora.';return;}if(n.length<2){err.textContent='Escribe tu nombre.';return;}if(t.length<9){err.textContent='Revisa el teléfono (9 cifras).';return;}
    const extra=[f.get('tasar')&&'tasar su coche',f.get('fin')&&'financiación'].filter(Boolean);
    const asig=COMERCIALES.map(a=>({a,n:DB.citas.filter(x=>x.dia===S.dia&&x.asig===a).length})).sort((x,y)=>x.n-y.n)[0].a;
    const id=nid();const tipoTxt=BK_TIPOS[S.tipo][1].toLowerCase();
    DB.citas.push({id,dia:S.dia,h:S.h,dur:BK_TIPOS[S.tipo][2],tipo:S.tipo,nom:n,tel:f.get('t'),car:c.id,asig,conf:true,chk:[0,0,0,0],nuevo:true,src:'web',extra});
    DB.leads.unshift({id:nid(),nom:n,tel:f.get('t'),car:c.id,src:'web',col:'cita',at:Date.now(),asig,score:3,msg:`Reserva online: ${tipoTxt}, ${fmtDia(S.dia)} a las ${S.h}`+(extra.length?` (quiere ${extra.join(' y ')})`:''),nuevo:true});
    DB.tareas.unshift({id:nid(),t:`Preparar el ${c.nombre} para ${n} (${fmtDia(S.dia).split(' de ')[0]} ${S.h})`,a:'Sergio',due:fmtDia(S.dia).split(' ')[0]+' '+S.h,done:false,nuevo:true});
    DB.chat.sala.push({a:'Lía',t:Date.now(),m:`📅 Nueva ${tipoTxt} desde la web: ${n}, ${c.nombre}, ${fmtDia(S.dia)} a las ${S.h}. Asignada a ${asig}. Sergio, te he puesto la tarea de prepararlo.`,bot:true});
    boEvent({feed:{ico:'▦',t:`${n} reservó ${tipoTxt} del ${c.nombre} desde la web`},notif:{t:`Nueva cita: ${n}`,s:`${BK_TIPOS[S.tipo][1]} · ${c.nombre} · ${fmtDia(S.dia)} ${S.h}`},go:'agenda'});
    const first=n.split(' ')[0];
    el.innerHTML=`<div class="book"><div class="ok-big"><div class="tick">✓</div><h3 style="font-size:26px">¡Hecho, ${esc(first)}!</h3><p class="mut">${BK_TIPOS[S.tipo][1]} del <b style="color:#fff">${esc(c.nombre)}</b><br>${esc(fmtDia(S.dia))} a las ${S.h} · te atiende ${esc(STAFF[asig].n)}</p>
      <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:16px"><button class="btn btn-dark btn-sm" data-act="ics" data-id="${id}">📅 Añadir a mi calendario</button><button class="btn btn-acc btn-sm" data-act="go-bo" data-v="agenda">Ver cómo le llega al equipo →</button></div></div>
      <div class="wa"><div class="wa-head">● WhatsApp · ${BRAND.corto}</div><div class="wa-msg">Hola ${esc(first)} 👋 Te confirmamos tu ${tipoTxt} del <b>${esc(c.nombre)}</b> el ${esc(fmtDia(S.dia))} a las ${S.h}. ${S.tipo==='video'?'Te llamaremos por videollamada a este número.':'El coche te estará esperando limpio y con el depósito lleno.'} Te atiende ${esc(STAFF[asig].n.split(' ')[0])}. ¿Necesitas cambiar algo? Responde a este mensaje.<small>ahora ✓✓</small></div>
      <div class="wa-msg" style="margin-top:8px;opacity:.75">Recordatorio automático: te escribiremos el día antes para confirmar. 🔔<small>programado</small></div></div></div>`;
  };
  draw();
}
ACT['ics']=a=>{const x=DB.citas.find(c=>c.id==a.dataset.id);if(!x)return;const c=carById(x.car);const [y,m,d]=x.dia.split('-');const [hh,mm]=x.h.split(':');const end=new Date(+y,m-1,+d,+hh,+mm+x.dur);const p=n=>String(n).padStart(2,'0');
  const fmt=dt=>`${dt.getFullYear()}${p(dt.getMonth()+1)}${p(dt.getDate())}T${p(dt.getHours())}${p(dt.getMinutes())}00`;
  download('cita-demo-car.ics',`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//${BRAND.corto}//ES\r\nBEGIN:VEVENT\r\nUID:${x.id}@demo-car\r\nDTSTAMP:${fmt(new Date())}\r\nDTSTART:${y}${m}${d}T${hh}${mm}00\r\nDTEND:${fmt(end)}\r\nSUMMARY:${BK_TIPOS[x.tipo][1]} · ${c.nombre} (${BRAND.nombre})\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n`,'text/calendar');};
ACT['go-bo']=a=>{closeModal();Ficha.close();setMode('bo',a.dataset.v);};
ACT['call']=()=>openModal(`<span class="kicker">Llámanos</span><h2 style="font-size:30px">Te atendemos ahora</h2><p class="mut">De lunes a viernes de 9:30 a 20:30 y los sábados por la mañana. Fuera de horario, Lía te responde al momento.</p>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px"><a class="btn btn-acc" href="tel:+34900000000">📞 900 000 000</a><button class="btn btn-glass" data-act="chat">💬 Escribir a Lía</button></div><p class="mut" style="font-size:12.5px;margin-top:14px">Número de ejemplo.</p>`);
ACT['book-any']=()=>{
  openModal(`<h2 style="font-size:30px;margin-bottom:6px">Reserva una prueba</h2><p class="mut">¿Qué coche quieres probar?</p><div class="cars-pick" id="bkPick" style="margin:14px 0 18px">${CARS.map((c,i)=>`<button data-id="${c.id}" class="${i?'':'on'}"><img src="${c.img}" alt=""><span>${esc(c.nombre)}</span></button>`).join('')}</div><div id="bkAny"></div>`,{wide:true});
  renderBooking($('#bkAny'),CARS[0]);
  $('#bkPick').onclick=e=>{const b=e.target.closest('button');if(!b)return;$$('#bkPick button').forEach(x=>x.classList.toggle('on',x===b));renderBooking($('#bkAny'),carById(b.dataset.id));};
};

/* =====================================================================
   ASESOR: TU COCHE EN 3 PREGUNTAS
   ===================================================================== */
const Q={step:0,uso:null,cuota:500,prio:null};
const USOS=[['ciudad','🏙','Ciudad','Aparcar fácil, gastar poco'],['familia','👨‍👩‍👧','Familia y viajes','Espacio y comodidad'],['disfrutar','🏁','Disfrutar conduciendo','Que emocione'],['km','🛣','Muchos kilómetros','Trabajo, autovía']];
const PRIOS=[['eco','🌱','Gastar poco y etiqueta ECO/0','Ahorro y entrar al centro'],['espacio','🧳','Espacio','Maletero y plazas'],['potencia','⚡','Potencia','Aceleración y sensaciones'],['tec','📱','Tecnología','Pantallas y asistentes']];
ACT['quiz']=()=>{Object.assign(Q,{step:0,uso:null,cuota:500,prio:null});openModal('<div class="quiz" id="quiz"></div>');drawQuiz();};
function drawQuiz(){
  const el=$('#quiz');if(!el)return;
  const prog=`<div class="quiz-prog">${[0,1,2].map(i=>`<span class="${i<=Q.step?'on':''}"></span>`).join('')}</div>`;
  if(Q.step===0)el.innerHTML=`${prog}<span class="kicker">Pregunta 1 de 3</span><h3>¿Para qué lo vas a usar sobre todo?</h3><div class="quiz-opts">${USOS.map(u=>`<button class="quiz-opt" data-q="uso" data-v="${u[0]}"><i>${u[1]}</i><div><b>${u[2]}</b><small>${u[3]}</small></div></button>`).join('')}</div>`;
  else if(Q.step===1){el.innerHTML=`${prog}<span class="kicker">Pregunta 2 de 3</span><h3>¿Qué cuota al mes te encaja?</h3><div class="quiz-big"><span id="qC">${Q.cuota}</span> €/mes</div><input type="range" id="qR" min="250" max="900" step="10" value="${Q.cuota}"><div class="val-legend" style="margin-top:8px"><span>250 €</span><span>900 €</span></div><div class="quiz-foot"><button class="btn btn-ghost" data-q="back">← Atrás</button><button class="btn btn-acc" data-q="next">Siguiente</button></div>`;fillAll(el);$('#qR').oninput=e=>{Q.cuota=+e.target.value;$('#qC').textContent=Q.cuota;};}
  else if(Q.step===2)el.innerHTML=`${prog}<span class="kicker">Pregunta 3 de 3</span><h3>¿Qué te importa más?</h3><div class="quiz-opts">${PRIOS.map(u=>`<button class="quiz-opt" data-q="prio" data-v="${u[0]}"><i>${u[1]}</i><div><b>${u[2]}</b><small>${u[3]}</small></div></button>`).join('')}</div><div class="quiz-foot"><button class="btn btn-ghost" data-q="back">← Atrás</button><span></span></div>`;
  else if(Q.step===3){el.innerHTML=`${prog}<div class="thinking"><div class="bars"><i></i><i></i><i></i><i></i><i></i></div><b style="color:#fff;font-size:18px">Cruzando tus respuestas con ${CARS.length} coches del stock…</b><span id="qThink">Analizando consumos, espacio y cuotas</span></div>`;
    setTimeout(()=>{const t=$('#qThink');if(t)t.textContent='Comparando con lo que eligieron clientes como tú';},900);setTimeout(()=>{Q.step=4;drawQuiz();},2000);}
  else{
    const res=CARS.map(c=>{let s=c.uso[Q.uso]*45+c.prio[Q.prio]*35;const over=c.cuota-Q.cuota;s+=over<=0?20:Math.max(-30,20-over/6);const why=[];
      if(c.uso[Q.uso]>=.8)why.push({ciudad:'Ideal para ciudad',familia:'Mucho espacio para la familia',disfrutar:'Muy divertido de conducir',km:'Cómodo en viajes largos'}[Q.uso]);
      if(c.prio[Q.prio]>=.8)why.push({eco:c.etq==='0'?'Etiqueta 0':'Etiqueta '+c.etq+' y bajo consumo',espacio:c.maletero+' l de maletero',potencia:c.cv+' CV',tec:'Muy equipado'}[Q.prio]);
      why.push(over<=0?`${eur(c.cuota)}/mes, dentro de tu cuota`:`${eur(c.cuota)}/mes (${eur(over)} más)`);
      return {c,s:clamp(Math.round(s),35,98),why};}).sort((a,b)=>b.s-a.s).slice(0,3);
    el.innerHTML=`<span class="kicker">Tu resultado</span><h3>Estos son los que más encajan contigo</h3><div class="match-res">${res.map((r,i)=>`<div class="mres ${i?'':'best'}" data-act="open-car" data-id="${r.c.id}" style="animation-delay:${i*.15}s"><img src="${r.c.img}" alt=""><div><b>${i?'':'⭐ '}${esc(r.c.nombre)}</b><br><small class="mut">${r.c.ano} · ${num(r.c.km)} km · ${eur(r.c.precio)}</small><div class="why">${r.why.map(w=>`<span>${esc(w)}</span>`).join('')}</div></div><div class="pct"><span data-p="${r.s}">0</span>%<small>encaje</small></div></div>`).join('')}</div>
      <div class="quiz-foot"><button class="btn btn-ghost" data-act="quiz">↺ Repetir</button><button class="btn btn-acc" data-q="callme">Que me llamen con estas opciones</button></div>`;
    $$('[data-p]',el).forEach(s=>countUp(s,+s.dataset.p,{dur:1200}));Q.res=res;
  }
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b||!$('#quiz'))return;const q=b.dataset.q;
  if(q==='uso'){Q.uso=b.dataset.v;b.classList.add('on');setTimeout(()=>{Q.step=1;drawQuiz();},220);}
  else if(q==='prio'){Q.prio=b.dataset.v;b.classList.add('on');setTimeout(()=>{Q.step=3;drawQuiz();},220);}
  else if(q==='next'){Q.step++;drawQuiz();}else if(q==='back'){Q.step--;drawQuiz();}
  else if(q==='callme'){$('.quiz-foot',$('#quiz')).innerHTML=`<form id="qForm" style="display:flex;gap:8px;width:100%;flex-wrap:wrap"><input class="inp" name="n" placeholder="Nombre" required style="flex:1;min-width:140px"><input class="inp" name="t" placeholder="Teléfono" required inputmode="tel" style="flex:1;min-width:140px"><button class="btn btn-acc">Enviar</button></form>`;}
});
document.addEventListener('submit',e=>{if(e.target.id!=='qForm')return;e.preventDefault();const f=new FormData(e.target);const top=Q.res[0].c;
  DB.leads.unshift({id:nid(),nom:f.get('n'),tel:f.get('t'),car:top.id,src:'web',col:'nuevo',at:Date.now(),asig:null,score:2,msg:`Asesor IA: uso «${USOS.find(u=>u[0]===Q.uso)[2]}», cuota ${Q.cuota} €/mes, prioridad «${PRIOS.find(p=>p[0]===Q.prio)[2]}». Encajan: ${Q.res.map(r=>r.c.nombre+' '+r.s+'%').join(', ')}.`,nuevo:true});
  boEvent({feed:{ico:'✦',t:`${f.get('n')} hizo el test del asesor: le encaja el ${top.nombre}`},notif:{t:'Lead del asesor IA',s:`${f.get('n')} · ${top.nombre}`},go:'leads'});
  $('.quiz-foot',$('#quiz')).innerHTML='<p style="color:var(--ok);font-weight:600">✓ Perfecto. Te llamamos hoy con estas opciones.</p>';});

/* =====================================================================
   TASACIÓN
   ===================================================================== */
const TAS_MODELOS=[['SEAT León FR 1.5 TSI','Gasolina',150,24500],['Volkswagen Golf 2.0 TDI','Diésel',150,27500],['Toyota C-HR 125H','Híbrido',122,28000],['Peugeot 3008 1.5 BlueHDi','Diésel',130,31000],['Audi A3 Sportback 35 TFSI','Gasolina',150,33000],['Kia Sportage 1.6 T-GDi','Gasolina',150,30500],['BMW 118i','Gasolina',140,31500],['Renault Mégane E-Tech','Eléctrico',220,38000]];
const T={step:0};
function drawTasa(){
  const el=$('#tasaBox');
  if(T.step===0){el.innerHTML=`<b style="font-size:18px">Escribe tu matrícula</b><p class="mut" style="margin:4px 0 18px;font-size:14px">Buscamos el modelo exacto. Tarda 3 segundos.</p>
    <form id="tasaForm"><div class="plate"><div class="eu">E</div><input id="tasaPlate" maxlength="8" placeholder="1234 KLM" autocomplete="off" value="${esc(T.plate||'')}"></div>
    <button class="btn btn-acc btn-lg" style="width:100%;margin-top:18px">Tasar mi coche</button></form><button class="link" style="margin-top:14px;font-size:13.5px;align-self:center" data-t="manual">No sé la matrícula</button>`;}
  else if(T.step===1){el.innerHTML=`<b style="font-size:18px">Buscando tu coche…</b><div class="scan"><i></i></div><p class="mut" id="tasaMsg" style="font-size:14px">Consultando la ficha técnica</p>`;
    setTimeout(()=>{const m=$('#tasaMsg');if(m)m.textContent='Comparando con 2.340 ventas de los últimos 90 días';},900);setTimeout(()=>{T.step=2;drawTasa();},2000);}
  else if(T.step===2){const m=T.mod;el.innerHTML=`<b style="font-size:18px">¡Lo tenemos!</b><div class="found"><div class="ico">🚘</div><div><b>${esc(m[0])}</b><br><small class="mut">${T.ano} · ${m[1]} · ${m[2]} CV</small></div></div>
    <div class="field"><label>Kilómetros: <b id="tKmT" style="color:#fff">${num(T.km)} km</b></label><input type="range" id="tKm" min="5000" max="260000" step="1000" value="${T.km}"></div>
    <div class="field"><label>Estado</label><div class="chips" id="tEst">${['Como nuevo','Bueno','Con detalles'].map(s=>`<button class="${T.est===s?'on':''}" data-e="${s}">${s}</button>`).join('')}</div></div>
    <button class="btn btn-acc" style="width:100%;margin-top:auto" data-t="calc">Ver cuánto vale</button>`;fillAll(el);
    $('#tKm').oninput=e=>{T.km=+e.target.value;$('#tKmT').textContent=num(T.km)+' km';};}
  else if(T.step===3){const m=T.mod;const age=new Date().getFullYear()-T.ano;let v=m[3]*Math.pow(.86,age)-(T.km/1000)*(m[1]==='Eléctrico'?45:38);v*=({'Como nuevo':1.05,'Bueno':1,'Con detalles':.9})[T.est];v=Math.max(1500,v);
    T.min=Math.round(v*.94/100)*100;T.max=Math.round(v*1.06/100)*100;const pos=clamp(30+((T.min/m[3])*100),15,88);
    el.innerHTML=`<small class="mut">${esc(m[0])} · ${T.ano} · ${num(T.km)} km</small><div class="val-range"><small class="mut">Tu coche vale entre</small><br><b><span id="vMin">0</span> – <span id="vMax">0</span> €</b></div>
      <div class="val-bar"><i id="vPin" style="left:0%"></i></div><div class="val-legend"><span>Venta rápida</span><span>Mercado</span><span>Particular</span></div>
      <div class="f-urg" style="margin:16px 0">🔒 Precio garantizado 7 días si nos lo traes</div>
      <form id="tasaLead"><div style="display:flex;gap:8px;flex-wrap:wrap"><input class="inp" name="n" placeholder="Nombre" required style="flex:1;min-width:120px"><input class="inp" name="t" placeholder="Teléfono" required inputmode="tel" style="flex:1;min-width:120px"></div>
      <button class="btn btn-acc" style="width:100%;margin-top:10px">Cerrar la tasación en persona</button></form><button class="link" style="margin-top:12px;font-size:13px;align-self:center" data-t="reset">Tasar otro coche</button>`;
    countUp($('#vMin'),T.min,{fmt:num});countUp($('#vMax'),T.max,{fmt:num});setTimeout(()=>{const p=$('#vPin');if(p)p.style.left=pos+'%';},80);}
  else if(T.step===4){el.innerHTML=`<div class="ok-big" style="margin:auto"><div class="tick">✓</div><h3 style="font-size:24px">Tasación reservada</h3><p class="mut">${eur(T.min)} – ${eur(T.max)} · garantizado hasta el ${fmtDia(dk(addDays(new Date(),7)))}.<br>Sergio, nuestro tasador, te escribe hoy para elegir hora.</p>
    <p style="margin-top:14px">¿Lo usas como entrada? Con ${eur(T.min)} el <b>${esc(CARS.find(c=>c.precio>T.min*1.4)?.nombre||CARS[0].nombre)}</b> te queda en <b style="color:var(--acc2)">${eur(cuota((CARS.find(c=>c.precio>T.min*1.4)||CARS[0]).precio,96,T.min))}/mes</b>.</p>
    <button class="btn btn-dark btn-sm" style="margin-top:12px" data-act="go-bo" data-v="tasaciones">Ver cómo le llega al equipo →</button></div>`;}
}
$('#tasaBox')?.addEventListener('click',e=>{const b=e.target.closest('[data-t],[data-e]');if(!b)return;
  if(b.dataset.e){T.est=b.dataset.e;$$('#tEst button').forEach(x=>x.classList.toggle('on',x===b));return;}
  const t=b.dataset.t;if(t==='manual'){T.plate='';startTasa('manual');}else if(t==='calc'){T.step=3;drawTasa();}else if(t==='reset'){T.step=0;T.plate='';drawTasa();}});
$('#tasaBox')?.addEventListener('input',e=>{if(e.target.id==='tasaPlate'){e.target.value=e.target.value.toUpperCase().replace(/[^0-9A-Z ]/g,'');T.plate=e.target.value;}});
function startTasa(p){const h=hash(p||Math.random());T.mod=TAS_MODELOS[h%TAS_MODELOS.length];T.ano=2016+h%7;T.km=Math.round((new Date().getFullYear()-T.ano)*14500/1000)*1000;T.est='Bueno';T.step=1;drawTasa();}
document.addEventListener('submit',e=>{
  if(e.target.id==='tasaForm'){e.preventDefault();const p=(T.plate||'').replace(/\s/g,'');if(p.length<5){$('#tasaPlate').focus();toast('Escribe la matrícula (por ejemplo 1234 KLM)');return;}startTasa(p);}
  if(e.target.id==='tasaLead'){e.preventDefault();const f=new FormData(e.target);const coche=`${T.mod[0]} · ${T.ano} · ${num(T.km)} km`;
    DB.tasaciones.unshift({id:nid(),nom:f.get('n'),tel:f.get('t'),coche,min:T.min,max:T.max,st:'new',at:Date.now(),asig:'Sergio',est:T.est,nuevo:true});
    DB.leads.unshift({id:nid(),nom:f.get('n'),tel:f.get('t'),car:null,carTxt:'Tasación: '+coche,src:'web',col:'nuevo',at:Date.now(),asig:'Sergio',score:2,msg:`Tasación online ${eur(T.min)}–${eur(T.max)} (${T.est}). Garantizada 7 días.`,nuevo:true});
    boEvent({feed:{ico:'⇄',t:`${f.get('n')} pidió tasación: ${coche}`},notif:{t:'Nueva tasación',s:`${coche} · ${eur(T.min)}–${eur(T.max)}`},go:'tasaciones'});
    T.step=4;drawTasa();}
});

/* ---------- opiniones, horario, créditos ---------- */
const REVIEWS=[['Nerea S.','Compré el Tesla y todo perfecto. Me explicaron todo con paciencia y me lo llevaron a casa.','Tesla Model 3'],['Jose Antonio R.','La ficha con el 360° y el sonido del motor me convenció antes de ir. Y era tal cual.','Porsche Macan S'],['Iván P.','Tasación justa de mi coche y en una hora estaba todo firmado.','BMW 320d'],['Marta G.','Reservé la prueba por la web a las 11 de la noche. Al día siguiente el coche estaba esperándome, limpio y con el depósito lleno.','Volvo XC40'],['Daniel F.','Me encantó poder comparar tres coches y calcular la cuota real sin llamar a nadie.','Golf GTI'],['Sara L.','El asistente me respondió un domingo y el lunes ya tenía cita. Muy fácil.','MINI Cooper S']];
$('#revTrack').innerHTML=REVIEWS.map((r,i)=>`<div class="rev"><div class="stars">★★★★★</div><p>«${esc(r[1])}»</p><div class="who">${av(['Lucía','Javier','Dani','Ana','Marta','Sergio'][i])}<div><b>${esc(r[0])}</b><small>Compró: ${esc(r[2])}</small></div></div></div>`).join('');
$('#revPrev').onclick=()=>$('#revTrack').scrollBy({left:-400,behavior:'smooth'});$('#revNext').onclick=()=>$('#revTrack').scrollBy({left:400,behavior:'smooth'});
(function(){const H=[['Lunes a viernes','9:30 – 14:00 · 16:30 – 20:30'],['Sábado','10:00 – 14:00'],['Domingo','Cerrado · Lía responde 24 h']];const d=new Date().getDay();const i=d===0?2:d===6?1:0;
  const m=new Date().getHours()*60+new Date().getMinutes();const open=i===0?(m>=570&&m<840)||(m>=990&&m<1230):i===1?(m>=600&&m<840):false;
  $('#hours').innerHTML=H.map((h,k)=>`<span class="${k===i?'today':''}">${h[0]}</span><span class="${k===i?'today':''}">${h[1]}</span>`).join('')+`<span></span><span style="color:${open?'var(--ok)':'var(--warn)'};font-weight:700">${open?'● Abierto ahora':'● Cerrado ahora · reserva online'}</span>`;})();
$('#credits').innerHTML='Créditos: fotos de BMW X5, BMW 330e, Mercedes-AMG C 43, Tesla Model 3, MINI, Golf GTI y Volvo XC40 de Dinkun Chen, Alexander-93 y Damian B Oh vía <a href="https://commons.wikimedia.org" target="_blank" rel="noopener">Wikimedia Commons</a> (CC BY-SA 4.0), con matrículas tapadas. Sonido del Macan S: Erwin Lindsen, CC BY 3.0. Interior 360°: Greg Zaal (Poly Haven), CC0. Coches de «La matrícula mágica» (Wikimedia Commons, matrículas tapadas): M 93 (CC BY-SA 3.0 DE), Mike Peel, EurovisionNim, Overlaet, Nicolas Völcker, Dinkun Chen y Benespit (CC BY-SA), Thomas doerfer (CC BY 3.0), Charles from Port Chester (CC BY 2.0) y OSX (dominio público). Audi Q5 Sportback de «Publicar un coche»: Alexander Migl vía Wikimedia Commons (CC BY-SA 4.0), recortado sobre fondo de estudio y con matrícula de la demo. Foto de ejemplo de «Ponlo en tu puerta»: Steffen Mokosch, CC BY-SA 4.0. Códigos QR: qrcode (MIT).';

/* ---------- bienvenida ---------- */
function welcome(){
  if(localStorage.getItem('democar-hola'))return;
  openModal(`<span class="kicker">Demo interactiva</span><h2 style="font-size:38px">Bienvenido a ${BRAND.nombre}</h2><p class="mut" style="font-size:16px;margin:12px 0 22px">Aquí ves a la vez lo que ve el cliente y lo que pasa en la trastienda.</p>
   <div class="skill"><i>1</i><div><b>Navega como un cliente</b><small>Enciende el coche, escucha el motor, píntalo, calcula la cuota o reserva una prueba.</small></div></div>
   <div class="skill"><i>2</i><div><b>Cambia a «Trastienda» con el botón de abajo</b><small>Verás cómo le llega al equipo: agenda, tareas, chat, avisos y la IA trabajando.</small></div></div>
   <div class="skill"><i>3</i><div><b>Todo funciona</b><small>Arrastra clientes, crea campañas, genera publicaciones con IA, responde reseñas…</small></div></div>
   <div style="display:flex;gap:10px;margin-top:22px;flex-wrap:wrap"><button class="btn btn-acc btn-lg" data-act="hola-web">Empezar como cliente</button><button class="btn btn-glass btn-lg" data-act="hola-bo">Ver la trastienda</button></div>`);
}
ACT['hola-web']=()=>{localStorage.setItem('democar-hola','1');closeModal();};
ACT['hola-bo']=()=>{localStorage.setItem('democar-hola','1');closeModal();setMode('bo');};

/* ---------- arranque ---------- */
renderGrid();fillAll();observeReveal();updateFavUI();T.step=0;if($('#tasaBox'))drawTasa();
$$('.why-card,.rev,.match-card,.tasa-grid>*,.contact-grid>*').forEach(el=>el.classList.add('reveal'));observeReveal();
Bus.on('web:show',()=>renderGrid());
{const m=location.hash.match(/coche=([\w-]+)/);if(m&&carById(m[1]))setTimeout(()=>Ficha.open(m[1]),50);else Bus.on('garaje:on',()=>setTimeout(()=>{if(scrollY<innerHeight*.3&&$('#modalBg').hidden&&document.body.classList.contains('mode-web'))welcome();},3800));}
