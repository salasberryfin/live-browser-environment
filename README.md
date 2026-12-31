# live-browser-environment

A Linux terminal that runs entirely in your browser.

This first version boots the small Linux shell included with Unkernel. It uses one CPU, starts with 512 MiB of guest memory, and has no distro image or external network. The terminal supports normal keyboard input and output through xterm.js.

The next change will add the Debian userland and Docker. Docker needs that userland and guest internet access, so they are not part of this first change.

## Requirements

- Node.js 24.20 or newer (see `.nvmrc` and the `engines` field in `package.json`).
- A browser with WebAssembly JSPI support, such as Chrome or Edge 137 or newer.

## Setup

```sh
npm ci
npx playwright install chromium
npx playwright install-deps chromium
```

The last command is only needed on Linux when the browser's system libraries are missing.

## Commands

- `npm run dev` - start the Vite dev server on localhost.
- `npm run build` - write the static production build to `dist/`.
- `npm run preview` - serve the production build on localhost.
- `npm run typecheck` - type-check the app and tests with `tsc --noEmit`.
- `npm test` - run the Vitest unit tests.
- `npm run test:e2e` - build, then run the Playwright tests against the static build on localhost.

The browser tests boot the real Linux guest. They check that the page opens, the terminal fits and refits with its container, `echo` prints the expected output, `uname -s` prints `Linux`, and shell exit disables further input.

## Reports

Implementation reports are in `docs/reports/`. License notices are in `public/licenses/` and are copied into the static build.
