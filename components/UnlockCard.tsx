"use client";

import { useState } from "react";
import { useAccount, useWalletClient } from "wagmi";
import { unlock, type UnlockedContent } from "@/lib/x402-client";
import { explorerAddress } from "@/lib/arc";
import type { ContentItem } from "@/lib/content";
import { useMounted } from "@/lib/use-mounted";

type PublicItem = Omit<ContentItem, "body">;

const KIND_LABEL: Record<PublicItem["kind"], string> = {
  article: "Article",
  data: "Data",
  image: "Image",
};

export function UnlockCard({ item }: { item: PublicItem }) {
  const mounted = useMounted();
  const { address, isConnected: walletConnected, chainId } = useAccount();
  const isConnected = mounted && walletConnected;
  const { data: walletClient } = useWalletClient();
  const [status, setStatus] = useState<"locked" | "paying" | "unlocked" | "error">(
    "locked",
  );
  const [content, setContent] = useState<UnlockedContent | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canPay = isConnected && !!walletClient;

  async function handleUnlock() {
    if (!walletClient || !walletClient.account) return;
    setStatus("paying");
    setError(null);
    try {
      const result = await unlock(
        item.id,
        walletClient,
        walletClient.account.address,
      );
      setContent(result);
      setStatus("unlocked");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed");
      setStatus("error");
    }
  }

  return (
    <div className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-white/20">
      <div className="mb-3 flex items-center justify-between">
        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium text-white/70">
          {KIND_LABEL[item.kind]}
        </span>
        <span className="font-mono text-sm font-semibold text-emerald-400">
          {item.price}
        </span>
      </div>

      <h3 className="text-lg font-semibold text-white">{item.title}</h3>
      <p className="mt-0.5 text-xs text-white/40">
        {item.author} · {item.meta}
      </p>

      {status !== "unlocked" ? (
        <>
          <p className="mt-3 flex-1 text-sm leading-relaxed text-white/60">
            {item.teaser}
          </p>

          <button
            onClick={handleUnlock}
            disabled={!canPay || status === "paying"}
            className="mt-4 w-full rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {status === "paying"
              ? "Sign in your wallet…"
              : !isConnected
                ? "Connect wallet to unlock"
                : `Unlock for ${item.price}`}
          </button>

          {status === "error" && (
            <p className="mt-2 text-xs text-red-400">{error}</p>
          )}
          {isConnected && chainId !== undefined && (
            <p className="mt-2 text-center text-[11px] text-white/30">
              Pays in USDC on Arc · no gas, no subscription
            </p>
          )}
        </>
      ) : (
        <div className="animate-unlock mt-3 flex-1">
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-3">
            <p className="whitespace-pre-line text-sm leading-relaxed text-white/85">
              {content?.body}
            </p>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="text-emerald-400">
              ✓ Unlocked · paid {content?.paidWith}
            </span>
            {address && (
              <a
                href={explorerAddress(address)}
                target="_blank"
                rel="noreferrer"
                className="text-white/40 underline underline-offset-2 hover:text-white/70"
              >
                view on Arc ↗
              </a>
            )}
          </div>
          {content?.transaction && (
            <p className="mt-1.5 truncate font-mono text-[10px] text-white/25">
              Gateway settlement: {content.transaction}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
