import type { Metadata, Viewport } from "next";
import { Rubik } from "next/font/google";
import localFont from "next/font/local";
import { site } from "@/config";
import "./globals.css";

const body = Rubik({ variable: "--font-body", subsets: ["latin"] });
// The game's own lettering, made from its pixel_font.png. Capitals only.
const pixel = localFont({ src: "../fonts/shoes-pixel.woff2", variable: "--font-pixel" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: site.name,
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: site.name, title: site.name, description: site.description },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#1e2540", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${body.variable} ${pixel.variable}`}>
      <body>{children}</body>
    </html>
  );
}
