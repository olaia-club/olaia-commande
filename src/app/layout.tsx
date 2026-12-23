import type { Metadata, Viewport } from "next";
import { DM_Sans, IBM_Plex_Mono, Newsreader } from "next/font/google";
import "./globals.css";

// Newsreader pour les titres. Appli iPad : IBM Plex Mono, comme le site internet. Back-office : DM Sans.
const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Olaía · Commande",
  description: "Logiciel de commande sur iPad et back-office du coffee shop Olaía, reliés à la caisse Zelty.",
};

export const viewport: Viewport = {
  themeColor: "#F4EEE7",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${newsreader.variable} ${plexMono.variable} ${dmSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-creme font-sans text-marron">{children}</body>
    </html>
  );
}
