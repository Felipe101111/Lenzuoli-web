import categoriesJson from '../data/categories.json';
import productsJson from '../data/products.json';
import siteJson from '../data/site.json';
import { parseCatalog, type Category, type Product } from './schemas';

const parsed = parseCatalog({ categories: categoriesJson, products: productsJson, site: siteJson });

if (!parsed.data) {
  throw new Error(`Datos inválidos en src/data/:\n - ${parsed.errors.join('\n - ')}`);
}

const includeDrafts = import.meta.env.DEV || import.meta.env.MODE === 'drafts';

export const site = parsed.data.site;
export const categories: Category[] = [...parsed.data.categories].sort((a, b) => a.order - b.order);
export const products: Product[] = parsed.data.products.filter((p) => includeDrafts || !p.draft);

export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);
export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const getProductsByCategory = (slug: string) => products.filter((p) => p.categories.includes(slug));
export const getFeaturedProducts = () => products.filter((p) => p.featured);
