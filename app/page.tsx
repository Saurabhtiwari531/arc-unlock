import Link from "next/link";
import { CONTENT, publicView } from "@/lib/content";
import { ConnectWallet } from "@/components/ConnectWallet";
import { GatewayBalance } from "@/components/GatewayBalance";
import { UnlockCard } from "@/components/UnlockCard";
import { WalletIcon, ZapIcon, UnlockIcon } from "@/components/icons";

const STEPS = [
  { icon: WalletIcon, title: "Connect & deposit once", body: "Add Arc Testnet, drop a little USDC into Gateway. One time." },
  { icon: ZapIcon, title: "Sign, don't pay gas", body: "Each unlock is an offchain signature in your wallet — no transaction, no gas." },
  { icon: UnlockIcon, title: "Content reveals", body: "Circle Gateway settles the sub-cent USDC in under a second. Done." },
];

export default function Home() {
  const items = CONTENT.map(publicView);

  return (
    <main className="grid-bg min-h-screen">
      <div className="mx-auto max-w-5xl px-5 pb-24">
        <header className="flex items-center justify-between py-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-black">
              <UnlockIcon width={18} height={18} />
            </div>
            <span className="text-lg font-bold tracking-tight">Arc Unlock</span>
            <span className="rounded-full border border-white/15 px-2 py-0.5 text-[11px] text-white/50">
              testnet
            </span>
          </div>
          <div className="flex items-center gap-3">
            <nav className="hidden gap-1 rounded-full border border-white/10 bg-white/5 p-1 text-sm sm:flex">
              <span className="rounded-full bg-white/10 px-3 py-1 font-medium text-white">Unlock</span>
              <Link href="/wallet" className="rounded-full px-3 py-1 text-white/55 transition hover:text-white">
                Wallet
              </Link>
              <Link href="/mint" className="rounded-full px-3 py-1 text-white/55 transition hover:text-white">
                Mint
              </Link>
            </nav>
            <GatewayBalance />
            <ConnectWallet />
          </div>
        </header>

        <section className="animate-fade-up py-16 text-center sm:py-20">
          <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">
            <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Sub-cent USDC payments on Arc
          </div>
          <h1 className="mx-auto max-w-3xl text-balance text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
            Pay a penny.
            <br />
            <span className="bg-gradient-to-r from-emerald-300 to-sky-300 bg-clip-text text-transparent">
              Unlock the content.
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-balance text-[15px] leading-relaxed text-white/55">
            No signup. No subscription. Each item is locked behind a fraction-of-a-cent
            USDC payment — you sign in your own wallet, it settles in under a second
            via Circle Gateway.
          </p>
        </section>

        <section className="mb-14 grid gap-3 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <div
              key={s.title}
              className="animate-fade-up rounded-2xl border border-white/10 bg-white/[0.02] p-5"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 text-emerald-400">
                <s.icon width={18} height={18} />
              </div>
              <h3 className="text-sm font-semibold text-white">{s.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-white/45">{s.body}</p>
            </div>
          ))}
        </section>

        <div className="mb-5 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white/40">
            Locked content
          </h2>
          <span className="text-xs text-white/30">{items.length} items</span>
        </div>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, i) => (
            <div key={item.id} className="animate-fade-up" style={{ animationDelay: `${i * 70}ms` }}>
              <UnlockCard item={item} />
            </div>
          ))}
        </section>

        <footer className="mt-20 border-t border-white/10 pt-6 text-center text-xs text-white/35">
          <p>
            USDC is the native gas token on Arc. Payments settle via the{" "}
            <a href="https://www.circle.com/nanopayments" target="_blank" rel="noreferrer" className="text-white/55 underline underline-offset-2 hover:text-white/80">
              Circle Gateway
            </a>{" "}
            x402 batching protocol.
          </p>
          <p className="mt-2">
            Need testnet USDC?{" "}
            <a href="https://faucet.circle.com" target="_blank" rel="noreferrer" className="text-white/55 underline underline-offset-2 hover:text-white/80">
              Circle faucet ↗
            </a>
          </p>
        </footer>
      </div>
    </main>
  );
}
