import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Toasts from "@/components/Toasts";
import ProductCompareShelf from "@/components/ProductCompareShelf";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "V-SHOP Store | Premium Minimalist Technology",
  description: "Curated, high-performance minimal tech & desk accessories inspired by Apple, Shopify and Vercel design aesthetics.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-slate-900">
        {/* Sticky Header Navigation */}
        <Header />
        
        {/* Main Content Area */}
        <main className="flex-grow flex flex-col">
          {children}
        </main>
        
        {/* Sticky Compare Products Tray */}
        <ProductCompareShelf />
        
        {/* Toast Alerts System */}
        <Toasts />
        
        {/* Minimal Footer */}
        <Footer />
      </body>
    </html>
  );
}
