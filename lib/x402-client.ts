/**
 * Browser-side x402 payment. The USER signs the payment authorization in their
 * own wallet (MetaMask etc.) — no private key ever leaves the browser, and no
 * transaction is broadcast per unlock (Gateway batches them later).
 *
 * Flow:
 *   1. GET the resource with no payment  -> 402 + payment requirements
 *   2. Sign the requirements with the connected wallet (EIP-712)
 *   3. GET again with the signed authorization -> 200 + unlocked content
 */
import { BatchEvmScheme } from "@circle-fin/x402-batching/client";
import type { WalletClient } from "viem";

export interface UnlockedContent {
  id: string;
  title: string;
  kind: string;
  body: string;
  paidWith: string;
  transaction?: string;
}

export class PaymentError extends Error {}

/**
 * Adapt a viem WalletClient (from wagmi) into the minimal signer the batching
 * SDK needs: an address + an EIP-712 signTypedData.
 */
function walletSigner(wallet: WalletClient, address: `0x${string}`) {
  return {
    address,
    signTypedData: (params: {
      domain: {
        name: string;
        version: string;
        chainId: number;
        verifyingContract: `0x${string}`;
      };
      types: Record<string, Array<{ name: string; type: string }>>;
      primaryType: string;
      message: Record<string, unknown>;
    }) =>
      wallet.signTypedData({
        account: address,
        domain: params.domain,
        types: params.types,
        primaryType: params.primaryType,
        message: params.message,
      }),
  };
}

/** Unlock a content item, paying for it in-wallet if needed. */
export async function unlock(
  id: string,
  wallet: WalletClient,
  address: `0x${string}`,
): Promise<UnlockedContent> {
  const url = `/api/unlock/${id}`;

  // 1. Probe — expect a 402 with payment requirements.
  const probe = await fetch(url);
  if (probe.ok) {
    return (await probe.json()) as UnlockedContent;
  }
  if (probe.status !== 402) {
    throw new PaymentError(`Unexpected status ${probe.status}`);
  }

  const headerB64 = probe.headers.get("PAYMENT-REQUIRED");
  if (!headerB64) throw new PaymentError("Missing payment requirements");
  const paymentRequired = JSON.parse(atob(headerB64));
  const requirements = paymentRequired.accepts?.[0];
  if (!requirements) throw new PaymentError("No accepted payment method");

  // 2. Sign the authorization in the user's wallet.
  const scheme = new BatchEvmScheme(walletSigner(wallet, address));
  const payload = await scheme.createPaymentPayload(2, requirements);

  // The facilitator requires `resource` and `accepted` alongside the signed
  // payload (this is what the SDK's GatewayClient.pay sends too).
  const signature = btoa(
    JSON.stringify({
      ...payload,
      resource: paymentRequired.resource,
      accepted: requirements,
    }),
  );

  // 3. Retry with the signed payment.
  const paid = await fetch(url, {
    headers: { "payment-signature": signature },
  });
  if (!paid.ok) {
    let reason = `status ${paid.status}`;
    try {
      const body = await paid.json();
      if (body?.reason) reason = body.reason;
    } catch {
      /* ignore */
    }
    throw new PaymentError(reason);
  }

  return (await paid.json()) as UnlockedContent;
}
