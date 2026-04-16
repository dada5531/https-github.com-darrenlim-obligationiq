import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ObligationIQ — Legal Intelligence Platform",
  description:
    "Unified legal obligation, spend, and IP intelligence — powered by Claude.",
  openGraph: {
    title: "ObligationIQ",
    description: "Legal Obligation & Spend Intelligence, unified.",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
