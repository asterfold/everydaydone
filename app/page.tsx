'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowsLeftRight,
  ArrowDown,
  ArrowUpRight,
  HandTap,
  DeviceMobile,
  Calculator,
  CalendarBlank,
  CheckCircle,
  Clock,
  FilePdf,
  FileArrowDown,
  FolderOpen,
  GasPump,
  ImageSquare,
  Images,
  IdentificationCard,
  Key,
  Lightning,
  MagicWand,
  MagnifyingGlass,
  CookingPot,
  QrCode,
  Receipt,
  Ruler,
  ShieldCheck,
  ShoppingCart,
  Shuffle,
  HouseLine,
  Percent,
  MoneyWavy,
  Signature,
  ShieldSlash,
  Bank,
} from '@phosphor-icons/react';
import Brand from './brand';
import { products, type Product } from './products';

const toolIcons = {
  gst: Calculator,
  currency: ArrowsLeftRight,
  date: CalendarBlank,
  fuel: GasPump,
  pdf: FilePdf,
  image: ImageSquare,
  unit: Ruler,
  qr: QrCode,
  decision: Shuffle,
  password: Key,
  appliance: Lightning,
  value: ShoppingCart,
  bill: Receipt,
  recipe: CookingPot,
  photo: IdentificationCard,
  condition: HouseLine,
  pdfMerge: FilePdf,
  heic: ImageSquare,
  invoice: Receipt,
  discount: Percent,
  salary: MoneyWavy,
  timezone: Clock,
  pdfCompress: FileArrowDown,
  pdfSign: Signature,
  imagesPdf: Images,
  photoPrivacy: ShieldSlash,
  loan: Bank,
};

const tools = [
  { title: 'GST Calculator', description: 'Add GST to a price or work backwards from a GST-inclusive total.', category: 'Calculate', icon: 'gst', href: '/tools/gst-calculator', keywords: 'tax australia invoice price percent' },
  { title: 'Date Calculator', description: 'Find the gap between dates, your exact age or weekdays in a period.', category: 'Calculate', icon: 'date', href: '/tools/date-calculator', keywords: 'age birthday weekdays workdays calendar difference' },
  { title: 'Fuel Cost Calculator', description: 'Estimate fuel needed, total trip cost and each person’s share.', category: 'Calculate', icon: 'fuel', href: '/tools/fuel-cost-calculator', keywords: 'petrol trip car distance litres split' },
  { title: 'Appliance Running Cost', description: 'See what an appliance costs by the hour, week, month and year.', category: 'Calculate', icon: 'appliance', href: '/tools/appliance-running-cost', keywords: 'electricity power watts kwh tariff heater energy bill' },
  { title: 'Best Value Comparator', description: 'Compare pack sizes, prices and units to find the better buy.', category: 'Calculate', icon: 'value', href: '/tools/best-value-comparator', keywords: 'grocery supermarket unit price kg litre grams deal value' },
  { title: 'Itemised Bill Splitter', description: 'Assign each item, then divide tax, tips and shared costs fairly.', category: 'Calculate', icon: 'bill', href: '/tools/itemised-bill-splitter', keywords: 'restaurant receipt friends tax tip shared dinner split' },
  { title: 'Recipe Scaler', description: 'Scale ingredient quantities for a different number of servings.', category: 'Calculate', icon: 'recipe', href: '/tools/recipe-scaler', keywords: 'cooking baking servings portions ingredients fractions' },
  { title: 'Discount Calculator', description: 'Calculate sale savings, stacked discounts and the final price after tax.', category: 'Calculate', icon: 'discount', href: '/tools/discount-calculator', keywords: 'sale percentage percent shopping saving tax final price' },
  { title: 'Salary Converter', description: 'Compare annual, monthly, weekly, daily and hourly pay using your real work hours.', category: 'Calculate', icon: 'salary', href: '/tools/salary-converter', keywords: 'wage pay job offer hourly annual overtime income' },
  { title: 'Currency Converter', description: 'Convert AUD and major currencies using daily ECB reference rates.', category: 'Convert', icon: 'currency', href: '/tools/currency-converter', keywords: 'exchange fx usd cny eur gbp jpy nzd cad sgd' },
  { title: 'Unit Converter', description: 'Convert length, weight, volume, temperature, area and speed.', category: 'Convert', icon: 'unit', href: '/tools/unit-converter', keywords: 'measurement metric imperial kg lb cm feet celsius fahrenheit' },
  { title: 'Time Zone Planner', description: 'Find a practical meeting time across cities without daylight-saving guesswork.', category: 'Convert', icon: 'timezone', href: '/tools/time-zone-planner', keywords: 'timezone world clock meeting travel city dst time difference' },
  { title: 'QR Code Generator', description: 'Create QR codes for links, Wi-Fi and useful property information.', category: 'Generate', icon: 'qr', href: '/tools/qr-code-generator', keywords: 'landlord rental property wifi contact qr welcome sheet' },
  { title: 'Decision Picker', description: 'Pick from a list, generate a number or settle a simple yes or no.', category: 'Generate', icon: 'decision', href: '/tools/decision-picker', keywords: 'random choice names wheel dice yes no select' },
  { title: 'Password Generator', description: 'Create a strong random password locally in this browser.', category: 'Generate', icon: 'password', href: '/tools/password-generator', keywords: 'secure random key symbols privacy' },
  { title: 'Invoice Generator', description: 'Create a clean itemised invoice PDF locally with tax, dates and payment notes.', category: 'Generate', icon: 'invoice', href: '/tools/invoice-generator', keywords: 'freelance small business bill pdf client payment tax quote' },
  { title: 'PDF Tools', description: 'Merge PDFs or extract and rearrange only the pages you need.', category: 'Files', icon: 'pdf', href: '/tools/pdf-tools', keywords: 'merge split extract pages arrange document' },
  { title: 'Merge PDF', description: 'Combine several PDF files in your chosen order without uploading them.', category: 'Files', icon: 'pdfMerge', href: '/tools/merge-pdf', keywords: 'join combine pdf documents scans private offline' },
  { title: 'Image Compressor', description: 'Resize an image, reduce its file size and convert its format.', category: 'Files', icon: 'image', href: '/tools/image-compressor', keywords: 'photo resize compress jpg png webp quality' },
  { title: 'HEIC Converter', description: 'Turn iPhone HEIC or HEIF photos into compatible JPG or PNG files locally.', category: 'Files', icon: 'heic', href: '/tools/heic-converter', keywords: 'iphone photo heif jpg jpeg png convert upload form' },
  { title: 'Photo & Form Resizer', description: 'Prepare a JPG to exact dimensions and a maximum file size.', category: 'Files', icon: 'photo', href: '/tools/photo-form-resizer', keywords: 'passport application photo dpi kb dimensions government form jpg' },
  { title: 'Move-In Condition Report', description: 'Record room conditions and export a clear move-in PDF.', category: 'Files', icon: 'condition', href: '/tools/move-in-condition-report', keywords: 'rental tenant landlord inspection photos condition entry report' },
  { title: 'PDF Compressor', description: 'Make a large PDF easier to upload or email without sending it anywhere.', category: 'Files', icon: 'pdfCompress', href: '/tools/pdf-compressor', keywords: 'reduce pdf file size compress upload email private flatten' },
  { title: 'PDF Signer', description: 'Add a drawn or typed signature and date to a PDF locally.', category: 'Files', icon: 'pdfSign', href: '/tools/pdf-signer', keywords: 'sign fill signature document date adobe private' },
  { title: 'Images & PDF', description: 'Turn photos into one PDF or export PDF pages as images.', category: 'Files', icon: 'imagesPdf', href: '/tools/images-pdf-converter', keywords: 'jpg png webp photo image to pdf pdf to image scans' },
  { title: 'Photo Privacy Cleaner', description: 'Remove location, date and camera details before sharing a photo.', category: 'Files', icon: 'photoPrivacy', href: '/tools/photo-privacy-cleaner', keywords: 'remove exif metadata gps location camera photo privacy' },
  { title: 'Loan Extra Payment Calculator', description: 'See how extra repayments could change interest and payoff time.', category: 'Calculate', icon: 'loan', href: '/tools/loan-extra-payment-calculator', keywords: 'mortgage car loan repayment overpayment interest amortization payoff' },
] as const;

type Category = 'All tools' | 'Calculate' | 'Convert' | 'Generate' | 'Files';
type Tool = (typeof tools)[number];

const categories: { name: Exclude<Category, 'All tools'>; description: string; Icon: typeof Calculator }[] = [
  { name: 'Calculate', description: 'Do the maths. Get answers quickly.', Icon: Calculator },
  { name: 'Convert', description: 'Switch values and measurements.', Icon: ArrowsLeftRight },
  { name: 'Generate', description: 'Create what you need in seconds.', Icon: MagicWand },
  { name: 'Files', description: 'Work with files here in your browser.', Icon: FolderOpen },
];

export default function Home() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category>('All tools');
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      if ((event.key === '/' || (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey))) && document.activeElement?.tagName !== 'INPUT') {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', focusSearch);
    return () => window.removeEventListener('keydown', focusSearch);
  }, []);

  const visibleTools = useMemo(() => {
    const search = query.trim().toLowerCase();
    return tools.filter((tool) => {
      const matchesCategory = category === 'All tools' || tool.category === category;
      const matchesSearch = !search || `${tool.title} ${tool.description} ${tool.category} ${tool.keywords}`.toLowerCase().includes(search);
      return matchesCategory && matchesSearch;
    });
  }, [category, query]);

  const visibleCategories = categories.filter((item) => category === 'All tools' || item.name === category);

  return (
    <main className="shelf-page">
      <header className="shelf-topbar">
        <div className="shelf-brand"><Brand /><p>Small apps. Useful tools.</p></div>
        <nav className="portfolio-nav" aria-label="Main navigation">
          <a href="#apps">Our apps</a>
          <a href="#web-tools">Web tools</a>
          <a href="mailto:support@everydaydone.app">Support</a>
        </nav>
      </header>

      <div className="shelf-shell">
        <section className="portfolio-intro" aria-labelledby="home-heading">
          <div className="portfolio-kicker"><DeviceMobile size={17} aria-hidden="true" /> MADE FOR EVERYDAY LIFE</div>
          <div className="portfolio-intro-content">
            <div><h1 id="home-heading">Everyday life.<br /><span>Simply done.</span></h1><p>Discover a family of helpful Android apps and free browser tools. Spend less time on little tasks and more time on what matters.</p></div>
            <div className="portfolio-actions"><a className="portfolio-primary" href="#apps">Explore our apps <ArrowDown size={18} aria-hidden="true" /></a><a className="portfolio-secondary" href="#web-tools">Use free web tools <ArrowDown size={18} aria-hidden="true" /></a></div>
          </div>
        </section>

        <section className="portfolio-section" id="apps" aria-labelledby="apps-heading">
          <div className="portfolio-section-heading"><div><p className="portfolio-section-label">THE EVERYDAYDONE FAMILY</p><h2 id="apps-heading">Our apps</h2><p>Thoughtful apps for the things you do every day. Visit each product website to learn more.</p></div><span className="portfolio-count">{products.length} Android apps</span></div>
          <div className="portfolio-grid">{products.map((product) => <ProductCard key={product.name} product={product} />)}</div>
        </section>

        <section className="portfolio-tools-section" id="web-tools" aria-labelledby="tools-heading">
        <div className="shelf-intro">
          <div><p className="portfolio-section-label">READY WHEN YOU ARE</p><h2 id="tools-heading">Free web tools</h2><p>Search or browse {tools.length} practical tools. No account required.</p></div>
          <form className="shelf-search" onSubmit={(event) => { event.preventDefault(); searchRef.current?.focus(); }} role="search">
            <MagnifyingGlass size={34} aria-hidden="true" />
            <input ref={searchRef} onChange={(event) => setQuery(event.target.value)} aria-label="Search web tools" placeholder="Search tools or type a command…" type="search" value={query} />
            <button type="submit">Search <kbd>⌘K</kbd></button>
          </form>
        </div>

        <nav className="shelf-filters" aria-label="Tool categories">
          {(['All tools', ...categories.map((item) => item.name)] as Category[]).map((item) => (
            <button aria-pressed={category === item} className={category === item ? 'active' : ''} key={item} onClick={() => setCategory(item)} type="button">{item}</button>
          ))}
          <span>{visibleTools.length} {visibleTools.length === 1 ? 'tool' : 'tools'}</span>
        </nav>

        <section className="shelf-directory" aria-live="polite">
          {visibleCategories.map((group) => {
            const groupTools = visibleTools.filter((tool) => tool.category === group.name);
            if (!groupTools.length) return null;
            return <ToolBand group={group} key={group.name} tools={groupTools} />;
          })}
          {visibleTools.length === 0 && <div className="shelf-empty"><CheckCircle size={32} aria-hidden="true" /><strong>No matching tool yet</strong><p>Try “PDF”, “convert”, “property” or “random”.</p><button onClick={() => { setQuery(''); setCategory('All tools'); }} type="button">Show all tools</button></div>}
        </section>

        <div className="shelf-trust portfolio-web-trust" aria-label="Browser tool privacy"><span><ShieldCheck size={20} aria-hidden="true" />No account required for web tools</span><span><FolderOpen size={20} aria-hidden="true" />Selected files stay on this device</span></div>
        </section>
        <footer className="shelf-footer portfolio-footer"><p>Browser tool inputs and selected files are not stored. We use cookie-free, aggregate site analytics.</p><p>Questions? <a href="mailto:support@everydaydone.app">Contact support</a> · <strong>Built with care.</strong></p></footer>
      </div>
    </main>
  );
}

function ProductCard({ product }: { product: Product }) {
  const content = <><div className="portfolio-card-top"><div className="portfolio-app-icon">{product.icon ? (
      // The small, first-party app icons are served as static assets, including SVGs.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={product.icon} alt="" width={64} height={64} />
    ) : <HandTap size={34} weight="duotone" aria-hidden="true" />}</div><span className="portfolio-app-category">{product.category}</span></div><h3>{product.name}</h3><p>{product.description}</p><span className="portfolio-card-action">{product.href ? <>Visit website <ArrowUpRight size={17} aria-hidden="true" /></> : 'Coming soon'}</span></>;
  return product.href ? <a className="portfolio-card" href={product.href} aria-label={`Visit ${product.name} website`}>{content}</a> : <article className="portfolio-card portfolio-card-upcoming">{content}</article>;
}

function ToolBand({ group, tools: groupTools }: { group: (typeof categories)[number]; tools: readonly Tool[] }) {
  const GroupIcon = group.Icon;
  return <section className={`shelf-band shelf-band-${group.name.toLowerCase()}`}>
    <header><span><GroupIcon size={25} weight="bold" aria-hidden="true" /></span><div><h2>{group.name}</h2><p>{group.description}</p></div></header>
    <div className="shelf-tools">{groupTools.map((tool) => <ToolTile key={tool.title} tool={tool} />)}</div>
  </section>;
}

function ToolTile({ tool }: { tool: Tool }) {
  const ToolIcon = toolIcons[tool.icon];
  return <a className="shelf-tool" href={tool.href}><ToolIcon className="shelf-tool-icon" size={31} weight="regular" aria-hidden="true" /><h3>{tool.title}</h3><p>{tool.description}</p></a>;
}
