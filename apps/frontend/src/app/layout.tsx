import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ToastProvider } from "@/components/ui/Toast";
import { getCurrentUser } from "@/lib/auth";
import { fetchCartCount } from "@/lib/cart-actions";
import { fetchUnreadCount } from "@/lib/messages-actions";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://tchop-auto.fr";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Tchop Auto | Pièces Auto Neuves et d'Occasion",
    template: "%s | Tchop Auto",
  },
  description:
    "La plateforme française de référence pour l'achat et la vente de pièces détachées automobiles. Qualité, rapidité et sécurité.",
  keywords: [
    "pièces auto",
    "pièces détachées",
    "voiture",
    "mécanique",
    "occasion",
    "neuves",
    "Tchop Auto",
  ],
  authors: [{ name: "Tchop Auto" }],
  creator: "Tchop Auto",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: siteUrl,
    siteName: "Tchop Auto",
    title: "Tchop Auto | La plateforme des passionnés d'auto",
    description:
      "Trouve la pièce qu'il te faut parmi des milliers de références.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Tchop Auto - Pièces Auto",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tchop Auto | Pièces Auto",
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
  // --- Favicons & PWA ---
  icons: {
    icon: [
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: [
      {
        url: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e2e8f0" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  const cartCount = user ? await fetchCartCount() : 0;
  const unreadMessages = user ? await fetchUnreadCount() : 0;

  return (
    <html
      lang="fr"
      className="scroll-smooth"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen flex flex-col bg-background`}
      >
        <ToastProvider>
          <Navbar
            user={user}
            cartCount={cartCount}
            unreadMessages={unreadMessages}
          />
          <main className="grow">{children}</main>
          <Footer />
        </ToastProvider>
      </body>
    </html>
  );
}
