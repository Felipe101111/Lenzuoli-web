// Valida src/data/*.json (esquema, slugs, referencias, imágenes en disco). Con --strict exige número de WhatsApp.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCatalog } from '../src/lib/schemas.ts';

const root = resolve(fileURLToPath(new URL('.', import.meta.url)), '..');
const strict = process.argv.includes('--strict');

function readJson(name: string): unknown {
  const file = resolve(root, 'src/data', `${name}.json`);
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch (error) {
    console.error(`✖ ${name}.json: no se pudo leer o no es JSON válido (${(error as Error).message})`);
    process.exit(1);
  }
}

const { data, errors } = parseCatalog({
  categories: readJson('categories'),
  products: readJson('products'),
  site: readJson('site'),
});

const problems = [...errors];

if (data) {
  const imagesDir = resolve(root, 'src/assets/images');
  const check = (owner: string, src: string) => {
    if (!existsSync(resolve(imagesDir, src))) {
      problems.push(`${owner}: la imagen "src/assets/images/${src}" no existe en disco`);
    }
  };
  for (const category of data.categories) check(`categories.json [${category.slug}]`, category.image);
  for (const product of data.products) {
    for (const image of product.images) check(`products.json [${product.slug}]`, image.src);
  }

  if (strict && !data.site.whatsapp.number) {
    problems.push('site.json: whatsapp.number es obligatorio para publicar (modo --strict)');
  }
}

if (problems.length > 0) {
  console.error(`✖ Se encontraron ${problems.length} problema(s) en los datos:\n`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

console.log(
  `✔ Datos válidos: ${data!.categories.length} categorías, ${data!.products.length} productos${strict ? ' (modo estricto)' : ''}.`
);
