# Report 1: Linux terminal

## What changed

- Added the pinned `unkernel` SDK and xterm.js.
- Booted the Linux shell included in the kernel. This first change does not download a distro image.
- Connected keyboard input, terminal output, and container resizing to a real guest pseudo-terminal.
- Added browser support and boot error messages in a local diagnostics panel.
- Disabled input and added an exited status when the guest shell or kernel exits.
- Included the Unkernel and xterm.js license notices in the static build.
- Added Playwright tests for boot, terminal sizing, real shell commands, container resizing, and shell exit.

## Design decisions

### Use upstream Unkernel

**Pros:** It is the runtime used by unkernel.dev. The pinned package is smaller than the Cabin fork. Headless checks confirmed that its Debian image can run Docker, so a fork is not needed for the current scope.

**Cons:** Upstream does not provide the extra kernel features needed for Kubernetes. That can be reviewed if kind becomes a separate task.

### Boot inline with one CPU

**Pros:** This needs no worker code or cross-origin isolation headers. It keeps the first version small.

**Cons:** A busy guest shares the page's main thread. Worker mode may be worth measuring later.

### Start with the bundled shell

**Pros:** The first terminal test needs no distro download. It isolates terminal wiring from image hosting and networking.

**Cons:** The bundled shell has a small userland. The Docker change will replace it with Debian.

### Use xterm.js

**Pros:** It handles terminal control sequences, keyboard input, UTF-8 text, and resizing.

**Cons:** It adds code and styles to the static build. A plain text box would be smaller but would not behave like a terminal.

### Mark ready after the pseudo-terminal starts

**Pros:** Input stays disabled until `spawn()` returns and the output reader is active. Tests do not need fixed sleeps or prompt matching.

**Cons:** Kernel boot and shell readiness are separate steps, so errors in either step must be shown clearly.

## Lessons learned

- Vite 8 copies `unkernel.wasm` into the production build when the SDK is excluded from dependency pre-bundling.
- Reading the pseudo-terminal output must start before input is enabled. Otherwise the guest can block when its output buffer fills.
- Window resize events do not cover flex layout changes. Observing the terminal container keeps xterm and the guest in sync.
- FitAddon measures the parent container but subtracts padding from the xterm element, so terminal padding belongs on `.xterm`.
- The echo test transforms lowercase text to uppercase. This proves that the command ran; seeing the typed command alone is not enough.
- Node.js 22 cannot run the guest because it lacks JSPI. Node.js 24.20 works. Current Chromium also passes the browser tests.

## Verification

- `npm run typecheck`
- `npm test`
- `npm run build`
- `npx playwright test` against the production build on localhost: 5 tests passed.

## Known limits

- This change has no distro image, Docker, external guest network, persistent disk, or Stop/Restart controls.
- The build emits optional graphics files from the SDK even though this terminal does not use them. They are not needed by the boot path and can be removed in a later build cleanup.
