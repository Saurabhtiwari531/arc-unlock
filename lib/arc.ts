/**
 * Arc testnet config — the one chain this app talks to.
 *
 * USDC is the NATIVE GAS TOKEN on Arc (18 decimals), so the chain's native
 * currency is USDC. x402 nanopayments move USDC at 6-decimal atomic units via
 * the Circle Gateway batching contract (addresses below, from the x402 SDK).
 */
import { defineChain } from "viem";

export const ARC_TESTNET_CHAIN_ID = 5042002;

export const arcTestnet = defineChain({
  id: ARC_TESTNET_CHAIN_ID,
  name: "Arc Testnet",
  nativeCurrency: { name: "USDC", symbol: "USDC", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://rpc.testnet.arc.network"] },
  },
  blockExplorers: {
    default: { name: "Arc Explorer", url: "https://testnet.arcscan.app" },
  },
  testnet: true,
});

// x402 batching identifiers (must match @circle-fin/x402-batching for Arc testnet).
export const ARC_TESTNET_NETWORK = "eip155:5042002";
export const ARC_TESTNET_USDC = "0x3600000000000000000000000000000000000000";
export const ARC_TESTNET_GATEWAY_WALLET =
  "0x0077777d7EBA4688BDeF3E311b846F25870A19B9";

export const explorerTx = (hash: string) =>
  `${arcTestnet.blockExplorers.default.url}/tx/${hash}`;
export const explorerAddress = (address: string) =>
  `${arcTestnet.blockExplorers.default.url}/address/${address}`;
