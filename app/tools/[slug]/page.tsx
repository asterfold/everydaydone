import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ToolWorkspace from './tool-workspace';

const toolDetails = {
  'gst-calculator': { title: 'GST Calculator', description: 'Add 10% Australian GST to a price or remove it from a GST-inclusive total, with every part of the calculation shown.', category: 'Money', mark: '%', accent: 'blue' },
  'currency-converter': { title: 'Currency Converter', description: 'Convert between AUD and eight major currencies using the latest available European Central Bank daily reference rate.', category: 'Money', mark: 'A$', accent: 'yellow' },
  'pdf-tools': { title: 'PDF Tools', description: 'Merge several PDFs, extract selected pages or change their order entirely in your browser without uploading the documents.', category: 'Files', mark: 'PDF', accent: 'coral' },
  'image-compressor': { title: 'Image Compressor', description: 'Resize, compress and convert JPG, PNG or WebP images locally, then compare the original and new file sizes.', category: 'Files', mark: 'IMG', accent: 'mint' },
  'date-calculator': { title: 'Date Calculator', description: 'Calculate the exact gap between two dates, a person’s age, or the number of Monday-to-Friday weekdays in a period.', category: 'Everyday', mark: '31', accent: 'violet' },
  'fuel-cost-calculator': { title: 'Fuel Cost Calculator', description: 'Estimate litres needed and total trip cost from distance, fuel consumption and pump price, then split it between travellers.', category: 'Everyday', mark: 'KM', accent: 'green' },
  'unit-converter': { title: 'Unit Converter', description: 'Convert common length, weight, volume, temperature, area and speed units with an immediate result and conversion formula.', category: 'Convert', mark: 'UNIT', accent: 'blue' },
  'qr-code-generator': { title: 'QR Code Generator', description: 'Create downloadable QR codes for links, Wi-Fi details or a practical property information card without storing the content.', category: 'Generate', mark: 'QR', accent: 'yellow' },
  'decision-picker': { title: 'Decision Picker', description: 'Pick a random item from a list, generate a number inside a range or settle a simple yes-or-no decision.', category: 'Generate', mark: 'PICK', accent: 'violet' },
  'password-generator': { title: 'Password Generator', description: 'Generate a strong random password locally with control over length, character sets and ambiguous characters.', category: 'Generate', mark: 'KEY', accent: 'mint' },
  'appliance-running-cost': { title: 'Appliance Running Cost', description: 'Turn an appliance wattage, daily use and electricity tariff into clear hourly, weekly, monthly and yearly cost estimates.', category: 'Calculate', mark: 'W', accent: 'yellow' },
  'best-value-comparator': { title: 'Best Value Comparator', description: 'Compare differently sized grocery packs and prices using one consistent unit, then see the cheapest option and percentage saved.', category: 'Calculate', mark: '$/U', accent: 'green' },
  'itemised-bill-splitter': { title: 'Itemised Bill Splitter', description: 'Assign receipt items to the people who shared them, then distribute tax and tip proportionally for a fair total.', category: 'Calculate', mark: 'BILL', accent: 'violet' },
  'recipe-scaler': { title: 'Recipe Scaler', description: 'Change a recipe from its original serving size to the number you need, including common whole and fractional quantities.', category: 'Calculate', mark: 'x', accent: 'coral' },
  'photo-form-resizer': { title: 'Photo & Form Resizer', description: 'Crop and prepare a JPG to exact pixel or millimetre dimensions and a maximum file size, entirely inside this browser.', category: 'Files', mark: 'ID', accent: 'blue' },
  'move-in-condition-report': { title: 'Move-In Condition Report', description: 'Create a room-by-room rental condition record with notes and local photos, then export it as a PDF for both parties to review.', category: 'Files', mark: 'HOME', accent: 'mint' },
  'merge-pdf': { title: 'Merge PDF', description: 'Combine several PDF documents into one downloadable file in the exact order you choose, entirely inside this browser.', category: 'Files', mark: 'PDF+', accent: 'coral' },
  'heic-converter': { title: 'HEIC Converter', description: 'Convert iPhone HEIC or HEIF photos into widely compatible JPG or PNG files without uploading the originals.', category: 'Files', mark: 'HEIC', accent: 'mint' },
  'invoice-generator': { title: 'Invoice Generator', description: 'Create a polished itemised invoice with tax, dates, customer details and payment notes, then download it as a PDF.', category: 'Generate', mark: 'INV', accent: 'violet' },
  'discount-calculator': { title: 'Discount Calculator', description: 'Calculate one or two sale discounts, total savings and the final price after optional tax.', category: 'Calculate', mark: '%', accent: 'yellow' },
  'salary-converter': { title: 'Salary Converter', description: 'Convert annual or hourly pay into monthly, weekly, daily and effective hourly amounts using your actual schedule.', category: 'Calculate', mark: '$/H', accent: 'green' },
  'time-zone-planner': { title: 'Time Zone Planner', description: 'Compare a date and time across major world cities, including daylight-saving changes on the selected day.', category: 'Convert', mark: 'TZ', accent: 'blue' },
  'pdf-compressor': { title: 'PDF Compressor', description: 'Reduce a PDF for email or online forms by rebuilding each page at a chosen quality, entirely inside this browser.', category: 'Files', mark: 'PDF↓', accent: 'coral' },
  'pdf-signer': { title: 'PDF Signer', description: 'Add a drawn or typed signature and optional date to a chosen PDF page without uploading the document.', category: 'Files', mark: 'SIGN', accent: 'violet' },
  'images-pdf-converter': { title: 'Images & PDF', description: 'Combine JPG, PNG or WebP images into one PDF, or export every PDF page as a JPG image.', category: 'Files', mark: 'IMG↔PDF', accent: 'blue' },
  'photo-privacy-cleaner': { title: 'Photo Privacy Cleaner', description: 'Create a clean copy of a photo without embedded location, date, camera or software metadata.', category: 'Files', mark: 'SAFE', accent: 'mint' },
  'loan-extra-payment-calculator': { title: 'Loan Extra Payment Calculator', description: 'Compare a standard loan schedule with regular or one-time extra repayments and see the estimated time and interest saved.', category: 'Calculate', mark: '$↓', accent: 'green' },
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
