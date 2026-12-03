---
name: Dazzle Services EIRL - Prototipo V4
description: Interfaz operativa en petróleo, piedra gris y cobre para documentos comerciales.
colors:
  primary: "#17645b"
  primary-hover: "#104b43"
  shell: "#193d35"
  shell-hover: "#285044"
  shell-text: "#d9e5dc"
  selected: "#d3dfcb"
  selected-text: "#163d32"
  received: "#a96b3e"
  received-text: "#80512e"
  received-soft: "#f4e9dc"
  issued-soft: "#e2efe7"
  ground: "#eef0eb"
  surface: "#ffffff"
  inspector: "#f7f9f3"
  ink: "#20322c"
  muted: "#58665e"
  rule: "#d8dfd6"
  danger: "#ae1728"
  control-ink: "#000000"
typography:
  headline:
    fontFamily: "Geist, Segoe UI, system-ui, sans-serif"
    fontSize: "30px"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Geist, Segoe UI, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1.4
  body:
    fontFamily: "Geist, Segoe UI, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Geist, Segoe UI, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
  metric:
    fontFamily: "Geist, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(22px, 2.15vw, 32px)"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.025em"
rounded:
  tag: "4px"
  control: "8px"
  segment: "9px"
  panel: "14px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "10px 16px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.surface}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.control-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "10px 16px"
    height: "44px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "#263c2e"
    rounded: "{rounded.control}"
    padding: "10px 12px"
    height: "44px"
  nav-item:
    backgroundColor: "{colors.shell}"
    textColor: "{colors.shell-text}"
    rounded: "{rounded.control}"
    padding: "10px"
    height: "44px"
  nav-item-active:
    backgroundColor: "{colors.selected}"
    textColor: "{colors.selected-text}"
  tag-issued:
    backgroundColor: "{colors.issued-soft}"
    textColor: "{colors.primary}"
    rounded: "{rounded.tag}"
    padding: "3px 8px"
  tag-received:
    backgroundColor: "{colors.received-soft}"
    textColor: "{colors.received-text}"
    rounded: "{rounded.tag}"
    padding: "3px 8px"
  panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
  inspector:
    backgroundColor: "{colors.inspector}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "20px"
    width: "336px"
---

# Design System: Dazzle Services EIRL - Prototipo V4

## Overview

**Creative North Star: "Muestrario arquitectónico"**

Interfaz de trabajo clara para registrar, consultar y contrastar documentos. La referencia aporta color, densidad y precisión de alineación; no simula materiales físicos. La navegación petróleo, el fondo de piedra gris verdosa y el cobre de las recibidas sustituyen la combinación anterior de rojo, blanco y azul marino.

Se conserva el nombre Dazzle Services EIRL, el español y los nueve módulos. Es una demostración local con datos ficticios: la interfaz distingue facturación de cobros, pagos y utilidad. La estrategia de cada ruta permanece en su surface brief; aquí se registran reglas reutilizables del resultado construido.

**Key Characteristics:**
- Superficies planas separadas por tono y bordes discretos.
- Tipografía operativa local y cifras tabulares.
- Selección del gráfico conectada con documentos y consultas.
- Densidad adaptable y continuidad de teclado y de contexto.

Fuentes normativas: `sass/custom.scss`, `sass/_layout.scss`, `sass/_version-three.scss` y, al final de la cascada, `sass/_version-four.scss`. Las páginas usan `css/admin-reducido.css`.

## Colors

### Primary

Petróleo identifica acciones principales, facturas emitidas y enlaces. Su variante profunda pertenece al hover y al estado activo. La navegación usa un petróleo oscuro propio; la selección clara invierte el contraste dentro de esa superficie.

### Secondary

Cobre representa las facturas recibidas. Sus etiquetas usan un fondo cálido suave y una tinta más oscura. El color no sustituye los textos Emitida y Recibida.

### Neutral

Piedra gris verdosa es el fondo general; blanco es la superficie de trabajo. El inspector tiene un tono propio más suave. Tinta, texto secundario y divisorias comparten un matiz verde. Rojo permanece en errores y acciones destructivas, no como acento de marca.

**The Series Meaning Rule.** Emitidas y recibidas mantienen sus nombres y su color en gráfico, métricas y etiquetas; ocultar una serie cambia la vista, no los documentos guardados.

## Typography

Geist se sirve desde `vendor/fonts/geist-latin.woff2`, con Segoe UI y fuentes del sistema como alternativas. No se requiere una fuente remota.

- **Headline:** título de página; baja a 26 px bajo 768 px.
- **Title:** encabezados de panel con peso seminegrita.
- **Body:** texto general; tablas y controles usan escalas compactas de 13 y 14 px según su función.
- **Label:** campos y acciones con jerarquía discreta y etiquetas visibles.
- **Metric:** importes y recuentos tabulares. Bajo 421 px usa `clamp(20px, 6.3vw, 26px)`.

**The Amount Boundary Rule.** Un importe conserva espacio respecto al borde; no se recorta para mantener una sola línea. En móviles estrechos las dos métricas monetarias ocupan filas completas.

## Layout

Barra lateral de 248 px, cabecera de 68 px y contenido de hasta 1640 px. El gráfico y su inspector usan dos columnas separadas por 18 px; el inspector pasa de 336 a 300 px bajo 1200 px y se apila bajo 992 px. En escritorio tiene altura máxima de 554 px y desplazamiento interno; en móvil recupera el flujo normal.

Los encabezados de panel usan 20 por 22 px; en móvil, 18 px. La colección de módulos pasa de tres a dos y una columna. Búsqueda y entidad están a mano; el rango personalizado se despliega cuando hace falta. Las tablas se presentan como registros adaptables bajo 768 px. Las métricas monetarias ocupan ancho completo bajo 421 px.

El gráfico mantiene desplazamiento horizontal interno cuando los doce meses no caben y aproxima la vista a la selección o a los últimos datos. Se verificaron anchos de 320, 390, 768, 1024 y 1440 px en navegador emulado, incluyendo importes superiores a un millón a 320 px. No se declara prueba en teléfono físico.

## Elevation & Depth

Los paneles se apoyan en tono y borde, sin sombras decorativas. La profundidad se reserva a elementos flotantes: el tooltip usa `0 7px 20px #193d3526`; el menú heredado, `0 8px 24px #17191d1a`. El segmento seleccionado tiene una sombra leve de `0 2px 4px #25483212`.

Las barras cambian de altura en 240 ms con `cubic-bezier(.16,1,.3,1)`; la opacidad responde en 180 ms. Movimiento reducido elimina transiciones de barras y navegación. El foco mantiene contorno visible y no depende de una sombra.

## Shapes

Paneles suavemente curvos, controles compactos y etiquetas pequeñas: sus escalas están en el frontmatter. La barra visible tiene esquinas superiores de 4 px; su botón conserva el área de activación. Selección y foco rodean esa barra visible, sin aparentar un importe mayor.

## Components

### Buttons

Las acciones principales usan petróleo y texto blanco; las secundarias, superficie clara y borde. Los enlaces mantienen subrayado reconocible. Los controles principales tienen altura mínima de 44 px. Los botones compactos de paginación tienen 36 px y nombre accesible. Desactivado, hover y foco son estados distintos.

### Inputs / Fields

Fondo blanco, borde verde grisáceo y etiqueta visible. Búsqueda, entidad y período comparten contexto entre consulta y reporte. Los errores conservan el formulario. La cuenta personal exige la contraseña actual para cambiarla: es un recorrido conservado de V3 y vuelto a verificar.

### Navigation

Navegación petróleo con texto claro y selección verde pálida. El perfil permanece en el menú de usuario. La navegación móvil conserva apertura, cierre, Escape y foco. Cambiar roles o permisos revoca las sesiones afectadas en la demostración local.

### Chips / Containers

Las etiquetas nombran el tipo de factura además de distinguirlo por color. Los paneles agrupan una tarea y sus acciones. Las métricas comparten una franja y los importes se apilan en los anchos más estrechos.

### Explorador de facturación

Mensual y Trimestral son controles estándar. Se puede alternar series, consultar montos con cursor o foco, usar flechas y Enter, leer una tabla alternativa y descargar CSV con ambas series. La selección abre cinco documentos por página, comparación con el período anterior, búsqueda, consulta y preparación del reporte. Sólo el mes puede aplicarse al resumen superior; el trimestre abre documentos con fechas exactas. Cambiar página, ordenación, cantidad o período conserva el foco o lo devuelve a un control habilitado.

### Documentos, reportes e historial

Ventas integra facturas, órdenes y cotizaciones con el mismo período y entidad; sólo las facturas forman el importe facturado. Los listados ordenables usan 10, 25 o 50 documentos por página. Dashboard resume los nueve módulos y muestra el historial en grupos de cinco con autor, fecha, motivo y valores anteriores y nuevos.

Los reportes conservan copia fija, autor e historial propio. El visor pagina documentos; CSV e impresión contienen la copia completa. Los motivos e historiales de facturas, órdenes y cotizaciones, el proveedor contextual, los borradores y la importación CSV ya existían en V3 y se conservaron y verificaron.

## Do's and Don'ts

### Do:
- **Do** conservar el significado y los nombres de ambas series.
- **Do** usar cifras tabulares y permitir reflujo antes de recortar importes.
- **Do** mantener período, entidad y búsqueda al pasar de documentos a reportes.
- **Do** restaurar el foco tras reemplazar controles del inspector o un paginador.
- **Do** identificar los datos como locales y ficticios.

### Don't:
- **Don't** volver al rojo y azul marino como identidad de marca de esta versión.
- **Don't** sumar órdenes o cotizaciones como si fueran facturas.
- **Don't** presentar facturación como dinero cobrado, pagado o utilidad.
- **Don't** actualizar una copia guardada por una corrección posterior de su origen.
- **Don't** presentar controles locales como autenticación de servidor ni la entrega como cumplimiento integral del LRPD.
