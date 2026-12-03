'use strict';
(() => {
  const KEY = DazzleLocal.KEY;
  const company = 'DAZZLE SERVICES EIRL';
  const categories = { facturacion: 'Facturación', ingresos: 'Ingresos', gastos: 'Gastos', otro: 'Otro' };
  const fields = ['title', 'reference', 'direction', 'date', 'category', 'issuer', 'recipient', 'from', 'to', 'amount', 'description'];
  const $ = id => document.getElementById(id);
  const input = field => $('manual-' + field);
  function invoiceTotals(row) {
    if (row.source !== 'movimientos' || !Array.isArray(row.items) || !row.items.every(item => item && ['venta', 'compra'].includes(item.type) && Number.isFinite(item.amount) && item.amount >= 0)) return null;
    return { issued: sum(row.items.filter(item => item.type === 'venta')), received: sum(row.items.filter(item => item.type === 'compra')) };
  }
  function reportAmount(row) {
    const totals = invoiceTotals(row);
    return row.category === 'facturacion' && totals ? `<span class="d-block">Emitidas: ${money(totals.issued)}</span><span class="d-block">Recibidas: ${money(totals.received)}</span>` : money(row.amount);
  }
  const editor = new bootstrap.Modal($('report-editor'));
  const viewer = new bootstrap.Modal($('report-viewer'));
  const deletion = new bootstrap.Modal($('report-delete'));
  let editingId = null;
  let editingVersion = null;
  let selectedReport = null;
  let deleteCandidate = null;
  let generatedItems = [];
  let autoTitle = '';
  let contextQuery=null;
  const validDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
  const validReport = row => row && typeof row.uid === 'string' && typeof row.updatedAt === 'string' && typeof row.createdAt === 'string' && fields.every(field => field === 'amount' ? Number.isFinite(row.amount) && row.amount >= 0 : typeof row[field] === 'string') && ['emitido', 'recibido'].includes(row.direction) && Object.hasOwn(categories, row.category) && [row.date, row.from, row.to].every(validDate) && row.from <= row.to;
  function readReports(){const rows=DazzleLocal.snapshot().reportLibrary||[];DazzleLocal.validateReports(rows);return rows;}
  function writeReports(rows){DazzleLocal.saveReports(rows);}
  function showError(element, message) { element.textContent = message; element.hidden = false; }
  function feedback(message, failed = false) {
    const element = $('library-feedback'); element.classList.toggle('alert-success', !failed); element.classList.toggle('alert-danger', failed); element.textContent = message; element.hidden = false;
  }
  function renderLibrary() {
    let rows;
    try { rows = readReports(); }
    catch { $('library-rows').innerHTML = '<tr><td colspan="6" class="empty-state">No se pudieron leer los reportes guardados.</td></tr>'; put('library-count', 'Almacenamiento no disponible'); feedback('No se puede acceder al almacenamiento de reportes. Los datos existentes se conservan; revisa los permisos del navegador.', true); return; }
    const search = $('library-search').value.trim().toLocaleLowerCase('es');
    const direction = $('library-direction').value;
    const category = $('library-category').value;
    const from = $('library-from').value;
    const to = $('library-to').value;
    $('library-error').hidden = true;
    if (from && to && from > to) { showError($('library-error'), 'La fecha inicial debe ser anterior o igual a la fecha final.'); return; }
    const visible = rows.filter(row => (!direction || row.direction === direction) && (!category || row.category === category) && (!from || row.date >= from) && (!to || row.date <= to) && `${row.title} ${row.reference} ${row.issuer} ${row.recipient}`.toLocaleLowerCase('es').includes(search)).sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt));
    const action = (row, kind, label, icon, danger = false) => `<button class="btn btn-light btn-sm${danger ? ' text-danger' : ''}" type="button" data-report-action="${kind}" data-report-id="${escapeHTML(row.uid)}" aria-label="${label} ${escapeHTML(row.reference)}"${['edit','delete'].includes(kind)&&!DazzleLocal.can('reportes','write')?' disabled':''}><i class="bi bi-${icon}" aria-hidden="true"></i> ${label}</button>`;
    $('library-rows').innerHTML = visible.length ? visible.map(row => `<tr><td><strong class="d-block">${escapeHTML(row.reference)}</strong><span class="report-list-title">${escapeHTML(row.title)}</span></td><td><span class="type-tag ${row.direction === 'emitido' ? 'income' : ''}">${row.direction === 'emitido' ? 'Emitido' : 'Recibido'}</span></td><td>${dateLabel(row.date)}</td><td>${categories[row.category]}</td><td class="amount">${reportAmount(row)}</td><td class="text-end"><div class="d-flex justify-content-end gap-1">${action(row, 'view', 'Ver', 'eye')}${action(row, 'edit', 'Editar', 'pencil-square')}${action(row, 'export', 'Exportar', 'download')}${action(row, 'delete', 'Eliminar', 'trash3', true)}</div></td></tr>`).join('') : `<tr><td colspan="6" class="empty-state">${rows.length ? 'No hay reportes que coincidan con los filtros. Puedes limpiarlos para ver todos.' : 'Todavía no tienes reportes. Pulsa Nuevo reporte para crear uno emitido o recibido.'}</td></tr>`;
    $('library-table').hidden=!visible.length;$('library-empty').hidden=!!visible.length;$('library-empty').textContent=rows.length?'No hay coincidencias. Limpia los filtros para ver tus reportes.':'Todavía no tienes reportes. Pulsa Generar reporte para preparar uno desde tus facturas.';DazzleTables.labelAll();
    put('library-count', `${visible.length} de ${rows.length} reportes guardados`);
  }
  function todayInLima() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    const part = name => parts.find(value => value.type === name).value;
    return `${part('year')}-${part('month')}-${part('day')}`;
  }
  function generatedStatus() {
    const totals = invoiceTotals({ source: 'movimientos', items: generatedItems });
    if (!totals) { put('generated-status', 'Este reporte conserva su contenido anterior. Aplica un tipo y período para generar una nueva copia válida desde los registros locales.'); return; }
    put('generated-status', `${dateLabel(input('from').value)} al ${dateLabel(input('to').value)} · ${generatedItems.length} comprobantes incluidos · Emitidas: ${money(totals.issued)} · Recibidas: ${money(totals.received)}.`);
    $('generated-documents').innerHTML=generatedItems.length?`<ul class="report-preview-documents">${generatedItems.map(row=>`<li><span><strong>${escapeHTML(row.id)}</strong> · ${escapeHTML(row.entity)}<small>${dateLabel(row.date)} · ${row.type==='venta'?'Emitida':'Recibida'}</small></span><strong>${money(row.amount)}</strong></li>`).join('')}</ul>`:'<p>No hay facturas que coincidan con este período y filtros. El reporte tendrá cero documentos.</p>';
    document.querySelector('label[for="manual-amount"]').textContent = input('category').value === 'facturacion' ? 'Volumen documental (S/; suma de ambos sentidos)' : 'Importe total (S/)';
  }
  function generateContent() {
    if ($('manual-source').value !== 'movimientos') return;
    const from = input('from').value, to = input('to').value, category = input('category').value;
    if (!validDate(from) || !validDate(to) || from > to) {
      generatedItems = []; input('amount').value = ''; input('description').value = '';
      put('generated-status', 'Selecciona un período válido para generar el contenido.'); return;
    }
    generatedItems = DazzleQuery.filter(records,{...(contextQuery||{}),from,to,party:contextQuery?.party||'',search:contextQuery?.search||''}).filter(row => (category === 'facturacion' || row.type === (category === 'ingresos' ? 'venta' : 'compra'))).map(row => ({ ...row }));
    input('amount').value = sum(generatedItems).toFixed(2);
    const totals = invoiceTotals({ source: 'movimientos', items: generatedItems });
    input('description').value = `${generatedItems.length} facturas registradas de ${categories[category].toLocaleLowerCase('es')}. Emitidas: ${money(totals.issued)}. Recibidas: ${money(totals.received)}. Los importes no acreditan cobros, pagos ni utilidad.\n` + generatedItems.map(row => `${row.id} | ${row.entity} | ${row.detail} | ${row.date} | ${row.type === 'venta' ? 'Emitida' : 'Recibida'} | ${money(row.amount)}`).join('\n');
    const title = `Reporte de ${categories[category].toLocaleLowerCase('es')}`;
    if (!input('title').value.trim() || input('title').value === autoTitle) { input('title').value = title; autoTitle = title; }
    generatedStatus();
  }
  function syncSource(generate = true) {
    const generated = $('manual-source').value === 'movimientos';
    if (!generated) document.querySelector('label[for="manual-amount"]').textContent = 'Importe total (S/)';
    input('amount').readOnly = generated; input('description').readOnly = generated;
    $('generated-summary').hidden = !generated;
    $('report-manual-content').hidden=generated;
    input('category').querySelector('option[value="otro"]').disabled = generated;
    if (generated && input('category').value === 'otro') input('category').value = 'facturacion';
    put('source-help', generated ? 'Verifica las facturas incluidas. Cambiar el tipo o período genera una nueva copia; los reportes guardados conservan su contenido anterior.' : 'Completa el contenido y el importe del reporte.');
    if (generated) { if (generate) generateContent(); else generatedStatus(); }
  }
  function clearFilters() {
    $('library-filters').reset();
  }
  function openEditor(row = null, prefill = {}) {
    if(!DazzleLocal.can('reportes','write')){feedback('Tu perfil de demostración permite consultar y exportar, pero no modificar reportes.',true);return;}
    editingId = row?.uid || null; editingVersion = row ? JSON.stringify(row) : null;
    const date = todayInLima();
    const defaults = { title: '', reference: `REP-${Date.now().toString(36).toUpperCase()}`, direction: 'emitido', date, category: $('library-category').value || 'facturacion', issuer: company, recipient: 'Administración de Dazzle', from: date.slice(0, 7) + '-01', to: DazzleQuery.bounds(date.slice(0,4),date.slice(5,7)).to, amount: '', description: '' };
    $('manual-report-form').reset();
    for (const field of fields) input(field).value = (row || { ...defaults, ...prefill })[field];
    autoTitle = '';contextQuery=row?.documentQuery||prefill.documentQuery||null;
    $('report-context').hidden=!(contextQuery?.party||contextQuery?.search);put('report-context-label',contextQuery?'Filtros heredados: '+(contextQuery.party?'entidad seleccionada. ':'')+(contextQuery.search?'Búsqueda: '+contextQuery.search:''):'');
    $('report-metadata').open=false;
    generatedItems = row?.items ? structuredClone(row.items) : [];
    $('manual-source').value=row?row.source:(prefill.source||'movimientos');

    syncSource(!row);
    put('editor-title', row ? 'Editar reporte' : 'Nuevo reporte');
    $('manual-error').hidden = true;
    editor.show();
  }
  $('report-editor').addEventListener('shown.bs.modal', () => input('category').focus());
  $('manual-report-form').addEventListener('invalid',event=>{event.target.closest('details')?.setAttribute('open','');},true);
  $('clear-report-context').onclick=()=>{contextQuery=null;$('report-context').hidden=true;generateContent();};
  $('new-report').onclick = () => openEditor();
  $('manual-source').onchange = () => syncSource();
  for (const field of ['category', 'from', 'to']) input(field).addEventListener('change', generateContent);
  input('direction').onchange = () => {
    if (input('direction').value === 'recibido' && input('issuer').value === company && !input('recipient').value) { input('issuer').value = ''; input('recipient').value = company; }
    else if (input('direction').value === 'emitido' && input('recipient').value === company && !input('issuer').value) { input('issuer').value = company; input('recipient').value = ''; }
  };
  $('manual-report-form').onsubmit = event => {
    event.preventDefault();
    const error = $('manual-error'); error.hidden = true;
    if(!DazzleLocal.can('reportes','write'))return showError(error,'No tienes permiso para guardar reportes con esta sesión local.');
    const values = Object.fromEntries(fields.map(field => [field, field === 'amount' ? Math.round(Number(input(field).value) * 100) / 100 : input(field).value.trim()]));
    if (![values.date, values.from, values.to].every(validDate) || values.from > values.to) return showError(error, 'Revisa las fechas: el inicio del período debe ser anterior o igual al final.');
    if (!event.target.reportValidity()) return;
    if (fields.some(field => field !== 'amount' && !values[field])) return showError(error, 'Completa los campos con texto válido; no se permiten valores formados solo por espacios.');
    let rows;
    try { rows = readReports(); }
    catch { return showError(error, 'No se pueden leer los reportes guardados. No se ha sobrescrito ningún dato.'); }
    const original = rows.find(row => row.uid === editingId);
    if (editingId && (!original || JSON.stringify(original) !== editingVersion)) return showError(error, 'Este reporte cambió o fue eliminado en otra pestaña. Cierra este formulario y vuelve a abrirlo desde la lista.');
    if (rows.some(row => row.uid !== editingId && row.direction === values.direction && row.reference.toLocaleLowerCase('es') === values.reference.toLocaleLowerCase('es'))) return showError(error, 'Ya existe un reporte con esa referencia y sentido. Usa una referencia diferente.');
    const now = new Date().toISOString();
    const saved = { ...original, ...values, uid: editingId || crypto.randomUUID(), createdAt: original?.createdAt || now, createdBy:original?.createdBy||DazzleLocal.currentUser().name, updatedAt: now, source: $('manual-source').value, items: $('manual-source').value === 'movimientos' ? generatedItems : [],documentQuery:contextQuery?{...contextQuery,from:values.from,to:values.to}:null, movementState: original?.movementState || '' };
    const next = editingId ? rows.map(row => row.uid === editingId ? saved : row) : [...rows, saved];
    try { writeReports(next); }
    catch { return showError(error, 'No se pudo guardar. El almacenamiento puede estar lleno o bloqueado; el formulario conserva tus cambios.'); }
    editor.hide();
    clearFilters();
    renderLibrary(); feedback(editingId ? 'Reporte actualizado y guardado.' : 'Reporte creado y guardado en este navegador.');
  };
  const frozenRow=item=>`<tr><td><strong>${escapeHTML(item.id)}</strong></td><td>${item.type==='venta'?'Emitida':'Recibida'}</td><td>${dateLabel(item.date)}</td><td>${escapeHTML(item.entity)}</td><td>${escapeHTML(item.detail||'')}</td><td class="amount">${money(item.amount)}</td></tr>`;
  function frozenDocuments(row){return row.source==='movimientos'?`<section class="saved-report-documents"><h3 class="h6">Documentos incluidos en esta copia (${row.items.length})</h3><div class="table-responsive"><table class="table"><caption class="visually-hidden">Facturas guardadas al generar el reporte</caption><thead><tr><th>Número</th><th>Tipo</th><th>Fecha</th><th>Entidad</th><th>Concepto</th><th class="text-end">Importe</th></tr></thead><tbody id="saved-report-rows"></tbody></table></div></section>`:'';}
  $('library-rows').onclick = event => {
    const button = event.target.closest('[data-report-action]'); if (!button) return;
    let row;
    try { row = readReports().find(report => report.uid === button.dataset.reportId); }
    catch { feedback('No se pudo leer el reporte.', true); return; }
    if (!row) { renderLibrary(); feedback('El reporte ya no está disponible.', true); return; }
    if (button.dataset.reportAction === 'edit') return openEditor(row);
    if (button.dataset.reportAction === 'export') return exportReport(row);
    if (button.dataset.reportAction === 'delete') {
      if(!DazzleLocal.can('reportes','write')){feedback('No tienes permiso para eliminar reportes.',true);return;}
      deleteCandidate = row; $('delete-error').hidden = true;
      put('delete-description', `¿Eliminar ${row.reference}: ${row.title}?`); deletion.show(); return;
    }
    selectedReport = row;
    put('viewer-title', row.title);
    const detail = (label, text) => `<div class="col-12 col-sm-6"><dt class="small text-muted">${label}</dt><dd>${escapeHTML(text)}</dd></div>`;
    $('viewer-body').innerHTML = `<dl class="row g-2">${detail('Referencia', row.reference)}${detail('Autor de la copia',row.createdBy||'Reporte anterior a V4')}${detail('Sentido', row.direction === 'emitido' ? 'Emitido' : 'Recibido')}${detail('Fecha', dateLabel(row.date))}${detail('Tipo', categories[row.category])}${detail('Emisor', row.issuer)}${detail('Destinatario', row.recipient)}${detail('Período', `${dateLabel(row.from)} — ${dateLabel(row.to)}`)}${row.category === 'facturacion' && invoiceTotals(row) ? detail('Total facturas emitidas', money(invoiceTotals(row).issued)) + detail('Total facturas recibidas', money(invoiceTotals(row).received)) : detail('Importe guardado', money(row.amount))}${detail('Creación', row.source === 'movimientos' ? 'Desde facturas locales' : 'Manual')}${detail('Copia guardada',new Date(row.updatedAt).toLocaleString('es-PE',{timeZone:'America/Lima'}))}</dl><p>Esta copia conserva los datos de su última generación. Los cambios posteriores en facturas no la actualizan automáticamente.</p>${globalThis.DazzleWorkspace?.history('reports',row.uid)||''}<h3 class="h6 mt-3">Contenido del reporte</h3><div class="report-description">${escapeHTML(row.source==='movimientos'?row.description.split('\n')[0]:row.description)}</div>${frozenDocuments(row)}`;
    if(row.source==='movimientos')DazzleViews.paginate('saved-report-rows',row.items,frozenRow);
    viewer.show();
  };
  $('confirm-delete-report').onclick = () => {
    if (!deleteCandidate) return;
    try {
      const rows = readReports(); const current = rows.find(row => row.uid === deleteCandidate.uid);
      if (current && JSON.stringify(current) !== JSON.stringify(deleteCandidate)) return showError($('delete-error'), 'El reporte cambió en otra pestaña. Cierra esta ventana y revísalo de nuevo antes de eliminarlo.');
      writeReports(rows.filter(row => row.uid !== deleteCandidate.uid));
      deletion.hide(); renderLibrary(); feedback('Reporte eliminado. Las compras y ventas se conservan.'); deleteCandidate = null;
    } catch { showError($('delete-error'), 'No se pudo eliminar el reporte. Revisa el almacenamiento del navegador.'); }
  };
  function exportReport(row) {
    try {
    const cell = value => '"' + String(value).replace(/^[=+@-]/, "'$&").replaceAll('"', '""') + '"';
    const lines = [['Referencia', 'Título', 'Sentido', 'Fecha', 'Tipo', 'Emisor', 'Destinatario', 'Desde', 'Hasta', 'Importe PEN (ingresos, gastos o manual)', 'Contenido', 'Total emitidas PEN', 'Total recibidas PEN', 'Autor de la copia', 'Copia guardada'], [row.reference, row.title, row.direction, row.date, categories[row.category], row.issuer, row.recipient, row.from, row.to, row.category==='facturacion'?'':row.amount.toFixed(2), row.description, invoiceTotals(row)?.issued.toFixed(2) ?? '', invoiceTotals(row)?.received.toFixed(2) ?? '',row.createdBy||'Anterior a V4',row.updatedAt]];
    if(row.source==='movimientos')lines.push([],['DOCUMENTOS DE LA COPIA GUARDADA'],['Número','Tipo','Fecha','Entidad','RUC','Concepto','Importe PEN'],...(row.items||[]).map(item=>[item.id,item.type==='venta'?'Emitida':'Recibida',item.date,item.entity,item.ruc||'',item.detail||'',item.amount.toFixed(2)]));
    const blob = new Blob(['\uFEFF' + lines.map(values => values.map(cell).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = `dazzle-reporte-${row.reference.replace(/[^a-zA-Z0-9_-]/g, '_')}.csv`; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch { feedback('No se pudo exportar el reporte. Su contenido se conserva; puedes reintentar la exportación.', true); }
  }
  $('export-saved-report').onclick = () => { if (selectedReport) exportReport(selectedReport); };
  const printSheet = document.createElement('article'); printSheet.className = 'report-print-sheet'; document.body.append(printSheet);
  $('print-saved-report').onclick = () => {
    if (!selectedReport) return;
    printSheet.innerHTML = `<h1>${escapeHTML(selectedReport.title)}</h1><p>${company}</p>` + $('viewer-body').innerHTML;
    const printedRows=printSheet.querySelector('#saved-report-rows');if(printedRows)printedRows.innerHTML=(selectedReport.items||[]).map(frozenRow).join('');printSheet.querySelector('#saved-report-rows-pagination')?.remove();
    document.body.classList.add('printing-report');
    try { window.print(); } finally { document.body.classList.remove('printing-report'); }
  };
  $('library-search').oninput = renderLibrary;
  for (const id of ['library-direction', 'library-category', 'library-from', 'library-to']) $(id).onchange = renderLibrary;
  $('library-filters').onsubmit = event => { event.preventDefault(); renderLibrary(); };
  $('library-filters').onreset = () => setTimeout(renderLibrary, 0);
  window.addEventListener('storage', event => { if (event.key === KEY || event.key === null) renderLibrary(); });
  const params = new URLSearchParams(location.search);
  if (Object.hasOwn(categories, params.get('tipo'))) $('library-category').value = params.get('tipo');
  renderLibrary();
  if(!DazzleLocal.can('reportes','write')) {
    $('new-report').disabled=true;
    $('library-rows').querySelectorAll('[data-report-action="edit"],[data-report-action="delete"]').forEach(button=>button.disabled=true);
  }
  if(params.get('nuevo')==='1'||params.has('estado')){
    try{const fallback={year:records[0]?.date.slice(0,4)||'2026',month:records[0]?.date.slice(5,7)||''};const query=DazzleQuery.read(params,fallback);openEditor(null,{source:'movimientos',category:['facturacion','ingresos','gastos'].includes(params.get('tipo'))?params.get('tipo'):'facturacion',from:query.from,to:query.to,documentQuery:query});}
    catch(cause){feedback('No se abrió el reporte: '+cause.message,true);}
  }
})();

