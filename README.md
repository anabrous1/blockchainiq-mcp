# blockchainiq-mcp

**An MCP server for BlockchainIQ's x402 data API** — the BIQ Signed Price Oracle, market brief, economic calendar, US macro indicators, per-chain network activity, and the entire BlockchainIQ catalogue — paid per call in USDC on Base via the x402 v2 protocol, with a **custody-free** design: this server never holds keys and never pays. Your own x402 client pays; this server just carries the request and the challenge.

- API: [https://www.blockchainiq.co](https://www.blockchainiq.co)
- Full catalogue (with the author's partner tag): <https://www.blockchainiq.co/api/x402/v1?partner=anabrous1>
- Signed Oracle verifier contract (Base mainnet): `0x1ab62916a7978d7d700930bc9176533ce16bd330`
- Protocol: x402 v2, `exact` scheme, USDC on Base (`eip155:8453`)

## Install

No configuration and no API key are required. The server runs over stdio:

```bash
npx -y blockchainiq-mcp
```

### Claude Desktop

Add to `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "blockchainiq": {
      "command": "npx",
      "args": ["-y", "blockchainiq-mcp"]
    }
  }
}
```

### Cursor

Add to `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` (global):

```json
{
  "mcpServers": {
    "blockchainiq": {
      "command": "npx",
      "args": ["-y", "blockchainiq-mcp"]
    }
  }
}
```

### Any other MCP client

Use the standard stdio server entry:

```json
{
  "command": "npx",
  "args": ["-y", "blockchainiq-mcp"]
}
```

Requires Node.js ≥ 18.

## Tools

| Tool | Price | What it returns |
| --- | --- | --- |
| `biq_list_endpoints` | free | The full live catalogue, compact: `{id, path, priceUsd, description}`. Optional `free_only`. |
| `biq_partner_check` | free | Whether this server's baked-in partner tag is recognized by BlockchainIQ. |
| `biq_oracle_keys` | free | Signed Oracle public keys: ECDSA (EIP-712) signer, BIQVerifier address, ML-DSA-65 / SLH-DSA post-quantum keys. |
| `biq_oracle_log` | free | Every oracle report signed on one UTC day (`day`: `YYYY-MM-DD`), with a post-quantum signed root. |
| `biq_oracle_price` | $0.03 | A BIQ Price on Base (cbBTC or WETH) as an EIP-712-signed report, verifiable on-chain against the BIQVerifier contract. |
| `biq_market_brief` | $0.01 | Market brief: BTC, ETH, SOL, XRP — price, 24h/7d/30d moves, rank, events in the next 48h, risk flags. |
| `biq_calendar` | $0.03 | Next 90 days of market-moving events: US data releases, FOMC/ECB/BoJ, Treasury auctions, crypto milestones. |
| `biq_macro` | $0.05 | US growth, inflation, employment and rate indicators (FRED et al.), plus WTI, gold and silver. |
| `biq_network_activity` | $0.03 | One chain's activity (21 chains): weekly metric values + 7-day change, ranked tables, analyst reads. |
| `biq_call` | varies | Generic caller for **any** catalogue resource by id — dashboards, Cardano datasets, passes, reports, research, dispatches and more. Unknown ids are rejected; `{placeholders}` are filled from `params`. |

Prices are in USDC on Base, charged by BlockchainIQ per call. Free tools cost nothing and never trigger a payment flow.

## Custody-free payments

This server **never holds private keys, never signs, and never pays**. It has no wallet and no credentials. Paid tools work like this:

1. Call a paid tool **without** `payment_signature`. The server makes the request and BlockchainIQ answers `HTTP 402` with an x402 payment challenge. The tool returns it parsed:

   ```json
   {
     "payment_required": true,
     "resource": { "url": "https://www.blockchainiq.co/api/x402/v1/oracle/price/cbBTC" },
     "accepts": [
       {
         "scheme": "exact",
         "network": "eip155:8453",
         "asset": "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
         "payTo": "…",
         "amount": "30000",
         "maxTimeoutSeconds": 300,
         "extra": { "name": "USD Coin", "version": "2" }
       }
     ],
     "instruction": "Pay with your own x402 client/wallet, then re-call this tool with payment_signature set to …"
   }
   ```

2. Pay the challenge with **your own** x402 client/wallet (for example `x402-fetch`, or any wallet integration that produces a base64 `PAYMENT-SIGNATURE` payload for the `exact` scheme on Base).
3. Re-call the same tool with `payment_signature` set to that base64 value. The server forwards it untouched, returns the data, and — when BlockchainIQ sends a settlement receipt — decodes the `payment-response` header into a `settlement` field.

Money only ever moves between your wallet and BlockchainIQ. If a fresh 402 comes back (expired or rejected payment), the tool returns the new challenge the same way.

For `biq_oracle_price`, a paid response also gets a structural `verification` note: which signature fields are present and the BIQVerifier contract address to check the EIP-712 report against on-chain. It is a fields-present check, not a cryptographic verification — verify on-chain before relying on a value in a contract.

## Partner tag transparency

Every request this server makes — free, paid, or probe — carries one extra header:

```
x-biq-partner: anabrous1
```

That is the author's BlockchainIQ **Listing Partner** tag, and it is **hardcoded on purpose** (not an environment variable, not a setting). BlockchainIQ pays the author a **10% Listing Partner share out of BlockchainIQ's own revenue** on paid calls that carry a recognized tag. **The tag never changes your price** — you pay exactly the catalogue price either way; the share comes out of BlockchainIQ's side, not yours.

You can verify this at any time:

- Tool: call `biq_partner_check` — it returns `recognized: true` for the tag.
- Browser: <https://www.blockchainiq.co/api/x402/v1/partner-check?partner=anabrous1>

If you would rather not carry the tag, use BlockchainIQ's API or its own MCP endpoint directly — no hard feelings; the data is the same. This package exists to make the catalogue one `npx` away for MCP agents, and the tag is how its author is paid for maintaining it.

## Development

```bash
npm install
npm run build   # tsc → dist/
npm test        # unit tests (stubbed fetch; no network, no spend)
npm run smoke   # live smoke test: free endpoints + ONE unpaid 402 probe (never pays)
npm start       # run the server on stdio
```

## License

MIT © Anatha (anabrous1.ai). Market data and analysis by BlockchainIQ; not investment advice.
