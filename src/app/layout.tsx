import type { Metadata } from "next";
import { Archivo, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// the display face is only used below the hero: no preload, so it does not compete with the hero image on first load
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-display", display: "swap", preload: false });
const geist = Geist({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: "Sparsh Prajapati · Full-stack engineer",
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/icon-192.png", sizes: "192x192", type: "image/png" }, { url: "/favicon.ico", sizes: "16x16 32x32 48x48" }], apple: "/apple-touch-icon.png" },
  description: "Full-stack engineer in Gurugram. Product interfaces and the systems underneath them: consent ledgers, data pipelines, agents.",
  // the live address: share cards (LinkedIn, X, Slack) need absolute image URLs that resolve
  metadataBase: new URL("https://sparshprajapati.com"),
  alternates: { canonical: "/" },
  openGraph: {
    title: "Sparsh Prajapati · Full-stack engineer",
    description: "The interface and the system underneath it. Edit a consent record in a live Merkle tree and watch the proof fail.",
    url: "/", siteName: "Sparsh Prajapati", locale: "en_IN", type: "website",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "A dark concrete hall with a glowing Merkle tree of seven blocks under a skylight" }],
  },
  twitter: {
    card: "summary_large_image", creator: "@SparshP420",
    title: "Sparsh Prajapati · Full-stack engineer",
    description: "The interface and the system underneath it. Change one letter, watch the proof fail.",
    images: ["/og.jpg"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${geist.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
