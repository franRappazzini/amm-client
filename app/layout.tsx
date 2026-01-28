import "./globals.css";

import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import { Navigation } from "@/components/navigation";
import Providers from "./providers";
import React from "react";
import { Roboto } from "next/font/google";

const roboto = Roboto({
  weight: ["300", "400", "500", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-roboto",
});

export const metadata: Metadata = {
  title: "AMM - Solana",
  description: "Automated Market Maker for Solana. Create pools and swap tokens easily.",
  icons: {
    icon: [
      {
        url: "/solana.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/solana.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/solana.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/solana.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${roboto.variable} font-sans antialiased bg-background text-foreground`}>
        <Providers>
          <Navigation />
          {children}
        </Providers>
        <Analytics />
      </body>
    </html>
  );
}
