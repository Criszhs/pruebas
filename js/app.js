'use strict';
// Datos didácticos, sin conexión a una base de datos ni a una empresa real.
const records = DazzleLocal.records().filter(row=>DazzleLocal.can(row.type==='venta'?'facturas-emitidas':'facturas-recibidas')); 
const money = value => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN', maximumFractionDigits: 2 }).format(value);
const dateLabel = value => new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value + 'T12:00:00'));
const sum = list => list.reduce((total, row) => total + Math.round(row.amount * 100), 0) / 100;
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const rowHTML = row => `<tr><td><details><summary class="fw-semibold">${escapeHTML(row.id)}<span class="mobile-detail-label">Ver detalles</span></summary><p class="small mt-2">${row.type==='venta'?'Orden del cliente: '+escapeHTML(row.order||'Sin vínculo (opcional)'):'Proveedor seleccionado del directorio.'}</p><div data-record-history="${escapeHTML(row.uid)}">${globalThis.DazzleWorkspace?.history('records',row.uid)||''}</div></details></td><td>${escapeHTML(row.entity)}<br><small class="text-muted">RUC: ${escapeHTML(row.ruc)}</small></td><td>${escapeHTML(row.detail)}</td><td>${dateLabel(row.date)}</td><td><span class="type-tag ${row.type==='venta'?'income':''}">${row.type==='venta'?'Emitida':'Recibida'}</span></td><td class="amount">${money(row.amount)}</td><td>${DazzleLocal.can(row.type==='venta'?'facturas-emitidas':'facturas-recibidas','write')?`<button class="btn btn-light btn-sm" type="button" data-local-action="edit-invoice" data-local-id="${escapeHTML(row.uid)}">Corregir</button>`:'Solo lectura'}</td></tr>`;
const DazzleTables={labelAll(root=document){root.querySelectorAll('table').forEach(table=>{if(table.closest('.chart-data'))return;const labels=[...table.querySelectorAll('thead th')].map(el=>el.textContent.trim());table.classList.add('responsive-records');table.querySelectorAll('tbody tr').forEach(row=>row.querySelectorAll('td').forEach((cell,i)=>cell.dataset.label=labels[i]||''));});}};
const put = (id, value) => { const element = document.getElementById(id); if (element) element.textContent = value; };
const announce = text => put('status', text);
const storage = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } }
};
const shell = document.getElementById('app-shell');
const toggle = document.getElementById('sidebar-toggle');
const mobileQuery = window.matchMedia('(max-width: 991.98px)');
const mobile = () => mobileQuery.matches;
const sidebar = document.getElementById('sidebar');
const sidebarClose = document.getElementById('sidebar-close');
function syncSidebar() {
  const expanded = mobile() ? shell.classList.contains('sidebar-open') : !shell.classList.contains('sidebar-collapsed');
  toggle.setAttribute('aria-expanded', String(expanded));
  sidebar.inert = !expanded;
  document.querySelector('.app-main').inert = mobile() && expanded;
  if (mobile() && expanded) { sidebar.setAttribute('role', 'dialog'); sidebar.setAttribute('aria-modal', 'true'); }
  else { sidebar.removeAttribute('role'); sidebar.removeAttribute('aria-modal'); }
}
function closeSidebar() { shell.classList.remove('sidebar-open'); syncSidebar(); }
toggle.addEventListener('click', () => {
  shell.classList.toggle(mobile() ? 'sidebar-open' : 'sidebar-collapsed');
  syncSidebar();
  if (mobile() && shell.classList.contains('sidebar-open')) sidebarClose.focus();
});
sidebarClose.addEventListener('click', () => { closeSidebar(); toggle.focus(); });
document.querySelector('.sidebar-overlay').addEventListener('click', () => { closeSidebar(); toggle.focus(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && shell.classList.contains('sidebar-open')) { closeSidebar(); toggle.focus(); } });
sidebar.addEventListener('keydown', event => {
  if (event.key !== 'Tab' || !mobile() || !shell.classList.contains('sidebar-open')) return;
  const controls = [...sidebar.querySelectorAll('a[href], button:not([disabled])')].filter(el => el.getClientRects().length);
  const first = controls[0], last = controls.at(-1);
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
});
mobileQuery.addEventListener('change', closeSidebar);
closeSidebar();
function openLinkedPreview() {
  const target = document.getElementById(location.hash.slice(1));
  const preview = target?.closest('.preview');
  if (preview) { preview.open = true; target.scrollIntoView({ block: 'start' }); }
}
window.addEventListener('hashchange', openLinkedPreview);
openLinkedPreview();
function applyProfile() {
  const profile = DazzleLocal.currentUser() || { name: 'Demostración', email: 'Sin sesión local' };
  document.querySelectorAll('[data-user-name]').forEach(el => el.textContent = profile.name);
  document.querySelectorAll('[data-user-email]').forEach(el => el.textContent = profile.email);
  const names=profile.name.trim().split(/\s+/);
  const initials=(names[0][0]+(names.length>1?names.at(-1)[0]:names[0][1]||'')).toLocaleUpperCase('es');
  document.querySelectorAll('.user-avatar').forEach(el=>el.textContent=initials);
}
applyProfile();
document.body.classList.toggle('compact', storage.get('dazzle-compact', false));
const accountModal = new bootstrap.Modal(document.getElementById('account-modal'));
document.querySelectorAll('[data-table-search]').forEach(input => input.addEventListener('input', () => {
  const rows = [...document.getElementById(input.dataset.tableSearch).rows];
  const search = input.value.trim().toLocaleLowerCase('es');
  rows.forEach(row => { row.hidden = !row.textContent.toLocaleLowerCase('es').includes(search); });
  put(input.id.replace('-search', '-count'), `${rows.filter(row => !row.hidden).length} de ${rows.length} documentos de ejemplo${rows.every(row => row.hidden) ? ' · Sin coincidencias' : ''}`);
}));
document.querySelectorAll('[data-action]').forEach(button=>button.addEventListener('click',()=>{
  if(mobile())closeSidebar();
  if(button.dataset.action!=='preferences'){DazzleWorkspace.account(button.dataset.action);return;}
  put('modal-title','Preferencias');document.getElementById('modal-body').innerHTML='<p class="text-muted">Presentación en este navegador.</p><div class="form-check form-switch"><input class="form-check-input" type="checkbox" role="switch" id="compact-tables" name="compact-tables"><label class="form-check-label" for="compact-tables">Tablas compactas</label></div>';
  const checkbox=document.getElementById('compact-tables');checkbox.checked=document.body.classList.contains('compact');checkbox.onchange=()=>{document.body.classList.toggle('compact',checkbox.checked);storage.set('dazzle-compact',checkbox.checked);};const host=document.createElement('div');document.getElementById('modal-body').append(host);DazzleTransfer.backupUI(host);accountModal.show();
}));
if (document.getElementById('period-year')) {
  const year = document.getElementById('period-year');
  const partyFilter=document.getElementById('invoice-party');
  if(partyFilter){const parties=DazzleLocal.snapshot()[['facturas-emitidas','ventas'].includes(document.body.dataset.page)?'clients':'suppliers'];partyFilter.innerHTML='<option value="">Todos</option>'+parties.map(row=>`<option value="${escapeHTML(row.id)}">${escapeHTML(row.name)}</option>`).join('');}
  const month = document.getElementById('period-month');
  year.innerHTML = [...new Set([String(new Date().getFullYear()),...records.map(row => row.date.slice(0, 4))])].sort().reverse().map(value => `<option>${value}</option>`).join('');
  const latest=records[0]?.date||new Date().toISOString().slice(0,10);year.value=latest.slice(0,4);month.value=latest.slice(5,7);
  const requestedPeriod = new URLSearchParams(location.search);
  if ([...year.options].some(option => option.value === requestedPeriod.get('anio'))) {
    year.value = requestedPeriod.get('anio');
    if(requestedPeriod.has('mes')&&(!requestedPeriod.get('mes')||/^(0[1-9]|1[0-2])$/.test(requestedPeriod.get('mes'))))month.value=requestedPeriod.get('mes');
  }
  const filters = document.getElementById('invoice-filters');
  const initial={year:year.value,month:month.value};
  const field=id=>document.getElementById(id);
  function currentQuery(){
    const params=new URLSearchParams({anio:year.value,mes:month.value});
    if(filters){
      if(field('invoice-party').value)params.set('entidad',field('invoice-party').value);
      if(field('invoice-search').value)params.set('busqueda',field('invoice-search').value);
      if(field('invoice-period-mode').value==='range'){params.set('desde',field('invoice-from').value);params.set('hasta',field('invoice-to').value);}
    }else{for(const key of ['entidad','busqueda'])if(requestedPeriod.has(key))params.set(key,requestedPeriod.get(key));}
    return DazzleQuery.read(params,initial);
  }
  function renderPeriod() {
    let query;
    try{query=currentQuery();if(field('invoice-error'))field('invoice-error').hidden=true;}
    catch(cause){if(field('invoice-error')){field('invoice-error').textContent=cause.message;field('invoice-error').hidden=false;}document.querySelectorAll('a[data-context]').forEach(a=>a.removeAttribute('href'));return;}
    document.querySelectorAll('[data-context]').forEach(a=>{a.dataset.baseHref ||= a.getAttribute('href');a.href=DazzleQuery.link(a.dataset.baseHref,query);});
    const rows = DazzleQuery.filter(records,query);
    const issued = rows.filter(row => row.type === 'venta');
    const received = rows.filter(row => row.type === 'compra');
    if (document.body.dataset.page !== 'dashboard') {
      const type=['ventas','facturas-emitidas'].includes(document.body.dataset.page)?'venta':'compra';
      const invoices=rows.filter(row=>row.type===type);
      put('module-total', money(sum(invoices))); put('module-count', invoices.length);
      put('active-invoice-filters',DazzleQuery.describe(query));
      if(filters){
        field('invoice-range').hidden=field('invoice-period-mode').value!=='range';
        year.disabled=month.disabled=field('invoice-period-mode').value==='range';
        if(field('module-invoice-rows'))DazzleViews.paginate('module-invoice-rows',invoices,rowHTML);
        DazzleTables.labelAll();
      }
      if(field('overview-breakdown')){
        DazzleViews.overview(query,type);
        const groups=new Map();for(const row of invoices){const group=groups.get(row.partyId)||{id:row.partyId,name:row.entity,items:[]};group.items.push(row);groups.set(row.partyId,group);}
        field('overview-breakdown').innerHTML=[...groups.values()].sort((a,b)=>sum(b.items)-sum(a.items)).slice(0,5).map(group=>`<a class="overview-entity" href="${escapeHTML(DazzleQuery.link(type==='venta'?'facturas-emitidas.html':'facturas-recibidas.html',{...query,party:group.id}))}"><span><strong>${escapeHTML(group.name)}</strong><small>${group.items.length} facturas del período</small></span><strong>${money(sum(group.items))} →</strong></a>`).join('')||'<p class="empty-state">Sin facturas en este período. Registra una o selecciona otro mes.</p>';
      }
      return;
    }
    put('dashboard-period', month.selectedOptions[0].textContent + ' · ' + year.value);put('chart-year-context',`Vista anual ${year.value}. El detalle no cambia el período superior.`);
    put('dashboard-income', money(sum(issued))); put('dashboard-expense', money(sum(received)));
    put('dashboard-issued-count', issued.length); put('dashboard-received-count', received.length);
    document.getElementById('recent-rows').innerHTML = rows.length ? rows.slice(0,8).map(rowHTML).join('') : '<tr><td colspan="7" class="empty-state">No hay facturas locales en este período.</td></tr>';
    DazzleTables.labelAll();
    put('recent-caption',`Se muestran ${Math.min(rows.length,8)} de ${rows.length} facturas. La consulta completa está en cada módulo.`);
    DazzleExplorer.render(year.value,records,selectedMonth=>{month.value=selectedMonth;renderPeriod();});
    DazzleViews.coverage(query);DazzleViews.activity();
  }
  year.onchange = renderPeriod; month.onchange = renderPeriod;
  if (filters) {
    let loaded;
    try{loaded=DazzleQuery.read(requestedPeriod,initial);}catch{loaded=DazzleQuery.read(new URLSearchParams(),initial);announce('El enlace tenía fechas inválidas; se muestra el período inicial.');}
    field('invoice-party').value=loaded.party;
    field('invoice-search').value=loaded.search;
    field('invoice-period-mode').value=loaded.mode;
    field('invoice-from').value=loaded.from;field('invoice-to').value=loaded.to;
    if(loaded.mode==='range')field('advanced-invoice-filters').open=true;
    filters.oninput=renderPeriod;
    filters.onsubmit=event=>{event.preventDefault();renderPeriod();};
    filters.onreset=()=>setTimeout(()=>{year.value=initial.year;month.value='';field('invoice-period-mode').value='period';renderPeriod();},0);
  }
  renderPeriod();
}
