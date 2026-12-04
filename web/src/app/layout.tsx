import type { Metadata } from "next";
import { Gentium_Book_Plus, Great_Vibes } from "next/font/google";
import { SiteFooter, SiteHeader } from "@/components/layout/SiteChrome";
import "./globals.css";

const serif = Gentium_Book_Plus({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-serif" });
const script = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--font-script" });

export const metadata: Metadata = {
  title: "Eternal Liberty Tournaments",
  description: "Competitive Legacy, Vintage, Premodern and Pauper events with guaranteed prizes and same-day payouts.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${script.variable}`}>
      <body>
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
