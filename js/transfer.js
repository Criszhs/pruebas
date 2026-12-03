'use strict';
(() => {
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function download(name,content,type){const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  function parseCSV(raw){
    raw=raw.replace(/^\uFEFF/,'');
    const delimiter=raw.split(/\r?\n/,1)[0].includes(';')?';':',';
    const rows=[];let row=[],cell='',quoted=false,closed=false;
    for(let i=0;i<=raw.length;i++){
      const c=raw[i];
      if(quoted){if(c===undefined)throw Error('Hay comillas sin cerrar.');if(c==='"'){if(raw[i+1]==='"'){cell+='"';i++;}else{quoted=false;closed=true;}}else cell+=c;continue;}
      if(c==='"'){if(cell||closed)throw Error('Comillas inesperadas en el CSV.');quoted=true;continue;}
      if(c===delimiter||c==='\n'||c==='\r'||c===undefined){
        row.push(cell.trim());cell='';closed=false;
        if(c!==delimiter){if(row.some(Boolean))rows.push(row);row=[];if(c==='\r'&&raw[i+1]==='\n')i++;}
      }else{if(closed)throw Error('Hay texto después de una celda entre comillas.');cell+=c;}
      if(rows.length>2001)throw Error('Máximo 2000 facturas por archivo.');
    }
    const expected=['tipo','numero','fecha','ruc','concepto','importe','orden'];
    if(!rows.length||rows[0].join('|').toLowerCase()!==expected.join('|'))throw Error('Usa la plantilla: tipo, numero, fecha, ruc, concepto, importe, orden.');
    return rows.slice(1).map((cells,index)=>{if(cells.length!==7)throw Error(`Fila ${index+2}: se esperan siete columnas.`);return {type:cells[0].toLowerCase(),id:cells[1],date:cells[2],ruc:cells[3],detail:cells[4],amount:cells[5].replace(',','.'),order:cells[6]};});
  }
  function importUI(host){
    host.innerHTML=`<details class="panel preview mb-4"><summary><div><h2>Importar facturas desde Excel / CSV</h2><p>Vista previa y detección de duplicados antes de guardar</p></div></summary><div class="p-3"><p>Guarda la hoja como CSV UTF-8. Fecha: AAAA-MM-DD; importe sin separador de miles. Registra antes los RUC de clientes y proveedores. Las órdenes son opcionales y pertenecen al cliente.</p><button type="button" class="btn btn-light" data-template>Descargar plantilla CSV</button><label class="form-label d-block mt-3" for="invoice-csv">Archivo CSV (máximo 1 MB y 2000 filas)</label><input class="form-control" type="file" accept=".csv,text/csv" id="invoice-csv"><p data-import-status role="status" class="mt-3"></p><div data-import-preview class="import-preview"></div><label class="form-check-label d-flex gap-2 align-items-center my-3"><input type="checkbox" class="form-check-input" data-import-confirm disabled> Confirmo importar las filas válidas. Las duplicadas se omitirán; ningún documento existente se reemplaza.</label><button type="button" class="btn btn-primary" data-import-save disabled>Importar facturas</button><p data-import-error role="alert" class="text-danger mt-3" hidden></p></div></details>`;
    const q=s=>host.querySelector(s),status=q('[data-import-status]'),save=q('[data-import-save]'),confirm=q('[data-import-confirm]'),error=q('[data-import-error]');
    let inputs=null,generation=0,ready=false;
    q('[data-template]').onclick=()=>{const data=DazzleLocal.snapshot(),type=document.body.dataset.page==='facturas-emitidas'?'venta':'compra',entity=(type==='venta'?data.clients:data.suppliers)[0];download('plantilla-facturas-dazzle.csv','\uFEFFtipo;numero;fecha;ruc;concepto;importe;orden\r\n'+`${type};EJEMPLO-001;2026-10-31;${entity?.ruc||'20123456789'};Servicio de ejemplo;125.50;\r\n`,'text/csv;charset=utf-8');};
    confirm.onchange=()=>save.disabled=!ready||!confirm.checked;
    q('#invoice-csv').onchange=async event=>{
      const current=++generation,file=event.target.files[0];inputs=null;ready=false;save.disabled=true;confirm.disabled=true;confirm.checked=false;error.hidden=true;q('[data-import-preview]').replaceChildren();status.textContent='';
      if(!file)return;
      try{
        if(file.size>1024*1024)throw Error('El CSV supera 1 MB. Divide la hoja en archivos más pequeños.');
        const raw=await file.text();if(current!==generation)return;
        inputs=parseCSV(raw);const preview=DazzleLocal.previewInvoices(inputs),counts=Object.fromEntries(['valid','duplicate','error'].map(key=>[key,preview.filter(row=>row.status===key).length]));
        status.textContent=`${counts.valid} nuevas · ${counts.duplicate} duplicadas · ${counts.error} con error. Revisa el detalle antes de confirmar.`;
        q('[data-import-preview]').innerHTML=preview.map(item=>`<div class="import-row"><strong>Fila ${item.line}: ${esc(item.input.id)}</strong><span>${esc(item.input.date)} · RUC ${esc(item.input.ruc)} · ${esc(item.input.amount)}</span><span class="${item.status==='error'?'text-danger':''}">${esc(item.message)}</span></div>`).join('');
        ready=counts.valid>0&&counts.error===0;confirm.disabled=!ready;
        if(counts.error)throw Error('Corrige las filas con error y vuelve a seleccionar el archivo. No se guardó ninguna factura.');
      }catch(cause){if(current===generation){error.textContent=cause.message;error.hidden=false;}}
    };
    save.onclick=()=>{save.disabled=true;error.hidden=true;try{if(!inputs||!ready||!confirm.checked)throw Error('Revisa y confirma la vista previa.');const count=DazzleLocal.importInvoices(inputs);sessionStorage.setItem('dazzle-notice',`${count} facturas importadas. Las duplicadas se conservaron sin cambios.`);location.reload();}catch(cause){error.textContent=cause.message;error.hidden=false;save.disabled=false;}};
  }
  function backupUI(host){
    if(!DazzleLocal.can('usuarios','write')){host.innerHTML='<p>El administrador puede respaldar y restaurar la demostración completa.</p>';return;}
    host.innerHTML=`<h3 class="h6 mt-4">Respaldo de la demostración</h3><p>Incluye documentos, proveedores, clientes, usuarios, historial y reportes guardados. Contiene claves locales derivadas; usa solo datos ficticios y guarda el archivo en un lugar privado.</p><button type="button" class="btn btn-light" data-backup-download>Descargar respaldo JSON</button><details class="mt-3"><summary class="py-2">Restaurar un respaldo en este navegador</summary><p>La restauración reemplaza los datos de V4 de este navegador. Descarga primero tu respaldo actual. Después tendrás que entrar con una cuenta y clave del archivo restaurado.</p><label class="form-label" for="backup-json">Respaldo JSON de Dazzle V3 o V4 (máximo 5 MB)</label><input type="file" id="backup-json" class="form-control" accept=".json,application/json"><p data-backup-preview role="status" class="mt-3"></p><label class="d-flex gap-2 align-items-center my-3"><input type="checkbox" class="form-check-input" data-backup-confirm disabled> Tengo una copia de los datos actuales y confirmo reemplazarlos.</label><button type="button" class="btn btn-primary" data-backup-restore disabled>Restaurar y cerrar sesión</button></details><p class="text-danger mt-3" data-backup-error role="alert" hidden></p>`;
    const q=s=>host.querySelector(s),error=q('[data-backup-error]'),button=q('[data-backup-restore]'),confirm=q('[data-backup-confirm]');let candidate=null,version=0;
    q('[data-backup-download]').onclick=()=>{try{download('dazzle-v4-respaldo-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(DazzleLocal.backup(),null,2),'application/json');}catch(cause){error.textContent=cause.message;error.hidden=false;}};
    confirm.onchange=()=>button.disabled=!candidate||!confirm.checked;
    q('#backup-json').onchange=async event=>{const current=++version,file=event.target.files[0];candidate=null;button.disabled=true;confirm.checked=false;confirm.disabled=true;error.hidden=true;q('[data-backup-preview]').textContent='';if(!file)return;try{if(file.size>5*1024*1024)throw Error('El respaldo supera 5 MB. No se modificó el almacenamiento.');const raw=await file.text();if(current!==version)return;const input=JSON.parse(raw),summary=DazzleLocal.inspectBackup(input);candidate=input;q('[data-backup-preview]').textContent=`${summary.invoices} facturas · ${summary.suppliers} proveedores · ${summary.reports} reportes · ${summary.users} usuarios. Revisa y confirma el reemplazo.`;confirm.disabled=false;}catch(cause){if(current===version){error.textContent='No se puede restaurar: '+cause.message;error.hidden=false;}}};
    button.onclick=()=>{button.disabled=true;try{if(!candidate||!confirm.checked)throw Error('Selecciona y confirma un respaldo válido.');DazzleLocal.restoreBackup(candidate);location.reload();}catch(cause){error.textContent=cause.message;error.hidden=false;button.disabled=false;}};
  }
  globalThis.DazzleTransfer={parseCSV,importUI,backupUI};
})();
