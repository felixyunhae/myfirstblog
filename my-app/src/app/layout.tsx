import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import Header from "@/components/layout/Header";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });

export const metadata: Metadata = {
  title: "FELIX yunhae 블로그",
  description: "기술, 개발, 그리고 성장을 기록하는 개인 블로그입니다.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`dark ${inter.variable} ${outfit.variable}`}>
      <body className="antialiased min-h-screen bg-white transition-colors dark:bg-gray-950 dark:text-gray-50">
        <Providers>
          <Header />
          <main className="py-12">
            {children}
          </main>

          <footer className="border-t border-gray-100 dark:border-gray-800 py-12 mt-20">
            <div className="max-w-7xl mx-auto px-6 text-center">
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">© 2026 FELIX yunhae. All rights reserved.</p>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
