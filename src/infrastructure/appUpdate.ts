export type UpdatePhase = "checking" | "downloading" | "activating";
export const registerOffline = () => navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
export function installedVersion() {
  return document.querySelector<HTMLMetaElement>('meta[name="tempofoil-version"]')?.content;
}

// The worker serves navigations from its cache, including the installed
// home-screen app. Only this explicit check asks the origin for fresh HTML.
async function publishedVersion(signal: AbortSignal) {
  const response = await fetch("/index.html?tempofoil-update=1", { cache: "no-store", signal });
  const version = (await response.text()).match(
    /<meta name="tempofoil-version" content="(tempofoil-[a-f0-9]{14})">/,
  )?.[1];
  if (!response.ok || !version) throw Error("Unknown release");
  return version;
}

// Listen before testing the state. WebKit can finish installing between the
// update promise resolving and the page attaching an event handler.
function waitForWorker(worker: ServiceWorker, signal: AbortSignal, done: () => boolean) {
  return new Promise<void>((resolve, reject) => {
    const sw = navigator.serviceWorker;
    function check() {
      const failed = worker.state === "redundant" || signal.aborted;
      if (!failed && !done()) return;
      worker.removeEventListener("statechange", check);
      sw.removeEventListener("controllerchange", check);
      signal.removeEventListener("abort", check);
      if (failed) reject(Error("Update interrupted"));
      else resolve();
    }
    worker.addEventListener("statechange", check);
    sw.addEventListener("controllerchange", check);
    signal.addEventListener("abort", check);
    check();
  });
}

async function workerVersion(worker: ServiceWorker, signal: AbortSignal) {
  const pipe = new MessageChannel();
  let stop: () => void = () => {};
  try {
    return await new Promise<string>((resolve, reject) => {
      stop = () => reject(Error("Version unavailable"));
      if (signal.aborted) return stop();
      signal.addEventListener("abort", stop);
      pipe.port1.onmessage = (e) => resolve(e.data);
      worker.postMessage({ type: "TEMPOFOIL_VERSION" }, [pipe.port2]);
    });
  } finally {
    pipe.port1.close();
    signal.removeEventListener("abort", stop);
  }
}

export async function updateApp(
  signal: AbortSignal,
  phase: (state: UpdatePhase) => void,
  canActivate: () => boolean,
) {
  phase("checking");
  const version = await publishedVersion(signal);
  if (signal.aborted) throw Error("Cancelled");
  const sw = navigator.serviceWorker;
  const reg = (await sw.getRegistration("/")) ?? (await registerOffline());
  if (reg.installing) {
    const first = reg.installing;
    phase("downloading");
    await waitForWorker(first, signal, () => first.state !== "installing");
  }
  // Even an already waiting worker might be older than the latest release.
  await reg.update();
  const worker = reg.installing ?? reg.waiting ?? reg.active;
  if (!worker || signal.aborted) throw Error("Update unavailable");
  if (worker.state === "installing") {
    phase("downloading");
    await waitForWorker(worker, signal, () => worker.state !== "installing");
  }
  if ((await workerVersion(worker, signal)) !== version) throw Error("Release changed");
  if (!canActivate() || signal.aborted) return "deferred";
  if (worker.state === "installed") {
    phase("activating");
    worker.postMessage({ type: "TEMPOFOIL_ACTIVATE", version });
  }
  await waitForWorker(worker, signal, () => worker.state === "activated" && sw.controller === worker);
  return installedVersion() === version ? "current" : "reload";
}

// A browser may evict individual assets without unregistering its worker.
// Ask the controlling release to repair only its own inventory.
export async function repairOffline(signal: AbortSignal) {
  const worker = navigator.serviceWorker?.controller;
  const version = installedVersion();
  if (!version || !worker || signal.aborted) throw Error("No installation");
  const channel = new MessageChannel();
  let cancel = () => {};
  const timeout = setTimeout(() => cancel(), 60000);
  try {
    await new Promise<void>((resolve, reject) => {
      cancel = () => reject(Error("Repair unavailable"));
      signal.addEventListener("abort", cancel, { once: true });
      channel.port1.onmessage = (e) => (e.data === true ? resolve() : cancel());
      worker.postMessage({ type: "TEMPOFOIL_REPAIR", version }, [channel.port2]);
    });
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener("abort", cancel);
    channel.port1.close();
  }
}
