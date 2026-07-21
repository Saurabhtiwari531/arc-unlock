import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createWalletClient, createPublicClient, http } from "viem";
import { privateKeyToAccount } from "viem/accounts";

const __dirname = dirname(fileURLToPath(import.meta.url));

for (const line of readFileSync(join(__dirname, "..", ".env.local"), "utf8").split("\n")) {
  const match = line.match(/^([A-Z_]+)=(.*)$/);
  if (match) process.env[match[1]] = match[2];
}

const ARC_TESTNET_CHAIN_ID = 5042002;
const arcTestnet = {
  id: ARC_TESTNET_CHAIN_ID,
  name: "Arc Testnet",
  nativeCurrency: { name: "USDC", symbol: "USDC", decimals: 18 },
  rpcUrls: { default: { http: ["https://rpc.testnet.arc.network"] } },
};

const abi = JSON.parse(
  readFileSync(join(__dirname, "build_odyssey/ArcOdyssey_sol_ArcOdyssey.abi"), "utf8")
);
const bytecode = `0x${readFileSync(join(__dirname, "build_odyssey/ArcOdyssey_sol_ArcOdyssey.bin"), "utf8").trim()}`;

const privateKey = process.env.DEPLOYER_PRIVATE_KEY;
if (!privateKey) throw new Error("DEPLOYER_PRIVATE_KEY not set in .env.local");
const account = privateKeyToAccount(privateKey.startsWith("0x") ? privateKey : `0x${privateKey}`);

const publicClient = createPublicClient({ chain: arcTestnet, transport: http() });
const walletClient = createWalletClient({ account, chain: arcTestnet, transport: http() });

console.log("Deployer:", account.address);
const balance = await publicClient.getBalance({ address: account.address });
console.log("Deployer balance (native, 18dp):", balance.toString());

const hash = await walletClient.deployContract({ abi, bytecode });
console.log("Deploy tx:", hash);

const receipt = await publicClient.waitForTransactionReceipt({ hash });
console.log("Contract address:", receipt.contractAddress);
console.log("Status:", receipt.status);
