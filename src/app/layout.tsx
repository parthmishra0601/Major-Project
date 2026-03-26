import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "AgriGraph – Global Food Trade Prediction Dashboard",
  description:
    "Enhanced IV-GAE TAMA model for temporal food trade network link prediction across 10 commodities and 49 countries (1995–2022).",
  keywords: ["food trade", "GNN", "IVGAE", "TAMA", "machine learning", "temporal graph", "agraph", "agrigraph"],
  openGraph: {
    title: "AgriGraph – Food Trade Prediction Dashboard",
    description: "AI-powered temporal graph learning for global food trade dynamics",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
