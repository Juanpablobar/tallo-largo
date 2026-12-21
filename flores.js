/* Dibuja todas las flores del sitio como símbolos SVG reutilizables (#f-dalia, #f-rosa, ...). */
const FLORES = [
  { id: 'dalia', nombre: 'Dalia', precio: 45, meses: [6, 7, 8, 9, 10], color: '#e0287d', escala: 1.08 },
  { id: 'rosa', nombre: 'Rosa', precio: 38, meses: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], color: '#ff8fae', escala: 1 },
  { id: 'girasol', nombre: 'Girasol', precio: 42, meses: [5, 6, 7, 8, 9, 10], color: '#ffc21a', escala: 1.15 },
  { id: 'anemona', nombre: 'Anémona', precio: 48, meses: [12, 1, 2, 3], color: '#e5331c', escala: .92 },
  { id: 'tulipan', nombre: 'Tulipán', precio: 40, meses: [1, 2, 3, 4], color: '#b58cf0', escala: .92 },
  { id: 'ranunculo', nombre: 'Ranúnculo', precio: 44, meses: [1, 2, 3, 4], color: '#ffa36b', escala: .85 },
  { id: 'cempasuchil', nombre: 'Cempasúchil', precio: 22, meses: [9, 10, 11], color: '#ff7a00', escala: .88 },
  { id: 'margarita', nombre: 'Margarita', precio: 18, meses: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], color: '#ffffff', escala: .78 },
  { id: 'lavanda', nombre: 'Lavanda', precio: 20, meses: [5, 6, 7, 8], color: '#8f6be0', escala: 1.2, rama: true },
  { id: 'eucalipto', nombre: 'Eucalipto', precio: 16, meses: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], color: '#6fae93', escala: 1.3, rama: true },
];

{
  const punta = (l, w) => `M0 0C${-w} ${-l * .35} ${-w * .8} ${-l * .75} 0 ${-l}C${w * .8} ${-l * .75} ${w} ${-l * .35} 0 0Z`;
  const redonda = (l, w) => `M0 0C${-w * .7} ${-l * .3} ${-w * 1.2} ${-l} 0 ${-l}C${w * 1.2} ${-l} ${w * .7} ${-l * .3} 0 0Z`;
  const olan = (l, w) => `M0 0L${-w} ${-l * .82}Q${-w * .7} ${-l * 1.02} ${-w * .35} ${-l * .9}Q0 ${-l * 1.1} ${w * .35} ${-l * .9}Q${w * .7} ${-l * 1.02} ${w} ${-l * .82}Z`;
  const anillo = (forma, n, l, w, relleno, trazo, giro = 0) => {
    const d = forma(l, w);
    return Array.from({ length: n }, (_, i) =>
      `<path d="${d}" fill="${relleno}" stroke="${trazo}" stroke-width=".7" transform="rotate(${(giro + i * 360 / n).toFixed(1)})"/>`).join('');
  };
  const grad = (id, base, tip) => `<linearGradient id="${id}" x1="0" y1="1" x2="0" y2="0"><stop offset=".15" stop-color="${base}"/><stop offset="1" stop-color="${tip}"/></linearGradient>`;
  const semillas = (n, r, color, t) => Array.from({ length: n }, (_, i) => {
    const a = i * 2.39996, d = r * Math.sqrt((i + .5) / n);
    return `<circle cx="${(d * Math.cos(a)).toFixed(1)}" cy="${(d * Math.sin(a)).toFixed(1)}" r="${t}" fill="${color}"/>`;
  }).join('');

  const defs = [
    grad('g-dalia1', '#8d0f4d', '#ef3f8f'), grad('g-dalia2', '#a01258', '#ff6aa9'), grad('g-dalia3', '#8d0f4d', '#ff93c0'),
    grad('g-rosa1', '#e24f7c', '#ffb3c6'), grad('g-rosa2', '#d63f6d', '#ffa0b8'), grad('g-rosa3', '#c02d5b', '#ff8ba9'),
    grad('g-girasol1', '#f08a00', '#ffc21a'), grad('g-girasol2', '#f59b00', '#ffdc4a'),
    grad('g-anemona', '#a81508', '#f4492f'), grad('g-ranun1', '#ef7a45', '#ffc79c'), grad('g-ranun2', '#e86a38', '#ffb380'),
    grad('g-cempa1', '#c94a00', '#ff8a0d'), grad('g-cempa2', '#e05c00', '#ffa62b'), grad('g-marga', '#d5dcec', '#ffffff'),
    grad('g-tuli1', '#8658cf', '#c7a3f7'), grad('g-tuli2', '#9a6be0', '#dcc2ff'), grad('g-hoja', '#1f6b43', '#4fa56c'),
    grad('g-euca', '#4c8f77', '#a5d3bd'),
  ].join('');

  const dib = {
    dalia: anillo(punta, 16, 58, 13, 'url(#g-dalia1)', '#6d0a3b55') + anillo(punta, 16, 48, 12, 'url(#g-dalia2)', '#6d0a3b55', 11) +
      anillo(punta, 13, 37, 10, 'url(#g-dalia1)', '#6d0a3b66', 4) + anillo(punta, 11, 27, 8, 'url(#g-dalia2)', '#6d0a3b66', 9) + anillo(punta, 8, 16, 6, 'url(#g-dalia3)', '#6d0a3b77'),
    rosa: anillo(redonda, 6, 56, 36, 'url(#g-rosa1)', '#a01f4a44') + anillo(redonda, 5, 45, 32, 'url(#g-rosa2)', '#a01f4a55', 20) +
      anillo(redonda, 5, 34, 26, 'url(#g-rosa1)', '#a01f4a66', 50) + anillo(redonda, 4, 24, 20, 'url(#g-rosa2)', '#a01f4a77', 15) +
      anillo(redonda, 3, 15, 14, 'url(#g-rosa3)', '#a01f4a88', 40) + '<path d="M-4 1a4 4 0 1 1 5 4a7 7 0 0 1-8-7" fill="none" stroke="#99183f" stroke-width="1.6" stroke-linecap="round"/>',
    girasol: anillo(punta, 17, 59, 11, 'url(#g-girasol1)', '#a8570044') + anillo(punta, 17, 52, 10, 'url(#g-girasol2)', '#a8570055', 10) +
      '<circle r="25" fill="#4a2411"/><circle r="17" fill="#6b3719"/>' + semillas(70, 24, '#a9652c', 1.25) + '<circle r="7" fill="#3a1b0c"/>',
    anemona: anillo(redonda, 5, 56, 40, 'url(#g-anemona)', '#7a0c0355') + anillo(redonda, 5, 49, 36, 'url(#g-anemona)', '#7a0c0366', 36) +
      '<circle r="17" fill="#ffe6dd"/>' + Array.from({ length: 22 }, (_, i) => `<g transform="rotate(${i * 360 / 22})"><path d="M0-8V-${17 + i % 3 * 2}" stroke="#201633" stroke-width=".9"/><circle cy="-${18 + i % 3 * 2}" r="1.9" fill="#201633"/></g>`).join('') +
      '<circle r="9.5" fill="#201633"/><circle cx="-2.5" cy="-3" r="3.5" fill="#54437a"/>',
    ranunculo: anillo(redonda, 8, 54, 26, 'url(#g-ranun1)', '#b04a1c44') + anillo(redonda, 8, 46, 23, 'url(#g-ranun2)', '#b04a1c55', 22) +
      anillo(redonda, 7, 38, 21, 'url(#g-ranun1)', '#b04a1c66', 8) + anillo(redonda, 7, 30, 17, 'url(#g-ranun2)', '#b04a1c66', 30) +
      anillo(redonda, 6, 22, 14, 'url(#g-ranun1)', '#b04a1c77', 12) + anillo(redonda, 5, 14, 10, 'url(#g-ranun2)', '#b04a1c88', 40) + '<circle r="4.5" fill="#8fae3f"/>',
    cempasuchil: anillo(olan, 14, 53, 13, 'url(#g-cempa1)', '#a03a0055') + anillo(olan, 13, 45, 12, 'url(#g-cempa2)', '#a03a0055', 13) +
      anillo(olan, 11, 36, 11, 'url(#g-cempa1)', '#a03a0066', 5) + anillo(olan, 9, 27, 10, 'url(#g-cempa2)', '#a03a0066', 18) + anillo(olan, 7, 17, 8, 'url(#g-cempa1)', '#a03a0077'),
    margarita: anillo(redonda, 13, 57, 11, 'url(#g-marga)', '#8b98b866') + anillo(redonda, 13, 50, 10, 'url(#g-marga)', '#8b98b866', 14) +
      '<circle r="15" fill="#f5a800"/><circle cx="-2" cy="-2" r="11.5" fill="#ffc933"/>' + semillas(26, 12, '#e08e00', 1),
    tulipan: '<path d="M-4 44C-42 34-40-14-27-46C-14-34-4-20 0-6C4-20 14-34 27-46C40-14 42 34 4 44Z" fill="url(#g-tuli1)"/>' +
      '<path d="M0 44C-26 30-24-22 0-54C24-22 26 30 0 44Z" fill="url(#g-tuli2)" stroke="#6b3fb555"/>' +
      '<path d="M0 44C-30 42-42 6-30-34C-24-6-14 22 0 44ZM0 44C30 42 42 6 30-34C24-6 14 22 0 44Z" fill="url(#g-tuli1)" stroke="#6b3fb555"/><path d="M0 30C-4 6-3-16 0-38" fill="none" stroke="#fff6" stroke-width="1.6"/>',
    lavanda: '<path d="M0 62V-50" stroke="#3b8059" stroke-width="2.6"/>' + Array.from({ length: 9 }, (_, i) => {
      const y = 22 - i * 9.4, s = 1.15 - i * .07, c = i % 2 ? '#8259d6' : '#a180ec';
      return `<g transform="translate(0 ${y}) scale(${s})"><ellipse cx="-8" rx="7" ry="5" fill="${c}" transform="rotate(28 -8 0)"/><ellipse cx="8" rx="7" ry="5" fill="${c}" transform="rotate(-28 8 0)"/><ellipse cy="-2" rx="5" ry="6" fill="#bca2f7"/></g>`;
    }).join(''),
    eucalipto: '<path d="M0 62C2 20-2-20 0-54" fill="none" stroke="#5c7f63" stroke-width="2.4"/>' + Array.from({ length: 6 }, (_, i) => {
      const y = 42 - i * 17, r = 15 - i * 1.5;
      return `<g transform="translate(0 ${y})"><ellipse cx="${-r}" cy="-5" rx="${r}" ry="${r * .78}" fill="url(#g-euca)" stroke="#3a746055" transform="rotate(24)"/><ellipse cx="${r}" cy="-5" rx="${r}" ry="${r * .78}" fill="url(#g-euca)" stroke="#3a746055" transform="rotate(-24)"/></g>`;
    }).join('') + '<ellipse cy="-55" rx="5" ry="8" fill="#a5d3bd"/>',
  };

  const simbolos = Object.entries(dib).map(([id, s]) => `<symbol id="f-${id}" viewBox="-60 -60 120 120" overflow="visible">${s}</symbol>`).join('') +
    `<symbol id="hoja" viewBox="-30 -80 60 80" overflow="visible"><path d="${punta(78, 24)}" fill="url(#g-hoja)"/><path d="M0-3V-66" stroke="#ffffff55" stroke-width="1.4"/></symbol>`;
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${defs}</defs>${simbolos}</svg>`);
}
