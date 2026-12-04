#!/usr/bin/env node
/**
 * Live smoke test (all free; the single paid-endpoint call is an UNPAID
 * probe — no payment signature is ever sent, so nothing is charged).
 *
 * Spawns the built server over stdio and checks:
 *   1. JSON-RPC initialize
 *   2. tools/list returns exactly the 10 biq_* tools
 *   3. biq_partner_check → recognized:true (live, free)
 *   4. biq_oracle_keys → verifier present (live, free)
 *   5. biq_oracle_price without payment_signature → payment_required:true
 *      with a payTo in the 402 challenge (live, unpaid probe)
 */
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const proc = spawn("node", [join(root, "dist", "index.js")], {
  stdio: ["pipe", "pipe", "pipe"],
});
proc.stderr.on("data", (d) => process.stderr.write("[server] " + d));

let nextId = 1;
const pending = new Map();
const rl = createInterface({ input: proc.stdout });
rl.on("line", (line) => {
  let msg;
  try {
    msg = JSON.parse(line);
  } catch {
    return;
  }
  if (msg.id !== undefined && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  }
});

function rpc(method, params) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    pending.set(id, resolve);
    proc.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
    setTimeout(() => reject(new Error("timeout waiting for " + method)), 60000);
  });
}

function notify(method, params) {
  proc.stdin.write(JSON.stringify({ jsonrpc: "2.0", method, params }) + "\n");
}

function parseToolText(result) {
  const text = result?.content?.find((c) => c.type === "text")?.text ?? "";
  return JSON.parse(text);
}

let failures = 0;
function step(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
  if (!ok) failures++;
}

try {
  const init = await rpc("initialize", {
    protocolVersion: "2025-06-18",
    capabilities: {},
    clientInfo: { name: "blockchainiq-mcp-smoke", version: "1.0.0" },
  });
  step(
    "initialize",
    init.result?.serverInfo?.name === "blockchainiq-mcp",
    "server=" + (init.result?.serverInfo?.name ?? "?"),
  );
  notify("notifications/initialized", {});

  const list = await rpc("tools/list", {});
  const names = (list.result?.tools ?? []).map((t) => t.name).sort();
  const expected = [
    "biq_call",
    "biq_calendar",
    "biq_list_endpoints",
    "biq_macro",
    "biq_market_brief",
    "biq_network_activity",
    "biq_oracle_keys",
    "biq_oracle_log",
    "biq_oracle_price",
    "biq_partner_check",
  ].sort();
  step(
    "tools/list has exactly 10 tools",
    JSON.stringify(names) === JSON.stringify(expected),
    names.join(","),
  );

  const pc = await rpc("tools/call", { name: "biq_partner_check", arguments: {} });
  const pcJson = parseToolText(pc.result);
  const recognized = pcJson?.data?.recognized ?? pcJson?.recognized;
  step("biq_partner_check recognized:true", recognized === true, "tag=" + (pcJson?.data?.tag ?? "?"));

  const keys = await rpc("tools/call", { name: "biq_oracle_keys", arguments: {} });
  const keysJson = parseToolText(keys.result);
  const verifier = keysJson?.data?.verifier ?? keysJson?.verifier;
  step(
    "biq_oracle_keys verifier present",
    typeof verifier === "string" && verifier.startsWith("0x"),
    "verifier=" + verifier,
  );

  const price = await rpc("tools/call", {
    name: "biq_oracle_price",
    arguments: { symbol: "cbBTC" },
  });
  const priceJson = parseToolText(price.result);
  const payTo = priceJson?.accepts?.[0]?.payTo;
  step(
    "biq_oracle_price unpaid probe → payment_required:true with payTo",
    priceJson?.payment_required === true && typeof payTo === "string" && payTo.startsWith("0x"),
    "payTo=" + payTo + " amount=" + priceJson?.accepts?.[0]?.amount + " network=" + priceJson?.accepts?.[0]?.network,
  );
} catch (err) {
  step("smoke run", false, err instanceof Error ? err.message : String(err));
} finally {
  proc.kill();
}

console.log(failures === 0 ? "SMOKE: ALL PASS" : `SMOKE: ${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
