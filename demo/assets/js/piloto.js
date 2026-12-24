/* ============ Trastienda · «Piloto automático»: cuando pasa algo, la trastienda hace sola el trabajo repetitivo ============
   Nada de dinero ni de fiscal por su cuenta: los precios los propone y alguien con permiso los aprueba; las facturas quedan «listas para emitir».
   Cada acción se hace una sola vez (DB.piloto.hechos) y solo la ejecuta la pestaña que está a la vista. */
'use strict';
const Piloto=(()=>{
  const REGLAS=[
    {k:'asignar',ico:'⚡',cuando:'Entra un cliente nuevo',hace:'Se asigna al comercial libre y le escribe un WhatsApp de bienvenida',min:4},
    {k:'cita',ico:'▦',cuando:'Se reserva una cita',hace:'Recordatorio al cliente el día antes y el coche, preparado',min:3},
    {k:'dni',ico:'🪪',cuando:'Escaneas un DNI',hace:'Contrato rellenado y factura lista para emitir',min:15},
    {k:'venta',ico:'🔑',cuando:'Vendes un coche',hace:'Expediente del cambio de nombre y, si la tienes activada en Mensajes, reseña a los 7 días',min:10},
    {k:'precio30',ico:'€',cuando:'Un coche lleva 30 días sin venderse',hace:'Te propone una bajada y avisa a quien lo quería',min:20},
    {k:'alta',ico:'⛟',cuando:'Publicas un coche',hace:'Web, portales y redes programadas a la mejor hora',min:25}];
  const R=k=>REGLAS.find(r=>r.k===k);
  const hoyK=()=>dk(new Date());
  const ids=a=>(a||[]).map(x=>x.id);
  function ensure(){
    if(DB.piloto===undefined){DB.piloto={on:true,reglas:{asignar:true,dni:true,venta:true,precio30:true,alta:true},log:[],prog:[],aprobar:[],hechos:{},visto:0,dia:'',
      conocidos:{leads:ids(DB.leads),citas:ids(DB.citas),vend:DB.leads.filter(l=>l.col==='vendido').map(l=>l.id)}};save();}
    const P=DB.piloto;P.conocidos=P.conocidos||{leads:ids(DB.leads),citas:ids(DB.citas),vend:[]};
    if(P.dia!==hoyK()){P.dia=hoyK();P.log=P.log.filter(x=>!x.demo);base().forEach(x=>P.log.push(x));P.log.sort((a,b)=>a.at-b.at);save();}
  }
  /* lo que ya ha hecho hoy, sacado de registros que existen en la demo */
  function base(){
    const out=[],d0=new Date();d0.setHours(8,4,0,0);let t=d0.getTime();const paso=()=>(t+=7*60000+(out.length*53000)%300000);
    const add=(r,txt)=>out.push({id:'b'+out.length,r,t:txt,at:Math.min(paso(),Date.now()-60000),min:R(r).min,demo:true});
    DB.leads.filter(l=>l.asig&&Date.now()-l.at<2*864e5).slice(0,4).forEach(l=>add('asignar',`${l.nom.split(' ')[0]} asignado a ${l.asig} y WhatsApp de bienvenida`));
    DB.citas.filter(c=>c.dia===hoyK()||c.dia===dk(addDays(new Date(),1))).slice(0,5).forEach(c=>add('cita',`Recordatorio de la cita de ${c.nom.split(' ')[0]} (${c.h})`));
    (DB.ventas||[]).filter(v=>v.st==='contrato').slice(0,2).forEach(v=>add('dni',`Contrato de ${v.comprador.nom.split(' ')[0]} preparado`));
    (DB.ventas||[]).filter(v=>v.st==='facturada'||v.st==='entregada').slice(0,2).forEach(v=>add('venta',`Expediente del cambio de nombre de ${carTxt(v.car)} para el gestor`));
    DB.posts.filter(p=>p.dia===hoyK()).slice(0,3).forEach(p=>add('alta',`Publicación programada: ${carTxt(p.car)} a las ${p.h}`));
    return out;
  }
  ensure();
  const P=()=>DB.piloto;
  const activa=k=>P().on&&(k==='cita'?DB.msgCfg?.auto?.cita!==false:P().reglas[k]!==false);
  const visible=()=>!document.hidden;
  const hecho=k=>{if(P().hechos[k])return true;P().hechos[k]=Date.now();return false;};
  function log(r,t,ref,extra={}){const x={id:nid(),r,t,at:Date.now(),min:extra.min??0,ref,...extra};P().log.push(x);if(P().log.length>300)P().log.splice(0,P().log.length-300);return x;}
  const real=()=>DB.msgCfg?.modo==='real';
  function whats(key,cli,txt){if(real()||!window.Mensajes||!Adm.tel(cli.tel))return false;try{const th=Mensajes.getThread(key,cli);return Mensajes.enviar(th,{canal:'wa',txt,tipo:'piloto'},{silent:true});}catch(e){console.error(e);return false;}}

  /* ---------- reglas ---------- */
  function asignar(l){
    if(!activa('asignar')||l.asig||hecho('asignar:lead:'+l.id))return;
    const libres=Object.keys(STAFF).filter(n=>STAFF[n].rol==='Comercial'&&(DB.staffSt?.[n]||'sala')==='sala');
    const lista=(libres.length?libres:Object.keys(STAFF).filter(n=>STAFF[n].rol==='Comercial'));
    const carga=n=>DB.leads.filter(x=>x.asig===n&&x.col!=='vendido').length;
    const quien=lista.sort((a,b)=>carga(a)-carga(b))[0];if(!quien)return;
    l.asig=quien;(l.hist=l.hist||[]).push([Date.now(),`Asignado solo a ${quien} (piloto automático)`]);
    const nom=l.nom.split(' ')[0],car=carById(l.car);
    log('asignar',`Cliente nuevo: ${l.nom}`,{k:'lead',id:l.id},{min:1});
    log('asignar',`Asignado a ${quien}, que estaba libre en sala`,{k:'lead',id:l.id},{min:1});
    const ok=whats(`lead:${l.id}`,{nom:l.nom,tel:l.tel},`Hola ${nom} 👋 Soy ${quien}, de ${BRAND.corto}. ${car?`Te escribo por el ${car.nombre}: `:''}cuando quieras te lo enseñamos o te resolvemos cualquier duda. ¿Te viene bien que te llame?`);
    if(ok){l.col='contactado';l.resp=1;log('asignar','WhatsApp de bienvenida enviado',{k:'lead',id:l.id},{min:2,wa:true});}
    else{const tel=Adm.tel(l.tel);DB.tareas.push({id:nid(),t:tel?`Enviar el WhatsApp de bienvenida a ${nom} (desde Mensajes)`:`Contactar con ${nom}: no dejó móvil`,a:quien,due:'hoy',done:false,lead:l.id});
      log('asignar',tel?`Tarea para ${quien}: enviar el WhatsApp de bienvenida (modo real: lo envías tú)`:`Sin móvil: tarea para ${quien} de contactar con ${nom}`,{k:'lead',id:l.id},{min:1});}
  }
  function cita(c){
    if(!activa('cita')||hecho('cita:'+c.id))return;
    const car=carById(c.car);
    if(car&&!DB.tareas.some(t=>t.cita===c.id)){DB.tareas.push({id:nid(),t:`Preparar el ${car.nombre} para ${c.nom.split(' ')[0]} (${c.h})`,a:'Sergio',due:`${c.dia===hoyK()?'hoy':fmtDia(c.dia).split(' de ')[0]} ${c.h}`,done:false,cita:c.id});
      log('cita',`Tarea para Sergio: preparar el ${car.nombre}`,{k:'cita',id:c.id},{min:1});}
    const d=fromDk(c.dia);d.setDate(d.getDate()-1);d.setHours(10,0,0,0);let cuando=d.getTime();if(cuando<Date.now())cuando=Date.now()+60000;
    P().prog.push({id:nid(),r:'cita',ref:{k:'cita',id:c.id},cuando,st:'pendiente',txt:`Recordatorio a ${c.nom} · cita del ${fmtDia(c.dia).split(' de ')[0]} a las ${c.h}`});
    log('cita',`Recordatorio programado para ${c.nom.split(' ')[0]} el día antes`,{k:'cita',id:c.id},{min:2});
  }
  function venta(l){
    if(!activa('venta')||hecho('venta:lead:'+l.id))return;
    log('venta',`${carTxt(l.car)} vendido: expediente del cambio de nombre preparado para el gestor`,{k:'lead',id:l.id},{min:6});
    if(DB.msgCfg?.auto?.resena!==false){P().prog.push({id:nid(),r:'venta',ref:{k:'lead',id:l.id},cuando:Date.now()+7*864e5,st:'pendiente',txt:`Pedir reseña a ${l.nom} · 7 días después`});
      log('venta',`Reseña programada: se la pedirá a ${l.nom.split(' ')[0]} dentro de 7 días`,{k:'lead',id:l.id},{min:4});}
  }
  function dni({k,id}){
    if(!activa('dni')||k!=='venta'||hecho('dni:venta:'+id))return;
    const v=Papeles.venta(id);if(!v)return;
    const d=v.st==='borrador'&&Perm.can('contratos')?Papeles.prepararContrato(id):null;
    if(d){log('dni',`Contrato de ${v.comprador.nom.split(' ')[0]} rellenado con su DNI`,{k:'venta',id},{min:10});log('dni','Factura lista para emitir (la emites tú)',{k:'venta',id},{min:5});}
    else log('dni',`DNI de ${v.comprador.nom.split(' ')[0]} guardado en su venta`,{k:'venta',id},{min:3});
    save();setTimeout(()=>hoja(v,!!d),450);
  }
  function alta({id}){const c=carById(id);if(!c)return;
    log('alta',`${c.nombre} publicado: web y portales`,{k:'car',id},{min:activa('alta')?15:0});
    if(activa('alta'))log('alta','Instagram y TikTok programados a la mejor hora',{k:'car',id},{min:10});save();}
  /* si el precio ya se cambió a mano (Stock), la propuesta deja de valer */
  function caducadas(){let n=0;P().aprobar.forEach(a=>{if(a.st!=='pendiente')return;const c=carById(a.car);if(!c||(a.base!=null&&c.precio!==a.base)){a.st='descartado';a.porque='precio cambiado';n++;}});return n;}
  function revisaPrecios(){
    if(caducadas())save();
    if(!activa('precio30'))return;let n=0;
    CARS.forEach(c=>{const s=typeof iaSug==='function'?iaSug(c):null;if(!s||P().aprobar.some(a=>a.car===c.id&&a.st==='pendiente'))return;if(hecho(`precio30:${c.id}:${c.dias>=55?55:30}`))return;
      P().aprobar.push({id:nid(),car:c.id,p:s.p,pct:s.pct,base:c.precio,st:'pendiente',at:Date.now()});log('precio30',`El ${c.nombre} lleva ${c.dias} días: propuesta de bajada a ${eur(s.p)}`,{k:'car',id:c.id},{min:8});n++;});
    if(n)save();
  }
  const avisables=id=>(typeof Interes!=='undefined'?Interes.people(id):[]).filter(p=>p.a.some(x=>x.t==='like')&&p.l.tel);
  function aprobar(aid){
    const a=P().aprobar.find(x=>x.id===aid);if(!a||a.st!=='pendiente')return;if(!Perm.need('precios','cambiar precios'))return;
    if(caducadas()&&a.st!=='pendiente'){save();Bus.emit('bo:changed',{});toast('Ese precio ya se había cambiado desde Stock: propuesta retirada.');return;}
    const c=carById(a.car);if(!c){a.st='descartado';save();return;}
    const gente=avisables(a.car);
    DB.precios[a.car]=a.p;applyPrices();a.st='hecho';
    log('precio30',`Precio del ${c.nombre} actualizado a ${eur(a.p)} en la web y los portales`,{k:'car',id:a.car},{min:6});
    let n=0;gente.forEach(p=>{if(whats(`lead:${p.l.id}`,{nom:p.l.nom,tel:p.l.tel},`Hola ${p.l.nom.split(' ')[0]} 👋 El ${c.nombre} que te gustó acaba de bajar a ${eur(a.p)}. ¿Te lo reservamos para que lo veas?`))n++;});
    log('precio30',n?`${n} aviso${n>1?'s':''} por WhatsApp a quien le dio «me gusta» y dejó su móvil`:'Nadie había dejado su móvil para este coche: no hay avisos que enviar',{k:'car',id:a.car},{min:n*2,avisos:n});
    DB.feed.unshift({ico:'€',t:`Bajada aprobada: ${c.nombre} a ${eur(a.p)}${n?` · ${n} aviso${n>1?'s':''} enviado${n>1?'s':''}`:''}`,at:Date.now(),nuevo:true});
    save();Bus.emit('bo:changed',{});toast(`✅ ${esc(c.nombre)} a ${eur(a.p)}${n?` · ${n} aviso${n>1?'s':''} por WhatsApp`:''}`,3600);
  }
  function descartar(aid){const a=P().aprobar.find(x=>x.id===aid);if(!a)return;a.st='descartado';save();Bus.emit('bo:changed',{});}

  /* ---------- lo programado: se resuelve por id al ejecutarse ---------- */
  function tick(offset=0){
    if(!visible())return 0;let n=0;
    try{const s=JSON.parse(localStorage.getItem(DB_KEY)||'null');if(s?.piloto)P().prog.forEach(p=>{const q=s.piloto.prog.find(x=>x.id===p.id);if(q&&q.st!=='pendiente')p.st=q.st;});}catch(e){}
    P().prog.filter(p=>p.st==='pendiente'&&p.cuando<=Date.now()+offset&&activa(p.r)).forEach(p=>{
      p.st='hecho';n++;
      if(p.r==='cita'){const c=DB.citas.find(x=>x.id===p.ref.id);if(!c){p.st='cancelado';return;}
        const key=`cita:${c.id}:${c.dia}`;if((DB.recs||[]).some(r=>r===key||r?.k===key)){return;}
        const ok=whats(`cita:${c.id}`,{nom:c.nom,tel:c.tel||DB.leads.find(l=>l.nom===c.nom)?.tel||''},`Hola ${c.nom.split(' ')[0]} 👋 Te recordamos tu cita en ${BRAND.corto} el ${fmtDia(c.dia)} a las ${c.h}${carById(c.car)?` para ver el ${carById(c.car).nombre}`:''}. Si no puedes venir, contéstanos y lo cambiamos.`);
        if(ok){DB.recs=DB.recs||[];DB.recs.push(key);}
        log('cita',ok?`Recordatorio enviado a ${c.nom.split(' ')[0]}`:real()?`Recordatorio de ${c.nom.split(' ')[0]} listo en Mensajes › Recordatorios: lo envías tú`:`Recordatorio de ${c.nom.split(' ')[0]} sin enviar: no hay móvil`,{k:'cita',id:c.id},{min:ok?2:0,wa:ok});}
      else if(p.r==='venta'){const l=DB.leads.find(x=>x.id===p.ref.id);if(!l){p.st='cancelado';return;}
        const ok=whats(`lead:${l.id}`,{nom:l.nom,tel:l.tel},`Hola ${l.nom.split(' ')[0]} 👋 ¿Qué tal con tu coche? Si te ha gustado cómo te hemos tratado, nos ayudaría mucho tu opinión en Google. ¡Gracias!`);
        log('venta',ok?`Reseña pedida a ${l.nom.split(' ')[0]}`:`Petición de reseña a ${l.nom.split(' ')[0]} preparada`,{k:'lead',id:l.id},{min:2,wa:ok});}
    });
    if(n){save();Bus.emit('bo:changed',{});}return n;
  }
  function avanzar24h(){const n=tick(864e5);toast(n?`⏩ Un día después: ${n} tarea${n>1?'s':''} hecha${n>1?'s':''} sola${n>1?'s':''}.`:'⏩ Mañana no hay nada pendiente para esta hora.');}

  /* ---------- detección: compara con lo que ya conocía tras cada guardado ---------- */
  let dentro=false;
  function scan(){
    if(dentro||!visible())return;dentro=true;
    try{const K=P().conocidos,nuevos=[];
      DB.leads.forEach(l=>{if(!K.leads.includes(l.id)){K.leads.push(l.id);nuevos.push(['lead',l]);}if(l.col==='vendido'&&!K.vend.includes(l.id)){K.vend.push(l.id);nuevos.push(['venta',l]);}});
      DB.citas.forEach(c=>{if(!K.citas.includes(c.id)){K.citas.push(c.id);nuevos.push(['cita',c]);}});
      const vivas=new Set(DB.citas.map(c=>c.id)),idas=K.citas.filter(id=>!vivas.has(id));let cambio=false;
      if(idas.length){K.citas=K.citas.filter(id=>vivas.has(id));const t0=DB.tareas.length;DB.tareas=DB.tareas.filter(t=>!(t.cita&&idas.includes(t.cita)&&!t.done));
        P().prog.forEach(p=>{if(p.st==='pendiente'&&p.r==='cita'&&idas.includes(p.ref.id))p.st='cancelado';});cambio=true;if(DB.tareas.length!==t0)log('cita','Cita cancelada: tarea y recordatorio retirados',null,{min:1});}
      if(!nuevos.length){if(cambio){saveOrig();Bus.emit('bo:changed',{});}dentro=false;return;}
      nuevos.forEach(([t,x])=>{try{if(t==='lead')asignar(x);else if(t==='cita')cita(x);else venta(x);}catch(e){console.error('piloto',e);}});
      saveOrig();Bus.emit('bo:changed',{});
    }finally{dentro=false;}
  }
  const saveOrig=save;
  save=function(){saveOrig();if(!dentro)setTimeout(scan,0);};
  Bus.on('db:sync',()=>{if(!DB.piloto)ensure();});

  function emit(ev,p){
    if(dentro)return;dentro=true;
    try{if(ev==='dni')dni(p);else if(ev==='alta')alta(p);else if(ev==='like'){const c=carById(p.car);if(c&&P().on)log('like',`«Me gusta» al ${c.nombre} desde la web`,{k:'car',id:c.id},{min:0});saveOrig();Bus.emit('bo:changed',{});}}
    catch(e){console.error('piloto',e);}finally{dentro=false;}
  }

  /* ---------- hoja «Lo he rellenado yo» ---------- */
  function hoja(v,contrato){
    const car=carById(v.car),L=DB.vehLegal?.[v.car]||{};
    const fila=(k,x)=>`<li><small>${k}</small><b>${esc(x)}</b></li>`;
    openModal(`<span class="kicker">Piloto automático</span><h2 style="font-size:26px">Lo he rellenado yo</h2><p class="mut">Con el DNI escaneado de ${esc(v.comprador.nom)}.</p>
      <div class="pil-hoja"><div class="pil-doc"><h4>📄 Contrato de compraventa ${contrato?'<em>preparado</em>':''}</h4><ul>${fila('Comprador',v.comprador.nom)}${fila('DNI',v.comprador.dni)}${fila('Coche',car?car.nombre:'')}${fila('Bastidor',L.vin||'—')}${fila('Importe',Adm.money?Adm.money(v.precio):eur(v.precio/100))}</ul></div>
      <div class="pil-doc"><h4>🧾 Factura <em class="amb">lista para emitir</em></h4><ul>${fila('Cliente',v.comprador.nom)}${fila('NIF',v.comprador.dni)}${fila('Concepto',car?car.nombre:'')}${fila('Total',Adm.money?Adm.money(v.precio):eur(v.precio/100))}</ul></div></div>
      <p class="adm-legal">La factura no se emite sola: la revisas y la emites tú desde Papeles.</p>
      <div class="adm-foot"><button class="btn btn-ghost" data-act="modal-close">Cerrar</button><button class="btn btn-acc" data-act="pil-venta" data-id="${v.id}">Ver la venta</button></div>`);
    $$('.pil-doc li').forEach((li,i)=>setTimeout(()=>li.classList.add('in'),150+i*90));
  }
  ACT['pil-venta']=a=>{closeModal();Papeles.abrir('venta',+a.dataset.id);};

  /* ---------- vista ---------- */
  const hoy=()=>P().log.filter(x=>dk(x.at)===hoyK()&&x.r!=='like');
  const minTxt=m=>m<60?`${m} min`:`${Math.floor(m/60)} h ${m%60?String(m%60).padStart(2,'0')+' min':''}`.trim();
  const IR={asignar:'leads',cita:'agenda',dni:'papeles',venta:'papeles',precio30:'stock',alta:'redes',like:'stock'};
  function html(){
    const h=hoy(),min=h.reduce((a,x)=>a+(x.min||0),0),cuenta=r=>h.filter(x=>x.r===r).length;
    const ult=P().log.slice(-12).reverse(),prog=P().prog.filter(p=>p.st==='pendiente').sort((a,b)=>a.cuando-b.cuando).slice(0,6),apr=P().aprobar.filter(a=>a.st==='pendiente');
    const puede=Perm.can('ajustes');
    return `<div class="bo-h"><div><h1>Piloto automático</h1><p>Lo repetitivo lo hace la trastienda. Tu equipo, a vender.</p></div>
      <div class="acts"><label class="pil-gen ${P().on?'on':''}"><span>${P().on?'Encendido':'Apagado'}</span><span class="sw sw-lg"><input type="checkbox" id="pilOn" ${P().on?'checked':''} ${puede?'':'disabled'}><span></span></span></label></div></div>
    <div class="pil-top">
      <div class="card pil-hoy"><small>Hoy lo ha hecho sola</small><b id="pilN">${h.length}</b><span>tareas</span><p>≈ ${minTxt(min)} de trabajo · <i>estimado</i></p>
        <div class="pil-ir">${[['leads','⚡ Clientes'],['agenda','▦ Agenda'],['papeles','📄 Papeles'],['mensajes','💬 Mensajes'],['redes','◈ Redes'],['stock','€ Precios']].map(([v,t])=>`<button data-act="bo-go" data-v="${v}">${t}</button>`).join('')}</div></div>
      <div class="card pil-now"><h3>Ahora mismo <small>en directo</small></h3><ul class="pil-log" id="pilLog">${ult.map((x,i)=>`<li class="${Date.now()-x.at<6000?'in':''}" style="--d:${i*400}ms"><i>${x.r==='like'?'♥':'✓'}</i><div><b>${esc(x.t)}</b><small>${R(x.r)?.ico||''} ${x.demo?'hoy, ':''}${new Date(x.at).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})}</small>${x.wa?'<span class="pil-wa">WhatsApp ✓✓</span>':''}</div></li>`).join('')||'<li class="mut">Aún nada hoy.</li>'}</ul>
        <div class="pil-sim"><button class="btn btn-dark btn-xs" data-act="pil-sim" data-s="like">▶ Probar: un cliente da «me gusta»</button><button class="btn btn-ghost btn-xs" data-act="pil-sim" data-s="rafaga">▶ Ráfaga de actividad</button></div></div>
    </div>
    ${apr.length?`<div class="card pil-apr"><h3>Por aprobar <small>la trastienda propone, tú decides</small></h3>${apr.map(a=>{const c=carById(a.car);if(!c)return '';const g=avisables(a.car).length,lk=likesOf(a.car);
      return `<div class="pil-ap"><img src="${c.img}" alt=""><div><b>El ${esc(c.nombre)} lleva ${c.dias} días en la exposición</b><small>Te sugiero bajarlo a <b>${eur(a.p)}</b> (−${String(a.pct).replace('.',',')} %). ${fmtK(lk)} personas le dieron «me gusta»; ${g?`${g} dejaron su móvil y les llegará el aviso`:'ninguna dejó su móvil todavía'}.</small></div><div class="pil-ap-b"><button class="btn btn-acc btn-sm" data-act="pil-ok" data-id="${a.id}">Aplicar y avisar</button><button class="btn btn-ghost btn-sm" data-act="pil-no" data-id="${a.id}">Ahora no</button></div></div>`;}).join('')}</div>`:''}
    <div class="card pil-reglas"><h3>Reglas <small>cuando pasa algo → lo hace sola</small></h3>${REGLAS.map((r,i)=>{const on=r.k==='cita'?DB.msgCfg?.auto?.cita!==false:P().reglas[r.k]!==false;
      return `<div class="pil-r ${on&&P().on?'on':''}" style="--d:${i*250}ms"><i>${r.ico}</i><div><small>Cuando</small><b>${r.cuando}</b><span>→ ${r.hace}</span></div><em>${cuenta(r.k)||''}</em><label class="sw"><input type="checkbox" data-pr="${r.k}" ${on?'checked':''} ${puede?'':'disabled'}><span></span></label></div>`;}).join('')}
      ${puede?'':'<p class="adm-legal">Solo quien tiene acceso a Ajustes puede encender o apagar reglas.</p>'}</div>
    <div class="card pil-prog"><h3>Programado <small>lo que hará sola</small></h3>${prog.length?`<ul>${prog.map(p=>`<li><span>${R(p.r)?.ico||'•'}</span><div><b>${esc(p.txt)}</b><small>${new Date(p.cuando).toLocaleString('es-ES',{weekday:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}</small></div></li>`).join('')}</ul>`:'<p class="mut">Nada pendiente. Reserva una prueba en la web y mira lo que aparece aquí.</p>'}
      <button class="btn btn-ghost btn-sm" data-act="pil-24">⏩ Avanzar 24 h (demo)</button></div>`;
  }
  function bind(el){
    const on=$('#pilOn',el);if(on)on.onchange=()=>{P().on=on.checked;saveOrig();boGo('piloto');if(on.checked)setTimeout(()=>$$('.pil-r').forEach(r=>r.classList.add('flash')),30);toast(on.checked?'✈ Piloto automático encendido':'Piloto automático apagado');};
    $$('[data-pr]',el).forEach(i=>i.onchange=()=>{const k=i.dataset.pr;if(k==='cita'){DB.msgCfg.auto.cita=i.checked;}else P().reglas[k]=i.checked;saveOrig();i.closest('.pil-r').classList.toggle('on',i.checked&&P().on);});
  }
  BO.views.piloto={
    html,
    after(el){bind(el);P().visto=Date.now();saveOrig();badges();},
    live(el){const y=scrollY;el.innerHTML=html();fillAll(el);bind(el);window.scrollTo({top:y});}
  };
  ACT['pil-ok']=a=>aprobar(+a.dataset.id);
  ACT['pil-no']=a=>descartar(+a.dataset.id);
  ACT['pil-24']=()=>avanzar24h();
  ACT['pil-sim']=a=>simular(a.dataset.s);

  /* ---------- contador en el menú e Inicio ---------- */
  const bOrig=badges;
  badges=function(){bOrig();const n=Perm.can('piloto')?P().log.filter(x=>!x.demo&&x.at>P().visto&&x.r!=='like').length:0;$$('#nPil,[data-bn="nPil"]').forEach(e=>e.textContent=n||'');};
  const ini=BO.views.inicio,iniHtml=ini.html.bind(ini);
  ini.html=function(){let h=iniHtml();try{
    if(Perm.can('precios')&&h.includes('<div class="acts">'))h=h.replace('<div class="acts">','<div class="acts"><button class="btn btn-acc btn-sm" data-act="add-car">＋ Publicar un coche</button>');
    if(Perm.can('piloto')&&h.includes('<div class="ai-brief"')){const n=hoy().length;
      h=h.replace('<div class="ai-brief"',`<button class="pil-card" data-act="bo-go" data-v="piloto"><span class="pil-ico">✈</span><div><small>Piloto automático · ${P().on?'encendido':'apagado'}</small><b>Hoy lo ha hecho sola: ${n} tareas</b></div><em>Ver →</em></button><div class="ai-brief"`);}
  }catch(e){console.error(e);}return h;};

  /* ---------- para grabar y para probar ---------- */
  const NOMS=[['Carlos Méndez','612 448 391'],['Elena Ruiz','634 902 117'],['Pablo Navas','655 213 870'],['Irene Gil','677 380 452']];
  async function simular(s='like'){
    if(s==='like'){const c=carById('macan'),[nom,tel]=NOMS[(P().log.length)%NOMS.length];
      DB.likes.macan=(DB.likes.macan||0)+1;log('like',`${nom.split(' ')[0]} dio «me gusta» al ${c.nombre} y pidió aviso`,{k:'car',id:'macan'});
      DB.leads.unshift({id:nid(),nom,tel,car:'macan',src:'web',col:'nuevo',at:Date.now(),asig:null,score:2,msg:`Le ha dado ♥ al ${c.nombre} y quiere aviso si baja de precio o si alguien lo va a reservar.`,nuevo:true});
      save();Bus.emit('bo:changed',{});return;}
    if(s==='rafaga'){for(let i=0;i<3;i++){const [nom,tel]=NOMS[(i+1+P().log.length)%NOMS.length];const car=['x5','gti','tesla'][i]||'macan';
        if(i===1){const d=(typeof openDays==='function'?openDays(3)[1]:null)||dk(addDays(new Date(),2));DB.citas.push({id:nid(),dia:d,h:'11:30',dur:60,tipo:'prueba',car,nom,tel,src:'web',conf:true,chk:[0,0,0,0],asig:'Javier',nuevo:true});}
        else DB.leads.unshift({id:nid(),nom,tel,car,src:i?'ig':'web',col:'nuevo',at:Date.now(),asig:null,score:2,msg:'Ha preguntado por este coche desde la web.',nuevo:true});
        save();Bus.emit('bo:changed',{});await sleep(1300);}return;}
    if(s==='dni'){let v=(DB.ventas||[]).find(x=>x.st==='borrador'&&/ESPÉCIMEN|Espécimen/i.test(x.comprador.nom));
      if(!v){const car=['gti','mercc','xc40'].find(id=>carById(id)&&!(DB.ventas||[]).some(x=>x.car===id&&x.st!=='anulada'))||'gti',c=carById(car);
        v={id:nid(),car,lead:null,comprador:{nom:'Carmen Espécimen Ejemplo',dni:'99999999R',dom:'C/ Ejemplo, 1',cp:'28001',ciudad:'Madrid',tel:'600 000 000',email:''},precio:c.precio*100,senal:30000,permuta:0,tas:null,pago:'transferencia',financiera:'',km:c.km,entrega:dk(addDays(new Date(),3)),garantia:12,distancia:false,vendedor:'Javier',obs:'Venta de ejemplo para la demo del DNI.',fecha:dk(new Date()),at:Date.now(),st:'borrador',num:null};
        DB.ventas.push(v);save();}
      emit('dni',{k:'venta',id:v.id});return v.id;}
    if(s==='parado'){revisaPrecios();boGo('piloto');return;}
  }

  /* arranque: propuestas de precio y reloj de lo programado (solo en la pestaña visible) */
  setTimeout(()=>{try{revisaPrecios();tick();}catch(e){console.error(e);}},1500);
  setInterval(()=>{try{tick();}catch(e){console.error(e);}},30000);
  setInterval(()=>{try{revisaPrecios();}catch(e){}},3600e3);
  return {emit,activa,aprobar,descartar,avanzar24h,simular,tick,REGLAS,get estado(){return DB.piloto;}};
})();
window.Piloto=Piloto;
