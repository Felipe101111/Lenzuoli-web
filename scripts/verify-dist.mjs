// Verifica dist/: aviso artesanal, alt, SEO/OG, JSON-LD, sin precios, paleta, sin terceros, sin 3D, sitemap y navegación.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(fileURLToPath(new URL('.', import.meta.url)), '..');
const dist = join(root, 'dist');
const requireProducts = process.argv.includes('--require-products');

const failures = [];
const fail = (page, message) => failures.push(`${page}: ${message}`);

if (!existsSync(dist)) {
  console.error('✖ No existe dist/. Corré `npm run build` primero.');
  process.exit(1);
}

const config = (await import(pathToFileURL(join(root, 'astro.config.mjs')).href)).default;
const base = String(config.base ?? '').replace(/\/+$/, '');
const site = JSON.parse(readFileSync(join(root, 'src/data/site.json'), 'utf8'));
const artisanNotice = site.legal.artisanNotice;

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const files = walk(dist);
const htmlFiles = files.filter((f) => f.endsWith('.html'));
const cssFiles = files.filter((f) => f.endsWith('.css'));
const jsFiles = files.filter((f) => f.endsWith('.js'));
const rel = (f) => relative(dist, f).replaceAll('\\', '/');

const decode = (s) =>
  s.replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&#39;', "'");

const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return m ? (m[1] ?? m[2] ?? m[3]) : null;
};

const titles = new Map();
const descriptions = new Map();
const productPages = htmlFiles.filter((f) => /^producto\/[^/]+\/index\.html$/.test(rel(f)));

if (requireProducts && productPages.length === 0) {
  fail('dist/producto/', 'no hay fichas de producto (usá `npm run build:drafts`)');
}

const requiredNav = ['/', '/catalogo/', '/nosotros/', '/preguntas-frecuentes/', '/envios/', '/contacto/', '/pedido/'];

for (const file of htmlFiles) {
  const page = rel(file);
  const html = readFileSync(file, 'utf8');
  const isProduct = productPages.includes(file);

  // (a) aviso artesanal íntegro en cada ficha
  if (isProduct && !decode(html).includes(artisanNotice)) fail(page, 'falta el aviso artesanal íntegro');

  // (b) alt en todas las imágenes (vacío solo si es decorativa con role="presentation")
  for (const tag of html.match(/<img\b[^>]*>/gi) ?? []) {
    const bareAlt = /\salt(?=[\s>\/])/i.test(tag);
    const alt = attr(tag, 'alt') ?? (bareAlt ? '' : null);
    if (alt === null) fail(page, `<img> sin alt: ${tag.slice(0, 80)}`);
    else if (alt.trim() === '' && attr(tag, 'role') !== 'presentation') fail(page, `<img> con alt vacío sin role="presentation": ${tag.slice(0, 80)}`);
  }

  // (c) title y description únicos
  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1]?.trim();
  const descTag = html.match(/<meta\b[^>]*name="description"[^>]*>/i)?.[0];
  const description = descTag ? attr(descTag, 'content') : null;
  if (!title) fail(page, 'falta <title>');
  if (!description) fail(page, 'falta meta description');
  if (title) titles.set(title, [...(titles.get(title) ?? []), page]);
  if (description) descriptions.set(description, [...(descriptions.get(description) ?? []), page]);
  if (title && title.length > 60) fail(page, `<title> supera 60 caracteres (${title.length})`);
  if (description && description.length > 160) fail(page, `description supera 160 caracteres (${description.length})`);

  // (d) JSON-LD Product válido y sin offers
  const ldBlocks = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  if (isProduct) {
    const products = [];
    for (const block of ldBlocks) {
      try {
        const data = JSON.parse(block);
        if (data['@type'] === 'Product') products.push(data);
      } catch {
        fail(page, 'JSON-LD inválido');
      }
    }
    if (products.length !== 1) fail(page, `se esperaba 1 JSON-LD Product y hay ${products.length}`);
    for (const p of products) {
      if (!p.name || !p.description || !Array.isArray(p.image) || !p.url) fail(page, 'JSON-LD Product incompleto');
      if ('offers' in p || 'price' in p) fail(page, 'JSON-LD Product no debe incluir offers ni precio');
    }
  }

  // (e) sin precios
  const visible = html
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script(?![^>]*application\/ld\+json)[\s\S]*?<\/script>/gi, '');
  if (/\$\s?\d/.test(visible)) fail(page, 'contiene "$" seguido de dígitos');
  if (/"(price|offers)"/i.test(html)) fail(page, 'contiene "price"/"offers"');

  // (f) paleta: solo los 3 valores definidos en tokens.css
  const palette = new Set(['#f2efe9', '#1a1a1a', '#b08d57']);
  for (const lit of colorLiterals(html.replace(/<script[\s\S]*?<\/script>/gi, ''))) {
    if (!palette.has(lit.toLowerCase())) fail(page, `literal de color fuera de la paleta: ${lit}`);
  }

  // (g) sin recursos de terceros
  for (const tag of html.match(/<script\b[^>]*>/gi) ?? []) {
    const src = attr(tag, 'src');
    if (src && /^(https?:)?\/\//i.test(src)) fail(page, `script de terceros: ${src}`);
  }
  for (const tag of html.match(/<link\b[^>]*>/gi) ?? []) {
    const href = attr(tag, 'href');
    const relAttr = attr(tag, 'rel') ?? '';
    if (href && /^(https?:)?\/\//i.test(href) && /stylesheet|preload|preconnect|modulepreload/.test(relAttr)) {
      fail(page, `recurso de terceros: ${href}`);
    }
  }

  // (h) sin librerías 3D
  if (/model-viewer|babylon|three(\.module|\.min)?\.js|from\s+["']three["']/i.test(html)) fail(page, 'referencia a una librería 3D');

  // (i) Open Graph y canonical
  for (const prop of ['og:title', 'og:description', 'og:image']) {
    if (!new RegExp(`<meta[^>]*property="${prop}"[^>]*content="[^"]+"`, 'i').test(html)) fail(page, `falta ${prop}`);
  }
  if (!/<link[^>]*rel="canonical"[^>]*href="[^"]+"/i.test(html)) fail(page, 'falta canonical');

  // (k) navegación completa
  const hrefs = new Set((html.match(/<a\b[^>]*>/gi) ?? []).map((tag) => attr(tag, 'href')));
  for (const path of requiredNav) {
    if (!hrefs.has(`${base}${path}`)) fail(page, `falta el enlace de navegación a ${base}${path}`);
  }
}

for (const [title, pages] of titles) if (pages.length > 1) fail(pages.join(', '), `<title> repetido: "${title}"`);
for (const [d, pages] of descriptions) if (pages.length > 1) fail(pages.join(', '), `description repetida: "${d.slice(0, 60)}…"`);

// (f) paleta en CSS y (h) en JS
const palette = new Set(['#f2efe9', '#1a1a1a', '#b08d57']);
for (const file of cssFiles) {
  for (const lit of colorLiterals(readFileSync(file, 'utf8'))) {
    if (!palette.has(lit.toLowerCase())) fail(rel(file), `literal de color fuera de la paleta: ${lit}`);
  }
}
for (const file of jsFiles) {
  if (/model-viewer|babylon|three\.(module|min)\.js/i.test(readFileSync(file, 'utf8'))) fail(rel(file), 'referencia a una librería 3D');
}

// Fuente de los estilos: ningún literal de color fuera de tokens.css
for (const file of walk(join(root, 'src')).filter((f) => /\.(css|astro|ts)$/.test(f) && !f.endsWith('tokens.css'))) {
  const text = readFileSync(file, 'utf8');
  for (const lit of colorLiterals(text)) fail(relative(root, file).replaceAll('\\', '/'), `literal de color fuera de tokens.css: ${lit}`);
}

// (j) sitemap
const sitemapIndex = join(dist, 'sitemap-index.xml');
if (!existsSync(sitemapIndex)) {
  fail('dist/', 'falta sitemap-index.xml');
} else {
  for (const f of files.filter((x) => /sitemap-\d+\.xml$/.test(x))) {
    const xml = readFileSync(f, 'utf8');
    if (xml.includes('/pedido/')) fail(rel(f), 'el sitemap incluye /pedido/');
    if (/404/.test(xml)) fail(rel(f), 'el sitemap incluye la 404');
  }
}

function colorLiterals(text) {
  const found = [];
  for (const m of text.matchAll(/(?<![\w&\/-])#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])/g)) {
    // En HTML, `&#39;` y anclas como #contenido no son colores; los hex de 3 a 8 dígitos sí.
    found.push(`#${m[1]}`);
  }
  for (const m of text.matchAll(/\b(rgba?|hsla?)\(/gi)) found.push(`${m[1]}(`);
  return found;
}

if (failures.length > 0) {
  console.error(`✖ La verificación de dist/ encontró ${failures.length} problema(s):\n`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}

console.log(`✔ dist/ verificado: ${htmlFiles.length} páginas HTML (${productPages.length} fichas), ${cssFiles.length} CSS, ${jsFiles.length} JS.`);
