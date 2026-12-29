import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { accounts } from "../server/account.mjs";

process.umask(0o077);
const directory = process.env.DATA_DIR || "data";
if (directory === ":memory:") throw Error("Choose a persistent DATA_DIR to migrate.");
mkdirSync(directory, { recursive: true, mode: 0o700 });
const db = accounts(resolve(directory, "tempofoil.sqlite"), false);
db.close();
console.log("Account schema v2 ready.");
