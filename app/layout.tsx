import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://where-spa-bukit-timah.openai.site"),
  title: {
    default: "New Nature Spa | Traditional Massage in Pandan Gardens",
    template: "%s | New Nature Spa",
  },
  description:
    "Traditional massage, foot care, and focused wellness treatments at Blk 415 Pandan Gardens, Singapore.",
  keywords: [
    "massage Singapore",
    "Pandan Gardens massage",
    "New Nature Spa",
    "wellness studio",
    "deep tissue massage",
    "aromatherapy massage",
  ],
  openGraph: {
    title: "New Nature Spa — Traditional wellness in Pandan Gardens.",
    description: "Chinese massage, foot care, Swedish massage, and traditional wellness treatments.",
    type: "website",
    locale: "en_SG",
    siteName: "New Nature Spa",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "New Nature Spa in Pandan Gardens" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "New Nature Spa — Traditional wellness in Pandan Gardens.",
    description: "Chinese massage, foot care, Swedish massage, and traditional wellness treatments.",
    images: ["/og.png"],
  },
  icons: {
    icon: "/icon.png",
    apple: "/icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#173e32",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
