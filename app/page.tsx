'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { MagnifyingGlass } from '@phosphor-icons/react';
import Brand from './brand';

const tools = [
  { title: 'GST Calculator', description: 'Add GST to a price or work backwards from a GST-inclusive total.', features: ['Add or remove 10% GST', 'See pre-tax, GST and total'], category: 'Money', mark: '%', accent: 'blue', href: '/tools/gst-calculator', keywords: 'tax australia invoice price' },
  { title: 'Currency Converter', description: 'Convert AUD and eight major currencies using daily ECB reference rates.', features: ['Official daily reference data', 'Rate date shown with every result'], category: 'Money', mark: 'A$', accent: 'yellow', href: '/tools/currency-converter', popular: true, keywords: 'exchange fx usd cny eur gbp jpy nzd cad sgd' },
  { title: 'PDF Tools', description: 'Combine several PDFs or keep and reorder only the pages you need.', features: ['Merge multiple PDF files', 'Extract and rearrange pages'], category: 'Files', mark: 'PDF', accent: 'coral', href: '/tools/pdf-tools', popular: true, keywords: 'merge extract pages arrange document' },
  { title: 'Image Compressor', description: 'Resize an image, reduce its file size and convert its format.', features: ['JPG, PNG and WebP', 'Choose width and quality'], category: 'Files', mark: 'IMG', accent: 'mint', href: '/tools/image-compressor', keywords: 'photo resize compress convert quality' },
  { title: 'Date Calculator', description: 'Find the gap between dates, your exact age or weekdays in a period.', features: ['Days and complete weeks', 'Exact age and weekday count'], category: 'Everyday', mark: '31', accent: 'violet', href: '/tools/date-calculator', keywords: 'age birthday weekdays workdays calendar difference' },
  { title: 'Fuel Cost Calculator', description: 'Estimate fuel needed, total trip cost and each person’s share.', features: ['Distance and consumption estimate', 'Split costs between travellers'], category: 'Everyday', mark: 'KM', accent: 'green', href: '/tools/fuel-cost-calculator', keywords: 'petrol trip car distance litres split' },
];

const toolGroups = [
  { category: 'Money', title: 'Money tools' },
  { category: 'Files', title: 'File tools' },
  { category: 'Everyday', title: 'Everyday tools' },
];

export default function Home() {
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      if (event.key === '/' && document.activeElement?.tagName !== 'INPUT') {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', focusSearch);
    return () => window.removeEventListener('keydown', focusSearch);
  }, []);
  const filteredTools = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return tools;
    return tools.filter((tool) => `${tool.title} ${tool.description} ${tool.category} ${tool.keywords}`.toLowerCase().includes(search));
  }, [query]);

  return (
    <main className="home-page directory-page">
      <div className="directory-shell">
        <header className="directory-header">
          <Brand />
          <p>Free everyday tools. PDFs and images are processed on your device and are not uploaded.</p>
          <label className="directory-search">
            <MagnifyingGlass size={19} aria-hidden="true" />
            <input ref={searchRef} onChange={(event) => setQuery(event.target.value)} placeholder="Search tools" type="search" value={query} />
            <kbd>/</kbd>
          </label>
        </header>

        {query ? (
          <section className="directory-group">
            <div className="directory-heading"><h2>Search results</h2><span>{filteredTools.length}</span></div>
            {filteredTools.length > 0 ? <div className="directory-grid">{filteredTools.map((tool) => <ToolCard key={tool.title} tool={tool} />)}</div> : <div className="directory-empty"><strong>No matching tool yet</strong><p>Try “PDF”, “money”, “date” or “image”.</p><button onClick={() => setQuery('')} type="button">Clear search</button></div>}
          </section>
        ) : toolGroups.map((group) => {
          const groupTools = tools.filter((tool) => tool.category === group.category);
          return <section className="directory-group" key={group.category}><div className="directory-heading"><h2>{group.title}</h2><span>{groupTools.length}</span></div><div className="directory-grid">{groupTools.map((tool) => <ToolCard key={tool.title} tool={tool} />)}</div></section>;
        })}

        <footer className="directory-footer"><p><strong>6 tools</strong> · Free · No account required</p><p>Made for everyday life in Australia.</p></footer>
      </div>
    </main>
  );
}

function ToolCard({ tool }: { tool: (typeof tools)[number] }) {
  return <a className="directory-card" href={tool.href}><span className={`directory-dot ${tool.accent}`} aria-hidden="true" /><h3>{tool.title}</h3><p>{tool.description}</p></a>;
}
