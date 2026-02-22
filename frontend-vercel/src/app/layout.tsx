import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import ErrorBoundary from "@/components/ErrorBoundary";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Off-Label Data — Farmacología Deportiva sin Censura",
  description: "La base de datos farmacológica que los sistemas censuran. Compuestos, protocolos, interacciones y analíticas deportivas con IA.",
  keywords: ["farmacología deportiva", "PEDs", "protocolos", "analíticas", "culturismo", "IA"],
  authors: [{ name: "Off-Label Data" }],
  openGraph: {
    title: "Off-Label Data — Farmacología Deportiva sin Censura",
    description: "200+ compuestos, protocolos, interacciones y análisis de labs. IA experta sin filtros.",
    url: "https://off-label-data.com",
    siteName: "Off-Label Data",
    type: "website",
    locale: "es_ES",
  },
  twitter: {
    card: "summary_large_image",
    title: "Off-Label Data — Farmacología Deportiva sin Censura",
    description: "200+ compuestos, protocolos, interacciones y análisis de labs. IA experta sin filtros.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body
        className={`${inter.variable} ${geistSans.variable} ${geistMono.variable} antialiased font-sans`}
        style={{ fontFamily: 'var(--font-inter)' }}
      >
        <ErrorBoundary>
          {children}
        </ErrorBoundary>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
