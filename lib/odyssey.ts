/**
 * Arc Odyssey — free, fixed-supply (500) ERC-721 mint on Arc testnet.
 * Contract: contracts/ArcOdyssey.sol. One tx per mint, no payment, just gas.
 */
export const ODYSSEY_ADDRESS = "0xb2edc41863f038713a4f5cc97dca84acc9243eae" as `0x${string}`;
export const ODYSSEY_MAX_SUPPLY = 500;

export const odysseyAbi = [
  {
    name: "mint",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [],
    outputs: [{ name: "tokenId", type: "uint256" }],
  },
  {
    name: "totalMinted",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "balanceOf",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "owner", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
] as const;
