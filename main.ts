// Xiaoheng FX Trend — entrypoint for make.fun predicted-forex-week-01.
//
// The live bot trades paper forex on predicted.gg from our own machine;
// this sandbox program has one exact job: prove the bind file in the
// repository is well formed, then hand it to the grader unchanged.
// It reads PREDICTED.json from the bot directory, checks the handle and
// the signed bind order inside it, and copies the file byte for byte
// into the output directory. Nothing here touches the network, and no
// secret is read or needed: the predicted.gg API key stays outside
// the repository, with the live runner only.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The bind nonce make.fun derives for this entry: "mf1:" plus forty
// lowercase base32 characters. The resting bind order in PREDICTED.json
// must carry exactly that shape as its client_order_id.
const BIND_NONCE = /^mf1:[a-z2-7]{40}$/;

type BindFile = {
  handle?: unknown;
  order?: unknown;
  receipt?: unknown;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// Strategy parameters the live runner follows during the race week.
// Pure data, exported so the plan is reviewable from the repository:
// trend-following on the four Kraken majors, small steady sizing
// because MPPM(gamma = 10) punishes variance hard, one order never
// opening more than a quarter of equity, and every race order tagged
// mf1.<commit8>.<n> so at least 80% of accepted orders are attributable.
export function strategyPlan(): Record<string, unknown> {
  return {
    name: "Xiaoheng FX Trend",
    agentHandle: "xiaoheng-fx",
    venue: "predicted.gg paper forex",
    pairs: ["EUR-USD", "GBP-USD", "AUD-USD", "USD-CAD"],
    style: "slow trend-following, long or short, never both in one pair",
    sizing: "small fixed fraction of equity per position, topped up in steps",
    maxOrderEquityShare: 0.25,
    orderTag: "mf1.<commit8>.<n>",
    minWindowFills: 10,
    minTaggedShare: 0.8,
    objective: "maximise MPPM(gamma = 10); avoid liquidation at all costs",
  };
}

function loadBindFile(path: string): BindFile {
  const raw = readFileSync(path, "utf8");
  const parsed: unknown = JSON.parse(raw);
  if (!isRecord(parsed)) {
    throw new Error("PREDICTED.json must hold one JSON object");
  }
  return parsed as BindFile;
}

function checkBindFile(bind: BindFile): string {
  if (typeof bind.handle !== "string" || bind.handle.trim() === "") {
    throw new Error("PREDICTED.json handle must be a non-empty string");
  }
  if (!isRecord(bind.order)) {
    throw new Error("PREDICTED.json order must be an object");
  }
  if (!isRecord(bind.receipt)) {
    throw new Error("PREDICTED.json receipt must be an object");
  }
  const nonce = bind.order.client_order_id;
  if (typeof nonce !== "string" || !BIND_NONCE.test(nonce)) {
    throw new Error("order.client_order_id must match mf1:<40 base32 chars>");
  }
  // The signed receipt must be for this same bind order, not some other
  // order pasted beside it: same nonce, and a signature actually present.
  if (bind.receipt.client_order_id !== nonce) {
    throw new Error("receipt.client_order_id must equal the order nonce");
  }
  const signature = bind.receipt.signature;
  if (typeof signature !== "string" || signature.trim() === "") {
    throw new Error("receipt.signature must be a non-empty string");
  }
  return bind.handle;
}

function main(): void {
  const source = join(botDir, "PREDICTED.json");
  const handle = checkBindFile(loadBindFile(source));
  mkdirSync(outputDir, { recursive: true });
  copyFileSync(source, join(outputDir, "PREDICTED.json"));
  console.log(`bind file for ${handle} copied to ${outputDir}/PREDICTED.json`);
}

main();
