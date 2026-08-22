'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, MagnifyingGlass } from '@phosphor-icons/react';
import Brand from './brand';

const tools = [
  { title: 'GST Calculator', description: 'Add GST to a price or work backwards from a GST-inclusive total.', features: ['Add or remove 10% GST', 'See pre-tax, GST and total'], category: 'Money', mark: '%', accent: 'blue', href: '/tools/gst-calculator', keywords: 'tax australia invoice price' },
  { title: 'Currency Converter', description: 'Convert AUD and eight major currencies using daily ECB reference rates.', features: ['Official daily reference data', 'Rate date shown with every result'], category: 'Money', mark: 'A$', accent: 'yellow', href: '/tools/currency-converter', popular: true, keywords: 'exchange fx usd cny eur gbp jpy nzd cad sgd' },
  { title: 'PDF Tools', description: 'Combine several PDFs or keep and reorder only the pages you need.', features: ['Merge multiple PDF files', 'Extract and rearrange pages'], category: 'Files', mark: 'PDF', accent: 'coral', href: '/tools/pdf-tools', popular: true, keywords: 'merge extract pages arrange document' },
  { title: 'Image Compressor', description: 'Resize an image, reduce its file size and convert its format.', features: ['JPG, PNG and WebP', 'Choose width and quality'], category: 'Files', mark: 'IMG', accent: 'mint', href: '/tools/image-compressor', keywords: 'photo resize compress convert quality' },
  { title: 'Date Calculator', description: 'Find the gap between dates, your exact age or weekdays in a period.', features: ['Days and complete weeks', 'Exact age and weekday count'], category: 'Everyday', mark: '31', accent: 'violet', href: '/tools/date-calculator', keywords: 'age birthday weekdays workdays calendar difference' },
  { title: 'Fuel Cost Calculator', description: 'Estimate fuel needed, total trip cost and each person’s share.', features: ['Distance and consumption estimate', 'Split costs between travellers'], category: 'Everyday', mark: 'KM', accent: 'green', href: '/tools/fuel-cost-calculator', keywords: 'petrol trip car distance litres split' },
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
    <main className="home-page">
      <header className="home-header">
        <Brand />
        <label className="header-search">
          <MagnifyingGlass size={18} aria-hidden="true" />
          <input ref={searchRef} onChange={(event) => setQuery(event.target.value)} placeholder="Search tools" type="search" value={query} />
          <kbd>/</kbd>
        </label>
        <span className="no-account"><i aria-hidden="true" /> No account needed</span>
      </header>

      <section className="home-hero">
        <div>
          <p className="home-kicker">Everyday utilities · No sign-up</p>
          <h1>Simple tools for<br /><em>everyday jobs.</em></h1>
        </div>
        <div className="hero-side">
          <p>Quick calculators and private file helpers for the small jobs that should not need a complicated app.</p>
        </div>
      </section>

      <section className="home-tools" id="tools">
        <div className="home-section-heading">
          <div><span className="section-number">01</span><h2>{query ? 'Search results' : 'All tools'}</h2></div>
          <p>{filteredTools.length} {filteredTools.length === 1 ? 'tool' : 'tools'} {query ? `matching “${query}”` : 'ready to use'}</p>
        </div>
        <div className="home-tool-grid">
          {filteredTools.map((tool) => (
            <a className="home-tool-card" href={tool.href} key={tool.title}>
              <div className="home-card-top">
                <div className={`tool-mark ${tool.accent}`} aria-hidden="true">{tool.mark}</div>
                <div className="home-card-badges"><span>{tool.category}</span>{tool.popular && <b>Popular</b>}</div>
              </div>
              <h3>{tool.title}</h3>
              <p>{tool.description}</p>
              <ul>{tool.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
              <span className="open-tool">Open tool <ArrowRight size={19} weight="bold" aria-hidden="true" /></span>
            </a>
          ))}
        </div>
        {filteredTools.length === 0 && <div className="no-tools"><strong>No matching tool yet.</strong><p>Try a simpler search such as “PDF”, “money”, “date” or “image”.</p><button onClick={() => setQuery('')} type="button">Clear search</button></div>}
      </section>

      <section className="trust-strip" aria-label="Product benefits">
        <div><strong>Free to use</strong><span>No trial and no hidden payment step.</span></div>
        <div><strong>No account</strong><span>Open a tool and use it immediately.</span></div>
        <div><strong>Private files</strong><span>PDFs and images stay on your device.</span></div>
      </section>

      <footer className="home-footer"><Brand /><p>Everyday tasks, simply done.</p><p>Made for real life in Australia.</p></footer>
    </main>
  );
}
