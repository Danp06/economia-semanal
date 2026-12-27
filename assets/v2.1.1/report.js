/* Reporte semanal de economía. Precios: fuentes.py. Lo escrito: REPORTE.contexto.json.
   Ninguna frase de una semana va aquí. */
(() => {
'use strict';
const D = JSON.parse(document.getElementById('datos').textContent), M = D.publico, C = D.contexto;

/* ---------------------------------------------------------------- formato */
const MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const M3 = MESES.map(m => m.slice(0, 3));
const aFecha = t => { const [y, m, d] = t.split('-').map(Number); return new Date(y, m - 1, d); };
const corta = t => `${aFecha(t).getDate()} ${M3[aFecha(t).getMonth()]}`;
const media = t => `${aFecha(t).getDate()} de ${MESES[aFecha(t).getMonth()]}`;
const mesAnio = t => `${M3[aFecha(t).getMonth()]} ${aFecha(t).getFullYear()}`;
const num = (v, dec = 0) => v.toLocaleString('es-CO', {minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: true});
const signo = v => v > 0 ? '+' : v < 0 ? '−' : '';
const acotar = (v, a, b) => Math.min(b, Math.max(a, v));
function plata(v, conSigno) {
  const a = Math.abs(v);
  if (Math.round(a) === 0) return '$0';
  const t = a >= 999500 ? num(a / 1e6, Math.abs(a / 1e6 - Math.round(a / 1e6)) < .005 ? 0 : 2) + (Math.abs(a - 1e6) < 5000 ? '\u00a0millón' : '\u00a0millones')
    : a >= 1000 ? num(Math.round(a / 1e3)) + '\u00a0mil' : num(Math.round(a));
  return (conSigno ? signo(v) : v < 0 ? '−' : '') + t;
}
const porc = v => { const r = Math.round(v * 10) / 10; return signo(r) + num(Math.abs(r), 1) + '\u00a0%'; };
const pct = v => num(Math.abs(v), 1) + '\u00a0%';
const may = t => t.charAt(0).toUpperCase() + t.slice(1);
const color = v => v >= 0 ? 'mas-v' : 'menos';

/* ---------------------------------------------------------------- DOM */
function h(tag, attrs, ...hijos) {
  const e = document.createElement(tag);
  for (const k in attrs || {}) if (attrs[k] !== null && attrs[k] !== undefined) e.setAttribute(k, attrs[k]);
  for (const c of hijos.flat(Infinity)) if (c !== null && c !== undefined && c !== false) e.append(c instanceof Node ? c : document.createTextNode(c));
  return e;
}
function s(tag, attrs, texto) {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
  if (texto !== undefined) e.textContent = texto;
  return e;
}
const enlace = (url, texto) => h('a', {href: url, target: '_blank', rel: 'noreferrer'}, texto);
/* Markdown mínimo del reporte. De paso muestra la regla de cifras: "216.000" se lee "216 mil". */
const cifras = t => t.replace(/(?<![\d.,])([-−])?(\d{1,3})\.000(?!\.?\d)/g, (_, m, n) => (m ? '−' : '') + n + '\u00a0mil').replace(/(^|[\s(])-(?=\d)/g, '$1−').replace(/(\d) %/g, '$1\u00a0%');
function rico(texto) {
  const out = [], re = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*\*(.+?)\*\*/g;
  let i = 0, m;
  while ((m = re.exec(texto))) {
    out.push(cifras(texto.slice(i, m.index)));
    out.push(m[1] ? enlace(m[2], cifras(m[1])) : h('strong', {}, cifras(m[3])));
    i = re.lastIndex;
  }
  out.push(cifras(texto.slice(i)));
  return out;
}
const ICONO = {antes: 'M19 12H5M11 6l-6 6 6 6', luego: 'M5 12h14M13 6l6 6-6 6', cerrar: 'M6 6l12 12M18 6L6 18'};
function icono(n) {
  const g = s('svg', {viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true'});
  g.append(s('path', {d: ICONO[n]}));
  return g;
}
const resalta = t => h('span', {class: 'resalta'}, t);
const bloque = (titulo, ...c) => h('section', {class: 'bloque'}, h('h2', {}, titulo), c);
const nota = (...c) => h('p', {class: 'nota'}, c);
const fuentes = lista => nota('Fuentes: ', lista.map(([n, u], i) => [i ? ' · ' : '', enlace(u, n)]));
const datosFila = filas => h('dl', {class: 'datos'}, filas.map(([t, v, p]) => h('div', {}, h('dt', {}, t), h('dd', {}, v, p ? h('small', {}, p) : null))));
const mas = (titulo, ...c) => h('details', {class: 'mas'}, h('summary', {}, titulo), c);
const carpeta = (titulo, resumen, ...c) => h('details', {class: 'mas carpeta'}, h('summary', {}, h('span', {class: 't'}, titulo), h('span', {class: 'r'}, resumen)), c);
function segmento(rotulo, valores, inicial, al) {
  const botones = valores.map(([v, n]) => h('button', {type: 'button', 'aria-pressed': String(v === inicial)}, n));
  botones.forEach((b, i) => b.addEventListener('click', () => { botones.forEach(x => x.setAttribute('aria-pressed', String(x === b))); al(...valores[i]); }));
  return h('div', {class: 'segmento', role: 'group', 'aria-label': rotulo}, botones);
}

/* barras: etiqueta, eje y cifra. Con cero en medio cuando hay positivos y negativos. */
function barras(filas, {cero = false, tope, linea} = {}) {
  const max = tope || Math.max(...filas.map(f => Math.abs(f.v)), 1e-9);
  const neg = Math.min(0, ...filas.map(f => f.v)), pos = Math.max(0, ...filas.map(f => f.v));
  const x = cero ? (-neg / (pos - neg || 1)) * 100 : 0;
  return h('div', {class: 'barras'}, filas.map(f => {
    const ancho = cero ? Math.abs(f.v) / (pos - neg || 1) * 100 : f.v / max * 100;
    const i = h('i', {class: cero ? (f.v < 0 ? 'baja' : 'sube') : null, style: `width:${ancho}%` + (f.c ? `;--c:${f.c}` : '')});
    return h('div', {class: 'barra' + (f.total ? ' total' : '')},
      h('span', {}, f.n, f.d ? h('small', {}, f.d) : null),
      h('div', {class: 'pista' + (cero ? ' cero' : ''), style: cero ? `--x:${x}%` : null}, i, linea ? h('u', {style: `left:${linea / max * 100}%`}) : null),
      h('b', {class: f.clase || (cero ? color(f.v) : null)}, f.t));
  }));
}

/* ---------------------------------------------------------------- gráficas */
const tip = document.getElementById('tip');
const ocultarTip = () => { tip.style.display = 'none'; };
function mostrarTip(x, y, textos) {
  tip.replaceChildren(...textos.map((t, i) => h(i ? 'div' : 'b', {}, t)));
  tip.style.display = 'block';
  tip.style.left = acotar(x + 14, 6, innerWidth - tip.offsetWidth - 6) + 'px';
  tip.style.top = Math.max(6, y - tip.offsetHeight - 12) + 'px';
}
function pasos(min, max, n) {
  const bruto = (max - min) / n || 1, pot = 10 ** Math.floor(Math.log10(bruto));
  const paso = [1, 2, 2.5, 5, 10].map(k => k * pot).find(p => p >= bruto);
  const out = [];
  for (let v = Math.floor(min / paso) * paso; v <= Math.ceil(max / paso) * paso + paso / 1e6; v += paso) out.push(+v.toFixed(8));
  return out;
}
const dibujos = [];
const PERIODS = [[7, '1 sem', '1 semana'], [30, '1 mes', '1 mes'], [91, '3 m', '3 meses'], [182, '6 m', '6 meses'], [365, '1 año', '1 año'], [1826, '5 años', '5 años']];
/* La inflación de doce meses que trae el reporte, como número. */
function inflation() {
  const d = C.colombia.datos.find(x => x.nombre === 'Inflación'), n = d ? parseFloat(d.cifra.replace(',', '.')) : NaN;
  return Number.isFinite(n) ? n : null;
}
/* Los últimos «days» días de una gráfica. */
function slice(o, days) {
  const from = aFecha(o.fechas[o.fechas.length - 1]);
  from.setDate(from.getDate() - days);
  const i = Math.max(0, o.fechas.findIndex(d => aFecha(d) >= from));
  return {...o, fechas: o.fechas.slice(i), series: o.series.map(q => ({...q, valores: q.valores.slice(i)})), pesos: o.pesos ? o.pesos.slice(i) : null, fmtX: days <= 91 ? corta : mesAnio};
}
/* ---- Gráfica en detalle: lo que la chica no alcanza a mostrar. Este trozo es idéntico en los dos reportes. ---- */
const fechaLarga = f => `${media(f)} de ${aFecha(f).getFullYear()}`;
const cambioDe = (a, b) => (b / a - 1) * 100;
const enCien = v => v.map(x => cambioDe(v[0], x));
/* El valor que regía cada día en una lista [[fecha, valor]]. */
const vigente = lista => f => { let v = lista[0][1]; for (const [d, x] of lista) { if (d > f) break; v = x; } return v; };
/* La mayor caída de un punto alto a uno posterior: [%, desde, hasta]. */
function mayorCaida(v) {
  let alto = 0, peor = [0, 0, 0];
  v.forEach((x, i) => { if (x > v[alto]) alto = i; const c = cambioDe(v[alto], x); if (c < peor[0]) peor = [c, alto, i]; });
  return peor;
}
/* Una serie frente a otra: las dos en pesos y en % desde el primer día que comparten. */
function frenteA(parte, otra, nombre, semanal) {
  const puntos = semanal && otra.largo ? otra.largo : otra.corto, i = parte.fechas.findIndex(f => f >= puntos[0][0]);
  if (i < 0 || parte.fechas.length - i < 2) return null;
  const fechas = parte.fechas.slice(i), en = vigente(puntos);
  const crudas = [(parte.pesos || parte.series[0].valores).slice(i), fechas.map(en)];
  return {...parte, fechas, pesos: null, crudas, fmt: porc, fmtEje: v => (v > 0 ? '+' : v < 0 ? '−' : '') + num(Math.abs(v), Number.isInteger(v) ? 0 : 1) + ' %',
    descripcion: `Cambio en pesos de ${nombre} y ${otra.nombre}. Usa las flechas para recorrer los días.`,
    series: [{nombre, valores: enCien(crudas[0]), color: 'var(--sube)'}, {nombre: otra.nombre, valores: enCien(crudas[1]), color: 'var(--oro)'}]};
}
/* Marcas, lectura y cifras de la vista en detalle. «parte» ya viene como se dibuja; parte.crudas son los precios sin pasar a %. */
function enDetalle(parte, leer, cifrasDe, semanal) {
  const {fechas, crudas, series} = parte, fin = fechas.length - 1, una = series.length === 1;
  const cifra = v => h('b', {class: color(v)}, porc(v));
  const v = crudas[0], alto = v.indexOf(Math.max(...v)), bajo = v.indexOf(Math.min(...v));
  const cerca = f => { let m = 0; fechas.forEach((x, i) => { if (Math.abs(aFecha(x) - aFecha(f)) < Math.abs(aFecha(fechas[m]) - aFecha(f))) m = i; }); return m; };
  const compras = [...new Set((parte.compras || []).filter(f => f >= fechas[0] && f <= fechas[fin]).map(cerca))];
  const inicio = () => leer.replaceChildren(h('span', {}, 'Toca un día de la gráfica para ver cuánto ha cambiado desde entonces.'));
  const mostrar = i => {
    if (i === null) return inicio();
    const desde = (a, moneda) => [cifra(cambioDe(a[i], a[fin])), moneda];
    leer.replaceChildren(h('span', {}, h('strong', {}, (semanal ? 'Semana del ' : '') + fechaLarga(fechas[i])), compras.includes(i) ? ' · compraste' : ''),
      ...series.map((q, k) => h('span', {}, q.nombre ? q.nombre + ': ' : '', parte.fmt(q.valores[i]), i === fin ? '' : [' · desde ese día ', desde(crudas[k], una && parte.pesos ? ' en dólares' : ''),
        una && parte.pesos ? [' y ', desde(parte.pesos, ' en pesos')] : null])));
  };
  inicio();
  const caida = (a, nombre) => { const [c, x, y] = mayorCaida(a); return [nombre, c ? porc(c) : 'No cayó', c ? `del ${corta(fechas[x])} al ${corta(fechas[y])} de ${aFecha(fechas[y]).getFullYear()}` : null]; };
  cifrasDe.replaceChildren(datosFila(una
    ? [['Más alto', parte.fmt(series[0].valores[alto]), 'el ' + fechaLarga(fechas[alto])], ['Más bajo', parte.fmt(series[0].valores[bajo]), 'el ' + fechaLarga(fechas[bajo])], caida(v, 'Mayor caída')]
    : series.map((q, k) => caida(crudas[k], 'Mayor caída: ' + q.nombre))),
    semanal ? h('p', {class: 'nota'}, 'En este periodo hay un precio por semana: el máximo o el mínimo exactos pueden ser de otro día.') : '',
    compras.length ? h('p', {class: 'nota chart-buys'}, h('i', {'aria-hidden': 'true'}), compras.length === 1 ? 'El día en que compraste.' : 'Los días en que compraste.') : '');
  return {...parte, leer: mostrar, compras, marcas: una ? [{i: alto, arriba: true}, {i: bajo, arriba: false}] : []};
}
/* Lista para comparar; solo aparece si hay con qué. */
function selectorDe(o, al) {
  if (!(o.versus || []).length) return null;
  const lista = h('select', {id: 'chart-vs'}, h('option', {value: ''}, 'Nada'), o.versus.map((x, i) => h('option', {value: i}, x.nombre)));
  lista.addEventListener('change', () => al(lista.value === '' ? null : o.versus[lista.value]));
  return h('div', {class: 'chart-vs'}, h('label', {for: 'chart-vs'}, 'Comparar con'), lista);
}
/* El alto que deja ver la gráfica y sus cifras sin bajar, si caben. */
const altoLibre = (marco, caja) => Math.max(innerHeight < 500 ? 170 : 230, innerHeight - marco.offsetTop - (marco.offsetHeight - caja.offsetHeight) - 20);
/* En el celular la barra del navegador cambia el alto al tocar: solo se redibuja si cambió de verdad, para no borrar el día elegido. */
function alCambiarTamano(dibujar) {
  let w = innerWidth, a = innerHeight;
  return () => { if (innerWidth === w && Math.abs(innerHeight - a) < 120) return; w = innerWidth; a = innerHeight; dibujar(); };
}
/* ---- fin del trozo común ---- */
/* Gráfica de línea con periodos y vista en detalle. Si cambia «o», se llama .redraw().
   o.long: los datos semanales para 5 años. o.compare: cada línea se muestra como cambio en % desde el comienzo. */
function grafica(o) {
  let days = 365;
  function view(full) {
    const plot = h('div'), change = h('div', {class: 'chart-change', 'aria-live': 'polite'});
    const periods = PERIODS.filter(([d]) => d <= 365 || o.long);
    const buttons = periods.map(([d, t, name]) => {
      const b = h('button', {type: 'button', 'aria-label': name}, t);
      b.addEventListener('click', () => { days = d; draw(); });
      return b;
    });
    const open = full ? null : h('button', {type: 'button', class: 'chart-open'}, 'Ver en detalle');
    open?.addEventListener('click', openFull);
    let other = null;
    const read = full ? h('div', {class: 'chart-read', 'aria-live': 'polite'}) : null, facts = full ? h('div', {class: 'chart-facts'}) : null;
    const picker = full ? selectorDe(o, x => { other = x; draw(); }) : null;
    function draw() {
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(periods[i][0] === days)));
      let part = slice(days > 365 ? {...o, ...o.long} : o, days);
      const moved = v => (v[v.length - 1] / v[0] - 1) * 100;
      const figure = v => h('b', {class: color(v)}, porc(v));
      const since = ` desde el ${media(part.fechas[0])} de ${aFecha(part.fechas[0]).getFullYear()}`;
      const lines = [], end = [], weekly = days > 365;
      const raw = part.series.map(q => q.valores), joined = other && frenteA(part, other, o.name, weekly);
      if (o.compare) {
        part = {...part, series: part.series.map(q => ({...q, valores: q.valores.map(v => (v / q.valores[0] - 1) * 100)}))};
        lines.push(...part.series.map(q => h('span', {class: 'chart-key'}, h('i', {style: `background:${q.color}`, 'aria-hidden': 'true'}), q.nombre + ' ', figure(q.valores[q.valores.length - 1]))),
          h('span', {}, `En pesos,${since}`));
        end.push(...part.series.map(q => ({name: q.nombre, color: q.color, moved: q.valores[q.valores.length - 1]})));
      } else {
        const own = moved(part.series[0].valores), pesos = part.pesos ? moved(part.pesos) : null;
        lines.push(h('span', {}, figure(own), part.pesos ? [' en dólares · ', figure(pesos), ' en pesos'] : null, since));
        const cost = inflation();
        if (days === 365 && cost !== null)
          lines.push(h('span', {}, h('b', {}, (pesos ?? own) > cost ? 'Rindió más' : 'Rindió menos'), ` que la inflación de doce meses (${pct(cost)}).`));
      }
      if (!o.compare) {
        const own = moved(part.series[0].valores), pesos = part.pesos ? moved(part.pesos) : null;
        end.push({moved: pesos ?? own, own: pesos === null ? null : own});
      }
      part = joined || {...part, crudas: raw};
      if (joined) lines.splice(0, lines.length, ...part.series.map(q => h('span', {class: 'chart-key'}, h('i', {style: `background:${q.color}`, 'aria-hidden': 'true'}), q.nombre + ' ', figure(q.valores[q.valores.length - 1]))),
        h('span', {}, `En pesos, desde el ${fechaLarga(part.fechas[0])}`));
      if (full) part = enDetalle(part, read, facts, weekly);
      change.replaceChildren(...(o.summary ? o.summary({days, from: part.fechas[0], end}) : lines));
      if (plot.clientWidth) linea(plot, {...part, banda: days > 7 ? o.banda : null,
        alto: full ? altoLibre(box, plot) : o.alto});
    }
    const box = h('div', {class: 'chart'},
      h('div', {class: 'segmento', role: 'group', 'aria-label': 'Periodo'}, buttons), picker, change, read, plot, facts, open);
    return {box, draw, plot};
  }
  function openFull() {
    const close = h('button', {type: 'button', class: 'chart-close'}, 'Cerrar');
    const big = view(true), resized = alCambiarTamano(big.draw);
    const dialog = h('dialog', {class: 'chart-full', 'aria-label': o.title}, h('div', {class: 'chart-head'}, h('h2', {}, o.title), close), big.box);
    const end = () => { if (!dialog.isConnected) return; removeEventListener('resize', resized); ocultarTip(); document.body.append(tip); dialog.remove(); small.draw(); };
    close.addEventListener('click', () => { dialog.close(); end(); });
    dialog.addEventListener('close', end);  // con Escape o el botón de atrás
    document.body.append(dialog);
    dialog.append(tip);  // si queda fuera, el diálogo lo tapa
    dialog.showModal();
    big.draw();
    addEventListener('resize', resized);
  }
  const small = view(false);
  dibujos.push({caja: small.plot, pintar: small.draw});  // se pinta cuando se ve: ver pintar()
  small.draw();
  small.box.redraw = small.draw;
  return small.box;
}
function linea(caja, o) {
  const W = Math.max(caja.clientWidth, 220), alto = o.alto || 220, P = {izq: 50, der: 10, arr: o.marcas ? 28 : 10, aba: o.marcas ? 46 : 26};
  const n = o.fechas.length, ancho = W - P.izq - P.der, altoU = alto - P.arr - P.aba;
  const todos = o.series.flatMap(q => q.valores);
  const marcas = pasos(Math.min(...todos), Math.max(...todos), 4), lo = marcas[0], hi = marcas[marcas.length - 1];
  const t0 = +aFecha(o.fechas[0]), t1 = +aFecha(o.fechas[n - 1]);
  const Xf = t => P.izq + (+aFecha(t) - t0) / (t1 - t0 || 1) * ancho, X = i => Xf(o.fechas[i]);
  const Y = v => P.arr + (hi - v) / (hi - lo || 1) * altoU;
  const g = s('svg', {class: 'g', viewBox: `0 0 ${W} ${alto}`, height: alto, role: 'img', 'aria-label': o.descripcion, tabindex: 0});
  if (o.banda) {
    const a = acotar(Xf(o.banda[0]), P.izq, P.izq + ancho), b = acotar(Xf(o.banda[1]), P.izq, P.izq + ancho);
    g.append(s('rect', {x: Math.min(a, P.izq + ancho - 3), y: P.arr, width: Math.max(b - a, 3), height: altoU, rx: 2, style: 'fill:var(--capa2)'}));
  }
  for (const v of marcas) {
    g.append(s('line', {x1: P.izq, x2: P.izq + ancho, y1: Y(v), y2: Y(v), style: 'stroke:var(--linea)'}));
    g.append(s('text', {x: P.izq - 8, y: Y(v) + 4, 'text-anchor': 'end'}, o.fmtEje(v)));
  }
  const k = Math.min(W < 460 ? 3 : 4, n);
  for (let j = 0; j < k; j++) {
    const i = Math.round(j * (n - 1) / (k - 1 || 1));
    g.append(s('text', {x: X(i), y: alto - 6, 'text-anchor': j === 0 ? 'start' : j === k - 1 ? 'end' : 'middle'}, o.fmtX(o.fechas[i])));
  }
  for (const q of o.series) {
    const d = q.valores.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join('');
    g.append(s('path', {d, fill: 'none', 'stroke-width': 2.2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', style: `stroke:${q.color}`}));
    g.append(s('circle', {cx: X(n - 1), cy: Y(q.valores[n - 1]), r: 4.5, 'stroke-width': 2, style: `fill:${q.color};stroke:var(--fondo)`}));
  }
  for (const i of o.leer ? o.compras || [] : []) g.append(s('circle', {cx: X(i), cy: Y(o.series[0].valores[i]), r: W < 600 ? 3.5 : 5, 'stroke-width': W < 600 ? 2 : 2.5, class: 'compra', style: 'fill:var(--fondo);stroke:var(--marca)'}));
  for (const {i, arriba} of o.marcas || []) {
    const x = X(i), y = Y(o.series[0].valores[i]), lado = x < P.izq + 70 ? 'start' : x > P.izq + ancho - 70 ? 'end' : 'middle';
    g.append(s('circle', {cx: x, cy: y, r: 4, style: 'fill:var(--tinta)'}), s('text', {x, y: y + (arriba ? -11 : 20), 'text-anchor': lado, class: 'fuerte'}, `${o.fmt(o.series[0].valores[i])}, ${corta(o.fechas[i])}`));
  }
  const cruz = s('line', {y1: P.arr, y2: P.arr + altoU, style: 'stroke:var(--suave);display:none'});
  g.append(cruz);
  let actual = n - 1;
  const ir = (i, cx, cy) => {
    actual = i;
    cruz.setAttribute('x1', X(i)); cruz.setAttribute('x2', X(i)); cruz.style.display = '';
    if (o.leer) return o.leer(i);
    mostrarTip(cx, cy, [`${media(o.fechas[i])} de ${aFecha(o.fechas[i]).getFullYear()}`, ...o.series.map(q => `${o.fmt(q.valores[i])} ${q.nombre}`)]);
  };
  const salir = () => { if (o.leer) return; cruz.style.display = 'none'; ocultarTip(); };  // en detalle, el día tocado se queda
  const point = e => {
    const b = g.getBoundingClientRect(), px = (e.clientX - b.left) * W / b.width;
    let mejor = 0;
    for (let i = 1; i < n; i++) if (Math.abs(X(i) - px) < Math.abs(X(mejor) - px)) mejor = i;
    ir(mejor, e.clientX, e.clientY);
  };
  g.addEventListener('pointermove', point);
  g.addEventListener('pointerdown', point);
  g.addEventListener('pointerleave', salir);
  g.addEventListener('blur', salir);
  g.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault(); e.stopPropagation();
    const b = g.getBoundingClientRect(), i = acotar(actual + (e.key === 'ArrowRight' ? 1 : -1), 0, n - 1);
    ir(i, b.left + X(i) * b.width / W, b.top + P.arr);
  });
  caja.replaceChildren(g);
}
function rangos(filas, hoy) {
  const caja = h('div');
  dibujos.push({caja, pintar: () => {
    const W = Math.max(caja.clientWidth, 260), ancha = W >= 600, izq = ancha ? 220 : 0, alto = ancha ? 48 : 44, total = filas.length * alto + 26;
    const todos = [hoy, ...filas.flatMap(f => [f[1], f[2]])], margen = (Math.max(...todos) - Math.min(...todos)) * .08 || 50;
    const lo = Math.min(...todos) - margen, hi = Math.max(...todos) + margen, X = v => izq + 8 + (v - lo) / (hi - lo) * (W - izq - 24);
    const g = s('svg', {class: 'r', viewBox: `0 0 ${W} ${total}`, height: total, role: 'img', 'aria-label': 'Rangos que esperan las fuentes. ' + filas.map(f => `${f[0]}: de ${num(f[1])} a ${num(f[2])}`).join('; ') + `. Hoy ${num(hoy)}.`});
    g.append(s('line', {x1: X(hoy), x2: X(hoy), y1: 0, y2: total - 20, style: 'stroke:var(--marca);stroke-width:2;stroke-dasharray:4 4'}));
    filas.forEach(([n, a, b], i) => {
      const y = i * alto + (ancha ? 8 : 20), rango = `de ${num(a)} a ${num(b)}`;
      g.append(s('text', {x: 0, y: ancha ? y + 6 : y - 7}, ancha ? n : `${n}: ${rango}`));
      if (ancha) g.append(s('text', {x: 0, y: y + 23, class: 'fuerte'}, rango));
      g.append(s('rect', {x: X(a), y: y + (ancha ? 4 : 0), width: Math.max(X(b) - X(a), 6), height: 14, rx: 4, style: 'fill:var(--sube)'}));
    });
    g.append(s('text', {x: X(hoy), y: total - 4, 'text-anchor': 'middle', class: 'fuerte'}, 'hoy ' + num(hoy)));
    caja.replaceChildren(g);
  }});
  return caja;
}

/* ---------------------------------------------------------------- lo que comparten las pantallas */
const ANIO = aFecha(D.hasta).getFullYear();
const mk = t => M.mercados[t] || null;
const mueve = v => v >= 0 ? 'subió' : 'bajó';
const VEREDICTO = {probable: ['causa probable', 'Los datos la respaldan.'], parte: ['explica una parte', 'Ayuda a entender el movimiento, pero no lo explica todo.'],
  no_respalda: ['los datos no la respaldan', 'Es una explicación que circuló, pero los datos no la muestran.'], sin_causa: ['sin causa clara', 'Ningún hecho explica el movimiento por sí solo.']};
function causa(c, titulo, abierta) {
  const [primero, ...resto] = c.parrafos.join('\n').split('\n').map(x => x.trim()).filter(Boolean);
  const vinetas = resto.filter(x => x.startsWith('- ')), parrafos = resto.filter(x => !x.startsWith('- '));
  const detalle = () => [parrafos.map(p => h('p', {}, rico(p))), vinetas.length ? h('ul', {class: 'texto'}, vinetas.map(v => h('li', {}, rico(v.slice(2))))) : null];
  return h('article', {class: 'causa'}, h('h3', {}, titulo || rico(c.titulo)),
    c.veredicto ? h('button', {class: 'sello ' + c.veredicto, type: 'button', popovertarget: 'sello-' + c.veredicto}, VEREDICTO[c.veredicto][0]) : null,
    primero ? h('p', {}, rico(primero)) : null,
    resto.length ? (abierta ? detalle() : mas('Ver más', detalle())) : null);
}
const significa = t => h('p', {class: 'te'}, h('strong', {}, 'En la práctica: '), t);
const titular = t => h('h1', {}, t[0], resalta(t[1]));

function citas(lista) {
  const leer = x => NOTICIAS.some(n => n.id === x.noticia) ? [' · ', h('a', {href: '#noticias/' + x.noticia}, 'Leer la noticia')] : null;
  return h('ul', {class: 'citas'}, lista.map(x => h('li', {},
    h('div', {class: 'dia ladrillo'}, h('b', {}, x.d), h('span', {}, x.m)),
    h('div', {}, h('h3', {}, x.titulo), h('p', {}, x.mira), h('p', {class: 'nota'}, 'Fecha ' + x.seguro + '. ', x.url ? enlace(x.url, 'Ver la fuente') : null, leer(x))))));
}
const NOTICIAS = C.noticias, AGENDA = C.agenda;
const porFecha = (a, b) => b.fecha.localeCompare(a.fecha);
/* Cada hecho se cuenta completo una sola vez, en Noticias. En las demás pantallas va una línea que lleva a él. */
const irNoticia = n => '#noticias/' + n.id;
const renglones = lista => h('ul', {class: 'renglones'}, lista.map(n => h('li', {}, h('a', {href: irNoticia(n)}, h('span', {class: 'cuando'}, corta(n.fecha)), h('span', {class: 't'}, n.titulo)))));
function noticia(n) {
  return h('article', {class: 'noticia', 'data-punto': n.id, tabindex: -1}, h('div', {class: 'cuando'}, corta(n.fecha)),
    h('div', {}, h('h3', {}, n.titulo), h('p', {}, n.corto), significa(n.te), mas('Ver más', h('ul', {class: 'texto'}, n.mas.map(x => h('li', {}, x))),
      nota('Fuente: ', n.fuentes.map(([f, u], i) => [i ? ' · ' : '', enlace(u, f)]), n.oficial ? ' (oficial)' : ' (prensa)'))));
}
function tablaMercado(filas) {
  const celda = v => v === null || v === undefined ? h('td', {class: 'n'}, '—') : h('td', {class: 'n ' + color(v)}, porc(v));
  return h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Qué'), h('th', {class: 'n'}, 'Semana'), h('th', {class: 'n'}, `En ${ANIO}`))),
    h('tbody', {}, filas.filter(Boolean).map(f => h('tr', {}, h('td', {}, h('strong', {}, f.n), f.d ? h('span', {class: 'te-toca'}, f.d) : null), celda(f.per), celda(f.ano)))));
}
const filaMk = (n, t, d) => mk(t) ? {n, per: mk(t).per, ano: mk(t).ano, d} : null;
const filaDolar = () => ({n: 'Dólar en Colombia', per: M.dolar.per, ano: M.dolar.enero});
function desdeEnero(pts) {
  const previos = pts.filter(p => p[0] <= `${ANIO - 1}-12-31`);
  return previos.length ? (pts[pts.length - 1][1] / previos[previos.length - 1][1] - 1) * 100 : null;  // cotiza desde este año: sin cifra
}
const fuerzas = (abajo, arriba) => h('div', {class: 'par fuerzas'}, [['Hacia abajo', abajo], ['Hacia arriba', arriba]].map(([t, l]) =>
  h('div', {class: 'hoja-capa'}, h('h3', {}, t), h('ul', {class: 'texto'}, l.map(x => h('li', {}, x))))));

/* ---------------------------------------------------------------- stocks and dividends */
function colombianStocks() {
  const list = M.stocks || [];
  if (!list.length) return null;
  const reasons = C.stock_notes || {};
  const table = (title, rows) => rows.length ? [h('h3', {class: 'grupo-t'}, title), tablaMercado(rows.map(a => ({n: a.name, per: a.per, ano: a.ano, d: reasons[a.id]})))] : null;
  return bloque('Las acciones de Colombia que más se movieron',
    table('Las que más subieron', list.filter(a => a.per >= .05).slice(0, 5)),
    table('Las que más bajaron', list.filter(a => a.per <= -.05).slice(-5).reverse()),
    nota(`Se comparan ${list.length} acciones. Las que se negocian poco pueden moverse mucho con pocas compras o ventas, y el precio suele bajar cuando una acción deja de dar derecho a un dividendo. Precios de Yahoo Finance.`));
}
function dividends() {
  const d = C.dividends;
  if (!d || !d.rows.length) return null;
  return bloque('Dividendos que vienen',
    h('p', {}, 'Un dividendo es la parte de las ganancias que una empresa reparte a sus accionistas. Para recibirlo hay que tener la acción antes de que empiece el periodo sin derecho; quien compra después no recibe ese pago.'),
    h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Empresa'), h('th', {class: 'n'}, 'Por acción'), h('th', {}, 'Cuándo paga'))),
      h('tbody', {}, d.rows.map(r => h('tr', {}, h('td', {}, h('strong', {}, r.company), h('span', {class: 'te-toca'}, r.buy_by)), h('td', {class: 'n'}, r.amount), h('td', {}, r.payment))))),
    d.note ? nota(d.note) : null, fuentes(d.sources));
}
/* «¿Cuánto te quedaría?»: una cuenta con la cifra de quien lee. No guarda ni envía nada. */
const plain = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function simulator() {
  const assets = M.scenarios || [];
  if (!assets.length) return [h('h1', {}, '¿Cuánto te quedaría?'), h('p', {class: 'sub'}, 'Esta semana no hay precios para hacer la cuenta.')];
  const dollar = assets.find(a => a.id === 'USD');
  const pesos = v => '$' + num(Math.round(v));
  const tone = v => Math.abs(v) < .05 ? '' : color(v);
  const groups = [...new Set(assets.map(a => a.group))];
  let chosen = assets[0], group = chosen.group;

  /* 1. cuánto */
  const amount = h('input', {id: 'sim-amount', type: 'text', inputmode: 'numeric', autocomplete: 'off', value: num(1000000)});
  const money = () => Number(amount.value.replace(/\D/g, ''));

  /* 2. en qué: un botón que abre una lista con buscador */
  const trigger = h('button', {type: 'button', class: 'sim-trigger', 'aria-expanded': 'false', 'aria-controls': 'sim-picker', 'aria-describedby': 'sim-in'});
  const search = h('input', {id: 'sim-search', type: 'search', autocomplete: 'off', placeholder: 'Ecopetrol, Apple, oro…', 'aria-label': 'Buscar'});
  const chips = groups.map(g => { const b = h('button', {type: 'button'}, g); b.addEventListener('click', () => { group = g; search.value = ''; list(); }); return b; });
  const found = h('div', {class: 'sim-list'});
  const close = h('button', {type: 'button', class: 'sim-link'}, 'Cerrar sin cambiar');
  const picker = h('div', {id: 'sim-picker', class: 'sim-picker', hidden: ''}, search,
    h('div', {class: 'sim-chips', role: 'group', 'aria-label': 'Categorías'}, chips), found, close);
  function list() {
    const q = plain(search.value.trim());
    chips.forEach(b => b.setAttribute('aria-pressed', String(!q && b.textContent === group)));
    const rows = assets.filter(a => q ? plain(`${a.name} ${a.id}`).includes(q) : a.group === group);
    const row = a => {
      const b = h('button', {type: 'button', 'aria-current': a === chosen ? 'true' : null},
        h('span', {}, a.name), h('span', {class: tone(a.week)}, porc(a.week)));
      b.addEventListener('click', () => { pick(a); show(false); });
      return b;
    };
    found.replaceChildren(...(rows.length
      ? [h('p', {class: 'sim-col'}, h('span', {}, q ? 'Resultados' : group), h('span', {}, 'Cambio esta semana')), ...rows.map(row)]
      : [h('p', {}, `No tenemos «${search.value.trim()}». Prueba con el nombre de la empresa o mira las categorías.`)]));
  }
  function show(open) {
    picker.hidden = !open; calc.hidden = open; trigger.setAttribute('aria-expanded', String(open));
    if (open) {
      search.value = ''; group = chosen.group; list();
      // en pantallas táctiles no se abre el teclado sin pedirlo: taparía la lista
      (matchMedia('(pointer: fine)').matches ? search : chips[groups.indexOf(group)]).focus({preventScroll: true});
    } else {
      chart?.redraw();  // mientras estaba oculta no se podía dibujar
      trigger.focus({preventScroll: true}); trigger.scrollIntoView({block: 'nearest'});
    }
  }
  trigger.addEventListener('click', () => show(picker.hidden));
  close.addEventListener('click', () => show(false));
  search.addEventListener('input', list);
  search.addEventListener('keydown', e => { if (e.key === 'Enter') found.querySelector('button')?.click(); });
  picker.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); show(false); } });

  /* Pestaña «Si sube o baja»: una suposición */
  function control(id, text) {
    const input = h('input', {id, type: 'range', step: '0.1', value: '0'});
    const label = h('label', {for: id}, text), value = h('b');
    const nudge = (d, name) => {
      const b = h('button', {type: 'button', 'aria-label': `${name} un punto`}, d > 0 ? '+1' : '−1');
      b.addEventListener('click', () => { input.value = Math.round((Number(input.value) + d) * 10) / 10; update(); });
      return b;
    };
    input.addEventListener('input', update);
    const box = h('div', {class: 'sim-field'}, h('div', {class: 'sim-head'}, label, value),
      h('div', {class: 'sim-slide'}, nudge(-1, 'Bajar'), input, nudge(1, 'Subir')));
    return {box, input, label, paint() {
      const v = Number(input.value);
      value.textContent = porc(v); value.className = tone(v); input.setAttribute('aria-valuetext', porc(v));
      return v;
    }};
  }
  const price = control('sim-price', 'Si el precio cambia'), fx = control('sim-fx', 'Y el dólar cambia');
  const presets = h('div', {class: 'sim-chips', role: 'group', 'aria-labelledby': 'sim-try'});
  const result = h('div', {class: 'sim-result', 'aria-live': 'polite', 'aria-atomic': 'true'});
  const what = h('div', {class: 'sim-what'}, result,
    h('div', {class: 'sim-controls'}, h('div', {class: 'sim-field'}, h('span', {class: 'sim-label', id: 'sim-try'}, 'Prueba con lo que ya pasó'), presets), price.box, fx.box));

  /* Pestaña «Cómo le ha ido»: lo que pasó */
  const chartData = {banda: [D.desde, D.hasta]};
  let chart = null, loading = null;
  const chartSlot = h('div'), status = h('p', {class: 'nota', role: 'status', hidden: ''});
  const versus = h('select', {id: 'sim-vs'}, h('option', {value: ''}, 'Elige con qué'),
    groups.map(g => h('optgroup', {label: g}, assets.filter(a => a.group === g).map(a => h('option', {value: a.id}, a.name)))));
  const add = h('button', {type: 'button', class: 'sim-link'}, '+ Comparar con otra cosa');
  const remove = h('button', {type: 'button', class: 'sim-link'}, 'Quitar la comparación');
  const versusField = h('div', {class: 'sim-field', hidden: ''}, h('label', {for: 'sim-vs'}, 'Comparar con'), versus, remove);
  const past = h('div', {class: 'sim-past'}, chartSlot, add, versusField);
  add.addEventListener('click', () => { add.hidden = true; versusField.hidden = false; versus.focus(); });
  remove.addEventListener('click', () => { versus.value = ''; versusField.hidden = true; add.hidden = false; paintChart(chosen); add.focus(); });
  versus.addEventListener('change', () => paintChart(chosen));
  const other = () => assets.find(x => x.id === versus.value && x !== chosen) || null;
  /* En el sitio, los precios históricos van aparte: se bajan la primera vez que se abre esta pestaña. */
  const missing = a => !!D.history_file && !!a && a.id !== 'USD' && !a.history;
  function load() {
    status.hidden = false;
    status.replaceChildren('Cargando la gráfica…');
    loading ||= fetch(D.history_file).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(all => { for (const x of assets) Object.assign(x, all[x.id]); });
    loading.then(() => paintChart(chosen), () => {
      loading = null;
      const retry = h('button', {type: 'button', class: 'sim-link'}, 'Intentar de nuevo');
      retry.addEventListener('click', load);
      status.replaceChildren('No se pudo cargar la gráfica. Revisa tu conexión. ', retry);
    });
  }
  chartSlot.append(status);
  dibujos.push({caja: chartSlot, pintar: () => { if (missing(chosen) || missing(other())) load(); }});
  /* Los datos de una opción: diarios para un año o semanales para cinco; value en su moneda y cop en pesos. */
  function rows(a, long) {
    return (long ? M.weeks : M.trm).map(([date, rate], i) => {
      const value = a.id === 'USD' ? rate : (long ? a.long : a.history)?.[i] ?? null;
      return {date, value, cop: value === null ? null : a.usd ? value * rate : value};
    });
  }
  function lines(a, b, long) {
    const first = rows(a, long), second = b && rows(b, long);
    const keep = first.map((_, i) => i).filter(i => first[i].value !== null && (!b || second[i].value !== null));
    const series = (list, key, color, nombre) => ({nombre, color, valores: keep.map(i => list[i][key])});
    return {fechas: keep.map(i => first[i].date), pesos: !b && a.usd ? keep.map(i => first[i].cop) : null,
      series: b ? [series(first, 'cop', 'var(--sube)', a.name), series(second, 'cop', 'var(--oro)', b.name)] : [series(first, 'value', 'var(--sube)', '')]};
  }
  /* La cifra de quien lee, llevada al periodo de la gráfica. */
  function story({days, from, end}) {
    const start = money(), cost = inflation();
    if (!start) return [h('span', {}, 'Escribe arriba cuánto tienes para ver en cuánto estaría.')];
    const when = `${media(from)} de ${aFecha(from).getFullYear()}`;
    const figure = v => h('b', {class: tone(v)}, porc(v));
    const head = `Si hubieras puesto ${pesos(start)} el ${when}, al ${media(D.hasta)} de ${aFecha(D.hasta).getFullYear()} tendrías`;
    if (end.length > 1) return [h('span', {}, head + ':'), ...end.map(e =>
      h('span', {class: 'chart-key'}, h('i', {style: `background:${e.color}`, 'aria-hidden': 'true'}), `${e.name}: `, h('b', {}, pesos(start * (1 + e.moved / 100))), ' ', figure(e.moved)))];
    const {moved, own} = end[0];
    const out = [h('p', {class: 'sim-total'}, head + ' ', h('strong', {}, pesos(start * (1 + moved / 100)))),
      h('span', {}, figure(moved), own === null ? '' : ' en pesos (el precio en dólares: ', own === null ? null : [figure(own), ')'])];
    if (days === 365 && cost !== null) out.push(h('span', {}, h('b', {}, moved > cost ? 'Le ganó' : 'No le ganó'), ` a la inflación de doce meses (${pct(cost)}).`));
    return out;
  }
  function paintChart(a) {
    if (versus.value === a.id) versus.value = '';
    const b = other();
    if (missing(a) || missing(b)) {
      if (chart) chart.hidden = true;
      if (chartSlot.clientWidth) load();
      return;
    }
    status.hidden = true;
    const short = lines(a, b, false), enough = short.fechas.length > 1;
    if (chart) chart.hidden = !enough;
    if (!enough) { status.hidden = false; status.replaceChildren('No hay suficientes datos para la gráfica.'); return; }
    const unit = a.id === 'USD' ? 'pesos' : a.unit;
    Object.assign(chartData, short, {title: b ? `${a.name} y ${b.name}` : a.name, compare: !!b, long: lines(a, b, true), summary: story,
      alto: innerWidth >= 900 ? 260 : 230,
      fmtEje: b ? v => v.toLocaleString('es-CO', {maximumFractionDigits: 1}) + ' %' : v => v >= 10000 ? num(v / 1000) + ' mil' : v.toLocaleString('es-CO', {maximumFractionDigits: 2}),
      fmt: b ? porc : v => `${num(v, v < 100 ? 2 : 0)} ${unit}`,
      descripcion: (b ? `Cambio en pesos de ${a.name} y ${b.name}.` : `Precio de ${a.name} en ${unit}.`) + ' Usa las flechas para recorrer los datos.'});
    if (!chart) chartSlot.append(chart = grafica(chartData));
    chart.redraw();  // recién creada aún no estaba en la página: hay que pintarla
  }

  /* Las dos preguntas, separadas en pestañas */
  const panels = [['what', 'Si sube o baja', what], ['past', 'Cómo le ha ido', past]];
  const tabs = panels.map(([id, name]) => h('button', {type: 'button', role: 'tab', id: `sim-tab-${id}`, 'aria-controls': `sim-panel-${id}`}, name));
  panels.forEach(([id, , el]) => { el.id = `sim-panel-${id}`; el.setAttribute('role', 'tabpanel'); el.setAttribute('aria-labelledby', `sim-tab-${id}`); });
  function open(i) {
    tabs.forEach((tab, j) => { tab.setAttribute('aria-selected', String(i === j)); tab.tabIndex = i === j ? 0 : -1; panels[j][2].hidden = i !== j; });
    if (i === 1) { if (missing(chosen) || missing(other())) load(); else chart?.redraw(); }
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => open(i));
    tab.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault(); e.stopPropagation();
      open(1 - i); tabs[1 - i].focus();
    });
  });
  const calc = h('div', {class: 'sim-calc'}, h('div', {class: 'sim-tabs', role: 'tablist', 'aria-label': 'Qué quieres ver'}, tabs), what, past);

  let options = [];
  function update() {
    const start = money(), p = price.paint(), moved = fx.paint(), d = chosen.usd ? moved : 0;
    const end = start * (1 + p / 100) * (1 + d / 100), diff = Math.round(end - start);
    options.forEach(o => o.button.setAttribute('aria-pressed', String(Math.abs(o.price - p) < .05 && Math.abs(o.fx - d) < .05)));
    if (!start) return result.replaceChildren(h('p', {}, 'Escribe arriba cuánto tienes para hacer la cuenta.'));
    const text = [h('p', {class: 'sim-total'}, 'Quedarías con ', h('strong', {}, pesos(end))),
      h('p', {class: diff > 0 ? 'mas-v' : diff < 0 ? 'menos' : ''}, diff ? `${diff > 0 ? 'Ganas' : 'Pierdes'} ${pesos(Math.abs(diff))} (${porc((end / start - 1) * 100)})` : 'Igual que al empezar.')];
    if (chosen.usd && p * d < 0 && diff) text.push(h('p', {class: 'nota'}, `El precio en dólares ${mueve(p)} y el dólar ${mueve(d)}. Juntando los dos, en pesos ${diff < 0 ? 'pierdes' : 'ganas'}.`));
    if (diff < 0 && end > 0) text.push(h('p', {class: 'nota'}, `Para volver a ${pesos(start)} tendría que subir ${pct((start / end - 1) * 100)}.`));
    result.replaceChildren(...text);
  }
  function set(p, d) { price.input.value = p; fx.input.value = d; update(); }
  function pick(a) {
    chosen = a;
    trigger.replaceChildren(h('span', {}, h('b', {}, a.name), h('span', {class: 'nota'}, a.group)), h('span', {class: 'sim-change'}, 'Cambiar', icono('luego')));
    const limit = Math.ceil(Math.max(30, Math.abs(a.worst || 0), Math.abs(a.best || 0)));
    for (const [c, top] of [[price, limit], [fx, 20]]) { c.input.min = -top; c.input.max = top; }
    price.label.textContent = a.id === 'USD' ? 'Si el dólar cambia' : a.usd ? 'Si el precio en dólares cambia' : 'Si el precio cambia';
    fx.box.hidden = !a.usd;
    const tenth = v => Math.round(v * 10) / 10;
    options = [['Esta semana', a.week, a.usd && dollar ? dollar.week : 0], ['Peor semana del año', a.worst, 0], ['Mejor semana del año', a.best, 0]]
      .filter(o => o[1] !== null).map(([name, p, d]) => {
        const button = h('button', {type: 'button'}, name, h('span', {}, porc(p)));
        button.addEventListener('click', () => set(tenth(p), tenth(d)));
        return {button, price: tenth(p), fx: tenth(d)};
      });
    presets.replaceChildren(...options.map(o => o.button));
    set(options[0].price, options[0].fx);
    paintChart(a);
  }
  amount.addEventListener('input', () => { const n = money(); amount.value = n ? num(Math.min(n, 1e12)) : ''; update(); chart?.redraw(); });
  pick(chosen);
  open(0);
  return [
    h('h1', {}, '¿Cuánto ', resalta('te quedaría?')),
    h('p', {class: 'sub'}, 'Pon cuánto tienes y elige en qué. Es una cuenta, no un pronóstico.'),
    h('div', {class: 'sim'},
      h('div', {class: 'sim-top'},
        h('div', {class: 'sim-field'}, h('label', {for: 'sim-amount'}, 'Tengo (en pesos)'), amount),
        h('div', {class: 'sim-field'}, h('span', {class: 'sim-label', id: 'sim-in'}, 'En'), trigger)),
      picker, calc),
    nota('No incluye comisiones, impuestos, dividendos ni acciones repartidas. Lo que escribes no se guarda ni se envía. Precios de Yahoo Finance y TRM oficial.')];
}

function signature() {
  const a = D.author;
  return a && a.name ? h('p', {}, 'Lo hace ', h('strong', {}, a.name), a.contact ? ['. Contacto: ', a.url ? enlace(a.url, a.contact) : a.contact] : null, '.') : null;
}

/* ---------------------------------------------------------------- pantallas */
function inicio() {
  const col = mk('ICOLCAP.CL'), dato = n => C.colombia.datos.find(d => d.nombre === n), inf = dato('Inflación'), tasa = dato('Tasa del Banrep');
  return [
    titular(C.titular), h('p', {class: 'sub'}, C.bajada),
    datosFila([['Dólar', num(M.dolar.hoy) + ' pesos', `${porc(M.dolar.per)} en la semana`],
      col ? ['Bolsa de Colombia', porc(col.per), `en la semana; ${porc(col.ano)} en ${ANIO}`] : null,
      inf ? ['Inflación', inf.cifra, inf.pie] : null, tasa ? ['Tasa del Banrep', tasa.cifra, tasa.pie] : null].filter(Boolean)),
    bloque('Noticias', renglones(C.importantes.slice(0, 3).map(id => NOTICIAS.find(n => n.id === id)).sort(porFecha)),
      h('p', {}, h('a', {href: '#noticias'}, `Ver las ${NOTICIAS.length} noticias`))),
    bloque('En tu bolsillo', h('ul', {class: 'texto'}, C.bolsillo.resumen.map(x => h('li', {}, rico(x)))), h('p', {}, h('a', {href: '#bolsillo'}, 'Ver ahorro, créditos, sueldo y dólares'))),
    bloque('Lo que viene', citas(AGENDA.slice(0, 2)), h('p', {}, h('a', {href: '#agenda'}, 'Ver todas las fechas')))];
}
function noticias() {
  const grupo = (t, ambito) => { const l = NOTICIAS.filter(n => n.ambito === ambito).sort(porFecha); return l.length ? bloque(t, l.map(n => noticia(n))) : null; };
  return [titular(C.titular_noticias), h('p', {class: 'sub'}, 'Los hechos de la semana, lo que cambian en la práctica y su fuente.'), grupo('En Colombia', 'colombia'), grupo('En el mundo', 'mundo')];
}
function colombia() {
  const c = C.colombia, x = C.sectores;
  return [
    titular(C.titular_colombia),
    bloque('Tasas e inflación', datosFila(c.datos.map(d => [d.nombre, d.cifra, `${may(d.pie)}. ${d.nota}`])), h('p', {}, h('a', {href: '#bolsillo/tasas'}, 'Lo que pagan los CDT y cobran los créditos'))),
    bloque('Las cuentas del país', c.cuentas.map(q => h('article', {class: 'causa'}, h('h3', {}, `${q.nombre}: ${q.cifra}`), h('p', {}, q.texto), significa(q.toca)))),
    bloque('Cuánto produjo cada sector', nota(`Según el DANE: ${x.periodo}. En total la economía ${x.pib >= 0 ? 'creció' : 'cayó'} ${pct(x.pib)}.`),
      barras(x.filas.map(([n, v, d]) => ({n, d, v, t: porc(v)})), {cero: true}), fuentes([x.fuentes[0]])),
    bloque('Comercio, turismo y empleo', datosFila(x.extra.map(e => [e.nombre, e.cifra, `${may(e.pie)}. ${e.nota}`])),
      h('h3', {class: 'grupo-t'}, 'Lo que Colombia vende y compra'), tablaMercado(x.materias.map(([k, n, por]) => filaMk(n, k, por)))),
    fuentes([...c.fuentes, ...x.fuentes.slice(1)])];
}
function dolar() {
  const d = C.dolar, x = M.dolar, conAnio = f => `${media(f)} de ${aFecha(f).getFullYear()}`;
  const voz = v => h('div', {class: 'voz'}, h('div', {}, h('h3', {}, v.quien), h('p', {class: 'cargo'}, v.cargo)),
    h('div', {}, h('p', {class: 'claro'}, v.claro), h('p', {}, v.pesa),
      mas(v.cita ? 'La frase y la fuente' : 'La fuente', v.cita ? h('blockquote', {}, v.cita) : null, v.busca ? h('p', {}, h('strong', {}, 'Al abrirla: '), v.busca) : null, h('p', {}, enlace(v.url, 'Abrir la fuente')))));
  return [
    h('h1', {}, `El dólar ${mueve(x.per)} ${pct(x.per)} y quedó en `, resalta(num(x.hoy) + ' pesos')),
    h('p', {class: 'sub'}, d.bajada),
    datosFila([['En la semana', porc(x.per)], ['En un mes', porc(x.mes)], ['En un año', porc(x.ano), `entre ${num(x.min[1])} (${conAnio(x.min[0])}) y ${num(x.max[1])} (${conAnio(x.max[0])})`]]),
    bloque('Por qué se movió', d.causas.map(c => causa(c, null, true))),
    bloque('Cómo se ha movido el precio', grafica({title: 'Precio del dólar', name: 'El dólar', versus: comparables('dolar'), long: {fechas: M.weeks.map(p => p[0]), series: [{nombre: '', valores: M.weeks.map(p => p[1]), color: 'var(--sube)'}]}, fechas: M.trm.map(p => p[0]), banda: [D.desde, D.hasta], fmtX: mesAnio, fmtEje: v => num(v), fmt: v => num(v) + ' pesos',
      series: [{nombre: '', valores: M.trm.map(p => p[1]), color: 'var(--sube)'}], descripcion: 'Precio del dólar en pesos en los últimos doce meses. Usa las flechas para recorrer los días.'}), fuentes([['TRM en datos.gov.co', 'https://www.datos.gov.co/d/32sa-8pi3']])),
    bloque('Qué puede moverlo', fuerzas(d.abajo, d.arriba), nota('Son las fuerzas que suelen moverlo; no todas pesaron esta semana.')),
    bloque('Qué esperan', nota('Los pronósticos no coinciden. Sirven para ver el rango posible, no para apostarle a una cifra.'), rangos(d.rangos, x.hoy)),
    bloque('Qué dicen del dólar', d.voces.slice(0, 2).map(voz), d.voces.length > 2 ? mas(`Ver ${d.voces.length - 2} voces más`, d.voces.slice(2).map(voz)) : null)];
}
function mercados() {
  const tnx = mk('^TNX'), vix = mk('^VIX'), antes = x => x.v / (1 + x.per / 100), us = C.eeuu;
  const tasas = [['Tasa de la FED', us.fed, us.fed_nota],
    tnx ? ['Bono de EE. UU. a 10 años', num(tnx.v, 2) + ' %', `Antes, ${num(antes(tnx), 2)} %. Cuando sube, las acciones suelen sufrir.`] : null,
    vix ? ['Índice de nerviosismo (VIX)', num(vix.v, 1), `Antes, ${num(antes(vix), 1)}. Por debajo de 20 es calma relativa.`] : null].filter(Boolean);
  return [
    titular(C.titular_mercados),
    bloque('Esta semana y en el año', tablaMercado([filaDolar(), filaMk('Bolsa de Colombia (Colcap)', 'ICOLCAP.CL', mk('ICOLCAP.CL')?.index_source ? ['Cifra del índice MSCI Colcap. Fuente: ', h('a', {href: mk('ICOLCAP.CL').index_source[1], target: '_blank', rel: 'noopener'}, mk('ICOLCAP.CL').index_source[0])] : 'Es el ETF que lo copia; el índice puede cerrar distinto.'), filaMk('S&P 500', '^GSPC', 'Las 500 empresas grandes de EE. UU.'),
      filaMk('Nasdaq', '^IXIC', 'Muchas son de tecnología.'), filaMk('Chips', '^SOX'), filaMk('Bitcoin', 'BTC-USD'), filaMk('Petróleo Brent', 'BZ=F'), filaMk('Oro', 'GC=F'), filaMk('Café', 'KC=F')]),
      nota(`Precios: Yahoo Finance al ${media(D.hasta)}. Dólar: TRM oficial.`)),
    bloque('Por qué se movió', C.bolsas.causas.map(c => causa(c))),
    colombianStocks(),
    sectoresBolsa(),
    bloque('Estados Unidos: tasas y nerviosismo', h('table', {}, h('tbody', {}, tasas.map(([n, v, x]) => h('tr', {}, h('td', {}, n, h('span', {class: 'te-toca'}, x)), h('td', {class: 'n'}, h('strong', {}, v)))))), fuentes(us.fuentes)),
    oro()];
}
function bolsillo() {
  const c = C.colombia, b = C.bolsillo;
  return [
    titular(b.titular), h('p', {class: 'sub'}, b.bajada),
    b.partes.map(p => bloque(p.titulo, p.puntos.map(q => h('article', {class: 'causa'}, h('h3', {}, q.titulo), h('p', {}, rico(q.texto)))), p.fuentes ? fuentes(p.fuentes) : null)),
    bloque('Lo que te pagan y lo que te cobran', h('div', {'data-punto': 'tasas', tabindex: -1}, h('div', {class: 'claves'}, h('span', {}, h('i', {style: '--c:var(--sube)'}), 'te pagan'), h('span', {}, h('i', {style: '--c:var(--baja)'}), 'te cobran'), h('span', {}, `línea punteada: inflación ${num(c.inflacion, 1)} %`)),
      barras(c.tasas.map(([n, v, t]) => ({n, v, t: num(v, 1) + ' %', c: t === 'paga' ? 'var(--sube)' : 'var(--baja)'})), {linea: c.inflacion, tope: Math.max(...c.tasas.map(f => f[1])) * 1.05}),
      nota('Tasas anuales promedio de los bancos. Si un ahorro paga menos que la inflación, tu plata pierde poder de compra.'), fuentes(c.fuentes.slice(0, 2))))];
}
function agenda() {
  const hoy = aFecha(C.escrito);
  const dia = x => { const m = M3.indexOf(x.m), f = new Date(hoy.getFullYear(), m, parseInt(x.d, 10)); if (hoy - f > 180 * 864e5) f.setFullYear(f.getFullYear() + 1); return m < 0 ? null : f; };
  const cerca = AGENDA.filter(x => { const f = dia(x); return f && f - hoy <= 7 * 864e5; }), lejos = AGENDA.filter(x => !cerca.includes(x));
  return [h('h1', {}, 'Qué viene en ', resalta('las próximas semanas')), h('p', {class: 'sub'}, 'Algunas fechas están por confirmar; lo indicamos en cada una.'),
    cerca.length ? bloque('En los próximos siete días', citas(cerca)) : null,
    lejos.length ? bloque(cerca.length ? 'Más adelante' : 'Próximas fechas', citas(lejos)) : null,
    dividends()];
}
function pie() {
  return [
    h('footer', {}, signature(), h('p', {}, `Precios de Yahoo Finance al ${media(D.hasta)}. Dólar: TRM publicada en datos.gov.co. Noticias actualizadas al ${media(C.escrito)}, cada una con su fuente.`),
      h('p', {}, 'Es información general y no reemplaza a un asesor financiero o tributario.'))];
}
/* El dólar frente al oro, y al revés, en pesos. Para lo demás está «Haz la cuenta». */
function comparables(id) {
  const gold = M.scenarios.find(a => a.id === 'GC=F'), rate = vigente(M.trm);
  const weekly = gold && gold.long ? M.weeks.map(([d, v], i) => [d, gold.long[i], v]).filter(p => p[1] !== null).map(([d, x, v]) => [d, x * v]) : null;
  return [{id: 'dolar', nombre: 'El dólar', corto: M.trm, largo: M.weeks}, {id: 'oro', nombre: 'El oro', corto: M.oro.map(([f, v]) => [f, v * rate(f)]), largo: weekly}]
    .filter(x => x.id !== id && x.corto.length > 1);
}
function oro() {
  const o = C.oro, serie = M.oro, ONZA = 31.1035;
  if (!o || !serie.length) return null;
  const trm = f => { let v = M.trm[0][1]; for (const [d, x] of M.trm) { if (d > f) break; v = x; } return v; };
  const enPesos = serie.map(([f, v]) => [f, v * trm(f) / ONZA]);
  const ultimo = serie[serie.length - 1][1], gramo = enPesos[enPesos.length - 1][1];
  const tope = serie.reduce((a, b) => b[1] > a[1] ? b : a);
  let caja = null;
  const op = {title: 'Precio del oro', name: 'El oro', versus: comparables('oro'), fechas: serie.map(x => x[0]), banda: [D.desde, D.hasta]};
  const poner = moneda => {
    const pesos = moneda === 'cop', datos = pesos ? enPesos : serie;
    const gold = M.scenarios.find(a => a.id === 'GC=F');
    const weekly = (gold ? M.weeks : []).map(([d, rate], i) => [d, gold.long[i], rate]).filter(p => p[1] !== null);
    Object.assign(op, {series: [{nombre: '', valores: datos.map(x => x[1]), color: 'var(--oro)'}],
      pesos: pesos ? null : enPesos.map(x => x[1]),
      long: weekly.length ? {fechas: weekly.map(p => p[0]), pesos: pesos ? null : weekly.map(p => p[1] * p[2] / ONZA),
        series: [{nombre: '', valores: weekly.map(p => pesos ? p[1] * p[2] / ONZA : p[1]), color: 'var(--oro)'}]} : null,
      fmtEje: v => pesos ? num(v / 1000) + ' mil' : num(v), fmt: v => pesos ? `${plata(v)} el gramo` : `US$ ${num(v)} la onza`,
      descripcion: `Precio del oro en ${pesos ? 'pesos por gramo' : 'dólares por onza'} en el último año. Usa las flechas para recorrer los días.`});
    caja?.redraw();
  };
  poner('usd');
  caja = grafica(op);
  return bloque('Oro', nota('Suele subir cuando los inversionistas buscan refugio y bajar cuando las tasas pagan más.'),
    datosFila([['Una onza (31 gramos)', 'US$ ' + num(ultimo), 'contrato de futuros'], ['Un gramo en pesos', plata(gramo), 'con la TRM, sin costos de compra'],
      [`En ${ANIO}`, porc(desdeEnero(serie)), `en pesos ${porc(desdeEnero(enPesos))}`], ['Desde su máximo del año', porc((ultimo / tope[1] - 1) * 100), 'el ' + media(tope[0])]]),
    h('p', {class: 'te'}, h('strong', {}, 'Ten en cuenta: '), 'no paga intereses ni dividendos, y comprarlo tiene costos.'),
    carpeta('El oro, a fondo', 'Por qué se movió, cómo venía y qué esperan.',
      h('h3', {class: 'grupo-t'}, 'Por qué se movió'), o.semana ? causa({...o.semana}, o.semana.titulo, true) : null, h('p', {}, o.ano),
      h('h3', {class: 'grupo-t'}, 'Cómo se ha movido el precio'),
      segmento('Moneda de la gráfica', [['usd', 'En dólares'], ['cop', 'En pesos']], 'usd', poner), h('div', {class: 'aire'}, caja),
      nota('En Colombia cuenta la de pesos: junta lo que hizo el oro y lo que hizo el dólar.'),
      h('h3', {class: 'grupo-t'}, 'Qué puede moverlo'), fuerzas(o.abajo, o.arriba),
      h('h3', {class: 'grupo-t'}, 'Qué esperan'), nota('Son pronósticos: no coinciden y pueden fallar.'), h('table', {}, h('tbody', {}, o.esperan.map(([q, x]) => h('tr', {}, h('td', {}, h('strong', {}, q), h('span', {class: 'te-toca'}, x)))))),
      fuentes(o.fuentes)));
}
function sectoresBolsa() {
  if (!M.sectores.length) return null;
  const caja = h('div', {class: 'anchas'});
  const poner = lugar => {
    const filas = [...M.sectores].sort((p, q) => q[lugar].per - p[lugar].per);
    caja.replaceChildren(barras(filas.map(f => ({n: f.nombre, d: `en ${ANIO} ${porc(f[lugar].ano)}`,
      v: f[lugar].per, t: porc(f[lugar].per), clase: Math.abs(f[lugar].per) < .05 ? 'igual' : null})), {cero: true}));
  };
  poner('mundo');
  return bloque('Sectores en bolsa', nota('Cuánto cambió en la semana el valor en bolsa de las empresas de cada sector. No mide lo que produjeron, así que no se compara con las cifras del DANE.'),
      segmento('Qué bolsas', [['mundo', 'Todo el mundo'], ['eeuu', 'Solo Estados Unidos']], 'mundo', poner), caja,
      nota(`«Todo el mundo» ya incluye a Estados Unidos, que pesa mucho. Fondos que agrupan cada sector (iShares y SPDR), en dólares, al ${media(D.hasta)}; precios de Yahoo Finance.`));
}

/* ---------------------------------------------------------------- orden de lectura */
const PARTES = [['resumen', 'Resumen'], ['contexto', 'Qué pasó'], ['ti', 'Para ti']];
const PANTALLAS = [
  {id: 'resumen', parte: 'resumen', corto: 'Esta semana', hacer: inicio},
  {id: 'noticias', parte: 'contexto', corto: 'Noticias', hacer: noticias},
  {id: 'colombia', parte: 'contexto', corto: 'Colombia', hacer: colombia},
  {id: 'dolar', parte: 'contexto', corto: 'El dólar', hacer: dolar},
  {id: 'mercado', parte: 'contexto', corto: 'Mercados', hacer: mercados},
  {id: 'bolsillo', parte: 'ti', corto: 'En tu bolsillo', hacer: bolsillo},
  {id: 'agenda', parte: 'ti', corto: 'Lo que viene', hacer: agenda},
  {id: 'simulator', parte: 'ti', corto: 'Haz la cuenta', hacer: () => [simulator(), pie()]}
];

const main = document.getElementById('contenido');
PANTALLAS.forEach((p, i) => {
  const antes = PANTALLAS[i - 1], luego = PANTALLAS[i + 1] || PANTALLAS[0];
  p.caja = h('article', {class: 'pantalla', 'data-id': p.id}, h('p', {class: 'ubicacion'}, `${PARTES.find(x => x[0] === p.parte)[1]} · ${p.corto}`), p.hacer(),
    h('nav', {class: 'paso', 'aria-label': 'Seguir leyendo'},
      antes ? h('a', {class: 'antes', href: '#' + antes.id}, icono('antes'), antes.corto) : h('span'),
      h('a', {class: 'luego ladrillo', href: '#' + luego.id}, h('span', {}, h('span', {}, i === PANTALLAS.length - 1 ? 'Volver al principio' : 'Siguiente'), h('b', {}, luego.corto)), icono('luego'))));
  p.caja.querySelector('h1').tabIndex = -1;
  main.append(p.caja);
});

/* ---------------------------------------------------------------- términos que se explican donde aparecen */
const terminos = [...Object.entries(C.terminos || {})];
const defs = document.getElementById('defs');
terminos.forEach(([t, texto], i) => defs.append(h('div', {id: 'def-' + i, popover: '', class: 'flota'}, h('b', {}, t), rico(texto))));
Object.entries(VEREDICTO).forEach(([k, [t, texto]]) => defs.append(h('div', {id: 'sello-' + k, popover: '', class: 'flota'}, h('b', {}, t), texto)));
for (const p of PANTALLAS) {
  const usados = new Set();
  const nodos = [], w = document.createTreeWalker(p.caja, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) if (w.currentNode.parentElement.closest('p, li, td, blockquote, .causa') && !w.currentNode.parentElement.closest('a, button, h1, h2, h3, summary, nav, label, .sello')) nodos.push(w.currentNode);
  // primero lo que se ve: la explicación no puede quedar escondida en un «Ver más»
  nodos.sort((a, b) => !!a.parentElement.closest('details') - !!b.parentElement.closest('details'));
  for (let nodo of nodos) {
    for (let i = 0; i < terminos.length; i++) {
      if (usados.has(i)) continue;
      const clave = terminos[i][0];
      const m = new RegExp(`(?<![\\p{L}\\d])${clave.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\d])`, clave === clave.toUpperCase() ? 'u' : 'iu').exec(nodo.data);
      if (!m) continue;
      usados.add(i);
      const medio = nodo.splitText(m.index), cola = medio.splitText(m[0].length);
      medio.replaceWith(h('button', {class: 'def', type: 'button', popovertarget: 'def-' + i}, medio.data));
      nodo = cola;
    }
  }
}
let origen = null;
document.addEventListener('click', e => { const b = e.target.closest('[popovertarget]'); if (b) origen = b.getBoundingClientRect(); }, true);
for (const pop of document.querySelectorAll('.flota')) pop.addEventListener('toggle', e => {
  if (e.newState !== 'open' || !origen) return;
  pop.style.left = acotar(origen.left, 12, innerWidth - pop.offsetWidth - 12) + 'px';
  pop.style.top = (origen.bottom + pop.offsetHeight + 16 > innerHeight ? Math.max(12, origen.top - pop.offsetHeight - 8) : origen.bottom + 8) + 'px';
});

/* ---------------------------------------------------------------- lectura corta o completa */
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const leerO = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const controlesLectura = [];
function lectura(modo) {
  for (const d of document.querySelectorAll('details.mas')) d.open = modo === 'completa';
  for (const c of controlesLectura) [...c.children].forEach((b, i) => b.setAttribute('aria-pressed', String((i === 1) === (modo === 'completa'))));
  guardar('semana-lectura', modo);
  pintar();
}
function controlLectura() {
  const c = segmento('Cuánto se ve', [['corta', 'Corta'], ['completa', 'Completa']], 'corta', v => lectura(v));
  controlesLectura.push(c);
  return h('div', {class: 'lectura'}, 'Lectura', c);
}

/* ---------------------------------------------------------------- color: oscuro o claro */
const controlesColor = [];
document.addEventListener('color', () => { for (const c of controlesColor) [...c.children].forEach((b, i) => b.setAttribute('aria-pressed', String((i === 1) === (colorPagina.actual() === 'claro')))); });
function controlColor() {
  const c = segmento('Color de la página', [['oscuro', 'Oscuro'], ['claro', 'Claro']], colorPagina.actual(), v => colorPagina.poner(v));
  controlesColor.push(c);
  return h('div', {class: 'lectura'}, 'Color', c);
}

/* ---------------------------------------------------------------- navegación */
const vistas = new Set();
const tope = document.getElementById('tope'), indice = document.getElementById('indice'), barra = document.getElementById('barra'), mapa = document.getElementById('mapa');
const marca = () => h('div', {class: 'marca'}, 'La semana', h('small', {}, `${aFecha(D.desde).getMonth() === aFecha(D.hasta).getMonth() ? aFecha(D.desde).getDate() : media(D.desde)} al ${media(D.hasta)}`));
const lista = clase => h('ul', {class: 'lista'}, PARTES.filter(([id]) => PANTALLAS.some(p => p.parte === id)).map(([id, nombre]) => h('li', {class: id === 'resumen' ? 'resumen' : ({1: 'una', 2: '', 4: ''})[PANTALLAS.filter(p => p.parte === id).length] ?? 'de-tres'}, id === 'resumen' ? '' : h('span', {class: 'parte'}, nombre),
  h('ul', {class: 'sublista'}, PANTALLAS.filter(p => p.parte === id).map(p => h('li', {}, h('a', {class: clase || '', href: '#' + p.id, 'data-id': p.id}, h('i', {'aria-hidden': 'true'}), p.corto)))))));
const avance = h('div', {class: 'tres', 'aria-hidden': 'true'});
/* Solo en internet hay portada con las otras semanas; en el archivo suelto ese enlace no llevaría a nada. */
const otros = texto => location.protocol.startsWith('http') ? h('a', {class: 'otros ladrillo', href: D.home || '../'}, icono('antes'), texto) : '';
const OTROS = ['Ver otras semanas', 'Otras semanas'];
const ajustes = () => h('div', {class: 'ajustes'}, controlLectura(), controlColor());
tope.append(marca(), otros(OTROS[1]), avance);
indice.append(marca(), otros(OTROS[0]), lista(), ajustes());
mapa.append(h('div', {class: 'cabeza'}, h('h2', {}, 'Índice'), h('button', {type: 'button', popovertarget: 'mapa', popovertargetaction: 'hide', 'aria-label': 'Cerrar el índice'}, icono('cerrar'))), lista('ladrillo'), ajustes());
mapa.addEventListener('click', e => { if (e.target.closest('a')) mapa.hidePopover(); });
mapa.addEventListener('toggle', e => { if (e.newState === 'open') mapa.querySelector('[aria-current]').scrollIntoView({block: 'nearest'}); });

/* Que no se pierda el lugar. Cada paso del historial recuerda por dónde ibas, y al saltar por un enlace del texto
   (no por el índice ni por «Siguiente») aparece «Volver a…». #pantalla/punto lleva a una noticia concreta. */
history.scrollRestoration = 'manual';
let espera, salto = null;
const anotar = () => { clearTimeout(espera); try { history.replaceState({y: scrollY}, ''); } catch (e) {} };
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (a) { anotar(); salto = main.contains(a) && !a.closest('.paso') ? actual : null; }
}, true);
const volver = h('button', {type: 'button', class: 'volver'});
volver.addEventListener('click', () => history.back());

let actual = 0;
function ir(primera) {
  const [id, punto] = location.hash.slice(1).split('/');
  if (id === 'contenido') return;
  const i = Math.max(0, PANTALLAS.findIndex(p => p.id === id)), p = PANTALLAS[i];
  actual = i;
  vistas.add(p.id);
  document.querySelectorAll('[popover]:popover-open').forEach(x => x.hidePopover());
  ocultarTip();
  for (const x of PANTALLAS) x.caja.hidden = x !== p;
  avance.replaceChildren(...PANTALLAS.map((x, j) => h('i', {class: [x === p ? 'aqui' : vistas.has(x.id) ? 'visto' : '', j && PANTALLAS[j - 1].parte !== x.parte ? 'corte' : ''].join(' ')})));
  for (const a of document.querySelectorAll('.lista a')) {
    a.classList.toggle('visto', vistas.has(a.dataset.id));
    if (a.dataset.id === p.id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  }
  const antes = PANTALLAS[i - 1], luego = PANTALLAS[i + 1] || PANTALLAS[0];
  barra.replaceChildren(
    h('button', {class: 'ladrillo', type: 'button', popovertarget: 'mapa'}, 'Índice', h('small', {}, `${i + 1} de ${PANTALLAS.length}`)),
    antes ? h('a', {class: 'antes ladrillo', href: '#' + antes.id, 'aria-label': 'Anterior: ' + antes.corto}, icono('antes')) : '',
    h('a', {class: 'luego ladrillo', href: '#' + luego.id}, h('span', {}, luego.corto), icono('luego')));
  if (!primera) { p.caja.classList.remove('entra'); void p.caja.offsetWidth; p.caja.classList.add('entra'); }
  pintar();
  document.querySelector('.llegada')?.classList.remove('llegada');
  const meta = punto ? p.caja.querySelector(`[data-punto="${CSS.escape(punto)}"]`) : null, y = history.state ? history.state.y : null;
  volver.remove();
  if (salto !== null && PANTALLAS[salto] !== p) {
    volver.replaceChildren(icono('antes'), 'Volver a ' + PANTALLAS[salto].corto);
    if (meta) meta.lastElementChild.append(volver); else p.caja.querySelector('.ubicacion').after(volver);
  }
  salto = null;
  if (meta) meta.classList.add('llegada');
  if (typeof y === 'number') scrollTo(0, y); else if (meta) meta.scrollIntoView(); else scrollTo(0, 0);
  if (!primera) (meta || p.caja.querySelector('h1')).focus({preventScroll: true});
}
function pintar() { for (const d of dibujos) if (d.caja.clientWidth) d.pintar(); }
addEventListener('hashchange', () => { document.querySelector('dialog[open]')?.close(); ir(false); });
addEventListener('keydown', e => {
  if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.target.closest('input, select, svg') || document.querySelector('[popover]:popover-open, dialog[open]')) return;
  const p = PANTALLAS[actual + (e.key === 'ArrowRight' ? 1 : -1)];
  if (p) { anotar(); location.hash = p.id; }
});
let ajuste;
addEventListener('resize', () => { clearTimeout(ajuste); ajuste = setTimeout(pintar, 120); });
addEventListener('scroll', () => { ocultarTip(); clearTimeout(espera); espera = setTimeout(anotar, 200); }, {passive: true});
document.addEventListener('toggle', e => { if (e.target.tagName === 'DETAILS' && e.target.open) pintar(); }, true);

ir(true);
if (leerO('semana-lectura') === 'completa') lectura('completa');
})();
