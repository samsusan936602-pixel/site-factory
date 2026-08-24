import type { Metadata } from "next";
import { {{DISPLAY_FONT_IMPORT}}, {{BODY_FONT_IMPORT}} } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { CookieBanner } from "@/components/layout/CookieBanner";
import { ToastProvider } from "@/components/ui/Toast";

const displayFont = {{DISPLAY_FONT_IMPORT}}({ variable: "--font-display", subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const bodyFont = {{BODY_FONT_IMPORT}}({ variable: "--font-body", subsets: ["latin"], weight: ["300", "400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: "{{SITE_NAME}} — {{SITE_TAGLINE}}",
  description: "{{SITE_DESCRIPTION}}",
  openGraph: {
    title: "{{SITE_NAME}} — {{SITE_TAGLINE}}",
    description: "{{SITE_DESCRIPTION}}",
    type: "website",
    locale: "en_US",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${displayFont.variable} ${bodyFont.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <ToastProvider>
          <Header />
          <main className="flex-1 pt-16">{children}</main>
          <Footer />
          <CartDrawer />
          <CookieBanner />
        </ToastProvider>
      </body>
    </html>
  );
}
