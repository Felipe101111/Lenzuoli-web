// Genera imágenes placeholder neutras (solo colores de la paleta) para categorías, productos de ejemplo y OG.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BEIGE = '#F2EFE9';
const NEGRO = '#1A1A1A';
const DORADO = '#B08D57';

const escapeXml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function placeholder(file, label, width, height, dark = false) {
  const bg = dark ? NEGRO : BEIGE;
  const fg = dark ? BEIGE : NEGRO;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <rect width="100%" height="100%" fill="${bg}"/>
  <rect x="${width * 0.04}" y="${height * 0.05}" width="${width * 0.92}" height="${height * 0.9}" fill="none" stroke="${DORADO}" stroke-width="3"/>
  <text x="50%" y="52%" text-anchor="middle" font-family="Georgia, serif" font-size="${Math.round(height * 0.07)}" fill="${fg}">${escapeXml(label)}</text>
  <text x="50%" y="62%" text-anchor="middle" font-family="Arial, sans-serif" font-size="${Math.round(height * 0.025)}" letter-spacing="6" fill="${DORADO}">IMAGEN DE EJEMPLO</text>
</svg>`;
  await mkdir(dirname(file), { recursive: true });
  await sharp(Buffer.from(svg)).jpeg({ quality: 82 }).toFile(file);
  console.log('→', file.replace(root, '.'));
}

const categories = JSON.parse(await readFile(resolve(root, 'src/data/categories.json'), 'utf8'));
const products = JSON.parse(await readFile(resolve(root, 'src/data/products.json'), 'utf8'));

for (const c of categories) {
  await placeholder(resolve(root, 'src/assets/images', c.image), c.name, 1600, 1200);
}
for (const p of products) {
  for (const [i, img] of p.images.entries()) {
    await placeholder(resolve(root, 'src/assets/images', img.src), p.name, 1600, 1200, i % 2 === 1);
  }
}
await placeholder(resolve(root, 'public/images/og-default.jpg'), 'Lenzuoli', 1200, 630);
await writeFile(resolve(root, 'src/assets/images/.gitkeep'), '');
