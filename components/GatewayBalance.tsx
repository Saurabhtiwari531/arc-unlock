"use client";

import { useState } from "react";
import {
  useAccount,
  usePublicClient,
  useReadContract,
  useWriteContract,
} from "wagmi";
import { formatUnits, parseUnits } from "viem";
import { ARC_TESTNET_CHAIN_ID, explorerTx } from "@/lib/arc";
import { useMounted } from "@/lib/use-mounted";
import {
  USDC_ADDRESS,
  USDC_DECIMALS,
  GATEWAY_WALLET,
  erc20Abi,
  gatewayWalletAbi,
} from "@/lib/gateway";

const DEPOSIT_AMOUNT = "0.5"; // USDC deposited per top-up — enough for many unlocks

export function GatewayBalance() {
  const { address, isConnected, chainId } = useAccount();
  const publicClient = usePublicClient();
  const { writeContractAsync } = useWriteContract();
  const [busy, setBusy] = useState<"" | "approving" | "depositing">("");
  const [error, setError] = useState<string | null>(null);
  const [depositTx, setDepositTx] = useState<string | null>(null);

  const mounted = useMounted();
  const onArc = mounted && isConnected && chainId === ARC_TESTNET_CHAIN_ID;

  const { data: gatewayBalance, refetch } = useReadContract({
    address: GATEWAY_WALLET,
    abi: gatewayWalletAbi,
    functionName: "availableBalance",
    args: address ? [USDC_ADDRESS, address] : undefined,
    query: { enabled: onArc && !!address, refetchInterval: 5000 },
  });

  if (!onArc) return null;

  const balance =
    gatewayBalance !== undefined
      ? Number(formatUnits(gatewayBalance as bigint, USDC_DECIMALS))
      : 0;

  async function handleDeposit() {
    if (!publicClient || !address) return;
    setError(null);
    const amount = parseUnits(DEPOSIT_AMOUNT, USDC_DECIMALS);
    try {
      setBusy("approving");
      const approveHash = await writeContractAsync({
        address: USDC_ADDRESS,
        abi: erc20Abi,
        functionName: "approve",
        args: [GATEWAY_WALLET, amount],
      });
      await publicClient.waitForTransactionReceipt({ hash: approveHash });

      setBusy("depositing");
      const depositHash = await writeContractAsync({
        address: GATEWAY_WALLET,
        abi: gatewayWalletAbi,
        functionName: "deposit",
        args: [USDC_ADDRESS, amount],
        gas: 120000n,
      });
      await publicClient.waitForTransactionReceipt({ hash: depositHash });
      setDepositTx(depositHash);
      await refetch();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Deposit failed";
      setError(msg.includes("Insufficient") ? "Not enough USDC — use the faucet" : msg.slice(0, 80));
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="flex items-center gap-2">
      <div className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs">
        <span className="text-white/40">Gateway</span>{" "}
        <span className="font-mono font-semibold text-emerald-400">
          {balance.toFixed(3)} USDC
        </span>
      </div>
      <button
        onClick={handleDeposit}
        disabled={!!busy}
        className="rounded-full bg-emerald-500/90 px-3 py-1.5 text-xs font-semibold text-black transition hover:bg-emerald-400 disabled:opacity-60"
        title={`Deposit ${DEPOSIT_AMOUNT} USDC into Gateway so you can unlock`}
      >
        {busy === "approving"
          ? "Approving…"
          : busy === "depositing"
            ? "Depositing…"
            : `+ Deposit ${DEPOSIT_AMOUNT}`}
      </button>
      {error && <span className="text-[11px] text-red-400">{error}</span>}
      {depositTx && (
        <a
          href={explorerTx(depositTx)}
          target="_blank"
          rel="noreferrer"
          className="text-[11px] text-white/40 underline underline-offset-2 hover:text-white/70"
        >
          deposit tx ↗
        </a>
      )}
    </div>
  );
}
