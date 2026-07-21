import Link from "next/link";
import { ConnectWallet } from "@/components/ConnectWallet";
import { SendReceive } from "@/components/SendReceive";
import { UnlockIcon } from "@/components/icons";

export default function WalletPage() {
  return (
    <main className="grid-bg min-h-screen">
      <div className="mx-auto max-w-5xl px-5 pb-24">
        <header className="flex items-center justify-between py-5">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-black">
              <UnlockIcon width={18} height={18} />
            </div>
            <span className="text-lg font-bold tracking-tight">Arc Unlock</span>
            <span className="rounded-full border border-white/15 px-2 py-0.5 text-[11px] text-white/50">
              testnet
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <nav className="hidden gap-1 rounded-full border border-white/10 bg-white/5 p-1 text-sm sm:flex">
              <Link href="/" className="rounded-full px-3 py-1 text-white/55 transition hover:text-white">
                Unlock
              </Link>
              <span className="rounded-full bg-white/10 px-3 py-1 font-medium text-white">Wallet</span>
              <Link href="/mint" className="rounded-full px-3 py-1 text-white/55 transition hover:text-white">
                Mint
              </Link>
            </nav>
            <ConnectWallet />
          </div>
        </header>

        <section className="animate-fade-up py-12 text-center sm:py-16">
          <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl">
            Send &amp; receive{" "}
            <span className="bg-gradient-to-r from-emerald-300 to-sky-300 bg-clip-text text-transparent">
              USDC on Arc
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-balance text-[15px] leading-relaxed text-white/55">
            USDC is the native token on Arc — send it like cash, settled in under a
            second, with gas paid in USDC itself.
          </p>
        </section>

        <div className="animate-fade-up mx-auto max-w-md">
          <SendReceive />
        </div>

        <footer className="mt-16 text-center text-xs text-white/35">
          <p>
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
