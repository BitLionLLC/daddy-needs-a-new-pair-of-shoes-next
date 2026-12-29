import type { Metadata, Viewport } from "next";
import { Rubik } from "next/font/google";
import localFont from "next/font/local";
import Script from "next/script";
import { site } from "@/config";
import "./globals.css";

const body = Rubik({ variable: "--font-body", subsets: ["latin"] });
// The game's own lettering, made from its pixel_font.png. Capitals only.
const pixel = localFont({ src: "../fonts/shoes-pixel.woff2", variable: "--font-pixel" });

// Google Tag Manager container. Google Analytics is set up inside it.
const gtmId = "GTM-WFPQ4F62";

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
      <body>
        {children}
        {/* Page-view triggers wait for the gtm.js event, so it goes in before the container loads. */}
        <Script id="google-tag">
          {`window.dataLayer = window.dataLayer || [];
dataLayer.push({'gtm.start': Date.now(), event: 'gtm.js'});
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
        </Script>
        <Script src={`https://www.googletagmanager.com/gtm.js?id=${gtmId}`} />
      </body>
    </html>
  );
}
