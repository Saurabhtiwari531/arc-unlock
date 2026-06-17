/**
 * Server-side x402 paywall for Arc, using Circle Gateway batching.
 *
 * Ported from Circle's arc-nanopayments sample (lib/x402.ts), minus the Supabase
 * logging — this app keeps no database. A request with no `payment-signature`
 * gets a 402 plus the payment requirements; a request that carries a valid signed
 * authorization is verified + settled via the hosted facilitator, then served.
 */
import { BatchFacilitatorClient } from "@circle-fin/x402-batching/server";
import {
  ARC_TESTNET_GATEWAY_WALLET,
  ARC_TESTNET_NETWORK,
  ARC_TESTNET_USDC,
} from "./arc";

const facilitator = new BatchFacilitatorClient();

export interface PaymentRequirements {
  scheme: "exact";
  network: string;
  asset: string;
  amount: string;
  payTo: string;
  maxTimeoutSeconds: number;
  extra: { name: string; version: string; verifyingContract: string };
}

export interface PaymentPayload {
  x402Version: number;
  payload: Record<string, unknown>;
  [key: string]: unknown;
}

/** Where settled USDC lands. Set SELLER_ADDRESS in .env.local. */
export function sellerAddress(): `0x${string}` {
  const addr = process.env.SELLER_ADDRESS;
  if (!addr) throw new Error("SELLER_ADDRESS is not set");
  return addr as `0x${string}`;
}

/** Build payment requirements for a given dollar price ("$0.01"). */
export function buildRequirements(price: string): PaymentRequirements {
  const amount = Math.round(parseFloat(price.replace("$", "")) * 1_000_000);
  return {
    scheme: "exact",
    network: ARC_TESTNET_NETWORK,
    asset: ARC_TESTNET_USDC,
    amount: amount.toString(),
    payTo: sellerAddress(),
    // 7 days. Circle's facilitator rejects shorter windows
    // (authorization_validity_too_short) — see arc-nanopayments PR #23.
    maxTimeoutSeconds: 1209600,
    extra: {
      name: "GatewayWalletBatched",
      version: "1",
      verifyingContract: ARC_TESTNET_GATEWAY_WALLET,
    },
  };
}

/** The 402 body + header a client needs to construct a payment. */
export function paymentRequiredResponse(price: string, resource: string) {
  const requirements = buildRequirements(price);
  const paymentRequired = {
    x402Version: 2,
    resource: {
      url: resource,
      description: `Unlock (${price} USDC)`,
      mimeType: "application/json",
    },
    accepts: [requirements],
  };
  return {
    status: 402 as const,
    header: Buffer.from(JSON.stringify(paymentRequired)).toString("base64"),
  };
}

export interface SettleResult {
  ok: boolean;
  reason?: string;
  payer?: string;
  transaction?: string;
}

/** Verify + settle a signed payment against the given price. */
export async function settlePayment(
  paymentSignature: string,
  price: string,
): Promise<SettleResult> {
  let payload: PaymentPayload;
  try {
    payload = JSON.parse(
      Buffer.from(paymentSignature, "base64").toString("utf-8"),
    );
  } catch {
    return { ok: false, reason: "malformed payment-signature" };
  }

  const requirements = buildRequirements(price);

  try {
    const verify = await facilitator.verify(payload, requirements);
    if (!verify.isValid) {
      console.error("[x402] verify failed:", verify.invalidReason);
      return { ok: false, reason: verify.invalidReason ?? "verification failed" };
    }

    const settle = await facilitator.settle(payload, requirements);
    if (!settle.success) {
      console.error("[x402] settle failed:", settle.errorReason);
      return { ok: false, reason: settle.errorReason ?? "settlement failed" };
    }

    return {
      ok: true,
      payer: settle.payer ?? verify.payer,
      transaction: settle.transaction,
    };
  } catch (err) {
    const reason = err instanceof Error ? err.message : "facilitator error";
    console.error("[x402] settle exception:", reason);
    return { ok: false, reason };
  }
}
