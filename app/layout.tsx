import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Budget du ménage" };
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr-CA">
      <body>{children}</body>
    </html>
  );
}
