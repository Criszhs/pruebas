const fs = require('node:fs');
const path = require('node:path');
const { PurgeCSS } = require('purgecss');
(async () => {
  const results = await new PurgeCSS().purge({
    content: ['*.html', 'js/demo-data.js', 'js/local-data.js', 'js/app.js', 'js/chart-explorer.js', 'js/workspace-views.js', 'js/report-library.js', 'js/workspace.js', 'js/document-query.js', 'js/transfer.js'],
    css: ['css/custom.css'],
    safelist: ['show', 'active', 'fade', 'modal-open', 'modal-backdrop', 'collapsing', 'sidebar-open', 'is-invalid', 'compact', 'signed-out', /^bi-/, /^tooltip(?:-|$)/, /^bs-tooltip-/]
  });
  fs.writeFileSync('css/admin-reducido.css', results[0].css);
  fs.mkdirSync('vendor/fonts', { recursive: true });
  fs.copyFileSync(require.resolve('bootstrap/dist/js/bootstrap.bundle.min.js'), 'vendor/bootstrap.bundle.min.js');
  fs.copyFileSync(require.resolve('bootstrap-icons/font/bootstrap-icons.min.css'), 'vendor/bootstrap-icons.min.css');
  for (const file of fs.readdirSync(path.join(path.dirname(require.resolve('bootstrap-icons/font/bootstrap-icons.min.css')), 'fonts'))) {
    fs.copyFileSync(path.join(path.dirname(require.resolve('bootstrap-icons/font/bootstrap-icons.min.css')), 'fonts', file), path.join('vendor/fonts', file));
  }
  const stats = ['css/custom.css', 'css/reducido.css', 'css/admin-reducido.css'].map(file => {
    const css = fs.readFileSync(file, 'utf8');
    return { archivo: file, lineas: css.split('\n').length, bytes: Buffer.byteLength(css) };
  });
  fs.writeFileSync('css/estadisticas.json', JSON.stringify(stats, null, 2));
  console.table(stats);
})().catch(error => { console.error(error); process.exit(1); });
