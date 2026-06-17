"use client";

import { useState } from "react";
import { useAccount, useWalletClient } from "wagmi";
import { unlock, type UnlockedContent } from "@/lib/x402-client";
import { explorerAddress } from "@/lib/arc";
import type { ContentItem } from "@/lib/content";
import { useMounted } from "@/lib/use-mounted";
import { LockIcon, CheckIcon, ArrowUpRight, SpinnerIcon } from "@/components/icons";

type PublicItem = Omit<ContentItem, "body">;

const KIND: Record<PublicItem["kind"], { label: string; dot: string }> = {
  article: { label: "Article", dot: "bg-sky-400" },
  data: { label: "Data", dot: "bg-amber-400" },
  image: { label: "Image", dot: "bg-fuchsia-400" },
};

export function UnlockCard({ item }: { item: PublicItem }) {
  const mounted = useMounted();
  const { address, isConnected: walletConnected } = useAccount();
  const isConnected = mounted && walletConnected;
  const { data: walletClient } = useWalletClient();
  const [status, setStatus] = useState<"locked" | "paying" | "unlocked" | "error">("locked");
  const [content, setContent] = useState<UnlockedContent | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canPay = isConnected && !!walletClient;
  const kind = KIND[item.kind];

  async function handleUnlock() {
    if (!walletClient || !walletClient.account) return;
    setStatus("paying");
    setError(null);
    try {
      const result = await unlock(item.id, walletClient, walletClient.account.address);
      setContent(result);
      setStatus("unlocked");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed");
      setStatus("error");
    }
  }

  const unlocked = status === "unlocked";

  return (
    <div
      className={`card-hover flex h-full flex-col rounded-2xl border p-5 ${
        unlocked
          ? "border-emerald-500/30 bg-emerald-500/[0.04] glow-emerald"
          : "border-white/10 bg-white/[0.03]"
      }`}
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.07] px-2.5 py-0.5 text-xs font-medium text-white/70">
          <span className={`h-1.5 w-1.5 rounded-full ${kind.dot}`} />
          {kind.label}
        </span>
        <span className="font-mono text-sm font-bold text-emerald-400">{item.price}</span>
      </div>

      <h3 className="text-[17px] font-semibold leading-snug text-white">{item.title}</h3>
      <p className="mt-1 text-xs text-white/40">{item.author} · {item.meta}</p>

      {!unlocked ? (
        <>
          <div className="relative mt-3 flex-1">
            <p className="text-sm leading-relaxed text-white/60">{item.teaser}</p>
            <div className="mt-3 flex items-center gap-1.5 text-xs text-white/30">
              <LockIcon width={13} height={13} />
              <span>Locked — pay {item.price} to read</span>
            </div>
          </div>

          <button
            onClick={handleUnlock}
            disabled={!canPay || status === "paying"}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/40"
          >
            {status === "paying" ? (
              <>
                <SpinnerIcon width={15} height={15} /> Sign in your wallet…
              </>
            ) : !isConnected ? (
              "Connect wallet to unlock"
            ) : (
              <>
                <LockIcon width={14} height={14} /> Unlock for {item.price}
              </>
            )}
          </button>

          {status === "error" && <p className="mt-2 text-xs text-red-400">{error}</p>}
          {isConnected && status !== "error" && (
            <p className="mt-2 text-center text-[11px] text-white/30">
              Signature only · no gas · no subscription
            </p>
          )}
        </>
      ) : (
        <div className="animate-unlock mt-3 flex flex-1 flex-col">
          <div className="flex-1 rounded-xl border border-emerald-500/20 bg-black/20 p-3.5">
            <p className="whitespace-pre-line text-sm leading-relaxed text-white/85">
              {content?.body}
            </p>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-400">
              <CheckIcon width={14} height={14} /> Unlocked · paid {content?.paidWith}
            </span>
            {address && (
              <a
                href={explorerAddress(address)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-white/40 transition hover:text-white/70"
              >
                view on Arc <ArrowUpRight width={12} height={12} />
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
