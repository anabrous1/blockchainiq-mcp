/**
 * Tool handlers for the BlockchainIQ MCP server.
 * Each handler returns { payload, isError? }; src/index.ts renders the
 * payload as pretty-printed JSON text content.
 */

import {
  biqGet,
  fetchCatalogue,
  parsePriceUsd,
  ORACLE_VERIFIER,
  type ToolOutcome,
} from "./client.js";

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

function errorOutcome(message: string, extra: Record<string, unknown> = {}): ToolOutcome {
  return { isError: true, payload: { error: message, ...extra } };
}

/* ------------------------------- Free tools ------------------------------ */

export async function listEndpoints(args: {
  free_only?: boolean;
}): Promise<ToolOutcome> {
  const outcome = await biqGet("/api/x402/v1");
  if (outcome.isError) return outcome;
  const root = outcome.payload as Record<string, unknown>;
  const list = Array.isArray(root?.["data"])
    ? (root["data"] as Array<Record<string, unknown>>)
    : [];
  let compact = list.map((e) => ({
    id: String(e["id"] ?? ""),
    path: String(e["path"] ?? ""),
    priceUsd: parsePriceUsd(e["price"]),
    description: String(e["description"] ?? ""),
  }));
  if (args.free_only) compact = compact.filter((e) => e.priceUsd === 0);
  return { payload: { count: compact.length, endpoints: compact } };
}

export async function partnerCheck(): Promise<ToolOutcome> {
  return biqGet("/api/x402/v1/partner-check?partner=anabrous1");
}

export async function oracleKeys(): Promise<ToolOutcome> {
  return biqGet("/api/x402/v1/oracle/keys");
}

export async function oracleLog(args: { day: string }): Promise<ToolOutcome> {
  const day = args.day;
  if (!DAY_RE.test(day) || Number.isNaN(Date.parse(day + "T00:00:00Z"))) {
    return errorOutcome("invalid_day_format", {
      message: "day must be a valid date in YYYY-MM-DD format.",
      day,
    });
  }
  return biqGet(`/api/x402/v1/oracle/log/${encodeURIComponent(day)}`);
}

/* ------------------------------- Paid tools ------------------------------ */

interface SignatureNote {
  verification: {
    status: "fields-present" | "fields-missing";
    verifierContract: string;
    signedFieldsFound: string[];
    note: string;
  };
}

/**
 * Best-effort structural check of a paid Signed Oracle response: confirms
 * the signature-bearing fields exist and points at the on-chain verifier.
 * This is NOT a cryptographic verification.
 */
function oracleVerificationNote(payload: unknown): SignatureNote | null {
  if (!payload || typeof payload !== "object") return null;
  const root = payload as Record<string, unknown>;
  const inner =
    root["data"] && typeof root["data"] === "object"
      ? (root["data"] as Record<string, unknown>)
      : root;
  const wanted = ["signature", "report", "verifier", "digest", "signer", "feed"];
  const found = wanted.filter((k) => inner[k] !== undefined && inner[k] !== null);
  const verifier =
    typeof inner["verifier"] === "string" ? (inner["verifier"] as string) : ORACLE_VERIFIER;
  return {
    verification: {
      status: found.includes("signature") && found.includes("report")
        ? "fields-present"
        : "fields-missing",
      verifierContract: verifier,
      signedFieldsFound: found,
      note:
        "Structural check only — signature fields are present in the response; " +
        `verify the EIP-712 report on-chain against the BIQVerifier contract at ${verifier} ` +
        "(Base mainnet) before relying on the value. Post-quantum co-signatures, when present, " +
        "can be checked against the public keys from biq_oracle_keys.",
    },
  };
}

export async function oraclePrice(args: {
  symbol: "cbBTC" | "WETH";
  payment_signature?: string;
}): Promise<ToolOutcome> {
  const outcome = await biqGet(
    `/api/x402/v1/oracle/price/${encodeURIComponent(args.symbol)}`,
    args.payment_signature,
  );
  if (outcome.isError) return outcome;
  const p = outcome.payload as Record<string, unknown>;
  if (p && p["payment_required"] === true) return outcome;
  const note = oracleVerificationNote(outcome.payload);
  if (note && outcome.payload && typeof outcome.payload === "object") {
    return { payload: { ...(outcome.payload as Record<string, unknown>), ...note } };
  }
  return outcome;
}

export async function marketBrief(args: {
  payment_signature?: string;
}): Promise<ToolOutcome> {
  return biqGet("/api/x402/v1/brief", args.payment_signature);
}

export async function calendar(args: {
  payment_signature?: string;
}): Promise<ToolOutcome> {
  return biqGet("/api/x402/v1/calendar", args.payment_signature);
}

export async function macro(args: {
  payment_signature?: string;
}): Promise<ToolOutcome> {
  return biqGet("/api/x402/v1/macro", args.payment_signature);
}

export const NETWORK_CHAINS = [
  "aptos-network",
  "arbitrum-network",
  "avalanche-network",
  "bitcoin-network",
  "bnb-network",
  "cronos-network",
  "ethereum-network",
  "fantom-network",
  "injective-network",
  "mantle-network",
  "near-network",
  "optimism-network",
  "polygon-network",
  "provenance-network",
  "solana-network",
  "stellar-network",
  "sui-network",
  "tezos-network",
  "ton-network",
  "tron-network",
  "xrp-ledger",
] as const;

export async function networkActivity(args: {
  chain?: string;
  payment_signature?: string;
}): Promise<ToolOutcome> {
  const chain = args.chain ?? "bitcoin-network";
  return biqGet(
    `/api/x402/v1/network/${encodeURIComponent(chain)}`,
    args.payment_signature,
  );
}

/* ------------------------------ Generic tool ----------------------------- */

export async function biqCall(args: {
  endpoint_id: string;
  params?: Record<string, string>;
  payment_signature?: string;
}): Promise<ToolOutcome> {
  let catalogue;
  try {
    catalogue = await fetchCatalogue();
  } catch (err) {
    return errorOutcome("catalogue_unavailable", {
      message: err instanceof Error ? err.message : String(err),
    });
  }
  const entry = catalogue.find((e) => e.id === args.endpoint_id);
  if (!entry) {
    return errorOutcome("unknown_endpoint_id", {
      message: `No catalogue resource with id "${args.endpoint_id}". Use biq_list_endpoints to see valid ids.`,
      endpoint_id: args.endpoint_id,
    });
  }
  const params = args.params ?? {};
  const missing: string[] = [];
  const path = entry.path.replace(/\{([^}]+)\}/g, (_m, name: string) => {
    const v = params[name];
    if (v === undefined) {
      missing.push(name);
      return `{${name}}`;
    }
    return encodeURIComponent(v);
  });
  if (missing.length > 0) {
    return errorOutcome("missing_path_params", {
      message: `Endpoint "${entry.id}" needs path params: ${missing.join(", ")}. Pass them via the params argument.`,
      endpoint_id: entry.id,
      path_template: entry.path,
      missing,
    });
  }
  return biqGet(path, args.payment_signature);
}
