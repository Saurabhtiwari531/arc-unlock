import Link from "next/link";
import { ConnectWallet } from "@/components/ConnectWallet";
import { MintOdyssey } from "@/components/MintOdyssey";
import { UnlockIcon } from "@/components/icons";
import { ODYSSEY_ADDRESS } from "@/lib/odyssey";
import { explorerAddress } from "@/lib/arc";

export default function MintPage() {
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
              <Link href="/wallet" className="rounded-full px-3 py-1 text-white/55 transition hover:text-white">
                Wallet
              </Link>
              <span className="rounded-full bg-white/10 px-3 py-1 font-medium text-white">Mint</span>
            </nav>
            <ConnectWallet />
          </div>
        </header>

        <section className="animate-fade-up py-12 text-center sm:py-16">
          <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl">
            Mint{" "}
            <span className="bg-gradient-to-r from-emerald-300 to-sky-300 bg-clip-text text-transparent">
              Arc Odyssey
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-balance text-[15px] leading-relaxed text-white/55">
            A free, fixed-supply collection of 500 on Arc Testnet — one transaction,
            no payment, metadata generated fully on-chain.
          </p>
        </section>

        <div className="animate-fade-up">
          <MintOdyssey />
        </div>

        <footer className="mt-16 text-center text-xs text-white/35">
          <p>
            Contract:{" "}
            <a
              href={explorerAddress(ODYSSEY_ADDRESS)}
              target="_blank"
              rel="noreferrer"
              className="text-white/55 underline underline-offset-2 hover:text-white/80"
            >
              {ODYSSEY_ADDRESS}
            </a>
          </p>
          <p className="mt-2">
            Need testnet gas?{" "}
            <a href="https://faucet.circle.com" target="_blank" rel="noreferrer" className="text-white/55 underline underline-offset-2 hover:text-white/80">
              Circle faucet ↗
            </a>
          </p>
        </footer>
      </div>
    </main>
  );
}
