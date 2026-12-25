# live-browser-environment

A Linux terminal that runs entirely in your browser.

The MVP boots a small Alpine Linux guest inside a WebAssembly kernel (Unkernel) on a static web page, so there is no backend, no server-side session, and no external networking for the guest.

Visitors get an interactive shell on a pseudo-terminal they can type into right away, along with Stop and Restart controls and local, copyable diagnostics when something fails.

The goal is to show that a real command-line Linux session can load, boot, and stay responsive on a plain static site with no host infrastructure.

## Requirements

- Node.js 24.20 or newer (see `.nvmrc` and the `engines` field in `package.json`).

## Setup

```sh
npm ci
npx playwright install chromium
```

## Commands

- `npm run dev` - start the Vite dev server.
- `npm run build` - write the static production build to `dist/`.
- `npm run preview` - serve the production build locally.
- `npm run typecheck` - type-check the app and tests with `tsc --noEmit`.
- `npm test` - run the Vitest unit tests.
- `npm run test:e2e` - build, then run the Playwright end-to-end tests against the static build.
