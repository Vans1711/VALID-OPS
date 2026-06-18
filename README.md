# ValidOps — Global Transaction Validation Platform

A web-based platform for validating, cleaning, and processing global transaction CSV datasets.
All processing runs **entirely in the browser** — no data leaves your machine.

## What it does

- Accepts CSV uploads of transaction records (order, customer, payment, product fields)
- Validates phone numbers against country-specific digit-length rules
- Validates dates against multiple accepted formats per country
- Flags missing required fields, duplicate order IDs, invalid emails, disallowed payment
  modes, and non-positive amounts
- Produces a clean dataset (split into chunks for files over 5,000 rows), a row-level
  error report, and a JSON validation summary — all downloadable from the browser
- Tracks every upload in validation history, with a 0–100 data quality score per run
- Lets you update validation rules from the UI, with changes taking effect on
  the very next upload — no code change or redeploy required

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS 3 + Recharts |
| Validation engine | JavaScript (PapaParse for CSV, custom validators) |
| Persistence | localStorage (rules + history) |
| Hosting | Vercel or Netlify (static site) |

## Project structure

```
├── index.html               HTML entry point
├── package.json              Dependencies and scripts
├── vite.config.js            Vite configuration
├── tailwind.config.js        Tailwind theme customisation
├── vercel.json               Vercel SPA routing
├── netlify.toml              Netlify build + SPA routing
├── public/
│   └── sample_transactions.csv
├── src/
│   ├── main.jsx              React entry point
│   ├── App.jsx               Root component with routes
│   ├── index.css             Design system styles
│   ├── api/
│   │   └── ValidationContext.jsx   Global state + history persistence
│   ├── engine/
│   │   ├── validators.js     Phone, email, date, amount, payment validators
│   │   ├── engine.js         Main validation pipeline
│   │   ├── rules.js          Rules loader (localStorage + defaults)
│   │   ├── csvParser.js      PapaParse wrapper
│   │   ├── chunker.js        Output file generator
│   │   └── qualityScore.js   Weighted quality scoring
│   ├── data/
│   │   └── defaultRules.json Default validation rules
│   ├── components/           Reusable UI components
│   └── pages/                Page-level components (6 pages)
└── samples/
    └── sample_transactions.csv
```

## Running locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173`, go to **Upload**, and drop in a CSV or download the
sample file to see the validation engine in action.

## Deploying

### Vercel

1. Push to GitHub
2. Import the repository in [Vercel](https://vercel.com)
3. Vercel auto-detects Vite — no configuration needed
4. Deploy

### Netlify

1. Push to GitHub
2. Import the repository in [Netlify](https://netlify.com)
3. Build command: `npm run build`, publish directory: `dist`
4. Deploy

## Expected CSV columns

```
order_id, customer_name, email, phone, country, order_date, payment_mode, amount, product_name
```

Extra columns are ignored; missing expected columns are surfaced as a schema warning.

## Editing validation rules

Rules can be edited from the **Validation Rules** page in the UI. Changes are stored in
your browser's localStorage and take effect immediately on the next upload.

Default rules include country-specific phone lengths (India: 10, Singapore: 8, USA: 10,
UK: 11), allowed payment modes, and configurable quality score weights.

## Security

- **No server, no data transmission**: All CSV parsing and validation runs in the browser
- **No external API calls**: The app is a static site with zero backend
- **localStorage only**: Rules and history stored locally, never sent anywhere
- **Path traversal impossible**: No file server — downloads are in-memory Blobs
