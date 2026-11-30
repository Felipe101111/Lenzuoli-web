import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseCatalog } from '../../src/lib/schemas';

const read = (name: string) => JSON.parse(readFileSync(new URL(`../../src/data/${name}.json`, import.meta.url), 'utf8'));
const seed = () => ({ categories: read('categories'), products: read('products'), site: read('site') });

const baseProduct = {
  slug: 'producto-ok',
  name: 'Producto',
  categories: ['dormitorio'],
  description: 'Descripción',
  material: 'Lino',
  sizes: ['Queen'],
  colors: ['Arena'],
  images: [{ src: 'productos/x.jpg', alt: 'Texto alternativo' }],
};

function withProduct(overrides: Record<string, unknown>, remove: string[] = []) {
  const data = seed();
  const product: Record<string, unknown> = { ...baseProduct, ...overrides };
  for (const key of remove) delete product[key];
  return { ...data, products: [product] };
}

const errorsOf = (input: ReturnType<typeof seed>) => parseCatalog(input).errors.join('\n');

describe('parseCatalog', () => {
  it('acepta el seed (6 categorías, productos de ejemplo y site.json)', () => {
    const result = parseCatalog(seed());
    expect(result.errors).toEqual([]);
    expect(result.data?.categories).toHaveLength(6);
  });

  it('acepta un producto sin specs, con una sola foto y un solo tamaño/color', () => {
    expect(parseCatalog(withProduct({})).errors).toEqual([]);
  });

  it('acepta un producto con model3d reservado y lo deja pasar', () => {
    const result = parseCatalog(withProduct({ model3d: { src: 'futuro.glb' } }));
    expect(result.errors).toEqual([]);
    expect(result.data?.products[0].model3d).toEqual({ src: 'futuro.glb' });
  });

  it('rechaza campos de precio', () => {
    expect(errorsOf(withProduct({ price: 1000 }))).toMatch(/price|Unrecognized/);
  });

  it('rechaza slug inválido y duplicado', () => {
    expect(errorsOf(withProduct({ slug: 'Slug Inválido' }))).toMatch(/slug/);
    const data = seed();
    const dup = { ...data, products: [baseProduct, { ...baseProduct }] };
    expect(errorsOf(dup)).toMatch(/slug duplicado/);
  });

  it('rechaza producto sin categoría o con categoría inexistente', () => {
    expect(errorsOf(withProduct({ categories: [] }))).toMatch(/categories/);
    expect(errorsOf(withProduct({ categories: ['inexistente'] }))).toMatch(/no existe en categories\.json/);
  });

  it('rechaza sizes/colors vacíos, duplicados o con "|"', () => {
    expect(errorsOf(withProduct({ sizes: [] }))).toMatch(/sizes/);
    expect(errorsOf(withProduct({ colors: ['Arena', 'Arena'] }))).toMatch(/duplicados/);
    expect(errorsOf(withProduct({ colors: ['Arena|Gris'] }))).toMatch(/\|/);
  });

  it('rechaza imagen sin alt', () => {
    expect(errorsOf(withProduct({ images: [{ src: 'productos/x.jpg' }] }))).toMatch(/alt/);
    expect(errorsOf(withProduct({ images: [{ src: 'productos/x.jpg', alt: '' }] }))).toMatch(/alt/);
  });

  it('rechaza un número de WhatsApp inválido y acepta null o dígitos', () => {
    const data = seed();
    data.site.whatsapp.number = '+54 11';
    expect(errorsOf(data)).toMatch(/número inválido/);
    data.site.whatsapp.number = '5491100000000';
    expect(parseCatalog(data).errors).toEqual([]);
  });

  describe('productos draft', () => {
    afterEach(() => {
      vi.unstubAllEnvs();
      vi.resetModules();
    });

    const loadSlugs = async () => {
      vi.resetModules();
      return (await import('../../src/lib/data')).products.map((p) => p.slug);
    };

    it('quedan fuera en producción', async () => {
      vi.stubEnv('DEV', false);
      vi.stubEnv('MODE', 'production');
      expect(await loadSlugs()).toEqual([]);
    });

    it('entran con MODE === "drafts"', async () => {
      vi.stubEnv('DEV', false);
      vi.stubEnv('MODE', 'drafts');
      expect((await loadSlugs()).length).toBeGreaterThan(0);
    });
  });

  it('exige las 6 categorías y el aviso artesanal', () => {
    const data = seed();
    expect(errorsOf({ ...data, categories: data.categories.slice(1) })).toMatch(/falta la categoría/);
    delete data.site.legal.artisanNotice;
    expect(errorsOf(data)).toMatch(/artisanNotice/);
  });
});
