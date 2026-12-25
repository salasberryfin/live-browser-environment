# live-browser-environment

A Linux terminal that runs entirely in your browser.

The MVP boots a small Alpine Linux guest inside a WebAssembly kernel (Unkernel) on a static web page, so there is no backend, no server-side session, and no external networking for the guest.

Visitors get an interactive shell on a pseudo-terminal they can type into right away, along with Stop and Restart controls and local, copyable diagnostics when something fails.

The goal is to show that a real command-line Linux session can load, boot, and stay responsive on a plain static site with no host infrastructure.
