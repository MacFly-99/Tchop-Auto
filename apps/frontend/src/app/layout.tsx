import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://car-palace.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Car Palace | Pièces Auto Neuves et d'Occasion",
    template: "%s | Car Palace",
  },
  description:
    "La plateforme de référence pour l'achat et la vente de pièces détachées automobiles. Qualité, rapidité et sécurité.",
  keywords: [
    "pièces auto",
    "pièces détachées",
    "voiture",
    "mécanique",
    "occasion",
    "neuves",
    "Car Palace",
  ],
  authors: [{ name: "Car Palace Team" }],
  creator: "Car Palace",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: siteUrl,
    siteName: "Car Palace",
    title: "Car Palace | La plateforme des passionnés d'auto",
    description:
      "Trouve la pièce qu'il te faut parmi des milliers de références.",
    images: [
      {
        url: "/og-image.jpg", // À créer plus tard dans /public
        width: 1200,
        height: 630,
        alt: "Car Palace - Pièces Auto",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Car Palace | Pièces Auto",
    description:
      "La plateforme française de vente de pièces détachées automobiles.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: siteUrl,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e2e8f0" }, // Fond Argenté
    { media: "(prefers-color-scheme: dark)", color: "#09090b" }, // Fond Carbone
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5, // Accessibilité (zoom)
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="scroll-smooth" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen flex flex-col bg-background`}
      >
        <Navbar />
        <main className="grow">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
