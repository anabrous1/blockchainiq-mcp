#!/usr/bin/env node
/**
 * blockchainiq-mcp — custody-free MCP server for the BlockchainIQ x402 API.
 *
 * The server never holds keys and never pays. Paid tools forward an
 * optional caller-supplied x402 PAYMENT-SIGNATURE; without one they
 * return the parsed HTTP 402 challenge so the caller's own x402
 * client/wallet can pay. Every request carries the author's hardcoded
 * Listing Partner tag (x-biq-partner: anabrous1) — see README.
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import type { ToolOutcome } from "./client.js";
import {
  listEndpoints,
  partnerCheck,
  oracleKeys,
  oracleLog,
  oraclePrice,
  marketBrief,
  calendar,
  macro,
  networkActivity,
  biqCall,
  NETWORK_CHAINS,
} from "./tools.js";

const MAX_CHARS = 20000;

function render(outcome: ToolOutcome) {
  let text = JSON.stringify(outcome.payload, null, 2);
  if (text.length > MAX_CHARS) {
    text =
      text.slice(0, MAX_CHARS) +
      `\n…[truncated: output was ${text.length} chars, cut at ${MAX_CHARS}]`;
  }
  return {
    content: [{ type: "text" as const, text }],
    ...(outcome.isError ? { isError: true } : {}),
  };
}

const paymentSignature = z
  .string()
  .optional()
  .describe(
    "Base64 x402 PAYMENT-SIGNATURE produced by YOUR OWN x402 client/wallet. " +
      "Omit it to receive the parsed HTTP 402 payment challenge instead. " +
      "This server never holds keys or pays on your behalf.",
  );

const server = new McpServer({ name: "blockchainiq-mcp", version: "1.0.0" });

server.registerTool(
  "biq_list_endpoints",
  {
    title: "List BlockchainIQ x402 endpoints",
    description:
      "Free. Lists the full live BlockchainIQ x402 catalogue in compact form " +
      "({id, path, priceUsd, description}). Set free_only=true to keep only " +
      "resources that cost nothing. Use an id with biq_call.",
    inputSchema: {
      free_only: z
        .boolean()
        .optional()
        .describe("Only resources that need no payment."),
    },
  },
  async (args) => render(await listEndpoints(args)),
);

server.registerTool(
  "biq_partner_check",
  {
    title: "Check the baked-in partner tag",
    description:
      "Free. Returns BlockchainIQ's partner-check for this server's hardcoded " +
      "Listing Partner tag (anabrous1): whether it is recognized. The tag earns " +
      "the author 10% of BlockchainIQ's own revenue from paid calls and never " +
      "changes your price.",
    inputSchema: {},
  },
  async () => render(await partnerCheck()),
);

server.registerTool(
  "biq_oracle_keys",
  {
    title: "BIQ Signed Oracle public keys",
    description:
      "Free. The public keys needed to verify BIQ Signed Oracle reports: the " +
      "ECDSA (EIP-712) signer, the BIQVerifier contract address on Base, and " +
      "the ML-DSA-65 / SLH-DSA post-quantum public keys.",
    inputSchema: {},
  },
  async () => render(await oracleKeys()),
);

server.registerTool(
  "biq_oracle_log",
  {
    title: "BIQ Signed Oracle daily log",
    description:
      "Free. Every oracle report BlockchainIQ signed on one UTC day, with a " +
      "post-quantum signed root over their digests.",
    inputSchema: {
      day: z
        .string()
        .describe("UTC day in YYYY-MM-DD format, today or earlier."),
    },
  },
  async (args) => render(await oracleLog(args)),
);

server.registerTool(
  "biq_oracle_price",
  {
    title: "BIQ Signed Oracle price ($0.03)",
    description:
      "Costs $0.03 in USDC on Base via x402 (paid by YOUR wallet, never by this " +
      "server). One BIQ Price on Base (liquidity-weighted DEX read) as an " +
      "EIP-712-signed report a smart contract can verify against the " +
      "BIQVerifier contract (0x1ab62916a7978d7d700930bc9176533ce16bd330). " +
      "Without payment_signature you get the parsed 402 challenge.",
    inputSchema: {
      symbol: z.enum(["cbBTC", "WETH"]).describe("Token symbol on Base."),
      payment_signature: paymentSignature,
    },
  },
  async (args) => render(await oraclePrice(args)),
);

server.registerTool(
  "biq_market_brief",
  {
    title: "BlockchainIQ market brief ($0.01)",
    description:
      "Costs $0.01 in USDC on Base via x402 (paid by YOUR wallet, never by this " +
      "server). Parameter-free market brief: BTC, ETH, SOL and XRP with price, " +
      "24h/7d/30d moves and rank, scheduled events in the next 48 hours, and " +
      "short risk flags. Without payment_signature you get the parsed 402 challenge.",
    inputSchema: { payment_signature: paymentSignature },
  },
  async (args) => render(await marketBrief(args)),
);

server.registerTool(
  "biq_calendar",
  {
    title: "Economic and crypto calendar ($0.03)",
    description:
      "Costs $0.03 in USDC on Base via x402 (paid by YOUR wallet, never by this " +
      "server). The next 90 days of market-moving events: US data releases, " +
      "FOMC/ECB/BoJ decisions, Treasury auctions, crypto and regulatory " +
      "milestones. Without payment_signature you get the parsed 402 challenge.",
    inputSchema: { payment_signature: paymentSignature },
  },
  async (args) => render(await calendar(args)),
);

server.registerTool(
  "biq_macro",
  {
    title: "US macro indicators ($0.05)",
    description:
      "Costs $0.05 in USDC on Base via x402 (paid by YOUR wallet, never by this " +
      "server). US growth, inflation, employment and interest-rate indicators " +
      "from FRED and other official sources, plus WTI crude, gold and silver. " +
      "Without payment_signature you get the parsed 402 challenge.",
    inputSchema: { payment_signature: paymentSignature },
  },
  async (args) => render(await macro(args)),
);

server.registerTool(
  "biq_network_activity",
  {
    title: "Network activity ($0.03)",
    description:
      "Costs $0.03 in USDC on Base via x402 (paid by YOUR wallet, never by this " +
      "server). One blockchain's activity: latest weekly value and 7-day change " +
      "for every metric on its dashboard, ranked tables, and the analyst's read " +
      "per metric. chain is a dashboard slug (default bitcoin-network) or a " +
      "symbol (btc, eth, sol, ...). Without payment_signature you get the " +
      "parsed 402 challenge.",
    inputSchema: {
      chain: z
        .string()
        .optional()
        .describe(
          "Dashboard slug or symbol. Slugs: " + NETWORK_CHAINS.join(", "),
        ),
      payment_signature: paymentSignature,
    },
  },
  async (args) => render(await networkActivity(args)),
);

server.registerTool(
  "biq_call",
  {
    title: "Call any BlockchainIQ catalogue endpoint",
    description:
      "Generic caller for ANY resource in the live BlockchainIQ catalogue " +
      "(dashboards, Cardano data, passes, reports, research, dispatches and " +
      "more). endpoint_id is looked up in the live catalogue (unknown ids are " +
      "rejected); substitute {placeholders} in the path via params. Free " +
      "resources return data directly; paid ones follow the same custody-free " +
      "402 flow: without payment_signature you get the parsed challenge, with " +
      "one (from YOUR x402 client) you get the data.",
    inputSchema: {
      endpoint_id: z
        .string()
        .describe("Catalogue resource id, e.g. \"brief\", \"dashboard\", \"cardano-daily-30\"."),
      params: z
        .record(z.string(), z.string())
        .optional()
        .describe("Values for {placeholders} in the resource path, e.g. { slug: \"bitcoin\" }."),
      payment_signature: paymentSignature,
    },
  },
  async (args) => render(await biqCall(args)),
);

const transport = new StdioServerTransport();
await server.connect(transport);
console.error("blockchainiq-mcp 1.0.0 listening on stdio");
