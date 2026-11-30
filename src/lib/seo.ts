export type SeoType = 'website' | 'product';

export interface SeoProps {
  title: string;
  description: string;
  image?: string;
  type?: SeoType;
  canonical: string;
}

export const MAX_TITLE = 60;
export const MAX_DESCRIPTION = 160;

function truncate(value: string, max: number): string {
  const clean = value.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

export const seoTitle = (value: string) => truncate(value, MAX_TITLE);
export const seoDescription = (value: string) => truncate(value, MAX_DESCRIPTION);

export function organizationJsonLd(input: { name: string; url: string; logo: string; description: string; sameAs?: string[] }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: input.name,
    url: input.url,
    logo: input.logo,
    description: input.description,
    ...(input.sameAs && input.sameAs.length > 0 ? { sameAs: input.sameAs } : {}),
  };
}
