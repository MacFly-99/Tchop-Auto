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

export const metadata: Metadata = {
  title: "Tchop Auto | Pièces Auto Neuves et d'Occasion",
  description:
    "La plateforme française de référence pour l'achat et la vente de pièces détachées automobiles.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e2e8f0" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
  width: "device-width",
  initialScale: 1,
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
