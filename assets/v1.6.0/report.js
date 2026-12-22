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
function grafica(o) {
  const caja = h('div');
  dibujos.push({caja, pintar: () => linea(caja, o)});
  return caja;
}
function linea(caja, o) {
  const W = Math.max(caja.clientWidth, 220), alto = o.alto || 220, P = {izq: 50, der: 10, arr: 10, aba: 26};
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
  const cruz = s('line', {y1: P.arr, y2: P.arr + altoU, style: 'stroke:var(--suave);display:none'});
  g.append(cruz);
  let actual = n - 1;
  const ir = (i, cx, cy) => {
    actual = i;
    cruz.setAttribute('x1', X(i)); cruz.setAttribute('x2', X(i)); cruz.style.display = '';
    mostrarTip(cx, cy, [media(o.fechas[i]), ...o.series.map(q => `${o.fmt(q.valores[i])} ${q.nombre}`)]);
  };
  const salir = () => { cruz.style.display = 'none'; ocultarTip(); };
  g.addEventListener('pointermove', e => {
    const b = g.getBoundingClientRect(), px = (e.clientX - b.left) * W / b.width;
    let mejor = 0;
    for (let i = 1; i < n; i++) if (Math.abs(X(i) - px) < Math.abs(X(mejor) - px)) mejor = i;
    ir(mejor, e.clientX, e.clientY);
  });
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
  return h('ul', {class: 'citas'}, lista.map(x => h('li', {},
    h('div', {class: 'dia ladrillo'}, h('b', {}, x.d), h('span', {}, x.m)),
    h('div', {}, h('h3', {}, x.titulo), h('p', {}, x.mira), h('p', {class: 'nota'}, 'Fecha ' + x.seguro + '. ', x.url ? enlace(x.url, 'Ver la fuente') : null)))));
}
const NOTICIAS = C.noticias, AGENDA = C.agenda;
const porFecha = (a, b) => b.fecha.localeCompare(a.fecha);
function noticia(n, modo) {
  const detalle = () => [h('ul', {class: 'texto'}, n.mas.map(x => h('li', {}, x))),
    nota('Fuente: ', n.fuentes.map(([f, u], i) => [i ? ' · ' : '', enlace(u, f)]), n.oficial ? ' (oficial)' : ' (prensa)')];
  if (modo === 'titular') return h('details', {class: 'mas titular'},
    h('summary', {}, h('span', {class: 'cuando'}, corta(n.fecha)), h('span', {class: 't'}, n.titulo), h('span', {class: 'etiquetas'}, h('i', {}, n.ambito === 'colombia' ? 'Colombia' : 'Mundo'))),
    h('p', {}, n.corto), significa(n.te), detalle());
  return h('article', {class: 'noticia'}, h('div', {class: 'cuando'}, corta(n.fecha)),
    h('div', {}, h('h3', {}, n.titulo), h('p', {}, n.corto), significa(n.te), mas('Ver más', detalle())));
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

  /* cifra */
  const amount = h('input', {id: 'sim-amount', type: 'text', inputmode: 'numeric', autocomplete: 'off', value: num(1000000)});
  const money = () => Number(amount.value.replace(/\D/g, ''));
  const quick = [[100000, '$100.000'], [1000000, '$1 millón'], [5000000, '$5 millones'], [20000000, '$20 millones']]
    .map(([v, t]) => { const b = h('button', {type: 'button'}, t); b.value = v; b.addEventListener('click', () => { amount.value = num(v); update(); }); return b; });

  /* en qué: un botón que abre una lista con buscador */
  const trigger = h('button', {type: 'button', class: 'sim-trigger', 'aria-expanded': 'false', 'aria-controls': 'sim-picker', 'aria-describedby': 'sim-in'});
  const search = h('input', {id: 'sim-search', type: 'search', autocomplete: 'off', placeholder: 'Ecopetrol, Apple, oro…', 'aria-label': 'Buscar'});
  const chips = groups.map(g => { const b = h('button', {type: 'button'}, g); b.addEventListener('click', () => { group = g; search.value = ''; list(); }); return b; });
  const found = h('div', {class: 'sim-list'});
  const close = h('button', {type: 'button', class: 'sim-close'}, 'Cerrar sin cambiar');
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
      ? [h('p', {class: 'sim-col'}, h('span', {}, q ? 'Resultados' : group), h('span', {}, 'Esta semana')), ...rows.map(row)]
      : [h('p', {}, `No tenemos «${search.value.trim()}». Prueba con el nombre de la empresa o mira las categorías.`)]));
  }
  function show(open) {
    picker.hidden = !open; calc.hidden = open; trigger.setAttribute('aria-expanded', String(open));
    if (open) {
      search.value = ''; group = chosen.group; list();
      // en pantallas táctiles no se abre el teclado sin pedirlo: taparía la lista
      (matchMedia('(pointer: fine)').matches ? search : chips[groups.indexOf(group)]).focus({preventScroll: true});
    } else {
      trigger.focus({preventScroll: true}); trigger.scrollIntoView({block: 'nearest'});
    }
  }
  trigger.addEventListener('click', () => show(picker.hidden));
  close.addEventListener('click', () => show(false));
  search.addEventListener('input', list);
  search.addEventListener('keydown', e => { if (e.key === 'Enter') found.querySelector('button')?.click(); });
  picker.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); show(false); } });

  /* cuánto cambia */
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
  const presets = h('div', {class: 'sim-chips', role: 'group', 'aria-label': 'Ejemplos'});
  const presetNote = h('p', {class: 'nota'});
  const result = h('div', {class: 'sim-result', 'aria-live': 'polite', 'aria-atomic': 'true'});
  const calc = h('div', {class: 'sim-calc'}, result, h('div', {class: 'sim-field'}, h('span', {class: 'sim-label'}, 'Prueba con lo que ya pasó'), presets, presetNote), price.box, fx.box);

  let options = [];
  function update() {
    const start = money(), p = price.paint(), moved = fx.paint(), d = chosen.usd ? moved : 0;
    const end = start * (1 + p / 100) * (1 + d / 100), diff = Math.round(end - start);
    quick.forEach(b => b.setAttribute('aria-pressed', String(Number(b.value) === start)));
    options.forEach(o => o.button.setAttribute('aria-pressed', String(Math.abs(o.price - p) < .05 && Math.abs(o.fx - d) < .05)));
    if (!start) return result.replaceChildren(h('p', {}, 'Escribe arriba cuánto tienes para hacer la cuenta.'));
    const lines = [h('p', {class: 'sim-total'}, 'Quedarías con ', h('strong', {}, pesos(end))),
      h('p', {class: diff > 0 ? 'mas-v' : diff < 0 ? 'menos' : ''}, diff ? `${diff > 0 ? 'Ganas' : 'Pierdes'} ${pesos(Math.abs(diff))} (${porc((end / start - 1) * 100)})` : 'Igual que al empezar.')];
    if (chosen.usd && p * d < 0 && diff) lines.push(h('p', {class: 'nota'}, `El precio en dólares ${mueve(p)} y el dólar ${mueve(d)}. Juntando los dos, en pesos ${diff < 0 ? 'pierdes' : 'ganas'}.`));
    if (diff < 0 && end > 0) lines.push(h('p', {class: 'nota'}, `Para volver a ${pesos(start)} tendría que subir ${pct((start / end - 1) * 100)}.`));
    result.replaceChildren(...lines);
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
    options = [['Esta semana', a.week, a.usd && dollar ? dollar.week : 0], ['Su peor semana', a.worst, 0], ['Su mejor semana', a.best, 0]]
      .filter(o => o[1] !== null).map(([name, p, d]) => {
        const button = h('button', {type: 'button'}, name, h('span', {}, porc(p)));
        button.addEventListener('click', () => set(tenth(p), tenth(d)));
        return {button, price: tenth(p), fx: tenth(d)};
      });
    presets.replaceChildren(...options.map(o => o.button));
    presetNote.textContent = a.worst === null ? 'No hay un año completo de precios para comparar.'
      : `Peor y mejor semana del último año${a.usd ? ', sin contar el dólar' : ''}.`;
    set(options[0].price, options[0].fx);
  }
  amount.addEventListener('input', () => { const n = money(); amount.value = n ? num(Math.min(n, 1e12)) : ''; update(); });
  pick(chosen);
  return [
    h('h1', {}, '¿Cuánto ', resalta('te quedaría?')),
    h('p', {class: 'sub'}, 'Pon cuánto tienes, elige en qué y mira cuánto quedaría. Es una cuenta, no un pronóstico.'),
    h('div', {class: 'sim'},
      h('div', {class: 'sim-field'}, h('label', {for: 'sim-amount'}, 'Tengo (en pesos)'), amount, h('div', {class: 'sim-chips', role: 'group', 'aria-label': 'Cifras de ejemplo'}, quick)),
      h('div', {class: 'sim-field'}, h('span', {class: 'sim-label', id: 'sim-in'}, 'En'), trigger),
      picker, calc),
    nota('No incluye comisiones, impuestos ni dividendos. Lo que escribes no se guarda ni se envía. Precios de Yahoo Finance y TRM oficial.')];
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
    bloque('Las noticias de la semana', C.importantes.map(id => NOTICIAS.find(n => n.id === id)).sort(porFecha).map(n => noticia(n, 'titular')),
      h('p', {}, h('a', {href: '#noticias'}, 'Ver todas las noticias'))),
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
    bloque('Tasas e inflación', datosFila(c.datos.map(d => [d.nombre, d.cifra, `${may(d.pie)}. ${d.nota}`]))),
    bloque('Cuánto produjo cada sector', nota(`Según el DANE: ${x.periodo}. En total la economía ${x.pib >= 0 ? 'creció' : 'cayó'} ${pct(x.pib)}.`),
      barras(x.filas.map(([n, v, d]) => ({n, d, v, t: porc(v)})), {cero: true}), fuentes([x.fuentes[0]])),
    bloque('Las cuentas del país', c.cuentas.map(q => h('article', {class: 'causa'}, h('h3', {}, `${q.nombre}: ${q.cifra}`), h('p', {}, q.texto), significa(q.toca)))),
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
    bloque('Precio en el último año', grafica({fechas: M.trm.map(p => p[0]), banda: [D.desde, D.hasta], fmtX: mesAnio, fmtEje: v => num(v), fmt: v => num(v) + ' pesos',
      series: [{nombre: '', valores: M.trm.map(p => p[1]), color: 'var(--sube)'}], descripcion: 'Precio del dólar en pesos en los últimos doce meses. Usa las flechas para recorrer los días.'}), fuentes([['TRM en datos.gov.co', 'https://www.datos.gov.co/d/32sa-8pi3']])),
    bloque('Por qué se movió', d.causas.map(c => causa(c, null, true))),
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
      filaMk('Nasdaq', '^IXIC', 'Muchas son de tecnología.'), filaMk('Chips', '^SOX'), filaMk('Bitcoin', 'BTC-USD'), filaMk('Petróleo Brent', 'BZ=F'), filaMk('Oro', 'GC=F')]),
      nota(`Precios: Yahoo Finance al ${media(D.hasta)}. Dólar: TRM oficial.`)),
    colombianStocks(),
    bloque('Por qué se movieron', C.bolsas.causas.map(c => causa(c))),
    sectoresBolsa(),
    bloque('Estados Unidos: tasas y nerviosismo', h('table', {}, h('tbody', {}, tasas.map(([n, v, x]) => h('tr', {}, h('td', {}, n, h('span', {class: 'te-toca'}, x)), h('td', {class: 'n'}, h('strong', {}, v)))))), fuentes(us.fuentes)),
    oro()];
}
function bolsillo() {
  const c = C.colombia, b = C.bolsillo;
  return [
    titular(b.titular), h('p', {class: 'sub'}, b.bajada),
    b.partes.map(p => bloque(p.titulo, p.puntos.map(q => h('article', {class: 'causa'}, h('h3', {}, q.titulo), h('p', {}, rico(q.texto)))), p.fuentes ? fuentes(p.fuentes) : null)),
    bloque('Lo que te pagan y lo que te cobran', h('div', {class: 'claves'}, h('span', {}, h('i', {style: '--c:var(--sube)'}), 'te pagan'), h('span', {}, h('i', {style: '--c:var(--baja)'}), 'te cobran'), h('span', {}, `línea punteada: inflación ${num(c.inflacion, 1)} %`)),
      barras(c.tasas.map(([n, v, t]) => ({n, v, t: num(v, 1) + ' %', c: t === 'paga' ? 'var(--sube)' : 'var(--baja)'})), {linea: c.inflacion, tope: Math.max(...c.tasas.map(f => f[1])) * 1.05}),
      nota('Tasas anuales promedio de los bancos. Si un ahorro paga menos que la inflación, tu plata pierde poder de compra.'), fuentes(c.fuentes.slice(0, 2)))];
}
function agenda() {
  return [h('h1', {}, 'Qué viene en ', resalta('las próximas semanas')), h('p', {class: 'sub'}, 'Algunas fechas están por confirmar; lo indicamos en cada una.'),
    bloque('Calendario', citas(AGENDA)),
    dividends(),
    h('footer', {}, signature(), h('p', {}, `Precios de Yahoo Finance al ${media(D.hasta)}. Dólar: TRM publicada en datos.gov.co. Noticias actualizadas al ${media(C.escrito)}, cada una con su fuente.`),
      h('p', {}, 'Es información general y no reemplaza a un asesor financiero o tributario.'))];
}
function oro() {
  const o = C.oro, serie = M.oro, ONZA = 31.1035;
  if (!o || !serie.length) return null;
  const trm = f => { let v = M.trm[0][1]; for (const [d, x] of M.trm) { if (d > f) break; v = x; } return v; };
  const enPesos = serie.map(([f, v]) => [f, v * trm(f) / ONZA]);
  const ultimo = serie[serie.length - 1][1], gramo = enPesos[enPesos.length - 1][1];
  const tope = serie.reduce((a, b) => b[1] > a[1] ? b : a);
  const caja = h('div');
  const op = {fechas: serie.map(x => x[0]), banda: [D.desde, D.hasta], fmtX: mesAnio};
  const poner = moneda => {
    const pesos = moneda === 'cop', datos = pesos ? enPesos : serie;
    Object.assign(op, {series: [{nombre: '', valores: datos.map(x => x[1]), color: 'var(--oro)'}],
      fmtEje: v => pesos ? num(v / 1000) + ' mil' : num(v), fmt: v => pesos ? `${plata(v)} el gramo` : `US$ ${num(v)} la onza`,
      descripcion: `Precio del oro en ${pesos ? 'pesos por gramo' : 'dólares por onza'} en el último año. Usa las flechas para recorrer los días.`});
    if (caja.clientWidth) linea(caja, op);
  };
  poner('usd');
  dibujos.push({caja, pintar: () => linea(caja, op)});
  return bloque('Oro', nota('Suele subir cuando los inversionistas buscan refugio y bajar cuando las tasas pagan más.'),
    datosFila([['Una onza (31 gramos)', 'US$ ' + num(ultimo), 'contrato de futuros'], ['Un gramo en pesos', plata(gramo), 'con la TRM, sin costos de compra'],
      [`En ${ANIO}`, porc(desdeEnero(serie)), `en pesos ${porc(desdeEnero(enPesos))}`], ['Desde su máximo del año', porc((ultimo / tope[1] - 1) * 100), 'el ' + media(tope[0])]]),
    h('p', {class: 'te'}, h('strong', {}, 'Ten en cuenta: '), 'no paga intereses ni dividendos, y comprarlo tiene costos.'),
    carpeta('El oro, a fondo', 'Precio de un año, por qué se movió y qué esperan.',
      h('h3', {class: 'grupo-t'}, 'Precio en el último año'),
      segmento('Moneda de la gráfica', [['usd', 'En dólares'], ['cop', 'En pesos']], 'usd', poner), h('div', {class: 'aire'}, caja),
      nota('En Colombia cuenta la de pesos: junta lo que hizo el oro y lo que hizo el dólar.'),
      h('h3', {class: 'grupo-t'}, 'Por qué se movió'), o.semana ? causa({...o.semana}, o.semana.titulo, true) : null, h('p', {}, o.ano),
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
  {id: 'simulator', parte: 'ti', corto: 'Haz la cuenta', hacer: simulator},
  {id: 'agenda', parte: 'ti', corto: 'Lo que viene', hacer: agenda}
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
const lista = clase => h('ul', {class: 'lista'}, PARTES.filter(([id]) => PANTALLAS.some(p => p.parte === id)).map(([id, nombre]) => h('li', {class: id === 'resumen' ? 'resumen' : PANTALLAS.filter(p => p.parte === id).length === 1 ? 'una' : ''}, id === 'resumen' ? '' : h('span', {class: 'parte'}, nombre),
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

let actual = 0;
function ir(primera) {
  const id = location.hash.slice(1);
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
  scrollTo(0, 0);
  pintar();
  if (!primera) p.caja.querySelector('h1').focus({preventScroll: true});
}
function pintar() { for (const d of dibujos) if (d.caja.clientWidth) d.pintar(); }
addEventListener('hashchange', () => ir(false));
addEventListener('keydown', e => {
  if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.target.closest('input, select, svg') || document.querySelector('[popover]:popover-open')) return;
  const p = PANTALLAS[actual + (e.key === 'ArrowRight' ? 1 : -1)];
  if (p) location.hash = p.id;
});
let espera;
addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(pintar, 120); });
addEventListener('scroll', ocultarTip, {passive: true});
document.addEventListener('toggle', e => { if (e.target.tagName === 'DETAILS' && e.target.open) pintar(); }, true);

ir(true);
if (leerO('semana-lectura') === 'completa') lectura('completa');
})();
