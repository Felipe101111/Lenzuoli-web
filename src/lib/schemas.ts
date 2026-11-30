import { z } from 'astro/zod';

export const CATEGORY_SLUGS = ['comedor', 'dormitorio', 'cocina', 'bano', 'placard', 'huellitas'] as const;

const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const slug = z.string().regex(slugPattern, 'slug inválido (solo minúsculas, números y guiones)');
const text = z.string().trim().min(1);
const variantList = (label: string) =>
  z
    .array(text.refine((v) => !v.includes('|'), `${label}: no puede contener el carácter "|"`))
    .min(1)
    .refine((list) => new Set(list).size === list.length, `${label}: hay valores duplicados`);

export const CategorySchema = z
  .object({
    slug: slug.refine((s) => (CATEGORY_SLUGS as readonly string[]).includes(s), 'categoría fuera de las 6 permitidas'),
    name: text,
    description: text,
    image: text,
    imageAlt: text,
    order: z.number().int(),
    theme: z.enum(['default', 'warm']).optional(),
    seoTitle: text.optional(),
    seoDescription: text.optional(),
  })
  .strict();

export const ProductSchema = z
  .object({
    slug,
    name: text,
    categories: z.array(slug).min(1),
    description: text,
    material: text,
    sizes: variantList('sizes'),
    colors: variantList('colors'),
    images: z.array(z.object({ src: text, alt: text }).strict()).min(1),
    specs: z.array(z.object({ label: text, value: text }).strict()).optional(),
    featured: z.boolean().optional(),
    model3d: z.record(z.unknown()).optional(),
    draft: z.boolean().optional(),
    seoTitle: text.optional(),
    seoDescription: text.optional(),
  })
  .strict();

const titleText = z.object({ title: text, text }).strict();

export const SiteSchema = z
  .object({
    brand: z
      .object({
        name: text,
        tagline: text,
        institutionalText: text,
        story: z.array(text).nullable(),
        storyPreview: text.nullable(),
      })
      .strict(),
    whatsapp: z
      .object({
        number: z
          .string()
          .regex(/^\d{8,15}$/, 'número inválido (solo dígitos con código de país, 8 a 15)')
          .nullable(),
        greeting: text,
        closing: text,
      })
      .strict(),
    contact: z
      .object({
        email: text.nullable(),
        instagram: z.object({ handle: text, url: z.string().url() }).strict().nullable(),
      })
      .strict(),
    howToBuy: z.array(titleText).length(3),
    whyLenzuoli: z.array(titleText).length(3),
    shipping: z
      .object({
        coverage: text,
        costsNote: text,
        zones: z.array(z.object({ name: text, note: text }).strict()).nullable(),
      })
      .strict(),
    faq: z.array(z.object({ q: text, a: text.nullable(), source: z.literal('artisanNotice').optional() }).strict()),
    payments: text.nullable(),
    returnsPolicy: text.nullable(),
    legal: z.object({ artisanNotice: text }).strict(),
    seo: z.object({ defaultDescription: text, ogImage: text }).strict(),
  })
  .strict();

export type Category = z.infer<typeof CategorySchema>;
export type Product = z.infer<typeof ProductSchema>;
export type SiteConfig = z.infer<typeof SiteSchema>;

export interface CatalogInput {
  categories: unknown;
  products: unknown;
  site: unknown;
}

export interface CatalogData {
  categories: Category[];
  products: Product[];
  site: SiteConfig;
}

function formatIssues(file: string, owner: string | null, error: z.ZodError): string[] {
  return error.issues.map((issue) => {
    const where = issue.path.join('.') || '(raíz)';
    return `${file}${owner ? ` [${owner}]` : ''}: ${where} → ${issue.message}`;
  });
}

/** Valida los tres JSON y sus referencias cruzadas. Devuelve datos o la lista de errores legibles. */
export function parseCatalog(input: CatalogInput): { data?: CatalogData; errors: string[] } {
  const errors: string[] = [];

  const categories: Category[] = [];
  if (!Array.isArray(input.categories)) {
    errors.push('categories.json: debe ser un arreglo');
  } else {
    input.categories.forEach((raw, i) => {
      const parsed = CategorySchema.safeParse(raw);
      if (parsed.success) categories.push(parsed.data);
      else errors.push(...formatIssues('categories.json', (raw as { slug?: string })?.slug ?? `#${i}`, parsed.error));
    });
    const seen = new Set<string>();
    for (const c of categories) {
      if (seen.has(c.slug)) errors.push(`categories.json [${c.slug}]: slug duplicado`);
      seen.add(c.slug);
    }
    for (const required of CATEGORY_SLUGS) {
      if (!seen.has(required)) errors.push(`categories.json: falta la categoría "${required}"`);
    }
  }

  const products: Product[] = [];
  if (!Array.isArray(input.products)) {
    errors.push('products.json: debe ser un arreglo');
  } else {
    const categorySlugs = new Set(categories.map((c) => c.slug));
    const seen = new Set<string>();
    input.products.forEach((raw, i) => {
      const parsed = ProductSchema.safeParse(raw);
      if (!parsed.success) {
        errors.push(...formatIssues('products.json', (raw as { slug?: string })?.slug ?? `#${i}`, parsed.error));
        return;
      }
      const p = parsed.data;
      products.push(p);
      if (seen.has(p.slug)) errors.push(`products.json [${p.slug}]: slug duplicado`);
      seen.add(p.slug);
      for (const cat of p.categories) {
        if (!categorySlugs.has(cat)) errors.push(`products.json [${p.slug}]: la categoría "${cat}" no existe en categories.json`);
      }
    });
  }

  const siteParsed = SiteSchema.safeParse(input.site);
  if (!siteParsed.success) errors.push(...formatIssues('site.json', null, siteParsed.error));

  if (errors.length > 0 || !siteParsed.success) return { errors };
  return { data: { categories, products, site: siteParsed.data }, errors };
}
