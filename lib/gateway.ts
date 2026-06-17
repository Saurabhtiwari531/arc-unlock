/**
 * Circle Gateway deposit helpers for the browser.
 *
 * To pay gaslessly per-unlock, a user first deposits USDC into the Gateway
 * Wallet contract once. After that, each unlock is just an offchain signature.
 * These ABIs/addresses mirror what @circle-fin/x402-batching uses internally,
 * so we can drive the same deposit + balance reads with the user's own wallet.
 */
import { ARC_TESTNET_GATEWAY_WALLET, ARC_TESTNET_USDC } from "./arc";

export const USDC_ADDRESS = ARC_TESTNET_USDC as `0x${string}`;
export const GATEWAY_WALLET = ARC_TESTNET_GATEWAY_WALLET as `0x${string}`;

// USDC operations use 6-decimal atomic units (distinct from Arc's 18-dp native gas).
export const USDC_DECIMALS = 6;

export const erc20Abi = [
  {
    name: "balanceOf",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "allowance",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "owner", type: "address" },
      { name: "spender", type: "address" },
    ],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "approve",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "spender", type: "address" },
      { name: "value", type: "uint256" },
    ],
    outputs: [{ name: "", type: "bool" }],
  },
] as const;

export const gatewayWalletAbi = [
  {
    name: "deposit",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "token", type: "address" },
      { name: "value", type: "uint256" },
    ],
    outputs: [],
  },
  {
    name: "availableBalance",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "token", type: "address" },
      { name: "depositor", type: "address" },
    ],
    outputs: [{ name: "", type: "uint256" }],
  },
] as const;
