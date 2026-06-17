import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "Arc Unlock — pay-per-unlock content",
  description:
    "Unlock premium content for a fraction of a cent in USDC on Arc. No signup, no subscription. Powered by Circle Gateway nanopayments.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
