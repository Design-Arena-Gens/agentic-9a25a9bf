import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://agentic-9a25a9bf.vercel.app"),
  title: "AdGen – AI Ad Image Generator",
  description:
    "AdGen blends AI image-to-image and text-to-image synthesis to deliver ready-to-launch Facebook and Instagram ads from your product shots.",
  keywords: [
    "AI ad generator",
    "marketing creative",
    "facebook ads",
    "instagram ads",
    "image generation",
    "growth marketing",
  ],
  openGraph: {
    title: "AdGen – AI Ad Image Generator",
    description:
      "Create high-performance Facebook & Instagram ad creatives by combining your product shots with AI-driven storytelling.",
    url: "https://agentic-9a25a9bf.vercel.app",
    siteName: "AdGen",
    images: [
      {
        url: "/adgen-hero.png",
        width: 1200,
        height: 630,
        alt: "AdGen generated ad preview",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "AdGen – AI Ad Image Generator",
    description:
      "Generate scroll-stopping Facebook & Instagram ad creatives in seconds.",
    images: ["/adgen-hero.png"],
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
