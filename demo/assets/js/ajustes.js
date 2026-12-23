/* ============ DEMO-CAR · ajustes: permisos de cada trabajador, datos de la empresa, mensajería y horario ============ */
'use strict';
(()=>{
  const S={tab:'perm'};
  const PPL=()=>Object.keys(STAFF);
  function permisosMovil(){const ppl=PPL();const n=STAFF[S.pp]?S.pp:'Javier';S.pp=n;
    const fila=(k,t)=>{const lock=n==='Marta'&&['ajustes','horasEquipo'].includes(k)||['inicio','fichajes'].includes(k);const on=Perm.can(k,n);const ch=on!==Perm.base(n,k);
      return `<label><span>${t}</span><span class="aj-sw ${ch?'chg':''}"><input type="checkbox" data-pn="${esc(n)}" data-pk="${k}" ${on?'checked':''} ${lock?'disabled':''}><i></i></span></label>`;};
    return `<p class="mut">Elige a quién y marca lo que puede ver y hacer.</p><div class="aj-pp">${ppl.map(p=>`<button data-ppn="${esc(p)}" class="${p===n?'on':''}">${av(p)}${esc(p)}</button>`).join('')}</div>
      <div class="aj-list"><h4>Pantallas</h4>${Perm.VIEWS.map(([k,t])=>fila(k,t)).join('')}<h4>Acciones</h4>${Perm.CAPS.map(([k,t])=>fila(k,t)).join('')}</div>
      <div class="adm-bar" style="margin-top:12px"><button class="btn btn-ghost btn-sm" data-act="aj-reset-perm">Volver a lo normal de cada puesto</button></div>`;}
  function permisos(){if(matchMedia('(max-width:640px)').matches)return permisosMovil();const ppl=PPL();
    const fila=(k,t)=>`<tr><th>${t}</th>${ppl.map(n=>{const lock=n==='Marta'&&['ajustes','horasEquipo'].includes(k)||['inicio','fichajes'].includes(k);const on=Perm.can(k,n);const ch=on!==Perm.base(n,k);
      return `<td><label class="aj-sw ${ch?'chg':''}" title="${esc(STAFF[n].n)} · ${t}"><input type="checkbox" data-pn="${esc(n)}" data-pk="${k}" ${on?'checked':''} ${lock?'disabled':''}><i></i></label></td>`;}).join('')}</tr>`;
    return `<p class="mut">Cada trabajador entra con su usuario y solo ve lo que tiene marcado. Los cambios valen al momento. <span class="aj-key"><i class="chg"></i> distinto de lo normal para su puesto</span></p>
      <div class="tbl-wrap aj-mx"><table class="tbl"><thead><tr><th></th>${ppl.map(n=>`<th>${av(n)}<small>${esc(n)}</small><small class="mut">${esc(STAFF[n].rol.split(' ')[0])}</small></th>`).join('')}</tr></thead>
      <tbody><tr class="aj-sec"><td colspan="${ppl.length+1}">Pantallas</td></tr>${Perm.VIEWS.map(([k,t])=>fila(k,t)).join('')}<tr class="aj-sec"><td colspan="${ppl.length+1}">Acciones</td></tr>${Perm.CAPS.map(([k,t])=>fila(k,t)).join('')}</tbody></table></div>
      <div class="adm-bar"><button class="btn btn-ghost btn-sm" data-act="aj-reset-perm">Volver a lo normal de cada puesto</button></div>`;}
  function empresa(){const e=DB.empresa;const f=(k,l,o='')=>`<div class="field"><label>${l}</label><input name="${k}" value="${esc(e[k]||'')}" ${o}></div>`;
    return `<form id="ajEmp" class="adm-form"><p class="mut">Salen en los contratos, las facturas y los mensajes. En la demo son datos inventados.</p>
      <div class="bo-grid g2">${f('razon','Razón social')}${f('cif','CIF')}${f('dom','Domicilio')}${f('cp','Código postal','inputmode="numeric"')}${f('ciudad','Población')}${f('tel','Teléfono')}${f('email','Correo','type="email"')}${f('iban','IBAN de cobro')}${f('firma','Firma los contratos')}${f('cargo','Cargo')}</div>${f('registro','Datos registrales')}
      <div class="adm-foot"><button class="btn btn-acc">Guardar</button></div></form>`;}
  function mensajeria(){const real=DB.msgCfg.modo==='real';
    return `<div class="aj-modos"><label class="aj-modo ${!real?'on':''}"><input type="radio" name="ajModo" value="simulado" ${!real?'checked':''}><b>Modo demo</b><small>Los envíos y las respuestas de los clientes se simulan. Ideal para enseñarlo.</small></label>
      <label class="aj-modo ${real?'on':''}"><input type="radio" name="ajModo" value="real" ${real?'checked':''}><b>Modo real (enlaces)</b><small>Al enviar se abre WhatsApp o tu correo con el mensaje ya escrito. Lo envías tú y queda en el historial.</small></label></div>
      <div class="card" style="margin-top:14px"><h3>En la versión completa</h3><p class="mut" style="margin:0">WhatsApp Business oficial (envíos automáticos, plantillas aprobadas por Meta y respuestas en esta misma pantalla) y el correo de la empresa conectado. Los recordatorios automáticos salen solos cada día.</p></div>`;}
  function horario(){const h=DB.horario;const r=(k,t)=>`<div class="aj-h"><b>${t}</b><input type="time" data-hk="${k}" data-hi="0" value="${h[k][0]}"><span>a</span><input type="time" data-hk="${k}" data-hi="1" value="${h[k][1]}"></div>`;
    return `<p class="mut">El horario de cada turno sirve para avisar de las llegadas tarde y calcular las horas previstas.</p>${r('m','Turno de mañana')}${r('t','Turno de tarde')}${r('s','Sábado')}`;}
  function demo(){return `<p class="mut">Vuelve a dejar la demo como recién instalada: clientes, citas, papeles, mensajes y fichajes de ejemplo. Borra también las firmas y los DNI guardados en este navegador.</p><button class="btn btn-acc" data-act="reset-demo">↺ Reiniciar la demo</button>`;}
  BO.views.ajustes={
    html(){return `<div class="bo-h"><div><h1>Ajustes</h1><p>Permisos de cada trabajador, datos de la empresa, mensajería y horarios.</p></div></div>
      ${Adm.tabs([['perm','Permisos'],['emp','Empresa'],['msg','Mensajería'],['hor','Horario'],['demo','Demo']],S.tab,'data-at')}
      <div class="card adm-card">${{perm:permisos,emp:empresa,msg:mensajeria,hor:horario,demo}[S.tab]()}</div>`;},
    after(el){$$('[data-at]',el).forEach(b=>b.onclick=()=>{S.tab=b.dataset.at;boGo('ajustes');});
      $$('[data-ppn]',el).forEach(b=>b.onclick=()=>{S.pp=b.dataset.ppn;boGo('ajustes');});
      $$('[data-pk]',el).forEach(i=>i.onchange=()=>{Perm.set(i.dataset.pn,i.dataset.pk,i.checked);i.closest('.aj-sw').classList.toggle('chg',i.checked!==Perm.base(i.dataset.pn,i.dataset.pk));toast(`${esc(i.dataset.pn)}: ${i.checked?'ahora puede':'ya no puede'} «${esc(([...Perm.VIEWS,...Perm.CAPS].find(x=>x[0]===i.dataset.pk)||[])[1])}»`);});
      $('#ajEmp',el)&&($('#ajEmp',el).onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);for(const [k,v] of f)DB.empresa[k]=String(v).trim();save();toast('✓ Datos guardados. Los documentos nuevos ya salen con ellos.');});
      $$('[name="ajModo"]',el).forEach(r=>r.onchange=()=>{DB.msgCfg.modo=r.value;save();boGo('ajustes');toast(r.value==='real'?'Modo real: se abrirá WhatsApp o tu correo':'Modo demo: envíos simulados');});
      $$('[data-hk]',el).forEach(i=>i.onchange=()=>{const h=DB.horario[i.dataset.hk],k=+i.dataset.hi;if(!/^\d{2}:\d{2}$/.test(i.value)){i.value=h[k];toast('Pon una hora válida');return;}
        const nv=h.slice();nv[k]=i.value;if(nv[1]<=nv[0]){i.value=h[k];toast('El final del turno tiene que ser después del inicio');return;}DB.horario[i.dataset.hk]=nv;save();toast('✓ Horario guardado');});},
    live(){}
  };
  ACT['aj-reset-perm']=()=>{if(!confirm('¿Dejar los permisos como los normales de cada puesto?'))return;DB.perm={};save();Perm.applyNav();boGo('ajustes');toast('Permisos como al principio');};
})();
