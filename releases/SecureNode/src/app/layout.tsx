import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { PageTransitionProvider } from "@/components/PageTransitionProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CustomCursor } from "@/components/CustomCursor";
import { Preloader } from "@/components/Preloader";
import { CookiePill } from "@/components/CookiePill";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SecureNode — Cybersecurity & Digital Solutions",
  description:
    "SecureNode (Securenode IT Consulting OPC Pvt. Ltd.) delivers Penetration Testing, Vulnerability Assessment, Cloud Security, 24/7 SOC Monitoring, Incident Response, and scalable web engineering.",
  icons: {
    icon: "/images/securenode-logo.jpg",
    apple: "/images/securenode-logo.jpg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${plusJakarta.variable}`}>
      <body className="light antialiased">
        <PageTransitionProvider>
          <Preloader />
          <CustomCursor />
          <CookiePill />
          <Header />
          <main>{children}</main>
          <Footer />
        </PageTransitionProvider>
      </body>
    </html>
  );
}
