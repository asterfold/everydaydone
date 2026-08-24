'use client';

/* Local Blob previews are intentionally rendered without image optimisation. */
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from 'react';
import { DownloadSimple, Eraser, UploadSimple } from '@phosphor-icons/react';

const sizeLabel = (bytes: number) => bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(2)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
const safeAscii = (value: string) => value.replace(/[–—]/g, '-').replace(/[’‘]/g, "'").replace(/[^\x20-\x7E]/g, '?');

function saveBytes(bytes: Uint8Array, filename: string, type: string) {
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function canvasBlob(canvas: HTMLCanvasElement, type: string, quality?: number) {
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
  if (!blob) throw new Error('The browser could not create the output file.');
  return blob;
}

async function loadImage(file: File) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error('Unsupported image'));
      image.src = url;
    });
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function loadPdfRenderer() {
  await import('pdfjs-dist/legacy/build/pdf.worker.mjs');
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  return pdfjs;
}

type PdfPageLike = { getViewport: (options: { scale: number }) => { width: number; height: number }; render: (options: { canvas: HTMLCanvasElement; canvasContext: CanvasRenderingContext2D; viewport: { width: number; height: number } }) => { promise: Promise<void> } };

async function renderPdfPage(page: unknown, scale: number) {
  const pdfPage = page as PdfPageLike;
  const viewport = pdfPage.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(viewport.width));
  canvas.height = Math.max(1, Math.round(viewport.height));
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) throw new Error('Canvas is unavailable.');
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  await pdfPage.render({ canvas, canvasContext: context, viewport }).promise;
  return canvas;
}

export function PDFCompressor() {
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState<'screen' | 'balanced' | 'print'>('balanced');
  const [result, setResult] = useState<{ bytes: Uint8Array; pages: number } | null>(null);
  const [status, setStatus] = useState('');
  const settings = quality === 'screen' ? { scale: 0.85, jpeg: 0.45 } : quality === 'print' ? { scale: 1.5, jpeg: 0.78 } : { scale: 1.1, jpeg: 0.6 };

  const compress = async () => {
    if (!file) return;
    try {
      setResult(null);
      setStatus('Reading the PDF on this device…');
      const [pdfjs, { PDFDocument }] = await Promise.all([loadPdfRenderer(), import('pdf-lib')]);
      const source = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
      const output = await PDFDocument.create();
      for (let number = 1; number <= source.numPages; number += 1) {
        setStatus(`Compressing page ${number} of ${source.numPages}…`);
        const page = await source.getPage(number);
        const canvas = await renderPdfPage(page, settings.scale);
        const blob = await canvasBlob(canvas, 'image/jpeg', settings.jpeg);
        const image = await output.embedJpg(await blob.arrayBuffer());
        const pdfPage = output.addPage([canvas.width, canvas.height]);
        pdfPage.drawImage(image, { x: 0, y: 0, width: canvas.width, height: canvas.height });
        canvas.width = 1;
        canvas.height = 1;
      }
      const bytes = await output.save({ useObjectStreams: true });
      setResult({ bytes, pages: source.numPages });
      setStatus(bytes.length < file.size ? 'Ready — the new PDF is smaller.' : quality === 'screen' ? 'This PDF is already more efficient than a flattened screen-quality copy.' : 'Ready, but this PDF did not become smaller at the selected quality. Try Screen quality.');
    } catch {
      setStatus('We could not compress that PDF. Check that it is valid, unlocked and not too large for this device.');
    }
  };

  const smaller = Boolean(result && file && result.bytes.length < file.size);
  return <div className="calculator-layout pdf-compress-layout"><div className="input-panel"><label className="file-button image-picker"><UploadSimple size={18} />{file ? 'Choose another PDF' : 'Choose a PDF'}<input accept="application/pdf" onChange={(event) => { setFile(event.target.files?.[0] || null); setResult(null); setStatus(''); }} type="file" /></label>{file && <div className="selected-file-summary"><strong>{file.name}</strong><span>{sizeLabel(file.size)} · original file</span></div>}<label>Compression level<select onChange={(event) => setQuality(event.target.value as typeof quality)} value={quality}><option value="screen">Screen — smallest file</option><option value="balanced">Balanced — recommended</option><option value="print">Print — clearer pages</option></select></label><p className="field-note">Pages are rebuilt as images. This is effective for scans, but removes selectable text, links and form fields.</p><button className="primary-button" disabled={!file} onClick={compress} type="button">Compress PDF</button></div><div className="result-panel"><p className="panel-label">Size comparison</p>{result && file ? <><p className="big-result">{smaller ? `${Math.round((1 - result.bytes.length / file.size) * 100)}%` : 'No'} <small>{smaller ? 'smaller' : 'reduction'}</small></p><ResultLine label="Original" value={sizeLabel(file.size)} /><ResultLine label="New version" value={sizeLabel(result.bytes.length)} large /><ResultLine label="Pages" value={String(result.pages)} />{smaller ? <button className="primary-button download-button" onClick={() => saveBytes(result.bytes, `${file.name.replace(/\.pdf$/i, '')}-compressed.pdf`, 'application/pdf')} type="button"><DownloadSimple size={18} /> Download compressed PDF</button> : <p className="result-note">{quality === 'screen' ? 'The original is already more efficient than a flattened screen-quality copy, so no larger replacement is offered.' : 'The original is already more efficient at this setting, so no larger replacement is offered. Try Screen quality.'}</p>}</> : <p className="empty-result">Your size comparison will appear here.</p>}</div>{status && <p className="tool-status span-all" role="status">{status}</p>}</div>;
}

function ResultLine({ label, value, large = false }: { label: string; value: string; large?: boolean }) {
  return <div className={`result-row ${large ? 'large' : ''}`}><span>{label}</span><strong>{value}</strong></div>;
}

export function PDFSigner() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [page, setPage] = useState('1');
  const [mode, setMode] = useState<'draw' | 'type'>('draw');
  const [typed, setTyped] = useState('Your name');
  const [position, setPosition] = useState<'bottom-right' | 'bottom-left' | 'top-right'>('bottom-right');
  const [signatureWidth, setSignatureWidth] = useState(28);
  const [includeDate, setIncludeDate] = useState(true);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [status, setStatus] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = 900;
    canvas.height = 260;
    const context = canvas.getContext('2d');
    if (context) { context.lineCap = 'round'; context.lineJoin = 'round'; context.lineWidth = 6; context.strokeStyle = '#122044'; }
  }, []);

  const point = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = event.currentTarget;
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * canvas.width / rect.width, y: (event.clientY - rect.top) * canvas.height / rect.height };
  };
  const startDraw = (event: React.PointerEvent<HTMLCanvasElement>) => { const context = event.currentTarget.getContext('2d'); if (!context) return; drawing.current = true; event.currentTarget.setPointerCapture(event.pointerId); const p = point(event); context.beginPath(); context.moveTo(p.x, p.y); };
  const moveDraw = (event: React.PointerEvent<HTMLCanvasElement>) => { if (!drawing.current) return; const context = event.currentTarget.getContext('2d'); if (!context) return; const p = point(event); context.lineTo(p.x, p.y); context.stroke(); };
  const clear = () => { const canvas = canvasRef.current; const context = canvas?.getContext('2d'); if (canvas && context) context.clearRect(0, 0, canvas.width, canvas.height); };
  const chooseFile = async (next: File | null) => {
    setFile(next); setStatus('');
    if (!next) { setPageCount(0); return; }
    try { const { PDFDocument } = await import('pdf-lib'); const pdf = await PDFDocument.load(await next.arrayBuffer()); setPageCount(pdf.getPageCount()); setPage('1'); }
    catch { setPageCount(0); setStatus('We could not read that PDF. Check that it is valid and unlocked.'); }
  };
  const sign = async () => {
    if (!file || !pageCount) return;
    try {
      setStatus('Adding the signature on this device…');
      const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
      const pdf = await PDFDocument.load(await file.arrayBuffer());
      const target = pdf.getPage(Math.min(pageCount, Math.max(1, Number(page) || 1)) - 1);
      const { width, height } = target.getSize();
      const markWidth = width * signatureWidth / 100;
      const markHeight = Math.min(markWidth * 0.29, height * 0.12);
      const x = position.endsWith('right') ? width - markWidth - width * 0.06 : width * 0.06;
      const y = position.startsWith('top') ? height - markHeight - height * 0.08 : height * 0.08;
      if (mode === 'draw') {
        const canvas = canvasRef.current;
        if (!canvas) throw new Error('Signature pad unavailable');
        const blob = await canvasBlob(canvas, 'image/png');
        const signature = await pdf.embedPng(await blob.arrayBuffer());
        target.drawImage(signature, { x, y, width: markWidth, height: markHeight });
      } else {
        const font = await pdf.embedFont(StandardFonts.TimesRomanItalic);
        const text = safeAscii(typed.trim() || 'Signature');
        const size = Math.min(markHeight * 0.78, markWidth / Math.max(4, text.length) * 1.6);
        target.drawText(text, { x, y: y + markHeight * 0.2, size, font, color: rgb(0.04, 0.09, 0.2) });
      }
      if (includeDate) {
        const font = await pdf.embedFont(StandardFonts.Helvetica);
        target.drawText(safeAscii(date), { x, y: Math.max(10, y - 13), size: 9, font, color: rgb(0.2, 0.23, 0.3) });
      }
      saveBytes(await pdf.save(), `${file.name.replace(/\.pdf$/i, '')}-signed.pdf`, 'application/pdf');
      setStatus('Done — your signed copy has downloaded. Open it and check the signature position.');
    } catch {
      setStatus('We could not create the signed copy. Try a valid, unlocked PDF and add the signature again.');
    }
  };

  return <div className="signature-tool"><div className="signature-source"><label className="file-button image-picker"><UploadSimple size={18} />{file ? 'Choose another PDF' : 'Choose a PDF'}<input accept="application/pdf" onChange={(event) => chooseFile(event.target.files?.[0] || null)} type="file" /></label>{file && <div className="selected-file-summary"><strong>{file.name}</strong><span>{sizeLabel(file.size)} · {pageCount || '—'} pages</span></div>}<fieldset className="segmented"><legend className="sr-only">Signature style</legend><button className={mode === 'draw' ? 'active' : ''} onClick={() => setMode('draw')} type="button">Draw signature</button><button className={mode === 'type' ? 'active' : ''} onClick={() => setMode('type')} type="button">Type signature</button></fieldset>{mode === 'draw' ? <div className="signature-pad-wrap"><canvas aria-label="Draw your signature" onPointerDown={startDraw} onPointerMove={moveDraw} onPointerUp={() => { drawing.current = false; }} ref={canvasRef} /><button className="secondary-button" onClick={clear} type="button"><Eraser size={17} /> Clear</button></div> : <label>Signature text<input onChange={(event) => setTyped(event.target.value)} value={typed} /><span className="typed-signature">{typed || 'Your signature'}</span></label>}</div><div className="signature-options"><p className="panel-label">Placement</p><div className="two-fields"><label>Page<input max={Math.max(1, pageCount)} min="1" onChange={(event) => setPage(event.target.value)} type="number" value={page} /></label><label>Position<select onChange={(event) => setPosition(event.target.value as typeof position)} value={position}><option value="bottom-right">Bottom right</option><option value="bottom-left">Bottom left</option><option value="top-right">Top right</option></select></label></div><label>Signature width <span>{signatureWidth}% of page</span><input className="range" max="45" min="16" onChange={(event) => setSignatureWidth(Number(event.target.value))} type="range" value={signatureWidth} /></label><label className="check-line"><input checked={includeDate} onChange={(event) => setIncludeDate(event.target.checked)} type="checkbox" /> Add a date below the signature</label>{includeDate && <label>Date<input onChange={(event) => setDate(event.target.value)} type="date" value={date} /></label>}<button className="primary-button" disabled={!file || !pageCount} onClick={sign} type="button"><DownloadSimple size={18} /> Sign and download</button><p className="field-note">This creates a visible signature mark, not a certificate-based digital signature.</p></div>{status && <p className="tool-status span-all" role="status">{status}</p>}</div>;
}

export function ImagesPDFConverter() {
  const [mode, setMode] = useState<'images' | 'pdf'>('images');
  const [images, setImages] = useState<File[]>([]);
  const [pdf, setPdf] = useState<File | null>(null);
  const [pageSize, setPageSize] = useState<'a4' | 'fit'>('a4');
  const [quality, setQuality] = useState(82);
  const [status, setStatus] = useState('');

  const imagesToPdf = async () => {
    if (!images.length) return;
    try {
      setStatus('Building the PDF on this device…');
      const { PDFDocument } = await import('pdf-lib');
      const output = await PDFDocument.create();
      for (let index = 0; index < images.length; index += 1) {
        setStatus(`Adding image ${index + 1} of ${images.length}…`);
        const source = await loadImage(images[index]);
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, 2400 / source.naturalWidth);
        canvas.width = Math.max(1, Math.round(source.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(source.naturalHeight * scale));
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Canvas unavailable');
        context.fillStyle = '#fff'; context.fillRect(0, 0, canvas.width, canvas.height); context.drawImage(source, 0, 0, canvas.width, canvas.height);
        const jpg = await canvasBlob(canvas, 'image/jpeg', quality / 100);
        const embedded = await output.embedJpg(await jpg.arrayBuffer());
        const landscape = canvas.width > canvas.height;
        const dimensions: [number, number] = pageSize === 'a4' ? (landscape ? [842, 595] : [595, 842]) : [canvas.width, canvas.height];
        const page = output.addPage(dimensions);
        const margin = pageSize === 'a4' ? 28 : 0;
        const fit = Math.min((dimensions[0] - margin * 2) / embedded.width, (dimensions[1] - margin * 2) / embedded.height);
        const width = embedded.width * fit; const height = embedded.height * fit;
        page.drawImage(embedded, { x: (dimensions[0] - width) / 2, y: (dimensions[1] - height) / 2, width, height });
      }
      saveBytes(await output.save(), 'everydaydone-images.pdf', 'application/pdf');
      setStatus(`Done — created a ${images.length}-page PDF.`);
    } catch { setStatus('We could not create the PDF. Try supported JPG, PNG or WebP images.'); }
  };

  const pdfToImages = async () => {
    if (!pdf) return;
    try {
      setStatus('Reading the PDF on this device…');
      const [pdfjs, { zipSync }] = await Promise.all([loadPdfRenderer(), import('fflate')]);
      const source = await pdfjs.getDocument({ data: new Uint8Array(await pdf.arrayBuffer()) }).promise;
      const files: Record<string, Uint8Array> = {};
      for (let number = 1; number <= source.numPages; number += 1) {
        setStatus(`Exporting page ${number} of ${source.numPages}…`);
        const page = await source.getPage(number);
        const canvas = await renderPdfPage(page, 1.6);
        const blob = await canvasBlob(canvas, 'image/jpeg', quality / 100);
        files[`page-${String(number).padStart(3, '0')}.jpg`] = new Uint8Array(await blob.arrayBuffer());
        canvas.width = 1; canvas.height = 1;
      }
      saveBytes(zipSync(files, { level: 6 }), `${pdf.name.replace(/\.pdf$/i, '')}-images.zip`, 'application/zip');
      setStatus(`Done — exported ${source.numPages} JPG images in one ZIP file.`);
    } catch { setStatus('We could not export that PDF. Check that it is valid, unlocked and not too large for this device.'); }
  };

  return <div className="file-tool converter-file-tool"><fieldset className="segmented file-tabs"><legend className="sr-only">Conversion direction</legend><button className={mode === 'images' ? 'active' : ''} onClick={() => { setMode('images'); setStatus(''); }} type="button">Images to PDF</button><button className={mode === 'pdf' ? 'active' : ''} onClick={() => { setMode('pdf'); setStatus(''); }} type="button">PDF to images</button></fieldset><div className="drop-panel"><span className="upload-mark">{mode === 'images' ? 'IMG→PDF' : 'PDF→JPG'}</span><h2>{mode === 'images' ? 'Make one PDF from photos' : 'Export every PDF page'}</h2><p>{mode === 'images' ? 'Images become pages in the order shown below.' : 'Every page becomes a JPG inside one convenient ZIP download.'}</p>{mode === 'images' ? <><label className="file-button"><UploadSimple size={18} /> Choose images<input accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => { setImages(Array.from(event.target.files || [])); setStatus(''); }} type="file" /></label>{images.length > 0 && <ol className="file-list numbered-files">{images.map((file, index) => <li key={`${file.name}-${index}`}><span><b>{index + 1}</b>{file.name}</span><small>{sizeLabel(file.size)}</small></li>)}</ol>}<div className="converter-options"><label>PDF page<select onChange={(event) => setPageSize(event.target.value as typeof pageSize)} value={pageSize}><option value="a4">A4, fit each image</option><option value="fit">Match each image</option></select></label><label>Image quality <span>{quality}%</span><input className="range" max="95" min="45" onChange={(event) => setQuality(Number(event.target.value))} type="range" value={quality} /></label></div><button className="primary-button" disabled={!images.length} onClick={imagesToPdf} type="button"><DownloadSimple size={18} /> Create PDF</button></> : <><label className="file-button"><UploadSimple size={18} /> Choose a PDF<input accept="application/pdf" onChange={(event) => { setPdf(event.target.files?.[0] || null); setStatus(''); }} type="file" /></label>{pdf && <div className="selected-file-summary"><strong>{pdf.name}</strong><span>{sizeLabel(pdf.size)} · ready to export</span></div>}<label className="quality-inline">JPG quality <span>{quality}%</span><input className="range" max="95" min="45" onChange={(event) => setQuality(Number(event.target.value))} type="range" value={quality} /></label><button className="primary-button" disabled={!pdf} onClick={pdfToImages} type="button"><DownloadSimple size={18} /> Export JPG ZIP</button></>}</div><p className="privacy-line">Every conversion happens in this browser. Nothing is uploaded.</p>{status && <p className="tool-status" role="status">{status}</p>}</div>;
}

export function PhotoPrivacyCleaner() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<'image/jpeg' | 'image/png' | 'image/webp'>('image/jpeg');
  const [quality, setQuality] = useState(90);
  const [result, setResult] = useState<{ blob: Blob; url: string; width: number; height: number } | null>(null);
  const [status, setStatus] = useState('');
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);
  const clean = async () => {
    if (!file) return;
    try {
      setStatus('Creating a clean copy on this device…');
      const image = await loadImage(file);
      const canvas = document.createElement('canvas'); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
      const context = canvas.getContext('2d'); if (!context) throw new Error('Canvas unavailable');
      if (format === 'image/jpeg') { context.fillStyle = '#fff'; context.fillRect(0, 0, canvas.width, canvas.height); }
      context.drawImage(image, 0, 0);
      const blob = await canvasBlob(canvas, format, quality / 100);
      if (result) URL.revokeObjectURL(result.url);
      setResult({ blob, url: URL.createObjectURL(blob), width: canvas.width, height: canvas.height });
      setStatus('Ready — the clean copy contains the visible pixels, not the original embedded metadata.');
    } catch { setStatus('We could not clean that photo. Try a valid JPG, PNG or WebP image.'); }
  };
  const save = () => {
    if (!file || !result) return;
    const extension = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';
    const link = document.createElement('a'); link.href = result.url; link.download = `${file.name.replace(/\.[^.]+$/, '')}-clean.${extension}`; link.click();
  };
  return <div className="image-layout privacy-cleaner-layout"><div className="input-panel"><label className="file-button image-picker"><UploadSimple size={18} />{file ? 'Choose another photo' : 'Choose a photo'}<input accept="image/jpeg,image/png,image/webp" onChange={(event) => { setFile(event.target.files?.[0] || null); setResult(null); setStatus(''); }} type="file" /></label>{file && <div className="selected-file-summary"><strong>{file.name}</strong><span>{sizeLabel(file.size)} · original file</span></div>}<div className="two-fields"><label>Clean copy format<select onChange={(event) => setFormat(event.target.value as typeof format)} value={format}><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option></select></label><label className={format === 'image/png' ? 'muted-control' : ''}>Quality <span>{quality}%</span><input className="range" disabled={format === 'image/png'} max="100" min="50" onChange={(event) => setQuality(Number(event.target.value))} type="range" value={quality} /></label></div><div className="privacy-removes"><strong>The clean copy removes embedded:</strong><span>Location / GPS</span><span>Original date and time</span><span>Camera and phone model</span><span>Editing software details</span></div><button className="primary-button" disabled={!file} onClick={clean} type="button">Create clean copy</button></div><div className="result-panel image-result"><p className="panel-label">Clean photo</p>{result ? <><img alt="Clean photo preview" src={result.url} /><ResultLine label="Dimensions" value={`${result.width} × ${result.height}`} /><ResultLine label="New file size" value={sizeLabel(result.blob.size)} large /><button className="primary-button download-button" onClick={save} type="button"><DownloadSimple size={18} /> Download clean photo</button></> : <p className="empty-result">Your clean photo preview will appear here.</p>}</div>{status && <p className="tool-status span-all" role="status">{status}</p>}</div>;
}

type LoanOutcome = { months: number; interest: number; payment: number; totalPaid: number };
function loanSchedule(principal: number, annualRate: number, months: number, monthlyExtra = 0, oneTimeExtra = 0, oneTimeMonth = 1): LoanOutcome {
  const rate = annualRate / 100 / 12;
  const scheduled = rate === 0 ? principal / months : principal * rate * Math.pow(1 + rate, months) / (Math.pow(1 + rate, months) - 1);
  let balance = principal; let interestTotal = 0; let paid = 0; let elapsed = 0;
  while (balance > 0.005 && elapsed < 1200) {
    elapsed += 1;
    const interest = balance * rate;
    const oneTime = elapsed === oneTimeMonth ? oneTimeExtra : 0;
    const payment = Math.min(balance + interest, scheduled + monthlyExtra + oneTime);
    balance = Math.max(0, balance + interest - payment);
    interestTotal += interest; paid += payment;
  }
  return { months: elapsed, interest: interestTotal, payment: scheduled, totalPaid: paid };
}
function duration(months: number) { const years = Math.floor(months / 12); const rest = months % 12; return `${years ? `${years} yr${years === 1 ? '' : 's'} ` : ''}${rest ? `${rest} mo` : ''}`.trim() || '0 mo'; }

export function LoanExtraPaymentCalculator() {
  const [balance, setBalance] = useState('400000');
  const [rate, setRate] = useState('6.0');
  const [years, setYears] = useState('25');
  const [monthlyExtra, setMonthlyExtra] = useState('250');
  const [oneTimeExtra, setOneTimeExtra] = useState('0');
  const [oneTimeMonth, setOneTimeMonth] = useState('1');
  const principal = Math.max(0, Number(balance) || 0); const annualRate = Math.max(0, Number(rate) || 0); const months = Math.max(1, Math.round((Number(years) || 1) * 12));
  const standard = loanSchedule(principal, annualRate, months);
  const extra = loanSchedule(principal, annualRate, months, Math.max(0, Number(monthlyExtra) || 0), Math.max(0, Number(oneTimeExtra) || 0), Math.max(1, Number(oneTimeMonth) || 1));
  const interestSaved = Math.max(0, standard.interest - extra.interest); const monthsSaved = Math.max(0, standard.months - extra.months);
  const extraBar = standard.interest ? Math.max(5, extra.interest / standard.interest * 100) : 5;
  return <div className="wide-tool loan-tool"><div className="editor-panel"><div className="two-fields"><label>Current loan balance<input inputMode="decimal" min="0" onChange={(event) => setBalance(event.target.value)} type="number" value={balance} /></label><label>Annual interest rate (%)<input inputMode="decimal" min="0" onChange={(event) => setRate(event.target.value)} step="0.01" type="number" value={rate} /></label><label>Remaining term (years)<input inputMode="decimal" max="100" min="0.1" onChange={(event) => setYears(event.target.value)} step="0.5" type="number" value={years} /></label><label>Extra each month<input inputMode="decimal" min="0" onChange={(event) => setMonthlyExtra(event.target.value)} type="number" value={monthlyExtra} /></label><label>One-time extra payment<input inputMode="decimal" min="0" onChange={(event) => setOneTimeExtra(event.target.value)} type="number" value={oneTimeExtra} /></label><label>Pay it in month<input inputMode="numeric" max={months} min="1" onChange={(event) => setOneTimeMonth(event.target.value)} type="number" value={oneTimeMonth} /></label></div><p className="field-note">Currency is intentionally not fixed: use dollars, pounds, euros or another currency consistently.</p></div><div className="comparison-results loan-results"><p className="panel-label">Estimated result</p><p className="big-result">{duration(monthsSaved)} <small>sooner</small></p><ResultLine label="Scheduled monthly payment" value={standard.payment.toLocaleString('en-AU', { maximumFractionDigits: 2 })} /><ResultLine label="Interest saved" value={interestSaved.toLocaleString('en-AU', { maximumFractionDigits: 2 })} large /><div className="loan-bars" aria-label="Interest comparison"><div><span>Standard interest</span><i style={{ width: '100%' }} /><b>{standard.interest.toLocaleString('en-AU', { maximumFractionDigits: 0 })}</b></div><div><span>With extras</span><i className="extra" style={{ width: `${extraBar}%` }} /><b>{extra.interest.toLocaleString('en-AU', { maximumFractionDigits: 0 })}</b></div></div><div className="loan-payoff"><span><b>{duration(standard.months)}</b>Standard payoff</span><span><b>{duration(extra.months)}</b>With extras</span></div><p className="result-note">Estimate only. Confirm extra-payment limits, fees and the lender’s interest method before changing repayments.</p></div></div>;
}
