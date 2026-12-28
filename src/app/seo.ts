import type { Metadata } from 'next';

export const siteUrl = 'https://catalog-engineering.pages.dev';
export const previewBuild = process.env.NEXT_PUBLIC_CE_PREVIEW === 'true';
const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '');
if (configured !== undefined && configured !== siteUrl) {
  throw new Error('Use the approved Catalog Engineering origin for discovery.');
}

export const siteName = 'Catalog Engineering';
export const siteDescription =
  'Free browser-based tools for CSV and XLSX catalogs: validate Shopify CSV structure, find duplicate SKUs, check barcodes, compare supplier costs and prepare reviewed catalog updates.';

const socialImage = {
  url: '/social/catalog-preview.jpg',
  width: 1200,
  height: 675,
  alt: 'Illustrated product catalog with SKU, descriptions, inventory, costs and barcodes',
};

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
      images: [socialImage],
    },
    twitter: {
      card: 'summary_large_image',
      images: [socialImage.url],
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
