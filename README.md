# Omar Rezk, Data Analyst and Power BI Developer

Source of the portfolio at [omarrez2.github.io](https://omarrez2.github.io).

Six case studies on public datasets. Each one opens with its finding, shows the chart that proves it, and links to the file the number comes from.

| Case study | Data | Tools |
|---|---|---|
| Wide World Importers Supply Chain Analytics (DEPI team project led by Omar) | 228,265 invoice lines | SQL Server, Python, Power BI |
| FinSight Finance Analysis | 50,000 transactions | Python, SQLite, Power BI |
| Uber Trips Analytics | 103,728 trips | SQL Server, Python, Power BI |
| Bank Loan Portfolio Analysis | 38,576 loans | SQL Server, Power BI |
| Sales Intelligence Hub | 488 orders | Python, SQL Server, Power BI |
| Pizza Sales Performance | 48,620 order lines | SQL Server, Power BI |

## How the numbers stay honest

`scripts/verify-claims.py` recomputes the published figures from clones of the project repositories and writes `src/lib/chart-data.json`, the only source the charts read. If a figure does not match its source, the script fails.

```bash
python scripts/verify-claims.py <folder with the project clones>          # check
python scripts/verify-claims.py <folder with the project clones> --write  # check and update charts
```

It needs Python with pandas and openpyxl. The site itself does not.

## Run locally

Node 22 or newer.

```bash
npm ci
npm run dev            # http://localhost:3000
```

On the prepared Windows copy, `START-PORTFOLIO.cmd` starts the production build (`npm run build` first).

## Check a change

Credit collaborators and describe individual contributions. Never publish a team identifier or headcount in the portfolio, metadata, documentation or CV. Keep original evidence intact. Run `npm run check:pictures` on new pictures, documents and recordings, then look at them yourself, because small or stylised text can be missed.

Builds use Python 3.12+ with PyMuPDF to read the public CV. This check runs before and after compilation. CI also validates the final Pages artifact before upload.

```bash
python -m pip install "PyMuPDF>=1.26,<3"
npm run test:content
npm run check:content
npm run check:github      # the live GitHub profile and every public repository; needs the internet
npm run check:pictures    # text inside pictures, PDFs, Office files and videos; Windows, with Pillow (and FFmpeg for video)
```

The tests run against the static export, so build it first.

```bash
export NEXT_PUBLIC_GA_MEASUREMENT_ID=G-TEST123   # shows the analytics banner, as in CI
GITHUB_PAGES=true npm run build     # PowerShell: $env:GITHUB_PAGES='true'; npm.cmd run build
npm run lint
npm run typecheck
npx playwright install chromium     # once
npm test
```

`npm run test:browsers` adds Firefox and WebKit (`npx playwright install firefox webkit` once). `TEST_BASE_URL=https://omarrez2.github.io npm test` checks the live site. Tests block analytics and send no messages.

To view the export, run `node scripts/serve-export.mjs` and open http://127.0.0.1:4173.

## Release

Every push to `main` builds, tests and deploys through [GitHub Actions](.github/workflows/deploy-pages.yml). Keep the Pages publishing source set to GitHub Actions so only the verified `out/` artifact can go live. A failed test stops the deployment.

## Built with

Next.js (static export), React, TypeScript and Tailwind CSS. Charts are plain HTML and SVG. There is no backend, form or database. Google Analytics loads only after a visitor allows it.

Where files belong: [docs/PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md). Earlier audits: [docs/audit](docs/audit/README.md).
