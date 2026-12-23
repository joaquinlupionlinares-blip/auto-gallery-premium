/* ============ DEMO-CAR · control de horas: fichar entrada, pausas y salida; semana, equipo, correcciones e informes ============ */
'use strict';
const Fich=(()=>{
  const S={wk:0,ver:null};
  const H=36e5,Mi=6e4;
  const T={in:'Entrada',pausa:'Pausa',vuelta:'Vuelta',out:'Salida'};
  const hm=s=>{const [h,m]=s.split(':').map(Number);return h*60+m;};
  const at=(d,mins)=>{const x=fromDk(d);x.setMinutes(mins);return x.getTime();};
  const wi=d=>(fromDk(d).getDay()+6)%7;
  function turno(n,d){const i=wi(d);if(i>5)return null;const t=turnoDe(n,i);if(t==='l')return null;const k=i===5?'s':t;const h=DB.horario[k]||DB.horario.m;return {k:t,txt:i===5?'Sábado':t==='m'?'Mañana':'Tarde',ini:hm(h[0]),fin:hm(h[1]),h};}
  const src=()=>innerWidth<=640?'móvil':matchMedia('(pointer:coarse)').matches?'tablet':'ordenador';
  const fmtH=ms=>{const m=Math.round(ms/Mi);return `${Math.floor(m/60)} h ${String(m%60).padStart(2,'0')}`;};
  const hh=ts=>ts?hhmm(ts):'—';

  /* ---------- siembra: 3 semanas de fichajes + hoy ---------- */
  function ensure(){if(DB.fichajes)return;DB.fichajes=[];DB.fichCorr=[];const now=Date.now();const push=(who,t,ts)=>DB.fichajes.push({id:nid(),who,t,at:ts,src:hash(who+ts)%3?'tablet':'móvil'});
    const ppl=Object.keys(STAFF);let daniSin=false;
    for(let i=21;i>=0;i--){const d=dk(addDays(new Date(),-i));for(const n of ppl){const tu=turno(n,d);if(!tu)continue;const r=hash(n+d);
      const late=r%11===0?17+r%9:0;const ini=tu.ini-6+r%10+late,fin=tu.fin-2+(r>>3)%14;const pausa=(r>>5)%3!==0&&tu.fin-tu.ini>=300;const pIni=tu.ini+150+(r>>7)%40;
      if(i===0){if(n==='Marta')continue;const nowM=new Date().getHours()*60+new Date().getMinutes();if(nowM<ini)continue;push(n,'in',at(d,ini));
        if(pausa&&nowM>pIni){push(n,'pausa',at(d,pIni));if(nowM>pIni+20)push(n,'vuelta',at(d,pIni+20));}if(nowM>fin)push(n,'out',at(d,fin));continue;}
      push(n,'in',at(d,ini));if(pausa){push(n,'pausa',at(d,pIni));push(n,'vuelta',at(d,pIni+20));}
      if(n==='Dani'&&i<=3&&!daniSin){daniSin=true;continue;}  /* un olvido: salida sin fichar */
      push(n,'out',at(d,fin));}}
    const est={};ppl.forEach(n=>{est[n]=estado(n);});ppl.forEach(n=>{if(n!=='Marta'&&!(n==='Lucía'&&DB.staffSt[n]==='prueba'))DB.staffSt[n]=est[n]==='in'?(DB.staffSt[n]==='fuera'?'sala':DB.staffSt[n]):est[n]==='pausa'?'descanso':'fuera';});
    save();}
  /* ---------- cálculo ---------- */
  const evs=(n,d)=>DB.fichajes.filter(f=>f.who===n&&!f.anul&&dk(f.at)===d).sort((a,b)=>a.at-b.at);
  function dia(n,d){const e=evs(n,d),tu=turno(n,d);let work=0,pause=0,from=null,pFrom=null,st='out';const esHoy=d===dk(new Date());const inc=[];
    for(const f of e){if(f.t==='in'||f.t==='vuelta'){if(st==='pausa'&&pFrom)pause+=f.at-pFrom;from=f.at;st='in';}
      else if(f.t==='pausa'){if(from)work+=f.at-from;from=null;pFrom=f.at;st='pausa';}
      else if(f.t==='out'){if(from)work+=f.at-from;if(st==='pausa'&&pFrom)pause+=f.at-pFrom;from=null;pFrom=null;st='out';}}
    if(st==='in'&&from){if(esHoy)work+=Date.now()-from;else inc.push('Salida sin fichar');}
    if(st==='pausa'&&!esHoy)inc.push('Salida sin fichar');
    const first=e.find(f=>f.t==='in'),last=[...e].reverse().find(f=>f.t==='out');
    if(tu&&first){const tarde=Math.round((first.at-at(d,tu.ini))/Mi);if(tarde>10)inc.push(`Llegó ${tarde} min tarde`);}
    const nowM=new Date().getHours()*60+new Date().getMinutes();
    if(tu&&!e.length&&(!esHoy||nowM>tu.ini+30)&&fromDk(d)<=new Date())inc.push('No ha fichado');
    return {e,tu,work,pause,st,first,last,inc,corr:e.some(f=>f.src==='corrección')};}
  const estado=n=>dia(n,dk(new Date())).st;
  function semana(n,off){const m=addDays(monday(),off*7);return [...Array(6)].map((_,i)=>dk(addDays(m,i)));}
  const previstas=(n,ds)=>ds.reduce((a,d)=>{const t=turno(n,d);return a+(t?(t.fin-t.ini)*Mi:0);},0);

  /* ---------- fichar ---------- */
  const NEXT={out:['in'],in:['pausa','out'],pausa:['vuelta','out']};
  const BTN={in:['▶','Entrar','btn-ok'],pausa:['❚❚','Pausa','btn-dark'],vuelta:['▶','Volver de la pausa','btn-ok'],out:['■','Salir','btn-acc']};
  function fichar(t,who=Adm.who()){const st=estado(who);if(!NEXT[st].includes(t)){toast('Ese fichaje no toca ahora');return;}
    DB.fichajes.push({id:nid(),who,t,at:Date.now(),src:src()});
    DB.staffSt[who]=t==='pausa'?'descanso':t==='out'?'fuera':(DB.staffSt[who]==='descanso'||DB.staffSt[who]==='fuera'?'sala':DB.staffSt[who]);
    save();toast(`${BTN[t][0]} ${T[t]} a las ${hhmm(Date.now())} · desde ${src()}`);pintaBtn();Bus.emit('bo:changed',{});}
  /* botón de la barra superior */
  const top=$('.bo-top-r');top.insertAdjacentHTML('afterbegin',`<div class="fich-wrap"><button class="fich-btn" id="fichBtn" aria-haspopup="true"></button><div class="fich-pop" id="fichPop" hidden></div></div>`);
  function pintaBtn(){const n=Adm.who(),d=dia(n,dk(new Date()));const b=$('#fichBtn');
    b.className=`fich-btn st-${d.st}`;b.innerHTML=d.st==='out'?'<i></i><span>Fichar</span>':`<i></i><span>${d.st==='in'?fmtH(d.work):'En pausa'}</span>`;
    b.title=d.st==='out'?'Fichar la entrada':d.st==='in'?'En jornada':'En pausa';}
  $('#fichBtn').onclick=e=>{e.stopPropagation();const p=$('#fichPop');if(!p.hidden){p.hidden=true;return;}const n=Adm.who(),d=dia(n,dk(new Date()));
    p.innerHTML=`<div class="fp-h">${av(n)}<div><b>${esc(STAFF[n].n)}</b><small>${d.tu?`Turno de ${d.tu.txt.toLowerCase()}: ${d.tu.h[0]}–${d.tu.h[1]}`:'Hoy no tienes turno'}</small></div></div>
      <div class="fp-t"><b>${fmtH(d.work)}</b><small>trabajado hoy${d.first?` · entraste a las ${hh(d.first.at)}`:''}</small></div>
      <div class="fp-a">${NEXT[d.st].map(t=>`<button class="btn ${BTN[t][2]}" data-fj="${t}">${BTN[t][0]} ${BTN[t][1]}</button>`).join('')}</div>
      <button class="link" data-act="bo-go" data-v="fichajes">Ver mis horas →</button>`;p.hidden=false;};
  $('#fichPop').addEventListener('click',e=>{const b=e.target.closest('[data-fj]');if(b){fichar(b.dataset.fj);$('#fichPop').hidden=true;}else if(e.target.closest('[data-act]'))$('#fichPop').hidden=true;});
  document.addEventListener('click',e=>{if(!e.target.closest('.fich-wrap'))$('#fichPop').hidden=true;});
  setInterval(()=>{if(document.body.classList.contains('mode-bo'))pintaBtn();},30000);
  Bus.on('perm:changed',()=>{pintaBtn();});

  /* ---------- vista ---------- */
  function filaDia(n,d,mine){const x=dia(n,d);const t=x.tu;const esHoy=d===dk(new Date());const fut=fromDk(d)>new Date();
    return `<tr class="${esHoy?'hoy':''}">${td('Día',`<b>${esc(fmtDia(d).replace(/ de \w+$/,''))}</b>`)}${td('Turno',t?`${t.txt} <small>${t.h[0]}–${t.h[1]}</small>`:'<span class="mut">Libre</span>')}${td('Entrada',hh(x.first?.at))}${td('Salida',x.last?hh(x.last.at):x.st!=='out'&&esHoy?'<span class="adm-pill ok">en jornada</span>':'—')}${td('Pausas',x.pause?Math.round(x.pause/Mi)+' min':'—')}${td('Trabajado',x.e.length?`<b>${fmtH(x.work)}</b>`:'—','num')}
      ${td('Incidencias',(x.inc.map(i=>`<span class="adm-pill amb">${esc(i)}</span>`).join(' ')||'')+(x.corr?' <span class="adm-pill blue">corregido</span>':''))}${td('',!fut&&mine&&(t||x.e.length)?`<button class="link" data-corr="${d}" data-who="${esc(n)}">Corregir</button>`:'','go')}</tr>`;}
  const td=(l,h,c='')=>`<td data-l="${l}" class="${c}">${h}</td>`;
  function semanaHtml(n,mine){const ds=semana(n,S.wk);const tot=ds.reduce((a,d)=>a+dia(n,d).work,0),pre=previstas(n,ds);
    return `<div class="tbl-wrap"><table class="tbl tbl-cards fj-tbl"><thead><tr><th>Día</th><th>Turno</th><th>Entrada</th><th>Salida</th><th>Pausas</th><th>Trabajado</th><th>Incidencias</th><th></th></tr></thead><tbody>${ds.map(d=>filaDia(n,d,mine)).join('')}</tbody>
      <tfoot><tr><td colspan="5">Total de la semana</td><td class="num"><b>${fmtH(tot)}</b></td><td colspan="2"><small class="mut">previsto ${fmtH(pre)}</small></td></tr></tfoot></table></div>`;}
  function hoyCard(n){const d=dia(n,dk(new Date()));
    return `<div class="card fj-hoy st-${d.st}"><div class="fj-big"><span class="fj-dot"></span><div><small>${d.st==='out'?'Fuera de jornada':d.st==='in'?'En jornada':'En pausa'}</small><b data-live-h>${fmtH(d.work)}</b><small>${d.tu?`Hoy, turno de ${d.tu.txt.toLowerCase()} · ${d.tu.h[0]}–${d.tu.h[1]}`:'Hoy no tienes turno'}</small></div></div>
      <div class="fj-acts">${NEXT[d.st].map(t=>`<button class="btn ${BTN[t][2]} btn-lg" data-fj="${t}">${BTN[t][0]} ${BTN[t][1]}</button>`).join('')}</div>
      <div class="fj-evs">${d.e.map(f=>`<span><b>${hh(f.at)}</b> ${T[f.t]} <small>${esc(f.src)}</small></span>`).join('')||'<span class="mut">Aún no has fichado hoy.</span>'}</div></div>`;}
  function equipoHtml(){const hoyK=dk(new Date());const ds=semana(null,S.wk);
    const inc=[];Object.keys(STAFF).forEach(n=>ds.forEach(d=>{const x=dia(n,d);x.inc.forEach(i=>inc.push({n,d,i}));}));
    const pend=DB.fichCorr.filter(c=>c.st==='pend');
    return `<h3 class="fj-h">El equipo ahora</h3><div class="fj-team">${Object.keys(STAFF).map(n=>{const x=dia(n,hoyK);const w=ds.reduce((a,d)=>a+dia(n,d).work,0),p=previstas(n,ds);
      return `<button class="card fj-p st-${x.st}" data-ver="${esc(n)}">${av(n)}<div><b>${esc(STAFF[n].n)}</b><small><span class="fj-dot"></span>${x.st==='in'?`Dentro desde las ${hh(x.e.filter(f=>f.t==='in').at(-1)?.at)}`:x.st==='pausa'?'En pausa':x.tu&&!x.e.length?'Aún no ha fichado':'Fuera'}</small></div><div class="fj-n"><b>${fmtH(x.work)}</b><small>hoy</small></div><div class="fj-wk"><div class="adm-prog"><i style="width:${Math.min(100,w/(p||1)*100)}%"></i></div><small>${fmtH(w)} de ${fmtH(p)} esta semana</small></div></button>`;}).join('')}</div>
      <div class="bo-grid g2" style="margin-top:16px"><div class="card"><h3>Correcciones por aprobar</h3>${pend.length?pend.map(c=>`<div class="fj-c"><div><b>${esc(STAFF[c.who].n)}</b><small>${esc(fmtDia(c.dia))}: ${esc(c.in)} – ${esc(c.out)}</small><p>«${esc(c.motivo)}»</p></div><div class="fj-ca"><button class="btn btn-ok btn-xs" data-ap="${c.id}">Aprobar</button><button class="btn btn-ghost btn-xs" data-rj="${c.id}">Rechazar</button></div></div>`).join(''):'<p class="mut">Ninguna pendiente.</p>'}</div>
        <div class="card"><h3>Incidencias de la semana</h3>${inc.length?`<div class="fj-inc">${inc.slice(0,12).map(x=>`<div>${av(x.n)}<span><b>${esc(x.n)}</b> · ${esc(fmtDia(x.d).replace(/ de \w+$/,''))}</span><span class="adm-pill amb">${esc(x.i)}</span></div>`).join('')}</div>`:'<p class="mut">Sin incidencias. 👏</p>'}</div></div>`;}
  BO.views.fichajes={
    html(){const me=Adm.who(),all=Perm.can('horasEquipo');const ver=all&&S.ver&&STAFF[S.ver]?S.ver:me;const ds=semana(ver,S.wk);
      return `<div class="bo-h"><div><h1>Control de horas</h1><p>Cada uno ficha desde la tablet de la tienda o desde su móvil. Registro diario de jornada, guardado 4 años.</p></div>
        <div class="acts"><div class="seg"><button data-fw="-1" aria-label="Semana anterior">‹</button><button data-fw="0" class="${S.wk===0?'on':''}">Esta semana</button><button data-fw="1" aria-label="Semana siguiente" ${S.wk>=0?'disabled':''}>›</button></div>
        ${all?`<button class="btn btn-ghost btn-sm" data-act="fj-csv">⬇ Mes en CSV</button><button class="btn btn-dark btn-sm" data-act="fj-inf">⎙ Informe del mes</button>`:`<button class="btn btn-ghost btn-sm" data-act="fj-inf">⎙ Mi informe del mes</button>`}</div></div>
        ${S.wk===0?hoyCard(me):''}
        ${all?equipoHtml():''}
        <div class="fj-semh"><h3 class="fj-h">${ver===me?'Tu semana':'Semana de '+esc(STAFF[ver].n)}</h3><small class="mut">del ${Adm.fdate(ds[0])} al ${Adm.fdate(ds[5])}</small>${all?`<select id="fjVer">${Object.keys(STAFF).map(n=>`<option value="${esc(n)}" ${n===ver?'selected':''}>${esc(STAFF[n].n)}</option>`).join('')}</select>`:''}</div>
        ${semanaHtml(ver,ver===me||all)}
        ${DB.fichCorr.filter(c=>c.who===me).length?`<div class="card" style="margin-top:14px"><h3>Tus correcciones</h3>${DB.fichCorr.filter(c=>c.who===me).slice(-5).reverse().map(c=>`<div class="fj-c"><div><b>${esc(fmtDia(c.dia))}</b><small>${esc(c.in)} – ${esc(c.out)} · «${esc(c.motivo)}»</small></div>${Adm.pill({pend:'Pendiente',ok:'Aprobada',no:'Rechazada'}[c.st],{pend:'amb',ok:'ok',no:'bad'}[c.st])}</div>`).join('')}</div>`:''}
        <p class="adm-legal">Registro de jornada según el artículo 34.9 del Estatuto de los Trabajadores. Los cambios no borran el fichaje original: queda guardado quién lo corrigió y cuándo.</p>`;},
    after(el){$$('[data-fw]',el).forEach(b=>b.onclick=()=>{const v=+b.dataset.fw;S.wk=v===0?0:Math.min(0,S.wk+v);boGo('fichajes');});
      $$('[data-fj]',el).forEach(b=>b.onclick=()=>{fichar(b.dataset.fj);boGo('fichajes');});
      $('#fjVer',el)&&($('#fjVer',el).onchange=e=>{S.ver=e.target.value;boGo('fichajes');});
      $$('[data-ver]',el).forEach(b=>b.onclick=()=>{S.ver=b.dataset.ver;boGo('fichajes');setTimeout(()=>$('.fj-semh')?.scrollIntoView({behavior:'smooth'}),80);});
      $$('[data-corr]',el).forEach(b=>b.onclick=()=>corregir(b.dataset.who,b.dataset.corr));
      $$('[data-ap]',el).forEach(b=>b.onclick=()=>resolver(+b.dataset.ap,true));$$('[data-rj]',el).forEach(b=>b.onclick=()=>resolver(+b.dataset.rj,false));
      clearInterval(S.t);S.t=setInterval(()=>{if(BO.view!=='fichajes'||!document.body.classList.contains('mode-bo')){clearInterval(S.t);return;}const e=$('[data-live-h]');if(e)e.textContent=fmtH(dia(Adm.who(),dk(new Date())).work);},20000);},
    live(){if(!Adm.busy()&&$('#modalBg').hidden)boGo('fichajes');}
  };
  /* ---------- correcciones ---------- */
  function corregir(n,d){const x=dia(n,d);const jefa=Perm.can('horasEquipo');const ev=evs(n,d);const p0=ev.find(f=>f.t==='pausa'),v0=ev.find(f=>f.t==='vuelta');
    openModal(`<span class="kicker">${jefa&&n!==Adm.who()?'Corregir fichaje':'Pedir una corrección'}</span><h2 style="font-size:26px">${esc(STAFF[n].n)} · ${esc(fmtDia(d))}</h2><p class="mut">${jefa?'El fichaje original no se borra: queda guardado como corregido.':'Marta recibe la petición y la aprueba o la rechaza.'}</p>
      <form id="fjF" class="adm-form"><div class="bo-grid g2"><div class="field"><label>Entrada</label><input type="time" name="in" value="${x.first?hhmm(x.first.at):x.tu?x.tu.h[0]:'09:00'}" required></div><div class="field"><label>Salida</label><input type="time" name="out" value="${x.last?hhmm(x.last.at):x.tu?x.tu.h[1]:'15:00'}" required></div></div>
      <div class="bo-grid g2"><div class="field"><label>Pausa desde <small class="mut">(opcional)</small></label><input type="time" name="pi" value="${p0?hhmm(p0.at):''}"></div><div class="field"><label>Pausa hasta</label><input type="time" name="pf" value="${v0?hhmm(v0.at):''}"></div></div>
      <div class="field"><label>Motivo</label><input name="m" required placeholder="Ej.: se me olvidó fichar la salida" value="${x.inc.includes('Salida sin fichar')?'Se me olvidó fichar la salida':''}"></div>
      <div class="adm-foot"><button type="button" class="btn btn-ghost" data-act="modal-close">Cancelar</button><button class="btn btn-acc">${jefa?'Guardar corrección':'Enviar a Marta'}</button></div></form>`);
    $('#fjF').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);if(hm(f.get('out'))<=hm(f.get('in'))){toast('La salida tiene que ser después de la entrada');return;}
      const pi=f.get('pi')||'',pf=f.get('pf')||'';if(!!pi!==!!pf){toast('Pon el inicio y el final de la pausa, o deja los dos vacíos');return;}
      if(pi&&!(hm(f.get('in'))<hm(pi)&&hm(pi)<hm(pf)&&hm(pf)<hm(f.get('out')))){toast('La pausa tiene que estar entre la entrada y la salida');return;}
      const c={id:nid(),who:n,dia:d,in:f.get('in'),out:f.get('out'),pi,pf,motivo:f.get('m').trim(),st:'pend',at:Date.now(),by:Adm.who()};DB.fichCorr.push(c);
      if(jefa){aplicar(c);toast('✓ Corrección guardada');}else{DB.notifs.unshift({t:`${n} pide corregir un fichaje`,s:`${fmtDia(d)} · ${c.motivo}`,at:Date.now(),go:'fichajes',nuevo:true});toast('Enviado a Marta para que lo apruebe');}
      save();closeModal();Bus.emit('bo:changed',{});boGo('fichajes');};}
  function aplicar(c){evs(c.who,c.dia).forEach(f=>{f.anul=true;f.anulPor=c.id;});
    const mk=(t,h)=>({id:nid(),who:c.who,t,at:at(c.dia,hm(h)),src:'corrección',corr:c.id});
    DB.fichajes.push(mk('in',c.in));if(c.pi&&c.pf)DB.fichajes.push(mk('pausa',c.pi),mk('vuelta',c.pf));DB.fichajes.push(mk('out',c.out));
    c.st='ok';c.ok=Adm.who();c.okAt=Date.now();}
  function resolver(id,ok){if(!Perm.need('horasEquipo','aprobar correcciones'))return;const c=DB.fichCorr.find(x=>x.id===id);if(!c)return;if(ok)aplicar(c);else{c.st='no';c.ok=Adm.who();c.okAt=Date.now();}
    save();toast(ok?'✓ Aprobada: el fichaje queda corregido':'Rechazada');Bus.emit('bo:changed',{});boGo('fichajes');}
  /* ---------- mes: CSV e informe imprimible ---------- */
  function diasMes(){const n=new Date(),y=n.getFullYear(),m=n.getMonth();const out=[];for(let d=1;d<=n.getDate();d++)out.push(dk(new Date(y,m,d)));return out;}
  ACT['fj-csv']=()=>{if(!Perm.need('horasEquipo','descargar las horas de todos'))return;const q=s=>`"${String(s).replace(/"/g,'""')}"`;const rows=[['Trabajador','Fecha','Entrada','Salida','Pausas (min)','Horas trabajadas','Incidencias','Origen'].map(q).join(';')];
    Object.keys(STAFF).forEach(n=>diasMes().forEach(d=>{const x=dia(n,d);if(!x.e.length&&!x.inc.length)return;rows.push([STAFF[n].n,Adm.fdate(d),hh(x.first?.at),hh(x.last?.at),Math.round(x.pause/Mi),(x.work/H).toFixed(2).replace('.',','),x.inc.join(', '),[...new Set(x.e.map(f=>f.src))].join(', ')].map(q).join(';'));}));
    download(`horas-${dk(new Date()).slice(0,7)}.csv`,'﻿'+rows.join('\r\n'),'text/csv;charset=utf-8');toast('⬇ Horas del mes descargadas (se abren con Excel)');};
  ACT['fj-inf']=()=>{const all=Perm.can('horasEquipo');const quien=all?(S.ver&&STAFF[S.ver]?[S.ver]:Object.keys(STAFF)):[Adm.who()];const mes=new Date().toLocaleDateString('es-ES',{month:'long',year:'numeric'});
    const inner=quien.map((n,i)=>{const ds=diasMes();const tot=ds.reduce((a,d)=>a+dia(n,d).work,0);
      return `<section class="${i?'doc-pb':''}"><h1 class="doc-h1">Registro de jornada</h1><p class="doc-num">${esc(STAFF[n].n)} · ${esc(STAFF[n].rol)} · ${esc(mes)}</p>
      <table class="doc-lin doc-fj"><thead><tr><th>Día</th><th>Entrada</th><th>Salida</th><th>Pausas</th><th>Horas</th><th>Observaciones</th></tr></thead><tbody>${ds.map(d=>{const x=dia(n,d);return `<tr><td>${Adm.fdate(d)}</td><td>${hh(x.first?.at)}</td><td>${hh(x.last?.at)}</td><td>${x.pause?Math.round(x.pause/Mi)+' min':''}</td><td>${x.e.length?fmtH(x.work):''}</td><td>${esc([...x.inc,x.corr?'corregido':''].filter(Boolean).join(', '))}</td></tr>`;}).join('')}</tbody>
      <tfoot><tr><td colspan="4">Total del mes</td><td><b>${fmtH(tot)}</b></td><td></td></tr></tfoot></table>
      <div class="doc-firmas"><div><div class="doc-fbox"></div><b>La empresa</b><small>${esc(DB.empresa.razon)}</small></div><div><div class="doc-fbox"></div><b>El trabajador</b><small>${esc(STAFF[n].n)}</small></div></div></section>`;}).join('');
    Adm.preview(inner,{titulo:`Registro de jornada · ${mes}`});};
  ensure();
  pintaBtn();
  return {dia,estado,fichar,pendientes:()=>DB.fichCorr.filter(c=>c.st==='pend').length,pintaBtn};
})();
