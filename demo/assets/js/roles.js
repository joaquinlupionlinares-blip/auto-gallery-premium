/* ============ DEMO-CAR · trastienda por perfiles: cada persona ve solo lo suyo ============ */
'use strict';
const Roles=(()=>{
  const R={
    jefe:{t:'Jefa',ico:'👑',desc:'Lo ve todo'},
    comercial:{t:'Comercial',ico:'🤝',desc:'Clientes, citas y papeles'},
    taller:{t:'Taller',ico:'🔧',desc:'Coches a preparar'},
    marketing:{t:'Marketing',ico:'📣',desc:'Redes y reseñas'}};
  let who=Perm.who,role=Perm.perfil(who);
  const panel=BO.views.inicio;            /* el panel completo de la jefa */
  /* selector de persona: cada una entra con sus permisos */
  $('.bo-brand').insertAdjacentHTML('afterend',`<div class="bo-roles" id="boRoles"><small>¿Quién eres?</small><div>${Object.keys(STAFF).map(n=>`<button data-who="${esc(n)}" title="${esc(STAFF[n].n)} · ${esc(STAFF[n].rol)}">${av(n)}<span>${esc(n)}</span></button>`).join('')}</div></div>`);
  $('#boRoles').onclick=e=>{const b=e.target.closest('[data-who]');if(!b)return;set(b.dataset.who,true);};
  function set(n,user){
    if(!STAFF[n])n='Marta';who=n;role=Perm.perfil(n);const r=R[role];
    $$('#boRoles [data-who]').forEach(b=>b.classList.toggle('on',b.dataset.who===n));
    const ini=$('#boNav [data-v="inicio"]');ini.innerHTML=`<i>◎</i>${role==='jefe'?'Inicio':'Mi día'}`;
    $('.bo-me').innerHTML=`${av(n)}<div><b>${esc(STAFF[n].n)}</b><small>${esc(STAFF[n].rol)}</small></div>`;
    Perm.setWho(n);
    if(user){boGo('inicio');toast(`${r.ico} Ahora eres ${esc(STAFF[n].n)} (${r.t.toLowerCase()}): solo ves lo que tiene permitido.`);}
  }
  const hola=()=>{const h=new Date().getHours();return h<14?'Buenos días':h<21?'Buenas tardes':'Buenas noches';};
  const today=()=>dk(new Date());
  const tareas=who=>DB.tareas.filter(t=>t.a===who);
  const tkHtml=who=>{const l=tareas(who);return l.length?l.map(t=>`<label class="task ${t.done?'done':''}"><input type="checkbox" data-mtk="${t.id}" ${t.done?'checked':''}><span>${esc(t.t)}<br><span class="due ${t.late&&!t.done?'late':''}">${esc(t.due)}</span></span></label>`).join(''):'<p class="md-empty">Sin tareas. 👏</p>';};
  const block=(n,t,sub,body,act='')=>`<section class="md-b"><header><i>${n}</i><div><h3>${t}</h3><small>${sub}</small></div>${act}</header>${body}</section>`;
  /* lo que hizo el cliente en la web, en una línea */
  function webChips(l){if(!l.vid||!DB.act)return '';const a=DB.act.filter(x=>x.vid===l.vid);if(!a.length)return '';
    const n=t=>a.filter(x=>x.t===t).length;const ch=[];if(n('like'))ch.push('♥ le gusta');if(n('vista')>1)ch.push(`👁 lo vio ${n('vista')} veces`);if(n('motor'))ch.push('🔊 oyó el motor');if(n('selfie'))ch.push('🤳 selfie con él');if(n('foto'))ch.push('📸 lo puso en su puerta');if(n('pintar'))ch.push('🎨 lo pintó');
    return ch.length?`<span class="md-web">${ch.join(' · ')}</span>`:'';}
  const carMini=id=>{const c=carById(id);return c?`<img src="${c.img}" alt="">`:'<span class="md-noimg">🚗</span>';};

  /* ---------- comercial ---------- */
  function comercial(who){
    const nuevos=DB.leads.filter(l=>l.col==='nuevo'&&(l.asig===who||!l.asig)).sort((a,b)=>a.at-b.at);
    let citas=DB.citas.filter(c=>c.asig===who&&c.dia===today()).sort((a,b)=>a.h.localeCompare(b.h));const hoy=citas.length>0;
    if(!hoy)citas=DB.citas.filter(c=>c.asig===who&&c.dia>today()).sort((a,b)=>(a.dia+a.h).localeCompare(b.dia+b.h)).slice(0,3);
    const ventas=DB.leads.filter(l=>l.asig===who&&l.col==='vendido').length+3;
    return `<div class="md-kpis"><div><b>${nuevos.length}</b><small>por contestar</small></div><div><b>${DB.citas.filter(c=>c.asig===who&&c.dia===today()).length}</b><small>citas hoy</small></div><div><b>${ventas} / 6</b><small>ventas del mes</small></div><div><b>3 min</b><small>tu respuesta media</small></div></div>
    <div class="md-grid">
      ${block(1,'Contesta ya','Cuanto antes llames, más vendes',nuevos.length?`<div class="md-list">${nuevos.map(l=>`<div class="md-row">${carMini(l.car)}<div class="md-t"><b>${esc(l.nom)}</b><small>${esc(carTxt(l.car,l.carTxt))} · ${srcTag(l.src)}</small><small class="mut">${esc(l.msg||'')}</small>${webChips(l)}</div>${timerTag(l)}<div class="md-a"><button class="btn btn-acc btn-xs" data-md="call" data-id="${l.id}">📞 Llamar</button><button class="btn btn-dark btn-xs" data-md="wa" data-id="${l.id}">💬 WhatsApp</button></div></div>`).join('')}</div>`:'<p class="md-empty">Todo contestado. ¡Bien! 👏</p>')}
      ${block(2,hoy?'Tus citas de hoy':'Tus próximas citas','Ábrela para ver al cliente y el coche',citas.length?`<div class="md-list">${citas.map(c=>{const ok=c.chk.filter(Boolean).length;return `<button class="md-row md-cita" data-md="cita" data-id="${c.id}"><span class="md-h">${hoy?'':fmtDia(c.dia).split(' de ')[0]+'<br>'}${c.h}</span>${carMini(c.car)}<div class="md-t"><b>${esc(c.nom)}</b><small>${TIPOS[c.tipo][0]} · ${esc(carTxt(c.car))}</small></div><span class="md-prep ${ok===4?'ok':''}">${ok===4?'✓ Listo':`Preparado ${ok}/4`}</span></button>`;}).join('')}</div>`:'<p class="md-empty">No tienes citas.</p>','<button class="btn btn-ghost btn-xs" data-act="bo-go" data-v="agenda">Agenda →</button>')}
      ${block(3,'Tus tareas','Márcalas cuando las hagas',`<div class="md-tasks">${tkHtml(who)}</div>`)}
    </div>`;
  }
  /* ---------- taller ---------- */
  function taller(who){
    const d1=dk(addDays(new Date(),1));
    const citas=DB.citas.filter(c=>(c.dia===today()||c.dia===d1)&&c.car&&['prueba','entrega','visita','video'].includes(c.tipo)).sort((a,b)=>(a.dia+a.h).localeCompare(b.dia+b.h));
    const entran=DB.tasaciones.filter(t=>['new','rev','ok'].includes(t.st));
    const pend=citas.filter(c=>!c.chk.every(Boolean)).length;
    return `<div class="md-kpis"><div><b>${pend}</b><small>coches por preparar</small></div><div><b>${tareas(who).filter(t=>!t.done).length}</b><small>tareas pendientes</small></div><div><b>${entran.length}</b><small>coches por revisar</small></div></div>
    <div class="md-grid">
      ${block(1,'Coches que hay que preparar','Hoy y mañana. Toca cada paso cuando lo hagas',citas.length?`<div class="md-list">${citas.map(c=>`<div class="md-row md-prepcar">${carMini(c.car)}<div class="md-t"><b>${esc(carTxt(c.car))}</b><small>${c.dia===today()?'Hoy':'Mañana'} a las ${c.h} · ${TIPOS[c.tipo][0]} con ${esc(c.nom.split(' ')[0])}</small>
        <div class="md-chk">${CHK.slice(0,3).map((t,i)=>`<button class="${c.chk[i]?'on':''}" data-md="chk" data-id="${c.id}" data-i="${i}">${c.chk[i]?'✓':'○'} ${t}</button>`).join('')}</div></div></div>`).join('')}</div>`:'<p class="md-empty">Nada que preparar.</p>')}
      ${block(2,'Tus tareas','Te llegan también al móvil',`<div class="md-tasks">${tkHtml(who)}</div>`)}
      ${block(3,'Coches que van a entrar','Tasaciones de clientes que cambian el suyo',entran.length?`<div class="md-list">${entran.map(t=>`<div class="md-row"><span class="md-noimg">⇄</span><div class="md-t"><b>${esc(t.coche)}</b><small>${esc(t.nom)} · ${eur(t.min)} – ${eur(t.max)}</small></div><span class="md-prep">${{ok:'Aceptada',rev:'Por revisar',new:'Nueva'}[t.st]}</span></div>`).join('')}</div>`:'<p class="md-empty">Ninguno esta semana.</p>')}
    </div>`;
  }
  /* ---------- marketing ---------- */
  function marketing(who){
    const d1=dk(addDays(new Date(),1));
    const posts=DB.posts.filter(p=>p.dia===today()||p.dia===d1).sort((a,b)=>(a.dia+a.h).localeCompare(b.dia+b.h));
    const res=DB.resenas.filter(r=>!r.resp);const camps=DB.camps.filter(c=>c.act);
    const leads=camps.reduce((a,c)=>a+c.leads,0),gasto=camps.reduce((a,c)=>a+c.gasto,0);
    const NET={ig:'Instagram',fb:'Facebook',tt:'TikTok',gg:'Google'};
    return `<div class="md-kpis"><div><b>${posts.length}</b><small>publicaciones hoy y mañana</small></div><div><b>${res.length}</b><small>reseñas sin responder</small></div><div><b>${leads}</b><small>clientes de campañas</small></div><div><b>${eur(gasto/Math.max(1,leads))}</b><small>coste por cliente</small></div></div>
    <div class="md-grid">
      ${block(1,'Lo que se publica','Revisa y publica con un toque',posts.length?`<div class="md-list">${posts.map(p=>`<div class="md-row">${carMini(p.car)}<div class="md-t"><b>${esc(p.txt)}</b><small>${p.dia===today()?'Hoy':'Mañana'} ${p.h} · ${p.fmt} · ${p.net.map(n=>NET[n]).join(', ')}</small></div><div class="md-a"><button class="btn btn-acc btn-xs" data-md="pub" data-id="${p.id}">Publicar ya</button></div></div>`).join('')}</div>`:'<p class="md-empty">Nada programado.</p>','<button class="btn btn-ghost btn-xs" data-act="bo-go" data-v="redes">Calendario →</button>')}
      ${block(2,'Reseñas por responder','Lía te deja la respuesta preparada',res.length?`<div class="md-list">${res.map(r=>`<div class="md-row"><span class="md-noimg">${'★'.repeat(r.st)}</span><div class="md-t"><b>${esc(r.nom)}</b><small>«${esc(r.txt.slice(0,90))}${r.txt.length>90?'…':''}»</small></div><div class="md-a"><button class="btn btn-dark btn-xs" data-act="bo-go" data-v="resenas">Responder</button></div></div>`).join('')}</div>`:'<p class="md-empty">Todas respondidas. 👏</p>')}
      ${block(3,'Campañas activas','Cuánto traen y cuánto cuestan',`<div class="md-list">${camps.map(c=>`<div class="md-row"><span class="md-noimg">${{fb:'f',gg:'G',tt:'♪',ig:'◎'}[c.net]}</span><div class="md-t"><b>${esc(c.n)}</b><small>${c.leads} clientes · ${eur(c.gasto)} · ${eur(c.gasto/c.leads)} por cliente</small></div>${spark(c.serie)}</div>`).join('')}</div>`,'<button class="btn btn-ghost btn-xs" data-act="bo-go" data-v="campanas">Campañas →</button>')}
      ${block(4,'Lo que más gusta en la web',`${fmtK(Interes.totals().likes)} me gusta · ${Interes.totals().fotos} fotos compartidas con tu marca`,Interes.rankHtml(4))}
      ${block(5,'Tus tareas','',`<div class="md-tasks">${tkHtml(who)}</div>`)}
    </div>`;
  }
  BO.views.inicio={
    html(){
      if(role==='jefe')return panel.html();
      const body={comercial,taller,marketing}[role](who);
      return `<div class="bo-h"><div><h1>${hola()}, ${esc(who)}</h1><p>${fmtDia(today()).replace(/^\w/,c=>c.toUpperCase())} · esto es lo tuyo para hoy, nada más</p></div>
        <div class="acts"><button class="btn btn-ghost btn-sm" data-act="simulate">▶ Simular actividad</button></div></div>${body}`;
    },
    after(el){if(role==='jefe')return panel.after(el);},
    live(el){if(role==='jefe')return panel.live(el);if($('#drawer').hidden)boGo('inicio');}
  };
  /* acciones de «Mi día» */
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-md]');if(!b||!document.body.classList.contains('mode-bo'))return;const id=+b.dataset.id,a=b.dataset.md;
    if(a==='call'||a==='wa'){const l=DB.leads.find(x=>x.id===id);if(!l)return;l.col='contactado';l.asig=l.asig||who;l.resp=Math.max(1,Math.round((Date.now()-l.at)/60000));
      DB.feed.unshift({ico:a==='call'?'📞':'💬',t:`${who} ha contactado con ${l.nom} (${a==='call'?'llamada':'WhatsApp'})`,at:Date.now(),nuevo:true});save();
      toast(a==='call'?`📞 Llamando a ${esc(l.nom)}… Queda como contactado.`:`💬 WhatsApp abierto con ${esc(l.nom)}. Queda como contactado.`);boGo('inicio');}
    else if(a==='cita'){openCita(id);}
    else if(a==='chk'){const c=DB.citas.find(x=>x.id===id);const i=+b.dataset.i;c.chk[i]=c.chk[i]?0:1;
      if(c.chk.slice(0,3).every(Boolean)){DB.feed.unshift({ico:'✅',t:`${carTxt(c.car)} listo para la cita de ${c.nom} (${c.h})`,at:Date.now(),nuevo:true});toast('✅ Coche listo. El comercial recibe el aviso.');}save();boGo('inicio');}
    else if(a==='pub'){const p=DB.posts.find(x=>x.id===id);DB.posts=DB.posts.filter(x=>x.id!==id);DB.feed.unshift({ico:'📣',t:`Publicado: «${p.txt}»`,at:Date.now(),nuevo:true});save();toast('📣 Publicado en '+p.net.length+' redes');boGo('inicio');}
  });
  document.addEventListener('change',e=>{const i=e.target.closest('[data-mtk]');if(!i)return;const t=DB.tareas.find(x=>x.id==i.dataset.mtk);t.done=i.checked;save();i.closest('.task').classList.toggle('done',t.done);if(t.done)toast('✅ Tarea hecha');});
  set(who,false);
  return {set,get role(){return role;},get who(){return who;}};
})();
window.Roles=Roles;
