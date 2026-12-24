/* ============ DEMO-CAR · permisos por trabajador (en la demo, sin contraseña: en la real, cada uno con su usuario) ============ */
'use strict';
const Perm=(()=>{
  const VIEWS=[['inicio','Inicio'],['piloto','Piloto automático'],['leads','Clientes'],['agenda','Agenda'],['equipo','Equipo'],['stock','Stock'],['redes','Redes sociales'],['campanas','Campañas'],['ia','Agente IA'],['resenas','Reseñas'],['tasaciones','Tasaciones'],['papeles','Papeles'],['mensajes','Mensajes'],['fichajes','Horas'],['ajustes','Ajustes']];
  const CAPS=[['contratos','Preparar y firmar contratos'],['facturas','Emitir facturas'],['anular','Anular y rectificar'],['dni','Escanear DNI'],['masivo','Enviar a muchos clientes a la vez'],['horasEquipo','Ver y corregir las horas de todos'],['precios','Cambiar precios']];
  const BASE={
    jefe:'*',
    comercial:{v:['leads','agenda','equipo','stock','tasaciones','papeles','mensajes'],c:['contratos','dni']},
    taller:{v:['agenda','equipo','stock','tasaciones'],c:['dni']},
    marketing:{v:['equipo','redes','campanas','ia','resenas','mensajes'],c:['masivo']}};
  const ALWAYS=['inicio','fichajes'];
  const PERFIL={Gerente:'jefe',Comercial:'comercial','Taller y preparación':'taller',Marketing:'marketing'};
  const perfil=n=>PERFIL[STAFF[n]?.rol]||'comercial';
  const isView=k=>VIEWS.some(v=>v[0]===k);
  /* quién eres: se guarda; si venías del selector antiguo, se traduce */
  let who=localStorage.getItem('democar-yo');
  if(!STAFF[who]){const old={jefe:'Marta',comercial:'Javier',taller:'Sergio',marketing:'Ana'}[localStorage.getItem('democar-rol')];who=old||'Marta';localStorage.setItem('democar-yo',who);}
  localStorage.removeItem('democar-rol');
  function base(n,k){if(ALWAYS.includes(k))return true;const b=BASE[perfil(n)];if(b==='*')return true;return (isView(k)?b.v:b.c).includes(k);}
  function can(k,n=who){
    if(ALWAYS.includes(k))return true;
    if(n==='Marta'&&(k==='ajustes'||k==='horasEquipo'))return true;   /* nadie deja a la gerente fuera */
    const o=DB.perm?.[n];if(o&&o[k]!==undefined)return !!o[k];return base(n,k);}
  const nombre=()=>STAFF[who].n.split(' ')[0];
  function need(k,txt){if(can(k))return true;toast(`🔒 ${esc(nombre())} no tiene permiso para ${esc(txt||'esto')}. Pídeselo a Marta en Ajustes.`,3600);return false;}
  function set(n,k,v){DB.perm[n]=DB.perm[n]||{};if(v===base(n,k))delete DB.perm[n][k];else DB.perm[n][k]=v;if(!Object.keys(DB.perm[n]).length)delete DB.perm[n];save();applyNav();}

  /* ---------- la navegación solo enseña lo permitido ---------- */
  function applyNav(){
    $$('#boNav button[data-v]').forEach(b=>{b.hidden=!can(b.dataset.v);});
    $$('#boNav .bo-nav-sep').forEach(s=>{let el=s.nextElementSibling,any=false;while(el&&!el.classList.contains('bo-nav-sep')){if(el.matches('button[data-v]')&&!el.hidden)any=true;el=el.nextElementSibling;}s.hidden=!any;});
    Bus.emit('perm:changed',{who});
    if(document.body.classList.contains('mode-bo')&&!can(BO.view))boGo('inicio');
  }
  /* ---------- puertas: navegar, abrir fichas y buscar ---------- */
  const goOrig=boGo;
  boGo=function(v){if(BO.views[v]&&!can(v)){const t=(VIEWS.find(x=>x[0]===v)||[,v])[1];toast(`🔒 ${esc(nombre())} no tiene acceso a ${esc(t)}.`);v='inicio';}return goOrig(v);};
  const leadOrig=openLead;openLead=function(id){if(!need('leads','ver las fichas de clientes'))return;return leadOrig(id);};
  const citaOrig=openCita;openCita=function(id){if(!need('agenda','abrir las citas'))return;return citaOrig(id);};
  new MutationObserver(()=>{$$('#boSearchRes button').forEach(b=>{if((b.dataset.sl&&!can('leads'))||(b.dataset.sa&&!can('agenda'))||(b.dataset.sc&&!can('stock')))b.remove();});
    const r=$('#boSearchRes');if(!r.hidden&&!r.querySelector('button,p'))r.innerHTML='<p class="mut" style="padding:10px;margin:0">Sin resultados que puedas ver</p>';}).observe($('#boSearchRes'),{childList:true});
  /* botones que no dependen de una vista: se frenan antes de que actúen */
  const GUARD=[['[data-act="reset-demo"]','ajustes','reiniciar la demo'],['[data-act="ia-price"]','precios','cambiar precios'],['[data-act="add-car"]','precios','añadir coches'],['[data-act="auto-assign"]','leads','repartir clientes']];
  document.addEventListener('click',e=>{if(!document.body.classList.contains('mode-bo'))return;for(const [sel,k,t] of GUARD){if(e.target.closest(sel)&&!can(k)){e.stopImmediatePropagation();e.preventDefault();need(k,t);return;}}},true);

  function setWho(n){if(!STAFF[n])return;who=n;localStorage.setItem('democar-yo',n);applyNav();}
  return {VIEWS,CAPS,BASE,perfil,can,need,set,base,applyNav,setWho,get who(){return who;},nombre};
})();
