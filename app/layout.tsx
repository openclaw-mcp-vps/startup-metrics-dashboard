import type { Metadata } from "next";
import { Manrope, Space_Grotesk } from "next/font/google";
import "./globals.css";

const display = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "700"],
});

const body = Manrope({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://startupmetricsdashboard.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Startup Metrics Dashboard | All-in-one Startup KPI Command Center",
    template: "%s | Startup Metrics Dashboard",
  },
  description:
    "Track revenue, growth, and acquisition in one place. Startup Metrics Dashboard combines Stripe, Google Analytics, and social performance so founders can make faster decisions.",
  keywords: [
    "startup dashboard",
    "founder metrics",
    "stripe analytics",
    "kpi dashboard",
    "growth analytics",
  ],
  openGraph: {
    title: "Startup Metrics Dashboard",
    description:
      "The all-in-one startup KPI dashboard for founders who need one source of truth.",
    url: siteUrl,
    siteName: "Startup Metrics Dashboard",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Startup Metrics Dashboard",
    description:
      "Stop switching between 10 tools. Track Stripe, Analytics, and Social metrics in one dashboard.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body
        className="min-h-screen bg-[#0d1117] text-[#e6edf3] antialiased"
        style={{
          fontFamily:
            "var(--font-body), ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif",
        }}
      >
        {children}
      </body>
    </html>
  );
}
