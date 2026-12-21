{
const $ = id => document.getElementById(id);
const pesos = n => '$' + n.toLocaleString('es-MX');
const flor = (id, x, y, r, giro = 0) => `<use href="#f-${id}" x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${giro.toFixed(1)})"/>`;
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MAX = 24, ARMADO = 60;

/* Hora de la tienda, sin importar dónde esté quien visita. */
const partes = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', month: 'numeric', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(p => [p.type, p.value]));
const mes = +partes.month, minuto = +partes.hour * 60 + +partes.minute;

/* Portada: [flor, x %, y % en escritorio, ancho, y % en móvil (null = no sale)] */
const CAMPO = [
  ['eucalipto', 3, 74, 100, 84], ['margarita', 9, 80, 105, null], ['cempasuchil', 16, 70, 130, 72], ['lavanda', 22, 76, 90, null], ['anemona', 28, 73, 135, 76, 1],
  ['margarita', 35, 82, 100, 66, 1], ['ranunculo', 41, 71, 125, 85, 1], ['eucalipto', 47, 66, 110, null], ['cempasuchil', 52, 60, 140, 67, 1], ['lavanda', 58, 44, 105, 60, 1],
  ['rosa', 63, 55, 160, 78, 1], ['tulipan', 69, 28, 130, 61, 1], ['dalia', 76, 42, 200, 70, 1], ['eucalipto', 82, 16, 120, 57, 1], ['girasol', 88, 18, 205, 63, 1],
  ['anemona', 94, 52, 145, null], ['margarita', 81, 70, 120, 88], ['tulipan', 98, 34, 115, 80], ['ranunculo', 70, 76, 130, null],
];
const movil = matchMedia('(max-width:820px)');
const pintarCampo = () => {
  const usados = new Set();
  const angosto = movil.matches;
  $('campo').innerHTML = CAMPO.map(([id, x, y, w, ym, boton], i) => {
    if (angosto && ym == null) return '';
    const f = FLORES.find(f => f.id === id), et = boton && !usados.has(id) ? 'button' : 'div';
    if (et === 'button') usados.add(id);
    const attrs = et === 'button' ? `type="button" data-suma="${id}" aria-label="Sumar ${f.nombre.toLowerCase()} al ramo" title="${f.nombre}, ${pesos(f.precio)}"` : 'aria-hidden="true"';
    const c = i % 2 ? 14 : -14, ancho = angosto ? Math.round(w * .62) : `clamp(${Math.round(w * .62)}px, ${(w / 13.6).toFixed(2)}vw, ${Math.round(w * 1.15)}px)`;
    return `<${et} class="flor-campo" ${attrs} style="--x:${x}%;--y:${angosto ? ym : y}%;--w:${ancho}${angosto ? 'px' : ''};--t:${3.4 + i % 5 * .6}s"><svg viewBox="-60 -60 120 840"><path d="M0 0C${c} 200 ${-c} 420 0 780" fill="none" stroke="#2c7a4d" stroke-width="7" stroke-linecap="round"/>${f.rama ? '' : `<use href="#hoja" x="-30" y="-80" width="60" height="80" transform="translate(${c * .3} 190) rotate(${c > 0 ? 52 : -52}) scale(1.1)"/><use href="#hoja" x="-30" y="-80" width="60" height="80" transform="translate(0 300) rotate(${c > 0 ? -48 : 48}) scale(1.25)"/>`}<g class="cabeza"><circle class="aro" r="60" fill="transparent" stroke-width="3"/>${flor(id, 0, 0, 60)}</g></svg></${et}>`;
  }).join('');
};
pintarCampo(); movil.addEventListener('change', pintarCampo);
$('campo').addEventListener('click', e => { const b = e.target.closest('[data-suma]'); if (b) sumar(b.dataset.suma, 1, true); });

/* Armador de ramos */
const MEZCLAS = {
  'Porque sí': { rosa: 3, margarita: 4, ranunculo: 3, eucalipto: 3 },
  'Cumpleaños': { girasol: 3, dalia: 3, cempasuchil: 3, margarita: 4, lavanda: 3 },
  'Te quiero': { rosa: 7, anemona: 5, eucalipto: 4 },
  'Lo siento': { tulipan: 7, margarita: 4, lavanda: 4 },
};
const PAPELES = [['Kraft', '#d9a66c'], ['Blanco', '#fdfdfb'], ['Cielo', '#7fb6ea'], ['Verde', '#2e7d55'], ['Amarillo', '#ffd84d']];
let ramo = { rosa: 6, anemona: 4, margarita: 5, eucalipto: 4 }, papel = 0, ultimaCuenta = 0;
const cuenta = () => Object.values(ramo).reduce((a, b) => a + b, 0);
const total = () => cuenta() ? FLORES.reduce((s, f) => s + f.precio * (ramo[f.id] || 0), ARMADO) : 0;

const pintarRamo = () => {
  const bolsa = FLORES.flatMap(f => Array.from({ length: ramo[f.id] || 0 }, () => ({ f })));
  const cabezas = bolsa.filter(b => !b.f.rama), ramas = bolsa.filter(b => b.f.rama), nudo = [260, 500];
  const R = 38 * Math.sqrt(Math.max(cabezas.length, 3)), cy = 330 - R * .72;
  /* En cada lugar va la especie que tenga a sus iguales más lejos, para que no queden en bloques. */
  const resto = {}, pos = [];
  for (const b of cabezas) resto[b.f.id] = (resto[b.f.id] || 0) + 1;
  cabezas.forEach((_, i) => {
    const a = i * 2.39996 + .6, d = 38 * Math.sqrt(i + (cabezas.length > 1 ? .35 : 0)), x = 260 + d * Math.cos(a), y = cy + d * Math.sin(a) * .9;
    const puntos = id => Math.min(130, ...pos.filter(p => p.f.id === id).map(p => Math.hypot(p.x - x, p.y - y))) / 130 + 1.6 * resto[id] / (cabezas.length - i);
    const id = Object.keys(resto).filter(k => resto[k]).sort((p, q) => puntos(q) - puntos(p))[0];
    resto[id]--; pos.push({ f: FLORES.find(f => f.id === id), x, y, d });
  });
  pos.sort((a, b) => b.d - a.d);
  const verdes = ramas.map((b, i) => { const t = ramas.length > 1 ? i / (ramas.length - 1) * 2 - 1 : .35, g = t * 58; const l = R + 48; return { ...b, g, x: 260 + Math.sin(g * Math.PI / 180) * l, y: cy + 26 - Math.cos(g * Math.PI / 180) * l * .92 }; });
  const w = Math.min(R + 42, 232), alto = cy - R * .1, c = PAPELES[papel][1];
  const tallo = p => `M${p.x.toFixed(1)} ${p.y.toFixed(1)}Q${(260 + (p.x - 260) * .3).toFixed(1)} 420 ${nudo}`;
  const pies = [-34, -20, -7, 8, 21, 35].slice(0, Math.max(2, Math.min(6, bolsa.length)));
  /* Los ramos grandes necesitan más aire arriba. */
  const y0 = Math.min(0, cy - R * .92 - 110);
  $('lienzo').setAttribute('viewBox', `0 ${y0} 520 ${640 - y0}`);
  $('lienzo').innerHTML = `<ellipse cx="260" cy="612" rx="120" ry="12" fill="#d9809b55"/>` + (bolsa.length ? `
    <g fill="none" stroke="#2c7a4d" stroke-width="6" stroke-linecap="round">${pies.map((x, i) => `<path d="M${260 - x * .3} 490L${260 + x} ${600 - i % 2 * 9}"/>`).join('')}</g>
    <path d="M260 512L${260 - w - 14} ${alto + 10}L${260 - w * .55} ${alto - 46}L${260 - w * .1} ${alto - 20}L${260 + w * .45} ${alto - 54}L${260 + w + 14} ${alto + 4}Z" fill="${c}"/><path d="M260 512L${260 - w - 14} ${alto + 10}L${260 - w * .55} ${alto - 46}L${260 - w * .1} ${alto - 20}L${260 + w * .45} ${alto - 54}L${260 + w + 14} ${alto + 4}Z" fill="#0f2f22" opacity=".16"/>
    <g fill="none" stroke="#2c7a4d" stroke-width="5">${[...verdes, ...pos].map(p => `<path d="${tallo(p)}"/>`).join('')}</g>
    ${verdes.map(p => flor(p.f.id, p.x, p.y, 56 * p.f.escala, p.g)).join('')}
    ${pos.map((p, i) => i % 3 ? '' : `<use href="#hoja" x="-30" y="-80" width="60" height="80" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(Math.atan2(p.x - 260, cy - p.y) * 57.3).toFixed(0)}) scale(1.15)"/>`).join('')}
    <g class="${bolsa.length > ultimaCuenta ? 'nueva' : ''}">${pos.map(p => flor(p.f.id, p.x, p.y, 52 * p.f.escala, p.f.id === 'tulipan' ? (p.x - 260) * .22 : p.x * 3 % 60)).join('')}</g>
    <path d="M260 520L${260 - w - 14} ${alto + 10}C${260 - w * .62} ${cy + R * .8} ${260 - w * .2} ${cy + R * .8 + 22} ${260 + w * .5} ${cy + R * .8 + 14}Z" fill="${c}"/>
    <path d="M260 520L${260 + w + 14} ${alto + 4}C${260 + w * .62} ${cy + R * .8} ${260 + w * .1} ${cy + R * .8 + 26} ${260 - w * .42} ${cy + R * .8 + 34}Z" fill="${c}"/><path d="M260 520L${260 + w + 14} ${alto + 4}C${260 + w * .62} ${cy + R * .8} ${260 + w * .1} ${cy + R * .8 + 26} ${260 - w * .42} ${cy + R * .8 + 34}Z" fill="#0f2f22" opacity=".09"/>
    <path d="M260 500L222 584L240 578L250 592L266 508ZM260 500L300 580L282 577L274 594L254 508Z" fill="#b8230f"/>
    <path d="M260 500C214 462 188 478 192 502C196 526 230 522 260 500C306 462 332 478 328 502C324 526 290 522 260 500Z" fill="#e5331c"/><rect x="246" y="486" width="28" height="28" rx="9" fill="#b8230f"/>` :
    `<text x="260" y="320" text-anchor="middle" font-size="24" font-weight="600" fill="#0f2f22">Elige tu primera flor</text>`);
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

/* Bici de reparto */
const rueda = x => `<g transform="translate(${x} 310)"><circle r="82" fill="none" stroke="#0f2f22" stroke-width="11"/><circle r="72" fill="none" stroke="#fff" stroke-width="4"/>${Array.from({ length: 12 }, (_, i) => `<path d="M0 0V-72" stroke="#0f2f2266" stroke-width="1.6" transform="rotate(${i * 30})"/>`).join('')}<circle r="10" fill="#0f2f22"/></g>`;
$('bici').innerHTML = `<ellipse cx="285" cy="400" rx="270" ry="10" fill="#d9a800"/>${rueda(125)}${rueda(440)}
  <g fill="none" stroke="#d02c16" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"><path d="M125 310L200 180L265 310ZM200 180L375 172M265 310L380 190M440 310L368 140"/></g>
  <g fill="none" stroke="#0f2f22" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"><path d="M200 180L190 146M368 140L362 118L326 112M265 310L290 344M278 346H304"/></g><circle cx="265" cy="310" r="21" fill="#0f2f22"/><circle cx="265" cy="310" r="9" fill="#ffd84d"/>
  <path d="M152 146C150 128 222 128 232 140C236 152 172 156 152 146Z" fill="#0f2f22"/>
  <g stroke="#2c7a4d" stroke-width="5"><path d="M420 150V60M455 150V40M490 150V70M400 150L385 80M515 150L530 75"/></g>
  ${flor('eucalipto', 378, 62, 52, -24)}${flor('lavanda', 540, 58, 50, 22)}${flor('eucalipto', 500, 22, 48, 12)}${flor('tulipan', 432, 18, 38, -8)}${flor('girasol', 470, 66, 48)}${flor('dalia', 412, 88, 42)}${flor('rosa', 520, 104, 36)}${flor('margarita', 462, 118, 27)}
  <path d="M378 128H542L528 218H392Z" fill="#c98a4b"/><path d="M378 128H542L538 152H382ZM386 180H534L531 200H389Z" fill="#e0a566"/>`;

/* Fachada */
const cubeta = (x, id, n, r) => Array.from({ length: n }, (_, i) => { const d = (i - (n - 1) / 2) * 30, y = 318 - (i % 2 ? 30 : 6); return `<path d="M${x} 385L${x + d} ${y}" stroke="#2c7a4d" stroke-width="4"/>` + flor(id, x + d, y, r, i * 17); }).join('') + `<path d="M${x - 32} 358H${x + 32}L${x + 25} 422H${x - 25}Z" fill="#b9c7d3"/><path d="M${x - 34} 354H${x + 34}V364H${x - 34}Z" fill="#dfe8ef"/>`;
$('local').innerHTML = `<rect y="420" width="600" height="14" rx="7" fill="#6ba3d6"/><rect x="30" y="20" width="540" height="402" rx="10" fill="#fff"/><rect x="30" y="20" width="540" height="72" rx="10" fill="#d02c16"/>
  <text x="300" y="70" text-anchor="middle" font-family="Parkinsans,sans-serif" font-weight="700" font-size="38" fill="#fff">Tallo Largo</text>
  <rect x="62" y="150" width="300" height="190" fill="#cfe6fa"/><path d="M62 340V230L142 150H222L62 310Z" fill="#fff" opacity=".5"/><path d="M62 266H362" stroke="#0f3d2a" stroke-width="6"/>
  ${flor('rosa', 110, 238, 28)}${flor('tulipan', 165, 232, 30)}${flor('ranunculo', 222, 238, 27)}${flor('dalia', 280, 234, 32)}${flor('margarita', 330, 240, 24)}
  <rect x="62" y="150" width="300" height="190" fill="none" stroke="#0f3d2a" stroke-width="10"/><rect x="400" y="150" width="130" height="272" fill="#0f3d2a"/><rect x="418" y="168" width="94" height="150" fill="#cfe6fa"/><path d="M418 270L512 176V210L418 304Z" fill="#fff" opacity=".5"/><circle cx="414" cy="345" r="6" fill="#ffd84d"/>
  ${Array.from({ length: 12 }, (_, i) => `<path d="M${15 + i * 47.5} 142L${30 + i * 45} 92H${75 + i * 45}L${62.5 + i * 47.5} 142A23.75 20 0 0 1 ${15 + i * 47.5} 142Z" fill="${i % 2 ? '#fff' : '#ffd84d'}"/>`).join('')}<path d="M30 92H570L573 101H27Z" fill="#0f2f22" opacity=".14"/>
  ${cubeta(95, 'girasol', 3, 32)}${cubeta(205, 'cempasuchil', 4, 27)}${cubeta(315, 'anemona', 3, 29)}${cubeta(562, 'dalia', 2, 32)}`;

/* ¿Abierto ahora? */
const dom = partes.weekday === 'Sun', [abre, cierra] = dom ? [600, 900] : [540, 1170];
const hora = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
$('estado').textContent = minuto >= abre && minuto < cierra ? `Abierto ahora, cerramos a las ${hora(cierra)}` : minuto < abre ? `Cerrado, abrimos hoy a las ${hora(abre)}` : `Cerrado, abrimos mañana a las ${partes.weekday === 'Sat' ? '10:00' : '9:00'}`;

$('hilera').innerHTML = [...FLORES, ...FLORES].filter(f => !f.rama).slice(0, 12).map(f => `<svg viewBox="-60 -60 120 120">${flor(f.id, 0, 0, 60 * f.escala)}</svg>`).join('');

const nav = $('nav'), menu = $('menu');
const alternar = v => { nav.classList.toggle('abierto', v); menu.setAttribute('aria-expanded', v); };
menu.addEventListener('click', () => alternar(!nav.classList.contains('abierto')));
nav.addEventListener('click', () => alternar(false));
document.addEventListener('keydown', e => { if (e.key === 'Escape') alternar(false); });
}
