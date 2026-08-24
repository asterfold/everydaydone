import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SITE_NAME, SITE_URL } from '../../site-config';
import { toolDetails, type ToolSlug } from '../../tool-details';
import ToolWorkspace from './tool-workspace';

export function generateStaticParams() {
  return Object.keys(toolDetails).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tool = toolDetails[slug as ToolSlug];
  if (!tool) return {};
  const path = `/tools/${slug}`;
  return {
    title: `${tool.title} | EverydayDone`,
    description: tool.description,
    alternates: { canonical: path },
    openGraph: { title: `${tool.title} | EverydayDone`, description: tool.description, url: path, type: 'website' },
    twitter: { title: `${tool.title} | EverydayDone`, description: tool.description, card: 'summary_large_image' },
  };
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = toolDetails[slug as ToolSlug];
  if (!tool) notFound();
  const toolUrl = `${SITE_URL}/tools/${slug}`;
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: tool.title,
    url: toolUrl,
    description: tool.description,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires a modern web browser with JavaScript enabled.',
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
    },
  };

  return <>
    <script dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} type="application/ld+json" />
    <ToolWorkspace slug={slug as ToolSlug} tool={tool} />
  </>;
}
