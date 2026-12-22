const botones = [...document.getElementById('color').children];
const pinta = () => botones.forEach((b, i) => b.setAttribute('aria-pressed', String((i === 1) === (colorPagina.actual() === 'claro'))));
botones.forEach((b, i) => b.addEventListener('click', () => colorPagina.poner(i ? 'claro' : 'oscuro')));
document.addEventListener('color', pinta);
pinta();

/* el menú muestra el reporte elegido; los demás quedan en la lista de abajo */
const elige = document.getElementById('elige');
const mostrar = () => {
  for (const x of document.querySelectorAll('.primero')) x.hidden = x.dataset.id !== elige.value;
  for (const x of document.querySelectorAll('.otros > ul > li')) x.hidden = x.dataset.id === elige.value;
};
elige.addEventListener('change', mostrar);
addEventListener('pageshow', mostrar);
mostrar();
