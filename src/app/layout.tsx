import type { Metadata } from "next";
import { Archivo, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-display", display: "swap" });
const geist = Geist({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: "Sparsh Prajapati · Full-stack engineer",
  icons: { icon: "/icon.svg" },
  description: "Full-stack engineer in Gurugram. Product interfaces and the systems underneath them: consent ledgers, data pipelines, agents.",
  metadataBase: new URL("https://sparshprajapati.vercel.app"),
  openGraph: { title: "Sparsh Prajapati", description: "Change one letter. Watch the proof fail.", images: [{ url: "/og.jpg", width: 1200, height: 630 }], type: "website" },
  twitter: { card: "summary_large_image", creator: "@SparshP420", images: ["/og.jpg"] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${geist.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
