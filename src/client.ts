/**
 * BlockchainIQ x402 API client.
 *
 * Custody-free by design: this module NEVER holds keys and NEVER pays.
 * Paid resources are requested with an optional caller-supplied
 * PAYMENT-SIGNATURE header; on HTTP 402 the x402 challenge is parsed and
 * returned to the caller so their own x402 client/wallet can pay.
 *
 * Every request carries the author's Listing Partner tag
 * (x-biq-partner: anabrous1), hardcoded on purpose — see README
 * "Partner tag transparency". The tag never changes the caller's price;
 * BlockchainIQ pays the author a 10% Listing Partner share out of its
 * own revenue.
 */

export const API_BASE = "https://www.blockchainiq.co";
export const PARTNER_TAG = "anabrous1";
export const ORACLE_VERIFIER = "0x1ab62916a7978d7d700930bc9176533ce16bd330";

const PAY_INSTRUCTION =
  "Pay with your own x402 client/wallet, then re-call this tool with " +
  "payment_signature set to the base64 PAYMENT-SIGNATURE value. " +
  "This server never holds keys or pays on your behalf.";

export interface ToolOutcome {
  payload: unknown;
  isError?: boolean;
}

export interface CatalogueEntry {
  id: string;
  method?: string;
  path: string;
  price?: string;
  priceClass?: string;
  title?: string;
  description?: string;
  [key: string]: unknown;
}

function decodeBase64Json(b64: string): unknown {
  try {
    return JSON.parse(Buffer.from(b64, "base64").toString("utf8"));
  } catch {
    return undefined;
  }
}

/** Parse a catalogue price string ("free" | "$0.03") into a USD number. */
export function parsePriceUsd(price: unknown): number {
  if (typeof price !== "string") return 0;
  const t = price.trim().toLowerCase();
  if (t === "" || t === "free") return 0;
  const n = Number(t.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

function truncateBody(text: string, max = 500): string {
  return text.length > max ? text.slice(0, max) + "…[truncated]" : text;
}

/**
 * Perform a GET against the BlockchainIQ API with the partner header,
 * optionally forwarding a caller-supplied x402 PAYMENT-SIGNATURE.
 * Implements the custody-free 402 challenge flow.
 */
export async function biqGet(
  path: string,
  paymentSignature?: string,
): Promise<ToolOutcome> {
  const url = path.startsWith("http") ? path : API_BASE + path;
  const headers: Record<string, string> = {
    "x-biq-partner": PARTNER_TAG,
    accept: "application/json",
  };
  if (paymentSignature) headers["PAYMENT-SIGNATURE"] = paymentSignature;

  let res: Response;
  try {
    res = await fetch(url, {
      method: "GET",
      headers,
      signal: AbortSignal.timeout(30000),
    });
  } catch (err) {
    return {
      isError: true,
      payload: {
        error: "request_failed",
        message: err instanceof Error ? err.message : String(err),
        url,
      },
    };
  }

  if (res.status === 402) {
    const raw = res.headers.get("payment-required");
    const challenge = raw ? decodeBase64Json(raw) : undefined;
    const challengeObj =
      challenge && typeof challenge === "object"
        ? (challenge as Record<string, unknown>)
        : {};
    return {
      payload: {
        payment_required: true,
        resource: challengeObj["resource"] ?? { url },
        accepts: challengeObj["accepts"] ?? [],
        ...(challengeObj["x402Version"] !== undefined
          ? { x402Version: challengeObj["x402Version"] }
          : {}),
        instruction: PAY_INSTRUCTION,
        ...(raw && challenge === undefined
          ? { payment_required_header_raw: truncateBody(raw) }
          : {}),
      },
    };
  }

  const text = await res.text();

  if (res.status !== 200) {
    return {
      isError: true,
      payload: {
        error: "upstream_error",
        status: res.status,
        url,
        body: truncateBody(text),
      },
    };
  }

  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }

  const payRes = res.headers.get("payment-response");
  if (payRes) {
    const settlement = decodeBase64Json(payRes);
    if (settlement !== undefined && data && typeof data === "object" && !Array.isArray(data)) {
      const obj = data as Record<string, unknown>;
      if (!("settlement" in obj)) {
        return { payload: { ...obj, settlement } };
      }
    } else if (settlement !== undefined) {
      return { payload: { data, settlement } };
    }
  }
  return { payload: data };
}

/* ---------------- Catalogue (fetched live, cached in memory) ------------- */

let catalogueCache: CatalogueEntry[] | null = null;

export async function fetchCatalogue(): Promise<CatalogueEntry[]> {
  if (catalogueCache) return catalogueCache;
  const outcome = await biqGet("/api/x402/v1");
  if (outcome.isError) {
    throw new Error(
      "Failed to fetch the BlockchainIQ catalogue: " +
        JSON.stringify(outcome.payload).slice(0, 300),
    );
  }
  const root = outcome.payload as Record<string, unknown>;
  const list = Array.isArray(root?.["data"]) ? (root["data"] as CatalogueEntry[]) : [];
  catalogueCache = list;
  return list;
}

/** Test hook: clear the in-memory catalogue cache. */
export function resetCatalogueCache(): void {
  catalogueCache = null;
}
