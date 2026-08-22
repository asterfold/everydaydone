import Link from 'next/link';

const tools = [
  { title: 'GST Calculator', description: 'Add or remove Australian GST in seconds.', category: 'Money', mark: '%', accent: 'blue', href: '/tools/gst-calculator' },
  { title: 'Currency Converter', description: 'Convert AUD and major currencies with current rates.', category: 'Money', mark: 'A$', accent: 'yellow', href: '/tools/currency-converter' },
  { title: 'PDF Tools', description: 'Merge, split and rearrange PDF pages privately.', category: 'Files', mark: 'PDF', accent: 'coral', href: '/tools/pdf-tools' },
  { title: 'Image Compressor', description: 'Resize images and make them easier to share.', category: 'Files', mark: 'IMG', accent: 'mint', href: '/tools/image-compressor' },
  { title: 'Date Calculator', description: 'Calculate ages, date differences and workdays.', category: 'Everyday', mark: '31', accent: 'violet', href: '/tools/date-calculator' },
  { title: 'Fuel Cost Calculator', description: 'Estimate trip fuel costs and split the total.', category: 'Everyday', mark: 'KM', accent: 'green', href: '/tools/fuel-cost-calculator' },
];

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <Link className="brand" href="/" aria-label="EverydayDone home"><span className="brand-mark" aria-hidden="true">E</span><span>EverydayDone</span></Link>
        <nav aria-label="Main navigation"><a href="#money">Money</a><a href="#files">Files</a><a href="#everyday">Everyday</a></nav>
        <a className="all-tools" href="#tools">All tools <span aria-hidden="true">↘</span></a>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><span /> Useful things, minus the fuss</p>
          <h1>Small tasks.<br /><em>Simply done.</em></h1>
          <p className="hero-description">Handy everyday calculators and file tools that are quick, clear and ready when you are.</p>
        </div>
        <div className="hero-note" aria-label="Privacy note"><span className="note-number">01</span><p><strong>No sign-up needed.</strong><br />Open a tool and get it done.</p></div>
      </section>

      <section className="tools-section" id="tools">
        <div className="section-heading">
          <div><p className="eyebrow"><span /> Pick a tool</p><h2>What do you need<br />help with?</h2></div>
          <p className="tool-count">06 useful tools<br />and growing</p>
        </div>
        <div className="tool-grid">
          {tools.map((tool, index) => (
            <Link className="tool-card" href={tool.href} key={tool.title} id={index === 0 ? 'money' : index === 2 ? 'files' : index === 4 ? 'everyday' : undefined}>
              <div className={`tool-mark ${tool.accent}`} aria-hidden="true">{tool.mark}</div>
              <div className="card-meta"><span>{tool.category}</span><span>0{index + 1}</span></div>
              <h3>{tool.title}</h3><p>{tool.description}</p><span className="card-arrow" aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </section>

      <footer><Link className="brand footer-brand" href="/"><span className="brand-mark" aria-hidden="true">E</span><span>EverydayDone</span></Link><p>Everyday tasks, simply done.</p><p>Made for real life in Australia.</p></footer>
    </main>
  );
}
