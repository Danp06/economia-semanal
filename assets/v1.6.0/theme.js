/* Oscuro o claro, igual en la portada y en todos los reportes. Va en <head> para que no parpadee.
   El color se guarda en el navegador y además viaja en el enlace: hay celulares y navegadores que no lo comparten entre páginas. */
(() => {
  const raiz = document.documentElement, CLAVE = 'reporte-color', vale = v => v === 'claro' || v === 'oscuro';
  const leer = () => { try { return localStorage.getItem(CLAVE); } catch (e) { return null; } };
  const actual = () => raiz.dataset.color || 'oscuro';
  const poner = modo => {
    if (modo === 'claro') raiz.dataset.color = 'claro'; else delete raiz.dataset.color;
    try { localStorage.setItem(CLAVE, modo); } catch (e) {}
    document.dispatchEvent(new Event('color'));
  };
  window.colorPagina = {actual, poner};
  const pedido = new URLSearchParams(location.search).get('color');
  if (vale(pedido)) {
    poner(pedido);
    try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
  } else if (vale(leer())) poner(leer());
  // al volver con «Atrás», o si se cambió en otra pestaña
  const alDia = () => { const v = leer(); if (vale(v) && v !== actual()) poner(v); };
  addEventListener('pageshow', e => { if (e.persisted) alDia(); });
  addEventListener('storage', e => { if (e.key === CLAVE) alDia(); });
  const llevar = e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || !(a.dataset.local || !/^(#|[a-z][a-z+.-]*:)/i.test(a.getAttribute('href')))) return;
    a.dataset.local = '1';
    a.search = '?color=' + actual();
  };
  for (const t of ['pointerdown', 'click']) addEventListener(t, llevar, true);
})();
