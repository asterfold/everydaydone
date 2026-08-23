# Contributing to EverydayDone

Thank you for helping make everyday computer tasks easier for more people. Contributions of all sizes are welcome.

## Ways to contribute

- Request a tool that would solve a common everyday problem.
- Report a bug or confusing instruction.
- Improve accessibility, mobile layout, wording, or translations.
- Add tests or improve browser compatibility.
- Build a new tool.

You do not need to write code to participate. Tool ideas and clear bug reports are valuable contributions.

## Product principles

New tools should usually be:

- useful to many people rather than one very specific situation;
- understandable without technical knowledge;
- focused on one clear outcome;
- usable without an account;
- private by default, with local browser processing when practical;
- honest about data sources, limitations, and estimates;
- accessible and responsive on mobile and desktop;
- possible without AI when ordinary deterministic code is enough.

## Requesting a tool

Use the [tool request form](https://github.com/willieq1998-max/everydaydone/issues/new?template=tool-request.yml). Explain the real task and desired result. A polished technical specification is not required.

Before starting a large implementation, comment on the issue so contributors can agree on scope and avoid duplicate work.

## Local development

Requirements:

- Node.js 22.13 or newer
- npm

```bash
git clone https://github.com/willieq1998-max/everydaydone.git
cd everydaydone
npm ci
npm run dev
```

Open `http://localhost:3000`.

## Pull requests

1. Fork the repository and create a focused branch.
2. Keep changes limited to one tool or improvement where possible.
3. Match the existing design and interaction patterns.
4. Explain any external network request or new dependency.
5. Test the affected tool on both a narrow and wide viewport.
6. Run the project checks:

```bash
npm run lint
npm run build
```

7. Open a pull request describing the user problem, the change, and how it was tested.

Please do not include user files, personal information, API keys, credentials, or copyrighted test documents in issues or pull requests.

## Review

Maintainers may ask for a smaller scope, clearer wording, stronger privacy safeguards, accessibility improvements, or additional testing. This is intended to keep the public site simple and dependable.

