import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Unity Signs — La communication sans frontières",
  description: "Découvrez, apprenez et explorez les langues des signes avec Unity Signs.",
  applicationName: "Unity Signs"
};
export const viewport: Viewport = { themeColor: "#F7F8F4", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}