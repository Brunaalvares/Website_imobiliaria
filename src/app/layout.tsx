import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { SEO } from "@/lib/seo";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: {
    default: SEO.titleDefault,
    template: "%s | Marcelo Alvares · São Luís",
  },
  description: SEO.descriptionDefault,
  keywords: [...SEO.keywords],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Marcelo Alvares · Imóveis em São Luís",
    title: SEO.titleDefault,
    description: SEO.descriptionDefault,
  },
  twitter: {
    card: "summary_large_image",
    title: SEO.titleDefault,
    description: SEO.descriptionDefault,
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [{ url: "/icon", type: "image/png" }],
    shortcut: ["/icon"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body className={`${manrope.variable} antialiased`}>{children}</body>
    </html>
  );
}
