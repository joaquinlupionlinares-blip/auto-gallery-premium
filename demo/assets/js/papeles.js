/* ============ DEMO-CAR · papeles: ventas, compras, contratos, facturas y cambios de nombre ============ */
'use strict';
const Papeles=(()=>{
  const P={tab:'pend'};
  const M=Adm.money;
  const leg=id=>DB.vehLegal[id]||{};
  const venta=id=>DB.ventas.find(v=>v.id===id);
  const compra=id=>DB.compras.find(c=>c.id===id);
  const doc=id=>DB.docs.find(d=>d.id===id);
  const tras=vid=>DB.traspasos.find(t=>t.venta===vid&&t.st!=='cancelado');
  const docsOf=(k,id)=>DB.docs.filter(d=>d.ref.k===k&&d.ref.id===id);
  const vivo=d=>d&&d.st!=='anulado'&&d.st!=='rectificada';
  const contratoDe=v=>docsOf('venta',v.id).find(d=>d.tipo==='CV'&&vivo(d));
  const facturaDe=v=>docsOf('venta',v.id).find(d=>d.tipo==='F'&&vivo(d));
  const contratoCompra=c=>docsOf('compra',c.id).find(d=>d.tipo==='CC'&&vivo(d));
  const carVendido=(id,salvo)=>DB.ventas.some(v=>v.car===id&&v.st!=='anulada'&&v.id!==salvo);
  const PAGO={contado:'en efectivo o con tarjeta en el momento de la entrega',transferencia:'por transferencia bancaria antes de la entrega',financiado:'mediante financiación'};
  const PAGO_T={contado:'Contado',transferencia:'Transferencia',financiado:'Financiado'};
  const ST_V={borrador:['Borrador',''],contrato:['Contrato sin firmar','amb'],firmado:['Firmado','blue'],facturada:['Facturada','vio'],entregada:['Entregada','ok'],anulada:['Anulada','bad']};
  const ST_T={abierto:['Faltan papeles','amb'],completo:['Listo para presentar','blue'],presentado:['Presentado en la DGT','vio'],finalizado:['A nombre del cliente','ok'],cancelado:['Cancelado','bad']};
  const CHK_T=[['contrato','Contrato firmado',1],['factura','Factura emitida',1],['dniA','DNI del comprador (anverso)',1],['dniR','DNI del comprador (reverso)',1],['permiso','Permiso de circulación',0],['ficha','Ficha técnica con la ITV en vigor',0],['mandato','Mandato firmado para el gestor',0],['tasa','Tasa de la DGT pagada',0]];
  const hoy=()=>dk(new Date());
  /* estado del coche en la web: reservado mientras hay contrato, vendido al entregarlo */
  function setEstado(v){if(!v)return;const st=v.st;
    if(st==='anulada'){if(!DB.ventas.some(x=>x.car===v.car&&x.st!=='anulada'&&x.id!==v.id))DB.estadoCoche[v.car]='disponible';return;}
    if(st==='entregada')DB.estadoCoche[v.car]='vendido';else if(st!=='borrador'&&DB.estadoCoche[v.car]!=='vendido')DB.estadoCoche[v.car]='reservado';}
  /* la tasación ya va como parte del pago de otra venta o se ha comprado aparte */
  const tasUsada=(tid,salvo)=>DB.ventas.some(v=>v.tas===tid&&v.st!=='anulada'&&v.id!==salvo)||DB.compras.some(c=>c.tas===tid&&c.st!=='anulada'&&!c.venta);
  const repLast=(h,tok,rep)=>{const i=h.lastIndexOf(tok);return i<0?h:h.slice(0,i)+rep+h.slice(i+tok.length);};
  const totDoc=(d,v)=>d.total!=null?Math.abs(d.total):v.precio;

  /* =================== TEXTOS DE LOS DOCUMENTOS (se congelan al generarse) =================== */
  const E=()=>DB.empresa;
  const persona=(p,rol)=>`D./D.ª <b>${esc(p.nom)}</b>, mayor de edad, con DNI/NIE <b>${esc(p.dni)}</b> y domicilio en ${esc(p.dom)}, ${esc(p.cp)} ${esc(p.ciudad)} (en adelante, «el ${rol}»)`;
  const empresa=rol=>`<b>${esc(E().razon)}</b>, con CIF ${esc(E().cif)} y domicilio en ${esc(E().dom)}, ${esc(E().cp)} ${esc(E().ciudad)}, representada por D.ª ${esc(E().firma)}, en calidad de ${esc(E().cargo)} (en adelante, «el ${rol}»)`;
  const firmas=(a,b)=>`<div class="doc-firmas"><div><div class="doc-fbox">%%FIRMA:emp%%</div><b>${a}</b><small>${esc(E().razon)} · ${esc(E().firma)}</small></div><div><div class="doc-fbox">%%FIRMA:cli%%</div><b>${b[0]}</b><small>${esc(b[1])}</small></div></div>`;
  function vehTabla(c,l,km){return `<table class="doc-t"><tr><th>Marca y modelo</th><td>${esc(c.marca)} ${esc(c.modelo)} · ${esc(c.version||'')}</td></tr><tr><th>Matrícula</th><td>${esc(l.mat)}</td></tr><tr><th>Bastidor (VIN)</th><td>${esc(l.vin)}</td></tr><tr><th>Primera matriculación</th><td>${Adm.fdate(l.fmat)}</td></tr><tr><th>Kilómetros</th><td>${num(km)} km (lectura del cuentakilómetros a la firma)</td></tr>${c.comb?`<tr><th>Combustible y color</th><td>${esc(c.comb)} · ${esc(c.color||'')}</td></tr>`:''}</table>`;}

  function txtContratoVenta(v){
    const c=carById(v.car),l=leg(v.car),p=v.comprador,resto=v.precio-v.senal-v.permuta;const t=v.tas?DB.tasaciones.find(x=>x.id===v.tas):null;
    const rebu=l.regimen!=='general';let n=0;const cl=t=>`<h4>${++n}. ${t}</h4>`;
    return `<h1 class="doc-h1">Contrato de compraventa de vehículo usado</h1><p class="doc-num">Nº ${esc(v.num)}</p>
    <p>En ${esc(E().ciudad)}, a ${Adm.flong(v.fecha)}.</p><h3>Reunidos</h3>
    <p>De una parte, ${empresa('VENDEDOR')}.</p><p>De otra parte, ${persona(p,'COMPRADOR')}.</p>
    <p>Ambas partes se reconocen capacidad legal suficiente para este contrato y</p><h3>Acuerdan</h3>
    ${cl('Objeto')}<p>El VENDEDOR vende al COMPRADOR, que lo compra, el vehículo usado siguiente:</p>${vehTabla(c,l,v.km)}
    ${cl('Precio y forma de pago')}<p>El precio total es de <b>${M(v.precio)}</b> ${rebu?'(operación sujeta al régimen especial de los bienes usados)':'(IVA incluido)'}.</p>
    <table class="doc-t doc-money"><tr><th>Precio del vehículo</th><td>${M(v.precio)}</td></tr>${v.senal?`<tr><th>Señal ya entregada</th><td>− ${M(v.senal)}</td></tr>`:''}${v.permuta?`<tr><th>Vehículo del COMPRADOR entregado como parte del pago${t?` (${esc(t.coche)})`:''}</th><td>− ${M(v.permuta)}</td></tr>`:''}<tr class="tot"><th>Resto a pagar</th><td>${M(resto)}</td></tr></table>
    <p>El resto se pagará ${PAGO[v.pago]}${v.pago==='financiado'?` concedida por ${esc(v.financiera||'la entidad financiera')}, sujeta a su aprobación. Si la financiación no se aprobase, el COMPRADOR podrá dejar sin efecto este contrato y se le devolverá la señal íntegra`:''}.</p>
    ${cl('Entrega y documentación')}<p>La entrega está prevista para el ${Adm.flong(v.entrega)} en las instalaciones del VENDEDOR. Con el vehículo se entregan el permiso de circulación, la ficha técnica con la inspección técnica en vigor, dos llaves y, si lo hay, el libro de mantenimiento. El VENDEDOR tramita a su cargo el cambio de titularidad ante la Dirección General de Tráfico; el COMPRADOR aporta copia de su DNI/NIE y firma el mandato necesario.</p>
    ${cl('Estado y cargas')}<p>El VENDEDOR declara que el vehículo está libre de cargas, embargos y reservas de dominio, sin multas pendientes y al corriente del impuesto de circulación. El COMPRADOR declara haberlo examinado y probado y conocer su estado y equipamiento.</p>
    ${cl('Garantía')}<p>El vehículo tiene una garantía de <b>${v.garantia} meses</b> desde la entrega, conforme al artículo 120 del texto refundido de la Ley General para la Defensa de los Consumidores y Usuarios para los bienes de segunda mano. No cubre el desgaste normal por el uso (neumáticos, frenos, embrague, escobillas o batería de 12 V), salvo defecto. Para usarla, el COMPRADOR lo comunicará al VENDEDOR y llevará el vehículo al taller que este le indique.</p>
    ${v.distancia?`${cl('Derecho de desistimiento')}<p>Al haberse contratado a distancia, el COMPRADOR puede desistir del contrato en un plazo de 14 días naturales desde la entrega, sin indicar el motivo, devolviendo el vehículo en el estado en que lo recibió, salvo el uso necesario para comprobar su naturaleza y funcionamiento.</p>`:''}
    ${cl('Protección de datos')}<p>El VENDEDOR trata los datos del COMPRADOR para gestionar esta compraventa, la garantía y el cambio de titularidad, sobre la base de la ejecución del contrato y de sus obligaciones legales, y los conserva durante los plazos legales. El COMPRADOR puede ejercer sus derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a ${esc(E().email)}.</p>
    ${cl('Jurisdicción')}<p>Para cualquier controversia, las partes se someten a los juzgados y tribunales del domicilio del COMPRADOR.</p>
    ${v.obs?`<h4>Observaciones</h4><p>${esc(v.obs)}</p>`:''}
    <p>Y en prueba de conformidad, firman este contrato por duplicado en el lugar y la fecha indicados.</p>${firmas('EL VENDEDOR',['EL COMPRADOR',p.nom])}`;}

  function txtContratoCompra(c){
    const s=c.vendedor,vh=c.veh;let n=0;const cl=t=>`<h4>${++n}. ${t}</h4>`;
    const fake={marca:vh.marca,modelo:vh.modelo,version:vh.version||''};
    return `<h1 class="doc-h1">Contrato de compra de vehículo usado a un particular</h1><p class="doc-num">Nº ${esc(c.num)}</p>
    <p>En ${esc(E().ciudad)}, a ${Adm.flong(c.fecha)}.</p><h3>Reunidos</h3>
    <p>De una parte, ${persona(s,'VENDEDOR')}.</p><p>De otra parte, ${empresa('COMPRADOR')}.</p><h3>Acuerdan</h3>
    ${cl('Objeto')}<p>El VENDEDOR vende al COMPRADOR el vehículo siguiente, del que es titular:</p>${vehTabla(fake,{mat:vh.mat,vin:vh.vin,fmat:vh.fmat},vh.km)}
    ${cl('Precio y pago')}${c.venta?(()=>{const vv=venta(c.venta);return `<p>El precio es de <b>${M(c.precio)}</b>. No se paga en dinero: se descuenta íntegramente del precio del vehículo ${esc(vv?carTxt(vv.car):'')} que el VENDEDOR compra al COMPRADOR${vv?.num?` (contrato nº ${esc(vv.num)})`:''}, como parte de su pago.</p>`;})():`<p>El precio es de <b>${M(c.precio)}</b>, que el COMPRADOR paga por transferencia a la cuenta <b>${esc(Adm.ibanFmt(s.iban))}</b>, de la que el VENDEDOR es titular, al recibir el vehículo y su documentación.</p>`}
    ${cl('Declaraciones del VENDEDOR')}<p>El VENDEDOR declara que es el titular del vehículo; que está libre de cargas, embargos y reservas de dominio; que no tiene multas ni impuestos de circulación pendientes; que los kilómetros indicados son reales, y que no ha sufrido daños estructurales graves${c.obs?`, salvo lo siguiente: ${esc(c.obs)}`:''}.</p>
    ${cl('Entrega')}<p>En este acto se entregan el vehículo, el permiso de circulación, la ficha técnica y dos llaves. El VENDEDOR firma el documento necesario para que el COMPRADOR tramite el cambio de titularidad ante la Dirección General de Tráfico.</p>
    ${cl('Responsabilidad')}<p>Las multas y responsabilidades por el uso del vehículo hasta la entrega (${Adm.fdate(c.fecha)}, ${esc(c.hora)}) corresponden al VENDEDOR; desde entonces, al COMPRADOR.</p>
    ${cl('Régimen fiscal')}<p>Compra a un particular, no sujeta a IVA. Este contrato justifica la adquisición a efectos del régimen especial de los bienes usados y, en su caso, de la exención del impuesto de transmisiones para empresarios dedicados a la compraventa de vehículos.</p>
    ${cl('Protección de datos y jurisdicción')}<p>El COMPRADOR trata los datos del VENDEDOR para gestionar esta compra, el pago y el cambio de titularidad. Derechos: ${esc(E().email)}. Las partes se someten a los juzgados del domicilio del VENDEDOR.</p>
    ${firmas('EL COMPRADOR',['EL VENDEDOR',s.nom])}`;}

  function lineaCoche(v){const c=carById(v.car),l=leg(v.car);return `Vehículo usado ${esc(c.marca)} ${esc(c.modelo)} ${esc(c.version||'')} · matrícula ${esc(l.mat)} · bastidor ${esc(l.vin)} · ${num(v.km)} km`;}
  function txtFactura(v,numero,fecha){
    const l=leg(v.car),p=v.comprador,rebu=l.regimen!=='general';const {base,iva}=Adm.ivaDe(v.precio);
    return `<div class="doc-fhd"><div><h1 class="doc-h1">Factura</h1><p class="doc-num">Nº ${esc(numero)}</p></div><table class="doc-t doc-meta"><tr><th>Fecha de expedición</th><td>${Adm.fdate(fecha)}</td></tr><tr><th>Fecha de la operación</th><td>${Adm.fdate(v.entrega)}</td></tr><tr><th>Contrato</th><td>${esc(v.num)}</td></tr></table></div>
    <div class="doc-partes"><div><small>Emisor</small><b>${esc(E().razon)}</b><br>CIF ${esc(E().cif)}<br>${esc(E().dom)}<br>${esc(E().cp)} ${esc(E().ciudad)}</div><div><small>Cliente</small><b>${esc(p.nom)}</b><br>NIF ${esc(p.dni)}<br>${esc(p.dom)}<br>${esc(p.cp)} ${esc(p.ciudad)}</div></div>
    <table class="doc-lin"><thead><tr><th>Concepto</th><th>Unid.</th><th>Importe</th></tr></thead><tbody><tr><td>${lineaCoche(v)}</td><td>1</td><td>${M(rebu?v.precio:base)}</td></tr></tbody></table>
    <table class="doc-t doc-money doc-tot">${rebu?`<tr class="tot"><th>Total</th><td>${M(v.precio)}</td></tr>`:`<tr><th>Base imponible</th><td>${M(base)}</td></tr><tr><th>IVA (21 %)</th><td>${M(iva)}</td></tr><tr class="tot"><th>Total</th><td>${M(v.precio)}</td></tr>`}</table>
    ${rebu?'<p class="doc-mencion">Régimen especial de los bienes usados</p>':''}
    <h4>Forma de pago</h4><p>${v.senal?`Señal recibida: ${M(v.senal)}. `:''}${v.permuta?`Entregado a cuenta: vehículo usado del cliente, ${M(v.permuta)}. `:''}Resto, ${M(v.precio-v.senal-v.permuta)}: ${esc(PAGO_T[v.pago].toLowerCase())}${v.pago==='financiado'&&v.financiera?` (${esc(v.financiera)})`:''}. Cuenta del emisor: ${esc(E().iban)}.</p>
    <p class="doc-small">Garantía de ${v.garantia} meses según el contrato ${esc(v.num)}.</p>`;}
  function txtRect(orig,v,numero,fecha,motivo){
    const tot=totDoc(orig,v),rebu=(orig.regimen||leg(v.car).regimen)!=='general';const {base,iva}=orig.base!=null?{base:orig.base,iva:orig.iva}:Adm.ivaDe(tot);const cli=orig.cli||v.comprador;
    return `<div class="doc-fhd"><div><h1 class="doc-h1">Factura rectificativa</h1><p class="doc-num">Nº ${esc(numero)}</p></div><table class="doc-t doc-meta"><tr><th>Fecha de expedición</th><td>${Adm.fdate(fecha)}</td></tr><tr><th>Rectifica la factura</th><td>${esc(orig.num)} de ${Adm.fdate(orig.at)}</td></tr></table></div>
    <div class="doc-partes"><div><small>Emisor</small><b>${esc(E().razon)}</b><br>CIF ${esc(E().cif)}<br>${esc(E().dom)}</div><div><small>Cliente</small><b>${esc(cli.nom)}</b><br>NIF ${esc(cli.dni)}<br>${esc(cli.dom)}</div></div>
    <p><b>Motivo:</b> ${esc(motivo)}</p>
    <table class="doc-lin"><thead><tr><th>Concepto</th><th>Unid.</th><th>Importe</th></tr></thead><tbody><tr><td>Anulación de: ${lineaCoche(v)}</td><td>1</td><td>− ${M(rebu?tot:base)}</td></tr></tbody></table>
    <table class="doc-t doc-money doc-tot">${rebu?`<tr class="tot"><th>Total</th><td>− ${M(tot)}</td></tr>`:`<tr><th>Base imponible</th><td>− ${M(base)}</td></tr><tr><th>IVA (21 %)</th><td>− ${M(iva)}</td></tr><tr class="tot"><th>Total</th><td>− ${M(tot)}</td></tr>`}</table>
    ${rebu?'<p class="doc-mencion">Régimen especial de los bienes usados</p>':''}<p class="doc-small">${/Devolución|Anulación/.test(motivo)?'Factura rectificativa por anulación total de la operación.':'Factura rectificativa por anulación de la factura original, que se sustituye por una nueva con los datos correctos.'}</p>`;}

  /* =================== DOCUMENTOS: crear, ver, firmar =================== */
  function fiscal(v){const g=leg(v.car).regimen==='general';const {base,iva}=g?Adm.ivaDe(v.precio):{base:v.precio,iva:0};return {total:v.precio,base,iva,regimen:g?'general':'rebu',cli:{...v.comprador}};}
  function addDoc(tipo,ref,numero,snap,extra={}){const d={id:nid(),tipo,ref,num:numero,at:Date.now(),st:tipo==='F'||tipo==='R'?'emitida':'generado',snap,by:Adm.who(),...extra};DB.docs.push(d);return d;}
  const TIT={CV:'Contrato de venta',CC:'Contrato de compra',F:'Factura',R:'Factura rectificativa'};
  async function full(d){let h=d.snap;for(const k of ['emp','cli']){let src=null;try{src=await Adm.files.get(`firma:${d.id}:${k}`);}catch(e){}
      h=repLast(h,`%%FIRMA:${k}%%`,src?`<img src="${src}" alt="Firma">`:d.st==='firmado'&&d.papel?'<em>Firmado en papel</em>':'');}
    if(d.st==='firmado')h+=`<p class="doc-small">Firmado el ${Adm.fdate(d.firmadoAt)}${d.papel?' en papel, en la tienda':' en la tablet de la tienda'}.</p>`;
    if(d.st==='anulado')h=`<div class="doc-anul">ANULADO</div>`+h;if(d.st==='rectificada')h=`<div class="doc-anul">RECTIFICADA</div>`+h;return h;}
  async function ver(id){const d=doc(id);if(!d)return;const inner=await full(d);
    const acts=`${d.st==='generado'&&(d.tipo==='CV'||d.tipo==='CC')&&Perm.can('contratos')?`<button class="btn btn-ok btn-sm" data-act="pp-firmar" data-id="${d.id}">✍ Firmar en la tablet</button>`:''}<button class="btn btn-dark btn-sm" data-act="pp-enviar" data-id="${d.id}">💬 Enviar</button>`;
    Adm.preview(inner,{titulo:`${TIT[d.tipo]} ${d.num}`,acciones:acts});}
  ACT['pp-ver']=a=>ver(+a.dataset.id);
  ACT['pp-firmar']=a=>firmar(+a.dataset.id);
  ACT['pp-enviar']=a=>{const d=doc(+a.dataset.id);const cli=d.ref.k==='venta'?venta(d.ref.id).comprador:compra(d.ref.id).vendedor;closeModal();
    window.Mensajes?.compose({cli:{nom:cli.nom,tel:cli.tel,email:cli.email},key:`${d.ref.k}:${d.ref.id}`,canal:cli.email?'mail':'wa',asunto:`${TIT[d.tipo]} ${d.num}`,txt:`Hola ${cli.nom.split(' ')[0]}, te enviamos ${d.tipo==='F'?'la factura':d.tipo==='R'?'la factura rectificativa':'el contrato'} ${d.num}. Cualquier duda, aquí estamos. Un saludo, ${E().razon}.`,adj:{id:d.id,t:`${TIT[d.tipo]} ${d.num}.pdf`}});};

  function firmar(id){const d=doc(id);if(!d||d.st!=='generado'||!Perm.need('contratos','firmar contratos'))return;
    const cli=d.ref.k==='venta'?venta(d.ref.id).comprador.nom:compra(d.ref.id).vendedor.nom;
    openModal(`<span class="kicker">Firma en la tablet</span><h2 style="font-size:26px">${TIT[d.tipo]} ${esc(d.num)}</h2><p class="mut">Gira la tablet hacia el cliente. Firma con el dedo o con un lápiz.</p>
      <div class="sign-grid"><div class="sign-b"><div class="sign-h"><b>${esc(cli)}</b><button class="link" data-clr="cli">Borrar</button></div><canvas id="sgCli"></canvas><small>Firma del ${d.tipo==='CV'?'comprador':'vendedor'}</small></div>
      <div class="sign-b"><div class="sign-h"><b>${esc(E().firma)} · ${esc(E().razon)}</b><button class="link" data-clr="emp">Borrar</button></div><canvas id="sgEmp"></canvas><small>Firma de la empresa</small></div></div>
      <label class="cmp-chk" style="margin:12px 0"><input type="checkbox" id="sgOk"> El cliente ha leído el contrato y está conforme</label>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-acc" id="sgGo">✍ Firmar el contrato</button><button class="btn btn-ghost" data-act="pp-ver" data-id="${d.id}">Volver a leerlo</button></div>`,{wide:true});
    const pads={cli:Adm.signPad($('#sgCli')),emp:Adm.signPad($('#sgEmp'))};
    $$('[data-clr]').forEach(b=>b.onclick=()=>pads[b.dataset.clr].clear());
    $('#sgGo').onclick=async()=>{if(pads.cli.empty||pads.emp.empty){toast('Faltan las dos firmas');return;}if(!$('#sgOk').checked){toast('Marca que el cliente está conforme');return;}
      try{await Adm.files.put(`firma:${d.id}:cli`,pads.cli.png());await Adm.files.put(`firma:${d.id}:emp`,pads.emp.png());}catch(e){toast('⚠ No se ha podido guardar la firma en este navegador');return;}
      d.st='firmado';d.firmadoAt=Date.now();
      if(d.ref.k==='venta'){const v=venta(d.ref.id);v.st='firmado';setEstado(v);const t=tras(v.id);if(t){t.chk.contrato=1;autoTras(t);}Adm.log(`Contrato ${d.num} firmado por ${v.comprador.nom}`,'✍');}
      else{const c=compra(d.ref.id);c.st='firmado';if(c.descontado){c.pagado=true;c.pagadoAt=Date.now();const tz=DB.tasaciones.find(x=>x.id===c.tas);if(tz)tz.comprado=true;}Adm.log(`Compra ${d.num} firmada con ${c.vendedor.nom}`,'✍');}
      save();closeModal();toast('✍ Contrato firmado. Queda guardado con las dos firmas.');Bus.emit('bo:changed',{});abrir(d.ref.k,d.ref.id);};
  }

  /* =================== TRASPASO =================== */
  function autoTras(t){if(t.st==='abierto'&&CHK_T.every(([k])=>t.chk[k])){t.st='completo';Adm.log('Cambio de nombre listo para presentar en la DGT','▤');}
    if(t.st==='completo'&&!CHK_T.every(([k])=>t.chk[k]))t.st='abierto';}
  function nuevoTras(v){const t={id:nid(),venta:v.id,at:Date.now(),st:'abierto',chk:Object.fromEntries(CHK_T.map(([k])=>[k,0])),hist:[[Date.now(),'Abierto']]};DB.traspasos.push(t);return t;}
  async function dniSync(v){const t=tras(v.id);if(!t)return;for(const s of ['A','R']){let ok=false;try{ok=!!(await Adm.files.get(`dni:venta:${v.id}:${s}`));}catch(e){}if(ok)t.chk['dni'+s]=1;}autoTras(t);save();}

  /* =================== SIEMBRA (una vez por demo) =================== */
  function dniDe(n){return String(n).padStart(8,'0')+'TRWAGMYFPDXBNJZSQVHLCKE'[n%23];}
  function sembrar(){if(DB.papSeed)return;DB.papSeed=1;const now=Date.now(),D=864e5;
    const v1={id:nid(),car:'x5',lead:9,comprador:{nom:'Natalia Sanz García',dni:dniDe(50123456),dom:'C/ de Alcalá, 120, 3.º B',cp:'28009',ciudad:'Madrid',tel:'699 731 004',email:'natalia.sanz@correo.example'},precio:4790000,senal:30000,permuta:0,tas:null,pago:'transferencia',financiera:'',km:carById('x5').km,entrega:dk(addDays(monday(),4)),garantia:12,distancia:false,vendedor:'Javier',obs:'',fecha:dk(now-6*D),at:now-6*D,st:'facturada'};
    v1.num=Adm.next('CV');DB.ventas.push(v1);
    const c1=addDoc('CV',{k:'venta',id:v1.id},v1.num,txtContratoVenta(v1));Object.assign(c1,{st:'firmado',firmadoAt:now-6*D+3600e3,papel:true,at:now-6*D});
    const fn=Adm.next('F');addDoc('F',{k:'venta',id:v1.id},fn,txtFactura(v1,fn,dk(now-5*D)),{at:now-5*D,...fiscal(v1)});
    const t1=nuevoTras(v1);Object.assign(t1.chk,{contrato:1,factura:1,dniA:1,dniR:1,permiso:1,ficha:1,mandato:1,tasa:1});t1.st='presentado';t1.hist.push([now-4*D,'Presentado en la DGT por el gestor']);t1.dniPapel=true;
    const v2={id:nid(),car:'tesla',lead:10,comprador:{nom:'Óscar Molina Pérez',dni:dniDe(47258369),dom:'Av. de América, 33, 1.º A',cp:'28002',ciudad:'Madrid',tel:'610 228 553',email:'oscar.molina@correo.example'},precio:3890000,senal:30000,permuta:0,tas:null,pago:'financiado',financiera:'Financiera de ejemplo',km:carById('tesla').km,entrega:dk(addDays(new Date(),5)),garantia:12,distancia:false,vendedor:'Lucía',obs:'Incluye el cable de carga tipo 2.',fecha:dk(now-1*D),at:now-1*D,st:'contrato'};
    v2.num=Adm.next('CV');DB.ventas.push(v2);addDoc('CV',{k:'venta',id:v2.id},v2.num,txtContratoVenta(v2),{at:now-1*D});
    const t2=nuevoTras(v2);t2.chk.permiso=1;t2.chk.ficha=1;
    save();}
  function migrar(){let ch=false;if(!DB.papEst){DB.papEst=1;DB.ventas.forEach(setEstado);ch=true;}
    DB.docs.forEach(d=>{if(d.tipo==='F'&&d.base==null&&d.st!=='anulado'){const v=venta(d.ref.id);if(v){Object.assign(d,fiscal(v));ch=true;}}});if(ch)save();}

  /* =================== PENDIENTES =================== */
  function pendientes(){const out=[];
    if(Perm.can('contratos')){
      DB.leads.filter(l=>l.col==='negociacion'&&!DB.ventas.some(v=>v.lead===l.id&&v.st!=='anulada')).forEach(l=>out.push({ico:'🤝',t:`Preparar la venta a ${l.nom}`,s:`${carTxt(l.car)} · en negociación con ${l.asig||'—'}`,b:'Preparar venta',act:'pp-nueva',d:`data-lead="${l.id}"`}));
      DB.ventas.filter(v=>v.st==='borrador').forEach(v=>out.push({ico:'📝',t:`Generar el contrato de ${v.comprador.nom}`,s:carTxt(v.car),b:'Abrir',act:'pp-abrir',d:`data-k="venta" data-id="${v.id}"`}));
      DB.ventas.filter(v=>v.st==='contrato').forEach(v=>out.push({ico:'✍',t:`Contrato sin firmar: ${v.comprador.nom}`,s:`${v.num} · ${carTxt(v.car)}`,b:'Firmar',act:'pp-firmar',d:`data-id="${contratoDe(v)?.id}"`,warn:true}));
      DB.tasaciones.filter(t=>t.st==='ok'&&!DB.compras.some(c=>c.tas===t.id&&c.st!=='anulada')).forEach(t=>out.push({ico:'⇄',t:`Comprar el coche de ${t.nom}`,s:`${t.coche} · tasación aceptada ${eur(t.oferta||t.max)}`,b:'Preparar compra',act:'pp-ncompra',d:`data-tas="${t.id}"`}));
      DB.compras.filter(c=>c.st==='firmado'&&!c.pagado).forEach(c=>out.push({ico:'€',t:`Pagar a ${c.vendedor.nom}`,s:`${M(c.precio)} por transferencia · ${c.veh.marca} ${c.veh.modelo}`,b:'Abrir',act:'pp-abrir',d:`data-k="compra" data-id="${c.id}"`}));}
    if(Perm.can('facturas'))DB.ventas.filter(v=>v.st==='firmado'&&!facturaDe(v)).forEach(v=>out.push({ico:'🧾',t:`Emitir la factura de ${v.comprador.nom}`,s:`${v.num} firmado · ${M(v.precio)}`,b:'Emitir',act:'pp-facturar',d:`data-id="${v.id}"`,warn:true}));
    DB.traspasos.filter(t=>t.st==='abierto'||t.st==='completo').forEach(t=>{const v=venta(t.venta);const f=CHK_T.filter(([k])=>!t.chk[k]);
      out.push({ico:'🪪',t:t.st==='completo'?`Presentar el cambio de nombre de ${v.comprador.nom}`:`Cambio de nombre de ${v.comprador.nom}: faltan ${f.length}`,s:t.st==='completo'?'Todo listo':f.map(x=>x[1]).slice(0,3).join(' · ')+(f.length>3?'…':''),b:'Ver',act:'pp-tras',d:`data-id="${t.id}"`});});
    return out;}
  const count=()=>pendientes().length;

  /* =================== VISTA =================== */
  function tabla(rows,cols){return rows.length?`<div class="tbl-wrap"><table class="tbl tbl-cards"><thead><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`:'<p class="md-empty">Nada por aquí todavía.</p>';}
  const td=(l,h,cls='')=>`<td data-l="${l}" class="${cls}">${h}</td>`;
  function vistaVentas(){return tabla(DB.ventas.slice().reverse().map(v=>{const s=ST_V[v.st];return `<tr data-row="venta" data-id="${v.id}">${td('Contrato',`<b>${esc(v.num||'—')}</b><small>${Adm.fdate(v.fecha)}</small>`)}${td('Cliente',esc(v.comprador.nom))}${td('Coche',esc(carTxt(v.car)))}${td('Precio',M(v.precio),'num')}${td('Estado',Adm.pill(s[0],s[1]))}${td('','<span class="link">Abrir →</span>','go')}</tr>`;}),['Contrato','Cliente','Coche','Precio','Estado','']);}
  function vistaCompras(){return tabla(DB.compras.slice().reverse().map(c=>`<tr data-row="compra" data-id="${c.id}">${td('Contrato',`<b>${esc(c.num||'—')}</b><small>${Adm.fdate(c.fecha)}</small>`)}${td('Vendedor',esc(c.vendedor.nom))}${td('Coche',`${esc(c.veh.marca)} ${esc(c.veh.modelo)} · ${esc(c.veh.mat)}`)}${td('Precio',M(c.precio),'num')}${td('Estado',Adm.pill(c.st==='anulada'?'Anulada':c.pagado?(c.descontado?'Descontada':'Pagada'):c.st==='firmado'?'Firmada · por pagar':c.num?'Sin firmar':'Borrador',c.pagado?'ok':c.st==='anulada'?'bad':'amb'))}${td('','<span class="link">Abrir →</span>','go')}</tr>`),['Contrato','Vendedor','Coche','Precio','Estado','']);}
  function vistaFacturas(){const fs=DB.docs.filter(d=>d.tipo==='F'||d.tipo==='R').slice().reverse();
    return `${Perm.can('facturas')?'<div class="adm-bar"><button class="btn btn-ghost btn-sm" data-act="pp-libro">⬇ Libro de facturas (CSV)</button></div>':''}`+tabla(fs.map(d=>{const v=venta(d.ref.id);const o=d.tipo==='R'?doc(d.rectifica)||d:d;const neg=d.tipo==='R'?'− ':'';return `<tr data-doc="${d.id}">${td('Número',`<b>${esc(d.num)}</b><small>${Adm.fdate(d.at)}</small>`)}${td('Cliente',esc((o.cli||v.comprador).nom))}${td('Coche',esc(carTxt(v.car)))}${td('Régimen',(o.regimen||leg(v.car).regimen)==='general'?'IVA 21 %':'Bienes usados')}${td('Total',neg+M(totDoc(d,v)),'num')}${td('Estado',Adm.pill(d.tipo==='R'?'Rectificativa':d.st==='rectificada'?'Rectificada':'Emitida',d.tipo==='R'||d.st==='rectificada'?'bad':'ok'))}${td('','<span class="link">Ver →</span>','go')}</tr>`;}),['Número','Cliente','Coche','Régimen','Total','Estado','']);}
  function vistaTras(){return tabla(DB.traspasos.slice().reverse().map(t=>{const v=venta(t.venta);const n=CHK_T.filter(([k])=>t.chk[k]).length;const s=ST_T[t.st];
    return `<tr data-tras="${t.id}">${td('Cliente',`<b>${esc(v.comprador.nom)}</b><small>${esc(v.num)}</small>`)}${td('Coche',`${esc(carTxt(v.car))} · ${esc(leg(v.car).mat)}`)}${td('Papeles',`<div class="adm-prog"><i style="width:${n/CHK_T.length*100}%"></i></div><small>${n} de ${CHK_T.length}</small>`)}${td('Estado',Adm.pill(s[0],s[1]))}${td('','<span class="link">Ver →</span>','go')}</tr>`;}),['Cliente','Coche','Papeles','Estado','']);}
  function vistaPend(){const l=pendientes();return l.length?`<div class="pp-pend">${l.map(p=>`<div class="pp-p ${p.warn?'warn':''}"><span class="pp-ico">${p.ico}</span><div><b>${esc(p.t)}</b><small>${esc(p.s)}</small></div><button class="btn ${p.warn?'btn-acc':'btn-dark'} btn-sm" data-act="${p.act}" ${p.d}>${p.b}</button></div>`).join('')}</div>`:'<p class="md-empty">Todo al día. Sin papeles pendientes. 👏</p>';}

  BO.views.papeles={
    html(){const nP=count();
      return `<div class="bo-h"><div><h1>Papeles</h1><p>Contratos, facturas y cambios de nombre, sin salir de aquí. Se imprimen o se guardan en PDF.</p></div>
        <div class="acts">${Perm.can('contratos')?'<button class="btn btn-ghost btn-sm" data-act="pp-ncompra">+ Comprar un coche</button><button class="btn btn-acc btn-sm" data-act="pp-nueva">+ Nueva venta</button>':''}</div></div>
        ${Adm.tabs([['pend','Pendientes',nP],['ventas','Ventas',DB.ventas.length],['compras','Compras',DB.compras.length],['facturas','Facturas'],['tras','Cambios de nombre']],P.tab,'data-pt')}
        <div class="card adm-card">${{pend:vistaPend,ventas:vistaVentas,compras:vistaCompras,facturas:vistaFacturas,tras:vistaTras}[P.tab]()}</div>
        <p class="adm-legal">Modelos de ejemplo: antes de usarlos de verdad, los revisa vuestro abogado o asesor. Las facturas de la demo no tienen validez fiscal.</p>`;},
    after(el){$$('[data-pt]',el).forEach(b=>b.onclick=()=>{P.tab=b.dataset.pt;boGo('papeles');});
      el.addEventListener('click',e=>{const r=e.target.closest('[data-row]');if(r&&!e.target.closest('button')){abrir(r.dataset.row,+r.dataset.id);return;}
        const d=e.target.closest('[data-doc]');if(d){ver(+d.dataset.doc);return;}const t=e.target.closest('[data-tras]');if(t)verTras(+t.dataset.tras);});},
    live(el){if(!Adm.busy())boGo('papeles');}
  };
  ACT['pp-abrir']=a=>abrir(a.dataset.k,+a.dataset.id);
  ACT['pp-tras']=a=>verTras(+a.dataset.id);

  /* =================== EDITOR DE VENTA =================== */
  const inp=(n,l,v='',o='')=>`<div class="field"><label>${l}</label><input name="${n}" value="${esc(v)}" ${o}></div>`;
  function nuevaVenta(pre={}){if(!Perm.need('contratos','preparar contratos'))return;
    const v=pre.id?venta(pre.id):null;const lead=pre.lead?DB.leads.find(l=>l.id===pre.lead):null;
    const p=v?.comprador||{nom:lead?.nom||'',tel:lead?.tel||'',dni:'',dom:'',cp:'',ciudad:'Madrid',email:''};
    const libre=id=>id&&carById(id)&&!carVendido(id,v?.id);
    const carSel=v?.car||(libre(lead?.car)?lead.car:CARS.find(c=>!carVendido(c.id))?.id);
    if(!carSel){toast('No queda ningún coche libre para vender: todos tienen ya una venta en marcha.',4200);return;}
    if(lead?.car&&!v&&carSel!==lead.car)setTimeout(()=>toast(`El ${carTxt(lead.car)} ya tiene otra venta: elige otro coche para ${lead.nom}.`,4200),60);
    const tasOk=DB.tasaciones.filter(t=>(t.st==='ok'||t.st==='off')&&(v?.tas===t.id||!tasUsada(t.id,v?.id)));
    const quien=v?.vendedor||lead?.asig||(COMERCIALES.includes(Adm.who())?Adm.who():'Javier');
    openModal(`<span class="kicker">${v?'Editar venta':'Nueva venta'}</span><h2 style="font-size:28px">${v?esc(p.nom):'Preparar una venta'}</h2>
      <form id="ppVenta" class="adm-form" novalidate>
      <h3>Comprador</h3><div class="bo-grid g2">${inp('nom','Nombre y apellidos *',p.nom,'required autocomplete="off"')}${inp('dni','DNI o NIE *',p.dni,'required autocomplete="off" placeholder="12345678Z"')}
        ${inp('tel','Teléfono',p.tel,'inputmode="tel"')}${inp('email','Correo electrónico',p.email,'type="email" inputmode="email"')}</div>
        ${inp('dom','Domicilio *',p.dom,'required placeholder="Calle, número, piso"')}<div class="bo-grid g2">${inp('cp','Código postal',p.cp,'inputmode="numeric" maxlength="5"')}${inp('ciudad','Población',p.ciudad)}</div>
      <h3>Coche y precio</h3>
      <div class="field"><label>Coche *</label><select name="car">${CARS.map(c=>`<option value="${c.id}" ${c.id===carSel?'selected':''} ${carVendido(c.id,v?.id)?'disabled':''}>${esc(c.nombre)} · ${esc(leg(c.id).mat)}${carVendido(c.id,v?.id)?' (ya vendido)':''}</option>`).join('')}</select><small class="mut" id="ppCarInfo"></small></div>
      <div class="bo-grid g3">${inp('precio','Precio (€) *',v?Adm.eurIn(v.precio):String(carById(carSel)?.precio||''),'inputmode="decimal"')}${inp('senal','Señal (€)',v?Adm.eurIn(v.senal):'300','inputmode="decimal"')}${inp('km','Kilómetros',v?.km??carById(carSel)?.km,'inputmode="numeric"')}</div>
      <div class="bo-grid g2"><div class="field"><label>Su coche como parte del pago</label><select name="tas"><option value="">No entrega coche</option>${tasOk.map(t=>`<option value="${t.id}" ${v?.tas===t.id?'selected':''}>${esc(t.nom)} · ${esc(t.coche.split(' · ')[0])} · ${eur(t.oferta||t.max)}</option>`).join('')}</select></div>
        <div class="field"><label>Forma de pago del resto</label><select name="pago">${Object.entries(PAGO_T).map(([k,t])=>`<option value="${k}" ${v?.pago===k?'selected':''}>${t}</option>`).join('')}</select></div></div>
      <div class="field" id="ppFin" ${v?.pago==='financiado'?'':'hidden'}><label>Entidad financiera</label><input name="financiera" value="${esc(v?.financiera||'Financiera de ejemplo')}"></div>
      <div class="bo-grid g3">${inp('entrega','Fecha de entrega',v?.entrega||dk(addDays(new Date(),7)),'type="date"')}<div class="field"><label>Garantía</label><select name="garantia">${[12,18,24,36].map(m=>`<option value="${m}" ${(v?.garantia||12)===m?'selected':''}>${m} meses</option>`).join('')}</select></div>
        <div class="field"><label>Lo vende</label><select name="vendedor">${COMERCIALES.concat('Marta').map(a=>`<option ${quien===a?'selected':''}>${a}</option>`).join('')}</select></div></div>
      <label class="cmp-chk"><input type="checkbox" name="distancia" ${v?.distancia?'checked':''}> Vendido a distancia (añade los 14 días de desistimiento)</label>
      <div class="field" style="margin-top:12px"><label>Observaciones</label><textarea name="obs" rows="2" placeholder="Extras incluidos, acuerdos…">${esc(v?.obs||'')}</textarea></div>
      <div class="adm-sum" id="ppSum"></div><p class="adm-err" id="ppErr" hidden></p>
      <div class="adm-foot"><button type="button" class="btn btn-ghost" data-act="modal-close">Cancelar</button><button class="btn btn-acc">${v?'Guardar cambios':'Guardar venta'}</button></div>
      <input type="hidden" name="id" value="${v?.id||''}"><input type="hidden" name="lead" value="${lead?.id||v?.lead||''}"></form>`,{wide:true});
    const f=$('#ppVenta');
    f.onsubmit=e=>{e.preventDefault();enviar();};
    const upd=()=>{const fd=new FormData(f);const c=carById(fd.get('car'));if(!c)return;const l=leg(c.id);const t=DB.tasaciones.find(x=>x.id==fd.get('tas'));
      $('#ppCarInfo').textContent=`Matrícula ${l.mat} · bastidor ${l.vin} · ${l.regimen==='general'?'factura con IVA':'régimen de bienes usados'}`;
      $('#ppFin').hidden=fd.get('pago')!=='financiado';
      const pr=Adm.cts(fd.get('precio')),se=Adm.cts(fd.get('senal')),pe=t?Math.round((t.oferta||t.max)*100):0;
      $('#ppSum').innerHTML=isNaN(pr)||isNaN(se)?'':`<span>Precio <b>${M(pr)}</b></span>${se?`<span>Señal <b>− ${M(se)}</b></span>`:''}${pe?`<span>Su coche <b>− ${M(pe)}</b></span>`:''}<span class="tot">Resto a pagar <b>${M(pr-se-pe)}</b></span>`;
      const dni=f.dni.value.trim();f.dni.classList.toggle('bad',!!dni&&!Adm.dniOk(dni));f.dni.classList.toggle('ok',Adm.dniOk(dni));};
    f.addEventListener('input',upd);f.car.addEventListener('change',()=>{const c=carById(f.car.value);f.precio.value=c.precio;f.km.value=c.km;upd();});upd();
    function enviar(){const fd=new FormData(f);const err=[];
      const nom=fd.get('nom').trim(),dni=Adm.dniFix(fd.get('dni')),dom=fd.get('dom').trim(),tel=fd.get('tel').trim(),email=fd.get('email').trim();
      if(nom.length<3)err.push('Escribe el nombre y los apellidos del comprador.');
      if(!Adm.dniOk(dni))err.push(dni?'La letra del DNI o NIE no cuadra: revísalo.':'Falta el DNI o NIE.');
      if(!dom)err.push('Falta el domicilio (va en el contrato).');
      if(email&&!Adm.mailOk(email))err.push('El correo no parece correcto.');
      if(tel&&!Adm.tel(tel))err.push('El teléfono no parece correcto.');
      const precio=Adm.cts(fd.get('precio')),senal=Adm.cts(fd.get('senal')||0);const t=DB.tasaciones.find(x=>x.id==fd.get('tas'));const permuta=t?Math.round((t.oferta||t.max)*100):0;
      if(!(precio>0))err.push('El precio no es válido.');if(isNaN(senal)||senal<0)err.push('La señal no es válida.');
      if(precio>0&&senal+permuta>precio)err.push('La señal y su coche suman más que el precio.');
      const id=+fd.get('id')||null;if(!carById(fd.get('car')))err.push('Elige el coche.');else if(carVendido(fd.get('car'),id))err.push('Ese coche ya está vendido en otra venta.');
      if(t&&tasUsada(t.id,id))err.push('Ese coche del cliente ya va como parte del pago de otra venta.');
      const v0=id?venta(id):null;if(v0&&DB.compras.some(c=>c.venta===id&&c.st!=='anulada')&&((t?.id||null)!==v0.tas||permuta!==v0.permuta))err.push('Ya hay un contrato de compra de su coche ligado a esta venta: para cambiar la entrega de su coche, anula antes esa compra.');
      const km=parseInt(String(fd.get('km')).replace(/\D/g,''),10);if(!(km>=0))err.push('Los kilómetros no son válidos.');
      if(err.length){const b=$('#ppErr');b.innerHTML=err.map(esc).join('<br>');b.hidden=false;b.scrollIntoView({block:'nearest'});return;}
      const data={car:fd.get('car'),comprador:{nom,dni,dom,cp:fd.get('cp').trim(),ciudad:fd.get('ciudad').trim(),tel,email},precio,senal,permuta,tas:t?.id||null,pago:fd.get('pago'),financiera:fd.get('pago')==='financiado'?fd.get('financiera').trim():'',km,entrega:fd.get('entrega')||hoy(),garantia:+fd.get('garantia'),distancia:!!fd.get('distancia'),vendedor:fd.get('vendedor'),obs:fd.get('obs').trim(),lead:+fd.get('lead')||null};
      let v;if(id){v=venta(id);if(facturaDe(v)){toast('Tiene una factura en vigor: primero haz la rectificativa.');return;}const c=contratoDe(v);const oldCar=v.car;
        if(c&&(c.st==='generado'||c.st==='firmado')){const fir=c.st==='firmado';c.st='anulado';c.anuladoAt=Date.now();v.st='borrador';v.num=null;const tt=tras(v.id);if(tt){tt.chk.contrato=0;tt.chk.factura=0;autoTras(tt);}
          toast(fir?'El contrato firmado queda anulado: genera uno nuevo con los datos corregidos y fírmalo otra vez.':'El contrato anterior queda anulado: genera uno nuevo con los datos corregidos.',4600);Adm.log(`Venta corregida: contrato ${c.num} anulado`,'✎');}
        Object.assign(v,data);if(oldCar!==v.car&&!DB.ventas.some(x=>x.car===oldCar&&x.st!=='anulada'&&x!==v))DB.estadoCoche[oldCar]='disponible';}
      else{v={id:nid(),...data,fecha:hoy(),at:Date.now(),st:'borrador',num:null};DB.ventas.push(v);Adm.log(`Venta preparada: ${carTxt(v.car)} a ${nom}`,'🤝');}
      save();closeModal();Bus.emit('bo:changed',{});abrir('venta',v.id);}
  }
  ACT['pp-nueva']=a=>nuevaVenta({lead:+a.dataset.lead||null});
  ACT['pp-editar']=a=>nuevaVenta({id:+a.dataset.id});

  /* =================== FICHA DE VENTA =================== */
  async function thumbs(k,id){const out={};for(const s of ['A','R']){try{out[s]=await Adm.files.get(`dni:${k}:${id}:${s}`);}catch(e){}}return out;}
  function abrir(k,id){if(k==='compra')return abrirCompra(id);const v=venta(id);if(!v)return;
    const c=carById(v.car),l=leg(v.car),con=contratoDe(v),fac=facturaDe(v),t=tras(v.id),s=ST_V[v.st];
    const paso=(ok,n,tit,sub,btn='')=>`<div class="pp-step ${ok===true?'ok':ok==='now'?'now':''}"><i>${ok===true?'✓':n}</i><div><b>${tit}</b><small>${sub}</small></div>${btn}</div>`;
    const can=Perm.can.bind(Perm);const viva=v.st!=='anulada';const rect=docsOf('venta',v.id).some(d=>d.tipo==='F'&&d.st==='rectificada');
    const editable=viva&&!fac&&(!con||con.st==='generado'||(con.st==='firmado'&&rect));
    openDrawer(`<span class="kicker">Venta ${v.num?'· '+esc(v.num):''} ${Adm.pill(s[0],s[1])}</span><h2 style="font-size:26px">${esc(v.comprador.nom)}</h2>
      <p class="mut" style="margin:4px 0 14px">${esc(v.comprador.dni)} · ${esc(v.comprador.tel||'sin teléfono')}${v.comprador.email?' · '+esc(v.comprador.email):''}</p>
      <div class="found"><img src="${c.img}" style="width:92px;height:58px;object-fit:cover;border-radius:10px" alt=""><div><b>${esc(c.nombre)}</b><br><small class="mut">${esc(l.mat)} · ${M(v.precio)} · ${PAGO_T[v.pago]} · lo vende ${esc(v.vendedor)}</small></div></div>
      <div class="pp-steps">
        ${paso(true,1,'Datos de la venta',rect&&editable&&con?.st==='firmado'?'Factura rectificada: corrige aquí lo que estaba mal':'Comprador, coche, precio y forma de pago',editable&&can('contratos')?`<button class="btn btn-ghost btn-xs" data-act="pp-editar" data-id="${v.id}">Editar</button>`:'')}
        ${paso(con?.st==='firmado'?true:con?'now':viva?'now':0,2,'Contrato',con?`${esc(con.num)} · ${con.st==='firmado'?'firmado':'sin firmar'}`:'Se genera con un toque',
          !viva?'':!con?(can('contratos')?`<button class="btn btn-acc btn-xs" data-act="pp-contrato" data-id="${v.id}">Generar</button>`:''):`<span class="pp-bs"><button class="btn btn-dark btn-xs" data-act="pp-ver" data-id="${con.id}">Ver</button>${con.st==='generado'&&can('contratos')?`<button class="btn btn-acc btn-xs" data-act="pp-firmar" data-id="${con.id}">Firmar</button>`:''}</span>`)}
        ${paso(t&&t.chk.dniA&&t.chk.dniR?true:0,3,'DNI del comprador','Por las dos caras, para el cambio de nombre',viva&&can('dni')?`<button class="btn btn-dark btn-xs" data-act="pp-dni" data-k="venta" data-id="${v.id}">📷 Escanear</button>`:'')}
        ${paso(fac?true:con?.st==='firmado'?'now':0,4,'Factura',fac?`${esc(fac.num)} · ${M(v.precio)}`:'Cuando el contrato esté firmado',
          fac?`<span class="pp-bs"><button class="btn btn-dark btn-xs" data-act="pp-ver" data-id="${fac.id}">Ver</button>${can('anular')?`<button class="btn btn-ghost btn-xs" data-act="pp-rect" data-id="${fac.id}">Rectificar</button>`:''}</span>`:con?.st==='firmado'&&can('facturas')?`<button class="btn btn-acc btn-xs" data-act="pp-facturar" data-id="${v.id}">Emitir</button>`:'')}
        ${paso(t?.st==='finalizado'?true:t?'now':0,5,'Cambio de nombre en la DGT',t?ST_T[t.st][0]+` · ${CHK_T.filter(([k])=>t.chk[k]).length}/${CHK_T.length} papeles`:'Se abre al generar el contrato',t?`<button class="btn btn-dark btn-xs" data-act="pp-tras" data-id="${t.id}">Ver</button>`:'')}
        ${paso(v.st==='entregada'?true:fac?'now':0,6,'Entrega',v.st==='entregada'?`Entregado el ${Adm.fdate(v.entregadoAt)}`:`Prevista el ${Adm.fdate(v.entrega)}`,v.st==='facturada'&&can('contratos')?`<button class="btn btn-ok btn-xs" data-act="pp-entregar" data-id="${v.id}">Entregado</button>`:'')}
      </div>
      <div class="pp-dni" id="ppDni"></div>
      <h3 style="font-size:16px;margin:18px 0 8px">Documentos</h3>
      <div class="pp-docs">${docsOf('venta',v.id).map(d=>`<button data-act="pp-ver" data-id="${d.id}"><span>${d.tipo==='F'||d.tipo==='R'?'🧾':'📄'}</span><div><b>${TIT[d.tipo]} ${esc(d.num)}</b><small>${Adm.fdate(d.at)} · ${d.st}</small></div></button>`).join('')||'<p class="mut">Aún no hay documentos.</p>'}</div>
      <div class="adm-foot" style="margin-top:16px">${v.comprador.tel||v.comprador.email?`<button class="btn btn-ok btn-sm" data-act="pp-msg" data-id="${v.id}">💬 Escribir al cliente</button>`:''}${viva&&!fac&&can('anular')?`<button class="btn btn-ghost btn-sm" data-act="pp-anular" data-id="${v.id}">Anular venta</button>`:''}</div>`);
    thumbs('venta',v.id).then(o=>{const el=$('#ppDni');if(!el)return;el.innerHTML=(o.A||o.R)?['A','R'].map(s=>o[s]?`<figure><img src="${o[s]}" alt=""><figcaption>${s==='A'?'Anverso':'Reverso'}</figcaption></figure>`:'').join(''):t?.dniPapel?'<p class="mut">DNI entregado en papel.</p>':'';});
  }
  ACT['pp-msg']=a=>{const v=venta(+a.dataset.id);closeDrawer();window.Mensajes?.open(`venta:${v.id}`,{nom:v.comprador.nom,tel:v.comprador.tel,email:v.comprador.email});};
  ACT['pp-contrato']=a=>{const v=venta(+a.dataset.id);if(!Perm.need('contratos','generar contratos'))return;if(contratoDe(v))return;
    const n=Adm.next('CV');if(!n)return;v.num=n;v.fecha=hoy();const d=addDoc('CV',{k:'venta',id:v.id},n,txtContratoVenta(v));v.st='contrato';setEstado(v);if(!tras(v.id))nuevoTras(v);
    Adm.log(`Contrato ${n} generado para ${v.comprador.nom}`,'📄');save();Bus.emit('bo:changed',{});closeDrawer();ver(d.id);};
  /* el piloto automático: con el DNI escaneado, deja el contrato preparado (nunca emite facturas) */
  function prepararContrato(vid){const v=venta(vid);if(!v||v.st!=='borrador'||contratoDe(v))return null;
    const n=Adm.next('CV');if(!n)return null;v.num=n;v.fecha=hoy();const d=addDoc('CV',{k:'venta',id:v.id},n,txtContratoVenta(v));v.st='contrato';setEstado(v);if(!tras(v.id))nuevoTras(v);
    Adm.log(`Contrato ${n} preparado solo al escanear el DNI de ${v.comprador.nom}`,'📄');save();return d;}
  ACT['pp-facturar']=a=>{const v=venta(+a.dataset.id);if(!Perm.need('facturas','emitir facturas'))return;if(facturaDe(v)){toast('Esta venta ya tiene factura');return;}
    if(contratoDe(v)?.st!=='firmado'){toast('Primero hay que firmar el contrato');return;}
    if(!confirm(`¿Emitir la factura de ${v.comprador.nom} por ${M(v.precio)}? Una factura emitida no se borra: si hay un error, se hace una rectificativa.`))return;
    const n=Adm.next('F');if(!n)return;const d=addDoc('F',{k:'venta',id:v.id},n,txtFactura(v,n,hoy()),fiscal(v));v.st=v.entregadoAt?'entregada':'facturada';setEstado(v);const t=tras(v.id);if(t){t.chk.factura=1;autoTras(t);}
    Adm.log(`Factura ${n} emitida a ${v.comprador.nom} (${M(v.precio)})`,'🧾');save();Bus.emit('bo:changed',{});closeDrawer();ver(d.id);};
  ACT['pp-rect']=a=>{const f=doc(+a.dataset.id);if(!Perm.need('anular','rectificar facturas'))return;const v=venta(f.ref.id);
    openModal(`<span class="kicker">Factura rectificativa</span><h2 style="font-size:26px">Anular la factura ${esc(f.num)}</h2><p class="mut">La factura original no se borra nunca: se emite una rectificativa con el importe en negativo. Si es un error, la venta vuelve a «firmado»: corriges los datos (eso anula el contrato firmado y se firma uno nuevo) y la facturas otra vez.</p>
      <div class="field"><label>Motivo</label><select id="rcMot"><option>Error en los datos del cliente</option><option>Error en el precio</option><option>Devolución del vehículo</option><option>Anulación de la venta</option></select></div>
      <div class="adm-foot"><button class="btn btn-ghost" data-act="modal-close">Cancelar</button><button class="btn btn-acc" id="rcGo">Emitir rectificativa</button></div>`);
    $('#rcGo').onclick=()=>{const mot=$('#rcMot').value;const anula=/Devolución|Anulación/.test(mot);const t0=tras(v.id);
      if(anula&&t0&&(t0.st==='presentado'||t0.st==='finalizado')){toast('El cambio de nombre ya está en la DGT a nombre del cliente: una devolución necesita otro cambio de titularidad. Háblalo con el gestor antes de rectificar.',5200);return;}
      const n=Adm.next('R');if(!n)return;const d=addDoc('R',{k:'venta',id:v.id},n,txtRect(f,v,n,hoy(),mot),{rectifica:f.id,total:-totDoc(f,v),base:f.base!=null?-f.base:undefined,iva:f.iva!=null?-f.iva:undefined,regimen:f.regimen,cli:f.cli});
      f.st='rectificada';f.rectId=d.id;v.st=anula?'anulada':'firmado';const t=tras(v.id);if(t){t.chk.factura=0;if(v.st==='anulada'){t.st='cancelado';t.hist.push([Date.now(),'Cancelado por anulación']);}else autoTras(t);}
      if(v.st==='anulada'){const c=contratoDe(v);if(c)c.st='anulado';if(DB.vehCli)DB.vehCli=DB.vehCli.filter(x=>x.venta!==v.id);}setEstado(v);
      Adm.log(`Rectificativa ${n} de la factura ${f.num} (${mot.toLowerCase()})`,'🧾');save();closeModal();Bus.emit('bo:changed',{});ver(d.id);};};
  ACT['pp-anular']=a=>{const v=venta(+a.dataset.id);if(!Perm.need('anular','anular ventas'))return;if(facturaDe(v)){toast('Tiene factura: primero haz una rectificativa');return;}
    if(!confirm(`¿Anular la venta a ${v.comprador.nom}? El contrato queda anulado y el coche vuelve a estar disponible.`))return;
    v.st='anulada';setEstado(v);const c=contratoDe(v);if(c)c.st='anulado';const t=tras(v.id);if(t){t.st='cancelado';t.hist.push([Date.now(),'Cancelado']);}Adm.log(`Venta anulada: ${carTxt(v.car)} (${v.comprador.nom})`,'✕');save();Bus.emit('bo:changed',{});abrir('venta',v.id);};
  ACT['pp-entregar']=a=>{const v=venta(+a.dataset.id);if(!v||v.st!=='facturada'||!Perm.need('contratos','registrar entregas'))return;v.st='entregada';v.entregadoAt=Date.now();setEstado(v);
    DB.vehCli=DB.vehCli||[];if(!DB.vehCli.some(x=>x.venta===v.id))DB.vehCli.push({nom:v.comprador.nom,tel:v.comprador.tel,email:v.comprador.email,coche:carTxt(v.car),mat:leg(v.car).mat,itv:leg(v.car).itv,ent:hoy(),venta:v.id});
    const l=DB.leads.find(x=>x.id===v.lead);if(l){l.col='vendido';(l.hist=l.hist||[]).push([Date.now(),'Coche entregado']);}
    Adm.log(`Entregado: ${carTxt(v.car)} a ${v.comprador.nom}`,'🔑');save();Bus.emit('bo:changed',{});toast('🔑 Entregado. Se programan solos el aviso de la ITV y la revisión.');abrir('venta',v.id);};
  ACT['pp-dni']=a=>{if(!Perm.need('dni','escanear el DNI'))return;const k=a.dataset.k,id=+a.dataset.id;const lado=(s,next)=>window.Dni.scan({titulo:`DNI · ${s==='A'?'anverso (la cara de la foto)':'reverso'}`,key:`dni:${k}:${id}:${s}`,onDone:next});
    closeDrawer();lado('A',()=>lado('R',async()=>{if(k==='venta')await dniSync(venta(id));else{compra(id).dni=1;save();}Adm.log('DNI escaneado y recortado','🪪');Bus.emit('bo:changed',{});abrir(k,id);try{window.Piloto?.emit('dni',{k,id});}catch(e){console.error(e);}}));};
  /* el lead abre la venta con un toque */
  const leadOrig=openLead;openLead=function(id){leadOrig(id);if($('#drawer').hidden||!Perm.can('contratos'))return;const l=DB.leads.find(x=>x.id===id);if(!l)return;const v=DB.ventas.find(x=>x.lead===id&&x.st!=='anulada');
    $('#drawerIn').insertAdjacentHTML('beforeend',`<div class="pp-lead"><b>📄 Papeles</b>${v?`<button class="btn btn-dark btn-sm" data-act="pp-abrir" data-k="venta" data-id="${v.id}">Ver la venta ${esc(v.num||'')}</button>`:`<button class="btn btn-acc btn-sm" data-act="pp-nueva" data-lead="${id}">Preparar venta y contrato</button>`}</div>`);};

  /* =================== TRASPASO: ficha =================== */
  function verTras(id){const t=DB.traspasos.find(x=>x.id===id);if(!t)return;const v=venta(t.venta);const s=ST_T[t.st];
    openDrawer(`<span class="kicker">Cambio de titularidad ${Adm.pill(s[0],s[1])}</span><h2 style="font-size:26px">${esc(v.comprador.nom)}</h2><p class="mut">${esc(carTxt(v.car))} · ${esc(leg(v.car).mat)} · ${esc(v.num)}</p>
      <p class="adm-note">Como vende una empresa, la factura sustituye al impuesto de transmisiones. Se presenta en la DGT con la tasa del cambio de titularidad, por gestor o por la sede electrónica.</p>
      <div class="pp-chk">${CHK_T.map(([k,tx,auto])=>`<label class="chk ${t.chk[k]?'done':''} ${auto?'auto':''}"><input type="checkbox" data-tk="${k}" ${t.chk[k]?'checked':''} ${auto||t.st==='presentado'||t.st==='finalizado'||t.st==='cancelado'?'disabled':''}><span>${tx}${auto?' <small>se marca solo</small>':''}</span></label>`).join('')}</div>
      <div class="adm-foot">${t.st==='completo'?'<button class="btn btn-acc btn-sm" id="trPres">Presentar en la DGT</button>':''}${t.st==='presentado'?'<button class="btn btn-ok btn-sm" id="trFin">Ya está a su nombre</button>':''}<button class="btn btn-dark btn-sm" id="trExp">⎙ Expediente</button><button class="btn btn-ghost btn-sm" data-act="pp-abrir" data-k="venta" data-id="${v.id}">Ver la venta</button></div>
      <h3 style="font-size:16px;margin:18px 0 8px">Historial</h3><div class="timeline">${t.hist.slice().reverse().map(h=>`<div class="tl"><b>${esc(h[1])}</b><small>${hace(h[0])}</small></div>`).join('')}</div>`);
    $$('[data-tk]',$('#drawer')).forEach(i=>i.onchange=()=>{t.chk[i.dataset.tk]=i.checked?1:0;autoTras(t);save();Bus.emit('bo:changed',{});verTras(id);});
    $('#trPres')&&($('#trPres').onclick=()=>{t.st='presentado';t.hist.push([Date.now(),'Presentado en la DGT']);Adm.log(`Cambio de nombre presentado: ${v.comprador.nom}`,'🪪');save();Bus.emit('bo:changed',{});toast('🪪 Presentado. En la versión real se envía al gestor o a la sede electrónica de la DGT.',4200);verTras(id);});
    $('#trFin')&&($('#trFin').onclick=()=>{t.st='finalizado';t.hist.push([Date.now(),'Permiso nuevo recibido: a nombre del cliente']);save();Bus.emit('bo:changed',{});closeDrawer();
      window.Mensajes?.compose({cli:{nom:v.comprador.nom,tel:v.comprador.tel,email:v.comprador.email},key:`venta:${v.id}`,canal:'wa',txt:`¡Hola ${v.comprador.nom.split(' ')[0]}! Tu ${carTxt(v.car)} (${leg(v.car).mat}) ya está a tu nombre en la DGT. Te guardamos el permiso de circulación nuevo para cuando quieras pasar. ¡Gracias por confiar en ${E().razon}!`});});
    $('#trExp').onclick=()=>expediente(t);}
  async function expediente(t){const v=venta(t.venta);const o=await thumbs('venta',v.id);
    const inner=`<h1 class="doc-h1">Expediente de cambio de titularidad</h1><p class="doc-num">${esc(v.num)} · ${Adm.fdate(Date.now())}</p>
      <table class="doc-t"><tr><th>Vehículo</th><td>${esc(carTxt(v.car))}</td></tr><tr><th>Matrícula</th><td>${esc(leg(v.car).mat)}</td></tr><tr><th>Bastidor</th><td>${esc(leg(v.car).vin)}</td></tr><tr><th>Transmitente</th><td>${esc(E().razon)} · CIF ${esc(E().cif)}</td></tr><tr><th>Adquirente</th><td>${esc(v.comprador.nom)} · ${esc(v.comprador.dni)}</td></tr></table>
      <h4>Documentación</h4><table class="doc-t">${CHK_T.map(([k,tx])=>`<tr><th>${tx}</th><td>${t.chk[k]?'✓ Sí':'✗ Falta'}</td></tr>`).join('')}</table>
      ${o.A||o.R?`<h4>Copia del DNI del adquirente</h4><div class="doc-dni">${['A','R'].map(s=>o[s]?`<img src="${o[s]}" alt="">`:'').join('')}</div>`:''}`;
    Adm.preview(inner,{titulo:`Expediente ${v.num}`});}

  /* =================== COMPRA A PARTICULAR =================== */
  function nuevaCompra(pre={}){if(!Perm.need('contratos','preparar contratos'))return;const t=pre.tas?DB.tasaciones.find(x=>x.id===pre.tas):null;
    const parts=(t?.coche||'').split(' · ');const [marca,...mod]=(parts[0]||'').split(' ');const km=parseInt((parts[2]||'').replace(/\D/g,''),10)||'';const ano=parts[1]||'';
    if(t&&DB.compras.some(c=>c.tas===t.id&&c.st!=='anulada')){toast('Ya hay un contrato de compra para este coche.');return;}
    const vOk=DB.ventas.filter(v=>v.st!=='anulada'&&v.permuta>0&&v.tas&&(!t||v.tas===t.id)&&!DB.compras.some(c=>c.venta===v.id&&c.st!=='anulada'));
    openModal(`<span class="kicker">Comprar un coche</span><h2 style="font-size:28px">${t?esc(t.coche.split(' · ')[0])+' de '+esc(t.nom):'Compra a un particular'}</h2>
      <form id="ppCompra" class="adm-form" novalidate><h3>Vendedor (particular)</h3>
      <div class="bo-grid g2">${inp('nom','Nombre y apellidos *',t?.nom||'','required autocomplete="off"')}${inp('dni','DNI o NIE *','','required autocomplete="off"')}${inp('tel','Teléfono','','inputmode="tel"')}${inp('email','Correo','','type="email"')}</div>
      ${inp('dom','Domicilio *','','required')}<div class="bo-grid g2">${inp('cp','Código postal','','inputmode="numeric" maxlength="5"')}${inp('ciudad','Población','Madrid')}</div>
      <div id="pcIban">${inp('iban','IBAN para la transferencia *','','autocomplete="off" placeholder="ES00 0000 0000 0000 0000 0000"')}</div>
      <h3>Coche</h3><div class="bo-grid g2">${inp('marca','Marca *',marca||'')}${inp('modelo','Modelo *',mod.join(' '))}${inp('mat','Matrícula *','','placeholder="1234 BCD" autocomplete="off"')}${inp('vin','Bastidor (17 caracteres) *','','maxlength="17" autocomplete="off"')}${inp('km','Kilómetros *',km,'inputmode="numeric"')}${inp('fmat','Primera matriculación',ano?ano+'-01-01':'','type="date"')}</div>
      <div class="bo-grid g2">${inp('precio','Precio (€) *',t?String(t.oferta||t.max):'','inputmode="decimal"')}<div class="field"><label>Lo descuenta de la compra de</label><select name="venta"><option value="">No compra otro coche</option>${vOk.map(v=>`<option value="${v.id}" ${t&&v.tas===t.id?'selected':''}>${esc(v.comprador.nom)} · ${esc(carTxt(v.car))} · su coche ${M(v.permuta)}</option>`).join('')}</select></div></div>
      <p class="adm-note" id="pcDesc" hidden></p>
      <div class="field"><label>Daños o detalles a declarar</label><textarea name="obs" rows="2" placeholder="Si no hay, déjalo vacío"></textarea></div>
      <p class="adm-err" id="pcErr" hidden></p><div class="adm-foot"><button type="button" class="btn btn-ghost" data-act="modal-close">Cancelar</button><button class="btn btn-acc">Guardar y generar contrato</button></div><input type="hidden" name="tas" value="${t?.id||''}"></form>`,{wide:true});
    const f=$('#ppCompra');const mark=(el,ok)=>{const v=el.value.trim();el.classList.toggle('bad',!!v&&!ok(v));el.classList.toggle('ok',!!v&&ok(v));};
    f.addEventListener('input',()=>{mark(f.dni,Adm.dniOk);mark(f.iban,Adm.ibanOk);mark(f.mat,Adm.matOk);mark(f.vin,Adm.vinOk);});
    const vsync=()=>{const vv=venta(+f.venta.value);$('#pcIban').hidden=!!vv;f.precio.readOnly=!!vv;if(vv)f.precio.value=Adm.eurIn(vv.permuta);const n=$('#pcDesc');n.hidden=!vv;if(vv)n.textContent=`No se paga en dinero: los ${M(vv.permuta)} se descuentan de la compra del ${carTxt(vv.car)}. No hace falta IBAN.`;};
    f.venta.addEventListener('change',vsync);vsync();
    f.onsubmit=e=>{e.preventDefault();const fd=new FormData(f);const g=k=>String(fd.get(k)||'').trim();const err=[];
      if(g('nom').length<3)err.push('Falta el nombre del vendedor.');if(!Adm.dniOk(g('dni')))err.push('El DNI o NIE no es válido (revisa la letra).');if(!g('dom'))err.push('Falta el domicilio.');
      const vv=venta(+g('venta'))||null;if(vv&&(vv.st==='anulada'||!vOk.includes(vv)))err.push('Esa venta ya no admite su coche como parte del pago.');
      if(!vv&&!Adm.ibanOk(g('iban')))err.push(g('iban')?'El IBAN no es válido: revisa los dígitos.':'Falta el IBAN para pagarle la transferencia.');else if(vv&&g('iban')&&!Adm.ibanOk(g('iban')))err.push('El IBAN no es válido: revisa los dígitos.');if(!g('marca')||!g('modelo'))err.push('Falta la marca o el modelo.');
      if(!Adm.matOk(g('mat')))err.push('La matrícula no tiene el formato 1234 BCD.');if(!Adm.vinOk(g('vin')))err.push('El bastidor debe tener 17 letras y números (sin I, O ni Q).');
      const precio=vv?vv.permuta:Adm.cts(g('precio'));if(!(precio>0))err.push('El precio no es válido.');const km=parseInt(g('km').replace(/\D/g,''),10);if(!(km>=0))err.push('Faltan los kilómetros.');
      if(g('email')&&!Adm.mailOk(g('email')))err.push('El correo no parece correcto.');
      if(err.length){const b=$('#pcErr');b.innerHTML=err.map(esc).join('<br>');b.hidden=false;return;}
      const n=Adm.next('CC');if(!n)return;const d=new Date();
      const c={id:nid(),num:n,tas:+g('tas')||vv?.tas||null,venta:vv?.id||null,descontado:!!vv,vendedor:{nom:g('nom'),dni:Adm.dniFix(g('dni')),dom:g('dom'),cp:g('cp'),ciudad:g('ciudad'),tel:g('tel'),email:g('email'),iban:g('iban').toUpperCase().replace(/\s/g,'')},
        veh:{marca:g('marca'),modelo:g('modelo'),mat:g('mat').toUpperCase(),vin:g('vin').toUpperCase(),km,fmat:g('fmat')||dk(d)},precio,obs:g('obs'),fecha:dk(d),hora:hhmm(d),at:Date.now(),st:'contrato',pagado:false};
      DB.compras.push(c);const doc_=addDoc('CC',{k:'compra',id:c.id},n,txtContratoCompra(c));Adm.log(`Contrato de compra ${n}: ${c.veh.marca} ${c.veh.modelo} de ${c.vendedor.nom}`,'⇄');
      save();closeModal();Bus.emit('bo:changed',{});ver(doc_.id);};}
  ACT['pp-ncompra']=a=>nuevaCompra({tas:+a.dataset.tas||null});
  function abrirCompra(id){const c=compra(id);if(!c)return;const con=contratoCompra(c);
    openDrawer(`<span class="kicker">Compra ${esc(c.num)} ${Adm.pill(c.st==='anulada'?'Anulada':c.pagado?(c.descontado?'Descontada':'Pagada'):c.st==='firmado'?'Por pagar':'Sin firmar',c.pagado?'ok':'amb')}</span><h2 style="font-size:26px">${esc(c.veh.marca)} ${esc(c.veh.modelo)}</h2>
      <p class="mut">${esc(c.veh.mat)} · ${num(c.veh.km)} km · de ${esc(c.vendedor.nom)} (${esc(c.vendedor.dni)})</p>
      <div class="pp-steps">
        <div class="pp-step ${con?.st==='firmado'?'ok':'now'}"><i>${con?.st==='firmado'?'✓':1}</i><div><b>Contrato de compra</b><small>${con?esc(con.num)+' · '+(con.st==='firmado'?'firmado':'sin firmar'):'—'}</small></div><span class="pp-bs">${con?`<button class="btn btn-dark btn-xs" data-act="pp-ver" data-id="${con.id}">Ver</button>`:''}${con?.st==='generado'&&Perm.can('contratos')?`<button class="btn btn-acc btn-xs" data-act="pp-firmar" data-id="${con.id}">Firmar</button>`:''}</span></div>
        <div class="pp-step ${c.dni?'ok':''}"><i>${c.dni?'✓':2}</i><div><b>DNI del vendedor</b><small>Por las dos caras</small></div>${Perm.can('dni')?`<button class="btn btn-dark btn-xs" data-act="pp-dni" data-k="compra" data-id="${c.id}">📷 Escanear</button>`:''}</div>
        <div class="pp-step ${c.pagado?'ok':c.st==='firmado'?'now':''}"><i>${c.pagado?'✓':3}</i><div><b>${c.descontado?'Descontado de su compra':'Pago por transferencia'}</b><small>${c.descontado?`${M(c.precio)} menos en la venta ${esc(venta(c.venta)?.num||'')} · sin transferencia`:`${M(c.precio)} a ${esc(Adm.ibanFmt(c.vendedor.iban))}`}</small></div>${c.st==='firmado'&&!c.pagado&&!c.descontado&&Perm.can('facturas')?`<button class="btn btn-ok btn-xs" id="pcPag">Pagado</button>`:''}</div>
      </div><div class="pp-dni" id="ppDni"></div>`);
    thumbs('compra',c.id).then(o=>{const el=$('#ppDni');if(el&&(o.A||o.R))el.innerHTML=['A','R'].map(s=>o[s]?`<figure><img src="${o[s]}" alt=""><figcaption>${s==='A'?'Anverso':'Reverso'}</figcaption></figure>`:'').join('');});
    $('#pcPag')&&($('#pcPag').onclick=()=>{c.pagado=true;c.pagadoAt=Date.now();const t=DB.tasaciones.find(x=>x.id===c.tas);if(t)t.comprado=true;Adm.log(`Pagado ${M(c.precio)} a ${c.vendedor.nom}: el ${c.veh.marca} ${c.veh.modelo} entra en stock`,'€');save();Bus.emit('bo:changed',{});toast('€ Pago registrado. El coche pasa a preparación en el taller.');abrirCompra(id);});}

  /* =================== LIBRO DE FACTURAS =================== */
  ACT['pp-libro']=()=>{if(!Perm.need('facturas','descargar el libro de facturas'))return;
    const q=s=>`"${String(s).replace(/"/g,'""')}"`;const rows=[['Número','Fecha','Cliente','NIF','Concepto','Régimen','Base','IVA','Total'].map(q).join(';')];
    DB.docs.filter(d=>d.tipo==='F'||d.tipo==='R').forEach(d=>{const v=venta(d.ref.id);const o=d.tipo==='R'?doc(d.rectifica)||d:d;const g=(o.regimen||leg(v.car).regimen)==='general';const s=d.tipo==='R'?-1:1;const tot=totDoc(o,v);const {base,iva}=o.base!=null?{base:o.base,iva:o.iva}:g?Adm.ivaDe(tot):{base:tot,iva:0};const cli=o.cli||v.comprador;
      const f=c=>(s*c/100).toFixed(2).replace('.',',');rows.push([d.num,Adm.fdate(d.at),cli.nom,cli.dni,carTxt(v.car)+' '+leg(v.car).mat,g?'General 21 %':'REBU',f(base),g?f(iva):'',f(tot)].map(q).join(';'));});
    download(`libro-facturas-${Adm.Y()}.csv`,'﻿'+rows.join('\r\n'),'text/csv;charset=utf-8');toast('⬇ Libro de facturas descargado (se abre con Excel)');};

  sembrar();migrar();
  /* la web pinta los coches antes de que carguen los papeles: se repinta con el estado al día */
  const repinta=()=>{try{renderGrid();}catch(e){}};repinta();Bus.on('db:sync',repinta);Bus.on('bo:changed',()=>{if(!document.body.classList.contains('mode-bo'))repinta();});
  return {count,abrir,ver,venta,compra,doc,tras,TIT,full,pendientes,prepararContrato};
})();
window.Papeles=Papeles;
