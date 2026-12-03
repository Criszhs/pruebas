// Genera las páginas del panel con una plantilla común. Después de editarla, ejecutar este archivo.
const fs = require('node:fs');
const demo = require('../js/demo-data.js');
const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const icon = name => `<i class="bi bi-${name}" aria-hidden="true"></i>`;
const nav = (href, name, glyph, active, key) => `<a class="nav-link${active === key ? ' active' : ''}" href="${href}"${active === key ? ' aria-current="page"' : ''}>${icon(glyph)}<span>${name}</span></a>`;
const modules = [
  { key: 'ventas', title: 'Ingresos y documentos de ventas', menu: 'Ingresos y ventas', number: '08', section: 'Ventas', icon: 'graph-up-arrow', description: 'Vista de conjunto de facturas emitidas, órdenes de clientes y seguimiento de cotizaciones. Los ingresos son importes facturados.', invoiceType: 'venta', links: [['facturas-emitidas.html#registro', 'Registrar factura emitida'], ['ordenes-compra.html#registro', 'Registrar orden del cliente'], ['cotizaciones.html#cotizaciones-seguimiento', 'Consultar y actualizar seguimiento']] },
  { key: 'facturas-emitidas', title: 'Facturas emitidas', number: '02', section: 'Ventas', icon: 'receipt', description: 'Consulta documentos ya emitidos, identifica al cliente y revisa sus importes por período.', fields: [['Número de factura', 'text'], ['Fecha', 'date'], ['Cliente', 'clients'], ['Monto (S/)', 'number']], invoiceType: 'venta', rules: ['La factura puede registrarse sin orden de compra. Registrar no emite un comprobante electrónico ni acredita un cobro.', 'La edición corrige el registro interno y conserva su trazabilidad; no altera el comprobante externo. Las reglas exactas de corrección están pendientes.'] },
  { key: 'ordenes-compra', title: 'Órdenes recibidas de clientes', menu: 'Órdenes de clientes', number: '05', section: 'Ventas', icon: 'file-earmark-check', description: 'Órdenes que municipalidades y empresas clientes entregan a Dazzle. No son órdenes enviadas a proveedores.', fields: [['Número de orden', 'text'], ['Fecha', 'date'], ['Entidad', 'clients'], ['Monto (S/)', 'number'], ['Estado documentado', 'text']], rules: ['Editar los datos del documento y actualizar su estado son operaciones independientes.', 'El catálogo de estados y sus transiciones requiere validación. Esta vista no impone un circuito de aprobación.'] },
  { key: 'cotizaciones', title: 'Cotizaciones', number: '06', section: 'Ventas', icon: 'file-earmark-text', description: 'Cotizaciones enviadas a clientes públicos o privados: documento, importe y seguimiento de la respuesta.', fields: [['Número de cotización', 'text'], ['Fecha', 'date'], ['Entidad destinataria', 'clients'], ['Monto (S/)', 'number'], ['Estado documentado', 'text']], rules: ['La respuesta del cliente se registra como información comprobada; no equivale a una aprobación comercial del contador.', 'Los estados, las transiciones y las restricciones de edición según estado están pendientes de validación. No se exige vínculo con una orden.'] },
  { key: 'compras', title: 'Gastos y documentos de compras', menu: 'Gastos y compras', number: '09', section: 'Compras', icon: 'bag-check', description: 'Vista de conjunto de facturas recibidas y sus proveedores. Los gastos son importes facturados, sin registrar pagos.', invoiceType: 'compra', links: [['facturas-recibidas.html#registro', 'Registrar factura recibida'], ['proveedores.html', 'Consultar directorio de proveedores']] },
  { key: 'facturas-recibidas', title: 'Facturas recibidas', number: '03', section: 'Compras', icon: 'receipt-cutoff', description: 'Consulta documentos recibidos de proveedores existentes y sus importes por mes o año.', fields: [['Número de factura', 'text'], ['Fecha', 'date'], ['Proveedor', 'suppliers'], ['Monto (S/)', 'number']], invoiceType: 'compra', rules: ['Selecciona un proveedor o créalo desde la factura; sus datos no se vuelven a registrar por cada factura. La duplicidad se comprueba por proveedor y número en esta demostración.', 'Editar corrige el registro interno, no el documento del proveedor. Registrar no acredita un pago ni requiere una orden del cliente.'] },
  { key: 'proveedores', title: 'Proveedores', number: '04', section: 'Compras', icon: 'building', description: 'Directorio único para consultar, buscar, editar y clasificar a los proveedores relacionados con facturas recibidas.', fields: [['Razón social', 'text'], ['RUC', 'text'], ['Teléfono', 'tel'], ['Dirección', 'text'], ['Correo', 'email'], ['Rubro', 'text']], rules: ['El RUC identifica al proveedor y no debe repetirse. Editar sus datos conserva los vínculos con facturas recibidas.', 'La clasificación por rubro es independiente de la consulta. El proveedor no tiene una cuenta de acceso al sistema.'] },
  { key: 'usuarios', title: 'Autenticación y usuarios', number: '01', section: 'Configuraciones', icon: 'people', description: 'Acceso de usuarios internos y administración de cuentas, roles y permisos. Clientes y proveedores no acceden al sistema.', fields: [['Nombre', 'text'], ['Correo', 'email'], ['Rol interno', 'roles'], ['Contraseña', 'password']], rules: ['La consulta de sesión no inicia sesión automáticamente. Una credencial incorrecta no debe conceder acceso.', 'Registrar y editar usuarios, asignar rol y permisos y desactivar acceso corresponden al administrador autorizado. La desactivación conserva documentos e historial.', 'La matriz detallada de permisos requiere validación. Los permisos son una simulación local y no sustituyen un control de acceso de servidor.'] }
];
function shell(page, title, subtitle, content) {
  const registerLabel = { ventas:'Registrar factura emitida', compras:'Registrar factura recibida', 'facturas-emitidas':'Registrar factura emitida', 'facturas-recibidas':'Registrar factura recibida', proveedores:'Registrar proveedor', 'ordenes-compra':'Registrar orden del cliente', cotizaciones:'Registrar cotización', usuarios:'Registrar usuario' }[page];
  return `<!doctype html>
<html lang="es"><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Dazzle Services: compras, ventas y reportes. Prototipo versión cuatro con datos guardados en este navegador.">
  <meta name="theme-color" content="#eef0eb">
  <link rel="preload" href="vendor/fonts/geist-latin.woff2" as="font" type="font/woff2" crossorigin>
  <title>${title} · Dazzle Services · V4</title>
  <link rel="icon" href="images/dazzle.svg" type="image/svg+xml">
  <link rel="stylesheet" href="vendor/bootstrap-icons.min.css">
  <link rel="stylesheet" href="css/admin-reducido.css">
  <script defer src="vendor/bootstrap.bundle.min.js"></script><script defer src="js/demo-data.js"></script><script defer src="js/document-query.js"></script><script defer src="js/local-data.js"></script><script defer src="js/chart-explorer.js"></script><script defer src="js/workspace-views.js"></script><script defer src="js/app.js"></script>${page === 'reportes' ? '<script defer src="js/report-library.js"></script>' : ''}<script defer src="js/transfer.js"></script><script defer src="js/workspace.js"></script>
</head><body data-page="${page}">
<a class="skip-link btn btn-primary" href="#contenido">Saltar al contenido</a>
<noscript><p class="alert alert-warning">Activa JavaScript para usar la demostración funcional.</p></noscript><div class="app-shell" id="app-shell" hidden>
  <aside class="sidebar" id="sidebar" aria-label="Menú principal"><button class="icon-button sidebar-close" id="sidebar-close" type="button" aria-label="Cerrar menú lateral">${icon('x-lg')}</button>
    <a class="brand" href="dashboard.html" aria-label="DAZZLE SERVICES EIRL, inicio"><span class="brand-mark">D.</span><strong translate="no">DAZZLE</strong><small>SERVICES EIRL</small></a>
    <nav class="sidebar-scroll">
      <div class="nav-section">PRINCIPAL</div>
      ${nav('dashboard.html', 'Dashboard', 'grid-1x2', page, 'dashboard')}
      <div class="nav-section">VENTAS</div>
      ${modules.filter(item => item.section === 'Ventas').map(item => nav(item.key + '.html', item.menu || item.title, item.icon, page, item.key)).join('\n')}
      <div class="nav-section">COMPRAS</div>
      ${modules.filter(item => item.section === 'Compras').map(item => nav(item.key + '.html', item.menu || item.title, item.icon, page, item.key)).join('\n')}
      <div class="nav-section">ANÁLISIS</div>
      ${nav('reportes.html', 'Reportes', 'bar-chart-line', page, 'reportes')}
      <div class="nav-section">CONFIGURACIONES</div>
      ${nav('usuarios.html', 'Autenticación y usuarios', 'people', page, 'usuarios')}

    </nav>
    <div class="sidebar-footer dropup">
      <button class="user-button" id="user-menu-button" type="button" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Abrir menú de usuario">
        <span class="user-avatar">AD</span><span class="flex-grow-1"><span class="user-name" data-user-name>Administrador</span><span class="user-email" data-user-email>admin@dazzle.example</span></span>${icon('chevron-expand')}
      </button>
      <ul class="dropdown-menu user-menu" aria-labelledby="user-menu-button">
        <li><button class="dropdown-item" data-action="profile">${icon('person')} &nbsp; Mi perfil</button></li>
        <li><button class="dropdown-item" data-action="password">${icon('shield-lock')} &nbsp; Cambiar contraseña</button></li>
        <li><button class="dropdown-item" data-action="preferences">${icon('sliders')} &nbsp; Preferencias</button></li>
        <li><hr class="dropdown-divider"></li>
        <li><button class="dropdown-item text-danger" data-action="logout">${icon('box-arrow-right')} &nbsp; Cerrar sesión</button></li>
      </ul>
    </div>
  </aside>
  <button class="sidebar-overlay" type="button" aria-label="Cerrar menú lateral" tabindex="-1"></button>
  <div class="app-main">
    <header class="topbar"><div class="topbar-path d-flex align-items-center gap-3"><button class="icon-button" id="sidebar-toggle" type="button" aria-label="Abrir o cerrar menú" aria-controls="sidebar" aria-expanded="true">${icon('list')}</button><p class="topbar-title">${page === 'dashboard' ? 'Resumen del negocio' : title}</p></div>
      <div class="d-flex align-items-center gap-3"><span class="version-label">Prototipo V4</span><span class="topbar-meta">Datos locales</span><div class="dropdown"><button class="icon-button position-relative" id="notifications" data-bs-toggle="dropdown" aria-label="Información del prototipo" aria-expanded="false">${icon('info-circle')}</button><div class="dropdown-menu dropdown-menu-end p-3" style="width: 280px" aria-labelledby="notifications"><strong class="d-block mb-2">Avisos del prototipo</strong><p class="small mb-2">Los registros se guardan únicamente en este navegador. Usa datos ficticios.</p><p class="small mb-0">Los totales no acreditan cobros, pagos ni utilidad.</p><a class="small d-block mt-3" data-context href="reportes.html?nuevo=1&tipo=facturacion">Preparar reporte de facturas →</a></div></div><span class="user-avatar d-none d-sm-grid" aria-hidden="true">AD</span></div>
    </header>
    <main class="content" id="contenido" tabindex="-1">
      <div class="page-intro"><div><h1>${title}</h1><p>${subtitle}</p></div><div class="intro-actions">${page === 'dashboard' ? `<a class="btn btn-primary" href="reportes.html">${icon('bar-chart-line')} &nbsp; Ver reportes</a>` : registerLabel ? `<a class="btn btn-primary" href="${page==='ventas'?'facturas-emitidas.html#registro':page==='compras'?'facturas-recibidas.html#registro':'#registro'}" data-write-module="${page==='ventas'?'facturas-emitidas':page==='compras'?'facturas-recibidas':page}">${icon('plus-lg')} &nbsp; ${registerLabel}</a>` : ''}<nav aria-label="Ruta de navegación"><ol class="breadcrumb"><li class="breadcrumb-item"><a href="dashboard.html">Inicio</a></li><li class="breadcrumb-item">${page === 'dashboard' ? 'Resumen' : page === 'reportes' ? 'Análisis' : modules.find(item => item.key === page).section}</li><li class="breadcrumb-item active" aria-current="page">${title}</li></ol></nav></div></div>
<p class="local-banner">Demostración local · Usa datos ficticios. Los registros se guardan solo en este navegador.</p>
      ${content}
      <footer class="app-footer"><span>© 2026 Dazzle Services EIRL · Prototipo V4</span><span>${page === 'reportes' ? 'Reportes guardados en este navegador' : 'Demostración local'} &nbsp;·&nbsp; <a href="dashboard.html">Inicio</a></span></footer>
    </main>
  </div>
</div>
<div class="modal fade" id="account-modal" tabindex="-1" aria-labelledby="modal-title" aria-hidden="true"><div class="modal-dialog modal-dialog-centered"><div class="modal-content"><div class="modal-header"><h2 class="modal-title fs-5" id="modal-title">Mi perfil</h2><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button></div><div class="modal-body" id="modal-body"></div></div></div></div>
<div class="visually-hidden" role="status" aria-live="polite" id="status"></div>
</body></html>`;
}
const metric = (label, id, glyph, foot) => `<div class="col-6 col-xl-3"><section class="metric" aria-label="${label}"><div class="metric-top"><span class="metric-label">${label}</span><span class="metric-icon">${icon(glyph)}</span></div><strong class="metric-value" id="${id}">—</strong><div class="metric-foot">${foot}</div></section></div>`;
const columns = '<tr><th scope="col">Factura / detalle</th><th scope="col">Cliente o proveedor</th><th scope="col">Concepto</th><th scope="col">Fecha</th><th scope="col">Tipo</th><th scope="col" class="text-end">Importe</th><th scope="col">Operaciones</th></tr>';
const periodFilters = `<div class="period-filter"><div><label class="form-label small" for="period-year">Año</label><select class="form-select" id="period-year" name="period-year"></select></div><div><label class="form-label small" for="period-month">Mes</label><select class="form-select" id="period-month" name="period-month"><option value="">Todo el año</option>${['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'].map((month, index) => `<option value="${String(index + 1).padStart(2, '0')}">${month}</option>`).join('')}</select></div></div>`;
const dashboard = `
<div class="dashboard-period-bar">${periodFilters}<p class="period-caption" id="dashboard-period"></p></div>
<section class="data-observatory" aria-label="Resumen de facturas"><div class="row g-3 mb-3 metric-grid">
${metric('Facturas emitidas', 'dashboard-income', 'arrow-up-right', 'Importe facturado')}
${metric('Facturas recibidas', 'dashboard-expense', 'arrow-down-left', 'Importe facturado')}
${metric('Documentos emitidos', 'dashboard-issued-count', 'files', 'Facturas del período')}
${metric('Documentos recibidos', 'dashboard-received-count', 'files', 'Facturas del período')}
</div><p class="report-note mb-3">Facturación registrada. Estos importes no acreditan cobros, pagos ni utilidad.</p>
<div class="explorer-layout"><section class="panel explorer-panel" aria-labelledby="chart-heading"><div class="panel-heading"><div><h2 class="panel-title" id="chart-heading">Explora tu facturación</h2><p class="panel-subtitle" id="chart-year-context"></p></div><button type="button" class="icon-button" id="chart-download" aria-label="Descargar valores del gráfico en CSV">${icon('download')}</button></div>
<div class="explorer-controls"><div class="segmented" role="group" aria-label="Agrupación del gráfico"><button type="button" data-chart-grouping="month" aria-pressed="true">Mensual</button><button type="button" data-chart-grouping="quarter" aria-pressed="false">Trimestral</button></div><div class="series-controls" role="group" aria-label="Series visibles"><button type="button" data-chart-series="venta" aria-pressed="true"><span></span>Emitidas</button><button type="button" data-chart-series="compra" aria-pressed="true"><span></span>Recibidas</button></div></div>
<div class="bar-chart" id="movement-chart" role="group" aria-label="Importes de facturas por período"></div><p class="chart-note">Pasa el cursor para ver el monto. Selecciona una barra para explorar sus documentos. Con teclado: flechas y Enter.</p><details class="chart-data"><summary>Ver los datos en una tabla</summary><div class="table-responsive"><table class="table"><caption class="visually-hidden">Valores del gráfico en soles</caption><thead><tr><th>Período</th><th class="text-end">Emitidas</th><th class="text-end">Recibidas</th></tr></thead><tbody id="chart-values"></tbody></table></div></details></section>
<aside class="panel chart-inspector" id="chart-inspector" aria-label="Detalle de la selección del gráfico"></aside></div></section>
<section class="panel mb-4"><div class="panel-heading"><div><h2 class="panel-title">Facturas del período</h2><p class="panel-subtitle" id="recent-caption">Documentos recientes de la consulta</p></div><a href="reportes.html?nuevo=1&tipo=facturacion" data-context>Preparar reporte ${icon('arrow-right')}</a></div><div class="table-responsive"><table class="table"><caption class="visually-hidden">Facturas del período</caption><thead>${columns}</thead><tbody id="recent-rows"></tbody></table></div><div class="panel-footer"><span>Moneda: soles (S/)</span><a href="facturas-emitidas.html" data-context>Consultar todas las emitidas ${icon('arrow-up-right')}</a><a href="facturas-recibidas.html" data-context>Consultar todas las recibidas ${icon('arrow-up-right')}</a></div></section>
<section class="panel mb-4"><div class="panel-heading"><div><h2 class="panel-title">Tu espacio de trabajo</h2><p class="panel-subtitle">Documentos del período y directorios del sistema, según tus permisos.</p></div></div><div class="module-coverage" id="module-coverage"></div></section>
<details class="panel preview mb-4" id="activity-panel"><summary><div><h2>Actividad y correcciones</h2><p>Consulta autor, motivo y valores anteriores de cada cambio.</p></div></summary><div id="workspace-activity"></div></details>`;
const money = value => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(value);
function invoiceView(module) {
  const overview=!!module.links;
  const filters=`<form id="invoice-filters" class="invoice-filter-panel mb-3" autocomplete="off" aria-label="Filtrar documentos"><div class="filter-main"><div><label class="form-label" for="invoice-search">Buscar documento, entidad o concepto</label><input type="search" id="invoice-search" class="form-control" maxlength="120" placeholder="Número, RUC, razón social…"></div><div><label class="form-label" for="invoice-party">${module.invoiceType==='venta'?'Cliente':'Proveedor'}</label><select class="form-select" id="invoice-party"><option value="">Todos</option></select></div></div><div class="filter-secondary"><details id="advanced-invoice-filters"><summary>Fechas y rango personalizado</summary><div class="row g-3 mt-1"><div class="col-12 col-md-6"><label class="form-label" for="invoice-period-mode">Selección de fechas</label><select id="invoice-period-mode" class="form-select"><option value="period">Mes o año seleccionado arriba</option><option value="range">Rango personalizado</option></select></div><div class="col-12 row g-3" id="invoice-range" hidden><div class="col-6"><label class="form-label" for="invoice-from">Desde</label><input type="date" class="form-control" id="invoice-from" min="1900-01-01" max="9999-12-31"></div><div class="col-6"><label class="form-label" for="invoice-to">Hasta</label><input type="date" class="form-control" id="invoice-to" min="1900-01-01" max="9999-12-31"></div></div></div></details><button class="text-action" type="reset">Limpiar filtros</button></div><p class="text-danger mt-2" id="invoice-error" role="alert" hidden></p></form>`;
  return `${periodFilters}${filters}<div class="query-status mb-3"><p id="active-invoice-filters" role="status"></p><a class="btn btn-primary" data-context href="reportes.html?nuevo=1&tipo=${module.invoiceType==='venta'?'ingresos':'gastos'}">Preparar reporte del período</a>${overview?`<a class="btn btn-light" data-context href="facturas-${module.invoiceType==='venta'?'emitidas':'recibidas'}.html">Consultar facturas</a>`:''}</div><div class="row g-3 mb-3 metric-grid">${metric('Importe facturado consultado','module-total',module.icon,'Documentos del período; no acredita cobros ni pagos')}${metric('Facturas registradas','module-count','files','Documentos que coinciden con la consulta')}</div>${overview?'<section class="panel mb-4" id="overview-documents"></section><section class="panel mb-4"><div class="panel-heading"><h2 class="panel-title">Distribución por entidad</h2></div><div id="overview-breakdown" class="overview-breakdown"></div></section>':`<section class="panel mb-4"><div class="table-responsive"><table class="table"><caption class="visually-hidden">Facturas consultadas</caption><thead>${columns}</thead><tbody id="module-invoice-rows" data-type="${module.invoiceType}"></tbody></table></div></section>`}`;
}
function moduleContent(module) {
  let content = `<span data-uml-module="${module.number}" hidden></span>`;

  if(module.invoiceType) content += invoiceView(module);
  content += '<div id="local-workspace"></div>';
  if(module.rules) content += `<details class="panel preview mb-4"><summary><div><h2>Reglas del módulo</h2><p>Alcance y límites de la demostración</p></div></summary><ul class="px-5 pb-4">${module.rules.map(rule=>`<li class="mb-2">${rule}</li>`).join('')}</ul></details>`;
  return content;
}
const reports = fs.readFileSync('templates/reportes.html', 'utf8');
fs.mkdirSync('images', { recursive: true });
fs.writeFileSync('images/dazzle.svg', '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><path d="M6 0H64V64H0V6Q0 0 6 0" fill="#17645b"/><text x="12" y="45" font-family="Arial,sans-serif" font-size="42" fill="white">D.</text><circle cx="53" cy="11" r="3" fill="#ffffff"/></svg>');
const moduleIndex = `<details class="panel project-map mt-4" aria-label="Los nueve módulos"><summary>Mapa del proyecto: los nueve módulos</summary><div class="module-index">${[...modules.map(item => ({ ...item, url: item.key + '.html' })), { number: '07', title: 'Reportes', icon: 'bar-chart-line', url: 'reportes.html' }].sort((a, b) => a.number.localeCompare(b.number)).map(item => `<a href="${item.url}">${icon(item.icon)}<span>${item.title}</span>${icon('arrow-up-right')}</a>`).join('')}</div></details>`;
fs.writeFileSync('dashboard.html', shell('dashboard', 'Dashboard', 'Consulta tu facturación y continúa con tus compras, ventas o reportes.', dashboard));
fs.writeFileSync('reportes.html', shell('reportes', 'Reportes', 'Genera reportes desde tus facturas, guarda consultas y exporta los resultados.', reports));
for (const module of modules) {
  fs.writeFileSync(module.key + '.html', shell(module.key, module.title, module.description, moduleContent(module)));
}
console.log('Páginas generadas: Dashboard y nueve módulos de la demostración funcional local.');

