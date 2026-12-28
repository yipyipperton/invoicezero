# Contributing to InvoiceZero

Thank you for helping improve InvoiceZero.

## Development

1. Install Node.js 22 or newer.
2. Run `npm install`.
3. Run `npm run dev`.

## Checks

Before opening a pull request:

```bash
npm run typecheck
npm test
npm run build
```

## Guidelines

- Keep the application fully client-side. Do not add backends, analytics, trackers, or remote font/API calls.
- Share the same calculation engine across the editor, preview, and PDF.
- Do not invent testimonials, usage numbers, or endorsements.
- Prefer small, focused changes with tests for calculation, storage, or PDF behaviour.
