import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";

import {
  oracleKeys,
  oraclePrice,
  biqCall,
} from "../dist/tools.js";
import { resetCatalogueCache, PARTNER_TAG } from "../dist/client.js";

const realFetch = globalThis.fetch;

function stubFetch(handler) {
  const calls = [];
  globalThis.fetch = async (url, init = {}) => {
    calls.push({ url: String(url), init });
    return handler(String(url), init, calls);
  };
  return calls;
}

beforeEach(() => {
  globalThis.fetch = realFetch;
  resetCatalogueCache();
});

function jsonResponse(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

test("(a) partner header is present on a free call", async () => {
  const calls = stubFetch(async () => jsonResponse({ ok: true }));
  const outcome = await oracleKeys();
  assert.equal(outcome.isError, undefined);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://www.blockchainiq.co/api/x402/v1/oracle/keys");
  assert.equal(calls[0].init.headers["x-biq-partner"], PARTNER_TAG);
  assert.equal(PARTNER_TAG, "anabrous1");
});

test("(b) 402 flow returns payment_required with parsed accepts", async () => {
  const challenge = {
    x402Version: 2,
    resource: { url: "https://www.blockchainiq.co/api/x402/v1/oracle/price/cbBTC" },
    accepts: [
      {
        scheme: "exact",
        network: "eip155:8453",
        asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
        payTo: "0x000000000000000000000000000000000000dEaD",
        amount: "30000",
        maxTimeoutSeconds: 300,
        extra: { name: "USD Coin", version: "2" },
      },
    ],
  };
  const b64 = Buffer.from(JSON.stringify(challenge), "utf8").toString("base64");
  stubFetch(async () =>
    jsonResponse({}, 402, { "payment-required": b64 }),
  );
  const outcome = await oraclePrice({ symbol: "cbBTC" });
  assert.equal(outcome.isError, undefined);
  assert.equal(outcome.payload.payment_required, true);
  assert.equal(outcome.payload.x402Version, 2);
  assert.equal(outcome.payload.accepts.length, 1);
  assert.equal(outcome.payload.accepts[0].payTo, "0x000000000000000000000000000000000000dEaD");
  assert.equal(outcome.payload.accepts[0].amount, "30000");
  assert.match(outcome.payload.instruction, /never holds keys or pays/);
});

test("(c) payment_signature is forwarded and 200 data returned", async () => {
  let seenSignature;
  let seenPartner;
  stubFetch(async (_url, init) => {
    seenSignature = init.headers["PAYMENT-SIGNATURE"];
    seenPartner = init.headers["x-biq-partner"];
    return jsonResponse({
      data: { feed: "cbBTC/USD", priceUsd: "97000.12" },
    });
  });
  const outcome = await oraclePrice({
    symbol: "cbBTC",
    payment_signature: "QUJDZA==",
  });
  assert.equal(seenSignature, "QUJDZA==");
  assert.equal(seenPartner, "anabrous1");
  assert.equal(outcome.isError, undefined);
  assert.equal(outcome.payload.data.priceUsd, "97000.12");
});

test("(d) biq_call rejects an unknown endpoint id", async () => {
  stubFetch(async () =>
    jsonResponse({
      data: [
        { id: "brief", method: "GET", path: "/api/x402/v1/brief", price: "$0.01", description: "Market brief" },
      ],
    }),
  );
  const outcome = await biqCall({ endpoint_id: "does-not-exist" });
  assert.equal(outcome.isError, true);
  assert.equal(outcome.payload.error, "unknown_endpoint_id");
});
