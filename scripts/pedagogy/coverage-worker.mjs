import { parentPort, workerData } from "node:worker_threads";
import { prefixCoverage } from "../../src/domain/pedagogy/opening-lesson.ts";

parentPort.postMessage(prefixCoverage(workerData.lines, workerData.profiles, workerData.level));
