/* ============ DEMO-CAR · trastienda en tablet y móvil: barra inferior, menú lateral y contadores ============ */
'use strict';
(()=>{
  /* contadores de las pantallas nuevas */
  const bOrig=badges;
  badges=function(){bOrig();const set=(id,n)=>{$$(`#${id},[data-bn="${id}"]`).forEach(e=>e.textContent=n||'');};
    set('nPap',Perm.can('papeles')?Papeles.count():0);set('nMsg',Perm.can('mensajes')?Mensajes.unread():0);set('nFich',Perm.can('horasEquipo')?Fich.pendientes():0);
    ['nLeads','nCitas','nTas','nRes'].forEach(id=>{const e=$('#'+id);$$(`[data-bn="${id}"]`).forEach(x=>x.textContent=e?.textContent||'');});};
  /* menú lateral deslizante con fondo */
  const scrim=document.createElement('div');scrim.className='bo-scrim';scrim.id='boScrim';$('#appBo').appendChild(scrim);
  const side=$('#boSide');
  new MutationObserver(()=>{scrim.classList.toggle('on',side.classList.contains('open'));}).observe(side,{attributes:true,attributeFilter:['class']});
  scrim.onclick=()=>side.classList.remove('open');
  /* barra inferior en el móvil: lo más usado que tenga permitido + «Más» */
  const ICO={inicio:'◎',piloto:'✈',leads:'⚡',agenda:'▦',papeles:'📄',mensajes:'💬',stock:'⛟',redes:'◈',resenas:'★',fichajes:'⏱',tasaciones:'⇄',equipo:'☷',campanas:'➚',ia:'✦',ajustes:'⚙'};
  const TXT={inicio:'Inicio',piloto:'Piloto',leads:'Clientes',agenda:'Agenda',papeles:'Papeles',mensajes:'Mensajes',stock:'Stock',redes:'Redes',resenas:'Reseñas',fichajes:'Horas',tasaciones:'Tasar',equipo:'Equipo',campanas:'Campañas',ia:'IA',ajustes:'Ajustes'};
  const BN={piloto:'nPil',leads:'nLeads',agenda:'nCitas',papeles:'nPap',mensajes:'nMsg',tasaciones:'nTas',resenas:'nRes',fichajes:'nFich'};
  const ORDEN={jefe:['inicio','leads','agenda','piloto','papeles'],comercial:['inicio','leads','agenda','papeles','mensajes'],taller:['inicio','agenda','stock','tasaciones','fichajes'],marketing:['inicio','redes','resenas','mensajes','campanas']};
  const tab=document.createElement('nav');tab.className='bo-tab';tab.id='boTab';tab.setAttribute('aria-label','Secciones');$('#appBo').appendChild(tab);
  function pinta(){const who=Perm.who;const pref=(ORDEN[Perm.perfil(who)]||ORDEN.jefe).filter(v=>Perm.can(v));const extra=Perm.VIEWS.map(v=>v[0]).filter(v=>Perm.can(v)&&!pref.includes(v));const items=[...pref,...extra].slice(0,4);
    tab.innerHTML=items.map(v=>`<button data-tv="${v}" class="${BO.view===v?'on':''}"><i>${ICO[v]||'•'}</i><span>${TXT[v]||v}</span>${BN[v]?`<em data-bn="${BN[v]}"></em>`:''}</button>`).join('')+`<button data-tv="mas"><i>☰</i><span>Más</span></button>`;badges();}
  tab.onclick=e=>{const b=e.target.closest('[data-tv]');if(!b)return;if(b.dataset.tv==='mas'){side.classList.add('open');return;}boGo(b.dataset.tv);};
  const goOrig=boGo;boGo=function(v){const r=goOrig(v);$$('#boTab [data-tv]').forEach(b=>b.classList.toggle('on',b.dataset.tv===BO.view));return r;};
  Bus.on('perm:changed',pinta);pinta();
  /* en el móvil, el paso a la web del cliente va en el menú «Más» */
  $('.bo-me').insertAdjacentHTML('beforebegin','<button class="btn btn-ghost btn-sm bo-webbtn" data-act="bo-web">👁 Ver la web del cliente</button>');
  ACT['bo-web']=()=>{side.classList.remove('open');setMode('web');};
  /* web en el móvil: botón «Trastienda» en la cabecera, con el contador de novedades */
  $('.w-head-r').insertAdjacentHTML('afterbegin','<button class="w-bo-btn" data-act="bo-open" aria-label="Abrir la trastienda">⚙ <span>Trastienda</span><i hidden></i></button>');
  ACT['bo-open']=()=>setMode('bo');
  const bb=$('#boBadge'),wb=$('.w-bo-btn i');const sync=()=>{wb.hidden=bb.hidden;wb.textContent=bb.textContent;};new MutationObserver(sync).observe(bb,{attributes:true,childList:true,characterData:true,subtree:true});sync();
  /* menú solo con iconos: el nombre sale al pasar el ratón */
  $$('#boNav button[data-v]').forEach(b=>{b.title=b.textContent.replace(/\d+$/,'').trim();});
  /* agenda en el móvil: se abre con el día de hoy a la vista */
  const agAfter=BO.views.agenda.after;BO.views.agenda.after=function(el){agAfter.call(this,el);if(innerWidth>640)return;const h=$('.cal-hd.today',el),w=$('.cal-wrap',el);if(h&&w)w.scrollLeft=Math.max(0,h.offsetLeft-44);};
  /* clase en el body si el teclado del móvil está abierto: la barra inferior se esconde para no tapar */
  if(window.visualViewport){const vv=visualViewport;vv.addEventListener('resize',()=>{document.body.classList.toggle('kb-open',vv.height<innerHeight*.75);});}
})();
