import type { Metadata } from 'next';

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ||
  'https://catalog-engineering.pages.dev';

export const siteName = 'Catalog Engineering';
export const siteDescription =
  'Free browser-based tools for CSV and XLSX catalogs: validate Shopify CSV structure, find duplicate SKUs, check barcodes, compare supplier costs and prepare reviewed catalog updates.';

type PublicPath = '/' | `/${string}/`;

export function publicMetadata(
  path: PublicPath,
  title: string,
  description: string,
): Metadata {
  const fullTitle = path === '/' ? title : `${title} | ${siteName}`;
  return {
    title: path === '/' ? { absolute: fullTitle } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName,
      title: fullTitle,
      description,
      url: path,
    },
    twitter: {
      card: 'summary',
      title: fullTitle,
      description,
    },
  };
}

export const verification: Metadata['verification'] = {
  google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
  other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
    ? { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
    : undefined,
};
