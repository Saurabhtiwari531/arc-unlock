import { CONTENT, publicView } from "@/lib/content";
import { ConnectWallet } from "@/components/ConnectWallet";
import { GatewayBalance } from "@/components/GatewayBalance";
import { UnlockCard } from "@/components/UnlockCard";

export default function Home() {
  const items = CONTENT.map(publicView);

  return (
    <main className="mx-auto max-w-5xl px-5 pb-20">
      <header className="flex items-center justify-between py-6">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold tracking-tight">Arc Unlock</span>
          <span className="rounded-full border border-white/15 px-2 py-0.5 text-[11px] text-white/50">
            testnet
          </span>
        </div>
        <div className="flex items-center gap-2">
          <GatewayBalance />
          <ConnectWallet />
        </div>
      </header>

      <section className="py-12 text-center">
        <h1 className="mx-auto max-w-2xl text-balance text-4xl font-bold tracking-tight sm:text-5xl">
          Pay a penny. Unlock the content.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-balance text-white/55">
          No signup. No subscription. Each item below is locked behind a sub-cent
          USDC payment on Arc — you sign in your own wallet, it settles in under a
          second via Circle Gateway.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-white/40">
          <span>① Connect wallet</span>
          <span>② Click unlock</span>
          <span>③ Sign — content reveals</span>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <UnlockCard key={item.id} item={item} />
        ))}
      </section>

      <footer className="mt-16 border-t border-white/10 pt-6 text-center text-xs text-white/35">
        <p>
          USDC is the native gas token on Arc. Payments settle via the{" "}
          <a
            href="https://www.circle.com/nanopayments"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2 hover:text-white/60"
          >
            Circle Gateway
          </a>{" "}
          x402 batching protocol.
        </p>
        <p className="mt-2">
          Need testnet USDC?{" "}
          <a
            href="https://faucet.circle.com"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2 hover:text-white/60"
          >
            Circle faucet
          </a>
        </p>
      </footer>
    </main>
  );
}
