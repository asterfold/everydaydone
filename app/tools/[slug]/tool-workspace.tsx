'use client';

/* Blob URL previews are local browser output, so Next Image optimization cannot process them. */
/* eslint-disable @next/next/no-img-element */
/* Vinext's current Link prefetch runtime is unstable; full document links are intentional. */
/* eslint-disable @next/next/no-html-link-for-pages */

import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowSquareOut, ArrowsLeftRight } from '@phosphor-icons/react';
import Brand from '../../brand';

type Tool = { title: string; description: string; category: string; mark: string; accent: string };
type Slug = 'gst-calculator' | 'currency-converter' | 'pdf-tools' | 'image-compressor' | 'date-calculator' | 'fuel-cost-calculator';

const currencies = ['AUD', 'USD', 'CNY', 'EUR', 'GBP', 'JPY', 'NZD', 'CAD', 'SGD'];
const money = (value: number, currency = 'AUD') => new Intl.NumberFormat('en-AU', { style: 'currency', currency, maximumFractionDigits: currency === 'JPY' ? 0 : 2 }).format(Number.isFinite(value) ? value : 0);
const today = () => new Date().toISOString().slice(0, 10);

type ToolGuide = { label: string; facts: [string, string][]; bestFor: string[]; result: string; steps: string[]; note: string; source?: { label: string; href: string } };

const toolGuides: Record<Slug, ToolGuide> = {
  'gst-calculator': { label: 'Australian money', facts: [['Rule used', '10% GST'], ['Calculation', 'Instant'], ['Account', 'Not required']], bestFor: ['Checking an invoice total', 'Finding GST inside a retail price', 'Quoting a GST-exclusive job'], result: 'Shows the price before GST, GST amount and final GST-inclusive total.', steps: ['Enter the price you already have.', 'Choose Add GST or Remove GST.', 'Read all three parts of the price breakdown.'], note: 'This is a mathematical estimate, not tax advice. Some Australian goods and services are GST-free or input-taxed.' },
  'currency-converter': { label: 'Official daily rates', facts: [['Currencies', '9'], ['Provider', 'ECB via Frankfurter'], ['Refresh', 'Business days'], ['Rate type', 'Reference']], bestFor: ['Checking an approximate overseas price', 'Comparing a foreign invoice in AUD', 'Planning travel or a transfer'], result: 'Shows the converted amount, the one-unit exchange rate and the exact date of the published rate.', steps: ['Enter the amount to convert.', 'Choose the original and destination currencies.', 'Check the published rate date before relying on the result.'], note: 'This is a genuine official reference rate, but it is not an intraday market quote. Banks, cards and transfer services add their own margin and fees.', source: { label: 'European Central Bank reference rates', href: 'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html' } },
  'pdf-tools': { label: 'Private file helper', facts: [['Uploads', 'None'], ['Processing', 'This browser'], ['Output', 'New PDF']], bestFor: ['Joining scans into one document', 'Keeping only selected pages', 'Changing pages into the right order'], result: 'Creates a new downloadable PDF while leaving every original file unchanged.', steps: ['Choose Merge PDFs or Extract or arrange.', 'Select the PDF files from this device.', 'Create the new file and save the download.'], note: 'Files are processed in this browser and are not sent to EverydayDone. Password-protected or damaged PDFs may need to be unlocked first.' },
  'image-compressor': { label: 'Private image helper', facts: [['Uploads', 'None'], ['Formats', 'JPG · PNG · WebP'], ['Processing', 'This browser']], bestFor: ['Making a photo easier to email', 'Reducing an upload below a size limit', 'Converting PNG, JPG and WebP'], result: 'Shows a preview and compares the original file size with the newly compressed file.', steps: ['Choose a JPG, PNG or WebP image.', 'Set the target width, format and quality.', 'Compress the image, compare sizes and download it.'], note: 'PNG keeps transparency. JPG is widely compatible; WebP often makes photos smaller. Enlarging a small image will not restore missing detail.' },
  'date-calculator': { label: 'Calendar helper', facts: [['Modes', '3'], ['Date basis', 'Your device'], ['Holidays', 'Not excluded']], bestFor: ['Counting days between two dates', 'Calculating age precisely', 'Counting Monday-to-Friday days'], result: 'Returns total days and weeks, years/months/days, or an inclusive weekday count depending on the selected mode.', steps: ['Choose Date difference, Exact age or Weekdays.', 'Enter the date or date range.', 'Read the breakdown for the selected mode.'], note: 'Weekday mode includes both start and end dates when they are weekdays. It removes weekends but does not remove Australian public holidays.' },
  'fuel-cost-calculator': { label: 'Trip cost planner', facts: [['Distance', 'Kilometres'], ['Consumption', 'L / 100 km'], ['Currency', 'AUD']], bestFor: ['Budgeting a road trip', 'Comparing vehicle fuel costs', 'Splitting petrol between friends'], result: 'Estimates litres required, the whole trip cost and an equal cost per person.', steps: ['Enter the trip distance and vehicle consumption.', 'Enter the current pump price per litre.', 'Set the number of people sharing the cost.'], note: 'This is an estimate. Traffic, terrain, load, tyre pressure, weather and driving style can all change real fuel use.' },
};

const relatedTools: Record<Slug, { title: string; href: string }[]> = {
  'gst-calculator': [{ title: 'Currency Converter', href: '/tools/currency-converter' }, { title: 'Fuel Cost Calculator', href: '/tools/fuel-cost-calculator' }],
  'currency-converter': [{ title: 'GST Calculator', href: '/tools/gst-calculator' }, { title: 'Fuel Cost Calculator', href: '/tools/fuel-cost-calculator' }],
  'pdf-tools': [{ title: 'Image Compressor', href: '/tools/image-compressor' }, { title: 'Date Calculator', href: '/tools/date-calculator' }],
  'image-compressor': [{ title: 'PDF Tools', href: '/tools/pdf-tools' }, { title: 'Date Calculator', href: '/tools/date-calculator' }],
  'date-calculator': [{ title: 'Fuel Cost Calculator', href: '/tools/fuel-cost-calculator' }, { title: 'GST Calculator', href: '/tools/gst-calculator' }],
  'fuel-cost-calculator': [{ title: 'Currency Converter', href: '/tools/currency-converter' }, { title: 'Date Calculator', href: '/tools/date-calculator' }],
};

function Result({ label, value, large = false }: { label: string; value: string; large?: boolean }) {
  return <div className={`result-row ${large ? 'large' : ''}`}><span>{label}</span><strong>{value}</strong></div>;
}

function GSTCalculator() {
  const [amount, setAmount] = useState('100');
  const [mode, setMode] = useState<'add' | 'remove'>('add');
  const input = Number(amount) || 0;
  const gst = mode === 'add' ? input * 0.1 : input / 11;
  const before = mode === 'add' ? input : input - gst;
  const total = mode === 'add' ? input + gst : input;
  return <div className="calculator-layout"><div className="input-panel"><fieldset className="segmented"><legend className="sr-only">Calculation type</legend><button className={mode === 'add' ? 'active' : ''} onClick={() => setMode('add')} type="button">Add GST</button><button className={mode === 'remove' ? 'active' : ''} onClick={() => setMode('remove')} type="button">Remove GST</button></fieldset><label>Amount (AUD)<span className="money-input"><b>$</b><input inputMode="decimal" min="0" onChange={(e) => setAmount(e.target.value)} type="number" value={amount} /></span></label><div className="quick-values" aria-label="Quick amounts">{['50', '100', '250', '1000'].map((value) => <button key={value} onClick={() => setAmount(value)} type="button">${value}</button>)}</div><p className="field-note">Australian GST is calculated at 10%.</p></div><div className="result-panel"><p className="panel-label">Your result</p><Result label="Price before GST" value={money(before)} /><Result label="GST amount" value={money(gst)} /><Result label="Total including GST" value={money(total)} large /></div></div>;
}

function CurrencyConverter() {
  const [amount, setAmount] = useState('100');
  const [from, setFrom] = useState('AUD');
  const [to, setTo] = useState('USD');
  const [quote, setQuote] = useState<{ pair: string; rate: number; date: string; error?: string } | null>(null);
  useEffect(() => {
    if (from === to) return;
    const controller = new AbortController();
    const pair = `${from}-${to}`;
    fetch(`https://api.frankfurter.dev/v2/rate/${from}/${to}?providers=ECB`, { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error('Rate unavailable'); return response.json(); })
      .then((data) => setQuote({ pair, rate: data.rate, date: data.date }))
      .catch((reason) => { if (reason.name !== 'AbortError') setQuote({ pair, rate: 0, date: '', error: 'We could not load the latest rate. Please try again.' }); });
    return () => controller.abort();
  }, [from, to]);
  const pair = `${from}-${to}`;
  const rate = from === to ? 1 : quote?.pair === pair ? quote.rate : null;
  const rateDate = from === to ? today() : quote?.pair === pair ? quote.date : '';
  const error = quote?.pair === pair ? quote.error : '';
  const converted = (Number(amount) || 0) * (rate || 0);
  const swap = () => { setFrom(to); setTo(from); };
  return <div className="calculator-layout"><div className="input-panel"><label>Amount<span className="money-input"><input inputMode="decimal" min="0" onChange={(e) => setAmount(e.target.value)} type="number" value={amount} /></span></label><div className="quick-values" aria-label="Quick amounts">{['1', '100', '500', '1000'].map((value) => <button key={value} onClick={() => setAmount(value)} type="button">{value}</button>)}</div><div className="currency-row"><label>From<select onChange={(e) => setFrom(e.target.value)} value={from}>{currencies.map((item) => <option key={item}>{item}</option>)}</select></label><button className="swap-button" onClick={swap} type="button" aria-label="Swap currencies"><ArrowsLeftRight size={20} weight="bold" aria-hidden="true" /></button><label>To<select onChange={(e) => setTo(e.target.value)} value={to}>{currencies.map((item) => <option key={item}>{item}</option>)}</select></label></div><p className="field-note"><strong>Data:</strong> latest ECB daily reference rate, delivered by the open-source Frankfurter API.</p></div><div className="result-panel"><p className="panel-label">Converted amount</p>{error ? <p className="error-message">{error}</p> : rate === null ? <p className="loading">Loading the latest daily rate…</p> : <><p className="big-result">{money(converted, to)}</p><Result label={`1 ${from}`} value={`${rate.toLocaleString('en-AU', { maximumFractionDigits: 6 })} ${to}`} /><Result label="Published" value={rateDate} /><p className="result-note">Official reference rate — useful for estimates, not the price your bank guarantees.</p></>}</div></div>;
}

function parsePageOrder(value: string, pageCount: number) {
  if (!value.trim()) return Array.from({ length: pageCount }, (_, index) => index);
  const pages: number[] = [];
  for (const part of value.split(',')) {
    const token = part.trim();
    if (/^\d+$/.test(token)) pages.push(Number(token) - 1);
    else if (/^\d+-\d+$/.test(token)) {
      const [start, end] = token.split('-').map(Number);
      const step = start <= end ? 1 : -1;
      for (let page = start; step > 0 ? page <= end : page >= end; page += step) pages.push(page - 1);
    } else throw new Error(`“${token}” is not a valid page or range.`);
  }
  if (!pages.length || pages.some((page) => page < 0 || page >= pageCount)) throw new Error(`Use page numbers between 1 and ${pageCount}.`);
  return pages;
}

function download(bytes: Uint8Array, filename: string, type: string) {
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a'); anchor.href = url; anchor.download = filename; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function PDFTools() {
  const [mode, setMode] = useState<'merge' | 'arrange'>('merge');
  const [files, setFiles] = useState<File[]>([]);
  const [source, setSource] = useState<File | null>(null);
  const [order, setOrder] = useState('');
  const [status, setStatus] = useState('');
  const merge = async () => {
    if (files.length < 2) { setStatus('Choose at least two PDF files.'); return; }
    try { setStatus('Preparing your PDF…'); const { PDFDocument } = await import('pdf-lib'); const output = await PDFDocument.create(); for (const file of files) { const input = await PDFDocument.load(await file.arrayBuffer()); const pages = await output.copyPages(input, input.getPageIndices()); pages.forEach((page) => output.addPage(page)); } download(await output.save(), 'everydaydone-merged.pdf', 'application/pdf'); setStatus('Done — your merged PDF has downloaded.'); } catch { setStatus('We could not process one of those files. Check that each file is a valid PDF.'); }
  };
  const arrange = async () => {
    if (!source) { setStatus('Choose a PDF file first.'); return; }
    try { setStatus('Preparing your PDF…'); const { PDFDocument } = await import('pdf-lib'); const input = await PDFDocument.load(await source.arrayBuffer()); const pageOrder = parsePageOrder(order, input.getPageCount()); const output = await PDFDocument.create(); const pages = await output.copyPages(input, pageOrder); pages.forEach((page) => output.addPage(page)); download(await output.save(), 'everydaydone-pages.pdf', 'application/pdf'); setStatus('Done — your new PDF has downloaded.'); } catch (reason) { setStatus(reason instanceof Error ? reason.message : 'We could not process that PDF.'); }
  };
  return <div className="file-tool"><fieldset className="segmented file-tabs"><legend className="sr-only">PDF action</legend><button className={mode === 'merge' ? 'active' : ''} onClick={() => { setMode('merge'); setStatus(''); }} type="button">Merge PDFs</button><button className={mode === 'arrange' ? 'active' : ''} onClick={() => { setMode('arrange'); setStatus(''); }} type="button">Extract or arrange</button></fieldset>{mode === 'merge' ? <div className="drop-panel"><span className="upload-mark">PDF + PDF</span><h2>Combine PDF files</h2><p>Select two or more files. They will be combined in the order shown.</p><label className="file-button">Choose PDF files<input accept="application/pdf" multiple onChange={(e) => setFiles(Array.from(e.target.files || []))} type="file" /></label>{files.length > 0 && <ol className="file-list">{files.map((file) => <li key={`${file.name}-${file.size}`}><span>{file.name}</span><small>{(file.size / 1024 / 1024).toFixed(2)} MB</small></li>)}</ol>}<button className="primary-button" disabled={files.length < 2} onClick={merge} type="button">Merge and download</button></div> : <div className="drop-panel"><span className="upload-mark">1—3</span><h2>Keep or rearrange pages</h2><p>Enter pages as a list or range. You can change their order too.</p><label className="file-button">Choose one PDF<input accept="application/pdf" onChange={(e) => setSource(e.target.files?.[0] || null)} type="file" /></label>{source && <p className="chosen-file">Selected: <strong>{source.name}</strong></p>}<label className="order-field">Pages and order<input onChange={(e) => setOrder(e.target.value)} placeholder="e.g. 1-3, 6, 5" value={order} /><small>Leave blank to keep every page.</small></label><button className="primary-button" disabled={!source} onClick={arrange} type="button">Create and download</button></div>}<p className="privacy-line">Your PDFs are processed on this device and are never uploaded.</p>{status && <p className="tool-status" role="status">{status}</p>}</div>;
}

function ImageCompressor() {
  const [file, setFile] = useState<File | null>(null);
  const [width, setWidth] = useState('1600');
  const [quality, setQuality] = useState(80);
  const [format, setFormat] = useState('image/jpeg');
  const [output, setOutput] = useState<{ url: string; size: number; name: string } | null>(null);
  const [status, setStatus] = useState('');
  const preview = useMemo(() => file ? URL.createObjectURL(file) : '', [file]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  useEffect(() => () => { if (output) URL.revokeObjectURL(output.url); }, [output]);
  const compress = async () => {
    if (!file) return;
    try {
      setStatus('Compressing your image…');
      const image = new Image(); image.src = preview;
      await new Promise<void>((resolve, reject) => { image.onload = () => resolve(); image.onerror = () => reject(new Error('Invalid image')); });
      const targetWidth = Math.max(1, Number(width) || image.naturalWidth); const targetHeight = Math.round(image.naturalHeight * targetWidth / image.naturalWidth);
      const canvas = document.createElement('canvas'); canvas.width = targetWidth; canvas.height = targetHeight; const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas unavailable');
      if (format === 'image/jpeg') { context.fillStyle = '#fff'; context.fillRect(0, 0, targetWidth, targetHeight); }
      context.drawImage(image, 0, 0, targetWidth, targetHeight);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, format, quality / 100));
      if (!blob) throw new Error('Image conversion failed');
      if (output) URL.revokeObjectURL(output.url);
      const extension = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';
      setOutput({ url: URL.createObjectURL(blob), size: blob.size, name: `everydaydone-image.${extension}` }); setStatus('Your image is ready.');
    } catch {
      setStatus('We could not process that image. Try a JPG, PNG or WebP file.');
    }
  };
  return <div className="image-layout"><div className="input-panel"><label className="file-button image-picker">Choose an image<input accept="image/jpeg,image/png,image/webp" onChange={(event) => { setFile(event.target.files?.[0] || null); setOutput(null); setStatus(''); }} type="file" /></label>{file && <div className="image-preview"><img alt="Selected image preview" src={preview} /><span>{file.name}<small>{(file.size / 1024 / 1024).toFixed(2)} MB</small></span></div>}<div className="two-fields"><label>Width (pixels)<input min="1" onChange={(e) => setWidth(e.target.value)} type="number" value={width} /></label><label>Format<select onChange={(e) => setFormat(e.target.value)} value={format}><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option><option value="image/png">PNG</option></select></label></div><label>Quality <span>{quality}%</span><input className="range" max="100" min="20" onChange={(e) => setQuality(Number(e.target.value))} type="range" value={quality} /></label><button className="primary-button" disabled={!file} onClick={compress} type="button">Compress image</button></div><div className="result-panel image-result"><p className="panel-label">Compressed image</p>{output ? <><img alt="Compressed image preview" src={output.url} /><Result label="Original size" value={`${((file?.size || 0) / 1024 / 1024).toFixed(2)} MB`} /><Result label="New size" value={`${(output.size / 1024 / 1024).toFixed(2)} MB`} large /><a className="primary-button download-button" download={output.name} href={output.url}>Download image</a></> : <p className="empty-result">Your compressed image will appear here.</p>}</div><p className="privacy-line span-all">Your image stays on this device and is never uploaded.</p>{status && <p className="tool-status span-all" role="status">{status}</p>}</div>;
}

function countWeekdays(start: Date, end: Date) {
  let count = 0; const first = new Date(Math.min(start.getTime(), end.getTime())); const last = new Date(Math.max(start.getTime(), end.getTime()));
  while (first <= last) { const day = first.getDay(); if (day !== 0 && day !== 6) count++; first.setDate(first.getDate() + 1); }
  return count;
}

function DateCalculator() {
  const [mode, setMode] = useState<'difference' | 'age' | 'workdays'>('difference');
  const [start, setStart] = useState('2026-01-01'); const [end, setEnd] = useState(today()); const [birth, setBirth] = useState('1990-01-01');
  const startDate = new Date(`${start}T00:00:00`); const endDate = new Date(`${end}T00:00:00`); const days = Math.round(Math.abs(endDate.getTime() - startDate.getTime()) / 86400000);
  const birthday = new Date(`${birth}T00:00:00`); const now = new Date(); let years = now.getFullYear() - birthday.getFullYear(); let months = now.getMonth() - birthday.getMonth(); let dateDays = now.getDate() - birthday.getDate(); if (dateDays < 0) { months--; dateDays += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); } if (months < 0) { years--; months += 12; }
  return <div className="date-tool"><fieldset className="segmented three"><legend className="sr-only">Date calculation</legend><button className={mode === 'difference' ? 'active' : ''} onClick={() => setMode('difference')} type="button">Date difference</button><button className={mode === 'age' ? 'active' : ''} onClick={() => setMode('age')} type="button">Exact age</button><button className={mode === 'workdays' ? 'active' : ''} onClick={() => setMode('workdays')} type="button">Weekdays</button></fieldset><div className="calculator-layout">{mode === 'age' ? <div className="input-panel"><label>Date of birth<input max={today()} onChange={(e) => setBirth(e.target.value)} type="date" value={birth} /></label></div> : <div className="input-panel two-fields"><label>Start date<input onChange={(e) => setStart(e.target.value)} type="date" value={start} /></label><label>End date<input onChange={(e) => setEnd(e.target.value)} type="date" value={end} /></label></div>}<div className="result-panel"><p className="panel-label">Your result</p>{mode === 'age' ? <><p className="big-result">{years} years</p><Result label="Months" value={String(months)} /><Result label="Days" value={String(dateDays)} /></> : mode === 'workdays' ? <><p className="big-result">{countWeekdays(startDate, endDate)} weekdays</p><p className="result-note">Counts Monday to Friday, including the start and end date. Public holidays are not removed.</p></> : <><p className="big-result">{days.toLocaleString('en-AU')} days</p><Result label="Complete weeks" value={Math.floor(days / 7).toLocaleString('en-AU')} /><Result label="Remaining days" value={String(days % 7)} /></>}</div></div></div>;
}

function FuelCalculator() {
  const [distance, setDistance] = useState('300'); const [consumption, setConsumption] = useState('8.5'); const [price, setPrice] = useState('1.85'); const [people, setPeople] = useState('2');
  const litres = (Number(distance) || 0) * (Number(consumption) || 0) / 100; const total = litres * (Number(price) || 0); const each = total / Math.max(1, Number(people) || 1);
  return <div className="calculator-layout"><div className="input-panel fuel-fields"><label>Trip distance (km)<input inputMode="decimal" min="0" onChange={(e) => setDistance(e.target.value)} type="number" value={distance} /></label><label>Fuel consumption (L/100km)<input inputMode="decimal" min="0" onChange={(e) => setConsumption(e.target.value)} step="0.1" type="number" value={consumption} /></label><label>Fuel price ($/L)<input inputMode="decimal" min="0" onChange={(e) => setPrice(e.target.value)} step="0.01" type="number" value={price} /></label><label>People sharing<input inputMode="numeric" min="1" onChange={(e) => setPeople(e.target.value)} step="1" type="number" value={people} /></label></div><div className="result-panel"><p className="panel-label">Estimated trip cost</p><p className="big-result">{money(total)}</p><Result label="Fuel needed" value={`${litres.toFixed(1)} L`} /><Result label="Cost per person" value={money(each)} large /><p className="result-note">Estimate only. Actual consumption varies with your vehicle, load, traffic and driving conditions.</p></div></div>;
}

export default function ToolWorkspace({ slug, tool }: { slug: Slug; tool: Tool }) {
  const guide = toolGuides[slug];
  return <main className="tool-page tool-page-v2"><header className="tool-nav"><Brand dark /><a className="back-link" href="/"><ArrowLeft size={17} weight="bold" aria-hidden="true" /> Search tools</a><span className="nav-status"><i /> Ready to use</span></header><section className="tool-shell"><aside className="tool-identity"><div className={`tool-mark ${tool.accent}`} aria-hidden="true">{tool.mark}</div><p className="tool-category">{guide.label}</p><h1>{tool.title}</h1><p className="tool-description">{tool.description}</p><section className="identity-section"><p className="identity-label">Best for</p><ul>{guide.bestFor.map((item) => <li key={item}>{item}</li>)}</ul></section><section className="identity-section"><p className="identity-label">What you get</p><p>{guide.result}</p></section><div className="identity-trust"><span><b>Free</b>No account</span><span><b>{slug === 'currency-converter' ? 'Verified' : 'Private'}</b>{slug === 'currency-converter' ? 'Named source' : 'Safe by design'}</span></div><dl>{guide.facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>{guide.source && <a className="source-link" href={guide.source.href} rel="noreferrer" target="_blank">View source: {guide.source.label}<ArrowSquareOut size={15} aria-hidden="true" /></a>}</aside><div className="tool-body"><div className="workspace-heading"><span>Workspace</span><p>{slug === 'pdf-tools' || slug === 'image-compressor' ? 'Your files stay in this browser.' : 'Change any value — results update as you go.'}</p></div><section className="workspace">{slug === 'gst-calculator' && <GSTCalculator />}{slug === 'currency-converter' && <CurrencyConverter />}{slug === 'pdf-tools' && <PDFTools />}{slug === 'image-compressor' && <ImageCompressor />}{slug === 'date-calculator' && <DateCalculator />}{slug === 'fuel-cost-calculator' && <FuelCalculator />}</section><section className="tool-explainer"><div><p className="support-label">How to use it</p><ol>{guide.steps.map((step, index) => <li key={step}><span>0{index + 1}</span><p>{step}</p></li>)}</ol></div><aside><p className="support-label">Good to know</p><p>{guide.note}</p></aside></section><section className="related-tools"><p className="support-label">Try another tool</p><div>{relatedTools[slug].map((related) => <a href={related.href} key={related.href}>{related.title}<ArrowRight size={18} weight="bold" aria-hidden="true" /></a>)}</div></section></div></section><footer className="tool-footer"><Brand dark /><p>Clear answers. No account needed.</p></footer></main>;
}
