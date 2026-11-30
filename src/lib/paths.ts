/** Antepone la base del sitio (p. ej. /Lenzuoli-web) a una ruta interna, sin duplicar barras. */
export function url(path: string = '/'): string {
  const base = (import.meta.env.BASE_URL ?? '/').replace(/\/+$/, '');
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${base}${clean}`;
}

/** URL absoluta usando el `site` configurado en Astro. */
export function absoluteUrl(path: string, site: URL | string | undefined): string {
  const origin = String(site ?? 'https://felipe101111.github.io').replace(/\/+$/, '');
  return `${origin}${url(path)}`;
}
