"use client";

import { useState } from "react";
import { useAccount, usePublicClient, useReadContract, useWriteContract } from "wagmi";
import { ARC_TESTNET_CHAIN_ID, explorerAddress, explorerTx } from "@/lib/arc";
import { useMounted } from "@/lib/use-mounted";
import { ODYSSEY_ADDRESS, ODYSSEY_MAX_SUPPLY, odysseyAbi } from "@/lib/odyssey";
import { CheckIcon, SparklesIcon, SpinnerIcon, ArrowUpRight } from "@/components/icons";

export function MintOdyssey() {
  const { address, isConnected, chainId } = useAccount();
  const publicClient = usePublicClient();
  const { writeContractAsync } = useWriteContract();
  const [status, setStatus] = useState<"idle" | "minting" | "minted" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [mintTx, setMintTx] = useState<string | null>(null);

  const mounted = useMounted();
  const onArc = mounted && isConnected && chainId === ARC_TESTNET_CHAIN_ID;

  const { data: totalMinted, refetch: refetchSupply } = useReadContract({
    address: ODYSSEY_ADDRESS,
    abi: odysseyAbi,
    functionName: "totalMinted",
    query: { refetchInterval: 6000 },
  });

  const { data: myBalance, refetch: refetchBalance } = useReadContract({
    address: ODYSSEY_ADDRESS,
    abi: odysseyAbi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: onArc && !!address },
  });

  const minted = totalMinted !== undefined ? Number(totalMinted) : 0;
  const soldOut = minted >= ODYSSEY_MAX_SUPPLY;
  const owned = myBalance !== undefined ? Number(myBalance) : 0;

  async function handleMint() {
    if (!publicClient) return;
    setStatus("minting");
    setError(null);
    try {
      const hash = await writeContractAsync({
        address: ODYSSEY_ADDRESS,
        abi: odysseyAbi,
        functionName: "mint",
      });
      await publicClient.waitForTransactionReceipt({ hash });
      setMintTx(hash);
      setStatus("minted");
      await Promise.all([refetchSupply(), refetchBalance()]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Mint failed";
      setError(soldOut ? "Sold out" : msg.slice(0, 90));
      setStatus("error");
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center">
      <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-white/5 text-emerald-400">
        <SparklesIcon width={20} height={20} />
      </div>
      <h2 className="text-xl font-bold tracking-tight">Arc Odyssey</h2>
      <p className="mt-1 text-sm text-white/50">Free mint · 500 supply · fully on-chain</p>

      <div className="mx-auto mt-5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full bg-emerald-500 transition-all"
          style={{ width: `${Math.min(100, (minted / ODYSSEY_MAX_SUPPLY) * 100)}%` }}
        />
      </div>
      <p className="mt-2 font-mono text-xs text-white/40">
        {minted} / {ODYSSEY_MAX_SUPPLY} minted
      </p>

      {!onArc ? (
        <p className="mt-5 text-sm text-white/50">Connect a wallet on Arc Testnet to mint.</p>
      ) : (
        <>
          <button
            onClick={handleMint}
            disabled={status === "minting" || soldOut}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-black transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/40"
          >
            {status === "minting" ? (
              <>
                <SpinnerIcon width={15} height={15} /> Confirm in wallet…
              </>
            ) : soldOut ? (
              "Sold out"
            ) : (
              <>
                <SparklesIcon width={15} height={15} /> Mint for free
              </>
            )}
          </button>

          {owned > 0 && (
            <p className="mt-2 text-xs text-white/40">
              You own {owned} {owned === 1 ? "piece" : "pieces"} ·{" "}
              {address && (
                <a href={explorerAddress(address)} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-white/70">
                  view on Arc
                </a>
              )}
            </p>
          )}

          {status === "error" && <p className="mt-2 text-xs text-red-400">{error}</p>}
          {status === "minted" && mintTx && (
            <div className="animate-unlock mt-3 flex items-center justify-between rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-3 py-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-emerald-400">
                <CheckIcon width={14} height={14} /> Minted
              </span>
              <a href={explorerTx(mintTx)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-white/50 hover:text-white/80">
                view tx <ArrowUpRight width={12} height={12} />
              </a>
            </div>
          )}
        </>
      )}
    </div>
  );
}
