import { Worker } from "node:worker_threads";

export function stockfishWorker() {
  const native = new Worker(
    `
  const {parentPort}=require('node:worker_threads')
  const sf=require('stockfish')('lite-single')
  sf.listener=line=>parentPort.postMessage(line)
  parentPort.on('message',msg=>sf.processCommand(msg))
  `,
    { eval: true },
  );
  const worker = {
    onmessage: null,
    onerror: null,
    postMessage: (m) => native.postMessage(m),
    terminate: () => native.terminate(),
  };
  native.on("message", (data) => worker.onmessage?.({ data }));
  native.on("error", (e) => worker.onerror?.(e));
  return worker;
}
