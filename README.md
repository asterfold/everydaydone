# EverydayDone

Free, open-source tools for everyday tasks — calculators, converters, generators, and private file helpers that work in your browser.

[Use EverydayDone for free](https://everydaydone.williequ.chatgpt.site/) · [Request a tool](https://github.com/willieq1998-max/everydaydone/issues/new?template=tool-request.yml) · [Report a problem](https://github.com/willieq1998-max/everydaydone/issues/new?template=bug-report.yml)

![EverydayDone — simple tools for everyday tasks](public/og.png)

## Why EverydayDone?

- **Free to use:** no account, subscription, or payment required.
- **Privacy-minded:** PDF, image, QR code, password, invoice, and other file tools process information in the browser whenever possible.
- **Practical:** each tool solves one clear everyday problem.
- **Open source:** anyone can inspect the code, suggest a tool, improve an existing one, or contribute a new one.
- **Mobile friendly:** designed to work on phones as well as desktop browsers.

## Included tools

### Calculate

- GST Calculator
- Date Calculator
- Fuel Cost Calculator
- Appliance Running Cost
- Best Value Comparator
- Itemised Bill Splitter
- Recipe Scaler
- Discount Calculator
- Salary Converter

### Convert

- Currency Converter
- Unit Converter
- Time Zone Planner

### Generate

- QR Code Generator
- Decision Picker
- Password Generator
- Invoice Generator

### Files

- PDF Tools
- Merge PDF
- Image Compressor
- HEIC Converter
- Photo & Form Resizer
- Move-In Condition Report

## Use it online

The easiest option is the public website:

**https://everydaydone.williequ.chatgpt.site/**

It is available to everyone for free and does not require an account.

## Download and run locally

The GitHub **Code → Download ZIP** button downloads the complete source code. To run it locally, install [Node.js 22.13 or newer](https://nodejs.org/), then run:

```bash
npm ci
npm run dev
```

Open `http://localhost:3000` in your browser.

Alternatively, clone the repository:

```bash
git clone https://github.com/willieq1998-max/everydaydone.git
cd everydaydone
npm ci
npm run dev
```

This is currently a web application rather than a signed `.dmg` or `.exe` desktop installer. Native desktop packages may be added in a future release if there is enough demand.

## Suggest a tool

EverydayDone is intended to grow from real everyday needs. If a small calculator, converter, file helper, form helper, or generator would save you time, [open a tool request](https://github.com/willieq1998-max/everydaydone/issues/new?template=tool-request.yml).

Useful requests explain:

1. What you are trying to do.
2. What is frustrating about the current process.
3. What information the tool should accept.
4. What result it should produce.
5. Whether any information must stay on the device.

You do not need to know how to code to suggest a tool.

## Contributing

Contributions are welcome — from wording fixes and translations to new tools and accessibility improvements. Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

```bash
npm ci
npm run lint
npm run build
```

## Data and external services

File-processing tools are designed to keep selected files in the browser. The Currency Converter requests current reference rates from [Frankfurter](https://www.frankfurter.app/), which publishes European Central Bank reference-rate data. Review the explanation on each tool page before using it for an important decision.

## License

EverydayDone is available under the [MIT License](LICENSE).

