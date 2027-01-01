import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Guitare", template: "%s · Guitare" },
  description: "Mon carnet de guitare : morceaux du jour, apprentissage et bibliothèque.",
  applicationName: "Guitare",
  appleWebApp: { capable: true, title: "Guitare", statusBarStyle: "default" },
  icons: { apple: "/icons/apple-touch-icon.png" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fff3e0" },
    { media: "(prefers-color-scheme: dark)", color: "#00222a" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className="h-full antialiased">
      <body className="min-h-full bg-page text-fg">{children}</body>
    </html>
  );
}
