"use client";

import { useState } from "react";
import {
  useAccount,
  useBalance,
  usePublicClient,
  useSendTransaction,
} from "wagmi";
import { isAddress, parseUnits } from "viem";
import { QRCodeSVG } from "qrcode.react";
import { ARC_TESTNET_CHAIN_ID, explorerTx } from "@/lib/arc";
import { useMounted } from "@/lib/use-mounted";
import { ArrowUpRight, CheckIcon, SpinnerIcon, WalletIcon, ZapIcon } from "@/components/icons";

type Tab = "send" | "receive";

export function SendReceive() {
  const mounted = useMounted();
  const { address, isConnected, chainId } = useAccount();
  const onArc = mounted && isConnected && chainId === ARC_TESTNET_CHAIN_ID;
  const publicClient = usePublicClient();
  const { sendTransactionAsync } = useSendTransaction();
  const { data: balance, refetch } = useBalance({
    address,
    query: { enabled: onArc && !!address, refetchInterval: 6000 },
  });

  const [tab, setTab] = useState<Tab>("send");
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState<"" | "sending" | "sent" | "error">("");
  const [txHash, setTxHash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const bal = balance ? Number(balance.formatted) : 0;
  const amountNum = parseFloat(amount);
  const validTo = isAddress(to);
  const validAmount = Number.isFinite(amountNum) && amountNum > 0 && amountNum <= bal;
  const canSend = onArc && validTo && validAmount && status !== "sending";

  async function handleSend() {
    if (!publicClient || !validTo) return;
    setStatus("sending");
    setError(null);
    setTxHash(null);
    try {
      const hash = await sendTransactionAsync({
        to: to as `0x${string}`,
        value: parseUnits(amount, balance?.decimals ?? 18),
      });
      await publicClient.waitForTransactionReceipt({ hash });
      setTxHash(hash);
      setStatus("sent");
      setAmount("");
      setTo("");
      await refetch();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Transfer failed";
      setError(msg.toLowerCase().includes("insufficient") ? "Insufficient USDC" : msg.slice(0, 90));
      setStatus("error");
    }
  }

  async function copyAddress() {
    if (!address) return;
    await navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  if (!onArc) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-white/5 text-emerald-400">
          <WalletIcon width={20} height={20} />
        </div>
        <p className="text-sm text-white/60">
          Connect a wallet on Arc Testnet to send & receive USDC.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      {/* balance */}
      <div className="mb-5 rounded-xl border border-white/10 bg-black/20 p-4 text-center">
        <p className="text-xs text-white/40">Your Arc balance</p>
        <p className="mt-1 font-mono text-3xl font-bold tracking-tight">
          {bal.toFixed(4)} <span className="text-lg text-emerald-400">USDC</span>
        </p>
      </div>

      {/* tabs */}
      <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-white/5 p-1">
        {(["send", "receive"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-lg py-2 text-sm font-semibold capitalize transition ${
              tab === t ? "bg-emerald-500 text-black" : "text-white/60 hover:text-white"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "send" ? (
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs text-white/40">Recipient address</label>
            <input
              value={to}
              onChange={(e) => setTo(e.target.value.trim())}
              placeholder="0x…"
              spellCheck={false}
              className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 font-mono text-sm outline-none transition focus:border-emerald-500/50"
            />
            {to && !validTo && <p className="mt-1 text-xs text-amber-400">Not a valid address</p>}
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between text-xs text-white/40">
              <span>Amount (USDC)</span>
              <button onClick={() => setAmount(String(bal))} className="text-emerald-400 hover:text-emerald-300">
                max {bal.toFixed(4)}
              </button>
            </div>
            <input
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ""))}
              placeholder="0.00"
              inputMode="decimal"
              className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 font-mono text-sm outline-none transition focus:border-emerald-500/50"
            />
            {amount && !validAmount && (
              <p className="mt-1 text-xs text-amber-400">
                {amountNum > bal ? "More than your balance" : "Enter a valid amount"}
              </p>
            )}
          </div>

          <button
            onClick={handleSend}
            disabled={!canSend}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-black transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/40"
          >
            {status === "sending" ? (
              <>
                <SpinnerIcon width={15} height={15} /> Sending…
              </>
            ) : (
              <>
                <ZapIcon width={15} height={15} /> Send USDC
              </>
            )}
          </button>

          {status === "error" && <p className="text-xs text-red-400">{error}</p>}
          {status === "sent" && txHash && (
            <div className="animate-unlock flex items-center justify-between rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-3 py-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-emerald-400">
                <CheckIcon width={14} height={14} /> Sent on Arc
              </span>
              <a href={explorerTx(txHash)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-white/50 hover:text-white/80">
                view tx <ArrowUpRight width={12} height={12} />
              </a>
            </div>
          )}
          <p className="text-center text-[11px] text-white/30">
            Native USDC transfer on Arc · gas paid in USDC
          </p>
        </div>
      ) : (
        <div className="flex flex-col items-center">
          <div className="rounded-2xl bg-white p-3">
            <QRCodeSVG value={address ?? ""} size={168} bgColor="#ffffff" fgColor="#07090d" />
          </div>
          <p className="mt-4 text-xs text-white/40">Your Arc address</p>
          <button
            onClick={copyAddress}
            className="mt-1 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 px-3 py-2 font-mono text-xs transition hover:border-white/25"
          >
            <span className="max-w-[260px] truncate">{address}</span>
            {copied ? <CheckIcon width={14} height={14} className="text-emerald-400" /> : <span className="text-white/40">copy</span>}
          </button>
          <p className="mt-4 text-center text-[11px] text-white/30">
            Send only Arc Testnet USDC to this address.
          </p>
        </div>
      )}
    </div>
  );
}
