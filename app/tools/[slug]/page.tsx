import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ToolWorkspace from './tool-workspace';

const toolDetails = {
  'gst-calculator': { title: 'GST Calculator', description: 'Add or remove Australian GST and see the full breakdown.', category: 'Money', mark: '%', accent: 'blue' },
  'currency-converter': { title: 'Currency Converter', description: 'Convert AUD and major world currencies using current reference rates.', category: 'Money', mark: 'A$', accent: 'yellow' },
  'pdf-tools': { title: 'PDF Tools', description: 'Merge, extract and rearrange PDF pages without uploading your files.', category: 'Files', mark: 'PDF', accent: 'coral' },
  'image-compressor': { title: 'Image Compressor', description: 'Resize and compress an image directly in your browser.', category: 'Files', mark: 'IMG', accent: 'mint' },
  'date-calculator': { title: 'Date Calculator', description: 'Calculate date differences, exact age and weekdays.', category: 'Everyday', mark: '31', accent: 'violet' },
  'fuel-cost-calculator': { title: 'Fuel Cost Calculator', description: 'Estimate fuel, trip cost and the amount per person.', category: 'Everyday', mark: 'KM', accent: 'green' },
} as const;

type Slug = keyof typeof toolDetails;

export function generateStaticParams() {
  return Object.keys(toolDetails).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tool = toolDetails[slug as Slug];
  if (!tool) return {};
  return {
    title: `${tool.title} | EverydayDone`,
    description: tool.description,
    openGraph: { title: `${tool.title} | EverydayDone`, description: tool.description, images: [] },
    twitter: { title: `${tool.title} | EverydayDone`, description: tool.description, images: [] },
  };
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = toolDetails[slug as Slug];
  if (!tool) notFound();
  return <ToolWorkspace slug={slug as Slug} tool={tool} />;
}
