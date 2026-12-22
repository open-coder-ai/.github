// Draws the pictures of the organization page from art.json. Each SVG loads nothing from outside.
// Usage: node profile/assets/render.mjs   (needs Node only)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const A = JSON.parse(readFileSync(path.join(HERE, 'art.json'), 'utf8'));
const C = A.palette;
const SANS = "Arial, 'Helvetica Neue', Helvetica, sans-serif";
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

// Every text colour must reach a contrast of 4.5 on the fill it is drawn on (WCAG AA).
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
for (const fill of [C.ground, C.box, C.sky.top, C.sky.middle, C.sky.low]) {
  for (const ink of [C.ink, C.soft, C.gold]) {
    const [hi, lo] = [lum(ink), lum(fill)].sort((a, b) => b - a);
    if ((hi + 0.05) / (lo + 0.05) < 4.5) throw new Error(`contrast below 4.5: ${ink} on ${fill}`);
  }
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const text = (x, y, s, { fill = C.ink, size = 16, bold = false, mono = false, extra = '' } = {}) =>
  `<text x="${x}" y="${y}" fill="${fill}" font-family="${mono ? MONO : SANS}" font-size="${size}"${bold ? ' font-weight="700"' : ''}${extra}>${esc(s)}</text>`;

const write = (name, width, height, title, desc, body) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="t d">`
    + `<title id="t">${esc(title)}</title><desc id="d">${esc(desc)}</desc>${body}</svg>`;
  const ascii = svg.replace(/[^\x00-\x7f]/gu, (c) => `&#${c.codePointAt(0)};`);
  writeFileSync(path.join(HERE, `${name}.svg`), `${ascii}\n`);
};

// The night, a few stars and a sunrise over the rim of the earth, as on the product covers.
const sky = (W, H) => {
  const S = C.sky, half = W / 2, rim = H - 42;
  const stop = (offset, colour, opacity) => `<stop offset="${offset}" stop-color="${colour}"${opacity === undefined ? '' : ` stop-opacity="${opacity}"`}/>`;
  const radial = (id, y, rx, ry, stops) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${half} ${y}) scale(${rx} ${ry})">${stops.join('')}</radialGradient>`;
  const stars = [[4, 54], [13, 23], [26, 38], [38, 12], [47, 74], [53, 29], [91, 150], [70, 46], [83, 22], [94, 66], [97, 214], [66, 262], [2, 210], [91, 300], [76, 320]]
    .map(([x, y], i) => `<circle cx="${Math.round((x * W) / 100)}" cy="${y}" r="1" fill="${i % 2 ? S.star : C.ink}"/>`).join('');
  return `<defs><clipPath id="frame"><rect width="${W}" height="${H}" rx="16"/></clipPath>`
    + radial('night', H, W * 0.82, H * 0.6, [stop(0, S.low), stop(0.66, S.middle), stop(1, S.top)])
    + radial('sun', rim, W * 0.35, 70, [stop(0.04, S.sun[0]), stop(0.16, S.sun[1]), stop(0.4, S.sun[2], 0.4), stop(0.78, S.sun[2], 0)])
    + radial('earth', rim, W * 0.51, 38, [0, 0.1, 0.27, 0.52, 1].map((o, i) => stop(o, S.earth[i])))
    + '<filter id="glow" x="-5%" y="-30%" width="110%" height="160%"><feGaussianBlur stdDeviation="5"/></filter></defs>'
    + `<g clip-path="url(#frame)"><rect width="${W}" height="${H}" fill="url(#night)"/><g opacity=".55">${stars}</g><rect width="${W}" height="${H}" fill="url(#sun)"/>`
    + `<ellipse cx="${half}" cy="${rim + 88}" rx="${W * 0.85}" ry="90" fill="${S.rim}" filter="url(#glow)" opacity=".9"/>`
    + `<ellipse cx="${half}" cy="${rim + 90}" rx="${W * 0.85}" ry="90" fill="url(#earth)" stroke="${C.ink}" stroke-width="1.6"/></g>`;
};

// The organization mark: two chevrons held apart around a diamond, in a square of side `side`.
const mark = (x, y, side) => `<g transform="translate(${x} ${y}) scale(${side / 512})">`
  + `<rect x="4" y="4" width="504" height="504" rx="104" fill="${C.mark}" stroke="${C.mark_line}" stroke-width="8"/>`
  + `<path d="M210.1 183.2 156.2 256l53.9 72.8M301.9 183.2 355.8 256l-53.9 72.8" fill="none" stroke="${C.gold}" stroke-width="24.76" stroke-linecap="round" stroke-linejoin="round"/>`
  + `<rect x="227.25" y="227.25" width="57.51" height="57.51" transform="rotate(45 256 256)" fill="${C.gold}"/></g>`;

const banner = () => {
  const B = A.banner, W = 720, H = 400, centre = ' text-anchor="middle"';
  let out = sky(W, H) + mark(260, 28, 40) + text(312, 56, B.name, { size: 22, bold: true });
  out += text(W / 2, 108, B.small.toUpperCase(), { fill: C.gold, size: 15, mono: true, extra: `${centre} letter-spacing="1"` });
  B.headline.forEach((line, i) => { out += text(W / 2, 164 + i * 52, line, { fill: i ? C.gold : C.ink, size: 48, bold: true, extra: `${centre} letter-spacing="-1.2"` }); });
  B.sentences.forEach((line, i) => { out += text(W / 2, 254 + i * 29, line, { fill: C.soft, size: 21, extra: centre }); });
  write('banner', W, H, `${B.name}: ${B.headline.join(' ')}`, `${B.sentences.join(' ')} ${B.small}.`, out);
};

const card = (id, { name, lines, sign }) => {
  const W = 400, H = 154;
  let out = `<rect x="5" y="5" width="${W - 10}" height="${H - 10}" rx="14" fill="${C.box}" stroke="${C.line}" stroke-width="2"/>`;
  out += `<g transform="translate(24 26) scale(1.2)" fill="none" stroke="${C.gold}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${sign.map((d) => `<path d="${d}"/>`).join('')}</g>`;
  out += text(78, 54, name, { size: 25, bold: true });
  lines.forEach((line, i) => { out += text(24, 101 + i * 26, line, { fill: C.soft, size: 18 }); });
  write(id, W, H, name, lines.join(' '), out);
};

const flow = () => {
  const F = A.flow, W = 720, H = 112, BOX = 196, GAP = 54;
  let out = `<rect width="${W}" height="${H}" rx="16" fill="${C.ground}"/>`;
  F.steps.forEach(([step, tool], i) => {
    const x = 12 + i * (BOX + GAP);
    out += `<rect x="${x}" y="14" width="${BOX}" height="84" rx="14" fill="${C.box}" stroke="${C.line}" stroke-width="2"/>`;
    const centre = { extra: ' text-anchor="middle"' };
    out += text(x + BOX / 2, 50, step, { size: 25, bold: true, ...centre }) + text(x + BOX / 2, 80, tool, { fill: C.gold, size: 20, ...centre });
    if (i) out += `<path d="M${x - GAP + 12} 56h28m-9-8 9 8-9 8" fill="none" stroke="${C.quiet}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  });
  write('flow', W, H, F.title, F.desc, out);
};

banner();
Object.entries(A.cards).forEach(([id, c]) => card(id, c));
flow();
