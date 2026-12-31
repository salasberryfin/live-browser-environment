import { FitAddon } from "@xterm/addon-fit";
import { Terminal } from "@xterm/xterm";
import { checkSupport, createKernel } from "unkernel/web";
import type { Pty } from "unkernel/web";
import { appTitle, bootStatusLabel } from "./app";
import "@xterm/xterm/css/xterm.css";
import "./style.css";

const root = document.querySelector<HTMLDivElement>("#app");
if (!root) throw new Error("Missing app root");

root.innerHTML = `
  <h1>${appTitle}</h1>
  <p id="status" role="status">${bootStatusLabel("booting")}</p>
  <div id="terminal" aria-label="Linux terminal"></div>
  <details id="diagnostic-panel">
    <summary>Diagnostics</summary>
    <pre id="diagnostics"></pre>
  </details>
`;

const status = root.querySelector<HTMLParagraphElement>("#status")!;
const diagnosticPanel = root.querySelector<HTMLDetailsElement>("#diagnostic-panel")!;
const diagnostics = root.querySelector<HTMLPreElement>("#diagnostics")!;
const terminalElement = root.querySelector<HTMLDivElement>("#terminal")!;
const term = new Terminal({
  convertEol: true,
  disableStdin: true,
  screenReaderMode: true,
});
const fit = new FitAddon();
term.loadAddon(fit);
term.open(terminalElement);
fit.fit();

let shell: Pty | undefined;

function appendDiagnostic(text: string) {
  diagnostics.textContent += text;
}

function showError(error: unknown) {
  status.textContent = bootStatusLabel("error");
  term.options.disableStdin = true;
  diagnosticPanel.open = true;
  appendDiagnostic(`\n${error instanceof Error ? error.message : String(error)}\n`);
}

async function writeOutput(text: string) {
  if (!text) return;
  await new Promise<void>((resolve) => term.write(text, resolve));
}

async function readOutput(output: ReadableStream<Uint8Array>) {
  const reader = output.getReader();
  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    await writeOutput(decoder.decode(value, { stream: true }));
  }
  await writeOutput(decoder.decode());
}

function resize() {
  fit.fit();
  shell?.resize(term.cols, term.rows);
}

term.onData((data) => {
  if (shell) void shell.write(data).catch(showError);
});
window.addEventListener("resize", resize);

async function boot() {
  const support = await checkSupport();
  if (!support.ok) {
    showError(new Error(support.problems.join("\n")));
    return;
  }

  const vm = await createKernel({
    aslr: true,
    cpus: 1,
    jit: true,
    log: appendDiagnostic,
    memoryFallbackMiB: [384, 256],
    memoryMiB: 512,
    vsock: true,
  });
  const consoleDecoder = new TextDecoder();
  vm.onOutput((bytes) => appendDiagnostic(consoleDecoder.decode(bytes, { stream: true })));
  vm.exited.then(() => {
    term.options.disableStdin = true;
  });

  shell = await vm.spawn(undefined, undefined, { cols: term.cols, rows: term.rows });
  const reading = readOutput(shell.output);
  void reading.catch(showError);
  term.options.disableStdin = false;
  status.textContent = bootStatusLabel("ready");
  term.focus();
}

void boot().catch(showError);
