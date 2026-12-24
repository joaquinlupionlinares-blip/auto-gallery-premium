/* ============ DEMO-CAR · trastienda (1/2): marco, inicio, clientes, agenda, equipo, stock ============ */
'use strict';
const BO={view:'inicio',views:{},week:0,agFilter:'',srcFilter:''};
const SRC={web:['Web','src-web'],ia:['Agente IA','src-ia'],ig:['Instagram','src-ig'],portal:['Portal','src-portal'],tel:['Teléfono','src-tel'],wa:['WhatsApp','src-tel']};
const COLS=[['nuevo','Nuevos','#ff4d5e'],['contactado','Contactados','#ffb020'],['cita','Cita / prueba','#4b8bff'],['negociacion','Negociación','#9b7bff'],['vendido','Vendidos','#2ed47a']];
const TIPOS={prueba:['Prueba','#4b8bff'],tasacion:['Tasación','#ffb020'],entrega:['Entrega','#2ed47a'],video:['Videollamada','#9b7bff'],visita:['Visita','#ff4b2b']};
const CHK=['Coche limpio y aspirado','Depósito o batería llenos','Documentación y seguro de prueba','Recordatorio enviado al cliente'];
const ST={sala:'En sala',prueba:'En prueba',descanso:'Descanso',fuera:'Fuera'};
const carTxt=(id,txt)=>carById(id)?.nombre||txt||'—';
const srcTag=s=>`<span class="src ${SRC[s]?.[1]||''}">${SRC[s]?.[0]||s}</span>`;
function timerTag(l){if(l.col!=='nuevo')return l.resp!=null?`<span class="timer t-ok">✓ ${l.resp} min</span>`:'';const m=Math.round((Date.now()-l.at)/60000);const c=m<15?'t-ok':m<=30?'t-amb':'t-red';const txt=m<60?m+' min':Math.floor(m/60)+' h';return `<span class="timer ${c}">⏱ ${txt} sin respuesta</span>`;}
const flames=n=>'🔥'.repeat(n||1);
function clearNew(arr){setTimeout(()=>{arr.forEach(x=>delete x.nuevo);save();},4500);}

/* ---------- navegación ---------- */
function boGo(v){
  if(!BO.views[v])v='inicio';BO.view=v;
  $$('#boNav button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));
  $('#boSide').classList.remove('open');
  const el=$('#boView');el.style.animation='none';el.offsetHeight;el.style.animation='';
  el.innerHTML=BO.views[v].html();fillAll(el);BO.views[v].after?.(el);
  window.scrollTo({top:0});badges();
}
$('#boNav').addEventListener('click',e=>{const b=e.target.closest('button[data-v]');if(b)boGo(b.dataset.v);});
$('#boBurger').onclick=()=>$('#boSide').classList.toggle('open');
Bus.on('bo:show',({view})=>boGo(view||BO.view));
Bus.on('bo:changed',()=>{badges();if(!document.body.classList.contains('mode-bo'))return;const v=BO.view;if(BO.views[v]?.live&&$('#drawer').hidden&&$('#modalBg').hidden)BO.views[v].live($('#boView'));});
ACT['bo-go']=a=>boGo(a.dataset.v);
function badges(){
  const set=(id,n)=>{const e=$('#'+id);if(e)e.textContent=n||'';};
  set('nLeads',DB.leads.filter(l=>l.col==='nuevo').length);
  set('nCitas',DB.citas.filter(c=>c.dia===dk(new Date())).length);
  set('nIa',DB.convs.filter(c=>c.nuevo).length);
  set('nRes',DB.resenas.filter(r=>!r.resp).length);
  set('nTas',DB.tasaciones.filter(t=>t.st==='new').length);
  set('nChat',DB.chatUnread||0);
  const nb=DB.notifs.filter(n=>n.nuevo).length;$('#bellCount').hidden=!nb;$('#bellCount').textContent=nb;
}
/* reloj */
setInterval(()=>{const d=new Date();$('#boClock').textContent=`${DIAS_L[d.getDay()]} ${d.getDate()} · ${hhmm(d)}`;},1000);
/* avisos */
$('#bellBtn').onclick=e=>{e.stopPropagation();const p=$('#bellPop');if(!p.hidden){p.hidden=true;return;}
  p.innerHTML=DB.notifs.slice(0,12).map((n,i)=>`<div class="bp ${n.nuevo?'new':''}" data-i="${i}"><span>${n.nuevo?'●':'○'}</span><div>${esc(n.t)}<small>${esc(n.s)} · ${hace(n.at)}</small></div></div>`).join('')||'<p class="mut" style="padding:12px">Sin avisos</p>';p.hidden=false;};
$('#bellPop').onclick=e=>{const b=e.target.closest('.bp');if(!b)return;const n=DB.notifs[+b.dataset.i];n.nuevo=false;save();$('#bellPop').hidden=true;boGo(n.go);};
document.addEventListener('click',e=>{if(!e.target.closest('#bellPop,#bellBtn'))$('#bellPop').hidden=true;if(!e.target.closest('.bo-search'))$('#boSearchRes').hidden=true;});
/* buscador */
$('#boSearch').addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase();const r=$('#boSearchRes');if(q.length<2){r.hidden=true;return;}
  const res=[...DB.leads.filter(l=>l.nom.toLowerCase().includes(q)).slice(0,4).map(l=>`<button data-sl="${l.id}">⚡ ${esc(l.nom)}<small>Cliente · ${esc(carTxt(l.car,l.carTxt))}</small></button>`),
    ...CARS.filter(c=>c.nombre.toLowerCase().includes(q)).map(c=>`<button data-sc="${c.id}">⛟ ${esc(c.nombre)}<small>Stock · ${eur(c.precio)}</small></button>`),
    ...DB.citas.filter(c=>c.nom.toLowerCase().includes(q)).slice(0,3).map(c=>`<button data-sa="${c.id}">▦ ${esc(c.nom)}<small>Cita · ${fmtDia(c.dia).split(' de ')[0]} ${c.h}</small></button>`)];
  r.innerHTML=res.join('')||'<p class="mut" style="padding:10px;margin:0">Sin resultados</p>';r.hidden=false;});
$('#boSearchRes').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('#boSearchRes').hidden=true;$('#boSearch').value='';
  if(b.dataset.sl){boGo('leads');openLead(+b.dataset.sl);}else if(b.dataset.sc){boGo('stock');}else if(b.dataset.sa){const c=DB.citas.find(x=>x.id==b.dataset.sa);BO.week=Math.round((monday(fromDk(c.dia))-monday())/(7*864e5));boGo('agenda');openCita(c.id);}};

/* ---------- gráficos ---------- */
function spark(vals,col='#ff8a3d'){const w=120,h=50,mx=Math.max(...vals),mn=Math.min(...vals);const pts=vals.map((v,i)=>[i*w/(vals.length-1),h-6-(v-mn)/(mx-mn||1)*(h-14)]);const d='M'+pts.map(p=>p.join(' ')).join(' L');return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs><linearGradient id="sg${col.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".35"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><path d="${d} L${w} ${h} L0 ${h}Z" fill="url(#sg${col.slice(1)})"/><path d="${d}" fill="none" stroke="${col}" stroke-width="2"/></svg>`;}
function leadsChart(){
  const ch=[['web','Web','#4b8bff'],['ia','Agente IA','#9b7bff'],['ig','Instagram','#e1306c'],['portal','Portales','#ffb020'],['tel','Teléfono','#2ed47a']];
  const days=[...Array(14)].map((_,i)=>addDays(new Date(),i-13));
  const data=days.map((d,i)=>ch.map(([k],j)=>{let v=1+hash(dk(d)+k)%(k==='ia'?5:k==='web'?6:4);if(k==='ia')v+=Math.floor(i/4);if(i===13)v+=DB.leads.filter(l=>l.src===k&&dk(l.at)===dk(d)).length;if(d.getDay()===0)v=Math.round(v*(k==='ia'?1:.3));return v;}));
  const W=640,H=220,pb=26,pl=26,mx=Math.max(...data.map(r=>r.reduce((a,b)=>a+b,0)));const bw=(W-pl)/14*.62;
  let s=`<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">`;
  for(let g=0;g<=4;g++){const y=H-pb-(H-pb-10)*g/4;s+=`<line x1="${pl}" x2="${W}" y1="${y}" y2="${y}" stroke="rgba(255,255,255,.06)"/><text x="0" y="${y+4}">${Math.round(mx*g/4)}</text>`;}
  data.forEach((r,i)=>{let y=H-pb;const x=pl+(W-pl)/14*i+((W-pl)/14-bw)/2;r.forEach((v,j)=>{const h=(H-pb-10)*v/mx;y-=h;s+=`<rect x="${x}" y="${y}" width="${bw}" height="${Math.max(0,h-1.5)}" rx="3" fill="${ch[j][2]}"><title>${ch[j][1]}: ${v}</title><animate attributeName="height" from="0" to="${Math.max(0,h-1.5)}" dur=".7s" fill="freeze"/></rect>`;});
    if(i%2===1||i===13)s+=`<text x="${x+bw/2}" y="${H-8}" text-anchor="middle">${i===13?'hoy':days[i].getDate()}</text>`;});
  return s+`</svg><div class="legend">${ch.map(c=>`<span><i style="background:${c[2]}"></i>${c[1]}</span>`).join('')}</div>`;
}

/* =====================================================================
   INICIO
   ===================================================================== */
BO.views.inicio={
  html(){
    const h=new Date().getHours();const hola=h<14?'Buenos días':h<21?'Buenas tardes':'Buenas noches';
    const sinResp=DB.leads.filter(l=>l.col==='nuevo'&&Date.now()-l.at>15*60000);
    const hoy=DB.citas.filter(c=>c.dia===dk(new Date()));const sinPrep=hoy.filter(c=>!c.chk.slice(0,3).every(Boolean));
    const gti=carById('gti');const res=DB.resenas.filter(r=>!r.resp&&r.st<=3);
    const leadsHoy=DB.leads.filter(l=>dk(l.at)===dk(new Date())).length+6;
    const ventas=14+DB.leads.filter(l=>l.col==='vendido'&&Date.now()-l.at<30*864e5).length;
    const semana=DB.citas.filter(c=>{const d=fromDk(c.dia);return d>=monday()&&d<addDays(monday(),7);}).length;
    const brief=[];
    if(sinResp.length)brief.push(`<li>⚡ <span><b>${sinResp.length} cliente${sinResp.length>1?'s':''} sin respuesta</b> desde hace más de 15 minutos (${esc(sinResp.map(l=>l.nom.split(' ')[0]).join(', '))}).</span><button class="btn btn-acc btn-xs" data-act="auto-assign">Asignar ahora</button></li>`);
    if(hoy.length)brief.push(`<li>▦ <span>Hoy hay <b>${hoy.length} citas</b>${sinPrep.length?`; ${sinPrep.length} coche${sinPrep.length>1?'s':''} aún sin preparar`:', todo preparado'}.</span><button class="btn btn-dark btn-xs" data-act="bo-go" data-v="agenda">Ver agenda</button></li>`);
    if(gti.dias>45&&!DB.precios.gti)brief.push(`<li>€ <span>El <b>Golf GTI</b> lleva ${gti.dias} días. Hay 12 parecidos en tu zona a 30.790 € de media: te sugiero <b>bajarlo 700 €</b>.</span><button class="btn btn-dark btn-xs" data-act="ia-price" data-id="gti">Aplicar</button></li>`);
    if(res.length)brief.push(`<li>★ <span>Reseña de <b>${res[0].st} estrellas</b> de ${esc(res[0].nom)} sin responder. Te he preparado una respuesta.</span><button class="btn btn-dark btn-xs" data-act="bo-go" data-v="resenas">Revisar</button></li>`);
    brief.push(`<li>✦ <span>Esta noche he atendido <b>14 conversaciones</b> y cerrado <b>2 citas</b> fuera de horario.</span><button class="btn btn-dark btn-xs" data-act="bo-go" data-v="ia">Ver</button></li>`);
    return `<div class="bo-h"><div><h1>${hola}, Marta</h1><p>${fmtDia(dk(new Date())).replace(/^\w/,c=>c.toUpperCase())} · así va el concesionario hoy</p></div>
      <div class="acts"><button class="btn btn-acc btn-sm" data-act="simulate">▶ Simular actividad en directo</button><button class="btn btn-ghost btn-sm" data-act="reset-demo">↺ Reiniciar demo</button></div></div>
    <div class="ai-brief"><div class="chat-av">L</div><div style="flex:1"><b>Resumen de Lía para hoy</b><ul>${brief.join('')}</ul></div></div>
    <div class="bo-grid g4" style="margin-top:18px">
      <div class="card kpi"><small>Clientes nuevos hoy</small><b data-cu="${leadsHoy}">0</b><span class="d up">▲ 23 % vs. semana pasada</span>${spark([3,5,4,6,5,7,6,8,7,9,8,leadsHoy])}</div>
      <div class="card kpi"><small>Citas esta semana</small><b data-cu="${semana}">0</b><span class="d up">▲ ${Math.max(1,semana-9)} más que la anterior</span>${spark([6,7,5,8,9,8,10,9,11,10,12,semana],'#4b8bff')}</div>
      <div class="card kpi"><small>Ventas del mes</small><b data-cu="${ventas}">0</b><span class="d up">▲ objetivo 20 · vais al ${Math.round(ventas/20*100)} %</span>${spark([1,2,4,5,6,8,9,10,11,12,13,ventas],'#2ed47a')}</div>
      <div class="card kpi"><small>Tiempo medio de respuesta</small><b>4 min</b><span class="d up">▼ antes 3 h 20 min</span>${spark([60,48,40,30,22,18,12,9,7,6,5,4],'#9b7bff')}</div>
    </div>
    <div class="bo-grid g21" style="margin-top:18px">
      <div class="card"><h3>Clientes por canal <small>últimos 14 días</small></h3>${leadsChart()}</div>
      <div class="card"><h3>Embudo del mes</h3><div class="funnel">${[['Visitas a fichas',8420,100],['Clientes',612,78],['Citas',184,56],['Pruebas',121,42],['Ventas',ventas,24]].map(f=>`<div class="fun"><span>${f[0]}</span><div class="bar" data-w="${f[2]}" style="width:0">${num(f[1])}</div></div>`).join('')}</div>
        <p class="mut" style="font-size:12.5px;margin:12px 0 0">Conversión de cita a venta: <b style="color:#fff">${Math.round(ventas/184*100)} %</b></p></div>
    </div>
    <div class="bo-grid g21" style="margin-top:18px">
      <div class="card"><h3><span class="dot-live"></span> Actividad en directo <small>se actualiza sola</small></h3><div class="feed" id="feed">${feedHtml()}</div></div>
      <div class="card"><h3>Equipo ahora</h3><div class="team-mini">${Object.keys(STAFF).map(n=>`<div class="tm">${av(n)}<div><b>${esc(STAFF[n].n)}</b><small>${esc(STAFF[n].rol)}</small></div><span class="st st-${DB.staffSt[n]}">${ST[DB.staffSt[n]]}</span></div>`).join('')}</div></div>
    </div>`;
  },
  after(el){$$('[data-cu]',el).forEach(b=>countUp(b,+b.dataset.cu));setTimeout(()=>$$('.fun .bar',el).forEach(b=>b.style.width=b.dataset.w+'%'),100);clearNew(DB.feed);},
  live(el){const f=$('#feed',el);if(f){f.innerHTML=feedHtml();clearNew(DB.feed);}}
};
function feedHtml(){return DB.feed.slice(0,14).map(f=>`<div class="fi ${f.nuevo?'new':''}"><div class="ico">${f.ico}</div><div>${esc(f.t)}<small>${hace(f.at)}</small></div></div>`).join('');}
ACT['auto-assign']=()=>{let i=0;DB.leads.filter(l=>l.col==='nuevo'&&!l.asig).forEach(l=>{l.asig=COMERCIALES[i++%3];});DB.chat.sala.push({a:'Lía',t:Date.now(),m:'He repartido los clientes sin responder entre Javier, Lucía y Dani según su carga. Tenéis el aviso en el móvil.',bot:true});DB.chatUnread=(DB.chatUnread||0)+1;save();toast('✅ Asignados. Cada comercial ha recibido el aviso en el móvil.');boGo(BO.view);};
ACT['reset-demo']=async()=>{if(!confirm('¿Reiniciar la demo? Se borran las citas, clientes, documentos y fichajes que hayas creado.'))return;['democar-favs','democar-rol','democar-yo'].forEach(k=>localStorage.removeItem(k));localStorage.removeItem(DB_KEY);try{await window.Adm?.files.clear();}catch(e){}location.hash='';location.reload();};

/* =====================================================================
   CLIENTES (CRM en kanban)
   ===================================================================== */
BO.views.leads={
  html(){
    const l=DB.leads.filter(x=>!BO.srcFilter||x.src===BO.srcFilter);
    return `<div class="bo-h"><div><h1>Clientes</h1><p>Arrastra las tarjetas para moverlas. El reloj se pone rojo si alguien espera más de 15 minutos.</p></div>
      <div class="acts"><select id="srcSel"><option value="">Todos los canales</option>${Object.entries(SRC).filter(([k])=>k!=='wa').map(([k,v])=>`<option value="${k}" ${BO.srcFilter===k?'selected':''}>${v[0]}</option>`).join('')}</select><button class="btn btn-acc btn-sm" data-act="new-lead">+ Nuevo cliente</button></div></div>
    <div class="kanban" id="kanban">${COLS.map(([k,t,c])=>{const items=l.filter(x=>x.col===k);const val=items.reduce((a,x)=>a+(carById(x.car)?.precio||0),0);
      return `<div class="kcol" data-col="${k}"><div class="kcol-h"><i style="background:${c}"></i>${t}<small>${items.length}</small></div>${val?`<div class="kcol-h" style="padding-top:0"><em>${eur(val)} en juego</em></div>`:''}${items.map(leadCard).join('')}</div>`;}).join('')}</div>`;
  },
  after(el){
    $('#srcSel',el).onchange=e=>{BO.srcFilter=e.target.value;boGo('leads');};
    const kb=$('#kanban',el);let dragId=null;
    kb.addEventListener('dragstart',e=>{const c=e.target.closest('.lead');if(!c)return;dragId=+c.dataset.id;c.classList.add('dragging');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',dragId);});
    kb.addEventListener('dragend',e=>{e.target.closest('.lead')?.classList.remove('dragging');$$('.kcol',kb).forEach(c=>c.classList.remove('over'));});
    kb.addEventListener('dragover',e=>{const col=e.target.closest('.kcol');if(!col)return;e.preventDefault();$$('.kcol',kb).forEach(c=>c.classList.toggle('over',c===col));});
    kb.addEventListener('drop',e=>{const col=e.target.closest('.kcol');if(!col||dragId==null)return;e.preventDefault();moveLead(dragId,col.dataset.col);dragId=null;});
    kb.addEventListener('click',e=>{const c=e.target.closest('.lead');if(c)openLead(+c.dataset.id);});
    clearNew(DB.leads);
  },
  live(){boGo('leads');}
};
function leadCard(l){return `<div class="lead ${l.nuevo?'new':''}" draggable="true" data-id="${l.id}"><div class="lead-t"><b>${esc(l.nom)}</b>${l.asig?av(l.asig,'av-s'):'<span class="timer t-amb">Sin asignar</span>'}</div>
  <div class="car-l">${esc(carTxt(l.car,l.carTxt))}</div><div class="lead-f">${srcTag(l.src)}${timerTag(l)}<span class="score" title="Interés">${flames(l.score)}</span></div></div>`;}
function moveLead(id,col,opt={}){
  const l=DB.leads.find(x=>x.id===id);if(!l||l.col===col)return;const was=l.col;l.col=col;
  if(was==='nuevo'&&l.resp==null)l.resp=Math.max(1,Math.round((Date.now()-l.at)/60000));
  (l.hist=l.hist||[]).push([Date.now(),`Movido a «${COLS.find(c=>c[0]===col)[1]}»`]);
  if(col==='vendido'){const c=carById(l.car);if(c)DB.estadoCoche[c.id]='vendido';
    DB.feed.unshift({ico:'€',t:`¡Vendido! ${c?c.nombre:'Coche'} a ${l.nom}`,at:Date.now(),nuevo:true});
    DB.tareas.unshift({id:nid(),t:`Preparar entrega: ${c?c.nombre:''} para ${l.nom}`,a:'Sergio',due:'esta semana',done:false,nuevo:true});
    DB.chat.sala.push({a:'Lía',t:Date.now(),m:`🎉 ¡Venta cerrada por ${l.asig||'el equipo'}! ${l.nom} se lleva el ${c?c.nombre:'coche'}. Sergio, tienes la tarea de preparar la entrega. Pediré la reseña 7 días después.`,bot:true});DB.chatUnread=(DB.chatUnread||0)+1;
    if(!opt.silent)toast('🎉 ¡Venta! Se avisa al taller para la entrega y se pedirá reseña en 7 días.',4000);}
  else if(!opt.silent)toast(`Movido a «${COLS.find(c=>c[0]===col)[1]}»`);
  save();if(!opt.silent)boGo('leads');
}
function aiReply(l){
  const c=carById(l.car);const f=l.nom.split(' ')[0];const me=l.asig||'Javier';const m=(l.msg||'').toLowerCase();
  if(/parte del pago|admit|tasa/.test(m))return `Hola ${f}, soy ${me}, de ${BRAND.corto}. ¡Claro que sí! Mándame 6 fotos de tu coche, los km y la ficha técnica y en menos de 2 horas tienes la tasación. ${c?`Y sí, el ${c.nombre} tiene ${c.plazas} plazas. `:''}¿Te va bien venir a verlo y lo tasamos ese mismo día?`;
  if(/cargador|incluye/.test(m))return `Hola ${f}, soy ${me}, de ${BRAND.corto}. El precio incluye el cable de carga; el cargador de pared te lo instalamos con un 20 % de descuento (unos 690 € instalado). ¿Tienes plaza de garaje propia? Si quieres, te reservo una prueba esta semana.`;
  if(/financ|entrada|meses/.test(m))return `Hola ${f}, soy ${me}, de ${BRAND.corto}. Con 15.000 € de entrada y 60 meses, el ${c?c.nombre:'coche'} te sale en ${c?eur(cuota(c.precio,60,15000)):'—'}/mes. Te preparo el estudio hoy mismo, solo necesito tu DNI y la última nómina. ¿Te lo mando por aquí?`;
  if(/color/.test(m))return `Hola ${f}, soy ${me}, de ${BRAND.corto}. Ahora mismo lo tenemos en ${c?c.color.toLowerCase():'este color'}, pero en 2 semanas nos entra uno en blanco. ¿Quieres que te lo reserve antes de publicarlo?`;
  return `Hola ${f}, soy ${me}, de ${BRAND.corto}. Gracias por escribirnos por el ${c?c.nombre:'coche'}. ¿Cuándo te vendría bien verlo? Te lo tenemos preparado, limpio y con el depósito lleno.`;
}
function openLead(id){
  const l=DB.leads.find(x=>x.id===id);if(!l)return;const c=carById(l.car);
  openDrawer(`<span class="kicker">${srcTag(l.src)} · ${hace(l.at)}</span><h2 style="font-size:28px">${esc(l.nom)}</h2><p class="mut" style="margin:4px 0 14px">${esc(l.tel||'Sin teléfono')} · interés ${flames(l.score)}</p>
    ${c?`<div class="found"><img src="${c.img}" style="width:92px;height:58px;object-fit:cover;border-radius:10px" alt=""><div><b>${esc(c.nombre)}</b><br><small class="mut">${eur(c.precio)} · ${c.dias} días en stock</small></div></div>`:`<div class="found"><div class="ico">🚘</div><div><b>${esc(l.carTxt||'—')}</b></div></div>`}
    <div class="panel" style="padding:14px;margin-bottom:14px"><small class="mut">Mensaje del cliente</small><p style="margin:6px 0 0">${esc(l.msg||'')}</p></div>
    <div class="field"><label>Asignado a</label><select id="ldAsig"><option value="">Sin asignar</option>${COMERCIALES.concat('Marta','Sergio').map(a=>`<option ${l.asig===a?'selected':''}>${a}</option>`).join('')}</select></div>
    <div class="field"><label>Mover a</label><div class="chips" id="ldCol">${COLS.map(([k,t])=>`<button class="${l.col===k?'on':''}" data-col="${k}">${t}</button>`).join('')}</div></div>
    <div class="field"><label>Respuesta por WhatsApp <button class="link" id="ldAi" style="margin-left:8px">✦ Escribir con IA</button></label><textarea id="ldMsg" rows="5" placeholder="Escribe o deja que la IA la redacte…"></textarea></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-ok btn-sm" id="ldSend">💬 Enviar por WhatsApp</button><button class="btn btn-dark btn-sm" id="ldCall">📞 Llamar</button></div>
    <h3 style="margin:22px 0 10px;font-size:16px">Historial</h3><div class="timeline">${[[l.at,'Entra por '+(SRC[l.src]?.[0]||l.src)],...(l.hist||[])].reverse().map(h=>`<div class="tl"><b>${esc(h[1])}</b><small>${hace(h[0])}</small></div>`).join('')}</div>`);
  $('#ldAsig').onchange=e=>{l.asig=e.target.value||null;(l.hist=l.hist||[]).push([Date.now(),'Asignado a '+(l.asig||'nadie')]);save();toast(l.asig?`Asignado a ${l.asig}. Le llega un aviso al móvil.`:'Sin asignar');if(BO.view==='leads')boGo('leads');};
  $('#ldCol').onclick=e=>{const b=e.target.closest('button');if(!b)return;closeDrawer();moveLead(l.id,b.dataset.col);};
  $('#ldAi').onclick=()=>typewrite($('#ldMsg'),aiReply(l),10);
  $('#ldSend').onclick=()=>{const t=$('#ldMsg').value.trim();if(!t){toast('Escribe un mensaje o pulsa «Escribir con IA»');return;}(l.hist=l.hist||[]).push([Date.now(),'WhatsApp enviado: '+t.slice(0,60)+'…']);if(l.col==='nuevo'){l.resp=Math.max(1,Math.round((Date.now()-l.at)/60000));l.col='contactado';}save();closeDrawer();toast('💬 Enviado por WhatsApp');boGo(BO.view);};
  $('#ldCall').onclick=()=>toast(`📞 Llamando a ${esc(l.nom)}… (en la versión real, desde el móvil o la centralita)`);
  if(l.nuevo){delete l.nuevo;save();}
}
ACT['new-lead']=()=>openModal(`<h2 style="font-size:28px">Nuevo cliente</h2><form id="nlForm" style="margin-top:14px"><div class="field"><label>Nombre</label><input name="n" required></div><div class="field"><label>Teléfono</label><input name="t"></div>
  <div class="field"><label>Coche</label><select name="c">${CARS.map(c=>`<option value="${c.id}">${esc(c.nombre)}</option>`).join('')}</select></div><div class="field"><label>Canal</label><select name="s"><option value="tel">Teléfono</option><option value="web">Web</option><option value="ig">Instagram</option><option value="portal">Portal</option></select></div>
  <div class="field"><label>Nota</label><input name="m" placeholder="Qué busca"></div><button class="btn btn-acc" style="width:100%">Crear</button></form>`);
document.addEventListener('submit',e=>{if(e.target.id!=='nlForm')return;e.preventDefault();const f=new FormData(e.target);DB.leads.unshift({id:nid(),nom:f.get('n'),tel:f.get('t'),car:f.get('c'),src:f.get('s'),col:'nuevo',at:Date.now(),asig:null,score:2,msg:f.get('m')||'Alta manual',nuevo:true});save();closeModal();boGo('leads');});

/* =====================================================================
   AGENDA
   ===================================================================== */
const H0=9,H1=21,RH=56;
BO.views.agenda={
  html(){
    const wk=addDays(monday(),BO.week*7);const days=[...Array(6)].map((_,i)=>addDays(wk,i));
    const ev=(c,lane=0,nl=1)=>{const [h,m]=c.h.split(':').map(Number);const top=(h-H0+m/60)*RH+2,ht=c.dur/60*RH-4;const car=carById(c.car);const warn=!c.chk.slice(0,3).every(Boolean)&&(c.dia===dk(new Date())||c.dia===dk(addDays(new Date(),1)))&&c.tipo!=='video';
      return `<div class="ev ev-${c.tipo} ${c.nuevo?'new':''}" style="top:${top}px;height:${Math.max(ht,24)}px;left:calc(3px + (100% - 6px) * ${lane}/${nl});width:calc((100% - 6px) / ${nl} - 3px);right:auto" data-cita="${c.id}" title="${c.h} · ${esc(c.nom)} · ${TIPOS[c.tipo][0]}${car?' · '+esc(car.modelo):''}">${nl>=3?`<b>${c.h}</b><span style="display:block;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(c.nom.split(' ')[0])}</span>${warn||!c.conf?'<span class="alert" style="top:3px;right:4px;font-size:9px">●</span>':''}</div>`:`${warn?'<span class="alert" title="Coche sin preparar">⚠</span>':''}${!c.conf?'<span class="alert" title="Sin confirmar" style="right:18px">?</span>':''}<b>${c.h} · ${esc(c.nom)}</b>${ht>40?`${TIPOS[c.tipo][0]} · ${esc(car?car.modelo:'su coche')}`:''}${ht>60?`<br><span style="opacity:.7">${esc(c.asig)}${c.src==='web'?' · web':c.src==='ia'?' · IA':''}</span>`:''}</div>`}`;};
    const now=new Date();const nowTop=(now.getHours()-H0+now.getMinutes()/60)*RH;
    return `<div class="bo-h"><div><h1>Agenda</h1><p>Semana del ${wk.getDate()} de ${['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'][wk.getMonth()]}. Pulsa un hueco para crear una cita.</p></div>
      <div class="acts"><div class="seg"><button data-wk="-1">‹</button><button data-wk="0" class="${BO.week===0?'on':''}">Hoy</button><button data-wk="1">›</button></div>
      <select id="agSel"><option value="">Todo el equipo</option>${COMERCIALES.concat('Sergio').map(a=>`<option ${BO.agFilter===a?'selected':''}>${a}</option>`).join('')}</select><button class="btn btn-acc btn-sm" data-act="new-cita">+ Nueva cita</button></div></div>
    <div class="legend-ev" style="margin-bottom:12px">${Object.values(TIPOS).map(t=>`<span style="--c:${t[1]}">${t[0]}</span>`).join('')}<span style="--c:transparent">⚠ coche sin preparar</span><span style="--c:transparent">? sin confirmar</span></div>
    <div class="cal-wrap"><div class="cal"><div class="cal-hd" style="border-left:0"></div>${days.map(d=>`<div class="cal-hd ${dk(d)===dk(now)?'today':''}">${DIAS[d.getDay()]}<b>${d.getDate()}</b></div>`).join('')}
      <div>${[...Array(H1-H0)].map((_,i)=>`<div class="cal-time">${H0+i}:00</div>`).join('')}</div>
      ${days.map(d=>{const k=dk(d);return `<div class="cal-col" data-day="${k}">${[...Array(H1-H0)].map((_,i)=>`<div class="cal-cell" data-h="${H0+i}"></div>`).join('')}${lanes(DB.citas.filter(c=>c.dia===k&&(!BO.agFilter||c.asig===BO.agFilter))).map(x=>ev(x.c,x.lane,x.n)).join('')}${k===dk(now)&&nowTop>0&&nowTop<(H1-H0)*RH?`<div class="now-line" style="top:${nowTop}px"></div>`:''}</div>`;}).join('')}
    </div></div>`;
  },
  after(el){
    $$('[data-wk]',el).forEach(b=>b.onclick=()=>{const v=+b.dataset.wk;BO.week=v===0?0:BO.week+v;boGo('agenda');});
    $('#agSel',el).onchange=e=>{BO.agFilter=e.target.value;boGo('agenda');};
    $('.cal',el).addEventListener('click',e=>{const ev=e.target.closest('[data-cita]');if(ev){openCita(+ev.dataset.cita);return;}const cell=e.target.closest('.cal-cell');if(cell){const day=cell.parentElement.dataset.day;newCita(day,String(cell.dataset.h).padStart(2,'0')+':00');}});
    clearNew(DB.citas);
    const t=$('.now-line',el);if(t)setTimeout(()=>t.scrollIntoView({block:'center',behavior:'smooth'}),200);
  },
  live(){boGo('agenda');}
};
function lanes(list){const ev=list.map(c=>{const [h,m]=c.h.split(':').map(Number);return {c,s:h*60+m,e:h*60+m+c.dur};}).sort((a,b)=>a.s-b.s);const out=[];let cl=[],end=-1;
  const flush=()=>{const le=[];cl.forEach(x=>{let i=le.findIndex(e=>e<=x.s);if(i<0){i=le.length;le.push(0);}le[i]=x.e;x.lane=i;});cl.forEach(x=>x.n=le.length);out.push(...cl);cl=[];};
  ev.forEach(x=>{if(cl.length&&x.s>=end){flush();end=-1;}cl.push(x);end=Math.max(end,x.e);});if(cl.length)flush();return out;}
function openCita(id){
  const c=DB.citas.find(x=>x.id===id);if(!c)return;const car=carById(c.car);
  const draw=()=>{openDrawer(`<span class="kicker" style="color:${TIPOS[c.tipo][1]}">${TIPOS[c.tipo][0]}${c.src==='web'?' · reservada en la web':c.src==='ia'?' · cerrada por la IA':''}</span><h2 style="font-size:28px">${esc(c.nom)}</h2><p class="mut" style="margin:4px 0 14px">${esc(fmtDia(c.dia))} · ${c.h} · ${c.dur} min${c.tel?' · '+esc(c.tel):''}</p>
    ${car?`<div class="found"><img src="${car.img}" style="width:92px;height:58px;object-fit:cover;border-radius:10px" alt=""><div><b>${esc(car.nombre)}</b><br><small class="mut">${eur(car.precio)}</small></div></div>`:''}
    ${c.extra?.length?`<div class="f-urg" style="margin-bottom:12px">El cliente también quiere: ${esc(c.extra.join(' y '))}</div>`:''}
    <div class="field"><label>Le atiende</label><select id="ctAsig">${COMERCIALES.concat('Marta','Sergio').map(a=>`<option ${c.asig===a?'selected':''}>${a}</option>`).join('')}</select></div>
    <h3 style="font-size:16px;margin:16px 0 10px">Preparación del coche</h3>${CHK.map((t,i)=>`<label class="chk ${c.chk[i]?'done':''}"><input type="checkbox" data-k="${i}" ${c.chk[i]?'checked':''}><span>${t}</span></label>`).join('')}
    <div class="f-urg" style="margin:14px 0;${c.conf?'background:rgba(46,212,122,.08);border-color:rgba(46,212,122,.25);color:#9ff5c6':''}">${c.conf?'✓ Confirmada por el cliente':'? El cliente aún no ha confirmado'}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-ok btn-sm" id="ctRem">💬 Enviar recordatorio</button><button class="btn btn-dark btn-sm" id="ctDel">Cancelar cita</button></div>`);
    $('#ctAsig').onchange=e=>{c.asig=e.target.value;save();toast(`Ahora la lleva ${c.asig}. Le llega el aviso.`);};
    $$('[data-k]',$('#drawer')).forEach(i=>i.onchange=()=>{c.chk[+i.dataset.k]=i.checked?1:0;save();i.closest('.chk').classList.toggle('done',i.checked);if(c.chk.slice(0,3).every(Boolean))toast('✅ Coche listo para la cita');});
    $('#ctRem').onclick=()=>{c.conf=true;c.chk[3]=1;save();toast('💬 Recordatorio enviado. El cliente ha confirmado.');draw();};
    $('#ctDel').onclick=()=>{if(!confirm('¿Cancelar esta cita?'))return;DB.citas=DB.citas.filter(x=>x!==c);save();closeDrawer();toast('Cita cancelada. Se avisa al cliente por WhatsApp.');boGo('agenda');};
  };
  draw();if(c.nuevo){delete c.nuevo;save();}
}
Bus.on('drawer:closed',()=>{if(document.body.classList.contains('mode-bo')&&['agenda','leads'].includes(BO.view))boGo(BO.view);});
function newCita(day=dk(new Date()),h='10:00'){
  openModal(`<h2 style="font-size:28px">Nueva cita</h2><form id="ncForm" style="margin-top:14px"><div class="bo-grid g2" style="gap:12px">
    <div class="field"><label>Cliente</label><input name="n" required></div><div class="field"><label>Teléfono</label><input name="t"></div>
    <div class="field"><label>Tipo</label><select name="tp">${Object.entries(TIPOS).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('')}</select></div><div class="field"><label>Coche</label><select name="c">${CARS.map(c=>`<option value="${c.id}">${esc(c.nombre)}</option>`).join('')}</select></div>
    <div class="field"><label>Día</label><input type="date" name="d" value="${day}"></div><div class="field"><label>Hora</label><input type="time" name="h" value="${h}" step="900"></div>
    <div class="field"><label>Le atiende</label><select name="a">${COMERCIALES.concat('Sergio').map(a=>`<option>${a}</option>`).join('')}</select></div><div class="field"><label>Duración</label><select name="du"><option value="30">30 min</option><option value="60" selected>1 hora</option><option value="90">1 h 30</option></select></div></div>
    <label class="cmp-chk" style="margin:6px 0 14px"><input type="checkbox" name="wa" checked> Enviar confirmación por WhatsApp al cliente</label><button class="btn btn-acc" style="width:100%">Crear cita</button></form>`);
}
ACT['new-cita']=()=>newCita();
document.addEventListener('submit',e=>{if(e.target.id!=='ncForm')return;e.preventDefault();const f=new FormData(e.target);const d=f.get('d');
  DB.citas.push({id:nid(),dia:d,h:f.get('h'),dur:+f.get('du'),tipo:f.get('tp'),nom:f.get('n'),tel:f.get('t'),car:f.get('c'),asig:f.get('a'),conf:!!f.get('wa'),chk:[0,0,0,f.get('wa')?1:0],nuevo:true});
  BO.week=Math.round((monday(fromDk(d))-monday())/(7*864e5));save();closeModal();toast(f.get('wa')?'✅ Cita creada y confirmación enviada':'✅ Cita creada');boGo('agenda');});

/* =====================================================================
   EQUIPO
   ===================================================================== */
BO.chan='sala';
BO.views.equipo={
  html(){
    const ventas={Javier:6,Lucía:5,Dani:4};DB.leads.filter(l=>l.col==='vendido'&&Date.now()-l.at<30*864e5&&ventas[l.asig]!=null).forEach(l=>ventas[l.asig]++);
    const rank=Object.entries(ventas).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
    const obj=n=>COMERCIALES.includes(n)?`<div class="obj"><div><span>Ventas del mes</span><b style="color:#fff">${ventas[n]} / 8</b></div><div class="meter"><i data-w="${Math.min(100,ventas[n]/8*100)}"></i></div></div>`
      :n==='Sergio'?`<div class="obj"><div><span>Coches preparados hoy</span><b style="color:#fff">3 / 5</b></div><div class="meter"><i data-w="60"></i></div></div>`
      :n==='Ana'?`<div class="obj"><div><span>Publicaciones esta semana</span><b style="color:#fff">${DB.posts.length} / 8</b></div><div class="meter"><i data-w="${Math.min(100,DB.posts.length/8*100)}"></i></div></div>`
      :`<div class="obj"><div><span>Objetivo del concesionario</span><b style="color:#fff">${Object.values(ventas).reduce((a,b)=>a+b,0)} / 20</b></div><div class="meter"><i data-w="${Object.values(ventas).reduce((a,b)=>a+b,0)/20*100}"></i></div></div>`;
    DB.chatUnread=0;save();
    return `<div class="bo-h"><div><h1>Equipo</h1><p>Quién está dónde, qué tiene que hacer cada uno y el chat interno. Todo en el móvil de cada uno.</p></div></div>
    <div class="bo-grid g3">${Object.keys(STAFF).map(n=>`<div class="card staff">${COMERCIALES.includes(n)?`<span class="rank ${rank[0]===n?'r1':''}">${rank[0]===n?'🏆 ':''}#${rank.indexOf(n)+1}</span>`:''}<div style="display:flex;gap:12px;align-items:center">${av(n)}<div><b>${esc(STAFF[n].n)}</b><br><small>${esc(STAFF[n].rol)}</small></div></div>
      <select data-st="${n}">${Object.entries(ST).map(([k,v])=>`<option value="${k}" ${DB.staffSt[n]===k?'selected':''}>${v}</option>`).join('')}</select>${obj(n)}</div>`).join('')}</div>
    <div class="bo-grid g2" style="margin-top:18px">
      <div class="card"><h3>Tareas del equipo <small>${DB.tareas.filter(t=>!t.done).length} pendientes</small></h3>
        <form id="tkForm" style="display:flex;gap:8px;margin-bottom:12px"><input class="inp" name="t" placeholder="Nueva tarea…" required style="flex:1;min-width:0"><select name="a">${Object.keys(STAFF).map(n=>`<option>${n}</option>`).join('')}</select><button class="btn btn-acc btn-sm">Añadir</button></form>
        <div class="tasks" id="tasks">${tasksHtml()}</div></div>
      <div class="card tchat"><h3>Chat interno <small>Lía avisa aquí de lo importante</small></h3>
        <div class="channels" id="chans"><button data-ch="sala" class="${BO.chan==='sala'?'on':''}"># sala</button><button data-ch="taller" class="${BO.chan==='taller'?'on':''}"># taller</button></div>
        <div class="tchat-body" id="tchat">${chatHtml()}</div>
        <form class="tchat-in" id="tcForm"><input name="m" placeholder="Escribe al equipo… (prueba: «Lía, ¿qué citas hay hoy?»)" autocomplete="off"><button class="btn btn-acc btn-sm">Enviar</button></form></div>
    </div>
    <div class="card" style="margin-top:18px"><h3>Turnos de la semana</h3><div class="tbl-wrap"><table class="shifts"><tr><th></th>${['L','M','X','J','V','S'].map(d=>`<th>${d}</th>`).join('')}</tr>
      ${Object.keys(STAFF).map((n,i)=>`<tr><td>${esc(STAFF[n].n)}</td>${[...Array(6)].map((_,d)=>{const s=turnoDe(n,d);return `<td><span class="sh sh-${s}">${{m:'Mañana',t:'Tarde',l:'Libre'}[s]}</span></td>`;}).join('')}</tr>`).join('')}</table></div></div>`;
  },
  after(el){
    setTimeout(()=>$$('.meter i',el).forEach(m=>m.style.width=m.dataset.w+'%'),100);
    $$('[data-st]',el).forEach(s=>s.onchange=()=>{DB.staffSt[s.dataset.st]=s.value;save();toast(`${s.dataset.st}: ${ST[s.value]}`);});
    $('#tasks',el).onchange=e=>{const i=e.target.closest('[data-tk]');if(!i)return;const t=DB.tareas.find(x=>x.id==i.dataset.tk);t.done=i.checked;save();i.closest('.task').classList.toggle('done',t.done);if(t.done)toast('✅ Tarea hecha');};
    $('#tkForm',el).onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);DB.tareas.unshift({id:nid(),t:f.get('t'),a:f.get('a'),due:'hoy',done:false,nuevo:true});save();$('#tasks').innerHTML=tasksHtml();e.target.reset();toast(`Tarea asignada a ${f.get('a')}. Le llega al móvil.`);};
    $('#chans',el).onclick=e=>{const b=e.target.closest('button');if(!b)return;BO.chan=b.dataset.ch;$$('#chans button').forEach(x=>x.classList.toggle('on',x===b));$('#tchat').innerHTML=chatHtml();scrollChat();};
    $('#tcForm',el).onsubmit=e=>{e.preventDefault();const inp=e.target.m;const m=inp.value.trim();if(!m)return;inp.value='';DB.chat[BO.chan].push({a:'Marta',t:Date.now(),m});save();$('#tchat').innerHTML=chatHtml();scrollChat();teamReply(m);};
    scrollChat();clearNew(DB.tareas);
  },
  live(el){const c=$('#tchat',el);if(c){c.innerHTML=chatHtml();scrollChat();}const t=$('#tasks',el);if(t)t.innerHTML=tasksHtml();DB.chatUnread=0;save();badges();}
};
/* turno de cada persona: d = 0 lunes … 5 sábado → 'm' mañana, 't' tarde, 'l' libre */
function turnoDe(n,d){const i=Object.keys(STAFF).indexOf(n);if(i<0||d<0||d>5)return 'l';const v=(i+d)%4;return d===5?(i%2?'m':'l'):v===0?'l':v%2?'m':'t';}
function tasksHtml(){return DB.tareas.slice(0,12).map(t=>`<label class="task ${t.done?'done':''} ${t.nuevo?'fi new':''}"><input type="checkbox" data-tk="${t.id}" ${t.done?'checked':''}><span>${esc(t.t)}<br><span class="due ${t.late&&!t.done?'late':''}">${esc(t.due)}</span></span>${av(t.a)}</label>`).join('');}
function chatHtml(){return DB.chat[BO.chan].map(m=>`<div class="tmsg ${m.bot?'bot':''}">${m.bot?'<div class="chat-av" style="width:32px;height:32px;font-size:13px">L</div>':av(m.a)}<div><b>${esc(m.bot?'Lía (IA)':STAFF[m.a]?.n||m.a)}</b><time>${hhmm(m.t)}</time><p>${esc(m.m)}</p></div></div>`).join('');}
function scrollChat(){const c=$('#tchat');if(c)c.scrollTop=c.scrollHeight;}
async function teamReply(m){
  const n=m.toLowerCase();await sleep(1100);let r;
  if(/l[ií]a/.test(n)){
    if(/cita|hoy|agenda/.test(n)){const hoy=DB.citas.filter(c=>c.dia===dk(new Date())).sort((a,b)=>a.h.localeCompare(b.h));r={a:'Lía',bot:true,m:hoy.length?`Hoy hay ${hoy.length} citas: `+hoy.map(c=>`${c.h} ${c.nom} (${TIPOS[c.tipo][0].toLowerCase()}, ${carById(c.car)?.modelo||'—'}, ${c.asig})`).join(' · '):'Hoy no hay citas. Buen momento para llamar a los clientes en negociación.'};}
    else if(/client|lead|respond/.test(n)){const s=DB.leads.filter(l=>l.col==='nuevo');r={a:'Lía',bot:true,m:s.length?`Hay ${s.length} clientes nuevos: ${s.map(l=>l.nom+' ('+carTxt(l.car,l.carTxt)+')').join(', ')}. El más urgente: ${s.sort((a,b)=>a.at-b.at)[0].nom}.`:'No hay clientes pendientes. ¡Todo respondido!'};}
    else if(/venta|vendid|objetivo/.test(n))r={a:'Lía',bot:true,m:`Lleváis ${14+DB.leads.filter(l=>l.col==='vendido').length} ventas este mes. Objetivo: 20. Javier va primero.`};
    else r={a:'Lía',bot:true,m:'Puedo decirte las citas de hoy, los clientes sin responder o cómo vais de ventas. Pregúntame lo que necesites.'};
  }else{const who=BO.chan==='taller'?'Sergio':COMERCIALES[hash(m)%3];r={a:who,m:['¡Recibido! 👍','Ok, me encargo.','Hecho en 5 minutos.','Perfecto, lo miro ahora.'][hash(m+'x')%4]};}
  DB.chat[BO.chan].push({...r,t:Date.now()});save();if(BO.view==='equipo'){$('#tchat').innerHTML=chatHtml();scrollChat();}
}

/* =====================================================================
   STOCK
   ===================================================================== */
const iaSug=c=>{if(DB.precios[c.id]||c.dias<30)return null;const pct=c.dias>55?2.2:1.2;const p=Math.round(c.precio*(1-pct/100)/100)*100;return {p,pct,med:Math.round(c.precio*(1-pct/100+.004)/10)*10};};
BO.views.stock={
  html(){
    const val=CARS.filter(c=>estado(c.id)!=='vendido').reduce((a,c)=>a+c.precio,0);
    return `<div class="bo-h"><div><h1>Stock</h1><p>${CARS.length} coches · ${eur(val)} en exposición · la IA vigila el precio de cada uno frente al mercado.</p></div><div class="acts"><button class="btn btn-acc btn-sm" data-act="add-car">＋ Publicar un coche</button></div></div>
    <div class="card" style="padding:8px 8px 0"><div class="tbl-wrap"><table class="tbl"><tr><th></th><th>Coche</th><th>Días</th><th>Precio</th><th>Vistas 7 d</th><th>♥ Me gusta</th><th>📸 Fotos</th><th>Clientes</th><th>Precio según la IA</th><th>Publicado en</th><th>Estado</th><th></th></tr>
    ${CARS.map(c=>{const s=iaSug(c);const leads=DB.leads.filter(l=>l.car===c.id).length;const dcol=c.dias>55?'t-red':c.dias>30?'t-amb':'t-ok';const pub=DB.pub?.[c.id]||{w:1,p:1,r:c.dias<40?1:0};
      return `<tr><td><img class="thumb" src="${c.img}" alt=""></td><td><button class="in-name" data-act="interes" data-id="${c.id}"><b>${esc(c.nombre)}</b>${c.alta?` <span class="nuevo-b sm">Nuevo · ${Math.max(1,Math.round((Date.now()-c.altaAt)/60000))<60?Math.max(1,Math.round((Date.now()-c.altaAt)/60000))+' min':'hoy'}</span>`:''}<br><small class="mut">${c.ano} · ${num(c.km)} km · ver interés →</small></button></td><td><span class="days-pill timer ${dcol}">${c.dias} d</span></td>
      <td><b>${eur(c.precio)}</b>${c.antes?`<br><small class="mut"><s>${eur(c.antes)}</s></small>`:''}</td><td>${num(Interes.stats(c.id).vistas)}</td><td><b>${fmtK(likesOf(c.id))}</b></td><td>${Interes.stats(c.id).fotos}</td><td>${leads}</td>
      <td>${s?`<div class="ia-price"><span>Bajar a <b>${eur(s.p)}</b> (−${String(s.pct).replace('.',',')} %)</span><small class="mut">Mercado: ${eur(s.med)} de media</small><button class="btn btn-dark btn-xs" data-act="ia-price" data-id="${c.id}" style="align-self:flex-start">Aplicar</button></div>`:`<span class="timer t-ok">✓ En precio de mercado</span>`}</td>
      <td><div class="pub">${[['w','Web'],['p','Portales'],['r','Redes']].map(([k,t])=>`<label>${t}<span class="sw"><input type="checkbox" data-pub="${c.id}:${k}" ${pub[k]?'checked':''}><span></span></span></label>`).join('')}</div></td>
      <td><select data-est="${c.id}">${['disponible','reservado','vendido'].map(e=>`<option value="${e}" ${estado(c.id)===e?'selected':''}>${e[0].toUpperCase()+e.slice(1)}</option>`).join('')}</select></td>
      <td><button class="btn btn-ghost btn-xs" data-act="post-car" data-id="${c.id}">◈ Crear anuncio</button>${c.alta&&Perm.can('precios')?`<button class="btn btn-ghost btn-xs" data-act="alta-deshacer" data-id="${c.id}" style="margin-top:6px">↶ Deshacer</button>`:''}</td></tr>`;}).join('')}</table></div></div>
    <p class="mut" style="font-size:13px;margin-top:12px">Lo que cambies aquí (precio, estado) se ve al momento en la web del cliente.</p>`;
  },
  after(el){
    $$('[data-est]',el).forEach(s=>s.onchange=()=>{DB.estadoCoche[s.dataset.est]=s.value;save();toast(`${carById(s.dataset.est).nombre}: ${s.value}. Ya se ve así en la web.`);});
    $$('[data-pub]',el).forEach(i=>i.onchange=()=>{const [id,k]=i.dataset.pub.split(':');DB.pub=DB.pub||{};DB.pub[id]=DB.pub[id]||{w:1,p:1,r:carById(id).dias<40?1:0};DB.pub[id][k]=i.checked?1:0;save();toast(i.checked?`Publicado en ${({w:'la web',p:'los portales',r:'redes'})[k]}`:'Retirado');});
  },
  live(){boGo('stock');}
};
ACT['ia-price']=a=>{const c=carById(a.dataset.id);const s=iaSug(c)||{p:c.precio-700};DB.precios[c.id]=s.p;applyPrices();
  DB.feed.unshift({ico:'€',t:`Precio del ${c.nombre} ajustado a ${eur(c.precio)} por sugerencia de la IA`,at:Date.now(),nuevo:true});
  DB.notifs.unshift({t:`Bajada de precio: ${c.nombre}`,s:`Avisados ${2+hash(c.id)%5} clientes que lo tenían en favoritos`,at:Date.now(),go:'stock',nuevo:false});save();
  toast(`✅ ${c.nombre} ahora a ${eur(c.precio)}. Actualizado en web y portales, y avisados los que lo tenían en favoritos.`,4500);boGo(BO.view);};
ACT['add-car']=()=>{openModal(`<h2 style="font-size:28px">Añadir un coche al stock</h2><p class="mut">Así de rápido se publica un coche nuevo.</p><form id="acForm" style="margin-top:14px"><div class="plate"><div class="eu">E</div><input name="p" placeholder="1234 KLM" required maxlength="8"></div><button class="btn btn-acc" style="width:100%;margin-top:14px">Empezar</button></form><div id="acSteps" style="margin-top:16px"></div>`);};
document.addEventListener('submit',async e=>{if(e.target.id!=='acForm')return;e.preventDefault();e.target.querySelector('button').disabled=true;const st=$('#acSteps');
  const steps=[['🔎','Ficha técnica completa desde la matrícula'],['📷','Sergio hace 30 fotos y el 360° con el móvil (guiado paso a paso)'],['✦','La IA escribe el anuncio, el precio de mercado y los datos clave'],['🌐','Publicado en la web, en 3 portales y programado en redes']];
  for(let i=0;i<steps.length;i++){st.insertAdjacentHTML('beforeend',`<div class="skill" style="animation:up .4s"><i>${steps[i][0]}</i><div><b>${steps[i][1]}</b><small id="acs${i}">trabajando…</small></div></div>`);await sleep(900);$('#acs'+i).textContent='✓ hecho';$('#acs'+i).style.color='var(--ok)';}
  st.insertAdjacentHTML('beforeend','<p style="color:var(--ok);font-weight:700;margin-top:10px">Coche publicado en 15 minutos en lugar de 2 días. (Demo: no se añade al stock.)</p>');});
