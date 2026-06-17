# Arc Unlock

Pay-per-unlock content on [Arc](https://arc.network) — Circle's stablecoin L1.
Each article/data point is locked behind a **sub-cent USDC payment**. No signup,
no subscription: the reader signs a payment authorization in their own wallet and
the content reveals. Payments settle in under a second via **Circle Gateway**
([x402](https://www.x402.org/) batching).

The web could never charge a penny — card fees made sub-cent payments impossible.
Stablecoin nanopayments remove that floor. This is a small, consumer-facing demo
of what that unlocks.

## How it works

```
Browser (reader's wallet)            Next.js server                 Circle Gateway
  GET /api/unlock/:id  ───────────▶  402 + payment requirements
  sign authorization (EIP-712)
  GET again w/ signature ─────────▶  verify + settle  ───────────▶  batched USDC
                          ◀────────  200 + unlocked content
```

- **USDC is the native gas token on Arc** (18 decimals); x402 USDC amounts use
  6-decimal atomic units.
- The reader **deposits USDC into Gateway once** (one onchain tx), then every
  unlock is just an offchain signature — gasless and instant.
- The server never holds a private key; the reader signs in their own wallet.

## Stack

- Next.js (App Router) + React + Tailwind
- wagmi / viem for wallet connection on Arc Testnet (chain id `5042002`)
- `@circle-fin/x402-batching` for Gateway verify/settle + the batching scheme

## Run it

```bash
npm install
cp .env.example .env.local   # set SELLER_ADDRESS (where settled USDC lands)
npm run dev                  # http://localhost:3000
```

Then in the browser:

1. Connect an EVM wallet on **Arc Testnet** (add the network; USDC is the gas token).
2. Get testnet USDC from the [Circle faucet](https://faucet.circle.com).
3. **Deposit** a little USDC into Gateway (one-time, two txs: approve + deposit).
4. Click **Unlock** on any item, sign, and the content reveals.

## Paywalled endpoint

`GET /api/unlock/:id`

- No `payment-signature` header → `402` with payment requirements in the
  `PAYMENT-REQUIRED` header (base64 JSON).
- Valid signed authorization → `200` with the unlocked content body.

## Notes

- Testnet only. Secrets via environment variables. Not production-hardened.
- The Gateway facilitator requires a long authorization validity window; this
  app signs with a 14-day window (`maxTimeoutSeconds`), see `lib/x402-server.ts`.
