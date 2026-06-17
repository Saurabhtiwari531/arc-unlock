"use client";

import { useAccount, useConnect, useDisconnect, useSwitchChain } from "wagmi";
import { ARC_TESTNET_CHAIN_ID } from "@/lib/arc";
import { useMounted } from "@/lib/use-mounted";
import { WalletIcon } from "@/components/icons";

function short(addr: string) {
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

export function ConnectWallet() {
  const { address, isConnected, chainId } = useAccount();
  const { connect, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain } = useSwitchChain();

  const mounted = useMounted();
  const injected = connectors.find((c) => c.id === "injected") ?? connectors[0];
  const wrongChain = isConnected && chainId !== ARC_TESTNET_CHAIN_ID;

  if (!mounted || !isConnected) {
    return (
      <button
        onClick={() => injected && connect({ connector: injected })}
        disabled={isPending}
        className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black transition hover:bg-white/90 disabled:opacity-60"
      >
        <WalletIcon width={15} height={15} />
        {isPending ? "Connecting…" : "Connect wallet"}
      </button>
    );
  }

  if (wrongChain) {
    return (
      <button
        onClick={() => switchChain({ chainId: ARC_TESTNET_CHAIN_ID })}
        className="rounded-full bg-amber-500 px-4 py-2 text-sm font-semibold text-black transition hover:bg-amber-400"
      >
        Switch to Arc Testnet
      </button>
    );
  }

  return (
    <button
      onClick={() => disconnect()}
      className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white/90 transition hover:bg-white/10"
      title="Disconnect"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
      {address ? short(address) : "Connected"}
    </button>
  );
}
