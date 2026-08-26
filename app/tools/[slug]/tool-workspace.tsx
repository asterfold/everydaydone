'use client';

/* Blob URL previews are local browser output, so Next Image optimization cannot process them. */
/* eslint-disable @next/next/no-img-element */
/* Vinext's current Link prefetch runtime is unstable; full document links are intentional. */
/* eslint-disable @next/next/no-html-link-for-pages */

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowClockwise,
  ArrowLeft,
  ArrowRight,
  ArrowSquareOut,
  ArrowsLeftRight,
  Calculator,
  CalendarBlank,
  Check,
  Clock,
  Copy,
  DownloadSimple,
  FilePdf,
  FileArrowDown,
  GasPump,
  HouseLine,
  IdentificationCard,
  ImageSquare,
  Images,
  Key,
  Lightning,
  CookingPot,
  QrCode,
  Receipt,
  Ruler,
  ShoppingCart,
  Shuffle,
  Trash,
  UploadSimple,
  Percent,
  MoneyWavy,
  Signature,
  ShieldSlash,
  Bank,
} from '@phosphor-icons/react';
import Brand from '../../brand';
import { ImagesPDFConverter, LoanExtraPaymentCalculator, PDFCompressor, PDFSigner, PhotoPrivacyCleaner } from './new-tools';

type Tool = { title: string; description: string; category: string; mark: string; accent: string };
type Slug = 'gst-calculator' | 'currency-converter' | 'pdf-tools' | 'image-compressor' | 'date-calculator' | 'fuel-cost-calculator' | 'unit-converter' | 'qr-code-generator' | 'decision-picker' | 'password-generator' | 'appliance-running-cost' | 'best-value-comparator' | 'itemised-bill-splitter' | 'recipe-scaler' | 'photo-form-resizer' | 'move-in-condition-report' | 'merge-pdf' | 'heic-converter' | 'invoice-generator' | 'discount-calculator' | 'salary-converter' | 'time-zone-planner' | 'pdf-compressor' | 'pdf-signer' | 'images-pdf-converter' | 'photo-privacy-cleaner' | 'loan-extra-payment-calculator';

const toolIcons = {
  'gst-calculator': Calculator,
  'currency-converter': ArrowsLeftRight,
  'pdf-tools': FilePdf,
  'image-compressor': ImageSquare,
  'date-calculator': CalendarBlank,
  'fuel-cost-calculator': GasPump,
  'unit-converter': Ruler,
  'qr-code-generator': QrCode,
  'decision-picker': Shuffle,
  'password-generator': Key,
  'appliance-running-cost': Lightning,
  'best-value-comparator': ShoppingCart,
  'itemised-bill-splitter': Receipt,
  'recipe-scaler': CookingPot,
  'photo-form-resizer': IdentificationCard,
  'move-in-condition-report': HouseLine,
  'merge-pdf': FilePdf,
  'heic-converter': ImageSquare,
  'invoice-generator': Receipt,
  'discount-calculator': Percent,
  'salary-converter': MoneyWavy,
  'time-zone-planner': Clock,
  'pdf-compressor': FileArrowDown,
  'pdf-signer': Signature,
  'images-pdf-converter': Images,
  'photo-privacy-cleaner': ShieldSlash,
  'loan-extra-payment-calculator': Bank,
};

const currencies = ['AUD', 'USD', 'CNY', 'EUR', 'GBP', 'JPY', 'NZD', 'CAD', 'SGD'];
const money = (value: number, currency = 'AUD') => new Intl.NumberFormat('en-AU', { style: 'currency', currency, maximumFractionDigits: currency === 'JPY' ? 0 : 2 }).format(Number.isFinite(value) ? value : 0);
const today = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

type ToolGuide = { label: string; facts: [string, string][]; bestFor: string[]; result: string; steps: string[]; note: string; source?: { label: string; href: string } };

const toolGuides: Record<Slug, ToolGuide> = {
  'gst-calculator': { label: 'Australian money', facts: [['Rule used', '10% GST'], ['Calculation', 'Instant'], ['Account', 'Not required']], bestFor: ['Checking an invoice total', 'Finding GST inside a retail price', 'Quoting a GST-exclusive job'], result: 'Shows the price before GST, GST amount and final GST-inclusive total.', steps: ['Enter the price you already have.', 'Choose Add GST or Remove GST.', 'Read all three parts of the price breakdown.'], note: 'This is a mathematical estimate, not tax advice. Some Australian goods and services are GST-free or input-taxed.' },
  'currency-converter': { label: 'Official daily rates', facts: [['Currencies', '9'], ['Provider', 'ECB via Frankfurter'], ['Refresh', 'Business days'], ['Rate type', 'Reference']], bestFor: ['Checking an approximate overseas price', 'Comparing a foreign invoice in AUD', 'Planning travel or a transfer'], result: 'Shows the converted amount, the one-unit exchange rate and the exact date of the published rate.', steps: ['Enter the amount to convert.', 'Choose the original and destination currencies.', 'Check the published rate date before relying on the result.'], note: 'This is a genuine official reference rate, but it is not an intraday market quote. Banks, cards and transfer services add their own margin and fees.', source: { label: 'European Central Bank reference rates', href: 'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html' } },
  'pdf-tools': { label: 'Private file helper', facts: [['Uploads', 'None'], ['Processing', 'This browser'], ['Output', 'New PDF']], bestFor: ['Joining scans into one document', 'Keeping only selected pages', 'Changing pages into the right order'], result: 'Creates a new downloadable PDF while leaving every original file unchanged.', steps: ['Choose Merge PDFs or Extract or arrange.', 'Select the PDF files from this device.', 'Create the new file and save the download.'], note: 'Files are processed in this browser and are not sent to EverydayDone. Password-protected or damaged PDFs may need to be unlocked first.' },
  'image-compressor': { label: 'Private image helper', facts: [['Uploads', 'None'], ['Formats', 'JPG · PNG · WebP'], ['Processing', 'This browser']], bestFor: ['Making a photo easier to email', 'Reducing an upload below a size limit', 'Converting PNG, JPG and WebP'], result: 'Shows a preview and compares the original file size with the newly compressed file.', steps: ['Choose a JPG, PNG or WebP image.', 'Set the target width, format and quality.', 'Compress the image, compare sizes and download it.'], note: 'PNG keeps transparency. JPG is widely compatible; WebP often makes photos smaller. Enlarging a small image will not restore missing detail.' },
  'date-calculator': { label: 'Calendar helper', facts: [['Modes', '3'], ['Date basis', 'Your device'], ['Holidays', 'Not excluded']], bestFor: ['Counting days between two dates', 'Calculating age precisely', 'Counting Monday-to-Friday days'], result: 'Returns total days and weeks, years/months/days, or an inclusive weekday count depending on the selected mode.', steps: ['Choose Date difference, Exact age or Weekdays.', 'Enter the date or date range.', 'Read the breakdown for the selected mode.'], note: 'Weekday mode includes both start and end dates when they are weekdays. It removes weekends but does not remove Australian public holidays.' },
  'fuel-cost-calculator': { label: 'Trip cost planner', facts: [['Distance', 'Kilometres'], ['Consumption', 'L / 100 km'], ['Currency', 'AUD']], bestFor: ['Budgeting a road trip', 'Comparing vehicle fuel costs', 'Splitting petrol between friends'], result: 'Estimates litres required, the whole trip cost and an equal cost per person.', steps: ['Enter the trip distance and vehicle consumption.', 'Enter the current pump price per litre.', 'Set the number of people sharing the cost.'], note: 'This is an estimate. Traffic, terrain, load, tyre pressure, weather and driving style can all change real fuel use.' },
  'unit-converter': { label: 'Measurement converter', facts: [['Categories', '6'], ['Systems', 'Metric · Imperial'], ['Calculation', 'Instant']], bestFor: ['Following an overseas recipe', 'Checking height or weight', 'Comparing travel and weather information'], result: 'Shows the converted value, a readable equation and the reverse one-unit conversion.', steps: ['Choose the type of measurement.', 'Select the original and destination units.', 'Enter any value to see the conversion immediately.'], note: 'Conversions use standard mathematical factors. Results are rounded for display, while the calculation keeps more precision internally.' },
  'qr-code-generator': { label: 'Private QR maker', facts: [['Templates', '3'], ['Uploads', 'None'], ['Processing', 'This browser']], bestFor: ['Sharing a link or Wi-Fi login', 'Preparing information for tenants', 'Printing a property welcome card'], result: 'Creates a downloadable PNG QR code containing exactly the information entered.', steps: ['Choose Link or text, Wi-Fi, or Property info.', 'Complete the relevant fields.', 'Scan the preview to check it, then download the PNG.'], note: 'The information is encoded directly inside the QR image and is not stored by EverydayDone. If the information changes, generate and print a new QR code.' },
  'decision-picker': { label: 'Random choice helper', facts: [['Modes', '3'], ['Random source', 'Browser crypto'], ['History', 'Not stored']], bestFor: ['Choosing a person from a list', 'Generating a fair number', 'Settling a low-stakes yes-or-no choice'], result: 'Returns one random choice using this browser’s cryptographically secure random number generator.', steps: ['Choose List, Number range or Yes or no.', 'Enter the choices or number limits.', 'Select Pick for an immediate result.'], note: 'Use this for everyday, low-stakes choices. It is not designed for regulated draws, gambling, legal selection or audited competitions.' },
  'password-generator': { label: 'Local security helper', facts: [['Maximum length', '64'], ['Storage', 'None'], ['Random source', 'Browser crypto']], bestFor: ['Creating a new unique login password', 'Choosing exactly which character sets to use', 'Avoiding confusing characters when typing'], result: 'Creates a random password that can be copied directly without being sent to a server.', steps: ['Choose the length and character sets.', 'Generate a fresh password.', 'Copy it into a trusted password manager.'], note: 'Every password is generated locally. EverydayDone does not save it, but your clipboard and device may keep a temporary copy. Use a password manager for long-term storage.' },
  'appliance-running-cost': { label: 'Household energy helper', facts: [['Input', 'Watts · hours'], ['Tariff', 'Your rate'], ['Calculation', 'Instant']], bestFor: ['Checking what a heater costs to run', 'Comparing two household appliances', 'Estimating the effect on an electricity bill'], result: 'Shows an estimated hourly, daily, weekly, monthly and annual running cost.', steps: ['Find the wattage on the appliance label.', 'Enter how long it runs and your electricity tariff.', 'Compare the result with a second appliance if useful.'], note: 'Actual use may be lower when thermostats or compressors cycle on and off. Your bill can also include supply charges, time-of-use rates and taxes.' },
  'best-value-comparator': { label: 'Shopping comparison', facts: [['Products', 'Up to 6'], ['Units', 'Weight · volume · each'], ['Calculation', 'Instant']], bestFor: ['Comparing differently sized grocery packs', 'Checking whether a multi-pack is really cheaper', 'Choosing between specials and regular prices'], result: 'Normalises every compatible product to the same unit and highlights the lowest unit price.', steps: ['Add each product price and pack quantity.', 'Choose grams, kilograms, millilitres, litres or each.', 'Compare the highlighted unit prices and savings.'], note: 'Only compare products that are genuinely equivalent. Quality, waste, storage and how much you will actually use can matter more than the lowest unit price.' },
  'itemised-bill-splitter': { label: 'Group payment helper', facts: [['People', 'Flexible'], ['Shared items', 'Supported'], ['Storage', 'None']], bestFor: ['Splitting a restaurant receipt by item', 'Sharing only some dishes between people', 'Adding tax, service charge or tip fairly'], result: 'Calculates what each person owes by assigning every item, then distributing extras in proportion to their food total.', steps: ['Enter the people sharing the bill.', 'Add each receipt item and select who shared it.', 'Enter tax or tip, then copy the final amounts.'], note: 'The calculation is only as accurate as the entered receipt. Check rounding and any fixed surcharge against the original bill before paying.' },
  'recipe-scaler': { label: 'Kitchen quantity helper', facts: [['Ingredients', 'Flexible'], ['Fractions', 'Supported'], ['Storage', 'None']], bestFor: ['Cooking for more or fewer people', 'Scaling baking quantities', 'Converting awkward fractional amounts'], result: 'Multiplies every ingredient by the ratio between original and desired servings.', steps: ['Enter the original and desired servings.', 'Add ingredient quantities, units and names.', 'Use the scaled list while cooking or copy it elsewhere.'], note: 'Scaling changes ingredient quantities, not necessarily cooking time or pan size. Salt, spices, yeast and thickening agents may need practical adjustment.' },
  'photo-form-resizer': { label: 'Private application helper', facts: [['Uploads', 'None'], ['Output', 'JPG'], ['Sizing', 'Pixels · mm']], bestFor: ['Meeting an online form file-size limit', 'Preparing an application photo to exact dimensions', 'Making a printable photo at a chosen DPI'], result: 'Creates a cropped JPG at the requested dimensions and searches for a quality setting below the chosen KB limit.', steps: ['Choose a JPG, PNG or WebP image.', 'Enter pixel dimensions, or millimetres and DPI.', 'Create the photo, verify the displayed output details and download it.'], note: 'This is a format helper, not an official passport-compliance checker. Requirements vary by country and form. DPI is used to derive pixel dimensions; browser-generated JPG files may not retain a separate DPI metadata tag.' },
  'move-in-condition-report': { label: 'Private rental record', facts: [['Uploads', 'None'], ['Output', 'PDF'], ['Photos', 'Local only']], bestFor: ['Recording a property before moving in', 'Giving a landlord and tenant the same room notes', 'Keeping dated photos with a written checklist'], result: 'Creates a downloadable room-by-room PDF with property details, condition ratings, notes and selected photos.', steps: ['Enter the property and inspection details.', 'Review each room, add notes and an optional photo.', 'Export the PDF and have both parties review it.'], note: 'This tool organises observations only. It does not replace a legally required government form, professional inspection or advice about tenancy rights in your location.' },
  'merge-pdf': { label: 'Private PDF helper', facts: [['Uploads', 'None'], ['Files', '2 or more'], ['Output', 'Merged PDF']], bestFor: ['Joining scans for an application', 'Combining signed document sections', 'Putting receipts or statements into one file'], result: 'Downloads one new PDF containing every page in the file order shown.', steps: ['Choose two or more PDF files.', 'Check the order shown in the list.', 'Merge the files and download the result.'], note: 'Everything is processed on this device. Password-protected, damaged or extremely large PDFs may not open in the browser.' },
  'heic-converter': { label: 'Private iPhone photo helper', facts: [['Uploads', 'None'], ['Input', 'HEIC · HEIF'], ['Output', 'JPG · PNG']], bestFor: ['Uploading an iPhone photo to a form', 'Opening HEIC files on Windows', 'Sending a more compatible image format'], result: 'Creates a downloadable JPG or PNG and shows the output preview and file size.', steps: ['Choose an HEIC or HEIF photo.', 'Select JPG or PNG and the desired JPG quality.', 'Convert, review the preview and download the new file.'], note: 'Conversion happens in this browser. Motion, depth and burst information stored inside an HEIC file are not preserved in the exported still image.' },
  'invoice-generator': { label: 'Private billing helper', facts: [['Account', 'Not required'], ['Storage', 'None'], ['Output', 'PDF']], bestFor: ['Freelance or contract work', 'Sending a simple itemised bill', 'Creating an invoice without a subscription'], result: 'Creates a clean PDF invoice with sender, customer, dates, line items, tax, totals and payment notes.', steps: ['Add your invoice and customer details.', 'Enter the work or products being billed.', 'Review the total and download the PDF.'], note: 'Review numbering, tax rules, business identifiers and legal invoice requirements for your own country before sending it.' },
  'discount-calculator': { label: 'Shopping maths', facts: [['Discounts', 'Up to 2'], ['Tax', 'Optional'], ['Calculation', 'Instant']], bestFor: ['Checking a sale price', 'Combining two consecutive discounts', 'Finding the final checkout total after tax'], result: 'Shows the discounted subtotal, total savings, effective discount rate and final price after tax.', steps: ['Enter the original price.', 'Add one or two percentage discounts.', 'Optionally enter sales tax or VAT to see the final total.'], note: 'Two discounts are applied one after the other, not added together. For example, 20% then 10% produces a 28% effective discount.' },
  'salary-converter': { label: 'Work pay comparison', facts: [['Pay bases', 'Annual · Hourly'], ['Schedule', 'Custom'], ['Tax', 'Not included']], bestFor: ['Comparing job offers', 'Turning an hourly wage into yearly pay', 'Checking effective pay when weekly hours change'], result: 'Shows equivalent annual, monthly, weekly, daily and hourly gross pay based on the schedule entered.', steps: ['Choose annual salary or hourly wage.', 'Enter the pay amount and working schedule.', 'Compare every equivalent pay period.'], note: 'Figures are gross estimates before tax, superannuation, retirement contributions, unpaid leave, bonuses or overtime penalty rates.' },
  'time-zone-planner': { label: 'World time helper', facts: [['Cities', '30+'], ['DST', 'Date-aware'], ['Calculation', 'On device']], bestFor: ['Scheduling an overseas call', 'Checking arrival or event time', 'Avoiding daylight-saving mistakes'], result: 'Shows the same moment in two cities, including the local date, weekday and UTC offset for each.', steps: ['Choose the city where the time is known.', 'Enter the local date and time.', 'Choose the destination city and compare both clocks.'], note: 'Daylight-saving transitions can create local times that occur twice or do not occur. Confirm high-stakes travel and broadcast times with the organiser.' },
  'pdf-compressor': { label: 'Private PDF reducer', facts: [['Uploads', 'None'], ['Processing', 'This browser'], ['Output', 'Flattened PDF']], bestFor: ['Reducing a PDF for an upload limit', 'Making a scan easier to email', 'Choosing screen, balanced or print quality'], result: 'Rebuilds every page as a compressed image and compares the original and new file sizes.', steps: ['Choose a PDF and a quality level.', 'Compress the pages on this device.', 'Check the size comparison and download the new PDF.'], note: 'Compression flattens each page, so selectable text, links, forms, layers and signatures will no longer be interactive. Review the new PDF before deleting the original.' },
  'pdf-signer': { label: 'Private signing helper', facts: [['Uploads', 'None'], ['Signature', 'Drawn · typed'], ['Output', 'New PDF']], bestFor: ['Adding a signature to a simple form', 'Dating an acknowledgement', 'Avoiding a subscription for occasional signing'], result: 'Places a drawn or typed signature and optional date on the selected page, then downloads a new PDF.', steps: ['Choose a PDF and select the page.', 'Draw or type your signature and choose its position.', 'Add an optional date, then download and review the signed copy.'], note: 'This adds a visible signature mark. It is not a certificate-based digital signature, identity verification service or guarantee of legal acceptance.' },
  'images-pdf-converter': { label: 'Private format converter', facts: [['Uploads', 'None'], ['Images', 'JPG · PNG · WebP'], ['Processing', 'This browser']], bestFor: ['Combining phone photos into one PDF', 'Turning scans into a document', 'Saving PDF pages as JPG images'], result: 'Downloads one PDF from ordered images, or a ZIP containing every PDF page as a JPG.', steps: ['Choose Images to PDF or PDF to images.', 'Select the source files and output options.', 'Convert and download the new file.'], note: 'PDF-to-image export flattens each page and does not preserve selectable text. Large PDFs can use substantial memory, especially on a phone.' },
  'photo-privacy-cleaner': { label: 'Private sharing helper', facts: [['Uploads', 'None'], ['Removes', 'Embedded metadata'], ['Output', 'Clean copy']], bestFor: ['Removing GPS before posting a photo', 'Sharing without camera details', 'Creating a clean JPG or PNG copy'], result: 'Re-encodes the visible pixels into a new image without the original location, date, camera or editing metadata.', steps: ['Choose a JPG, PNG or WebP photo.', 'Select the output format and quality.', 'Create, preview and download the clean copy.'], note: 'This removes embedded file metadata, not visible information in the picture itself. Street signs, faces, reflections and landmarks may still reveal private details.' },
  'loan-extra-payment-calculator': { label: 'Loan planning estimate', facts: [['Schedule', 'Monthly'], ['Extras', 'Regular · one-time'], ['Advice', 'Not provided']], bestFor: ['Exploring mortgage overpayments', 'Comparing a car-loan payoff plan', 'Estimating interest and time saved'], result: 'Compares the standard repayment schedule with extra payments and shows estimated payoff time, total interest and savings.', steps: ['Enter the balance, rate and remaining term.', 'Add a monthly extra or one-time payment.', 'Compare both schedules and confirm the rules with your lender.'], note: 'This is a mathematical estimate using a constant rate and monthly repayments. Fees, redraws, offset accounts, rate changes, daily interest and lender rules can change the real result.' },
};

const relatedTools: Record<Slug, { title: string; href: string }[]> = {
  'gst-calculator': [{ title: 'Currency Converter', href: '/tools/currency-converter' }, { title: 'Fuel Cost Calculator', href: '/tools/fuel-cost-calculator' }],
  'currency-converter': [{ title: 'GST Calculator', href: '/tools/gst-calculator' }, { title: 'Fuel Cost Calculator', href: '/tools/fuel-cost-calculator' }],
  'pdf-tools': [{ title: 'Image Compressor', href: '/tools/image-compressor' }, { title: 'Date Calculator', href: '/tools/date-calculator' }],
  'image-compressor': [{ title: 'PDF Tools', href: '/tools/pdf-tools' }, { title: 'Date Calculator', href: '/tools/date-calculator' }],
  'date-calculator': [{ title: 'Fuel Cost Calculator', href: '/tools/fuel-cost-calculator' }, { title: 'GST Calculator', href: '/tools/gst-calculator' }],
  'fuel-cost-calculator': [{ title: 'Currency Converter', href: '/tools/currency-converter' }, { title: 'Date Calculator', href: '/tools/date-calculator' }],
  'unit-converter': [{ title: 'Currency Converter', href: '/tools/currency-converter' }, { title: 'Date Calculator', href: '/tools/date-calculator' }],
  'qr-code-generator': [{ title: 'Decision Picker', href: '/tools/decision-picker' }, { title: 'Password Generator', href: '/tools/password-generator' }],
  'decision-picker': [{ title: 'QR Code Generator', href: '/tools/qr-code-generator' }, { title: 'Password Generator', href: '/tools/password-generator' }],
  'password-generator': [{ title: 'QR Code Generator', href: '/tools/qr-code-generator' }, { title: 'Decision Picker', href: '/tools/decision-picker' }],
  'appliance-running-cost': [{ title: 'Fuel Cost Calculator', href: '/tools/fuel-cost-calculator' }, { title: 'Best Value Comparator', href: '/tools/best-value-comparator' }],
  'best-value-comparator': [{ title: 'Itemised Bill Splitter', href: '/tools/itemised-bill-splitter' }, { title: 'GST Calculator', href: '/tools/gst-calculator' }],
  'itemised-bill-splitter': [{ title: 'Best Value Comparator', href: '/tools/best-value-comparator' }, { title: 'Decision Picker', href: '/tools/decision-picker' }],
  'recipe-scaler': [{ title: 'Unit Converter', href: '/tools/unit-converter' }, { title: 'Best Value Comparator', href: '/tools/best-value-comparator' }],
  'photo-form-resizer': [{ title: 'Image Compressor', href: '/tools/image-compressor' }, { title: 'PDF Tools', href: '/tools/pdf-tools' }],
  'move-in-condition-report': [{ title: 'QR Code Generator', href: '/tools/qr-code-generator' }, { title: 'PDF Tools', href: '/tools/pdf-tools' }],
  'merge-pdf': [{ title: 'PDF Tools', href: '/tools/pdf-tools' }, { title: 'HEIC Converter', href: '/tools/heic-converter' }],
  'heic-converter': [{ title: 'Image Compressor', href: '/tools/image-compressor' }, { title: 'Merge PDF', href: '/tools/merge-pdf' }],
  'invoice-generator': [{ title: 'GST Calculator', href: '/tools/gst-calculator' }, { title: 'Discount Calculator', href: '/tools/discount-calculator' }],
  'discount-calculator': [{ title: 'Best Value Comparator', href: '/tools/best-value-comparator' }, { title: 'Salary Converter', href: '/tools/salary-converter' }],
  'salary-converter': [{ title: 'Discount Calculator', href: '/tools/discount-calculator' }, { title: 'Currency Converter', href: '/tools/currency-converter' }],
  'time-zone-planner': [{ title: 'Date Calculator', href: '/tools/date-calculator' }, { title: 'Currency Converter', href: '/tools/currency-converter' }],
  'pdf-compressor': [{ title: 'PDF Signer', href: '/tools/pdf-signer' }, { title: 'Images & PDF', href: '/tools/images-pdf-converter' }],
  'pdf-signer': [{ title: 'PDF Compressor', href: '/tools/pdf-compressor' }, { title: 'Merge PDF', href: '/tools/merge-pdf' }],
  'images-pdf-converter': [{ title: 'PDF Compressor', href: '/tools/pdf-compressor' }, { title: 'Image Compressor', href: '/tools/image-compressor' }],
  'photo-privacy-cleaner': [{ title: 'Image Compressor', href: '/tools/image-compressor' }, { title: 'Images & PDF', href: '/tools/images-pdf-converter' }],
  'loan-extra-payment-calculator': [{ title: 'Salary Converter', href: '/tools/salary-converter' }, { title: 'GST Calculator', href: '/tools/gst-calculator' }],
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
    fetch(`/api/rate?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`, { signal: controller.signal })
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

function MergePDF() {
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState('');
  const move = (index: number, direction: -1 | 1) => setFiles((current) => {
    const next = [...current];
    const target = index + direction;
    if (target < 0 || target >= next.length) return current;
    [next[index], next[target]] = [next[target], next[index]];
    return next;
  });
  const merge = async () => {
    if (files.length < 2) return;
    try {
      setStatus('Combining your PDFs…');
      const { PDFDocument } = await import('pdf-lib');
      const output = await PDFDocument.create();
      for (const file of files) {
        const source = await PDFDocument.load(await file.arrayBuffer());
        const pages = await output.copyPages(source, source.getPageIndices());
        pages.forEach((page) => output.addPage(page));
      }
      download(await output.save(), 'everydaydone-merged.pdf', 'application/pdf');
      setStatus(`Done — combined ${files.length} files into one PDF.`);
    } catch {
      setStatus('We could not read one of those PDFs. Check that it is not damaged or password protected.');
    }
  };
  return <div className="file-tool"><div className="drop-panel"><span className="upload-mark">PDF+</span><h2>Build one PDF</h2><p>Choose the files, then use the arrows to put them in the exact order you want.</p><label className="file-button"><UploadSimple size={18} /> Choose PDF files<input accept="application/pdf" multiple onChange={(event) => { setFiles(Array.from(event.target.files || [])); setStatus(''); }} type="file" /></label>{files.length > 0 && <ol className="file-list merge-file-list">{files.map((file, index) => <li key={`${file.name}-${file.size}-${index}`}><span><b>{index + 1}</b>{file.name}<small>{(file.size / 1024 / 1024).toFixed(2)} MB</small></span><span className="file-order-actions"><button aria-label={`Move ${file.name} up`} disabled={index === 0} onClick={() => move(index, -1)} type="button">↑</button><button aria-label={`Move ${file.name} down`} disabled={index === files.length - 1} onClick={() => move(index, 1)} type="button">↓</button></span></li>)}</ol>}<button className="primary-button" disabled={files.length < 2} onClick={merge} type="button"><DownloadSimple size={18} /> Merge and download</button></div><p className="privacy-line">No upload: the new PDF is assembled in this browser.</p>{status && <p className="tool-status" role="status">{status}</p>}</div>;
}

function HEICConverter() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<'image/jpeg' | 'image/png'>('image/jpeg');
  const [quality, setQuality] = useState(88);
  const [result, setResult] = useState<{ url: string; blob: Blob } | null>(null);
  const [status, setStatus] = useState('');
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);
  const convert = async () => {
    if (!file) return;
    try {
      setStatus('Decoding your photo on this device…');
      const { heicTo } = await import('heic-to/next');
      const output = await heicTo({ blob: file, type: format, quality: quality / 100 });
      if (!(output instanceof Blob)) throw new Error('Unexpected image output');
      if (result) URL.revokeObjectURL(result.url);
      setResult({ blob: output, url: URL.createObjectURL(output) });
      setStatus('Ready — review the preview and download the converted photo.');
    } catch {
      setStatus('We could not convert that file. Check that it is a valid HEIC or HEIF photo.');
    }
  };
  const save = () => {
    if (!result || !file) return;
    const link = document.createElement('a');
    link.href = result.url;
    link.download = `${file.name.replace(/\.(heic|heif)$/i, '') || 'photo'}.${format === 'image/png' ? 'png' : 'jpg'}`;
    link.click();
  };
  return <div className="image-layout"><div className="input-panel"><label className="file-button image-picker"><UploadSimple size={18} /><span>{file ? 'Choose another photo' : 'Choose HEIC photo'}</span><input accept=".heic,.heif,image/heic,image/heif" onChange={(event) => { setFile(event.target.files?.[0] || null); setResult(null); setStatus(''); }} type="file" /></label>{file && <div className="selected-file-summary"><strong>{file.name}</strong><span>{(file.size / 1024 / 1024).toFixed(2)} MB · original HEIC/HEIF</span></div>}<div className="two-fields"><label>Output format<select onChange={(event) => setFormat(event.target.value as 'image/jpeg' | 'image/png')} value={format}><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select></label><label className={format === 'image/png' ? 'muted-control' : ''}>JPG quality <span>{quality}%</span><input className="range" disabled={format === 'image/png'} max="100" min="40" onChange={(event) => setQuality(Number(event.target.value))} type="range" value={quality} /></label></div><button className="primary-button" disabled={!file} onClick={convert} type="button">Convert photo</button></div><div className="result-panel image-result"><p className="panel-label">Converted photo</p>{result ? <><img alt="Converted HEIC preview" src={result.url} /><Result label="New format" value={format === 'image/png' ? 'PNG' : 'JPG'} /><Result label="New file size" value={`${(result.blob.size / 1024 / 1024).toFixed(2)} MB`} /><button className="primary-button download-button" onClick={save} type="button"><DownloadSimple size={18} /> Download image</button></> : <p className="empty-result">Your converted JPG or PNG will appear here.</p>}</div><p className="privacy-line">The original photo never leaves this device.</p>{status && <p className="tool-status" role="status">{status}</p>}</div>;
}

function ImageCompressor() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [width, setWidth] = useState('1600');
  const [quality, setQuality] = useState(80);
  const [format, setFormat] = useState('image/jpeg');
  const [output, setOutput] = useState<{ url: string; size: number; name: string } | null>(null);
  const [status, setStatus] = useState('');
  useEffect(() => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPreview(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => setStatus('We could not read that image. Try another JPG, PNG or WebP file.');
    reader.readAsDataURL(file);
    return () => { if (reader.readyState === FileReader.LOADING) reader.abort(); };
  }, [file]);
  useEffect(() => () => { if (output) URL.revokeObjectURL(output.url); }, [output]);
  const compress = async () => {
    if (!file) return;
    try {
      setStatus('Compressing your image…');
      const image = new Image();
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error('Invalid image'));
        image.src = preview;
      });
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
  return <div className="image-layout"><div className="input-panel"><label className="file-button image-picker"><UploadSimple size={19} weight="bold" aria-hidden="true" /><span>Choose an image</span><input accept="image/jpeg,image/png,image/webp" onChange={(event) => { setFile(event.target.files?.[0] || null); setPreview(''); setOutput(null); setStatus(''); }} type="file" /></label>{file && preview && <div className="image-preview"><img alt="Selected image preview" src={preview} /><span>{file.name}<small>{(file.size / 1024 / 1024).toFixed(2)} MB · ready to compress</small></span></div>}<div className="two-fields"><label>Width (pixels)<input min="1" onChange={(e) => setWidth(e.target.value)} type="number" value={width} /></label><label>Format<select onChange={(e) => setFormat(e.target.value)} value={format}><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option><option value="image/png">PNG</option></select></label></div><label>Quality <span>{quality}%</span><input className="range" max="100" min="20" onChange={(e) => setQuality(Number(e.target.value))} type="range" value={quality} /></label><button className="primary-button" disabled={!file || !preview} onClick={compress} type="button">Compress image</button></div><div className="result-panel image-result"><p className="panel-label">Compressed image</p>{output ? <><img alt="Compressed image preview" src={output.url} /><Result label="Original size" value={`${((file?.size || 0) / 1024 / 1024).toFixed(2)} MB`} /><Result label="New size" value={`${(output.size / 1024 / 1024).toFixed(2)} MB`} large /><a className="primary-button download-button" download={output.name} href={output.url}>Download image</a></> : <p className="empty-result">Your compressed image will appear here.</p>}</div><p className="privacy-line span-all">Your image stays on this device and is never uploaded.</p>{status && <p className="tool-status span-all" role="status">{status}</p>}</div>;
}

function countWeekdays(start: Date, end: Date) {
  let count = 0; const first = new Date(Math.min(start.getTime(), end.getTime())); const last = new Date(Math.max(start.getTime(), end.getTime()));
  while (first <= last) { const day = first.getDay(); if (day !== 0 && day !== 6) count++; first.setDate(first.getDate() + 1); }
  return count;
}

function localDate(value: string) {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function DateCalculator() {
  const [mode, setMode] = useState<'difference' | 'age' | 'workdays'>('difference');
  const [start, setStart] = useState('2026-01-01'); const [end, setEnd] = useState(today()); const [birth, setBirth] = useState('1990-01-01');
  const startDate = localDate(start); const endDate = localDate(end); const birthday = localDate(birth);
  const days = startDate && endDate ? Math.round(Math.abs(endDate.getTime() - startDate.getTime()) / 86400000) : null;
  const now = new Date(); let years = 0; let months = 0; let dateDays = 0;
  if (birthday) {
    years = now.getFullYear() - birthday.getFullYear(); months = now.getMonth() - birthday.getMonth(); dateDays = now.getDate() - birthday.getDate();
    if (dateDays < 0) { months--; dateDays += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
    if (months < 0) { years--; months += 12; }
  }
  const missingDate = <p className="empty-result">Choose a valid date to see the result.</p>;
  return <div className="date-tool"><fieldset className="segmented three"><legend className="sr-only">Date calculation</legend><button className={mode === 'difference' ? 'active' : ''} onClick={() => setMode('difference')} type="button">Date difference</button><button className={mode === 'age' ? 'active' : ''} onClick={() => setMode('age')} type="button">Exact age</button><button className={mode === 'workdays' ? 'active' : ''} onClick={() => setMode('workdays')} type="button">Weekdays</button></fieldset><div className="calculator-layout">{mode === 'age' ? <div className="input-panel"><label>Date of birth<input max={today()} onChange={(e) => setBirth(e.target.value)} type="date" value={birth} /></label></div> : <div className="input-panel two-fields"><label>Start date<input onChange={(e) => setStart(e.target.value)} type="date" value={start} /></label><label>End date<input onChange={(e) => setEnd(e.target.value)} type="date" value={end} /></label></div>}<div className="result-panel"><p className="panel-label">Your result</p>{mode === 'age' ? birthday ? <><p className="big-result">{years} years</p><Result label="Months" value={String(months)} /><Result label="Days" value={String(dateDays)} /></> : missingDate : mode === 'workdays' ? startDate && endDate ? <><p className="big-result">{countWeekdays(startDate, endDate)} weekdays</p><p className="result-note">Counts Monday to Friday, including the start and end date. Public holidays are not removed.</p></> : missingDate : days === null ? missingDate : <><p className="big-result">{days.toLocaleString('en-AU')} days</p><Result label="Complete weeks" value={Math.floor(days / 7).toLocaleString('en-AU')} /><Result label="Remaining days" value={String(days % 7)} /></>}</div></div></div>;
}

function FuelCalculator() {
  const [distance, setDistance] = useState('300'); const [consumption, setConsumption] = useState('8.5'); const [price, setPrice] = useState('1.85'); const [people, setPeople] = useState('2');
  const litres = (Number(distance) || 0) * (Number(consumption) || 0) / 100; const total = litres * (Number(price) || 0); const each = total / Math.max(1, Number(people) || 1);
  return <div className="calculator-layout"><div className="input-panel fuel-fields"><label>Trip distance (km)<input inputMode="decimal" min="0" onChange={(e) => setDistance(e.target.value)} type="number" value={distance} /></label><label>Fuel consumption (L/100km)<input inputMode="decimal" min="0" onChange={(e) => setConsumption(e.target.value)} step="0.1" type="number" value={consumption} /></label><label>Fuel price ($/L)<input inputMode="decimal" min="0" onChange={(e) => setPrice(e.target.value)} step="0.01" type="number" value={price} /></label><label>People sharing<input inputMode="numeric" min="1" onChange={(e) => setPeople(e.target.value)} step="1" type="number" value={people} /></label></div><div className="result-panel"><p className="panel-label">Estimated trip cost</p><p className="big-result">{money(total)}</p><Result label="Fuel needed" value={`${litres.toFixed(1)} L`} /><Result label="Cost per person" value={money(each)} large /><p className="result-note">Estimate only. Actual consumption varies with your vehicle, load, traffic and driving conditions.</p></div></div>;
}

type UnitDefinition = { name: string; symbol: string; toBase: (value: number) => number; fromBase: (value: number) => number };
type UnitGroup = { label: string; units: Record<string, UnitDefinition> };
const linearUnit = (name: string, symbol: string, factor: number): UnitDefinition => ({ name, symbol, toBase: (value) => value * factor, fromBase: (value) => value / factor });
const unitGroups: Record<string, UnitGroup> = {
  length: { label: 'Length', units: { m: linearUnit('Metres', 'm', 1), km: linearUnit('Kilometres', 'km', 1000), cm: linearUnit('Centimetres', 'cm', 0.01), ft: linearUnit('Feet', 'ft', 0.3048), inch: linearUnit('Inches', 'in', 0.0254), mi: linearUnit('Miles', 'mi', 1609.344) } },
  weight: { label: 'Weight', units: { kg: linearUnit('Kilograms', 'kg', 1), g: linearUnit('Grams', 'g', 0.001), lb: linearUnit('Pounds', 'lb', 0.45359237), oz: linearUnit('Ounces', 'oz', 0.028349523125) } },
  volume: { label: 'Volume', units: { l: linearUnit('Litres', 'L', 1), ml: linearUnit('Millilitres', 'mL', 0.001), usgal: linearUnit('US gallons', 'US gal', 3.785411784), ukgal: linearUnit('UK gallons', 'UK gal', 4.54609), cup: linearUnit('Metric cups', 'cup', 0.25) } },
  temperature: { label: 'Temperature', units: {
    c: { name: 'Celsius', symbol: '°C', toBase: (value) => value, fromBase: (value) => value },
    f: { name: 'Fahrenheit', symbol: '°F', toBase: (value) => (value - 32) * 5 / 9, fromBase: (value) => value * 9 / 5 + 32 },
    k: { name: 'Kelvin', symbol: 'K', toBase: (value) => value - 273.15, fromBase: (value) => value + 273.15 },
  } },
  area: { label: 'Area', units: { sqm: linearUnit('Square metres', 'm²', 1), sqft: linearUnit('Square feet', 'ft²', 0.09290304), hectare: linearUnit('Hectares', 'ha', 10000), acre: linearUnit('Acres', 'ac', 4046.8564224), sqkm: linearUnit('Square kilometres', 'km²', 1000000) } },
  speed: { label: 'Speed', units: { kmh: linearUnit('Kilometres per hour', 'km/h', 1), mph: linearUnit('Miles per hour', 'mph', 1.609344), ms: linearUnit('Metres per second', 'm/s', 3.6), knot: linearUnit('Knots', 'kn', 1.852) } },
};

function UnitConverter() {
  const [category, setCategory] = useState('length');
  const [amount, setAmount] = useState('1');
  const [from, setFrom] = useState('m');
  const [to, setTo] = useState('ft');
  const group = unitGroups[category];
  const input = Number(amount) || 0;
  const converted = group.units[to].fromBase(group.units[from].toBase(input));
  const reverse = group.units[from].fromBase(group.units[to].toBase(1));
  const changeCategory = (next: string) => {
    const keys = Object.keys(unitGroups[next].units);
    setCategory(next); setFrom(keys[0]); setTo(keys[1]);
  };
  const formatValue = (value: number) => value.toLocaleString('en-AU', { maximumFractionDigits: 8 });
  return <div className="calculator-layout unit-layout"><div className="input-panel"><label>Measurement type<select onChange={(event) => changeCategory(event.target.value)} value={category}>{Object.entries(unitGroups).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}</select></label><label>Value<input inputMode="decimal" onChange={(event) => setAmount(event.target.value)} type="number" value={amount} /></label><div className="currency-row"><label>From<select onChange={(event) => setFrom(event.target.value)} value={from}>{Object.entries(group.units).map(([key, unit]) => <option key={key} value={key}>{unit.name}</option>)}</select></label><button className="swap-button" onClick={() => { setFrom(to); setTo(from); }} type="button" aria-label="Swap units"><ArrowsLeftRight size={20} weight="bold" aria-hidden="true" /></button><label>To<select onChange={(event) => setTo(event.target.value)} value={to}>{Object.entries(group.units).map(([key, unit]) => <option key={key} value={key}>{unit.name}</option>)}</select></label></div></div><div className="result-panel"><p className="panel-label">Converted value</p><p className="big-result">{formatValue(converted)} <small>{group.units[to].symbol}</small></p><Result label={`${formatValue(input)} ${group.units[from].symbol}`} value={`${formatValue(converted)} ${group.units[to].symbol}`} /><Result label={`1 ${group.units[to].symbol}`} value={`${formatValue(reverse)} ${group.units[from].symbol}`} /><p className="result-note">Standard mathematical conversion. Change any field to update the result.</p></div></div>;
}

function escapeWifi(value: string) { return value.replace(/([\\;,:"])/g, '\\$1'); }

function QRCodeGenerator() {
  const [mode, setMode] = useState<'text' | 'wifi' | 'property'>('text');
  const [text, setText] = useState('https://everydaydone.app');
  const [ssid, setSsid] = useState('Guest Wi-Fi'); const [wifiPassword, setWifiPassword] = useState(''); const [security, setSecurity] = useState('WPA');
  const [property, setProperty] = useState('Property information'); const [contact, setContact] = useState(''); const [binDay, setBinDay] = useState(''); const [parking, setParking] = useState(''); const [notes, setNotes] = useState(''); const [helpUrl, setHelpUrl] = useState('');
  const [qrUrl, setQrUrl] = useState(''); const [status, setStatus] = useState('');
  const qrContent = useMemo(() => {
    if (mode === 'wifi') return `WIFI:T:${security};S:${escapeWifi(ssid)};P:${escapeWifi(wifiPassword)};;`;
    if (mode === 'property') return [`PROPERTY INFORMATION`, `Property: ${property}`, ssid && `Wi-Fi: ${ssid}`, wifiPassword && `Wi-Fi password: ${wifiPassword}`, contact && `Contact: ${contact}`, binDay && `Bin day: ${binDay}`, parking && `Parking: ${parking}`, notes && `Notes: ${notes}`, helpUrl && `More information: ${helpUrl}`].filter(Boolean).join('\n');
    return text;
  }, [binDay, contact, helpUrl, mode, notes, parking, property, security, ssid, text, wifiPassword]);
  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      if (!qrContent.trim()) { setQrUrl(''); return; }
      try {
        const QRCode = await import('qrcode');
        const url = await QRCode.toDataURL(qrContent, { width: 520, margin: 2, errorCorrectionLevel: 'M', color: { dark: '#0d1b3a', light: '#ffffff' } });
        if (active) { setQrUrl(url); setStatus('QR code ready. Scan the preview to check it.'); }
      } catch { if (active) setStatus('We could not create that QR code. Try using less text.'); }
    }, 160);
    return () => { active = false; window.clearTimeout(timer); };
  }, [qrContent]);
  return <div className="generator-layout qr-layout"><div className="input-panel"><fieldset className="segmented three"><legend className="sr-only">QR code type</legend><button className={mode === 'text' ? 'active' : ''} onClick={() => setMode('text')} type="button">Link or text</button><button className={mode === 'wifi' ? 'active' : ''} onClick={() => setMode('wifi')} type="button">Wi-Fi</button><button className={mode === 'property' ? 'active' : ''} onClick={() => setMode('property')} type="button">Property info</button></fieldset>{mode === 'text' && <label>Link or text<textarea onChange={(event) => setText(event.target.value)} rows={6} value={text} /></label>}{mode === 'wifi' && <><label>Wi-Fi network name<input onChange={(event) => setSsid(event.target.value)} value={ssid} /></label><div className="two-fields"><label>Password<input onChange={(event) => setWifiPassword(event.target.value)} value={wifiPassword} /></label><label>Security<select onChange={(event) => setSecurity(event.target.value)} value={security}><option value="WPA">WPA / WPA2</option><option value="WEP">WEP</option><option value="nopass">Open network</option></select></label></div></>}{mode === 'property' && <div className="property-fields"><label>Property title<input onChange={(event) => setProperty(event.target.value)} value={property} /></label><div className="two-fields"><label>Wi-Fi name<input onChange={(event) => setSsid(event.target.value)} value={ssid} /></label><label>Wi-Fi password<input onChange={(event) => setWifiPassword(event.target.value)} value={wifiPassword} /></label><label>Contact<input onChange={(event) => setContact(event.target.value)} placeholder="Name and phone" value={contact} /></label><label>Bin collection<input onChange={(event) => setBinDay(event.target.value)} placeholder="e.g. Friday morning" value={binDay} /></label></div><label>Parking instructions<input onChange={(event) => setParking(event.target.value)} value={parking} /></label><label>Important notes<textarea onChange={(event) => setNotes(event.target.value)} rows={3} value={notes} /></label><label>Helpful webpage<input inputMode="url" onChange={(event) => setHelpUrl(event.target.value)} placeholder="Manuals, maintenance form or house guide" value={helpUrl} /></label></div>}<p className="field-note">Everything entered here stays in this browser. It is encoded directly into the image.</p></div><div className="result-panel qr-result"><p className="panel-label">QR code preview</p>{qrUrl ? <><img alt="Generated QR code" src={qrUrl} /><a className="primary-button download-button" download="everydaydone-qr-code.png" href={qrUrl}><DownloadSimple size={18} weight="bold" aria-hidden="true" />Download PNG</a><p className="result-note">Scan this preview with a phone before printing or sharing it.</p></> : <p className="empty-result">Enter some information to create a QR code.</p>}{status && <p className="tool-status" role="status">{status}</p>}</div></div>;
}

function secureIndex(max: number) {
  if (max <= 1) return 0;
  const values = new Uint32Array(1); const ceiling = Math.floor(0x100000000 / max) * max;
  do crypto.getRandomValues(values); while (values[0] >= ceiling);
  return values[0] % max;
}

function DecisionPicker() {
  const [mode, setMode] = useState<'list' | 'number' | 'yesno'>('list');
  const [items, setItems] = useState('Cook at home\nTry a new restaurant\nOrder takeaway'); const [minimum, setMinimum] = useState('1'); const [maximum, setMaximum] = useState('100'); const [result, setResult] = useState('');
  const pick = () => {
    if (mode === 'yesno') { setResult(secureIndex(2) ? 'Yes' : 'No'); return; }
    if (mode === 'number') { const min = Math.ceil(Number(minimum)); const max = Math.floor(Number(maximum)); if (!Number.isFinite(min) || !Number.isFinite(max) || min > max) { setResult('Check the number range'); return; } setResult(String(min + secureIndex(max - min + 1))); return; }
    const choices = items.split(/[\n,]+/).map((item) => item.trim()).filter(Boolean); setResult(choices.length ? choices[secureIndex(choices.length)] : 'Add at least one choice');
  };
  return <div className="calculator-layout decision-layout"><div className="input-panel"><fieldset className="segmented three"><legend className="sr-only">Decision type</legend><button className={mode === 'list' ? 'active' : ''} onClick={() => { setMode('list'); setResult(''); }} type="button">Pick from a list</button><button className={mode === 'number' ? 'active' : ''} onClick={() => { setMode('number'); setResult(''); }} type="button">Number range</button><button className={mode === 'yesno' ? 'active' : ''} onClick={() => { setMode('yesno'); setResult(''); }} type="button">Yes or no</button></fieldset>{mode === 'list' && <label>Choices<textarea onChange={(event) => setItems(event.target.value)} rows={8} value={items} /><small>Use one choice per line, or separate them with commas.</small></label>}{mode === 'number' && <div className="two-fields"><label>Minimum<input onChange={(event) => setMinimum(event.target.value)} step="1" type="number" value={minimum} /></label><label>Maximum<input onChange={(event) => setMaximum(event.target.value)} step="1" type="number" value={maximum} /></label></div>}{mode === 'yesno' && <p className="picker-prompt">Ask your question, then let a fair random choice settle it.</p>}<button className="primary-button picker-button" onClick={pick} type="button"><Shuffle size={19} weight="bold" aria-hidden="true" />Pick</button></div><div className="result-panel picker-result"><p className="panel-label">The result</p>{result ? <><p className="big-result">{result}</p><button className="secondary-button" onClick={pick} type="button"><ArrowClockwise size={18} weight="bold" aria-hidden="true" />Pick again</button></> : <p className="empty-result">Your random choice will appear here.</p>}<p className="result-note">Nothing is saved. Randomness comes from your browser’s secure generator.</p></div></div>;
}

const passwordSets = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.?',
};

function PasswordGenerator() {
  const [length, setLength] = useState(18); const [lower, setLower] = useState(true); const [upper, setUpper] = useState(true); const [numbers, setNumbers] = useState(true); const [symbols, setSymbols] = useState(true); const [avoidAmbiguous, setAvoidAmbiguous] = useState(true); const [password, setPassword] = useState(''); const [status, setStatus] = useState('');
  const generate = () => {
    const selected = [lower && passwordSets.lower, upper && passwordSets.upper, numbers && passwordSets.numbers, symbols && passwordSets.symbols].filter(Boolean) as string[];
    if (!selected.length) { setStatus('Choose at least one character set.'); setPassword(''); return; }
    const clean = (set: string) => avoidAmbiguous ? set.replace(/[O0Il1|]/g, '') : set;
    const sets = selected.map(clean); const all = sets.join(''); const chars = sets.map((set) => set[secureIndex(set.length)]);
    while (chars.length < length) chars.push(all[secureIndex(all.length)]);
    for (let index = chars.length - 1; index > 0; index--) { const target = secureIndex(index + 1); [chars[index], chars[target]] = [chars[target], chars[index]]; }
    setPassword(chars.slice(0, length).join('')); setStatus('Fresh password generated locally.');
  };
  const copyPassword = async () => { if (!password) return; await navigator.clipboard.writeText(password); setStatus('Copied to your clipboard.'); };
  return <div className="calculator-layout password-layout"><div className="input-panel"><label>Password length <strong>{length}</strong><input className="range" max="64" min="8" onChange={(event) => setLength(Number(event.target.value))} type="range" value={length} /></label><fieldset className="check-grid"><legend>Include characters</legend><label><input checked={lower} onChange={(event) => setLower(event.target.checked)} type="checkbox" />Lowercase</label><label><input checked={upper} onChange={(event) => setUpper(event.target.checked)} type="checkbox" />Uppercase</label><label><input checked={numbers} onChange={(event) => setNumbers(event.target.checked)} type="checkbox" />Numbers</label><label><input checked={symbols} onChange={(event) => setSymbols(event.target.checked)} type="checkbox" />Symbols</label><label className="span-all"><input checked={avoidAmbiguous} onChange={(event) => setAvoidAmbiguous(event.target.checked)} type="checkbox" />Avoid ambiguous characters such as O, 0, I and 1</label></fieldset><button className="primary-button picker-button" onClick={generate} type="button"><Key size={19} weight="bold" aria-hidden="true" />Generate password</button></div><div className="result-panel password-result"><p className="panel-label">Generated password</p>{password ? <><output>{password}</output><button className="secondary-button" onClick={copyPassword} type="button">{status.startsWith('Copied') ? <Check size={18} weight="bold" aria-hidden="true" /> : <Copy size={18} weight="bold" aria-hidden="true" />}Copy password</button></> : <p className="empty-result">Choose the options and generate a fresh password.</p>}{status && <p className="tool-status" role="status">{status}</p>}<p className="result-note">Store important passwords in a trusted password manager.</p></div></div>;
}

function ApplianceRunningCost() {
  const [watts, setWatts] = useState('1500');
  const [hours, setHours] = useState('4');
  const [days, setDays] = useState('7');
  const [tariff, setTariff] = useState('31');
  const [compareWatts, setCompareWatts] = useState('120');
  const power = Math.max(0, Number(watts) || 0);
  const dailyHours = Math.max(0, Number(hours) || 0);
  const weeklyDays = Math.min(7, Math.max(0, Number(days) || 0));
  const dollarsPerKwh = Math.max(0, Number(tariff) || 0) / 100;
  const hourly = power / 1000 * dollarsPerKwh;
  const daily = hourly * dailyHours;
  const weekly = daily * weeklyDays;
  const annual = weekly * 52;
  const comparison = Math.max(0, Number(compareWatts) || 0) / 1000 * dollarsPerKwh * dailyHours * weeklyDays;
  return <div className="calculator-layout"><div className="input-panel compact-fields"><div className="two-fields"><label>Appliance power (W)<input inputMode="decimal" min="0" onChange={(event) => setWatts(event.target.value)} type="number" value={watts} /></label><label>Electricity rate (c/kWh)<input inputMode="decimal" min="0" onChange={(event) => setTariff(event.target.value)} step="0.01" type="number" value={tariff} /></label><label>Hours used each day<input inputMode="decimal" min="0" onChange={(event) => setHours(event.target.value)} step="0.25" type="number" value={hours} /></label><label>Days used each week<input inputMode="numeric" max="7" min="0" onChange={(event) => setDays(event.target.value)} type="number" value={days} /></label></div><label>Compare with another appliance (W)<input inputMode="decimal" min="0" onChange={(event) => setCompareWatts(event.target.value)} type="number" value={compareWatts} /></label><p className="field-note">Use the maximum wattage printed on the appliance label. Enter your own tariff from a recent electricity bill.</p></div><div className="result-panel"><p className="panel-label">Estimated running cost</p><p className="big-result">{money(weekly)} <small>/ week</small></p><Result label="Per hour" value={money(hourly)} /><Result label="Per day used" value={money(daily)} /><Result label="Per month" value={money(annual / 12)} /><Result label="Per year" value={money(annual)} large /><p className="result-note">At the same schedule, the {compareWatts || '0'}W comparison appliance would cost about {money(comparison)} per week.</p></div></div>;
}

type ValueProduct = { id: number; name: string; price: string; quantity: string; unit: 'g' | 'kg' | 'ml' | 'l' | 'each' };
const valueUnit = (product: ValueProduct) => {
  const quantity = Math.max(0, Number(product.quantity) || 0);
  const factor = product.unit === 'kg' || product.unit === 'l' ? 1000 : 1;
  const base = quantity * factor;
  const dimension = product.unit === 'g' || product.unit === 'kg' ? 'weight' : product.unit === 'ml' || product.unit === 'l' ? 'volume' : 'each';
  const scale = dimension === 'each' ? 1 : 100;
  return { dimension, label: dimension === 'weight' ? '/ 100g' : dimension === 'volume' ? '/ 100mL' : '/ each', value: base > 0 ? (Number(product.price) || 0) / base * scale : Infinity };
};

function BestValueComparator() {
  const [products, setProducts] = useState<ValueProduct[]>([
    { id: 1, name: 'Regular pack', price: '8.50', quantity: '750', unit: 'g' },
    { id: 2, name: 'Family pack', price: '12.90', quantity: '1.2', unit: 'kg' },
  ]);
  const update = (id: number, field: keyof ValueProduct, value: string) => setProducts((current) => current.map((product) => product.id === id ? { ...product, [field]: value } : product));
  const analysed = products.map((product) => ({ product, ...valueUnit(product) }));
  const compatible = analysed.length > 0 && analysed.every((item) => item.dimension === analysed[0].dimension);
  const best = compatible ? Math.min(...analysed.map((item) => item.value)) : Infinity;
  return <div className="wide-tool"><div className="editor-panel"><div className="line-items-heading"><div><p className="panel-label">Products to compare</p><p>Add up to six equivalent products.</p></div><button className="secondary-button" disabled={products.length >= 6} onClick={() => setProducts((current) => [...current, { id: Date.now(), name: `Option ${current.length + 1}`, price: '', quantity: '', unit: current[0]?.unit || 'g' }])} type="button">Add product</button></div><div className="product-table" role="group" aria-label="Products to compare">{products.map((product) => <div className="product-row" key={product.id}><label>Product<input aria-label="Product name" onChange={(event) => update(product.id, 'name', event.target.value)} value={product.name} /></label><label>Price<input aria-label={`${product.name} price`} inputMode="decimal" min="0" onChange={(event) => update(product.id, 'price', event.target.value)} type="number" value={product.price} /></label><label>Pack size<input aria-label={`${product.name} quantity`} inputMode="decimal" min="0" onChange={(event) => update(product.id, 'quantity', event.target.value)} type="number" value={product.quantity} /></label><label>Unit<select aria-label={`${product.name} unit`} onChange={(event) => update(product.id, 'unit', event.target.value)} value={product.unit}><option value="g">g</option><option value="kg">kg</option><option value="ml">mL</option><option value="l">L</option><option value="each">each</option></select></label><button aria-label={`Remove ${product.name}`} className="icon-button" disabled={products.length <= 2} onClick={() => setProducts((current) => current.filter((item) => item.id !== product.id))} type="button"><Trash size={18} /></button></div>)}</div></div><div className="comparison-results"><p className="panel-label">Unit price comparison</p>{compatible ? analysed.map((item) => { const hasValue = Number.isFinite(item.value); const saving = hasValue && item.value > 0 && Number.isFinite(best) ? (item.value - best) / item.value * 100 : 0; return <div className={`comparison-line ${hasValue && item.value === best ? 'winner' : ''}`} key={item.product.id}><div><strong>{item.product.name || 'Unnamed product'}</strong><span>{!hasValue ? 'Add price and pack size' : item.value === best ? 'Best value' : `${saving.toFixed(1)}% more than best`}</span></div><b>{hasValue ? `${money(item.value)} ${item.label}` : 'Add details'}</b></div>; }) : <p className="error-message">Choose compatible units for every product — weight, volume or each.</p>}<p className="result-note">Unit price makes pack sizes comparable. It does not account for quality or how much may go unused.</p></div></div>;
}

type BillItem = { id: number; name: string; price: string; shares: string[] };
function ItemisedBillSplitter() {
  const [peopleText, setPeopleText] = useState('Alex, Sam, Jordan');
  const people = peopleText.split(',').map((name) => name.trim()).filter(Boolean);
  const [items, setItems] = useState<BillItem[]>([
    { id: 1, name: 'Shared starter', price: '18', shares: ['Alex', 'Sam', 'Jordan'] },
    { id: 2, name: 'Main meal', price: '28', shares: ['Alex'] },
  ]);
  const [tax, setTax] = useState('0'); const [tip, setTip] = useState('10');
  const subtotal = items.reduce((sum, item) => sum + Math.max(0, Number(item.price) || 0), 0);
  const extras = Math.max(0, Number(tax) || 0) + subtotal * Math.max(0, Number(tip) || 0) / 100;
  const baseByPerson = Object.fromEntries(people.map((person) => [person, 0])) as Record<string, number>;
  items.forEach((item) => { const assigned = item.shares.filter((name) => people.includes(name)); const recipients = assigned.length ? assigned : people; const share = recipients.length ? Math.max(0, Number(item.price) || 0) / recipients.length : 0; recipients.forEach((person) => { baseByPerson[person] = (baseByPerson[person] || 0) + share; }); });
  const totals = people.map((person) => ({ person, amount: baseByPerson[person] + (subtotal ? extras * baseByPerson[person] / subtotal : 0) }));
  const updateItem = (id: number, field: 'name' | 'price', value: string) => setItems((current) => current.map((item) => item.id === id ? { ...item, [field]: value } : item));
  const toggleShare = (id: number, person: string) => setItems((current) => current.map((item) => item.id === id ? { ...item, shares: item.shares.includes(person) ? item.shares.filter((name) => name !== person) : [...item.shares, person] } : item));
  return <div className="wide-tool bill-tool"><div className="editor-panel"><label>People <input onChange={(event) => setPeopleText(event.target.value)} value={peopleText} /><small>Separate names with commas.</small></label><div className="line-items-heading"><div><p className="panel-label">Receipt items</p><p>Unticked items are shared by everyone.</p></div><button className="secondary-button" onClick={() => setItems((current) => [...current, { id: Date.now(), name: '', price: '', shares: [] }])} type="button">Add item</button></div><div className="bill-items">{items.map((item) => <div className="bill-item" key={item.id}><div className="bill-item-main"><input aria-label="Item name" onChange={(event) => updateItem(item.id, 'name', event.target.value)} placeholder="Item" value={item.name} /><input aria-label={`${item.name || 'Item'} price`} inputMode="decimal" min="0" onChange={(event) => updateItem(item.id, 'price', event.target.value)} placeholder="$0.00" type="number" value={item.price} /><button aria-label={`Remove ${item.name || 'item'}`} className="icon-button" disabled={items.length <= 1} onClick={() => setItems((current) => current.filter((entry) => entry.id !== item.id))} type="button"><Trash size={17} /></button></div><div className="share-people">{people.map((person) => <label key={person}><input checked={item.shares.includes(person)} onChange={() => toggleShare(item.id, person)} type="checkbox" />{person}</label>)}</div></div>)}</div><div className="two-fields extras-fields"><label>Tax or fixed surcharge ($)<input inputMode="decimal" min="0" onChange={(event) => setTax(event.target.value)} type="number" value={tax} /></label><label>Tip (%)<input inputMode="decimal" min="0" onChange={(event) => setTip(event.target.value)} type="number" value={tip} /></label></div></div><div className="comparison-results"><p className="panel-label">What everyone owes</p><p className="big-result">{money(subtotal + extras)}</p>{totals.map((entry) => <Result key={entry.person} label={entry.person} value={money(entry.amount)} large />)}<div className="bill-summary"><span>Items {money(subtotal)}</span><span>Extras {money(extras)}</span></div><p className="result-note">Tax and tip are distributed in proportion to each person’s assigned items.</p></div></div>;
}

const unicodeFractions: Record<string, number> = { '¼': 0.25, '½': 0.5, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125, '⅜': 0.375, '⅝': 0.625, '⅞': 0.875 };
function parseQuantity(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return 0;
  const unicode = Object.entries(unicodeFractions).find(([symbol]) => trimmed.includes(symbol));
  if (unicode) return (Number(trimmed.replace(unicode[0], '').trim()) || 0) + unicode[1];
  return trimmed.split(/\s+/).reduce((total, part) => { const match = part.match(/^(\d+)\/(\d+)$/); return total + (match ? Number(match[1]) / Number(match[2]) : Number(part) || 0); }, 0);
}
function formatQuantity(value: number) {
  const rounded = Math.round(value * 1000) / 1000;
  return rounded.toLocaleString('en-AU', { maximumFractionDigits: 3 });
}
function formatIngredientUnit(unit: string, quantity: number) { return Math.abs(quantity - 1) < 0.0001 && unit.toLowerCase().endsWith('s') ? unit.slice(0, -1) : unit; }
type Ingredient = { id: number; quantity: string; unit: string; name: string };
function RecipeScaler() {
  const [original, setOriginal] = useState('4'); const [target, setTarget] = useState('6');
  const [ingredients, setIngredients] = useState<Ingredient[]>([
    { id: 1, quantity: '2', unit: 'cups', name: 'flour' },
    { id: 2, quantity: '1 ½', unit: 'cups', name: 'milk' },
    { id: 3, quantity: '2', unit: '', name: 'eggs' },
  ]);
  const ratio = Math.max(0, Number(target) || 0) / Math.max(0.0001, Number(original) || 1);
  const update = (id: number, field: keyof Ingredient, value: string) => setIngredients((current) => current.map((item) => item.id === id ? { ...item, [field]: value } : item));
  return <div className="wide-tool recipe-tool"><div className="editor-panel"><div className="two-fields serving-fields"><label>Original servings<input inputMode="numeric" min="1" onChange={(event) => setOriginal(event.target.value)} type="number" value={original} /></label><label>Servings needed<input inputMode="numeric" min="1" onChange={(event) => setTarget(event.target.value)} type="number" value={target} /></label></div><div className="line-items-heading"><div><p className="panel-label">Original ingredients</p><p>Fractions such as 1/2 and 1 ½ are supported.</p></div><button className="secondary-button" onClick={() => setIngredients((current) => [...current, { id: Date.now(), quantity: '', unit: '', name: '' }])} type="button">Add ingredient</button></div><div className="ingredient-list">{ingredients.map((ingredient) => <div className="ingredient-row" key={ingredient.id}><input aria-label="Quantity" onChange={(event) => update(ingredient.id, 'quantity', event.target.value)} placeholder="1 1/2" value={ingredient.quantity} /><input aria-label="Unit" onChange={(event) => update(ingredient.id, 'unit', event.target.value)} placeholder="cups" value={ingredient.unit} /><input aria-label="Ingredient" onChange={(event) => update(ingredient.id, 'name', event.target.value)} placeholder="ingredient" value={ingredient.name} /><button aria-label={`Remove ${ingredient.name || 'ingredient'}`} className="icon-button" disabled={ingredients.length <= 1} onClick={() => setIngredients((current) => current.filter((item) => item.id !== ingredient.id))} type="button"><Trash size={17} /></button></div>)}</div></div><div className="comparison-results recipe-output"><p className="panel-label">Scaled recipe</p><p className="ratio-callout">× {ratio.toLocaleString('en-AU', { maximumFractionDigits: 2 })}</p><ul>{ingredients.map((ingredient) => { const scaled = parseQuantity(ingredient.quantity) * ratio; return <li key={ingredient.id}><strong>{formatQuantity(scaled)} {formatIngredientUnit(ingredient.unit, scaled)}</strong><span>{ingredient.name || 'Unnamed ingredient'}</span></li>; })}</ul><p className="result-note">This changes ingredient quantities only. Check cooking time, pan size and seasoning separately.</p></div></div>;
}

function canvasBlob(canvas: HTMLCanvasElement, quality: number) { return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality)); }
function PhotoFormResizer() {
  const [file, setFile] = useState<File | null>(null); const [preview, setPreview] = useState('');
  const [unit, setUnit] = useState<'px' | 'mm'>('px'); const [width, setWidth] = useState('600'); const [height, setHeight] = useState('800'); const [dpi, setDpi] = useState('300'); const [maxKb, setMaxKb] = useState('200');
  const [output, setOutput] = useState<{ url: string; size: number; width: number; height: number; quality: number } | null>(null); const [status, setStatus] = useState('');
  useEffect(() => () => { if (output) URL.revokeObjectURL(output.url); }, [output]);
  const choosePhoto = (next: File | null) => { if (preview) URL.revokeObjectURL(preview); setFile(next); setPreview(next ? URL.createObjectURL(next) : ''); setOutput(null); setStatus(''); };
  const pixels = (value: string) => unit === 'px' ? Math.round(Math.max(1, Number(value) || 1)) : Math.round(Math.max(1, Number(value) || 1) / 25.4 * Math.max(1, Number(dpi) || 300));
  const create = async () => {
    if (!file || !preview) return;
    try {
      setStatus('Preparing your photo…');
      const image = new Image(); await new Promise<void>((resolve, reject) => { image.onload = () => resolve(); image.onerror = () => reject(new Error('Invalid image')); image.src = preview; });
      const targetWidth = Math.min(6000, pixels(width)); const targetHeight = Math.min(6000, pixels(height)); const canvas = document.createElement('canvas'); canvas.width = targetWidth; canvas.height = targetHeight; const context = canvas.getContext('2d'); if (!context) throw new Error('Canvas unavailable');
      const scale = Math.max(targetWidth / image.naturalWidth, targetHeight / image.naturalHeight); const sourceWidth = targetWidth / scale; const sourceHeight = targetHeight / scale; const sourceX = (image.naturalWidth - sourceWidth) / 2; const sourceY = (image.naturalHeight - sourceHeight) / 2;
      context.fillStyle = '#fff'; context.fillRect(0, 0, targetWidth, targetHeight); context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, targetWidth, targetHeight);
      const targetBytes = Math.max(10, Number(maxKb) || 200) * 1024; let low = 0.15; let high = 0.96; let chosen = await canvasBlob(canvas, low); let chosenQuality = low;
      if (!chosen) throw new Error('Conversion failed');
      for (let index = 0; index < 10; index++) { const quality = (low + high) / 2; const candidate = await canvasBlob(canvas, quality); if (!candidate) break; if (candidate.size <= targetBytes) { chosen = candidate; chosenQuality = quality; low = quality; } else high = quality; }
      if (output) URL.revokeObjectURL(output.url); setOutput({ url: URL.createObjectURL(chosen), size: chosen.size, width: targetWidth, height: targetHeight, quality: chosenQuality }); setStatus(chosen.size <= targetBytes ? 'Photo ready below the requested limit.' : 'The dimensions are too detailed to reach that limit without reducing them.');
    } catch { setStatus('We could not process that image. Try a JPG, PNG or WebP file.'); }
  };
  return <div className="image-layout form-photo-layout"><div className="input-panel"><label className="file-button image-picker"><UploadSimple size={19} weight="bold" /><span>Choose a photo</span><input accept="image/jpeg,image/png,image/webp" onChange={(event) => choosePhoto(event.target.files?.[0] || null)} type="file" /></label>{file && preview && <div className="image-preview"><img alt="Selected photo preview" src={preview} /><span>{file.name}<small>{(file.size / 1024).toFixed(0)} KB · centre crop</small></span></div>}<fieldset className="segmented"><legend className="sr-only">Dimension unit</legend><button className={unit === 'px' ? 'active' : ''} onClick={() => setUnit('px')} type="button">Pixels</button><button className={unit === 'mm' ? 'active' : ''} onClick={() => setUnit('mm')} type="button">Millimetres</button></fieldset><div className="two-fields"><label>Width ({unit})<input min="1" onChange={(event) => setWidth(event.target.value)} type="number" value={width} /></label><label>Height ({unit})<input min="1" onChange={(event) => setHeight(event.target.value)} type="number" value={height} /></label>{unit === 'mm' && <label>DPI<input min="72" onChange={(event) => setDpi(event.target.value)} type="number" value={dpi} /></label>}<label>Maximum file size (KB)<input min="10" onChange={(event) => setMaxKb(event.target.value)} type="number" value={maxKb} /></label></div><button className="primary-button" disabled={!file || !preview} onClick={create} type="button">Create form photo</button></div><div className="result-panel image-result"><p className="panel-label">Prepared JPG</p>{output ? <><img alt="Prepared form photo preview" src={output.url} /><Result label="Dimensions" value={`${output.width} × ${output.height} px`} /><Result label="File size" value={`${(output.size / 1024).toFixed(0)} KB`} large /><Result label="JPG quality" value={`${Math.round(output.quality * 100)}%`} /><a className="primary-button download-button" download="everydaydone-form-photo.jpg" href={output.url}>Download JPG</a></> : <p className="empty-result">Your cropped, resized photo will appear here.</p>}</div><p className="privacy-line span-all">The image is processed on this device and is never uploaded.</p>{status && <p className="tool-status span-all" role="status">{status}</p>}</div>;
}

type RoomCondition = { id: number; name: string; condition: 'Good' | 'Fair' | 'Needs attention'; notes: string; file?: File; preview?: string };
function DiscountCalculator() {
  const [price, setPrice] = useState('100'); const [first, setFirst] = useState('20'); const [second, setSecond] = useState(''); const [tax, setTax] = useState('0'); const [currency, setCurrency] = useState('AUD');
  const original = Math.max(0, Number(price) || 0); const firstRate = Math.min(100, Math.max(0, Number(first) || 0)) / 100; const secondRate = Math.min(100, Math.max(0, Number(second) || 0)) / 100;
  const discounted = original * (1 - firstRate) * (1 - secondRate); const savings = original - discounted; const total = discounted * (1 + Math.max(0, Number(tax) || 0) / 100); const effective = original ? savings / original * 100 : 0;
  return <div className="calculator-layout"><div className="input-panel"><div className="two-fields"><label>Original price<input min="0" onChange={(e) => setPrice(e.target.value)} type="number" value={price} /></label><label>Currency<select onChange={(e) => setCurrency(e.target.value)} value={currency}>{['AUD', 'USD', 'EUR', 'GBP', 'CAD', 'NZD'].map((item) => <option key={item}>{item}</option>)}</select></label><label>First discount (%)<input max="100" min="0" onChange={(e) => setFirst(e.target.value)} type="number" value={first} /></label><label>Second discount (%)<input max="100" min="0" onChange={(e) => setSecond(e.target.value)} placeholder="Optional" type="number" value={second} /></label><label>Sales tax / VAT (%)<input min="0" onChange={(e) => setTax(e.target.value)} type="number" value={tax} /></label></div><div className="quick-values">{['10', '20', '25', '30', '50'].map((value) => <button key={value} onClick={() => setFirst(value)} type="button">{value}% off</button>)}</div><p className="field-note">A second discount is applied to the already-discounted price.</p></div><div className="result-panel"><p className="panel-label">Sale breakdown</p><Result label="Price after discounts" value={money(discounted, currency)} /><Result label="You save" value={money(savings, currency)} /><Result label="Effective discount" value={`${effective.toFixed(1)}%`} /><Result label="Final price after tax" value={money(total, currency)} large /><p className="result-note">Tax adds {money(total - discounted, currency)} after the discounts.</p></div></div>;
}

function SalaryConverter() {
  const [basis, setBasis] = useState<'annual' | 'hourly'>('annual'); const [amount, setAmount] = useState('80000'); const [hours, setHours] = useState('38'); const [weeks, setWeeks] = useState('52'); const [days, setDays] = useState('5'); const [currency, setCurrency] = useState('AUD');
  const workHours = Math.max(1, Number(hours) || 1); const workWeeks = Math.max(1, Number(weeks) || 1); const workDays = Math.max(1, Number(days) || 1); const input = Math.max(0, Number(amount) || 0); const annual = basis === 'annual' ? input : input * workHours * workWeeks; const hourly = annual / workHours / workWeeks;
  return <div className="calculator-layout"><div className="input-panel"><fieldset className="segmented"><legend className="sr-only">Pay basis</legend><button className={basis === 'annual' ? 'active' : ''} onClick={() => { setBasis('annual'); setAmount('80000'); }} type="button">Annual salary</button><button className={basis === 'hourly' ? 'active' : ''} onClick={() => { setBasis('hourly'); setAmount('35'); }} type="button">Hourly wage</button></fieldset><div className="two-fields"><label>{basis === 'annual' ? 'Annual salary' : 'Hourly wage'}<input min="0" onChange={(e) => setAmount(e.target.value)} type="number" value={amount} /></label><label>Currency<select onChange={(e) => setCurrency(e.target.value)} value={currency}>{['AUD', 'USD', 'EUR', 'GBP', 'CAD', 'NZD'].map((item) => <option key={item}>{item}</option>)}</select></label><label>Hours per week<input min="1" onChange={(e) => setHours(e.target.value)} type="number" value={hours} /></label><label>Paid weeks per year<input max="52" min="1" onChange={(e) => setWeeks(e.target.value)} type="number" value={weeks} /></label><label>Work days per week<input max="7" min="1" onChange={(e) => setDays(e.target.value)} type="number" value={days} /></label></div><p className="field-note">Use paid weeks: enter 48 if four weeks of leave are unpaid.</p></div><div className="result-panel"><p className="panel-label">Equivalent gross pay</p><Result label="Annual" value={money(annual, currency)} large /><Result label="Monthly" value={money(annual / 12, currency)} /><Result label="Weekly" value={money(annual / workWeeks, currency)} /><Result label="Per work day" value={money(annual / workWeeks / workDays, currency)} /><Result label="Per hour" value={money(hourly, currency)} /><p className="result-note">Based on {(workHours * workWeeks).toLocaleString()} paid work hours per year.</p></div></div>;
}

const worldTimeZones = [
  ['Adelaide', 'Australia/Adelaide'], ['Brisbane', 'Australia/Brisbane'], ['Melbourne / Sydney', 'Australia/Sydney'], ['Perth', 'Australia/Perth'], ['Auckland', 'Pacific/Auckland'],
  ['Beijing / Shanghai', 'Asia/Shanghai'], ['Hong Kong', 'Asia/Hong_Kong'], ['Singapore', 'Asia/Singapore'], ['Tokyo', 'Asia/Tokyo'], ['Seoul', 'Asia/Seoul'], ['Mumbai', 'Asia/Kolkata'], ['Bangkok', 'Asia/Bangkok'], ['Jakarta', 'Asia/Jakarta'], ['Manila', 'Asia/Manila'], ['Dubai', 'Asia/Dubai'],
  ['London', 'Europe/London'], ['Paris / Berlin', 'Europe/Paris'], ['Athens', 'Europe/Athens'], ['Istanbul', 'Europe/Istanbul'], ['Moscow', 'Europe/Moscow'], ['Cairo', 'Africa/Cairo'], ['Nairobi', 'Africa/Nairobi'], ['Johannesburg', 'Africa/Johannesburg'],
  ['New York', 'America/New_York'], ['Chicago', 'America/Chicago'], ['Denver', 'America/Denver'], ['Los Angeles', 'America/Los_Angeles'], ['Vancouver', 'America/Vancouver'], ['Toronto', 'America/Toronto'], ['Mexico City', 'America/Mexico_City'], ['São Paulo', 'America/Sao_Paulo'], ['Buenos Aires', 'America/Argentina/Buenos_Aires'], ['Honolulu', 'Pacific/Honolulu'],
] as const;

function zoneParts(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(date);
  return Object.fromEntries(parts.map((part) => [part.type, part.value]));
}

function wallTimeToUtc(value: string, timeZone: string) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/); if (!match) return new Date(NaN);
  const desired = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), Number(match[4]), Number(match[5])); let guess = desired;
  for (let i = 0; i < 3; i += 1) { const shown = zoneParts(new Date(guess), timeZone); const shownUtc = Date.UTC(Number(shown.year), Number(shown.month) - 1, Number(shown.day), Number(shown.hour), Number(shown.minute), Number(shown.second)); guess += desired - shownUtc; }
  return new Date(guess);
}

function formatWorldTime(date: Date, timeZone: string) {
  if (Number.isNaN(date.getTime())) return 'Choose a valid date and time';
  return new Intl.DateTimeFormat('en-AU', { timeZone, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(date);
}

function TimeZonePlanner() {
  const [from, setFrom] = useState('Australia/Adelaide'); const [to, setTo] = useState('Europe/London'); const [dateTime, setDateTime] = useState(`${today()}T09:00`);
  const zones: readonly (readonly [string, string])[] = worldTimeZones; const instant = wallTimeToUtc(dateTime, from);
  const fromLabel = zones.find(([, value]) => value === from)?.[0] || from; const toLabel = zones.find(([, value]) => value === to)?.[0] || to;
  const swap = () => { const shown = zoneParts(instant, to); setDateTime(`${shown.year}-${shown.month}-${shown.day}T${shown.hour}:${shown.minute}`); setFrom(to); setTo(from); };
  return <div className="calculator-layout"><div className="input-panel"><label>Time in<select onChange={(e) => setFrom(e.target.value)} value={from}>{zones.map(([label, zone]) => <option key={`${label}-${zone}`} value={zone}>{label}</option>)}</select></label><label>Local date and time<input onChange={(e) => setDateTime(e.target.value)} type="datetime-local" value={dateTime} /></label><button className="secondary-button timezone-swap" onClick={swap} type="button"><ArrowsLeftRight size={18} /> Swap the cities</button><label>Show the same moment in<select onChange={(e) => setTo(e.target.value)} value={to}>{zones.map(([label, zone]) => <option key={`${label}-${zone}`} value={zone}>{label}</option>)}</select></label></div><div className="result-panel timezone-result"><p className="panel-label">Same moment</p><div className="clock-result"><span>{fromLabel}</span><strong>{formatWorldTime(instant, from)}</strong></div><div className="clock-connector"><span />same moment<span /></div><div className="clock-result destination"><span>{toLabel}</span><strong>{formatWorldTime(instant, to)}</strong></div><p className="result-note">The selected date applies the correct daylight-saving rules automatically.</p></div></div>;
}

type InvoiceLine = { id: number; description: string; quantity: string; rate: string };

function InvoiceGenerator() {
  const [business, setBusiness] = useState('Your business name'); const [customer, setCustomer] = useState('Customer name'); const [invoiceNumber, setInvoiceNumber] = useState('INV-001'); const [issued, setIssued] = useState(today()); const [due, setDue] = useState(today()); const [currency, setCurrency] = useState('AUD'); const [tax, setTax] = useState('10'); const [notes, setNotes] = useState('Thank you. Please include the invoice number with your payment.'); const [status, setStatus] = useState('');
  const [lines, setLines] = useState<InvoiceLine[]>([{ id: 1, description: 'Service or product', quantity: '1', rate: '250' }]);
  const updateLine = (id: number, field: 'description' | 'quantity' | 'rate', value: string) => setLines((current) => current.map((line) => line.id === id ? { ...line, [field]: value } : line));
  const subtotal = lines.reduce((sum, line) => sum + (Number(line.quantity) || 0) * (Number(line.rate) || 0), 0); const taxAmount = subtotal * Math.max(0, Number(tax) || 0) / 100; const total = subtotal + taxAmount;
  const exportInvoice = async () => {
    try {
      setStatus('Creating your invoice PDF…'); const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib'); const pdf = await PDFDocument.create(); const regular = await pdf.embedFont(StandardFonts.Helvetica); const bold = await pdf.embedFont(StandardFonts.HelveticaBold); const page = pdf.addPage([595, 842]);
      page.drawRectangle({ x: 0, y: 760, width: 595, height: 82, color: rgb(0.055, 0.106, 0.227) }); page.drawText('INVOICE', { x: 42, y: 792, size: 25, font: bold, color: rgb(1, 1, 1) }); page.drawText(safePdfText(invoiceNumber || 'Invoice'), { x: 430, y: 797, size: 11, font: bold, color: rgb(1, 1, 1) });
      page.drawText(safePdfText(business || 'Business').slice(0, 55), { x: 42, y: 718, size: 16, font: bold }); page.drawText('BILL TO', { x: 320, y: 726, size: 8, font: bold, color: rgb(0.35, 0.38, 0.45) }); page.drawText(safePdfText(customer || 'Customer').slice(0, 40), { x: 320, y: 706, size: 12, font: bold }); page.drawText(`Issued: ${safePdfText(issued)}`, { x: 42, y: 684, size: 9, font: regular }); page.drawText(`Due: ${safePdfText(due)}`, { x: 180, y: 684, size: 9, font: regular });
      let y = 634; page.drawRectangle({ x: 42, y: y - 8, width: 511, height: 28, color: rgb(0.91, 0.93, 0.98) }); [['DESCRIPTION', 51], ['QTY', 362], ['RATE', 420], ['AMOUNT', 493]].forEach(([label, x]) => page.drawText(String(label), { x: Number(x), y, size: 8, font: bold })); y -= 35;
      for (const line of lines.slice(0, 12)) { const lineTotal = (Number(line.quantity) || 0) * (Number(line.rate) || 0); page.drawText(safePdfText(line.description || 'Item').slice(0, 52), { x: 51, y, size: 9, font: regular }); page.drawText(String(Number(line.quantity) || 0), { x: 362, y, size: 9, font: regular }); page.drawText(money(Number(line.rate) || 0, currency), { x: 410, y, size: 9, font: regular }); page.drawText(money(lineTotal, currency), { x: 488, y, size: 9, font: regular }); y -= 25; page.drawLine({ start: { x: 42, y: y + 10 }, end: { x: 553, y: y + 10 }, thickness: 0.4, color: rgb(0.83, 0.84, 0.87) }); }
      y = Math.min(y - 18, 390); const totalRows: [string, number][] = [['Subtotal', subtotal], [`Tax (${Number(tax) || 0}%)`, taxAmount], ['TOTAL', total]]; totalRows.forEach(([label, value], index) => { page.drawText(label, { x: 390, y: y - index * 25, size: index === 2 ? 11 : 9, font: index === 2 ? bold : regular }); page.drawText(money(value, currency), { x: 487, y: y - index * 25, size: index === 2 ? 11 : 9, font: index === 2 ? bold : regular }); });
      page.drawText('PAYMENT NOTES', { x: 42, y: 170, size: 8, font: bold, color: rgb(0.35, 0.38, 0.45) }); page.drawText(safePdfText(notes).slice(0, 100), { x: 42, y: 150, size: 9, font: regular }); page.drawText('Generated locally with EverydayDone', { x: 42, y: 42, size: 8, font: regular, color: rgb(0.45, 0.47, 0.52) });
      download(await pdf.save(), `${invoiceNumber || 'invoice'}.pdf`, 'application/pdf'); setStatus('Done — your invoice PDF has downloaded.');
    } catch { setStatus('We could not create the PDF. Check the details and try again.'); }
  };
  return <div className="report-tool invoice-tool"><div className="report-details"><div className="two-fields"><label>Your business or name<input onChange={(e) => setBusiness(e.target.value)} value={business} /></label><label>Customer<input onChange={(e) => setCustomer(e.target.value)} value={customer} /></label><label>Invoice number<input onChange={(e) => setInvoiceNumber(e.target.value)} value={invoiceNumber} /></label><label>Currency<select onChange={(e) => setCurrency(e.target.value)} value={currency}>{['AUD', 'USD', 'EUR', 'GBP', 'CAD', 'NZD'].map((item) => <option key={item}>{item}</option>)}</select></label><label>Issue date<input onChange={(e) => setIssued(e.target.value)} type="date" value={issued} /></label><label>Due date<input onChange={(e) => setDue(e.target.value)} type="date" value={due} /></label></div></div><div className="line-items-heading"><div><p className="panel-label">Invoice items</p><p>Add each service or product on a separate line.</p></div><button className="secondary-button" onClick={() => setLines((current) => [...current, { id: Date.now(), description: '', quantity: '1', rate: '0' }])} type="button">Add item</button></div><div className="invoice-lines">{lines.map((line) => <div className="invoice-line" key={line.id}><label>Description<input onChange={(e) => updateLine(line.id, 'description', e.target.value)} value={line.description} /></label><label>Quantity<input min="0" onChange={(e) => updateLine(line.id, 'quantity', e.target.value)} type="number" value={line.quantity} /></label><label>Rate<input min="0" onChange={(e) => updateLine(line.id, 'rate', e.target.value)} type="number" value={line.rate} /></label><strong>{money((Number(line.quantity) || 0) * (Number(line.rate) || 0), currency)}</strong><button aria-label={`Remove ${line.description || 'invoice item'}`} className="icon-button" disabled={lines.length === 1} onClick={() => setLines((current) => current.filter((item) => item.id !== line.id))} type="button"><Trash size={18} /></button></div>)}</div><div className="invoice-finish"><div><label>Tax (%)<input min="0" onChange={(e) => setTax(e.target.value)} type="number" value={tax} /></label><label>Payment notes<textarea onChange={(e) => setNotes(e.target.value)} rows={3} value={notes} /></label></div><div className="invoice-total"><Result label="Subtotal" value={money(subtotal, currency)} /><Result label="Tax" value={money(taxAmount, currency)} /><Result label="Invoice total" value={money(total, currency)} large /><button className="primary-button" onClick={exportInvoice} type="button"><DownloadSimple size={18} /> Download invoice PDF</button></div></div>{status && <p className="tool-status" role="status">{status}</p>}</div>;
}

function safePdfText(value: string) { return value.replace(/[–—]/g, '-').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[^\x20-\x7E]/g, '?'); }
function MoveInConditionReport() {
  const [property, setProperty] = useState(''); const [date, setDate] = useState(today()); const [tenant, setTenant] = useState(''); const [owner, setOwner] = useState(''); const [status, setStatus] = useState('');
  const [rooms, setRooms] = useState<RoomCondition[]>([
    { id: 1, name: 'Entry and hallway', condition: 'Good', notes: '' }, { id: 2, name: 'Kitchen', condition: 'Good', notes: '' }, { id: 3, name: 'Living room', condition: 'Good', notes: '' }, { id: 4, name: 'Bedroom', condition: 'Good', notes: '' }, { id: 5, name: 'Bathroom', condition: 'Good', notes: '' },
  ]);
  const update = (id: number, field: 'name' | 'condition' | 'notes', value: string) => setRooms((current) => current.map((room) => room.id === id ? { ...room, [field]: value } as RoomCondition : room));
  const setPhoto = (id: number, file?: File) => setRooms((current) => current.map((room) => { if (room.id !== id) return room; if (room.preview) URL.revokeObjectURL(room.preview); return { ...room, file, preview: file ? URL.createObjectURL(file) : undefined }; }));
  const exportReport = async () => {
    if (!property.trim()) { setStatus('Enter the property address or name first.'); return; }
    try {
      setStatus('Creating the PDF…'); const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib'); const pdf = await PDFDocument.create(); const font = await pdf.embedFont(StandardFonts.Helvetica); const bold = await pdf.embedFont(StandardFonts.HelveticaBold); let page = pdf.addPage([595, 842]); let y = 790;
      const addPage = () => { page = pdf.addPage([595, 842]); y = 790; };
      const text = (value: string, size = 10, strong = false, x = 48) => { page.drawText(safePdfText(value), { x, y, size, font: strong ? bold : font, color: rgb(0.08, 0.12, 0.22) }); y -= size + 7; };
      const wrapped = (value: string, width = 70, size = 9) => { const words = safePdfText(value || 'No notes recorded.').split(/\s+/); let line = ''; for (const word of words) { if (`${line} ${word}`.trim().length > width) { text(line, size); line = word; } else line = `${line} ${word}`.trim(); } if (line) text(line, size); };
      text('MOVE-IN CONDITION REPORT', 18, true); text('Prepared with EverydayDone', 9); y -= 8; text(property, 14, true); text(`Inspection date: ${date || 'Not entered'}`); text(`Tenant / occupant: ${tenant || 'Not entered'}`); text(`Owner / agent: ${owner || 'Not entered'}`); y -= 18;
      for (const room of rooms) {
        if (y < 190) addPage(); page.drawRectangle({ x: 42, y: y - 116, width: 511, height: 126, borderColor: rgb(0.78, 0.81, 0.87), borderWidth: 1, color: rgb(0.98, 0.98, 0.97) }); y -= 12; text(room.name || 'Unnamed area', 12, true, 54); text(`Condition: ${room.condition}`, 9, false, 54); const notesY = y; wrapped(room.notes, room.file ? 50 : 76, 9); if (room.file) { try { const bytes = await room.file.arrayBuffer(); const image = room.file.type === 'image/png' ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes); const scaled = image.scale(Math.min(130 / image.width, 78 / image.height)); page.drawImage(image, { x: 405, y: notesY - 82, width: scaled.width, height: scaled.height }); } catch { /* Keep the written report when an individual photo cannot be embedded. */ } } y = Math.min(y, notesY - 88); y -= 25;
      }
      if (y < 130) addPage(); text('Review note', 11, true); wrapped('Both parties should review this record, keep their own copy and use any official condition report required in their location.', 86, 9); y -= 20; page.drawLine({ start: { x: 48, y }, end: { x: 250, y }, thickness: 0.7 }); page.drawLine({ start: { x: 330, y }, end: { x: 547, y }, thickness: 0.7 }); y -= 14; page.drawText('Tenant signature / date', { x: 48, y, size: 8, font }); page.drawText('Owner or agent signature / date', { x: 330, y, size: 8, font });
      download(await pdf.save(), 'everydaydone-move-in-condition-report.pdf', 'application/pdf'); setStatus('Done — your condition report has downloaded.');
    } catch { setStatus('We could not create the PDF. Try removing an unsupported photo and export again.'); }
  };
  return <div className="report-tool"><div className="report-details"><div className="two-fields"><label>Property address or name<input onChange={(event) => setProperty(event.target.value)} placeholder="12 Example Street" value={property} /></label><label>Inspection date<input onChange={(event) => setDate(event.target.value)} type="date" value={date} /></label><label>Tenant or occupant<input onChange={(event) => setTenant(event.target.value)} value={tenant} /></label><label>Owner or agent<input onChange={(event) => setOwner(event.target.value)} value={owner} /></label></div></div><div className="line-items-heading"><div><p className="panel-label">Rooms and areas</p><p>Add observations before anyone moves belongings in.</p></div><button className="secondary-button" onClick={() => setRooms((current) => [...current, { id: Date.now(), name: 'New area', condition: 'Good', notes: '' }])} type="button">Add area</button></div><div className="room-list">{rooms.map((room) => <section className="room-entry" key={room.id}><div className="room-entry-heading"><input aria-label="Room or area name" onChange={(event) => update(room.id, 'name', event.target.value)} value={room.name} /><select aria-label={`${room.name} condition`} onChange={(event) => update(room.id, 'condition', event.target.value)} value={room.condition}><option>Good</option><option>Fair</option><option>Needs attention</option></select><button aria-label={`Remove ${room.name}`} className="icon-button" disabled={rooms.length <= 1} onClick={() => setRooms((current) => current.filter((item) => item.id !== room.id))} type="button"><Trash size={18} /></button></div><textarea aria-label={`${room.name} notes`} onChange={(event) => update(room.id, 'notes', event.target.value)} placeholder="Existing marks, damage, cleanliness, keys, fixtures…" rows={3} value={room.notes} /><div className="room-photo"><label className="secondary-button"><UploadSimple size={17} />{room.file ? 'Replace photo' : 'Add photo'}<input accept="image/jpeg,image/png" onChange={(event) => setPhoto(room.id, event.target.files?.[0])} type="file" /></label>{room.preview && <img alt={`${room.name} condition`} src={room.preview} />}</div></section>)}</div><div className="report-actions"><p>Your entries and photos stay on this device. Review the downloaded PDF before relying on it.</p><button className="primary-button" onClick={exportReport} type="button"><DownloadSimple size={18} />Export condition report PDF</button></div>{status && <p className="tool-status" role="status">{status}</p>}</div>;
}

export default function ToolWorkspace({ slug, tool }: { slug: Slug; tool: Tool }) {
  const guide = toolGuides[slug];
  const ToolIcon = toolIcons[slug];
  const localOnly = slug !== 'currency-converter';
  return <main className="tool-page tool-page-v2"><header className="tool-nav"><Brand dark /><a className="back-link" href="/"><ArrowLeft size={17} weight="bold" aria-hidden="true" /> Search tools</a><span className="nav-status"><i /> Ready to use</span></header><section className="tool-shell"><aside className="tool-identity"><div className={`tool-mark tool-icon-mark ${tool.accent}`} aria-hidden="true"><ToolIcon size={30} weight="regular" /></div><p className="tool-category">{guide.label}</p><h1>{tool.title}</h1><p className="tool-description">{tool.description}</p><section className="identity-section"><p className="identity-label">Best for</p><ul>{guide.bestFor.map((item) => <li key={item}>{item}</li>)}</ul></section><section className="identity-section"><p className="identity-label">What you get</p><p>{guide.result}</p></section><div className="identity-trust"><span><b>Free</b>No account</span><span><b>{slug === 'currency-converter' ? 'Verified' : 'Private'}</b>{slug === 'currency-converter' ? 'Named source' : 'Safe by design'}</span></div><dl>{guide.facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>{guide.source && <a className="source-link" href={guide.source.href} rel="noreferrer" target="_blank">View source: {guide.source.label}<ArrowSquareOut size={15} aria-hidden="true" /></a>}</aside><div className="tool-body"><div className="workspace-heading"><span>Workspace</span><p>{localOnly ? 'Your information stays in this browser.' : 'Change any value — results update as you go.'}</p></div><section className="workspace">{slug === 'gst-calculator' && <GSTCalculator />}{slug === 'currency-converter' && <CurrencyConverter />}{slug === 'pdf-tools' && <PDFTools />}{slug === 'image-compressor' && <ImageCompressor />}{slug === 'date-calculator' && <DateCalculator />}{slug === 'fuel-cost-calculator' && <FuelCalculator />}{slug === 'unit-converter' && <UnitConverter />}{slug === 'qr-code-generator' && <QRCodeGenerator />}{slug === 'decision-picker' && <DecisionPicker />}{slug === 'password-generator' && <PasswordGenerator />}{slug === 'appliance-running-cost' && <ApplianceRunningCost />}{slug === 'best-value-comparator' && <BestValueComparator />}{slug === 'itemised-bill-splitter' && <ItemisedBillSplitter />}{slug === 'recipe-scaler' && <RecipeScaler />}{slug === 'photo-form-resizer' && <PhotoFormResizer />}{slug === 'move-in-condition-report' && <MoveInConditionReport />}{slug === 'merge-pdf' && <MergePDF />}{slug === 'heic-converter' && <HEICConverter />}{slug === 'invoice-generator' && <InvoiceGenerator />}{slug === 'discount-calculator' && <DiscountCalculator />}{slug === 'salary-converter' && <SalaryConverter />}{slug === 'time-zone-planner' && <TimeZonePlanner />}{slug === 'pdf-compressor' && <PDFCompressor />}{slug === 'pdf-signer' && <PDFSigner />}{slug === 'images-pdf-converter' && <ImagesPDFConverter />}{slug === 'photo-privacy-cleaner' && <PhotoPrivacyCleaner />}{slug === 'loan-extra-payment-calculator' && <LoanExtraPaymentCalculator />}</section><section className="tool-explainer"><div><p className="support-label">How to use it</p><ol>{guide.steps.map((step, index) => <li key={step}><span>0{index + 1}</span><p>{step}</p></li>)}</ol></div><aside><p className="support-label">Good to know</p><p>{guide.note}</p></aside></section><section className="related-tools"><p className="support-label">Try another tool</p><div>{relatedTools[slug].map((related) => <a href={related.href} key={related.href}>{related.title}<ArrowRight size={18} weight="bold" aria-hidden="true" /></a>)}</div></section></div></section><footer className="tool-footer"><Brand dark /><p>Clear answers. No account needed.</p></footer></main>;
}
