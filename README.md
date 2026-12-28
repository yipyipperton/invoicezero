# InvoiceZero

Professional invoices. Zero friction.

InvoiceZero is a free, privacy-first invoice generator for freelancers, consultants, contractors, and small businesses. Create a professional invoice and download a PDF without creating an account.

**Your invoice data never leaves your device.** There is no backend, no authentication, no analytics, and no external database.

## Features

- Split-screen invoice editor with live preview
- Six structurally distinct templates: Minimal, Executive, Modern, Studio, Classic, Bold
- Offline PDF export with selectable text
- Local invoice management: search, filter, duplicate, status, delete
- Reusable business and client profiles
- Dashboard totals grouped by currency
- JSON backup export and import
- Light and dark mode
- Installable PWA with offline caching
- Keyboard shortcuts, undo/redo, and automatic draft recovery

## Privacy-first architecture

InvoiceZero is a static client-side application:

- React UI, local state, and PDF generation all run in the browser
- Invoices, logos, and profiles are stored in IndexedDB
- Draft recovery uses local storage
- Fonts and icons are bundled with the app
- No API keys, no paid services, no tracking

Clearing browser storage can erase locally saved invoices. Use **Backup** to export a JSON file and keep it somewhere safe.

## Local installation

```bash
npm install
npm run dev
```

Open the URL printed by Vite.

## Testing

```bash
npm run typecheck
npm test
npm run build
```

Tests cover financial calculations, currency-aware dashboard totals, IndexedDB persistence, JSON backups, and PDF generation for every template.

## Deployment

The production build is a static site.

### Vercel

1. Import the repository.
2. Framework preset: Vite.
3. Build command: `npm run build`
4. Output directory: `dist`

`vercel.json` includes SPA rewrites and security headers.

Any static host that can serve `dist` and rewrite unknown routes to `index.html` will work.

## Architecture

```
src/
  lib/            money, calculations, storage, backup, dates
  store/          workspace and editor state
  preview/        live HTML invoice templates
  pdf/            @react-pdf/renderer documents
  pages/          landing, dashboard, editor, profiles, settings
public/fonts/     locally bundled TTF and WOFF2 files
```

The editor, live preview, and PDF renderer all call `calculateInvoice()`. Amounts are stored and computed in integer minor units so totals do not drift from floating-point rounding.

## Screenshots

![Landing page](docs/screenshots/landing.png)

![Invoice editor](docs/screenshots/editor-light.png)

![Invoice editor in dark mode](docs/screenshots/editor-dark.png)

![Template gallery](docs/screenshots/templates.png)

![Dashboard](docs/screenshots/dashboard.png)

## Roadmap

- Recurring invoice templates
- Optional CSV export of invoice lists
- More paper and locale presets
- Additional accessibility refinements

## License

MIT. See [LICENSE](LICENSE).
