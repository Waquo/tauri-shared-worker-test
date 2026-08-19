type Status = "pending" | "success" | "error";

const statusEl = document.querySelector<HTMLElement>("#status");
const statusTextEl = document.querySelector<HTMLElement>("#status-text");
const detailEl = document.querySelector<HTMLElement>("#status-detail");
const pingButton = document.querySelector<HTMLButtonElement>("#ping-button");

function setStatus(status: Status, text: string, detail: string) {
  if (!statusEl || !statusTextEl || !detailEl) return;
  statusEl.dataset.status = status;
  statusTextEl.textContent = text;
  detailEl.textContent = detail;
}

function pingSharedWorker() {
  setStatus("pending", "Waiting for pong…", "Ping sent to the shared worker.");
  pingButton?.setAttribute("disabled", "");

  let worker: SharedWorker;
  try {
    worker = new SharedWorker(new URL("./shared-worker.ts", import.meta.url), {
      type: "module",
      name: "reload-test",
    });
  } catch (error) {
    console.error("shared worker creation failed", error);
    setStatus("error", "Worker creation failed", String(error));
    pingButton?.removeAttribute("disabled");
    return;
  }

  const timeout = window.setTimeout(() => {
    setStatus("error", "No pong received", "The shared worker did not respond within 10 seconds.");
    pingButton?.removeAttribute("disabled");
  }, 10_000);

  worker.port.onmessage = (event: MessageEvent<unknown>) => {
    window.clearTimeout(timeout);
    console.log("worker response", event.data);
    setStatus("success", "Pong received", `Worker replied: ${String(event.data)}`);
    pingButton?.removeAttribute("disabled");
  };

  worker.onerror = (event) => {
    window.clearTimeout(timeout);
    console.error("shared worker error", event.message, event.filename, event.lineno);
    setStatus("error", "Worker error", event.message || "Unknown worker error.");
    pingButton?.removeAttribute("disabled");
  };

  worker.port.onmessageerror = (event) => {
    window.clearTimeout(timeout);
    console.error("shared worker message error", event);
    setStatus("error", "Message error", "The worker response could not be read.");
    pingButton?.removeAttribute("disabled");
  };

  worker.port.start();
  worker.port.postMessage("ping");
}

pingButton?.addEventListener("click", pingSharedWorker);
pingSharedWorker();
