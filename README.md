# Tauri SharedWorker reload bug reproduction

This is a minimal reproduction of a Tauri issue on Windows where a
[`SharedWorker`](https://developer.mozilla.org/en-US/docs/Web/API/SharedWorker)
responds when the application first loads but stops responding after the page
is reloaded when Tauri uses WebView2.

The same test continues to receive responses after reload when run with
Tauri's experimental CEF backend.

## Reproduction code

The reproduction is implemented in [`src/main.ts`](./src/main.ts). On every
page load it:

1. Creates a named module `SharedWorker`.
2. Attaches listeners to its message port.
3. Sends `"ping"` to the worker.
4. Waits for the worker to reply with `"pong"`.

The worker implementation is in
[`src/shared-worker.ts`](./src/shared-worker.ts). The page displays the result
directly, so opening the developer console is not required.

## Branches

- [`main`](../../tree/main) uses Tauri's default WebView2 backend. This branch
  reproduces the issue.
- [`CEF`](../../tree/CEF) uses the experimental CEF backend from Tauri's
  `feat/cef` branch. Reloading continues to work on this branch.

The application code is the same on both branches. The CEF branch changes the
Tauri dependency configuration in `src-tauri/Cargo.toml` and its generated
`Cargo.lock`.

## Steps to reproduce

Requirements:

- Windows with the WebView2 runtime
- Node.js and pnpm
- Rust and the Tauri prerequisites for Windows

Clone and run the default branch:

```powershell
git clone https://github.com/Waquo/tauri-shared-worker-test.git
cd tauri-shared-worker-test
pnpm install
pnpm tauri dev
```

Then:

1. Wait for the application window to display **Pong received**.
2. Reload the page in the Tauri window.
3. Observe that the status remains **Waiting for pong…** and eventually changes
   to **No pong received**.
4. Reloading again produces the same result. Restarting the application allows
   the first ping to succeed again.

## Expected behavior

The reloaded page connects to the shared worker and receives `"pong"`, just as
it does on the initial load.

## Actual behavior

With WebView2 on the `main` branch, the initial load receives `"pong"`, but a
page reload does not receive a response from the shared worker.

For comparison, run the CEF branch:

```powershell
git switch CEF
pnpm tauri dev
```

Both the initial load and subsequent reloads receive `"pong"` with CEF.
