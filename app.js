{
const $ = id => document.getElementById(id);
const pesos = n => '$' + n.toLocaleString('es-MX');
const flor = (id, x, y, r, giro = 0) => `<use href="#f-${id}" x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${giro.toFixed(1)})"/>`;
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MAX = 24, ARMADO = 60;

/* Hora de la tienda, sin importar dónde esté quien visita. */
const partes = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', month: 'numeric', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(p => [p.type, p.value]));
const mes = +partes.month, minuto = +partes.hour * 60 + +partes.minute;

/* Armador de ramos */
const MEZCLAS = {
  'Porque sí': { rosa: 3, margarita: 4, lirio: 2, eucalipto: 3 },
  'Cumpleaños': { girasol: 3, dalia: 3, cempasuchil: 3, margarita: 4, lavanda: 3 },
  'Te quiero': { rosa: 7, anemona: 5, eucalipto: 4 },
  'Lo siento': { lirio: 4, margarita: 5, lavanda: 3, eucalipto: 2 },
};
const PAPELES = [['Kraft', '#c9a577', ''], ['Rosa', '#d08c99', '#b5717d'], ['Verde', '#86a083', '#6c8a6e'], ['Azul', '#86a3c2', '#688bad'], ['Lila', '#a694bd', '#8a77a2']];
let ramo = { rosa: 6, anemona: 4, margarita: 5, eucalipto: 4 }, papel = 0, ultimaCuenta = 0;
const cuenta = () => Object.values(ramo).reduce((a, b) => a + b, 0);
const total = () => cuenta() ? FLORES.reduce((s, f) => s + f.precio * (ramo[f.id] || 0), ARMADO) : 0;

const pintarRamo = () => {
  const bolsa = FLORES.flatMap(f => Array.from({ length: ramo[f.id] || 0 }, () => ({ f })));
  const cabezas = bolsa.filter(b => !b.f.rama), ramas = bolsa.filter(b => b.f.rama), cx = 505;
  const R = 60 * Math.sqrt(Math.max(cabezas.length, 2)), cy = 745 - R * .74;
  /* En cada lugar va la especie que tenga a sus iguales más lejos, para que no queden en bloques. */
  const resto = {}, pos = [];
  for (const b of cabezas) resto[b.f.id] = (resto[b.f.id] || 0) + 1;
  cabezas.forEach((_, i) => {
    const a = i * 2.39996 + .6, d = 60 * Math.sqrt(i + (cabezas.length > 1 ? .35 : 0)), x = cx + d * Math.cos(a), y = cy + d * Math.sin(a) * .84;
    const puntos = id => Math.min(210, ...pos.filter(p => p.f.id === id).map(p => Math.hypot(p.x - x, p.y - y))) / 210 + 1.6 * resto[id] / (cabezas.length - i);
    const id = Object.keys(resto).filter(k => resto[k]).sort((p, q) => puntos(q) - puntos(p))[0];
    resto[id]--; pos.push({ f: FLORES.find(f => f.id === id), x, y, d });
  });
  pos.sort((a, b) => b.d - a.d);
  const largo = 300 + R * 1.25;
  const verdes = ramas.map((b, i) => ({ ...b, g: ramas.length > 1 ? (i / (ramas.length - 1) * 2 - 1) * 46 : 24 }));
  const color = PAPELES[papel][2];
  /* Las flores de la orilla se inclinan un poco hacia afuera. */
  const cabeza = (p, i) => {
    const r = 92 * p.f.escala, k = Math.hypot(p.x - cx, p.y - cy), g = Math.atan2(p.y - cy, p.x - cx) * 57.3, giro = p.f.id === 'tulipan' ? (p.x - cx) * .11 : (i * 47) % 360;
    const luz = p.f.id === 'tulipan' ? `rotate(${giro.toFixed(1)})` : `rotate(${g.toFixed(1)}) scale(${(1 - .24 * Math.min(1, k / 300)).toFixed(3)} 1) rotate(${(giro - g).toFixed(1)})`;
    return `<g transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})"><ellipse cy="${(r * .16).toFixed(1)}" rx="${(r * 1.03).toFixed(1)}" ry="${(r * 1.02).toFixed(1)}" fill="url(#sombra)"/><use href="#f-${p.f.id}" x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" transform="${luz}"/></g>`;
  };
  $('flores').innerHTML = `<g fill="none" stroke="#33502f" stroke-width="13" stroke-linecap="round">${pos.map(p => `<path d="M${p.x.toFixed(1)} ${p.y.toFixed(1)}Q${(cx + (p.x - cx) * .35).toFixed(1)} 740 492 850"/>`).join('')}</g>
    ${verdes.map(p => { const h = largo * (p.f.id === 'lavanda' ? .94 : 1); return `<use href="#f-${p.f.id}" x="${-h / 2}" y="${-h}" width="${h}" height="${h}" transform="translate(${cx} 800) rotate(${p.g.toFixed(1)})"/>`; }).join('')}
    <g class="${bolsa.length > ultimaCuenta ? 'nueva' : ''}">${pos.map(cabeza).join('')}</g>`;
  $('tinte').setAttribute('fill', color || 'none');
  $('vacio').style.display = bolsa.length ? 'none' : '';
  ultimaCuenta = bolsa.length;
};

$('mezclas').innerHTML = Object.keys(MEZCLAS).map(m => `<button type="button" data-m="${m}">${m}</button>`).join('') + '<button type="button" data-m="">Vaciar</button>';
$('tallos').innerHTML = FLORES.map(f => `<li><svg viewBox="-60 -60 120 120" aria-hidden="true">${flor(f.id, 0, 0, 58)}</svg><span><b>${f.nombre}</b><small>${pesos(f.precio)}${f.meses.includes(mes) ? '' : ', bajo pedido'}</small></span>
  <span class="paso"><button type="button" data-id="${f.id}" data-d="-1" aria-label="Quitar ${f.nombre.toLowerCase()}">&minus;</button><output id="n-${f.id}">0</output><button type="button" data-id="${f.id}" data-d="1" aria-label="Agregar ${f.nombre.toLowerCase()}">+</button></span></li>`).join('');
$('papeles').innerHTML = PAPELES.map(([n, c], i) => `<label style="--c:${c}" title="${n}"><input type="radio" name="papel" value="${i}" aria-label="${n}"${i ? '' : ' checked'}></label>`).join('');

const refrescar = () => {
  const n = cuenta();
  for (const f of FLORES) $('n-' + f.id).textContent = ramo[f.id] || 0;
  document.querySelectorAll('.paso button').forEach(b => b.disabled = b.dataset.d < 0 ? !ramo[b.dataset.id] : n >= MAX);
  $('total').textContent = pesos(total());
  $('cuantos').textContent = n ? `${n} ${n === 1 ? 'tallo' : 'tallos'}, con ${pesos(ARMADO)} de armado` : 'Sin flores todavía';
  $('pedir').disabled = !n;
  pintarRamo();
};
let reloj;
const avisar = t => { $('aviso').textContent = t; $('aviso').classList.add('ver'); clearTimeout(reloj); reloj = setTimeout(() => $('aviso').classList.remove('ver'), 2200); };
function sumar(id, d, aviso) {
  if (d > 0 && cuenta() >= MAX) return avisar('Tu ramo ya tiene 24 tallos');
  ramo[id] = Math.max(0, (ramo[id] || 0) + d);
  refrescar();
  if (aviso) avisar(`${FLORES.find(f => f.id === id).nombre} en tu ramo: ${cuenta()} tallos`);
}
$('tallos').addEventListener('click', e => { const b = e.target.closest('button'); if (b) sumar(b.dataset.id, +b.dataset.d); });
$('mezclas').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { ramo = { ...MEZCLAS[b.dataset.m] }; refrescar(); } });
$('papeles').addEventListener('change', e => { papel = +e.target.value; pintarRamo(); });
$('pedir').addEventListener('click', () => {
  const nota = $('nota').value.trim();
  $('detalle').textContent = [...FLORES.filter(f => ramo[f.id]).map(f => `${ramo[f.id]} × ${f.nombre}: ${pesos(ramo[f.id] * f.precio)}`), `Armado: ${pesos(ARMADO)}`, `Papel: ${PAPELES[papel][0].toLowerCase()}`, ...(FLORES.some(f => ramo[f.id] && !f.meses.includes(mes)) ? ['Entrega: en 3 días, lleva flores bajo pedido'] : ['Entrega: hoy mismo si pides antes de las 14:00, de lunes a sábado']), ...(nota ? [`Tarjeta: “${nota}”`] : []), `Total sin envío: ${pesos(total())}`].join('\n');
  $('recibo').showModal();
});
$('cerrar').addEventListener('click', () => $('recibo').close());
$('copiar').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText('Mi ramo de Tallo Largo\n' + $('detalle').textContent); $('copiar').textContent = 'Copiado'; }
  catch { $('copiar').textContent = 'No se pudo copiar'; }
  setTimeout(() => $('copiar').textContent = 'Copiar pedido', 2000);
});
refrescar();

/* Temporada */
$('ahora').textContent = `En ${MESES[mes - 1]} hay ${FLORES.filter(f => f.meses.includes(mes)).length} flores en su mejor momento`;
$('calendario').innerHTML = `<div class="mes" aria-hidden="true"><b></b>${MESES.map((m, i) => `<span class="${i + 1 === mes ? 'hoy' : ''}">${m[0].toUpperCase()}</span>`).join('')}</div>` + FLORES.map(f => {
  const s = m => f.meses.includes(m), txt = f.meses.length === 12 ? 'todo el año' : `de ${MESES[f.meses[0] - 1]} a ${MESES[f.meses.at(-1) - 1]}`;
  return `<div class="fila" role="img" aria-label="${f.nombre}: ${txt}" style="--c:${f.color}"><b><svg viewBox="-60 -60 120 120">${flor(f.id, 0, 0, 58)}</svg>${f.nombre}</b>${MESES.map((_, i) => { const m = i + 1; return `<i class="${s(m) ? 'si' : ''}${s(m) && (m === 1 || !s(m - 1)) ? ' ini' : ''}${s(m) && (m === 12 || !s(m + 1)) ? ' fin' : ''}"></i>`; }).join('')}</div>`;
}).join('');

/* ¿Abierto ahora? */
const dom = partes.weekday === 'Sun', [abre, cierra] = dom ? [600, 900] : [540, 1170];
const hora = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
$('estado').textContent = minuto >= abre && minuto < cierra ? `Abierto ahora, cerramos a las ${hora(cierra)}` : minuto < abre ? `Cerrado, abrimos hoy a las ${hora(abre)}` : `Cerrado, abrimos mañana a las ${partes.weekday === 'Sat' ? '10:00' : '9:00'}`;

$('hilera').innerHTML = [...FLORES, ...FLORES].filter(f => !f.rama).slice(0, 12).map(f => `<svg viewBox="-60 -60 120 120">${flor(f.id, 0, 0, 60)}</svg>`).join('');

const nav = $('nav'), menu = $('menu');
const alternar = v => { nav.classList.toggle('abierto', v); menu.setAttribute('aria-expanded', v); };
menu.addEventListener('click', () => alternar(!nav.classList.contains('abierto')));
nav.addEventListener('click', () => alternar(false));
document.addEventListener('keydown', e => { if (e.key === 'Escape') alternar(false); });
}
