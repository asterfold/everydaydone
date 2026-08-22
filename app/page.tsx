/* Vinext's current Link prefetch runtime is unstable; full document links are intentional. */
/* eslint-disable @next/next/no-html-link-for-pages */

const tools = [
  { title: 'GST Calculator', description: 'Add or remove 10% Australian GST.', example: '$100 + GST → $110', category: 'Money', mark: '%', accent: 'blue', href: '/tools/gst-calculator' },
  { title: 'Currency Converter', description: 'Convert AUD and major currencies.', example: 'AUD ⇄ USD, CNY & more', category: 'Money', mark: 'A$', accent: 'yellow', href: '/tools/currency-converter', popular: true },
  { title: 'PDF Tools', description: 'Merge, extract or rearrange PDF pages.', example: 'Processed privately', category: 'Files', mark: 'PDF', accent: 'coral', href: '/tools/pdf-tools', popular: true },
  { title: 'Image Compressor', description: 'Make images smaller and easier to share.', example: 'JPG, PNG & WebP', category: 'Files', mark: 'IMG', accent: 'mint', href: '/tools/image-compressor' },
  { title: 'Date Calculator', description: 'Work out age, days and weekdays.', example: 'Dates made simple', category: 'Everyday', mark: '31', accent: 'violet', href: '/tools/date-calculator' },
  { title: 'Fuel Cost Calculator', description: 'Estimate a trip and split the cost.', example: 'Distance + fuel price', category: 'Everyday', mark: 'KM', accent: 'green', href: '/tools/fuel-cost-calculator' },
];

export default function Home() {
  return (
    <main className="home-page">
      <header className="home-header">
        <a className="brand" href="/" aria-label="EverydayDone home"><span className="brand-mark" aria-hidden="true">E</span><span>EverydayDone</span></a>
        <nav aria-label="Tool categories"><a href="#tools">All tools</a><a href="#money">Money</a><a href="#files">Files</a><a href="#everyday">Everyday</a></nav>
        <span className="no-account"><i aria-hidden="true" /> No account needed</span>
      </header>

      <section className="home-hero">
        <div>
          <p className="home-kicker">Free, simple everyday utilities</p>
          <h1>Get the small<br />stuff <em>done.</em></h1>
        </div>
        <div className="hero-side">
          <p>Clear calculators and private file helpers. Choose what you need and start straight away.</p>
          <a className="browse-button" href="#tools">Choose a tool <span aria-hidden="true">↓</span></a>
        </div>
      </section>

      <section className="home-tools" id="tools">
        <div className="home-section-heading">
          <div><span className="section-number">01</span><h2>Choose a tool</h2></div>
          <p>Click any card to open it. Every tool is ready to use.</p>
        </div>
        <div className="home-tool-grid">
          {tools.map((tool, index) => (
            <a className="home-tool-card" href={tool.href} key={tool.title} id={index === 0 ? 'money' : index === 2 ? 'files' : index === 4 ? 'everyday' : undefined}>
              <div className="home-card-top">
                <div className={`tool-mark ${tool.accent}`} aria-hidden="true">{tool.mark}</div>
                <div className="home-card-badges"><span>{tool.category}</span>{tool.popular && <b>Popular</b>}</div>
              </div>
              <h3>{tool.title}</h3>
              <p>{tool.description}</p>
              <small>{tool.example}</small>
              <span className="open-tool">Open tool <b aria-hidden="true">→</b></span>
            </a>
          ))}
        </div>
      </section>

      <section className="trust-strip" aria-label="Product benefits">
        <div><strong>Free to use</strong><span>No trial and no hidden payment step.</span></div>
        <div><strong>No account</strong><span>Open a tool and use it immediately.</span></div>
        <div><strong>Private files</strong><span>PDFs and images stay on your device.</span></div>
      </section>

      <footer className="home-footer"><a className="brand" href="/"><span className="brand-mark" aria-hidden="true">E</span><span>EverydayDone</span></a><p>Everyday tasks, simply done.</p><p>Made for real life in Australia.</p></footer>
    </main>
  );
}
