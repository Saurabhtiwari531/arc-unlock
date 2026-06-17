/**
 * The content catalog. Each item is locked behind a sub-cent (or few-cent) USDC
 * price. Public fields (title, teaser, price) are safe to send unpaid; `body` is
 * only returned by the API after a valid payment.
 *
 * In a real product this would be a DB / CMS. Kept in-memory so the demo stays
 * dependency-free and fast.
 */
export interface ContentItem {
  id: string;
  kind: "article" | "data" | "image";
  title: string;
  author: string;
  teaser: string;
  /** Price as a dollar string, e.g. "$0.01". */
  price: string;
  /** Estimated read/value hint shown on the card. */
  meta: string;
  /** The paywalled payload, returned only after payment. */
  body: string;
}

export const CONTENT: ContentItem[] = [
  {
    id: "alpha-memo",
    kind: "article",
    title: "The Micropayments Thesis",
    author: "arc-unlock",
    teaser:
      "For 20 years the web couldn't charge a penny — card fees made sub-cent payments impossible. Here's why that just changed.",
    price: "$0.01",
    meta: "4 min read",
    body: [
      "Every paywall you've ever hit is a workaround for one fact: you couldn't be charged one cent.",
      "Card rails cost ~30¢ + 2.9% per transaction, so anything under a dollar loses money. That's why media bundles everything into $10/month subscriptions you forget to cancel — the unit economics never allowed true pay-per-use.",
      "Stablecoin nanopayments remove the floor. On Arc, USDC is the native gas token and Circle Gateway batches many signed authorizations into a single settlement, so a $0.001 payment is economically viable. No card network, no 30¢ minimum, no chargebacks.",
      "The result is the pricing model the web always wanted: pay a penny for the one article you actually read, nothing for the rest. You just did it to read this.",
    ].join("\n\n"),
  },
  {
    id: "eth-signal",
    kind: "data",
    title: "ETH Momentum Snapshot",
    author: "arc-unlock data",
    teaser:
      "A single high-signal data point: 24h momentum + a fear/greed read. Pay only when you need it.",
    price: "$0.02",
    meta: "live data",
    body: [
      "MOMENTUM SNAPSHOT (sample payload)",
      "ETH/USD: trend = sideways-to-up, 24h change band: +1% to +3%",
      "Market sentiment: caution — crowd positioning is defensive",
      "Read: no momentum confirmation yet; this is a 'wait' signal, not a 'go' signal.",
      "(In production this endpoint would return a live feed; here it returns a fixed sample so the demo is deterministic.)",
    ].join("\n"),
  },
  {
    id: "premium-guide",
    kind: "article",
    title: "How Gateway Batching Works",
    author: "arc-unlock",
    teaser:
      "The 60-second mental model for how thousands of gasless USDC payments settle as one transaction.",
    price: "$0.05",
    meta: "3 min read",
    body: [
      "Gateway batching, explained simply:",
      "1) You deposit USDC into the Gateway contract once. That balance is now spendable offchain.",
      "2) For each purchase you SIGN an authorization (EIP-3009 style) in your wallet. No transaction is broadcast — signing is free and instant.",
      "3) A facilitator collects many such signed authorizations and settles them together in a single onchain transaction.",
      "Because settlement is amortized across many payments, the per-payment cost drops far below a cent — which is what makes pay-per-unlock actually work.",
    ].join("\n\n"),
  },
];

export function getContent(id: string): ContentItem | undefined {
  return CONTENT.find((c) => c.id === id);
}

/** Public view of an item — everything except the paywalled body. */
export function publicView(item: ContentItem) {
  const { body: _body, ...rest } = item;
  return rest;
}
